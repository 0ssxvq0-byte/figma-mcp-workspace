'use strict';
// ====================================================================================================
// UI ICONS: two tiers, both copied from your own reference art instead of guessed.
//
// FLAT tier: a clone of the gold Robux reference, measured from the file (960 x 1045):
//   * a 12-unit grid: the outer RING is 1 unit, the GAP is 1 unit, then a SOLID inner shape with the symbol
//     CUT OUT of it (the Robux square hole). Glyph-only icons use the same 1-unit weight.
//   * ONE vertical gradient across the whole icon: #efe0a4 at 0%, #ab955c at 63%, #f6dca0 at 100% (sampled).
//     Other colours keep exactly the same lightness/saturation curve, only the hue changes.
//   * no outline, no drop shadow, rounded corners.
// 3D tier: objects people collect or open (gift, calendar, potions, field guide, clover, egg, coin) are rendered
//   with the SAME voxel renderer and lighting as the Keeper's Shop items (tools/voxel/models.js).
// Roblox: `node tools/icons/export.js` renders every flat icon to a 256px PNG; the 3D ones are already PNGs.
// ====================================================================================================
const ICON_GRAD = (() => {
  // measured stops of the reference, as HSL: [hue offset, saturation, lightness, position]
  const REF = [[6, .71, .79, 0], [1, .31, .52, .63], [0, .82, .80, 1]];
  const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const mk = (h, k = 1) => REF.map(([dh, s, l, o]) => [hsl((h + dh + 360) % 360, Math.min(1, s * k), l), o]);
  return {
    gold: [['#efe0a4', 0], ['#ab955c', .63], ['#f6dca0', 1]],   // the reference, exactly
    silver: mk(210, .14), green: mk(96, 1.1), red: mk(358, 1.1), blue: mk(206, 1.1), purple: mk(276, 1.0), white: [['#ffffff', 0], ['#c9ced6', .63], ['#f4f6f8', 1]],
  };
})();
const IP = {
  n: v => +v.toFixed(2),
  rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}Z`; },
  c: (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 -${2 * r},0Z`,
  rp(pts, r = 4) {
    const N = pts.length; let d = '';
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N], ri = Array.isArray(r) ? r[i] : r;
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(ri, la / 2, lb / 2);
      d += `${i ? 'L' : 'M'}${this.n(p[0] + (a[0] - p[0]) * k / la)},${this.n(p[1] + (a[1] - p[1]) * k / la)}Q${this.n(p[0])},${this.n(p[1])} ${this.n(p[0] + (b[0] - p[0]) * k / lb)},${this.n(p[1] + (b[1] - p[1]) * k / lb)}`;
    }
    return d + 'Z';
  },
  star(cx, cy, ro, ri, r = 3) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? ri : ro; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.rp(p, r); },
  hex(cx, cy, R, r) { const p = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.rp(p, r); },
  gear(cx, cy, n, ro, ri, r = 3) { const p = [], s = Math.PI / n; for (let i = 0; i < n; i++) { const a = i * 2 * s - Math.PI / 2; [[ri, -s * .62], [ro, -s * .36], [ro, s * .36], [ri, s * .62]].forEach(([R, o]) => p.push([cx + R * Math.cos(a + o), cy + R * Math.sin(a + o)])); } return this.rp(p, r); },
};
// element kinds:  echo  = ring (1u) + gap (1u) + solid inner with `cut` shapes removed  (the Robux construction)
//                 solid = filled shape with `cut` shapes removed
//                 line  = stroked path, 1u (or `w`) wide, round ends
const U = 10, SHIELD = 'M60,6L106,22V58C106,88 86,104 60,114C34,104 14,88 14,58V22Z', HEART = 'M60,108C14,78 6,50 22,30C36,14 52,20 60,34C68,20 84,14 98,30C114,50 106,78 60,108Z';
const ICON_DEFS = {
  robux: { vb: '0 0 120 131', col: 'gold', e: [{ k: 'echo', d: IP.hex(60, 65.5, 65.5, 9), u: 9.4, cut: ['M45.9,51.4h28.2v28.2h-28.2Z'] }] },
  settings: { col: 'silver', e: [{ k: 'solid', d: IP.gear(60, 60, 8, 58, 45, 4), cut: [IP.c(60, 60, 25)] }, { k: 'solid', d: IP.c(60, 60, 14) }] },
  check: { col: 'green', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M36,62l15,15l33,-34', w: 13 }] }] },
  close: { col: 'red', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M42,42l36,36M78,42l-36,36', w: 13 }] }] },
  plus: { col: 'green', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M60,36v48M36,60h48', w: 13 }] }] },
  info: { col: 'blue', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [IP.c(60, 38, 7.5), IP.rr(53, 51, 14, 34, 4)] }] },
  excl: { col: 'red', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [IP.rr(53, 30, 14, 38, 5), IP.c(60, 84, 7.5)] }] },
  warn: { col: 'gold', e: [{ k: 'solid', d: IP.rp([[60, 4], [116, 106], [4, 106]], 12), cut: [IP.rr(54, 46, 12, 30, 4), IP.c(60, 88, 6.5)] }] },
  ban: { col: 'red', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M40,40l40,40', w: 13 }] }] },
  clock: { col: 'silver', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M60,60V34M60,60l17,10', w: 10 }] }] },
  globe: { col: 'blue', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [{ line: 'M60,24V96M24,60h72M32,40h56M32,80h56', w: 5 }, { line: 'M60,24c-22,20 -22,52 0,72c22,-20 22,-52 0,-72Z', w: 5 }] }] },
  star: { col: 'gold', e: [{ k: 'echo', d: IP.star(60, 64, 60, 27, 5), u: 6 }] },
  heart: { col: 'red', e: [{ k: 'echo', d: HEART }] },
  shield: { col: 'blue', e: [{ k: 'echo', d: SHIELD }] },
  admin: { col: 'gold', e: [{ k: 'echo', d: SHIELD, cut: [IP.star(60, 58, 24, 11, 2)] }] },
  pin: { col: 'red', e: [{ k: 'echo', d: 'M60,116C36,84 16,68 16,46a44,44 0 0 1 88,0C104,68 84,84 60,116Z', cut: [IP.c(60, 46, 12)] }] },
  leaf: { col: 'green', e: [{ k: 'echo', d: 'M60,4C104,24 112,74 62,114C14,80 14,28 60,4Z', cut: [{ line: 'M60,30C62,56 62,76 61,96', w: 6 }] }] },
  home: { col: 'green', e: [{ k: 'echo', d: IP.rp([[8, 60], [60, 10], [112, 60], [100, 60], [100, 110], [20, 110], [20, 60]], 6), cut: [IP.rr(50, 70, 20, 40, 4)] }] },
  lightning: { col: 'gold', e: [{ k: 'solid', d: IP.rp([[72, 2], [16, 68], [52, 68], [40, 118], [104, 46], [68, 46], [82, 2]], 4) }] },
  codes: { col: 'gold', e: [{ k: 'echo', d: 'M16,24h88a8,8 0 0 1 8,8v16a12,12 0 0 0 0,24v16a8,8 0 0 1 -8,8h-88a8,8 0 0 1 -8,-8v-16a12,12 0 0 0 0,-24v-16a8,8 0 0 1 8,-8Z', cut: [IP.star(60, 60, 16, 7, 2)] }] },
  coin: { col: 'gold', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [IP.star(60, 61, 22, 10, 2)] }] },
  person: { col: 'blue', e: [{ k: 'echo', d: IP.c(60, 60, 58), cut: [IP.c(60, 46, 14), 'M34,92c0,-18 12,-26 26,-26s26,8 26,26Z'] }] },
  lock: { col: 'gold', e: [{ k: 'line', d: 'M38,56V38a22,22 0 0 1 44,0V56', w: 12 }, { k: 'solid', d: IP.rr(18, 50, 84, 66, 12), cut: [IP.c(60, 76, 9), IP.rr(55, 78, 10, 22, 3)] }] },
  unlock: { col: 'green', e: [{ k: 'line', d: 'M38,56V36a22,22 0 0 1 44,0', w: 12 }, { k: 'solid', d: IP.rr(18, 50, 84, 66, 12), cut: [IP.c(60, 76, 9), IP.rr(55, 78, 10, 22, 3)] }] },
  trash: { col: 'silver', e: [{ k: 'solid', d: IP.rr(14, 18, 92, 14, 6) + IP.rr(44, 6, 32, 10, 4) }, { k: 'solid', d: IP.rp([[22, 40], [98, 40], [90, 116], [30, 116]], 9), cut: [{ line: 'M46,56v42M60,56v42M74,56v42', w: 7 }] }] },
  rotate: { col: 'green', e: [{ k: 'line', d: 'M96,50A38,38 0 1 0 92,82', w: 14 }, { k: 'solid', d: IP.rp([[76, 34], [114, 26], [106, 64]], 4) }] },
  music: { col: 'purple', e: [{ k: 'solid', d: IP.c(32, 92, 18) + IP.c(90, 82, 18) + 'M40,92V30l62,-18V82h-11V27l-40,12V92Z' }] },
  sound: { col: 'silver', e: [{ k: 'solid', d: IP.rp([[10, 42], [32, 42], [62, 16], [62, 104], [32, 78], [10, 78]], 6) }, { k: 'line', d: 'M78,44c8,10 8,22 0,32M92,30c16,18 16,42 0,60', w: 9 }] },
  megaphone: { col: 'red', e: [{ k: 'solid', d: IP.rp([[18, 42], [88, 12], [88, 108], [18, 78]], 6) + IP.rr(30, 80, 18, 32, 6) }, { k: 'solid', d: IP.rr(94, 30, 16, 60, 7) }] },
  send: { col: 'white', e: [{ k: 'solid', d: IP.rp([[6, 56], [114, 8], [80, 114], [58, 72]], 6) }] },
  search: { col: 'silver', e: [{ k: 'echo', d: IP.c(50, 50, 42) }, { k: 'line', d: 'M82,82l26,26', w: 18 }] },
  sword: { col: 'silver', e: [{ k: 'echo', d: IP.rp([[52, 80], [52, 16], [60, 2], [68, 16], [68, 80]], 3), u: 4 }, { k: 'solid', d: IP.rr(30, 76, 60, 12, 6) + IP.rr(54, 88, 12, 18, 3) + IP.c(60, 110, 8) }] },
  skull: { col: 'white', e: [{ k: 'solid', d: 'M14,52a46,46 0 0 1 92,0c0,18 -8,28 -18,32v18a8,8 0 0 1 -8,8h-40a8,8 0 0 1 -8,-8v-18c-10,-4 -18,-14 -18,-32Z', cut: [IP.c(40, 58, 13), IP.c(80, 58, 13), IP.rp([[60, 72], [68, 86], [52, 86]], 2)] }] },
  crown: { col: 'gold', e: [{ k: 'solid', d: IP.rp([[8, 30], [36, 58], [60, 18], [84, 58], [112, 30], [102, 104], [18, 104]], [6, 4, 6, 4, 6, 8, 8]), cut: [IP.c(60, 82, 8), IP.c(36, 84, 6), IP.c(84, 84, 6)] }] },
  cart: { col: 'red', e: [{ k: 'line', d: 'M40,48V34a20,20 0 0 1 40,0V48', w: 10 }, { k: 'echo', d: IP.rp([[14, 42], [106, 42], [98, 114], [22, 114]], 9) }] },
};
// 3D tier: these names resolve to voxel renders (same look as the shop items)
const ICON_VOX = { gift: 'voxel/UI_Gift', calendar: 'voxel/UI_Calendar', book: 'voxel/FieldGuide', potion: 'voxel/UI_PotionGreen', potion_blue: 'voxel/UI_PotionBlue',
  potion_purple: 'voxel/UI_PotionPurple', clover: 'voxel/Clover_Tier1', egg: 'voxel/Egg_Moss', shilling: 'voxel/Shilling' };

