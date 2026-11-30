# Traces a flat-colour PNG icon into a clean, editable SVG: one <path> per colour layer.
# The colours are quantised (nearby shades merged), each colour region's outline is traced along pixel edges,
# then simplified (Douglas-Peucker) and smoothed (Chaikin) so edges are clean curves, not staircases.
# Usage: /usr/bin/python3 tools/trace_svg.py in.png out.svg [max_colours]
import sys
import numpy as np
from PIL import Image

def palette(px, alpha, maxc, merge=22):
    cols, counts = np.unique(px[alpha], axis=0, return_counts=True)
    order = np.argsort(-counts); pal = []
    for i in order:
        c = cols[i].astype(int)
        if all(np.sum((c - p) ** 2) > merge * merge for p in pal): pal.append(c)
        if len(pal) >= maxc: break
    return np.array(pal)

def loops(mask):
    # directed pixel-edge boundary segments, interior on the left; then chain them into closed loops
    H, W = mask.shape; m = np.pad(mask, 1); nxt = {}
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        Y, X = y + 1, x + 1
        if not m[Y - 1, X]: nxt.setdefault((x + 1, y), []).append((x, y))           # top edge, right -> left
        if not m[Y + 1, X]: nxt.setdefault((x, y + 1), []).append((x + 1, y + 1))   # bottom edge, left -> right
        if not m[Y, X - 1]: nxt.setdefault((x, y), []).append((x, y + 1))           # left edge, top -> bottom
        if not m[Y, X + 1]: nxt.setdefault((x + 1, y + 1), []).append((x + 1, y))   # right edge, bottom -> top
    out = []
    while nxt:
        start = next(iter(nxt)); p = start; loop = [p]
        while True:
            q = nxt[p].pop()
            if not nxt[p]: del nxt[p]
            if q == start: break
            loop.append(q); p = q
            if p not in nxt: break
        if len(loop) > 2: out.append(loop)
    return out

def rdp(pts, eps):
    if len(pts) < 3: return pts
    a, b = np.array(pts[0], float), np.array(pts[-1], float); d = b - a; L = np.hypot(*d) or 1
    dist = [abs(d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / L for p in pts[1:-1]]
    i = int(np.argmax(dist)) + 1
    if dist[i - 1] > eps: return rdp(pts[:i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]

def simplify(loop, eps=.9):
    n = len(loop); far = max(range(n), key=lambda i: (loop[i][0] - loop[0][0]) ** 2 + (loop[i][1] - loop[0][1]) ** 2)
    pts = rdp(loop[:far + 1], eps)[:-1] + rdp(loop[far:] + [loop[0]], eps)[:-1]
    for _ in range(1):   # Chaikin smoothing (one pass keeps corners crisp)
        q = []
        for i in range(len(pts)):
            a, b = np.array(pts[i], float), np.array(pts[(i + 1) % len(pts)], float); q += [a * .75 + b * .25, a * .25 + b * .75]
        pts = q
    return pts

def trace(src, dst, maxc=14):
    im = Image.open(src).convert('RGBA'); a = np.array(im); rgb, alpha = a[..., :3].astype(int), a[..., 3] >= 128
    pal = palette(rgb, alpha, maxc)
    lab = np.argmin(((rgb[..., None, :] - pal[None, None, :, :]) ** 2).sum(-1), axis=-1); lab[~alpha] = -1
    order = sorted(range(len(pal)), key=lambda i: -(lab == i).sum()); paths = []
    for rank, i in enumerate(order):
        mask = lab == i
        if mask.sum() < 6: continue
        d = ''.join('M' + 'L'.join(f'{p[0]:.1f},{p[1]:.1f}' for p in simplify(l)) + 'Z' for l in loops(mask) if len(l) > 6)
        hexc = '#%02x%02x%02x' % tuple(pal[i])
        paths.append(f'<path id="layer{rank}" fill="{hexc}" stroke="{hexc}" stroke-width=".8" stroke-linejoin="round" fill-rule="evenodd" d="{d}"/>')
    W, H = im.size
    open(dst, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">\n' + '\n'.join(paths) + '\n</svg>\n')
    return len(paths)

if __name__ == '__main__':
    print(sys.argv[2], trace(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 14), 'layers')
