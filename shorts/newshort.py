#!/usr/bin/env python3
"""newshort.py DOC "TITLE EMOJI" [DOC "TITLE EMOJI" ...] -> /root/sh/out/EP.mp4 (1080x1920 YouTube Short) for new-style episodes (EP = DOC-12)"""
import sys, json, os, subprocess, shutil
S = '/root/sh'; a = sys.argv[1:]; jobs = list(zip(a[::2], a[1::2]))
for d in ('src', 'th', 'ov', 'out'): os.makedirs(f'{S}/{d}', exist_ok=True)
bf = f'{S}/bounds.json'; B = json.load(open(bf)) if os.path.exists(bf) else {}
rows = []
for doc, title in jobs:
    W = f'/root/fix/new/{doc}'; P = json.load(open(f'{W}/plan.json')); t = P['tpos']; ep = str(P['ep']); f = lambda k: round(t[k] * 25)
    n = sum(k.isdigit() for k in t)
    # hook, then straight into the story: scene 1 title, 2 view, 3 map are skipped
    B[ep] = {'hookEnd': f('intro'), 'iris': [f('1')] + [f(str(k)) for k in range(4, n)]}
    dst = f'{S}/src/{ep}.mp4'; os.path.lexists(dst) and os.remove(dst); os.symlink(f'{W}/final.mp4', dst); shutil.copy(f'{W}/thumb.jpg', f'{S}/th/{ep}.jpg'); rows.append(f'{ep}\t-\t{title}\t-')
json.dump(B, open(bf, 'w')); open(f'{S}/meta.tsv', 'w').write('\n'.join(rows) + '\n')
subprocess.run(['python3', f'{S}/overlays.py'], check=True)
for r in rows: subprocess.run(['python3', f'{S}/short.py', r.split('\t')[0]], check=True); print('short', r.split('\t')[0], flush=True)
