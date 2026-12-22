#!/usr/bin/env python3
"""python3 pack.py <capture folder>: the pictures and the places of the items, into ../scr.js.

Only the pictures the steps can name go in (all of them); equal ones are kept once, as
lossless WebP. The system bar, the keyboard and the AnyDesk window are pictures of a real
collector (../img/real/), with a made-up AnyDesk number."""
import base64, hashlib, io, json, pathlib, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

cap, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent
m = json.loads((cap / 'manifest.json').read_text())
imgs, seen = [], {}
def add(path):
    im = Image.open(path).convert('RGB')
    h = hashlib.md5(im.tobytes()).hexdigest()
    if h not in seen:
        seen[h] = len(imgs); imgs.append(im)
    return seen[h]
def webp(im):
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=60, method=4)
    return base64.b64encode(b.getvalue()).decode()
out = {
    'states': {k: add(cap / f) for k, f in m['states'].items()},
    'seqs': {k: [[t, add(cap / f)] for t, f in v] for k, v in m['seqs'].items()},
    'items': {k: [round(x) for x in v] for k, v in m['items'].items()},
    'taps': {k: [round(x) for x in v] for k, v in m['taps'].items()},
}
for n in ('bars', 'keyboard', 'anydesk'): out['states']['@' + n] = add(here / f'img/real/{n}.png')
with ThreadPoolExecutor(6) as pool: out['img'] = list(pool.map(webp, imgs))
js = 'const SCR = ' + json.dumps(out, separators=(',', ':')) + ';\n'
(here / 'scr.js').write_text('// made by capture/pack.py: do not edit\n' + js)
print(len(imgs), 'pictures', round(len(js) / 1e6, 2), 'MB')
