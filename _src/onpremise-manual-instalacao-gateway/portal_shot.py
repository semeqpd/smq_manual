#!/usr/bin/env python3
"""Draws assets/portal-provisionamento.webp from the Portal OnPremise manual (Admin): the
Provisionamento page, empty, on a window of 1640 px, and prints where its fields are (CSS px),
the numbers of drawPortal in screens.js. usage: python3 portal_shot.py"""
import base64, io, json, pathlib, sys, time
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import render_video as rv
from PIL import Image
W, S = 1640, 1.25
ch = rv.Chrome()
try:
    ch.open((HERE.parents[1] / 'portal_onpremise/portal-onpremise-admin.html').as_uri() + '?video=1&lang=pt')
    for _ in range(80):
        time.sleep(.3)
        try:
            if ch.eval('!!window.__video'): break
        except RuntimeError: pass
    for s in ch.eval('window.__video.stops()'):
        ch.eval(f'window.__video.at({s["t"]})')
        if ch.eval("!!document.getElementById('portal').contentDocument.querySelector('#form-gateway-config')"): break
    # the window first: the page fits its stage to it on resize
    ch.call('Emulation.setDeviceMetricsOverride', {'width': W, 'height': 916, 'deviceScaleFactor': S, 'mobile': False})
    time.sleep(.5)
    ch.eval("""(()=>{const f=document.getElementById('portal');f.style.cssText+=';width:%dpx;height:845px;position:fixed;top:0;left:0;z-index:99999';
      document.getElementById('screen').style.cssText+=';transform:none;overflow:visible';document.getElementById('stage').style.cssText='position:fixed;inset:0;overflow:visible';
      document.getElementById('chrome').style.zIndex=9999;for(const e of document.querySelectorAll('#cursor,#note,#hl,#lines,#marks,#cap,.taskbar,#ring'))e.style.display='none';f.contentWindow.scrollTo(0,0)})()""" % W)
    H = ch.eval("document.getElementById('portal').contentDocument.documentElement.scrollHeight")
    assert H == 916, H   # the height of the window above: change both together
    ch.eval(f"document.getElementById('portal').style.height='{H}px'")
    time.sleep(.5)
    print(H, ch.eval("""(()=>{const d=document.getElementById('portal').contentDocument,o={};
      for(const q of ['#plant','#network','#network_pass','#fd-include','#include-label','#dns','#download-gateway-config','#aside-admin-gateway-config','.navbar-header','.aside','footer.footer','#include_pass']){const r=d.querySelector(q)?.getBoundingClientRect();o[q]=r&&[r.x,r.y,r.width,r.height].map(v=>+v.toFixed(1))}
      o.menu=[...d.querySelectorAll('.navbar-menu>.nav-item')].map(x=>Math.round(x.getBoundingClientRect().top));o.plant=d.querySelector('#plant').value;return JSON.stringify(o)})()"""))
    im = Image.open(io.BytesIO(base64.b64decode(ch.call('Page.captureScreenshot', {'format': 'png'})['data']))).convert('RGB')
    im.save(HERE / 'assets/portal-provisionamento.webp', quality=88, method=6)
finally:
    ch.close()
