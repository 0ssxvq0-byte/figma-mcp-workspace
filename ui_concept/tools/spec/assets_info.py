# assets.json: every image file with pixel size + bytes (concept assets and the rendered art used by the Roblox build)
import sys, os, json, re
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out = {'assets': [], 'rendered': []}
def info(path, rel):
    e = {'file': rel, 'bytes': os.path.getsize(path)}
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.png', '.webp', '.jpg'):
        with Image.open(path) as im: e['width'], e['height'] = im.size; e['mode'] = im.mode
    elif ext == '.svg':
        t = open(path, errors='ignore').read(4000); m = re.search(r'viewBox="([^"]+)"', t); e['viewBox'] = m.group(1) if m else None
        w = re.search(r'\swidth="([\d.]+)', t); h = re.search(r'\sheight="([\d.]+)', t); e['width'], e['height'] = (float(w.group(1)), float(h.group(1))) if w and h else (None, None)
    else: e['type'] = ext[1:]
    return e
for d in sorted(os.listdir(os.path.join(root, 'assets'))):
    p = os.path.join(root, 'assets', d)
    if os.path.isdir(p):
        for f in sorted(os.listdir(p)): out['assets'].append({**info(os.path.join(p, f), f'assets/{d}/{f}'), 'key': f'{d}/{os.path.splitext(f)[0]}'})
rend = sys.argv[1]
for f in sorted(os.listdir(rend)):
    if f.endswith('.png'): out['rendered'].append(info(os.path.join(rend, f), f'Art_Rendered/{f}'))
json.dump(out, open(sys.argv[2], 'w'), indent=1); print(len(out['assets']), 'assets', len(out['rendered']), 'rendered')
