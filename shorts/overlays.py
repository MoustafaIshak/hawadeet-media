#!/usr/bin/env python3
"""overlays.py -> ov/<ep>.png (transparent frame overlay) and ov/<ep>_end.png (end card) for every ep in meta.tsv"""
import base64, os, html
from playwright.sync_api import sync_playwright
os.makedirs('/root/sh/ov', exist_ok=True)
logo = 'data:image/png;base64,' + base64.b64encode(open('/root/fix/engine2/logo.png', 'rb').read()).decode()
CSS = """*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1920px;background:transparent;font-family:Cairo;direction:rtl}
.brand{position:absolute;top:70px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px}
.brand img{width:110px;height:110px;border-radius:50%;box-shadow:0 4px 14px #0006}
.brand span{font:800 44px Cairo;color:#fff;text-shadow:0 3px 8px #000a}
.title{position:absolute;top:200px;left:50px;right:50px;height:320px;display:flex;align-items:center;justify-content:center;text-align:center;
 font:84px/1.25 Lalezar;color:#fff;-webkit-text-stroke:10px #311b92;paint-order:stroke fill;text-shadow:0 6px 16px #0008}
.pill{position:absolute;top:1440px;left:0;right:0;text-align:center}
.pill span{display:inline-block;background:#ffd54f;color:#311b92;font:800 46px Cairo;padding:14px 44px;border-radius:60px;border:5px solid #311b92;box-shadow:0 6px 16px #0007}
.end{width:1080px;height:1920px;background:linear-gradient(#7e57c2,#311b92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px;text-align:center}
.end img{width:300px;height:300px;border-radius:50%;box-shadow:0 10px 30px #0008}
.end h1{font:120px Lalezar;color:#ffd54f;-webkit-text-stroke:8px #1a0f4a;paint-order:stroke fill}
.end p{font:800 60px/1.5 Cairo;color:#fff}
.end b{font:800 54px Cairo;background:#e53935;color:#fff;padding:16px 50px;border-radius:60px;border:5px solid #fff}"""
rows = [l.rstrip('\n').split('\t') for l in open('/root/sh/meta.tsv', encoding='utf-8')]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    for ep, when, title, _ in rows:
        pg.set_content(f"""<html><head><style>{CSS}</style></head><body>
<div class="brand"><img src="{logo}"><span>حواديت حول العالم</span></div>
<div class="title">{html.escape(title)}</div>
<div class="pill"><span>الحدوتة كاملة على القناة 🎈</span></div></body></html>""")
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
        pg.screenshot(path=f'/root/sh/ov/{ep}.png', omit_background=True)
        pg.set_content(f"""<html><head><style>{CSS}</style></head><body><div class="end"><img src="{logo}">
<h1>يا ترى حصل إيه؟ 🤔</h1><p>شوفوا الحدوتة كاملة<br>على قناة حواديت حول العالم 🎈</p><b>اشتركوا ✅</b></div></body></html>""")
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(150)
        pg.screenshot(path=f'/root/sh/ov/{ep}_end.png')
    b.close()
print('ok', len(rows))
