#!/usr/bin/env python3
"""mk.py DOC -> /root/fix/new/DOC/{spec.json,plan.json,audio.wav}  (full new episode from script + voice)"""
import sys, re, json, os, subprocess
import numpy as np
sys.path.insert(0, '/root/fix/new')
from cfg import CFG, build_cast, COUNTRY
from script import block
FPS = 25; SR = 44100
doc = int(sys.argv[1]); W = f'/root/fix/new/{doc}'; ep = doc - 12
AR = '٠١٢٣٤٥٦٧٨٩'; arnum = lambda n: ''.join(AR[int(c)] for c in str(n))
cfg = CFG[doc]; cast, hero = build_cast(cfg['cast']); [cast[k]['o'].update(v) for k, v in cfg.get('look', {}).items()]; BY = cfg.get('by', [])
blk = block(doc); m = re.match(r'## [٠-٩]+\. (.+?) \((.+?)\)', blk); title, lesson = m.group(1), m.group(2)
c = re.search(r'\*\*🌍 بلد الحدّوتة: ([^*]+)\*\*', blk).group(1); city, country = [x.strip() for x in c.split('،')] if '،' in c else (c, c)
C = COUNTRY[country]; bolbol = 'بلبل' in blk
if bolbol: cast['bolbol'] = {'t': 'bolbol', 'o': {'ph': 1.2}, 'names': ['كابتن بلبل', 'بلبل']}
words = json.load(open(f'{W}/words.json'))

# ---- narration segments with exact times
P = {}
for w in words: P.setdefault(w['p'], {}).setdefault(w['s'], []).append(w)
P = [[P[p][s] for s in sorted(P[p])] for p in sorted(P)]
seg = lambda ws: {'tags': ws[0]['tags'], 'text': ' '.join(x['w'] for x in ws), 't0': ws[0]['t0'], 't1': ws[-1]['t1'], 'ws': ws}
P = [[seg(s) for s in p] for p in P]
fi = next(i for i, p in enumerate(P) if i > 2 and 'تعرفوا' in p[0]['text']); mi = next(i for i, p in enumerate(P) if i > 7 and 'وعارفين' in p[0]['text'])
ti = next(i for i, p in enumerate(P) if i > mi and 'توتة' in p[0]['text']); ci = ti + 1

raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{W}/voice.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).copy(); voice *= .1 / max(1e-6, np.sqrt((voice[np.abs(voice) > .01] ** 2).mean()))
voice = np.tanh(voice * 1.05)
f = np.fft.rfft(voice[:len(voice) // 1764 * 1764].reshape(-1, 1764) * np.hanning(1764), axis=1); fr = np.fft.rfftfreq(1764, 1 / SR); r = np.sqrt((np.abs(f[:, (fr > 200) & (fr < 3500)]) ** 2).sum(1))
lo, hi = np.percentile(r, 10), np.percentile(r, 93); ENV = np.clip((r - lo * 1.3) / (hi - lo), 0, 1)

# ---- helpers shared with the older generator
VERB = r'(?<![\u0621-\u0652])(?:[وفبه]{0,2})(?:يقول|تقول|غنّت|غنّى|تعيّط|بتعيّط|يعيّط|عيّط|عيّطت|فكّر|فكّرت|قالوا|قال|قالت|سأل|سألت|ردّ|ردّت|رد|زعّق|زعّقت|صرخ|صرخت|نادى|نادت|همس|همست|كمّل|كمّلت)'
def mood_of(tags):
    t = tags.lower()
    if 'crying' in t: return 'sad', 'tears'
    if any(w in t for w in ['sad', 'ashamed', 'sorry', 'tired', 'disappoint']): return 'sad', None
    if any(w in t for w in ['scared', 'worried', 'nervous', 'afraid', 'suspense']): return 'worried', None
    if any(w in t for w in ['angry', 'annoyed', 'frustrated', 'grumpy', 'impatient', 'shouting']): return 'angry', 'angry'
    if any(w in t for w in ['surprised', 'amazed', 'shocked']): return 'o', None
    if any(w in t for w in ['confused', 'curious', 'thoughtful']): return 'smile', 'q'
    if any(w in t for w in ['happy', 'joyful', 'excited', 'proud', 'cheerful', 'laugh', 'giggl']): return 'happy', None
    return 'smile', None
ACT = [(r'جري|جريت|جروا|بيجري|يجري|بتجري|اجري', 'run'), (r'نطّ|ونطّ|قفز|بينطّ', 'jump'), (r'حضن|حضنت|حضنه|حضنها|باسته', 'hug'), (r'شاور|شاورت', 'point'),
       (r'سقّف|صقّف|هيّص|شجّع|بتشجّع|يشجّع|فرد دراعاته', 'up'), (r'رقص|رقصت', 'jump'), (r'لوّح|سلّم|سلّمت', 'wave'), (r'دخل|وصل|رجع|راح|مشي|خرج|طلع', 'walk')]
def who_in(text, ids):
    best = None
    for cid in ids:
        for nm in cast[cid]['names']:
            i = text.find(nm)
            if i >= 0 and (best is None or (i, -len(nm)) < best[0]): best = ((i, -len(nm)), cid)
    return best[1] if best else None
def voice_who(tags, ids):
    t = tags.lower()
    if 'boy' in t: return next((c for c in ids if cast[c]['t'] == 'kid' and not cast[c]['o'].get('girl')), None)
    if 'girl' in t: return next((c for c in ids if cast[c]['t'] == 'kid' and cast[c]['o'].get('girl')), None)
    if 'old man' in t: return next((c for c in ids if cast[c]['t'] == 'bolbol' or cast[c]['t'] == 'man' and cast[c]['o'].get('old')), None)
    if 'old woman' in t or 'grandma' in t: return next((c for c in ids if cast[c]['t'] == 'woman' and cast[c]['o'].get('old')), None)
    if 'woman' in t: return next((c for c in ids if cast[c]['t'] == 'woman'), None)
    if 'man' in t: return next((c for c in ids if cast[c]['t'] == 'man'), None)
    return None
BGKW = cfg.get('bgkw', []) + [(['المدرسة', 'الفصل'], 'school'), (['الماتش', 'الملعب', 'الإستاد'], 'pitch'), (['المطبخ'], 'kitchen'), (['بالليل', 'السرير', 'نامت'], 'night'), (['السوق'], 'market'),
                              (['الجنينة', 'الحديقة'], 'park'), (['الشط'], 'beach'), (['البيت', 'الأوضة'], 'room')]
def bg_for(text, default):
    best = None
    for kws, bg in BGKW:
        if bg in cfg.get('block', []): continue
        for kw in kws:
            i = text.find(kw)
            if i >= 0 and (best is None or i < best[0]): best = (i, bg)
    return best[1] if best else default
def chunk_words(ws, n):
    out = []; cur = []
    for w in ws:
        L = len(' '.join(x['w'] for x in cur + [w]))
        if cur and L > n: out.append(cur); cur = []
        cur.append(w)
        if w['w'][-1] in '!؟' or w['w'].endswith('...') or w['w'][-1] in '.:':
            if len(' '.join(x['w'] for x in cur)) > n * .45: out.append(cur); cur = []
    if cur:
        if out and len(' '.join(x['w'] for x in out[-1] + cur)) <= n + 6: out[-1] += cur
        else: out.append(cur)
    return out
LEAD, TAIL = .45, 1.0
scenes = []; audio = []   # audio: (scene index, src t0, src t1, offset in scene)
def frame(segs, lead=LEAD, tail=TAIL):
    a, b = segs[0]['t0'] - .12, segs[-1]['t1'] + .25; dur = lead + (b - a) + tail; n = int(round(dur * FPS)); off = lead - a
    env = np.zeros(n)
    for k in range(n):
        s = k / FPS - off
        if a <= s <= b and 0 <= int(s * FPS) < len(ENV): env[k] = ENV[int(s * FPS)]
    return n, off, (a, b), [round(float(v), 2) for v in env]
KEEP = json.load(open(f'{W}/keep.json')) if os.path.exists(f'{W}/keep.json') else None
if KEEP:   # the finished soundtrack stays untouched: scenes follow one another without gaps, cut in the middle of each pause
    flat = [q for p in P for q in p]; hookn = len(P[0]); cut = lambda x, y: max(x['t1'] + .05, y['t0'] - min(.35, (y['t0'] - x['t1']) / 2))
    BA = {id(q): (0 if i == 0 else KEEP['intro'][1] if i == hookn else cut(flat[i - 1], q)) for i, q in enumerate(flat)}
    BZ = {id(q): (KEEP['outro'] if i == len(flat) - 1 else KEEP['intro'][0] if i == hookn - 1 else cut(q, flat[i + 1])) for i, q in enumerate(flat)}
    def frame(segs, lead=LEAD, tail=TAIL):
        a, b = round(BA[id(segs[0])] * FPS), round(BZ[id(segs[-1])] * FPS); n = b - a
        return n, -a / FPS, (a / FPS, b / FPS), [round(float(ENV[a + k]), 2) if a + k < len(ENV) and any(q['t0'] - .1 <= (a + k) / FPS <= q['t1'] + .15 for q in segs) else 0 for k in range(n)]
def push(sc, n, src, env, lead=LEAD):
    sc.update(frames=n, dur=n / FPS, env=env); audio.append((len(scenes), src[0], src[1], lead)); scenes.append(sc)

POS = {1: [800], 2: [560, 1040], 3: [420, 800, 1180], 4: [330, 640, 960, 1270], 5: [190, 490, 800, 1110, 1410]}
def by_of(txt):
    for k, v in BY:
        if k in txt: return v
def story_scene(segs, prev_ids, prev_bg, extra=None, hook=False):
    n, off, src, env = frame(segs, .35 if hook else LEAD, .25 if hook else TAIL); dur = n / FPS; text = ' '.join(s['text'] for s in segs)
    present = []; first = {}
    def add(cid, bi):
        if cid and cid in cast and cid not in present and len(present) < 5: present.append(cid); first[cid] = bi
    if hero in text or any(nm in text for nm in cast[hero]['names']) or True: add(hero, 0)
    spk = []
    for bi, s in enumerate(segs):
        by = by_of(s['text']); mm = re.search(VERB + r'[^:]{0,30}:', s['text']); cont = not mm and not by and 'voice' in s['tags'] and spk and spk[-1] and voice_who(s['tags'], [spk[-1]]) == spk[-1]; scan = s['text'][:mm.start()] if mm else ('' if cont else s['text'])
        for cid in sorted(cast, key=lambda q: min([scan.find(nm) for nm in cast[q]['names'] if nm in scan] or [9999])):
            if any(nm in scan for nm in cast[cid]['names']): add(cid, bi)
        sp = None
        if by == 'N': sp = None
        elif by: sp = by
        elif mm:
            sp = who_in(s['text'][:mm.start()], cast); v = 'voice' in s['tags']
            if sp and v and voice_who(s['tags'], [sp]) != sp: sp = voice_who(s['tags'], present) or voice_who(s['tags'], list(cast)) or sp   # the voice tag beats a name that is only mentioned
            sp = sp or voice_who(s['tags'], present) or voice_who(s['tags'], list(cast)) or hero
        elif cont: sp = spk[-1]   # the same speaker goes on
        elif hook and 'voice' in s['tags']: sp = voice_who(s['tags'], list(cast))
        if mm and not s['text'][mm.end():].strip(): sp = None
        spk.append(sp); add(sp, bi)
    for k, v in cfg.get('with', {}).items():   # {phrase: 'id id'} : people who stand in the scene although the narrator does not name them
        if k in text: [add(c, 0) for c in v.split()]
    for k, v in cfg.get('drop', {}).items():   # {phrase: id}: named by the narrator but not in the room
        if k in text and v in present: present.remove(v)
    if prev_bg == 'night' and re.search('الصبح|تاني يوم', text): prev_bg = None
    bg = bg_for(text, prev_bg or cfg['bg'])
    if bg == 'night' and re.search('الصبح', text): bg = 'room'
    if cfg.get('bg_at', {}).get(len(scenes)): bg = cfg['bg_at'][len(scenes)]
    beats = []
    for bi, s in enumerate(segs):
        txt = s['text']; t0 = s['t0'] + off; end = (segs[bi + 1]['t0'] + off) if bi + 1 < len(segs) else dur - .3; sp = spk[bi]
        md, fx = mood_of(s['tags']); subj = sp or who_in(txt, present) or hero; act = {}; hold = None
        subj = sp or next((v for k, v in cfg.get('subj', {}).items() if k in txt), subj)   # {phrase: id}: who the sentence is about
        for pat, a in ACT:
            if re.search(pat, txt):
                if a == 'walk' and (bi == 0 or subj != hero): continue
                act[subj] = a; break
        if any(k in txt for k in cfg['pkw']): hold = cfg.get('holder') if cfg.get('holder') in present else (subj if cast[subj]['t'] == 'kid' else hero)
        base = {'mood': {subj: md}, 'act': act, 'fx': {subj: fx} if fx else {}}
        if md == 'happy' and bi == len(segs) - 1 and not act: base['fx'] = {subj: 'sparkles'}
        for kw, e in cfg.get('props', {}).items():
            if kw in txt: hold = hold or (subj if sp or cast[subj]['t'] == 'kid' else hero); base['prop'] = e
        for kw, who_ in cfg.get('hold_by', {}).items():
            if kw in txt: hold = who_; break
        if hold and base.get('prop'): base['hold'] = hold
        elif hold: base['hold'] = hold; base['prop'] = cfg.get('prop_at', {}).get(len(scenes), cfg['prop'])
        if re.search(r'طاخ|وقعت|وقع |اتكسر|بوم|اتقطع', txt): base['shake'] = round(t0 + .4, 2)
        ws = s['ws']; q = 0
        if sp:
            mm = re.search(VERB + r'[^:]{0,30}:', txt)
            if mm: q = len(txt[:mm.end()].split())
        if q >= len(ws): q = 0
        if q: beats.append(dict(base, t0=round(t0 - .05, 2), t1=round(ws[q]['t0'] + off - .05, 2), fx={}))
        cs = chunk_words(ws[q:], 58)
        for ci_, cw in enumerate(cs):
            a = cw[0]['t0'] + off - .08; b = cs[ci_ + 1][0]['t0'] + off - .08 if ci_ + 1 < len(cs) else end - .1
            nb = dict(base, t0=round(a, 2), t1=round(b, 2), text=' '.join(x['w'] for x in cw).rstrip('،,'))
            if sp: nb['who'] = sp
            else: nb['pill'] = True
            if hook and 'يا ترى' in nb['text']: nb['color'] = '#e53935'
            if ci_ or q: nb['act'] = {} if any(v in ('run', 'walk') for v in act.values()) else act
            if ci_: nb.pop('shake', None); nb['mood'] = {}
            beats.append(nb)
    N = len(present); order = sorted(present, key=lambda c: (c != hero, c == 'bolbol', list(cast).index(c)))
    if N == 3: order = [order[1], order[0], order[2]]
    chars = []
    for cid, x in zip(order, POS[N]):
        opt = {}
        if cid not in prev_ids and first.get(cid, 0) > 0: opt['at'] = max(.2, round(segs[first[cid]]['t0'] + off - .5, 2))
        chars.append([cid, x, opt])
    sc = {'bg': bg, 'chars': chars, 'enter': [c for c in present if c not in prev_ids and first.get(c, 0) == 0], 'beats': beats, 'iris': not hook}
    if 'bolbol' in present: sc['zaq'] = max(.2, round(segs[first['bolbol']]['t0'] + off - 2, 2)) if 'bolbol' not in prev_ids else .01
    if 'الطين' in text and bg == 'park': sc['mud'] = True
    if extra: sc.update(extra)
    push(sc, n, src, env, .35 if hook else LEAD); return present, bg

# ---- 0 hook, then intro song, 1 title
story_scene(P[0], [hero], cfg.get('hook_bg', cfg['bg']), hook=True)
n, off, src, env = frame(P[1], .3, .5)
push({'kind': 'title', 'title': title, 'lesson': lesson, 'epAr': arnum(ep), 'flag': C['flag'], 'hero': hero, 'prop': cfg['prop'], 'iris': False}, n, src, env, .3)
# ---- 2 country: city view + map flight + family arrives
cp = P[2]; mapi = next(i for i, s in enumerate(cp) if 'الخريطة' in s['text']); xy = lambda lon, lat: [(lon + 180) * 10, (90 - lat) * 12.2]
lon, lat = cfg['at']; dom = country == 'مصر'
a, b = cp[0:mapi], cp[mapi:mapi + 1]; rest = cp[mapi + 1:]
if a:
    n, off, src, env = frame(a, .4, .15)
    push({'bg': cfg.get('view', cfg['bg']), 'chars': [], 'enter': [], 'iris': True, 'lmk': {'e': cfg['lm'], 'flag': C['flag'], 'city': city if city != country else country}, 'beats': [{'t0': .5, 't1': n / FPS, 'pill': True, 'color': '#00897b', 'text': city if city == country else f'{city}، {country}', 'mood': {}, 'act': {}, 'fx': {}}]}, n, src, env, .4)
n, off, src, env = frame(b, .25, .7); fw = b[0]['ws']; msr = next((w for w in fw if 'مصر' in w['w']), fw[0]); last = fw[-1]
push({'kind': 'map', 'iris': False, 'from': xy(31.2, 30.05), 'to': xy(lon, lat), 'label': city, 'domestic': dom, 'hero': hero, 'bolbol': bolbol, 'fly': [round(msr['t1'] + off, 2), round(max(last['t0'] + off - .1, msr['t1'] + off + 1.6), 2)]}, n, src, env, .25)
prev = [hero]; bg = cfg['bg']
if rest: prev, bg = story_scene(rest, [], cfg.get('arrive', cfg.get('view', cfg['bg'])))
# ---- story
bg = None
for i in range(3, mi):
    if i == fi:
        s = P[i]; n, off, src, env = frame(s, .4, .7); fact = lambda k: next((q for q in s if re.search(k, q['text'])), None); items = []
        for k, lab, e, col in [('عاصمتها', 'العاصمة', '🏛️', '#5e35b1'), ('مليون|ألف نسمة|وفيها', 'السكان', '🧒', '#1e88e5'), ('فلوسها', 'العملة', '💰', '#43a047')]:
            q = fact(k); v = q['text'].rstrip('.!') if q else ''
            v = re.sub(r'^.*?(?:عاصمتها|وفيها|فلوسها) *(?:اسمها *)?', '', v); v = re.sub(r'^حوالي ', '', v)
            if q: items.append({'k': lab, 'v': v, 'e': e, 'c': col, 't0': round(q['t0'] + off, 2)})
        w = next((q for q in s if q['t0'] > items[-1]['t0'] - off and 'نرجع' not in q['text'] and 'فلوسها' not in q['text']), None)
        if w: items.append({'k': '', 'v': re.sub(r'^و', '', w['text']), 'wide': True, 't0': round(w['t0'] + off, 2)})
        push({'kind': 'facts', 'iris': True, 'items': items, 'flag': C['flag'], 'country': country, 'lm': cfg['lm']}, n, src, env, .4); bg = None; prev = [hero]; continue
    prev, bg = story_scene(P[i], prev, bg)
# ---- moral, toota, call to action
others = [c for c in cast if c not in (hero, 'bolbol')]; adult = next((c for c in others if cast[c]['t'] != 'kid'), others[0] if others else hero)
s = P[mi]; n, off, src, env = frame(s)
push({'kind': 'moral', 'iris': True, 'who': [hero, adult] + (['bolbol'] if bolbol else []), 'prop': cfg['prop'], 'lines': [{'v': re.sub(r'^وعارفين؟ *', '', q['text']), 't0': round(q['t0'] + off - .05, 2) if j else 0} for j, q in enumerate(s)]}, n, src, env)
s = P[ti]; n, off, src, env = frame(s); w = s[0]['ws']; t2 = next(x for x in w if 'خلصت' in x['w'])['t0']
push({'kind': 'toota', 'iris': True, 'who': [hero] + others[:3] + (['bolbol'] if bolbol else []), 't2': round(t2 + off, 2), 't3': round(s[1]['t0'] + off, 2) if len(s) > 1 else 3, 'line': s[1]['text'] if len(s) > 1 else lesson}, n, src, env)
s = P[ci]; n, off, src, env = frame(s, .4, .6); g = lambda k, d: round(next((x['t0'] for x in s[0]['ws'] if re.search(k, x['w'])), s[0]['t0'] + d) + off, 2)
push({'kind': 'cta', 'iris': True, 'hero': hero, 'hero2': adult, 'at': [g('لايك|إعجاب', 2), g('شير|شارك', 3), g('اشترك', 5)]}, n, src, env, .4)
spec = {'prop': cfg['prop'], 'hero': hero, 'mapName': C['map'], 'cast': {k: {'t': v['t'], 'o': v['o']} for k, v in cast.items()}, 'scenes': scenes}
json.dump(spec, open(f'{W}/spec.json', 'w'), ensure_ascii=False, indent=1)

# ---- soundtrack
intro = 9.92; outro = 24.48; T = [0]; order = [0, 'intro'] + list(range(1, len(scenes))) + ['outro']; tpos = {}; t = 0
for o in order:
    tpos[o] = t; t += intro if o == 'intro' else outro if o == 'outro' else scenes[o]['frames'] / FPS
N = int(t * SR) + SR // 10; vo = np.zeros(N, np.float32)
for i, a, b, lead in audio:
    x = voice[max(0, int(a * SR)):int(b * SR)].copy(); k = int(.03 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); p = int((tpos[i] + lead) * SR); vo[p:p + len(x)] += x
rd = lambda f, ch=2: np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, ch).copy()
mus = rd(f"/root/fix/new/music/{cfg.get('music', 'm1')}.mp3"); amp = np.abs(mus).max(1); nz = np.where(amp > .01)[0]; mus = mus[nz[0]:nz[-1]]; mus *= .1 / np.sqrt((mus ** 2).mean())
def loop(L):
    x = 5 * SR; out = np.zeros((L + len(mus), 2), np.float32); p = 0; fi_ = np.sin(np.linspace(0, np.pi / 2, x))[:, None]
    while p < L:
        s = mus.copy(); s[-x:] *= fi_[::-1]
        if p: s[:x] *= fi_
        out[p:p + len(s)] += s; p += len(mus) - x
    return out[:L]
st = tpos[1]; en = tpos['outro']; L = int((en - st) * SR); mu = np.zeros((N, 2), np.float32); bed = loop(L); f3 = 2 * SR; bed[:f3] *= np.linspace(0, 1, f3)[:, None]; bed[-f3:] *= np.linspace(1, 0, f3)[:, None]
hk = loop(int(tpos['intro'] * SR)) * .6; hk[-SR // 2:] *= np.linspace(1, 0, SR // 2)[:, None]; mu[:len(hk)] = hk; mu[int(st * SR):int(st * SR) + L] = bed
hop = SR // 50; e = np.abs(vo[:N // hop * hop].reshape(-1, hop)).max(1) > .02; k = np.ones(31) / 31; duck = np.interp(np.arange(N), np.arange(len(e)) * hop, np.convolve(e.astype(float), k, 'same'))
mix = vo[:, None] * 1.0 + mu * (.62 * (1 - .66 * np.clip(duck * 1.3, 0, 1)))[:, None]
for nm, f in [('intro', 'intro'), ('outro', 'outro')]:
    x = rd(f'/root/fix/new/common/{f}.wav'); p = int(tpos[nm] * SR); x = x[:N - p]; mix[p:p + len(x)] += x
mix = np.tanh(mix)
if KEEP: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', KEEP['src'], '-vn', '-ar', str(SR), '-ac', '2', f'{W}/audio.wav'], check=True)
else:
    import soundfile as sf; sf.write(f'{W}/audio.wav', mix, SR, subtype='PCM_16')
json.dump({'order': order, 'tpos': {str(k): v for k, v in tpos.items()}, 'total': t, 'ep': ep, 'title': title, 'lesson': lesson, 'city': city, 'country': country}, open(f'{W}/plan.json', 'w'), ensure_ascii=False)
for i, s in enumerate(scenes): print(i, s.get('kind') or s['bg'], round(s['dur'], 1), [c[0] for c in s.get('chars', [])], ' / '.join((b.get('who') or '·') + ':' + b['text'] for b in s.get('beats', []) if b.get('text')))
print('total', round(t, 1))
