#!/usr/bin/env python3
"""Builds the launch posters from assets/brand/hooook-giris-src.webp (1024 x 1536, Turkish text drawn in).

- hooook-giris-tr.webp: the poster as drawn, extended above (mirrored water surface) and below (tiled sand)
  so tall phones are filled without stretching or blur.
- hooook-giris-base.webp: the same with "Maceraya dal!" and "Oyna" painted out; the game writes the
  words in the player's language on top of it.
Both are 1024 x (TOP + 1536 + BOTTOM); the game places them so the original poster stays in view.
Run: python3 tools/splash-art.py, then npm run build. It also writes both posters into src/hooook.html.
"""
from PIL import Image, ImageFilter
import os
HERE = os.path.dirname(os.path.abspath(__file__)); BR = os.path.join(HERE, '..', 'assets', 'brand')
TOP, BOTTOM = 380, 380

def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def paint_out(im):
    """Fill a box with, per row, a straight blend between the colours just left and right of it."""
    px = im.load()
    def fill(x0, x1, y0, y1, xl, xr):
        for y in range(y0, y1 + 1):
            a, b = px[xl, y], px[xr, y]
            for x in range(x0, x1 + 1): px[x, y] = lerp(a, b, (x - xl) / (xr - xl))
    fill(244, 782, 786, 882, 238, 788)     # "Maceraya dal!" on the water
    fill(310, 716, 946, 1062, 298, 728)    # "▶ Oyna" on the yellow button (the yellow only changes top to bottom)
    # soften the painted water a little so it matches the grain around it
    box = (238, 780, 790, 888); im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(1.2)), box)
    return im

def extend(im):
    W, H = im.size; out = Image.new('RGB', (W, TOP + H + BOTTOM))
    # above: the water surface mirrored, fading to a lighter surface colour
    # only the strip of surface above the fish, mirrored back and forth so the seam always matches
    strip = im.crop((0, 0, W, 140)); top = Image.new('RGB', (W, TOP)); y = TOP; flip = True
    while y > 0:
        piece = strip.transpose(Image.FLIP_TOP_BOTTOM) if flip else strip; y -= piece.height; top.paste(piece, (0, y)); flip = not flip
    light = Image.new('RGB', (W, TOP), (150, 236, 240)); mask = Image.linear_gradient('L').resize((W, TOP)).transpose(Image.FLIP_TOP_BOTTOM).point(lambda v: int(v * .45))
    top = Image.composite(light, top, mask); out.paste(top, (0, 0))
    out.paste(im, (0, TOP))
    # below: the last band of sand, mirrored back and forth, getting a little darker
    band = im.crop((0, H - 46, W, H)); y = TOP + H; flip = True
    while y < out.height:
        piece = band.transpose(Image.FLIP_TOP_BOTTOM) if flip else band; out.paste(piece, (0, y)); y += piece.height; flip = not flip
    dark = Image.new('RGB', (W, BOTTOM), (150, 92, 40)); m2 = Image.linear_gradient('L').resize((W, BOTTOM)).point(lambda v: int(v * .35))
    out.paste(Image.composite(dark, out.crop((0, TOP + H, W, out.height)), m2), (0, TOP + H))
    return out

src = Image.open(os.path.join(BR, 'hooook-giris-src.webp')).convert('RGB'); assert src.size == (1024, 1536), src.size
extend(src).save(os.path.join(BR, 'hooook-giris-tr.webp'), 'WEBP', quality=74, method=6)
extend(paint_out(src.copy())).save(os.path.join(BR, 'hooook-giris-base.webp'), 'WEBP', quality=74, method=6)
for n in ('hooook-giris-tr.webp', 'hooook-giris-base.webp'): print(n, os.path.getsize(os.path.join(BR, n)))

# write both posters into the game's source, so the next build ships them
import base64, re
SRC = os.path.join(HERE, '..', 'src', 'hooook.html'); html = open(SRC, encoding='utf8').read()
for const, name in (('SPLASH_TR', 'hooook-giris-tr.webp'), ('SPLASH_BASE', 'hooook-giris-base.webp')):
    uri = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(BR, name), 'rb').read()).decode()
    html, n = re.subn(r"const " + const + r" = '[^']*';", lambda m: "const " + const + " = '" + uri + "';", html); assert n == 1, const
open(SRC, 'w', encoding='utf8').write(html); print('src/hooook.html updated; now run: npm run build')
