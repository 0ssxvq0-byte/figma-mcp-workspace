s = open('src/js/14_terrarium.js').read()
a = s.index("const LAYER_CSS = {"); b = s.index("const Tank = {")
s = s[:a] + r'''// Substrate layers: crisp pixel textures (one 96x24 tile per layer, repeated) + a light top edge and dark bottom edge.
const LAYER_PAL = {
  soil: ['#6b4427', '#5a371e', '#7c5232', '#4a2d17'], filter: ['#6f7e90', '#5d6b7c', '#4e5b6b', '#82909f'], clay: ['#b85a28', '#a04a1e', '#c8682f', '#8e401a'],
  pebbles: ['#7f898f', '#6a747a', '#8d979c', '#5d666b'], charcoal: ['#2c2c31', '#3a3a41', '#1f1f24', '#34343a'], litter: ['#8c5624', '#6e421a', '#a0642a', '#5e3814'], moss: ['#4a8426', '#3a6c1e', '#5a9a30', '#44792a'],
};
function layerTex(id) {
  const pal = LAYER_PAL[id], r = rngSeed(id.length * 31 + id.charCodeAt(0)), c = 6; let s = '';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) s += `<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}" fill="${pal[Math.floor(r() * pal.length)]}"/>`;
  if (id === 'clay') for (let i = 0; i < 6; i++) { const x = 8 + i * 16, y = 7 + (i % 2) * 9; s += `<circle cx="${x}" cy="${y}" r="6" fill="#e07a3c"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#f6a066"/>`; }
  if (id === 'pebbles') for (let i = 0; i < 7; i++) { const x = 2 + i * 14, y = 4 + (i % 3) * 6; s += `<rect x="${x}" y="${y}" width="11" height="8" rx="4" fill="${['#b8c0c2', '#a2abb0', '#c9cfcf'][i % 3]}"/><rect x="${x + 2}" y="${y + 1}" width="4" height="2" rx="1" fill="#e6eaea"/>`; }
  if (id === 'filter') for (let x = 0; x < 96; x += 8) s += `<rect x="${x}" y="0" width="2" height="24" fill="#9aa8b8" opacity=".55"/>`;
  if (id === 'litter') for (let i = 0; i < 8; i++) s += `<rect x="${i * 12 + 2}" y="${(i * 7) % 18}" width="7" height="4" fill="${['#d08a3a', '#b8722e', '#e0a050'][i % 3]}" transform="rotate(${(i % 2 ? 20 : -15)} ${i * 12 + 5} ${(i * 7) % 18 + 2})"/>`;
  if (id === 'moss') for (let i = 0; i < 10; i++) s += `<rect x="${i * 10 + 2}" y="${(i * 5) % 16 + 2}" width="4" height="4" fill="#7ecb46"/>`;
  if (id === 'soil') for (let i = 0; i < 6; i++) s += `<rect x="${i * 16 + 5}" y="${(i * 9) % 18 + 3}" width="3" height="3" fill="#a07048"/>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='24' shape-rendering='crispEdges'>${s}</svg>`)}")`;
}
const LAYER_CSS = {};
for (const id of Object.keys(LAYER_PAL)) LAYER_CSS[id] = `background:${layerTex(id)} 0 0 / 96px 24px;`;

''' + s[b:]
open('src/js/14_terrarium.js', 'w').write(s)

c = open('src/css/72_terrarium.css').read()
c = c.replace('.tk-sub::before { content: ""; position: absolute; left: 0; right: 0; top: -12px; height: 14px; background: repeating-linear-gradient(90deg, #6bb83a 0 12px, #4f9a2c 12px 22px, #86d048 22px 30px); border-radius: 6px 6px 0 0; }', '')
c = c.replace('.tk-sub { position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column-reverse; padding-top: 12px; border-top: 5px solid #2a1a0c; background: #2a1a0c; }',
              '.tk-sub { position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column-reverse; padding-top: 0; background: #1c120a; }')
c = c.replace('.tl-band { height: 24px; flex: none; border-top: 3px solid rgba(0,0,0,.35); }',
              '.tl-band { height: 24px; flex: none; image-rendering: pixelated; box-shadow: inset 0 3px 0 rgba(255,255,255,.16), inset 0 -2px 0 rgba(0,0,0,.35); }\n.tl-band:last-child { box-shadow: inset 0 4px 0 rgba(255,255,255,.26), inset 0 -2px 0 rgba(0,0,0,.35); }')
c += '''
/* fine-tune polish: each slider sits on its own soft card */
.ft-panel .sl { background: rgba(0,0,0,.24); border: 2px solid rgba(255,255,255,.06); border-radius: 12px; padding: 8px 12px 12px; }
.ft-name { padding: 2px 4px; }
.yt-row { box-shadow: inset 0 3px 0 rgba(255,255,255,.16), inset 0 -2px 0 rgba(0,0,0,.35); image-rendering: pixelated; }
'''
open('src/css/72_terrarium.css', 'w').write(c)
s = open('src/js/14_terrarium.js').read()
s = s.replace("subH() { return this.layers.length * 24 + 12; },", "subH() { return this.layers.length * 24; },")
open('src/js/14_terrarium.js', 'w').write(s)

g = open('src/css/80_screens.css').read()
g += '''
/* field guide polish */
.gc .gcs { transition: box-shadow var(--d-hover), filter var(--d-hover); }
.gc:hover .gcs { box-shadow: 0 4px 0 var(--ink), 0 0 16px rgba(255,255,255,.35); filter: brightness(1.08); }
.gc.sel .gcs { animation: gsel calc(1.6s / var(--spd)) ease-in-out infinite; }
@keyframes gsel { 50% { box-shadow: 0 4px 0 var(--ink), 0 0 0 4px #fff, 0 0 26px rgba(255,255,255,.8); } }
.gd-tile { box-shadow: 0 4px 0 var(--ink), 0 10px 20px rgba(0,0,0,.35); }
'''
open('src/css/80_screens.css', 'w').write(g)
print('ok')
