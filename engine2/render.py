#!/usr/bin/env python3
"""render.py spec.json outdir [scene indices...] -- renders each scene to outdir/sNN.mp4 at 25 fps, 1920x1080"""
import sys, json, base64, subprocess, os
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__))
spec_path, outdir = sys.argv[1], sys.argv[2]
spec = json.load(open(spec_path))
idx = [int(a) for a in sys.argv[3:]] or list(range(len(spec['scenes'])))
FPS = 25
logo = 'data:image/png;base64,' + base64.b64encode(open(f'{D}/logo.png', 'rb').read()).decode()
_m = json.load(open(f'{D}/map.json')); mapd = {'land': _m['land'], 'eg': _m['ctr']['Egypt'], 'to': _m['ctr'].get(spec.get('mapName', ''), '')}
html = f"""<html><head><style>body{{margin:0;background:#000}}</style></head><body><div id="st"></div>
<script>{open(f'{D}/base.js').read()}
const LOGO={json.dumps(logo)};
const SPEC={json.dumps(spec, ensure_ascii=False)};
{open(f'{D}/scene.js').read()}
const MAP={json.dumps(mapd)};
{open(f'{D}/extra.js').read()}</script></body></html>"""
os.makedirs(outdir, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.set_content(html); pg.wait_for_timeout(500)
    pg.evaluate("document.fonts.ready")
    cdp = pg.context.new_cdp_session(pg)
    for i in idx:
        sc = spec['scenes'][i]; n = sc['frames']
        fin = f'{outdir}/s{i:02d}.mp4'; out = f'{outdir}/tmp{i:02d}.mp4'
        if os.path.exists(fin): continue
        ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-threads', '1', '-video_track_timescale', '12800', '-pix_fmt', 'yuv420p', '-r', str(FPS), out], stdin=subprocess.PIPE)
        for f in range(n):
            pg.evaluate(f"draw({i},{f / FPS})")
            ff.stdin.write(base64.b64decode(cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 92, 'optimizeForSpeed': True})['data']))
        ff.stdin.close(); ff.wait(); os.replace(out, fin)
        print('done', i, n, flush=True)
    b.close()
