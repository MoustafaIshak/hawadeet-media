#!/usr/bin/env python3
"""render3.py spec.json outdir LOOK [scene indices...]   LOOK = 3d | 2d. Draws the scenes to outdir/sNN.mp4 (25 fps, 1920x1080).
   render3.py spec.json out.jpg LOOK pv i:t i:t ...       -> sheet of stills. The 2d look moves on twos (12.5 drawings a second)."""
import sys, json, base64, subprocess, os, time
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); E2 = os.path.join(D, '..', 'engine2')
spec_path, out, LOOK = sys.argv[1:4]; spec = json.load(open(spec_path)); rest = sys.argv[4:]; pv = bool(rest) and rest[0] == 'pv'; FPS = 25; R = lambda p: open(p).read()
logo = 'data:image/png;base64,' + base64.b64encode(open(f'{E2}/logo.png', 'rb').read()).decode()
_m = json.load(open(f'{E2}/map.json')); mapd = {'land': _m['land'], 'eg': _m['ctr']['Egypt'], 'to': _m['ctr'].get(spec.get('mapName', ''), '')}
js = [f"window.LOOK='{LOOK}';", R(f'{E2}/base.js') + f"\nconst LOGO={json.dumps(logo)};const SPEC={json.dumps(spec, ensure_ascii=False)};\n" + R(f'{E2}/scene.js').replace('const GAP = 225', 'const GAP = 345') + f"\nconst MAP={json.dumps(mapd)};\n" + R(f'{E2}/extra.js'), R(f'{D}/e3.min.js'), R(f'{D}/glue.js')]
html = '<html><head><style>body{margin:0;background:#000;overflow:hidden}</style></head><body><div id="st"></div><span style="font-family:Lalezar">ا</span>' + ''.join('<script>' + j.replace('</script', '<\\/script') + '</script>' for j in js) + '</body></html>'
if not pv: os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1080}); pg.on('pageerror', lambda e: print('ERR', str(e)[:700], flush=True)); pg.on('console', lambda m: print('LOG', m.text[:300], flush=True) if m.type == 'error' else None)
    pg.set_content(html); pg.evaluate("document.fonts.ready"); pg.evaluate("E3READY"); pg.wait_for_timeout(300); cdp = pg.context.new_cdp_session(pg)
    shot = lambda q=93: base64.b64decode(cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': q, 'optimizeForSpeed': True})['data'])
    if pv:
        fs = []; tm = time.time()
        for k, a in enumerate(rest[1:]):
            i, t = a.split(':'); pg.evaluate(f"draw({i},{t})"); f = f'/tmp/p3_{k:02d}.jpg'; open(f, 'wb').write(shot(85)); fs.append(f)
        print('s/still', round((time.time() - tm) / len(fs), 2)); c = 3 if len(fs) > 4 else 2; n = len(fs)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *sum([['-i', f] for f in fs], []), '-filter_complex', ''.join(f'[{k}]scale=800:-1[v{k}];' for k in range(n)) + ''.join(f'[v{k}]' for k in range(n)) + f'xstack=inputs={n}:layout=' + '|'.join(f'{k % c * 800}_{k // c * 450}' for k in range(n)), out])
    else:
        for i in ([int(a) for a in rest] or range(len(spec['scenes']))):
            n = spec['scenes'][i]['frames']; fin = f'{out}/s{i:02d}.mp4'; tmp = f'{out}/tmp{i:02d}.mp4'; tm = time.time()
            if os.path.exists(fin): continue
            ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-threads', '1', '-video_track_timescale', '12800', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
            for f in range(n):
                if LOOK != '2d' or f % 2 == 0: pg.evaluate(f"draw({i},{f / FPS})"); im = shot()
                ff.stdin.write(im)
            ff.stdin.close(); ff.wait(); os.replace(tmp, fin); print('done', i, n, round((time.time() - tm) / n, 2), 's/frame', flush=True)
    b.close()
