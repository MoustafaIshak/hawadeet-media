#!/usr/bin/env python3
"""thumb.py DOC -> thumb.jpg 1280x720"""
import sys, json, subprocess
sys.path.insert(0, '/root/fix/new'); from cfg import CFG, COUNTRY
d = sys.argv[1]; W = f'/root/fix/new/{d}'; c = CFG[int(d)]; s = json.load(open(f'{W}/spec.json')); P = json.load(open(f'{W}/plan.json'))
ids = [k for k in s['cast'] if k not in (s['hero'], 'bolbol')]
s['scenes'] = [{'kind': 'thumb', 'words': c['words'], 'hero': s['hero'], 'other': None, 'mood': c.get('tmood', 'o'), 'bg': c.get('hook_bg', c['bg']), 'prop': c.get('tprop', c['prop']), 'flag': COUNTRY[P['country']]['flag'], 'dur': 1, 'frames': 1}]
json.dump(s, open(f'{W}/thumb.json', 'w'), ensure_ascii=False)
LOOK = open(f'{W}/look').read().strip() if __import__('os').path.exists(f'{W}/look') else 'old'
if LOOK == 'old': subprocess.run(['python3', '/root/fix/engine2/preview.py', f'{W}/thumb.json', f'{W}/t.jpg', '0:0'], check=True)
else: subprocess.run(['python3', '/root/fix/engine3/render3.py', f'{W}/thumb.json', f'{W}/t.jpg', LOOK, 'pv', '0:0', '0:0'], check=True); __import__('shutil').copy('/tmp/p3_00.jpg', '/tmp/pv00.jpg')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/pv00.jpg', '-vf', 'scale=1280:720', '-q:v', '3', f'{W}/thumb.jpg'], check=True)
