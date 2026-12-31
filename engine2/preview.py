#!/usr/bin/env python3
"""preview.py spec.json out.jpg i:t i:t ... -> tiled stills"""
import sys, json, base64, os, subprocess
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__))
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; pts = [a.split(':') for a in sys.argv[3:]]
logo = 'data:image/png;base64,' + base64.b64encode(open(f'{D}/logo.png', 'rb').read()).decode()
_m = json.load(open(f'{D}/map.json')); mapd = {'land': _m['land'], 'eg': _m['ctr']['Egypt'], 'to': _m['ctr'].get(spec.get('mapName', ''), '')}
html = f"""<html><body style="margin:0"><div id="st"></div><script>{open(f'{D}/base.js').read()}
const LOGO={json.dumps(logo)};const SPEC={json.dumps(spec, ensure_ascii=False)};{open(f'{D}/scene.js').read()}
const MAP={json.dumps(mapd)};
{open(f'{D}/extra.js').read()}</script></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1920, 'height': 1080}); pg.set_content(html); pg.wait_for_timeout(400)
    fs = []
    for k, (i, t) in enumerate(pts):
        pg.evaluate(f"draw({i},{t})"); f = f'/tmp/pv{k:02d}.jpg'; open(f, 'wb').write(pg.screenshot(type='jpeg', quality=80)); fs.append(f)
    b.close()
cols = 3 if len(fs) > 4 else len(fs); rows = (len(fs) + cols - 1) // cols
ins = sum([['-i', f] for f in fs], [])
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', ''.join(f'[{k}]scale=640:-1[v{k}];' for k in range(len(fs))) + ''.join(f'[v{k}]' for k in range(len(fs))) + f'xstack=inputs={len(fs)}:layout=' + '|'.join(f'{(k % cols) * 640}_{(k // cols) * 360}' for k in range(len(fs))) if len(fs) > 1 else 'null', out])
