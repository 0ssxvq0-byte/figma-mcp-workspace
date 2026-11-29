'use strict';
// ====================================================================================================
// UI ICONS: one 3D style template for every icon. Front-facing (no tilt), but solid:
//   1. soft drop shadow             4. face: 3-stop gradient (or spherical shading for round things)
//   2. outline in a dark shade of    5. inner shadow along the bottom edge + bright rim along the top edge
//      the icon's own colour         6. glossy highlight on the upper half
//   3. extruded side (real depth)    7. details (symbols) on top, each with its own small depth
// An icon is just a few shapes + a palette, so every icon automatically matches.
// Roblox: `node tools/icons/export.js` renders every icon to a 256px PNG; upload once, keep ids in one Icons module.
// ====================================================================================================
const ICON_PAL = {
  //        highlight   face mid    face low    side        outline
  gold:   ['#fff6c4', '#ffcf3f', '#f59f18', '#b9650b', '#4f2a04'],
  silver: ['#ffffff', '#dbe3ec', '#a3b1c2', '#6a7a8f', '#25303e'],
  red:    ['#ffb8a8', '#ff5248', '#d82230', '#93111e', '#3d0610'],
  green:  ['#ecffa8', '#86e02e', '#44aa16', '#277610', '#0e3605'],
  leaf:   ['#b6f58a', '#46b83c', '#228028', '#145c1a', '#062a0a'],
  blue:   ['#d6f4ff', '#4ab8ff', '#2276e2', '#154a9e', '#071d46'],
  purple: ['#f5d8ff', '#b864ff', '#7c30e2', '#4f1a9e', '#1f0748'],
  yellow: ['#fffbc6', '#ffdc3c', '#ffac12', '#c06c02', '#4a2700'],
  white:  ['#ffffff', '#f4f7fa', '#ccd6e2', '#8f9db0', '#2b3542'],
  brown:  ['#f4c896', '#bd7a3a', '#86491c', '#5a2f10', '#2a1404'],
  cream:  ['#fffcee', '#f8e6b8', '#dcbc7c', '#a8844a', '#3e2c10'],
  glass:  ['#ffffff', '#e2f6ff', '#acdaf2', '#6ca4c6', '#1d3a52'],
  orange: ['#ffd8a6', '#ffa030', '#ea660e', '#a83e06', '#461900'],
  pink:   ['#ffe0ee', '#ff86b8', '#e0457e', '#9e2050', '#45081f'],
  navy:   ['#7a88b0', '#3a4670', '#1f2848', '#121a33', '#05070d'],
};
const IP = {   // path helpers on a 100 x 100 grid
  n: v => +v.toFixed(2),
  rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}Z`; },
  c: (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 -${2 * r},0Z`,
  el: (x, y, rx, ry) => `M${x - rx},${y}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 -${2 * rx},0Z`,
  // polygon with every corner rounded (radius r, or per-corner array)
  rp(pts, r = 4) {
    const N = pts.length; let d = '';
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N], ri = Array.isArray(r) ? r[i] : r;
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(ri, la / 2, lb / 2);
      const s = [p[0] + (a[0] - p[0]) * k / la, p[1] + (a[1] - p[1]) * k / la], e = [p[0] + (b[0] - p[0]) * k / lb, p[1] + (b[1] - p[1]) * k / lb];
      d += `${i ? 'L' : 'M'}${this.n(s[0])},${this.n(s[1])}Q${this.n(p[0])},${this.n(p[1])} ${this.n(e[0])},${this.n(e[1])}`;
    }
    return d + 'Z';
  },
  star(cx, cy, ro, ri, n = 5, r = 4) { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, R = i % 2 ? ri : ro; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.rp(p, r); },
  hex(cx, cy, R, r = 5) { const p = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.rp(p, r); },
  gear(cx, cy, n, ro, ri, r = 3) { const p = [], s = Math.PI / n; for (let i = 0; i < n; i++) { const a = i * 2 * s - Math.PI / 2; [[ri, -s * .66], [ro, -s * .38], [ro, s * .38], [ri, s * .66]].forEach(([R, o]) => p.push([cx + R * Math.cos(a + o), cy + R * Math.sin(a + o)])); } return this.rp(p, r); },
  band(cx, cy, r1, r2, a0, a1) { const R = d => d * Math.PI / 180, P = (r, a) => `${this.n(cx + r * Math.cos(R(a)))},${this.n(cy + r * Math.sin(R(a)))}`, lg = Math.abs(a1 - a0) > 180 ? 1 : 0, rc = (r2 - r1) / 2;
    return `M${P(r2, a0)}A${r2},${r2} 0 ${lg} 1 ${P(r2, a1)}A${rc},${rc} 0 0 1 ${P(r1, a1)}A${r1},${r1} 0 ${lg} 0 ${P(r1, a0)}A${rc},${rc} 0 0 1 ${P(r2, a0)}Z`; },
};
// detail helper: a filled symbol with its own outline and a 2-unit drop (so symbols look stamped on, not printed)
const IDET = (d, fill, ol = '#1a2036', drop = 2.5) => `<path d="${d}" fill="${ol}" fill-rule="evenodd" transform="translate(0,${drop})" stroke="${ol}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${ol}" stroke-width="2.6" stroke-linejoin="round"/>`;