const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  const vb = (def.vb || '0 0 120 120').split(' ').map(Number), G = ICON_GRAD[def.col || 'gold'];
  let defs = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="${vb[1]}" x2="0" y2="${vb[1] + vb[3]}">${G.map(([c, o]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`, body = '';
  const cutSVG = c => typeof c === 'string' ? `<path d="${c}" fill="#000"/>` : `<path d="${c.line}" fill="none" stroke="#000" stroke-width="${c.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  def.e.forEach((el, i) => {
    const u = el.u || U, cuts = (el.cut || []).map(cutSVG).join(''), R = `<rect x="-20" y="-20" width="${vb[2] + 40}" height="${vb[3] + 40}" fill="#fff"/>`;
    if (el.k === 'line') { body += `<path d="${el.d}" fill="none" stroke="url(#g)" stroke-width="${el.w || u}" stroke-linecap="round" stroke-linejoin="round"/>`; return; }
    if (el.k === 'solid') { defs += `<mask id="m${i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${vb[2] + 40}" height="${vb[3] + 40}">${R}${cuts}</mask>`; body += `<path d="${el.d}" fill="url(#g)" mask="url(#m${i})"/>`; return; }
    // echo: ring = inner half of a 2u stroke; inner = the shape eroded by 2u (ring + gap), symbol cut out
    defs += `<mask id="r${i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${vb[2] + 40}" height="${vb[3] + 40}"><path d="${el.d}" fill="none" stroke="#fff" stroke-width="${2 * u}" stroke-linejoin="round"/></mask>`;
    defs += `<mask id="i${i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${vb[2] + 40}" height="${vb[3] + 40}">${R}<path d="${el.d}" fill="none" stroke="#000" stroke-width="${4 * u}" stroke-linejoin="round"/>${cuts}</mask>`;
    body += `<path d="${el.d}" fill="url(#g)" mask="url(#r${i})"/><path d="${el.d}" fill="url(#g)" mask="url(#i${i})"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${def.vb || '0 0 120 120'}"><defs>${defs}</defs>${body}</svg>`;
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// every icon is also an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
for (const k in ICON_DEFS) ASSETS['pk/' + k] = iconSVG(k);
for (const k in ICON_VOX) ASSETS['pk/' + k] = ASSETS[ICON_VOX[k]];
const PK = (name, px = 48, st = '') => `<img class="pk ${ICON_VOX[name] ? 'pk3d' : ''}" src="${A('pk/' + name)}" style="width:${px}px;height:${px}px;object-fit:contain;${st}" draggable="false">`;
const FI = {
  gear: (px = 56) => PK('settings', px), calendar: (px = 56) => PK('calendar', px),
  rebirth: (px = 56) => IMG('misc/rebirth', `width:${px}px;height:${px}px`),
  trash: (px = 44) => PK('trash', px), rotate: (px = 44) => PK('rotate', px), drop: (px = 44) => PK('potion_blue', px),
  check: (px = 40) => PK('check', px), info: (px = 40) => PK('info', px), warn: (px = 40) => PK('warn', px), lock: (px = 36) => PK('lock', px),
  music: (px = 40) => PK('music', px), speaker: (px = 40) => PK('sound', px), leaf: (px = 40) => PK('leaf', px),
  spider: (px = 40) => PK('skull', px), bug: (px = 40) => PK('heart', px), tree: (px = 40) => PK('clover', px),
  swords: (px = 40) => PK('sword', px), sparkle: (px = 40) => PK('star', px), shield: (px = 40) => PK('shield', px),
  clock: (px = 40) => PK('clock', px), gift: (px = 40) => PK('gift', px), book: (px = 40) => PK('book', px),
};
// Robux symbol: the reference mark itself (same proportions and gradient)
const rbxIcon = (px, _col) => PK('robux', px, 'vertical-align:middle;flex:none');
