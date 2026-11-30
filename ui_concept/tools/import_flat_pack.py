# Builds assets/pk/ from the Free Icon Pack 3.0.1 (Basic) using the agreed hybrid rules:
#   * "2nd" (standard upright flat) wherever the pack has both versions
#   * "1st" (tilted) only for currencies and the event clover, MIRRORED so every tilted icon leans LEFT
#   * potions: the pack's "1st" potions traced 1-to-1 into editable SVG (tools/trace_svg.py)
#   * our own drawn icons are used for anything not listed here (settings, calendar, book, check, gift, pin,
#     rotate, admin, globe, trash ...): those names are simply not written to assets/pk.
# Usage: /usr/bin/python3 tools/import_flat_pack.py "<path to 'Free Icon Pack 3.0.1 (Basic)'>" [contact_sheet.png]
import sys, glob, os, colorsys, math
from PIL import Image, ImageDraw, ImageOps
sys.path.insert(0, os.path.dirname(__file__))
from trace_svg import trace

root = sys.argv[1]; sheet = sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs('assets/pk', exist_ok=True)
for f in glob.glob('assets/pk/*'): os.remove(f)   # this script owns the folder

FLAT = {  # ui name: pack "2nd" file stem
 'close': 'X', 'plus': 'Plus', 'minus': 'Minus', 'info': 'Info', 'excl': 'Exclamation Mark', 'question': 'Question Mark', 'skip': 'Skip',
 'warn': 'Warning', 'person': 'Player', 'search': 'Magnifying Glass', 'lightning': 'Lighting', 'shield': 'Shield', 'lock': 'Lock',
 'sword': 'Sword', 'clock': 'Clock', 'skull': 'Skull', 'crown': 'Crown', 'cart': 'Red Shopping Bag', 'basket': 'Red Shopping Cart', 'heart': 'Heart',
 'star': 'Golden Star', 'music': 'Music ON', 'codes': 'Codes',
}
def find(stem):
    m = [f for f in glob.glob(os.path.join(root, '**', stem + ' 256px.png'), recursive=True) if 'Outline' not in f]
    return m[0] if m else None
def load(stem): f = find(stem); return Image.open(f).convert('RGBA') if f else None
def recolor(im, shift=0, sat=1, val=1):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            r, g, b = colorsys.hsv_to_rgb((h + shift) % 1, min(1, s * sat), min(1, v * val)); px[x, y] = (int(r * 255), int(g * 255), int(b * 255), a)
    return im
def ramp(im, stops):
    # recolour by brightness onto a colour ramp (keeps every shading step, swaps the hue cleanly)
    im = im.copy(); px = im.load()
    def at(t):
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t <= t1: k = (t - t0) / ((t1 - t0) or 1); return tuple(int(c0[i] + (c1[i] - c0[i]) * k) for i in range(3))
        return stops[-1][1]
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a: px[x, y] = at((.299 * r + .587 * g + .114 * b) / 255) + (a,)   # luminance, so gold shades stay distinct
    return im
def rainbow(im):
    # a hue sweep across the icon (top-left red to bottom-right violet), keeping the pack's own shading
    im = im.copy(); px = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if not a: continue
            _, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            h = ((x + y) / (W + H)) * .82
            r, g, b = colorsys.hsv_to_rgb(h, min(1, .35 + s * .75), min(1, v * 1.12 + .06)); px[x, y] = (int(r * 255), int(g * 255), int(b * 255), a)
    return im
def white(im):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            a = px[x, y][3]
            if a: px[x, y] = (255, 255, 255, a)   # pure white, original alpha kept
    return im
def leaf_coin(im):
    # paint the "$" out of the pack coin and emboss a leaf in its place, in the same raised style
    im = im.copy(); px = im.load(); base = (255, 163, 29)
    near = lambda c, t, d: sum((c[i] - t[i]) ** 2 for i in range(3)) < d * d
    for y in range(76, 190):
        for x in range(104, 184):
            c = px[x, y][:3]
            if near(c, (255, 212, 31), 24) or near(c, (255, 143, 30), 26) or near(c, (255, 103, 36), 30) or near(c, (255, 126, 34), 22): px[x, y] = base + (255,)
    K = 4; L = Image.new('RGBA', (256 * K, 256 * K), (0, 0, 0, 0)); d = ImageDraw.Draw(L); a = math.radians(38); c = (143, 132)
    def leaf(cx, cy, w, h):
        pts = [(0, -1), (.5, -.62), (.86, -.1), (.78, .42), (.4, .84), (0, 1), (-.4, .84), (-.78, .42), (-.86, -.1), (-.5, -.62)]
        return [((cx + x * w / 2 * math.cos(a) - y * h / 2 * math.sin(a)) * K, (cy + x * w / 2 * math.sin(a) + y * h / 2 * math.cos(a)) * K) for x, y in pts]
    for k in range(7, 0, -1): d.polygon(leaf(c[0] - k * .8, c[1] + k * .9, 54, 96), fill=(255, 126, 34, 255))
    d.polygon(leaf(c[0], c[1], 54, 96), fill=(255, 212, 31, 255))
    p0 = (c[0] + 34 * math.sin(a), c[1] - 34 * math.cos(a)); p1 = (c[0] - 38 * math.sin(a), c[1] + 38 * math.cos(a))
    d.line([(p0[0] * K, p0[1] * K), (p1[0] * K, p1[1] * K)], fill=(255, 163, 29, 255), width=int(4.2 * K))
    im.alpha_composite(L.resize((256, 256), Image.LANCZOS)); return im
