#!/usr/bin/env python3
"""align.py DIR -> words.json : forced alignment (CTC) of DIR/script.txt against DIR/voice.mp3"""
import sys, re, json, subprocess, unicodedata, glob
import numpy as np, onnxruntime as ort
M = glob.glob('/root/asr/*ctc*/')[0]
def load(D):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{D}/voice.mp3', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
tok = {}
for l in open(M + 'tokens.txt', encoding='utf8'):
    p = l.rstrip('\n').rsplit(' ', 1)
    if len(p) == 2: tok[p[0] if p[0] else ' '] = int(p[1])
def norm(w):
    w = ''.join(c for c in unicodedata.normalize('NFC', w) if not unicodedata.combining(c)); w = re.sub(r'[^\u0621-\u064a]', '', w)
    return w
def emissions(a):
    so = ort.SessionOptions(); so.intra_op_num_threads = 2; s = ort.InferenceSession(M + 'model.int8.onnx', so); inp = s.get_inputs()
    # cut at quiet points every ~20 s
    hop = 1600; e = np.sqrt((a[:len(a) // hop * hop].reshape(-1, hop) ** 2).mean(1)); cuts = [0]
    while len(a) - cuts[-1] > 25 * 16000:
        lo, hi = (cuts[-1] + 14 * 16000) // hop, (cuts[-1] + 24 * 16000) // hop; cuts.append((lo + int(np.argmin(np.convolve(e, np.ones(3), 'same')[lo:hi]))) * hop + hop // 2)
    cuts.append(len(a)); E = []; T = []
    for x, y in zip(cuts, cuts[1:]):
        seg = a[x:y]; seg = (seg - seg.mean()) / (seg.std() + 1e-7); feed = {inp[0].name: seg[None]}
        if len(inp) > 1: feed[inp[1].name] = np.array([len(seg)], np.int64)
        lg = s.run(None, feed)[0][0]; lg = lg - lg.max(1, keepdims=True); lg = lg - np.log(np.exp(lg).sum(1, keepdims=True)); E.append(lg); T += [x / 16000 + (i + .5) * (y - x) / 16000 / len(lg) for i in range(len(lg))]
    return np.concatenate(E), np.array(T)
def align(E, T, words):
    blank = 0; seq = []; owner = []
    for wi, w in enumerate(words):
        for c in norm(w):
            if c in tok: seq.append(tok[c]); owner.append(wi)
        if ' ' in tok: seq.append(-1); owner.append(-1)
    S = [blank]; O = [-1]
    for s, o in zip(seq, owner):
        S += [blank if s == -1 else s, blank]; O += [o, -1]
    S = np.array(S); n, m = len(E), len(S); D = np.full(m, -1e9); D[0] = E[0, S[0]]; D[1] = E[0, S[1]]; B = np.zeros((n, m), np.int8)
    em = E[:, S]; same = np.zeros(m, bool); same[2:] = S[2:] == S[:-2]
    for t in range(1, n):
        a0 = D; a1 = np.concatenate([[-1e9], D[:-1]]); a2 = np.concatenate([[-1e9] * 2, D[:-2]]); a2 = np.where(same | (np.arange(m) % 2 == 0), -1e9, a2)
        st = np.stack([a0, a1, a2]); b = st.argmax(0); B[t] = b; D = st[b, np.arange(m)] + em[t]
    j = m - 1 if D[m - 1] > D[m - 2] else m - 2; path = [j]
    for t in range(n - 1, 0, -1): j -= int(B[t, j]); path.append(j)
    path = path[::-1]; res = [[None, None] for _ in words]; sc = [[] for _ in words]
    for t, j in enumerate(path):
        o = O[j]
        if o >= 0:
            if res[o][0] is None: res[o][0] = T[t]
            res[o][1] = T[t]; sc[o].append(em[t, j])
    return res, [float(np.mean(x)) if x else 0 for x in sc]
if __name__ == '__main__':
    D = sys.argv[1]; txt = open(f'{D}/script.txt').read(); out = []
    for pi, p in enumerate([q for q in txt.split('\n') if q.strip()]):
        for si, seg in enumerate(re.split(r'\[(?:long )?pause\]', p)):
            tags = ','.join(re.findall(r'\[([^\]]*)\]', seg)); body = re.sub(r'\[[^\]]*\]', '', seg).split()
            for w in body: out.append(dict(p=pi, s=si, tags=tags, w=w))
    a = load(D); E, T = emissions(a); r, sc = align(E, T, [o['w'] for o in out]); last = 0
    for o, (x, y), s in zip(out, r, sc):
        o['t0'] = round(float(x), 3) if x is not None else last; o['t1'] = round(float(y) + .06, 3) if y is not None else last; last = o['t1']; o['c'] = round(s, 2)
    json.dump(out, open(f'{D}/words.json', 'w'), ensure_ascii=False)
    print(len(out), 'words, mean score', round(float(np.mean(sc)), 2), 'weak:', [(o['w'], o['t0'], o['c']) for o in out if o['c'] < -4][:20])