// icon = { p: [[path, palette, opts]], d: detail svg }. opts: { z: depth (default 7), sph: spherical shading, gl: 0 = no gloss }
const ICON_DEFS = {
  settings: { p: [[IP.gear(50, 46, 8, 44, 34) + IP.c(50, 46, 12), 'silver'], [IP.c(50, 46, 22) + IP.c(50, 46, 11), 'silver', { z: 3, sph: 1 }]] },
  calendar: { p: [[IP.rr(9, 18, 82, 72, 8), 'white'], ['M9,26a8,8 0 0 1 8,-8h66a8,8 0 0 1 8,8v14h-82Z', 'red', { z: 0 }], [IP.rr(26, 6, 10, 22, 5), 'silver', { z: 3 }], [IP.rr(64, 6, 10, 22, 5), 'silver', { z: 3 }]],
    d: `<path d="M25,48h23v36h-23v-8h14v-6h-12v-8h12v-6h-14Z M54,48h11v28h7v8h-23v-8h6v-17h-5v-6Z" fill="#2b3352"/><path d="M25,49.5h23M54,49.5h11" stroke="#56628a" stroke-width="2"/>` },
  book: { p: [[IP.rr(20, 70, 66, 20, 5), 'cream', { z: 4 }], [IP.rr(14, 6, 72, 74, 8), 'leaf'], ['M14,14a8,8 0 0 1 8,-8h8v74h-8a8,8 0 0 1 -8,-8Z', 'green', { z: 0, gl: 0 }]],
    d: IDET('M58,18C78,26 78,52 58,66C40,52 40,28 58,18Z', '#c9f78a', '#0e3605', 2) + `<path d="M58,26V60" stroke="#2f8f2c" stroke-width="3.5" stroke-linecap="round"/>` + IDET('M70,78v18l5,-5l5,5v-18Z', '#ff5248', '#3d0610', 1.5) },
  robux: { p: [[IP.hex(50, 48, 46, 9) + IP.hex(50, 48, 36, 7), 'gold'], [IP.hex(50, 48, 26, 5) + IP.rr(41, 39, 18, 18, 2), 'gold', { z: 5 }]] },
  gift: { p: [['M50,30C32,-6 2,4 18,30Z', 'yellow', { z: 4 }], ['M50,30C68,-6 98,4 82,30Z', 'yellow', { z: 4 }], [IP.rr(14, 42, 72, 48, 6), 'purple'], [IP.rr(8, 26, 84, 22, 6), 'purple', { z: 5 }], [IP.rr(41, 26, 18, 64, 2), 'yellow', { z: 0, gl: 0 }]] },
  cart: { p: [['M30,42V28a20,20 0 0 1 40,0V42h-9V28a11,11 0 0 0 -22,0V42Z', 'silver', { z: 4 }], [IP.rp([[12, 36], [88, 36], [82, 90], [18, 90]], 7), 'red']] },
  lock: { p: [['M27,48V30a23,23 0 0 1 46,0V48h-11V30a12,12 0 0 0 -24,0V48Z', 'silver', { z: 4 }], [IP.rr(14, 42, 72, 48, 10), 'gold']], d: IDET(IP.c(50, 60, 8) + IP.rp([[45, 62], [55, 62], [57, 78], [43, 78]], 2), '#4f2a04', '#2a1402', 0) },
  unlock: { p: [['M27,48V24a23,23 0 0 1 46,0v6h-11v-6a12,12 0 0 0 -24,0V48Z', 'silver', { z: 4 }], [IP.rr(14, 42, 72, 48, 10), 'green']] },
  trash: { p: [[IP.rr(37, 4, 26, 14, 5), 'silver', { z: 3 }], [IP.rp([[18, 28], [82, 28], [76, 90], [24, 90]], 7), 'silver'], [IP.rr(10, 16, 80, 15, 6), 'silver', { z: 4 }]],
    d: `<path d="M38,42v36M50,42v36M62,42v36" stroke="#6a7a8f" stroke-width="6" stroke-linecap="round"/>` },
  rotate: { p: [[IP.band(50, 50, 24, 40, -50, 215), 'green'], [IP.rp([[60, 2], [94, 30], [56, 42]], 5), 'green']] },
  check: { p: [[IP.rp([[8, 52], [26, 34], [42, 50], [74, 16], [92, 34], [42, 86]], 6), 'green']] },
  close: { p: [[IP.rp([[18, 30], [30, 18], [50, 38], [70, 18], [82, 30], [62, 50], [82, 70], [70, 82], [50, 62], [30, 82], [18, 70], [38, 50]], 5), 'red']] },
  plus: { p: [[IP.rp([[38, 8], [62, 8], [62, 36], [90, 36], [90, 60], [62, 60], [62, 88], [38, 88], [38, 60], [10, 60], [10, 36], [38, 36]], 5), 'green']] },
  info: { p: [[IP.c(50, 46, 43), 'blue', { sph: 1 }]], d: IDET(IP.c(50, 25, 8) + IP.rr(42, 38, 16, 36, 5), '#ffffff', '#071d46') },
  warn: { p: [[IP.rp([[50, 6], [94, 84], [6, 84]], 10), 'yellow']], d: IDET(IP.rr(44, 30, 12, 32, 5) + IP.c(50, 72, 6.5), '#4a2700', '#2a1400', 0) },
  excl: { p: [[IP.c(50, 46, 43), 'red', { sph: 1 }]], d: IDET(IP.rr(42, 16, 16, 40, 6) + IP.c(50, 70, 8.5), '#ffffff', '#3d0610') },
  music: { p: [[IP.el(28, 74, 15, 12) + IP.el(72, 66, 15, 12) + 'M35,74V24l50,-14V66h-9V28l-32,9V74Z', 'purple']] },
  sound: { p: [[IP.rp([[10, 32], [30, 32], [56, 10], [56, 86], [30, 64], [10, 64]], 5), 'silver'], [IP.band(58, 48, 14, 23, -48, 48), 'blue', { z: 5 }], [IP.band(58, 48, 30, 39, -52, 52), 'blue', { z: 5 }]] },
  leaf: { p: [['M50,4C86,20 92,62 52,92C14,64 14,22 50,4Z', 'green']], d: `<path d="M50,16C52,40 52,64 51,84M51,40l14,-10M51,58l16,-10M50,48l-14,-10M50,66l-14,-10" fill="none" stroke="#277610" stroke-width="4" stroke-linecap="round"/>` },
  clover: { p: [[IP.rr(46, 60, 9, 34, 4), 'leaf', { z: 3 }], [IP.c(50, 25, 19), 'green', { sph: 1 }], [IP.c(27, 47, 19), 'green', { sph: 1 }], [IP.c(73, 47, 19), 'green', { sph: 1 }], [IP.c(50, 68, 19), 'green', { sph: 1 }], [IP.c(50, 47, 9), 'leaf', { z: 0, gl: 0 }]] },
  star: { p: [[IP.star(50, 52, 48, 22, 5, 6), 'gold']] },
  sword: { p: [[IP.rp([[42, 64], [42, 14], [50, 3], [58, 14], [58, 64]], 3), 'glass'], [IP.rr(44, 68, 12, 18, 3), 'brown', { z: 4 }], [IP.rr(24, 60, 52, 12, 6), 'gold', { z: 5 }], [IP.c(50, 90, 7), 'gold', { z: 3, sph: 1 }]] },
  shield: { p: [['M50,4L88,16V46C88,72 72,86 50,96C28,86 12,72 12,46V16Z', 'silver'], ['M50,14L78,23V46C78,66 66,77 50,85C34,77 22,66 22,46V23Z', 'blue', { z: 0 }]], d: `<path d="M50,22V78" stroke="#ffffff" stroke-opacity=".55" stroke-width="9" stroke-linecap="round"/>` },
  clock: { p: [[IP.c(50, 48, 44), 'red', { sph: 1 }], [IP.c(50, 48, 32), 'white', { z: 0, gl: 0 }]], d: `<path d="M50,48V28M50,48L64,57" stroke="#2b3352" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="48" r="5" fill="#ff5248" stroke="#3d0610" stroke-width="2"/>` },
  skull: { p: [['M12,42a38,38 0 0 1 76,0c0,15 -6,23 -14,27v14a6,6 0 0 1 -6,6h-36a6,6 0 0 1 -6,-6v-14c-8,-4 -14,-12 -14,-27Z', 'white']], d: `<path fill="#2b3352" stroke="#141a2e" stroke-width="2" d="${IP.el(33, 48, 11, 12)}${IP.el(67, 48, 11, 12)}${IP.rp([[50, 58], [57, 70], [43, 70]], 2)}"/>` },
  heart: { p: [['M50,90C8,62 4,36 20,20C33,8 46,14 50,26C54,14 67,8 80,20C96,36 92,62 50,90Z', 'red', { sph: 1 }]] },
  potion: { p: [[IP.rr(40, 14, 20, 24, 4), 'glass', { z: 4 }], [IP.rr(36, 3, 28, 13, 5), 'brown', { z: 4 }], [IP.c(50, 62, 32), 'green', { sph: 1 }]], d: `<ellipse cx="37" cy="56" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(28 37 56)"/><circle cx="62" cy="76" r="4" fill="#fff" opacity=".35"/>` },
  potion_blue: { p: [[IP.rr(40, 14, 20, 24, 4), 'glass', { z: 4 }], [IP.rr(36, 3, 28, 13, 5), 'brown', { z: 4 }], [IP.c(50, 62, 32), 'blue', { sph: 1 }]], d: `<ellipse cx="37" cy="56" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(28 37 56)"/><circle cx="62" cy="76" r="4" fill="#fff" opacity=".35"/>` },
  potion_purple: { p: [[IP.rr(40, 14, 20, 24, 4), 'glass', { z: 4 }], [IP.rr(36, 3, 28, 13, 5), 'brown', { z: 4 }], [IP.c(50, 62, 32), 'purple', { sph: 1 }]], d: `<ellipse cx="37" cy="56" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(28 37 56)"/><circle cx="62" cy="76" r="4" fill="#fff" opacity=".35"/>` },
  codes: { p: [['M14,24h72a6,6 0 0 1 6,6v12a9,9 0 0 0 0,16v12a6,6 0 0 1 -6,6h-72a6,6 0 0 1 -6,-6v-12a9,9 0 0 0 0,-16v-12a6,6 0 0 1 6,-6Z', 'gold']], d: `<path d="M66,30v40" stroke="#b9650b" stroke-width="4" stroke-dasharray="6 5"/>` + IDET(IP.star(38, 50, 15, 7, 5, 2), '#fff6c4', '#4f2a04', 1.5) },
  crown: { p: [[IP.rp([[8, 26], [30, 46], [50, 14], [70, 46], [92, 26], [84, 84], [16, 84]], [5, 4, 5, 4, 5, 6, 6]), 'gold']], d: IDET(IP.c(50, 64, 8), '#ff5248', '#3d0610', 1) + IDET(IP.c(28, 66, 5.5), '#4ab8ff', '#071d46', 1) + IDET(IP.c(72, 66, 5.5), '#86e02e', '#0e3605', 1) },
  megaphone: { p: [[IP.rr(26, 56, 16, 30, 5), 'silver', { z: 4 }], [IP.rp([[16, 34], [72, 10], [72, 86], [16, 62]], 6), 'red'], [IP.rr(68, 6, 18, 84, 9), 'silver', { z: 5 }], [IP.rr(6, 32, 16, 32, 6), 'silver', { z: 4 }]] },
  globe: { p: [[IP.c(50, 48, 44), 'blue', { sph: 1 }]],
    d: `<path d="M24,28c8,-6 18,-2 18,6s-10,6 -8,14s12,4 10,14s-16,8 -22,0s-8,-24 2,-34Z M60,18c10,0 22,8 22,16s-10,4 -14,10s4,14 -4,18s-10,-10 -8,-18s-8,-26 4,-26Z" fill="#86e02e" stroke="#0e3605" stroke-width="2.6" stroke-linejoin="round"/>` },
  home: { p: [[IP.rp([[10, 50], [50, 10], [90, 50], [80, 50], [80, 90], [20, 90], [20, 50]], 5), 'green'], [IP.rr(40, 58, 20, 32, 4), 'brown', { z: 0 }]] },
  lightning: { p: [[IP.rp([[60, 2], [16, 56], [44, 56], [34, 98], [84, 40], [56, 40], [68, 2]], 4), 'yellow']] },
  pin: { p: [['M50,96C28,68 14,54 14,38a36,36 0 0 1 72,0C86,54 72,68 50,96Z', 'red', { sph: 1 }]], d: IDET(IP.c(50, 38, 13), '#ffffff', '#3d0610', 1) },
  person: { p: [['M14,92C14,66 30,54 50,54C70,54 86,66 86,92Z', 'blue'], [IP.c(50, 28, 20), 'blue', { sph: 1 }]] },
  admin: { p: [['M50,4L88,16V46C88,72 72,86 50,96C28,86 12,72 12,46V16Z', 'purple']], d: IDET(IP.star(50, 50, 26, 12, 5, 3), '#ffcf3f', '#4f2a04', 2.5) },
  ban: { p: [[IP.c(50, 48, 44) + IP.c(50, 48, 29), 'red'], [IP.rp([[22, 32], [34, 20], [78, 64], [66, 76]], 4), 'red', { z: 0 }]] },
  egg: { p: [['M50,4C76,4 88,44 88,62a38,34 0 0 1 -76,0C12,44 24,4 50,4Z', 'white', { sph: 1 }]], d: `<path d="M20,58l10,-8l10,8l10,-8l10,8l10,-8l10,8" fill="none" stroke="#44aa16" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>` },
  coin: { p: [[IP.c(50, 48, 44), 'gold', { sph: 1 }], [IP.c(50, 48, 31), 'gold', { z: 0 }]], d: IDET(IP.star(50, 48, 18, 8, 5, 2), '#fff6c4', '#4f2a04', 1.5) },
  send: { p: [[IP.rp([[6, 46], [94, 8], [66, 92], [48, 60]], 5), 'white']] },
};

