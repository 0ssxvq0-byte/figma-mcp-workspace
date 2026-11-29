'use strict';
// ====================================================================================================
// UI ICONS: 2.5D shaded vector icons, built to the rules of your reference pack (Free Icon Pack 3.0.1).
// Every rule below was measured from the pack's PNGs (Checkmark Button, Close Button, Heart, Coin, Gift, Star...):
//   1. NO outline. Flat colour fills with hard edges (cel shading), never soft gradients.
//   2. DEPTH: each part is extruded straight down (about 8% of the icon) in a darker, hue-shifted shade of its colour
//      (gold goes orange, blue goes royal, purple goes indigo). Icons face the camera: no tilt.
//   3. LIGHT from the top-left: a lighter diagonal BAND across the face, a light BEVEL lip on the top-left edge,
//      a darker rim on the bottom-right, recesses dark on their top-left wall, stars split into lit/shaded facets.
//   4. GLINTS: short, sharp, tapered white slivers on top-left edges and corners.
//   5. SYMBOLS on a face are white with a face-tinted inner edge, or ink for warnings.
//   6. The palette is the pack's own (5 tones each: hi, face, mid, side, deep).
// To add an icon: list its parts (shape + palette); the renderer applies rules 2-5 automatically.
// Roblox: `node tools/icons/export.js` renders every icon to a transparent 256px PNG.
// ====================================================================================================
const PAL = {   //  hi         face       mid        side       deep
  gold:   ['#ffd94a', '#ffc41d', '#ffa31d', '#ff8a22', '#ff6724'],
  orange: ['#ffa224', '#ff8f1e', '#ff7a22', '#ff6724', '#e5531a'],
  green:  ['#4fcc55', '#39b742', '#2fa835', '#00893b', '#005424'],
  red:    ['#f7375c', '#d31e49', '#c11a45', '#aa1345', '#7f0b35'],
  pink:   ['#ff4d93', '#e5287c', '#cc1f6d', '#a8145a', '#7c0d45'],
  blue:   ['#3fc0ff', '#33a8ff', '#3084fc', '#1f5ee0', '#1e36d8'],
  purple: ['#8a7dff', '#724ef6', '#5a30d8', '#3c24c0', '#2418a8'],
  navy:   ['#5d5ab8', '#46439a', '#383685', '#2a2868', '#1c1a4c'],
  grey:   ['#d3dbe2', '#b9c3cc', '#9ea9b4', '#707c89', '#525d69'],
  steel:  ['#93b7cf', '#759eba', '#6890ab', '#56809a', '#3f6a82'],
  paper:  ['#f5f8fb', '#e1e8ef', '#c9d5df', '#93a7ba', '#617e8e'],
  glass:  ['#e2f6ff', '#bfeeff', '#8fe0ff', '#58cdf5', '#2fb2e6'],
  brown:  ['#dc7a3c', '#c96a32', '#b45a2a', '#9a4524', '#6e2f17'],
  peach:  ['#ffc49b', '#ffb07b', '#ffa161', '#ff8f4a', '#f07a35'],
  white:  ['#ffffff', '#f2f5f8', '#dde4ea', '#b6c3cf', '#8c9aa8'],
};
const INK = '#2a2346';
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
  starPts(cx, cy, ro, ri) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? ri : ro; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return p; },
  star(cx, cy, ro, ri, r = 3) { return this.rp(this.starPts(cx, cy, ro, ri), r); },
  hex(cx, cy, R, r) { const p = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.rp(p, r); },
  gear(cx, cy, n, ro, ri, r = 3) { const p = [], s = Math.PI / n; for (let i = 0; i < n; i++) { const a = i * 2 * s - Math.PI / 2; [[ri, -s * .62], [ro, -s * .36], [ro, s * .36], [ri, s * .62]].forEach(([R, o]) => p.push([cx + R * Math.cos(a + o), cy + R * Math.sin(a + o)])); } return this.rp(p, r); },
  // a tapered sliver that hugs an edge: thickest in the middle, pointed at both ends, bulging toward `ctr`
  sliver(pts, w, ctr) {
    const N = pts.length, inn = [];
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      if (nx * (ctr[0] - p[0]) + ny * (ctr[1] - p[1]) < 0) { nx = -nx; ny = -ny; }
      const th = w * Math.pow(Math.sin(Math.PI * i / (N - 1)), .75);
      inn.push([p[0] + nx * th, p[1] + ny * th]);
    }
    return 'M' + pts.concat(inn.reverse()).map(p => this.n(p[0]) + ',' + this.n(p[1])).join('L') + 'Z';
  },
  arc(cx, cy, r, a0, a1, w) { const pts = []; for (let i = 0; i <= 16; i++) { const a = (a0 + (a1 - a0) * i / 16) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return this.sliver(pts, w, [cx, cy]); },
  edge(x1, y1, qx, qy, x2, y2, w, ctr = [60, 60]) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; pts.push([u * u * x1 + 2 * u * t * qx + t * t * x2, u * u * y1 + 2 * u * t * qy + t * t * y2]); } return this.sliver(pts, w, ctr); },
};
const mixHex = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ---- the renderer --------------------------------------------------------------------------------
// part: { s: shape | [shapes], p: palette, z: depth (9), band: 1 | [from,to] | 0, bev: lip width, tf: transform,
//         split: region drawn in the mid tone, fac: [[lit],[face],[shaded]] facet regions, hole: recessed shapes,
//         sym: [{ s, p:'white'|palette|'ink', k:'raise'|'sink'|'flat' }], gl: glint paths, cl: clip shape,
//         inner: inner-shadow width (a face set into a rim), innerC: its colour }
// shape: 'path d' (filled) | { l: 'path d', w, cap, join } (stroked) | { d, eo: 1 } (even-odd, for rings)
function iconSVG2(def) {
  let defs = '', n = 0;
  const M = inner => { const id = 'k' + n++; defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-30" y="-30" width="180" height="190">${inner}</mask>`; return id; };
  const el = (s, fill, tf) => {
    const t = tf ? ` transform="${tf}"` : '';
    if (typeof s === 'string') return `<path d="${s}" fill="${fill}"${t}/>`;
    if (s.l) return `<path d="${s.l}" fill="none" stroke="${fill}" stroke-width="${s.w}" stroke-linecap="${s.cap || 'round'}" stroke-linejoin="${s.join || 'round'}" stroke-miterlimit="8"${t}/>`;
    return `<path d="${s.d}" fill="${fill}" fill-rule="evenodd"${t}/>`;
  };
  const G = (arr, fill, tf = '') => [].concat(arr).map(s => el(s, fill, tf)).join('');
  const inside = (arr, tf, content) => `<g mask="url(#${M(G(arr, '#fff', tf))})">${content}</g>`;
  const rim = (arr, tf, dx, dy, fill) => `<g mask="url(#${M(G(arr, '#fff', tf) + G(arr, '#000', `translate(${dx},${dy}) ${tf}`))})">${G(arr, fill, tf)}</g>`;
  const band = (b, fill) => { const [a, c] = Array.isArray(b) ? b : [92, 146]; return `<path d="M${a + 40},-40L${c + 40},-40L-40,${c + 40}L-40,${a + 40}Z" fill="${fill}"/>`; };
  let body = '';
  for (const pt of def) {
    const c = PAL[pt.p || 'gold'], S = [].concat(pt.s), z = pt.z ?? 9, tf = pt.tf || '';
    let o = '';
    if (z > 0) for (let k = z; k > 0; k -= 1.25) o += G(S, c[3], `translate(0,${k}) ${tf}`);   // extruded side
    o += G(S, c[1], tf);                                                                            // face
    if (pt.fac) pt.fac.forEach((arr, i) => { if (arr.length) o += inside(S, tf, G(arr, c[i + 1])); });
    else if (pt.band !== 0) o += inside(S, tf, band(pt.band, c[0]));                               // light band
    if (pt.split) o += inside(S, tf, G(pt.split, c[2]));                                            // shaded half
    if (pt.inner) o += rim(S, tf, pt.inner, pt.inner, pt.innerC || c[4]);                           // set-in face: shadow on top-left
    if (pt.bev) { o += rim(S, tf, pt.bev, pt.bev, c[0]); o += rim(S, tf, -pt.bev * .8, -pt.bev * .8, c[2]); }
    if (pt.hole) { o += G(pt.hole, c[2], tf); o += rim(pt.hole, tf, 0, pt.hz || 4, c[4]); }        // recess, dark top wall
    for (const sy of pt.sym || []) {
      const SS = [].concat(sy.s), k = sy.k || 'raise';
      if (sy.p === 'ink') { o += G(SS, INK, tf); continue; }
      if (sy.p === 'white' || !sy.p) { o += G(SS, '#ffffff', tf); o += rim(SS, tf, 2.6, 2.6, mixHex('#ffffff', c[1], .13)); continue; }
      const q = PAL[sy.p];
      if (k === 'flat') { o += G(SS, q[1], tf); continue; }
      if (k === 'sink') { o += G(SS, q[2], tf); o += rim(SS, tf, 2.6, 2.6, q[4]); continue; }
      o += G(SS, q[1], tf); o += rim(SS, tf, 2.4, 2.4, q[0]); o += rim(SS, tf, -2.4, -2.4, q[3]);
    }
    for (const g of pt.gl || []) o += `<path d="${g}" fill="#ffffff"${tf ? ` transform="${tf}"` : ''}/>`;
    body += pt.cl ? inside(pt.cl, '', o) : o;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs>${defs}</defs>${body}</svg>`;
}

// ---- the icon set (120 x 120 grid; faces sit between y 4 and y 106 so the depth fits) ------------------
const BTN = (p, sym) => [{ s: IP.c(60, 54, 50), p, z: 11, sym: [{ s: sym, p: 'white' }] }];
const HEART = 'M60,102C16,74 6,48 20,29C33,12 50,17 60,31C70,17 87,12 100,29C114,48 104,74 60,102Z';
const SHIELD = 'M60,5L106,19V55C106,83 86,97 60,107C34,97 14,83 14,55V19Z', SHIELD_IN = 'M60,20L92,30V55C92,75 78,85 60,92C42,85 28,75 28,55V30Z';
const starFacets = (cx, cy, ro, ri) => {   // the pack's bevelled star: every arm split into a lit half and a shaded half
  const P = IP.starPts(cx, cy, ro, ri), out = [[], [], []];
  for (let i = 0; i < 10; i++) {
    const a = P[i], b = P[(i + 1) % 10], mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, L = Math.hypot(mx, my);
    const lit = (-mx - my) / (L * Math.SQRT2);   // light from the top-left
    out[lit > .3 ? 0 : lit > -.45 ? 1 : 2].push(`M${cx},${cy}L${IP.n(a[0])},${IP.n(a[1])}L${IP.n(b[0])},${IP.n(b[1])}Z`);
  }
  return out;
};
const ROT_TIP = (() => {   // arrow head for the circular arrow, placed on the arc at -24 degrees, pointing clockwise
  const a = -24 * Math.PI / 180, P = [58 + 36 * Math.cos(a), 58 + 36 * Math.sin(a)], t = [-Math.sin(a), Math.cos(a)], nn = [t[1], -t[0]];
  const B = [P[0] - t[0] * 5, P[1] - t[1] * 5];
  return IP.rp([[B[0] + nn[0] * 19, B[1] + nn[1] * 19], [P[0] + t[0] * 20, P[1] + t[1] * 20], [B[0] - nn[0] * 19, B[1] - nn[1] * 19]], 4);
})();
const POTION = liq => [
  { s: IP.rr(45, 5, 30, 17, 5), p: 'brown', z: 5, bev: 2.5 },
  { s: IP.rr(40, 19, 40, 15, 6), p: 'glass', z: 4 },
  { s: IP.rp([[38, 32], [82, 32], [106, 102], [14, 102]], 11), p: 'glass', z: 7, band: [80, 150],
    gl: [IP.edge(33, 46, 26, 68, 21, 90, 5, [60, 70]), IP.edge(44, 37, 52, 36, 60, 37, 3, [60, 70])] },
  { s: IP.rp([[29, 60], [91, 60], [100, 96], [20, 96]], 8), p: liq, z: 0, bev: 3, sym: [{ s: IP.star(46, 76, 8, 3.2, 1), p: 'white' }] },
];
const ICON_DEFS = {
  // ---- round buttons (the pack's Checkmark / Close Button: band, no glint) ----
  check: BTN('green', { l: 'M34,55l17,17l34,-34', w: 16, cap: 'butt', join: 'miter' }),
  close: BTN('red', { l: 'M41,35l38,38M79,35l-38,38', w: 17, cap: 'butt' }),
  plus: BTN('green', { l: 'M60,30v48M36,54h48', w: 16, cap: 'butt' }),
  info: BTN('blue', [IP.c(60, 31, 8.5), IP.rr(52, 45, 16, 38, 4)]),
  excl: BTN('red', [IP.rr(52, 24, 16, 40, 5), IP.c(60, 79, 8.5)]),
  ban: BTN('red', [{ l: IP.c(60, 54, 27), w: 10 }, { l: 'M41,35l38,38', w: 10, cap: 'butt' }]),
  person: BTN('blue', [IP.c(60, 40, 14), 'M33,84c0,-18 12,-26 27,-26s27,8 27,26Z']),
  // ---- objects ----
  robux: [
    { s: { d: IP.hex(60, 54, 52, 9) + IP.hex(60, 54, 44, 6), eo: 1 }, p: 'gold', z: 8, gl: [IP.edge(20, 34, 36, 21, 56, 9, 4, [60, 54])] },
    { s: { d: IP.hex(60, 54, 36, 6) + IP.rr(47.5, 41.5, 25, 25, 1.5), eo: 1 }, p: 'gold', z: 5, bev: 2.5 },
  ],
  coin: [{ s: IP.c(60, 54, 50), p: 'gold', z: 10, bev: 3.5, hole: [IP.c(60, 54, 36)], hz: 5,
    sym: [{ s: { l: 'M74,40c-5,-6 -27,-7 -27,5c0,13 27,9 27,22c0,12 -22,12 -29,5', w: 10 }, p: 'gold' }], gl: [IP.arc(60, 54, 46, 192, 246, 6)] }],
  settings: [{ s: IP.gear(60, 55, 8, 51, 39, 4), p: 'grey', z: 9, bev: 3, hole: [IP.c(60, 55, 17)], hz: 5, gl: [IP.arc(60, 55, 16, 200, 250, 3.5), IP.edge(18, 40, 22, 30, 30, 23, 4, [60, 55])] }],
  heart: [{ s: HEART, p: 'red', z: 9, bev: 3.5, gl: [IP.arc(38, 40, 19, 188, 250, 6)] }],
  star: [{ s: IP.star(60, 58, 55, 26, 4), p: 'gold', z: 9, fac: starFacets(60, 58, 55, 26), gl: [IP.edge(55, 13, 49, 26, 43, 39, 4, [60, 58])] }],
  shield: [
    { s: SHIELD, p: 'blue', z: 8, bev: 3, gl: [IP.edge(20, 24, 40, 14, 58, 9, 4, [60, 55])] },
    { s: SHIELD_IN, p: 'green', z: 0, inner: 4, innerC: '#1f5ee0' },
  ],
  admin: [
    { s: SHIELD, p: 'gold', z: 8, bev: 3, gl: [IP.edge(20, 24, 40, 14, 58, 9, 4, [60, 55])] },
    { s: SHIELD_IN, p: 'purple', z: 0, inner: 4, innerC: '#ff6724', sym: [{ s: IP.star(60, 56, 22, 10, 2.5), p: 'white' }] },
  ],
  pin: [{ s: 'M60,106C40,82 17,64 17,43a43,43 0 0 1 86,0C103,64 80,82 60,106Z', p: 'red', z: 8, bev: 3, sym: [{ s: IP.c(60, 43, 15), p: 'white' }], gl: [IP.arc(60, 43, 38, 196, 248, 5)] }],
  leaf: [
    { s: { l: 'M61,96l-7,14', w: 8 }, p: 'brown', z: 3 },
    { s: 'M60,4C102,22 108,70 61,102C14,70 18,22 60,4Z', p: 'green', z: 8, split: 'M60,0C65,36 65,68 61,110H130V0Z', sym: [{ s: { l: 'M59,24C63,48 63,72 61,94', w: 5 }, p: 'green', k: 'sink' }], gl: [IP.edge(30, 56, 32, 30, 54, 13, 5, [60, 55])] },
  ],
  home: [
    { s: IP.rp([[24, 50], [96, 50], [96, 104], [24, 104]], 6), p: 'paper', z: 8, sym: [{ s: IP.rr(50, 70, 20, 34, 5), p: 'brown', k: 'sink' }] },
    { s: { l: 'M12,58L60,16L108,58', w: 17 }, p: 'red', z: 8, gl: [IP.edge(14, 52, 34, 34, 54, 16, 4, [60, 40])] },
  ],
  lightning: [{ s: IP.rp([[72, 4], [20, 64], [53, 64], [41, 106], [102, 42], [68, 42], [86, 4]], 5), p: 'gold', z: 8,
    split: 'M60,53L130,53V130H40Z', gl: [IP.edge(68, 12, 52, 30, 30, 58, 4, [60, 55])] }],
  codes: [{ s: 'M18,22h84a8,8 0 0 1 8,8v14a10,10 0 0 0 0,20v14a8,8 0 0 1 -8,8h-84a8,8 0 0 1 -8,-8v-14a10,10 0 0 0 0,-20v-14a8,8 0 0 1 8,-8Z', p: 'purple', z: 9, bev: 3,
    sym: [{ s: IP.star(60, 54, 21, 9.5, 2.5), p: 'gold' }], gl: [IP.edge(14, 40, 14, 25, 30, 25, 4, [60, 54])] }],
  lock: [
    { s: { l: 'M38,50V36a22,22 0 0 1 44,0V50', w: 13, cap: 'butt' }, p: 'steel', z: 6 },
    { s: IP.rr(16, 44, 88, 60, 13), p: 'gold', z: 9, bev: 3.5, sym: [{ s: [IP.c(60, 67, 9.5), IP.rp([[54.5, 69], [65.5, 69], [68, 90], [52, 90]], 3)], p: 'brown', k: 'sink' }],
      gl: [IP.edge(21, 72, 20, 50, 40, 48, 5, [60, 74])] },
  ],
  unlock: [
    { s: { l: 'M82,50V32a22,22 0 0 0 -44,0V36', w: 13, cap: 'butt' }, p: 'steel', z: 6 },
    { s: IP.rr(16, 44, 88, 60, 13), p: 'green', z: 9, bev: 3.5, sym: [{ s: [IP.c(60, 67, 9.5), IP.rp([[54.5, 69], [65.5, 69], [68, 90], [52, 90]], 3)], p: 'green', k: 'sink' }],
      gl: [IP.edge(21, 72, 20, 50, 40, 48, 5, [60, 74])] },
  ],
  trash: [
    { s: { l: 'M45,22V17a7,7 0 0 1 7,-7h16a7,7 0 0 1 7,7v5', w: 7 }, p: 'grey', z: 3 },
    { s: IP.rp([[23, 40], [97, 40], [90, 104], [30, 104]], 8), p: 'grey', z: 8, sym: [{ s: { l: 'M46,56l2,34M60,56v34M74,56l-2,34', w: 7 }, p: 'grey', k: 'sink' }] },
    { s: IP.rr(11, 22, 98, 17, 8), p: 'grey', z: 6, bev: 2.5, gl: [IP.edge(16, 30, 16, 24, 30, 24, 3, [60, 30])] },
  ],
  rotate: [
    { s: { l: 'M90.9,43.4A36,36 0 1 0 89.2,79.2', w: 15, cap: 'butt' }, p: 'green', z: 8, gl: [IP.arc(58, 58, 41, 190, 240, 4)] },
    { s: ROT_TIP, p: 'green', z: 8 },
  ],
  music: [{ s: [IP.c(42, 82, 22), IP.rr(54, 12, 13, 72, 4), IP.rp([[58, 12], [101, 20], [101, 40], [62, 33]], 5)], p: 'pink', z: 8, bev: 3, gl: [IP.arc(42, 82, 17, 195, 250, 5)] }],
  sound: [
    { s: [{ l: 'M80,40c8,9 8,23 0,32', w: 9 }, { l: 'M94,26c16,16 16,44 0,60', w: 9 }], p: 'blue', z: 6 },
    { s: IP.rp([[10, 38], [34, 38], [64, 14], [64, 98], [34, 74], [10, 74]], 7), p: 'navy', z: 8, bev: 3, gl: [IP.edge(14, 60, 12, 42, 30, 41, 3.5, [40, 56])] },
  ],
  megaphone: [
    { s: IP.rr(27, 64, 16, 32, 6), p: 'grey', z: 6 },
    { s: IP.rp([[16, 38], [86, 12], [86, 96], [16, 70]], 7), p: 'red', z: 8, bev: 3, gl: [IP.edge(22, 40, 50, 28, 78, 20, 4, [50, 54])] },
    { s: IP.rr(8, 36, 14, 36, 6), p: 'grey', z: 6 },
    { s: IP.rr(82, 8, 18, 92, 9), p: 'gold', z: 8, bev: 2.5 },
  ],
  send: [{ s: IP.rp([[6, 56], [112, 8], [80, 104], [58, 70]], 6), p: 'blue', z: 8, split: 'M58,70L112,8L80,104Z', gl: [IP.edge(16, 54, 50, 36, 96, 16, 4, [70, 56])] }],
  search: [
    { s: { l: 'M80,78l22,22', w: 17 }, p: 'brown', z: 7 },
    { s: { d: IP.c(50, 48, 42) + IP.c(50, 48, 29), eo: 1 }, p: 'gold', z: 8, bev: 3, gl: [IP.arc(50, 48, 38, 192, 246, 4.5)] },
    { s: IP.c(50, 48, 29.5), p: 'glass', z: 0, inner: 3.5, innerC: '#ff8a22', gl: [IP.arc(50, 48, 22, 200, 250, 4)] },
  ],
  sword: [
    { s: IP.rp([[52, 80], [52, 20], [60, 4], [68, 20], [68, 80]], 3), p: 'steel', z: 6, tf: 'rotate(45 60 60) translate(60 62) scale(1.17) translate(-60 -60)', split: 'M60,0V90H80V0Z' },
    { s: [IP.rr(54, 86, 12, 18, 3)], p: 'brown', z: 6, tf: 'rotate(45 60 60) translate(60 62) scale(1.17) translate(-60 -60)' },
    { s: [IP.rr(32, 76, 56, 12, 6), IP.c(60, 108, 8)], p: 'gold', z: 6, tf: 'rotate(45 60 60) translate(60 62) scale(1.17) translate(-60 -60)' },
  ],
  skull: [{ s: 'M14,50a46,46 0 0 1 92,0c0,18 -8,28 -18,32v14a8,8 0 0 1 -8,8h-40a8,8 0 0 1 -8,-8v-14c-10,-4 -18,-14 -18,-32Z', p: 'white', z: 8, bev: 3,
    sym: [{ s: [IP.c(40, 54, 12), IP.c(80, 54, 12), IP.rp([[60, 68], [67, 80], [53, 80]], 2)], p: 'ink' }], gl: [IP.arc(60, 50, 41, 196, 246, 5)] }],
  crown: [
    { s: IP.rp([[8, 28], [36, 56], [60, 14], [84, 56], [112, 28], [102, 100], [18, 100]], [6, 4, 6, 4, 6, 8, 8]), p: 'gold', z: 9, bev: 3, gl: [IP.edge(14, 40, 16, 34, 22, 40, 3, [60, 70]), IP.edge(54, 30, 57, 23, 60, 20, 3, [60, 70])] },
    { s: [IP.c(36, 80, 8), IP.c(60, 78, 10), IP.c(84, 80, 8)], p: 'red', z: 3, bev: 2, band: 0 },
  ],
  cart: [
    { s: { l: 'M4,16h14l10,64h66', w: 8 }, p: 'grey', z: 5 },
    { s: IP.rp([[14, 28], [108, 28], [98, 78], [24, 78]], 8), p: 'red', z: 8, bev: 3, sym: [{ s: { l: 'M44,40v26M61,40v26M78,40v26', w: 7 }, p: 'red', k: 'sink' }] },
    { s: [IP.c(36, 98, 9), IP.c(86, 98, 9)], p: 'navy', z: 4 },
  ],
  warn: [{ s: IP.rp([[60, 6], [114, 100], [6, 100]], 14), p: 'gold', z: 10, sym: [{ s: [IP.rr(54, 38, 12, 34, 5), IP.c(60, 85, 7)], p: 'ink' }], gl: [IP.edge(52, 20, 38, 42, 22, 72, 4, [60, 70])] }],
  clock: [
    { s: IP.c(60, 54, 50), p: 'red', z: 10, bev: 3.5, gl: [IP.arc(60, 54, 46, 192, 246, 5)] },
    { s: IP.c(60, 54, 36), p: 'paper', z: 0, inner: 5, innerC: '#aa1345',
      sym: [{ s: [IP.rr(57, 23, 6, 10, 3), IP.rr(57, 75, 6, 10, 3), IP.rr(29, 51, 10, 6, 3), IP.rr(81, 51, 10, 6, 3)], p: 'red', k: 'flat' },
        { s: { l: 'M60,54V34M60,54l13,9', w: 6 }, p: 'ink' }, { s: IP.c(60, 54, 6), p: 'red', k: 'flat' }] },
  ],
  globe: [
    { s: IP.c(60, 54, 50), p: 'blue', z: 10, bev: 3.5, gl: [IP.arc(60, 54, 46, 192, 246, 5)] },
    { s: ['M24,28c12,-10 30,-10 34,2c3,8 -6,12 -4,20c2,9 -10,13 -17,6c-7,-7 -16,-14 -13,-28Z', 'M70,58c8,-5 24,-3 28,8c4,11 -5,24 -16,28c-7,2 -11,-6 -9,-13c2,-9 -11,-16 -3,-23Z', 'M70,14c8,0 16,4 18,10c-6,2 -14,2 -18,-2Z'],
      p: 'green', z: 0, bev: 2.5, cl: IP.c(60, 54, 50) },
  ],
  // ---- things you collect or open: drawn in the same 2.5D style (no voxels) ----
  gift: [
    { s: IP.rr(18, 52, 84, 52, 6), p: 'purple', z: 7, split: 'M60,40H130V120H60Z' },
    { s: IP.rr(52, 52, 16, 52, 0), p: 'gold', z: 7 },
    { s: IP.rr(11, 36, 98, 20, 6), p: 'purple', z: 6, bev: 2.5, gl: [IP.edge(15, 46, 15, 39, 24, 39, 3, [60, 46])] },
    { s: IP.rr(51, 36, 18, 20, 0), p: 'gold', z: 6, band: 0 },
    { s: ['M60,38C40,2 6,8 14,30C19,43 44,43 60,38Z', 'M60,38C80,2 114,8 106,30C101,43 76,43 60,38Z'], p: 'gold', z: 5, bev: 2.5, gl: [IP.edge(18, 24, 22, 12, 36, 10, 4, [36, 28])] },
    { s: IP.rr(49, 24, 22, 20, 7), p: 'orange', z: 4, bev: 2 },
  ],
  calendar: [
    { s: IP.rr(14, 22, 92, 84, 12), p: 'paper', z: 8, bev: 3 },
    { s: 'M26,22h68a12,12 0 0 1 12,12v14h-92v-14a12,12 0 0 1 12,-12Z', p: 'red', z: 0, gl: [IP.edge(18, 36, 18, 26, 30, 26, 3, [60, 35])] },
    { s: [IP.rr(33, 10, 11, 25, 5.5), IP.rr(76, 10, 11, 25, 5.5)], p: 'steel', z: 3, band: 0 },
    { s: IP.rr(14, 46, 92, 2, 0), p: 'paper', z: 0, band: 0, sym: [{ s: [{ l: 'M35,59H57L47,71H49A11,11 0 0 1 49,93H34', w: 9, cap: 'butt', join: 'miter' }, { l: 'M67,64L78,58V95', w: 9, cap: 'butt', join: 'miter' }], p: 'ink' }] },
  ],
  book: [
    { s: 'M78,92v20l6,-5l6,5V92Z', p: 'red', z: 0 },
    { s: IP.rr(24, 12, 82, 92, 8), p: 'paper', z: 6, band: 0 },
    { s: IP.rr(14, 6, 84, 94, 9), p: 'green', z: 5, bev: 3, split: 'M0,0H30V120H0Z',
      sym: [{ s: IP.rr(42, 24, 44, 26, 6), p: 'paper', k: 'flat' }], gl: [IP.edge(19, 30, 18, 12, 34, 10, 4, [60, 54])] },
    { s: 'M64,28C76,32 78,44 66,48C56,44 54,34 64,28Z', p: 'green', z: 2, band: 0 },
  ],
  potion: POTION('green'), potion_blue: POTION('blue'), potion_purple: POTION('purple'),
  clover: [
    { s: { l: 'M62,72c4,14 10,24 22,34', w: 8 }, p: 'green', z: 4 },
    { s: [IP.c(41, 34, 21), IP.c(79, 34, 21), IP.c(41, 70, 21), IP.c(79, 70, 21), IP.c(60, 52, 18)], p: 'green', z: 8, bev: 3, split: 'M60,52L130,-18V130H-10Z', gl: [IP.arc(41, 34, 17, 190, 250, 5)] },
  ],
  egg: [{ s: 'M60,6C88,6 104,48 104,68C104,92 84,107 60,107C36,107 16,92 16,68C16,48 32,6 60,6Z', p: 'peach', z: 6, bev: 3,
    split: 'M0,0H28C22,40 24,80 40,120H0Z', gl: [IP.arc(60, 60, 41, 200, 246, 5)] }],
};
ICON_DEFS.shilling = ICON_DEFS.coin;

const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSVG2(def)));
}
// every icon is also an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
for (const k in ICON_DEFS) ASSETS['pk/' + k] = iconSVG(k);
const PK = (name, px = 48, st = '') => `<img class="pk" src="${A('pk/' + name)}" style="width:${px}px;height:${px}px;object-fit:contain;${st}" draggable="false">`;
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
// Robux symbol
const rbxIcon = (px, _col) => PK('robux', px, 'vertical-align:middle;flex:none');
