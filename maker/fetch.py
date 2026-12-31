#!/usr/bin/env python3
"""fetch.py RESULT.json VOICE(M|S) -> saves each narration to DOC/, aligns it, and adds the shared closing line when the text has none"""
import sys, json, re, subprocess, os
sys.path.insert(0, '/root/fix/new'); from script import block
N = '/root/fix/new'; V = sys.argv[2]; J = json.loads(json.load(open(sys.argv[1]))[0]['text']); sh = lambda *a: subprocess.run(a, check=True)
titles = {}
for d in range(234, 1000):
    b = block(d)
    if b: titles[re.match(r'## [٠-٩]+\. (.+?) \(', b).group(1)] = d
for m in J['media']:
    p = m['prompt']; t = re.search(r'اسمها: (.+?)!', p.split('[long pause]')[1]).group(1); d = titles[t]; W = f'{N}/{d}'; os.makedirs(W, exist_ok=True)
    sh('curl', '-sS', '-f', '-o', f'{W}/voice.mp3', m['url']); open(f'{W}/script.txt', 'w').write(p); open(f'{W}/V', 'w').write(V); sh('python3', f'{N}/align.py', W); w = json.load(open(f'{W}/words.json')); cta = 'ولو اتعلّمت' in p; C = f'{N}/common/cta_{V}'
    if cta and not os.path.exists(C + '.json'):
        c = [x for x in w if x['p'] == w[-1]['p']]; a = c[0]['t0'] - .15; sh('ffmpeg', '-loglevel', 'error', '-y', '-ss', str(a), '-i', f'{W}/voice.mp3', '-ar', '44100', '-ac', '1', C + '.wav')
        json.dump([dict(x, t0=x['t0'] - a, t1=x['t1'] - a) for x in c], open(C + '.json', 'w'), ensure_ascii=False)
    print(d, t, m['duration_secs'])
for m in J['media']:   # second pass: append the closing line
    t = re.search(r'اسمها: (.+?)!', m['prompt'].split('[long pause]')[1]).group(1); d = titles[t]; W = f'{N}/{d}'; w = json.load(open(f'{W}/words.json')); C = f'{N}/common/cta_{V}'
    if 'ولو اتعلّمت' in m['prompt']: continue
    sh('ffmpeg', '-loglevel', 'error', '-y', '-i', f'{W}/voice.mp3', '-ar', '44100', '-ac', '1', f'{W}/v0.wav'); L = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{W}/v0.wav'], capture_output=True, text=True).stdout)
    sh('ffmpeg', '-loglevel', 'error', '-y', '-i', f'{W}/v0.wav', '-i', C + '.wav', '-filter_complex', '[0][1]concat=n=2:v=0:a=1', '-b:a', '160k', f'{W}/voice.mp3'); q = w[-1]['p'] + 1
    json.dump(w + [dict(x, p=q, t0=round(x['t0'] + L, 3), t1=round(x['t1'] + L, 3)) for x in json.load(open(C + '.json'))], open(f'{W}/words.json', 'w'), ensure_ascii=False)
