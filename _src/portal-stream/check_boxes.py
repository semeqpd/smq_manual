"""Every box of a Portal Stream manual whose item is not wholly seen on the screen
(cut by the window, a box that scrolls or the page footer), and the numbered marks
that are hidden. usage: python3 check_boxes.py ../../portal_stream/portal-stream-mte.html [pt|en]"""
import sys, time, pathlib, json
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from render_video import Chrome
ch = Chrome()
try:
    ch.open(pathlib.Path(sys.argv[1]).resolve().as_uri() + f'?video=1&lang={(sys.argv[2] if len(sys.argv) > 2 else 'pt')}')
    t0 = time.time()
    while True:
        try:
            if ch.eval('!!window.__video'): break
        except RuntimeError: pass
        if time.time() - t0 > 60: sys.exit('not ready')
        time.sleep(0.3)
    stops = ch.eval('window.__video.stops()')
    for k, st in enumerate(stops):
        title = ch.eval(f'window.__video.at({st["t"]})')
        c = ch.eval('window.__video.check()')
        n = c['note']
        bad = n and (n.get('missing') or n['seen'] < 0.97)
        mk = [m for m in c['marks'] if m.get('missing') or m.get('seen', 1) < 0.5]
        if bad or (not n and title):
            print(f'{k:03d} s{st["step"]+1:02d} NOTE {title!r} {n}')
        for m in mk:
            print(f'{k:03d} s{st["step"]+1:02d} mark {m["n"]} {m}')
    print('stops', len(stops))
finally:
    ch.close()
