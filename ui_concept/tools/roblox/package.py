# Builds the Roblox Studio package from the Luau sources + the concept's art.
# Usage: python3 -I tools/roblox/package.py <icon_library_dir> <rendered_dir> <out_dir>
#   icon_library_dir = output of tools/icons/package_icons.js     rendered_dir = output of tools/roblox/render_art.js
# Produces in <out_dir>:
#   Images/            every PNG to upload (<=1024 px), named by its asset key
#   Studio/*.rbxmx     drag-in models: TerrariumUI (ReplicatedStorage), client LocalScript, server Script + handlers
#   src/ + default.project.json   the same sources for Rojo users
#   asset_keys.json    every key (used by luau_check.js)
import sys, os, re, json, glob, shutil
from xml.sax.saxutils import escape
from PIL import Image

LIB, REN, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
HERE = os.path.dirname(os.path.abspath(__file__)); CONCEPT = os.path.dirname(os.path.dirname(HERE)); REPO = os.path.dirname(CONCEPT)
SRC = os.path.join(REPO, 'Roblox', 'src')
IMG = os.path.join(OUT, 'Images'); os.makedirs(IMG, exist_ok=True); os.makedirs(os.path.join(OUT, 'Studio'), exist_ok=True)

images, atlas, tiles = {}, {}, {}   # key -> file ; key -> rect ; key -> [tile]
def save(key, im):
    im.save(os.path.join(IMG, key + '.png'), optimize=True); images[key] = key + '.png'

