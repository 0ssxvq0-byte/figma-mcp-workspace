# Copies the TRUE FLAT variants ("2nd") of the Free Icon Pack 3.0.1 (Basic) into assets/pk/<ui name>.png (256px).
# "1st" = angled 2.5D, "White"/"Black" = silhouettes, "Outline" = outlined: none of those are used.
# Usage: /usr/bin/python3 tools/import_flat_pack.py "<path to 'Free Icon Pack 3.0.1 (Basic)'>" [contact_sheet.png]
import sys, glob, os, colorsys
from PIL import Image, ImageDraw
root = sys.argv[1]; sheet = sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs('assets/pk', exist_ok=True)
MAP = {  # ui name: pack file stem (without " 256px.png")
 'check': 'Checkmark 2nd', 'close': 'X 2nd', 'plus': 'Plus 2nd', 'info': 'Info 2nd', 'excl': 'Exclamation Mark 2nd', 'warn': 'Warning 2nd', 'person': 'Player 2nd',
 'globe': 'Green Planet 2nd', 'search': 'Magnifying Glass 2nd', 'trash': 'Trash Can 2nd', 'lightning': 'Lighting 2nd', 'sound': 'Sound ON', 'shield': 'Shield 2nd', 'lock': 'Lock 2nd',
 'sword': 'Sword 2nd', 'book': 'Green Book 2nd', 'clover': 'Clover 2nd', 'clover3': 'Purple Clover 2nd', 'robux': 'Golden Robux 2nd', 'admin': 'Golden Medal 2nd', 'pin': 'Location Pin 2nd',
 'coin': 'Golden Coin 2nd', 'clock': 'Clock 2nd', 'home': 'Green House 2nd', 'skull': 'Skull 2nd', 'crown': 'Crown 2nd', 'cart': 'Red Shopping Bag 2nd', 'gift': 'Purple Gift 2nd',
 'calendar': 'Calendar 2nd', 'heart': 'Heart 2nd', 'star': 'Golden Star 2nd', 'music': 'Music ON 2nd', 'settings': 'Settings 1 2nd', 'codes': 'Codes 2nd',
}
def find(stem):
    m = [f for f in glob.glob(os.path.join(root, '**', stem + ' 256px.png'), recursive=True) if 'Outline' not in f]
    return m[0] if m else None
out = {}
for k, stem in MAP.items():
    f = find(stem)
    if not f: print('MISSING', k, stem); continue
    out[k] = (Image.open(f).convert('RGBA'), stem)
def recolor(im, shift=None, sat=None, val=None):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if shift is not None: h = (h + shift) % 1
            if sat is not None: s = min(1, s * sat)
            if val is not None: v = min(1, v * val)
            r, g, b = colorsys.hsv_to_rgb(h, s, v); px[x, y] = (int(r * 255), int(g * 255), int(b * 255), a)
    return im
out['settings'] = (recolor(out['settings'][0].copy(), sat=.12), 'Settings 1 2nd, desaturated to grey')
out['clover2'] = (recolor(out['clover'][0].copy(), shift=-0.20, sat=1.15, val=1.35), 'Clover 2nd, hue-shifted to gold')
out['shilling'] = out['coin']
def pile(n, pos):
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); c = out['coin'][0]
    for (x, y, s) in pos: t = c.resize((int(256 * s), int(256 * s)), Image.LANCZOS); im.alpha_composite(t, (x, y))
    return (im, f'{n} x Golden Coin 2nd')
out['coins1'] = pile(1, [(48, 48, .62)])
out['coins2'] = pile(2, [(10, 70, .56), (92, 92, .56)])
out['coins3'] = pile(3, [(8, 100, .5), (98, 100, .5), (52, 30, .56)])
out['coins4'] = pile(5, [(4, 110, .46), (104, 110, .46), (54, 118, .46), (26, 44, .5), (78, 40, .5)])
for k, (im, _) in out.items():
    im.crop(im.getbbox() or (0, 0, 256, 256)) if False else None
    im.resize((192, 192), Image.LANCZOS).save(f'assets/pk/{k}.png', optimize=True)
print('imported', len(out))
if sheet:
    cols = 8; S = 150; names = sorted(out); rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * S + 20, rows * (S + 34) + 20), (235, 238, 245, 255)); d = ImageDraw.Draw(im)
    for i, k in enumerate(names):
        x = 10 + (i % cols) * S; y = 10 + (i // cols) * (S + 34); ic = out[k][0].copy(); ic.thumbnail((S - 20, S - 20), Image.LANCZOS)
        im.alpha_composite(ic, (x + (S - ic.width) // 2, y)); d.text((x + 4, y + S - 14), k, fill=(20, 20, 40)); d.text((x + 4, y + S - 2), out[k][1][:26], fill=(90, 90, 110))
    im.save(sheet)