left = ImageOps.mirror   # every tilted pack icon is mirrored so it leans left

out = {}
for k, stem in FLAT.items():
    im = load(stem + ' 2nd') or load(stem)
    if im is None: print('MISSING', k, stem); continue
    out[k] = (im, stem + ' 2nd')
# currencies: tilted "1st", leaning left
# white, with the pack's shading kept as very light greys so the hexagon still reads (a flat white silhouette loses its shape)
out['robux'] = (left(ramp(load('Golden Robux 1st'), [(.35, (150, 162, 180)), (.6, (205, 213, 224)), (.75, (236, 240, 245)), (.85, (255, 255, 255))])), 'Golden Robux 1st, white, leans left')
coin = left(leaf_coin(load('Golden Coin 1st'))); out['coin'] = (coin, 'Golden Coin 1st + leaf, leans left'); out['shilling'] = out['coin']
def pile(pos, label):
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
    for (x, y, s) in pos: im.alpha_composite(coin.resize((int(256 * s), int(256 * s)), Image.LANCZOS), (x, y))
    return (im, label)
out['coins1'] = pile([(48, 48, .62)], '1 coin')
out['coins2'] = pile([(10, 70, .56), (92, 92, .56)], '2 coins')
out['coins3'] = pile([(8, 100, .5), (98, 100, .5), (52, 30, .56)], '3 coins')
out['coins4'] = pile([(4, 110, .46), (104, 110, .46), (54, 118, .46), (26, 44, .5), (78, 40, .5)], '5 coins')
# event clover: pack "1st", leaning left, in our palette (tier 1 green, tier 2 gold, tier 3 purple)
cl = load('Clover 1st')
out['clover'] = (left(recolor(cl, shift=.03, sat=1.1, val=1.05)), 'Clover 1st, our green, leans left')
out['clover2'] = (left(ramp(cl, [(.15, (150, 60, 0)), (.35, (232, 120, 12)), (.55, (255, 190, 30)), (.8, (255, 236, 120))])), 'Clover 1st, gold, leans left')
out['clover3'] = (left(rainbow(cl)), 'Clover 1st, rainbow sweep, leans left')
out['basket3d'] = (left(load('Red Shopping Cart 1st')), 'Red Shopping Cart 1st (3D), leans left')
out['gift_starter'] = (load('Purple Gift 1st'), 'Purple Gift 1st, as is')   # Starter Pack icon: the pack's original tilted gift
for k, (im, _) in out.items(): im.resize((192, 192), Image.LANCZOS).save(f'assets/pk/{k}.png', optimize=True)
# potions: the pack "1st" potions traced into editable SVG
pots = {'potion': 'Green Potion 1st', 'potion_blue': 'Blue Potion 1st', 'potion_purple': 'Purple Potion 1st'}
for k, stem in pots.items(): trace(find(stem), f'assets/pk/{k}.svg', 16)
print('imported', len(out), 'png +', len(pots), 'svg')
if sheet:
    for k, stem in pots.items(): out[k] = (load(stem), stem + ' -> traced SVG')
    cols = 8; S = 150; names = sorted(out); rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * S + 20, rows * (S + 34) + 20), (39, 57, 47, 255)); d = ImageDraw.Draw(im)
    for i, k in enumerate(names):
        x = 10 + (i % cols) * S; y = 10 + (i // cols) * (S + 34); ic = out[k][0].copy(); ic.thumbnail((S - 20, S - 20), Image.LANCZOS)
        im.alpha_composite(ic, (x + (S - ic.width) // 2, y)); d.text((x + 4, y + S - 14), k, fill=(255, 235, 150)); d.text((x + 4, y + S - 2), out[k][1][:28], fill=(200, 215, 205))
    im.save(sheet)