# ---- 1. sprite sheets (4x4 cells of 256) -------------------------------------------------------------
CELL, PER = 256, 4
singles_keys = {'calendar', 'calendar_flip', 'calendar_31', 'snowframe', 'rebirth'}
groups = {'Icons_Flat': [], 'Icons_3D': [], 'Voxel': [], 'Creatures': []}
for f in sorted(glob.glob(LIB + '/01_Flat_in_use/*.png')): groups['Icons_Flat'].append((re.findall(r'\(([^()]+)\)\.png$', f)[0], f))
for f in sorted(glob.glob(LIB + '/02_Angled_3D_in_use/*.png')): groups['Icons_3D'].append((re.findall(r'\(([^()]+)\)\.png$', f)[0], f))
for f in sorted(glob.glob(CONCEPT + '/assets/voxel/*.png')): groups['Voxel'].append((os.path.basename(f)[:-4], f))
for f in sorted(glob.glob(CONCEPT + '/assets/fluent/*.png')): groups['Creatures'].append((os.path.basename(f)[:-4], f))
seen = set()
for g, items in groups.items():
    items = [(k, f) for k, f in items if k not in singles_keys and k not in seen]
    for k, _ in items: seen.add(k)
    for si in range(0, len(items), PER * PER):
        chunk = items[si:si + PER * PER]; name = f'Sheet_{g}_{si // (PER * PER) + 1}'
        sheet = Image.new('RGBA', (CELL * PER, CELL * PER), (0, 0, 0, 0))
        for i, (key, f) in enumerate(chunk):
            im = Image.open(f).convert('RGBA'); im.thumbnail((CELL - 8, CELL - 8), Image.LANCZOS)
            x, y = (i % PER) * CELL, (i // PER) * CELL; sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2), im)
            atlas[key] = {'sheet': name, 'x': x, 'y': y, 'w': CELL, 'h': CELL}
        save(name, sheet)

# ---- 2. single images from the concept ---------------------------------------------------------------
A = CONCEPT + '/assets'
for key, p in {'snowframe': 'misc/snowframe.png', 'calendar': 'misc/cal.png', 'calendar_flip': 'misc/cal_flip.png', 'calendar_31': 'misc/cal31.png', 'rebirth': 'misc/rebirth.png'}.items():
    save(key, Image.open(os.path.join(A, p)).convert('RGBA'))
for f in sorted(glob.glob(A + '/advent/*.png')):
    save(os.path.basename(f)[:-4], Image.open(f).convert('RGBA'))

# ---- 3. rendered art ----------------------------------------------------------------------------------
def fit1024(im):
    if max(im.size) > 1024: im = im.copy(); im.thumbnail((1024, 1024), Image.LANCZOS)
    return im
def split(key, im, ox=0, oy=0):
    # cut into <=1024 tiles; drop empty tiles; tiles keep their position (ox/oy = offset of the image's top-left)
    W, H = im.size; nx, ny = -(-W // 1024), -(-H // 1024); tw, th = -(-W // nx), -(-H // ny); out = []
    for j in range(ny):
        for i in range(nx):
            box = (i * tw, j * th, min(W, (i + 1) * tw), min(H, (j + 1) * th)); t = im.crop(box)
            bb = t.getbbox()
            if not bb: continue
            t = t.crop(bb); k = f'{key}_{len(out) + 1}'; save(k, t)
            out.append({'key': k, 'x': ox + box[0] + bb[0], 'y': oy + box[1] + bb[1], 'w': t.width, 'h': t.height})
    tiles[key] = out
skip = set()
for f in sorted(glob.glob(REN + '/Vines_*_Back.png')) + sorted(glob.glob(REN + '/Vines_*_Front.png')):
    key = os.path.basename(f)[:-4]; wid = key.split('_')[1]; meta = json.load(open(f'{REN}/Vines_{wid}.json'))
    split(key, Image.open(f).convert('RGBA'), meta['offsetX'], meta['offsetY']); skip.add(key)
# HUD vines: cut into connected pieces and give each piece to the nearest HUD button (positions relative to it)
layout = json.load(open(REN + '/../layout.json')) if os.path.exists(REN + '/../layout.json') else None
NAMES = {'tab-shop': 'Tab_Shop', 'tab-base': 'Tab_MyTerrarium', 'tab-upg': 'Tab_Upgrades', 'btn-daily': 'Btn_Daily', 'tile-store': 'Tile_Store', 'tile-guide': 'Tile_FieldGuide', 'tile-reb': 'Btn_Rebirth', 'xpbar': 'Bar_Bioactivity', 'tile-eggs': 'Tile_Eggs'}
def components(im):
    a = im.split()[3].point(lambda v: 255 if v > 8 else 0); small = a.resize((a.width // 8, a.height // 8), Image.BOX).point(lambda v: 255 if v > 0 else 0)
    W, H = small.size; px = small.load(); seen = [[False] * H for _ in range(W)]; boxes = []
    for x in range(W):
        for y in range(H):
            if px[x, y] and not seen[x][y]:
                st = [(x, y)]; seen[x][y] = True; x0 = x1 = x; y0 = y1 = y
                while st:
                    cx, cy = st.pop(); x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            nx2, ny2 = cx + dx, cy + dy
                            if 0 <= nx2 < W and 0 <= ny2 < H and px[nx2, ny2] and not seen[nx2][ny2]: seen[nx2][ny2] = True; st.append((nx2, ny2))
                boxes.append((x0 * 8, y0 * 8, min(im.width, (x1 + 1) * 8), min(im.height, (y1 + 1) * 8)))
    return boxes
if layout:
    for L in ('Back', 'Front'):
        im = Image.open(f'{REN}/HudVines_{L}.png').convert('RGBA'); per = {}
        for b in components(im):
            cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; best, bd = None, 1e18
            for wid, nm in NAMES.items():
                r = layout['hud'].get(wid)
                if not r: continue
                dx = max(r['x'] - cx, 0, cx - (r['x'] + r['w'])); dy = max(r['y'] - cy, 0, cy - (r['y'] + r['h'])); d = dx * dx + dy * dy
                if d < bd: best, bd = nm, d
            per.setdefault(best, []).append(b)
        for nm, boxes in per.items():
            wid = [k for k, v in NAMES.items() if v == nm][0]; r = layout['hud'][wid]; key = f'HudVines_{nm}_{L}'; out = []
            for b in boxes:
                piece = im.crop(b)
                if piece.width * piece.height < 400: continue
                k = f'{key}_{len(out) + 1}'; save(k, fit1024(piece)); out.append({'key': k, 'x': b[0] - r['x'], 'y': b[1] - r['y'], 'w': piece.width, 'h': piece.height})
            tiles[key] = out
    skip |= {'HudVines_Back', 'HudVines_Front'}
for f in sorted(glob.glob(REN + '/*.png')):
    key = os.path.basename(f)[:-4]
    if key in skip or key.startswith('Vines_') or key.startswith('HudVines_'): continue
    save(key, fit1024(Image.open(f).convert('RGBA')))

# ---- 4. Config/AssetIds.luau -----------------------------------------------------------------------------
def q(s): return json.dumps(s)
lines = ['-- ====================================================================================================',
 '-- ASSET IDS (GENERATED by tools/roblox/package.py). Fill these after uploading Images/ :',
 '--   automatic: Tools/upload_assets.py (Open Cloud) + Tools/ResolveImageIds.luau (Studio command bar) write them for you',
 '--   manual:    Studio > Asset Manager > Bulk Import the Images folder, then paste each id below',
 '-- Images = key -> "rbxassetid://<IMAGE id>". Atlas = icon key -> rect on a sheet. Tiles = big art cut into pieces.',
 '-- ====================================================================================================', 'local AssetIds = {}', '', 'AssetIds.Images = {']
for k in sorted(images): lines.append(f'\t[{q(k)}] = "rbxassetid://0",')
lines += ['}', '', 'AssetIds.Atlas = {']
for k in sorted(atlas): a = atlas[k]; lines.append(f'\t[{q(k)}] = {{ sheet = {q(a["sheet"])}, x = {a["x"]}, y = {a["y"]}, w = {a["w"]}, h = {a["h"]} }},')
lines += ['}', '', 'AssetIds.Tiles = {']
for k in sorted(tiles):
    lines.append(f'\t[{q(k)}] = {{')
    for t in tiles[k]: lines.append(f'\t\t{{ key = {q(t["key"])}, x = {t["x"]}, y = {t["y"]}, w = {t["w"]}, h = {t["h"]} }},')
    lines.append('\t},')
lines += ['}', '', 'return AssetIds', '']
open(os.path.join(SRC, 'ReplicatedStorage/TerrariumUI/Config/AssetIds.luau'), 'w').write('\n'.join(lines))
json.dump(sorted(set(images) | set(atlas) | set(tiles)), open(os.path.join(OUT, 'asset_keys.json'), 'w'))

# ---- 5. rbxmx models ---------------------------------------------------------------------------------------
ref = [0]
def item(cls, name, src=None, children='', extra=''):
    ref[0] += 1
    props = f'<string name="Name">{escape(name)}</string>' + extra
    if src is not None: props += f'<ProtectedString name="Source"><![CDATA[{src.replace("]]>", "]]]]><![CDATA[>")}]]></ProtectedString>'
    return f'<Item class="{cls}" referent="RBX{ref[0]}"><Properties>{props}</Properties>{children}</Item>'
def tree(d):
    out = ''
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if os.path.isdir(p): out += item('Folder', f, None, tree(p))
        elif f.endswith('.luau'):
            cls = 'LocalScript' if f.endswith('.client.luau') else 'Script' if f.endswith('.server.luau') else 'ModuleScript'
            out += item(cls, re.sub(r'(\.client|\.server)?\.luau$', '', f), open(p).read())
    return out
def model(name, body):
    open(os.path.join(OUT, 'Studio', name + '.rbxmx'), 'w').write(f'<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" version="4">{body}</roblox>')
ui = os.path.join(SRC, 'ReplicatedStorage', 'TerrariumUI')
uimain = open(os.path.join(ui, 'UIController.luau')).read()
inner = ''.join(item('Folder', f, None, tree(os.path.join(ui, f))) for f in sorted(os.listdir(ui)) if os.path.isdir(os.path.join(ui, f)))
model('TerrariumUI__put_in_ReplicatedStorage', item('Folder', 'TerrariumUI', None, inner + item('ModuleScript', 'UIController', uimain)))
model('TerrariumUI_Client__put_in_StarterPlayerScripts', tree(os.path.join(SRC, 'StarterPlayer', 'StarterPlayerScripts')))
model('TerrariumUI_Server__put_in_ServerScriptService', tree(os.path.join(SRC, 'ServerScriptService')))

# ---- 5b. a complete PLACE file (.rbxlx = the XML form of .rbxl; Studio opens it directly) ----------------------------
V = lambda n, x, y, z: f'<Vector3 name="{n}"><X>{x}</X><Y>{y}</Y><Z>{z}</Z></Vector3>'
def part(cls, name, size, pos, color=None):
    cf = f'<CoordinateFrame name="CFrame"><X>{pos[0]}</X><Y>{pos[1]}</Y><Z>{pos[2]}</Z><R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12><R20>0</R20><R21>0</R21><R22>1</R22></CoordinateFrame>'
    col = f'<Color3uint8 name="Color3uint8">{color}</Color3uint8>' if color else ''
    return item(cls, name, None, '', V('size', *size) + cf + '<bool name="Anchored">true</bool>' + col)
world = part('Part', 'Baseplate', (512, 16, 512), (0, -8, 0), 4284388440) + part('SpawnLocation', 'SpawnLocation', (12, 1, 12), (0, 0.5, 0))
body = (item('Workspace', 'Workspace', None, world)
        + item('ReplicatedStorage', 'ReplicatedStorage', None, item('Folder', 'TerrariumUI', None, inner + item('ModuleScript', 'UIController', uimain)))
        + item('ServerScriptService', 'ServerScriptService', None, tree(os.path.join(SRC, 'ServerScriptService')))
        + item('StarterPlayer', 'StarterPlayer', None, item('StarterPlayerScripts', 'StarterPlayerScripts', None, tree(os.path.join(SRC, 'StarterPlayer', 'StarterPlayerScripts')))))
open(os.path.join(OUT, 'BuildATerrarium_UI.rbxlx'), 'w').write(f'<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" version="4">{body}</roblox>')

# ---- 6. Rojo sources ----------------------------------------------------------------------------------------
if os.path.exists(os.path.join(OUT, 'src')): shutil.rmtree(os.path.join(OUT, 'src'))
shutil.copytree(SRC, os.path.join(OUT, 'src'))
json.dump({'name': 'TerrariumUI', 'tree': {'$className': 'DataModel',
  'ReplicatedStorage': {'TerrariumUI': {'$path': 'src/ReplicatedStorage/TerrariumUI'}},
  'StarterPlayer': {'StarterPlayerScripts': {'TerrariumUI_Client': {'$path': 'src/StarterPlayer/StarterPlayerScripts/TerrariumUI_Client.client.luau'}}},
  'ServerScriptService': {'TerrariumUI_Server': {'$path': 'src/ServerScriptService/TerrariumUI_Server.server.luau'}, 'TerrariumUI_ServerHandlers': {'$path': 'src/ServerScriptService/TerrariumUI_ServerHandlers.luau'}}}},
  open(os.path.join(OUT, 'default.project.json'), 'w'), indent=1)
print(len(images), 'images,', len(atlas), 'atlas icons,', len(tiles), 'tiled pieces sets')
