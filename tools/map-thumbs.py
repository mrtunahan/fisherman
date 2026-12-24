# Small copies of the 25 map pictures (assets/maps/<id>.webp, 960 px) for places that show them as icons or
# small tiles: profile collections, ranking lists, duel map buttons, power cards. Decoding a 960 px picture for a
# 90 px tile costs a phone ~27x the pixels and shows up as a hitch when the page opens.
# Run: python3 tools/map-thumbs.py   (then node tools/build.js)
import os, re
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'maps')
html = open(os.path.join(ROOT, 'src', 'hooook.html'), encoding='utf-8').read()
ids = re.findall(r"\{ id:'([a-z]+)', name:'w_", html)
SIZE = 320
for i in ids:
    p = os.path.join(SRC, i + '.webp')
    if not os.path.exists(p): print('missing', i); continue
    im = Image.open(p).convert('RGB'); im.thumbnail((SIZE, SIZE), Image.LANCZOS)
    out = os.path.join(SRC, 'th-' + i + '.webp'); im.save(out, quality=82, method=6)
print(len(ids), 'thumbnails,', SIZE, 'px')