const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  let defs = `<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="b1"><feGaussianBlur stdDeviation=".9"/></filter><filter id="b2"><feGaussianBlur stdDeviation="2"/></filter>
    <radialGradient id="gl" cx="40%" cy="10%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  let body = `<g transform="translate(0,9)" filter="url(#sh)" opacity=".38" fill="#000" fill-rule="evenodd">${def.p.map(p => `<path d="${p[0]}"/>`).join('')}</g>`;
  const OW = 2.8;
  def.p.forEach(([d, pal, o = {}], i) => {
    const P = ICON_PAL[pal], z = o.z ?? 7;
    defs += o.sph
      ? `<radialGradient id="g${i}" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="${P[0]}"/><stop offset=".45" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></radialGradient>`
      : `<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset=".42" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient>`;
    defs += `<clipPath id="c${i}"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
    const steps = []; for (let k = 0; k <= z; k++) steps.push(k);
    // outline around face + extrusion, then the extruded side, then the face
    body += `<g fill="${P[4]}" stroke="${P[4]}" stroke-width="${OW * 2}" stroke-linejoin="round" fill-rule="evenodd">${steps.map(k => `<path d="${d}" transform="translate(0,${k})"/>`).join('')}</g>`;
    if (z) body += `<g fill="${P[3]}" fill-rule="evenodd">${steps.slice(1).map(k => `<path d="${d}" transform="translate(0,${k})"/>`).join('')}</g>`;
    body += `<path d="${d}" fill="url(#g${i})" fill-rule="evenodd"/>`;
    body += `<g clip-path="url(#c${i})"><path d="${d}" fill="none" stroke="${P[3]}" stroke-opacity=".55" stroke-width="9" transform="translate(0,-4.5)" filter="url(#b2)"/>`
      + `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.2" transform="translate(0,2.6)" filter="url(#b1)"/>`
      + (o.gl === 0 ? '' : `<rect x="-10" y="-10" width="120" height="58" fill="url(#gl)"/>`) + `</g>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 120"><defs>${defs}</defs>${body}${def.d || ''}</svg>`;
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// every icon is also an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
for (const k in ICON_DEFS) ASSETS['pk/' + k] = iconSVG(k);
const PK = (name, px = 48, st = '') => `<img class="pk" src="${A('pk/' + name)}" style="width:${px}px;height:${px}px;${st}" draggable="false">`;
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
// Robux symbol: the gold hexagon from the reference, in the shared 3D icon style
const rbxIcon = (px, _col) => PK('robux', px, 'vertical-align:middle;flex:none');
