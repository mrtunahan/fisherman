#!/usr/bin/env python3
"""Builds the map screen pictures from the designer's two folders.

  python3 tools/atlas-art.py <PNG folder> <atlas folder>

- assets/maps/<id>.webp       the map's theme picture (from atlas/<id>.webp), shown behind the map screen
- assets/maps/card-<id>.webp  the illustration at the top of the map's card (cut from PNG/NN-<id>.png), 1120 px wide

The card PNGs are 720 x 1280 screenshots; the illustration sits at x 58..662 under the card's top edge.
The card's words are drawn by the game in the player's language, so only the picture is kept.
tools/build.js copies assets/maps into www/maps and play/maps.
"""
import sys, os, re, glob, shutil
from PIL import Image
png_dir, atlas_dir = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'maps'); os.makedirs(OUT, exist_ok=True)

# The theme pictures arrive at about 250 px and the card pictures at about 600 px. With a super-resolution model (HOOOOK_SR_MODEL = path to EDSR_x4.pb, and
# opencv-contrib-python-headless 4.x installed) they are rebuilt at 4x and lightly sharpened; otherwise they are
# enlarged with Lanczos. Themes end up 960 px wide, cards 1120 px (sharp on 2x and 3x phone screens).
SR = None
if os.environ.get('HOOOOK_SR_MODEL'):
    import cv2, numpy as np
    SR = cv2.dnn_superres.DnnSuperResImpl_create(); SR.readModel(os.environ['HOOOOK_SR_MODEL']); SR.setModel('edsr', 4)
def upscale(im, w=960):
    from PIL import ImageFilter
    if SR is not None:
        import cv2, numpy as np
        up = SR.upsample(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)); im = Image.fromarray(cv2.cvtColor(up, cv2.COLOR_BGR2RGB))
        im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)

def top_edge(im):
    """The card's dark top border, looked for in the middle column (usually y 212)."""
    px = im.load()
    for y in range(190, 260):
        if all(sum(px[x, y]) < 160 for x in (200, 360, 520)): return y
    return 212

for f in sorted(glob.glob(os.path.join(png_dir, '*.png'))):
    m = re.match(r'(\d\d)-([a-z]+)\.png$', os.path.basename(f))
    if not m: continue
    mid = m.group(2); im = Image.open(f).convert('RGB'); dy = top_edge(im) - 212
    art = upscale(im.crop((58, 222 + dy, 662, 626 + dy)), 1120)
    art.save(os.path.join(OUT, f'card-{mid}.webp'), 'WEBP', quality=80, method=6)
    theme = os.path.join(atlas_dir, mid + '.webp')
    if os.path.exists(theme): upscale(Image.open(theme).convert('RGB')).save(os.path.join(OUT, f'{mid}.webp'), 'WEBP', quality=80, method=6)
    else: print('no theme picture for', mid)
total = sum(os.path.getsize(os.path.join(OUT, n)) for n in os.listdir(OUT))
print(len(os.listdir(OUT)), 'files,', round(total / 1024), 'KB')
