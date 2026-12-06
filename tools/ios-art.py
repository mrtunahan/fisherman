# iOS app icon and launch image from the Hookly art. Android's icons are made elsewhere and are not touched here.
# Run: python3 tools/ios-art.py
import os
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XC = os.path.join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets')
# icon: one 1024 px picture, no transparency (App Store rejects an alpha channel); iOS rounds the corners itself
icon = Image.open(os.path.join(ROOT, 'assets', 'brand', 'hookly-icon-1024.png')).convert('RGB').resize((1024, 1024), Image.LANCZOS)
icon.save(os.path.join(XC, 'AppIcon.appiconset', 'AppIcon-512@2x.png'))
# launch image: the start poster with no button or text, on a square the launch screen crops to the phone's shape
poster = Image.open(os.path.join(ROOT, 'assets', 'brand', 'hookly-launch.png')).convert('RGB')   # start poster, empty button painted out
S = 2732; h = S; w = round(poster.width * h / poster.height); p = poster.resize((w, h), Image.LANCZOS)
bg = poster.resize((S, S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
bg.paste(p, ((S - w) // 2, 0))
for n in ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']:
    bg.save(os.path.join(XC, 'Splash.imageset', n))
print('icon + launch image written')
