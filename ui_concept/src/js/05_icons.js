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
  forest: ['#3fae46', '#2b8f35', '#237a2d', '#1a5f24', '#0f3f17'],
  bone:   ['#fffaf0', '#f1e6d2', '#dccbb0', '#b8a283', '#8c7659'],
  cream:  ['#fff4dc', '#f6e4bf', '#e9d0a0', '#cfae78', '#a8854f'],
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

// ---- polygon tools for the low-poly bevel (every edge becomes its own lit or shaded facet) -------------
const PG = {
  n: v => +v.toFixed(2),
  d: P => 'M' + P.map(p => PG.n(p[0]) + ',' + PG.n(p[1])).join('L') + 'Z',
  area(P) { let a = 0; for (let i = 0; i < P.length; i++) { const q = P[i], r = P[(i + 1) % P.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; },
  inN(a, b, s) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * s, dx / L * s]; },   // inward normal
  inset(P, d) {
    const N = P.length, s = Math.sign(PG.area(P));
    return P.map((v, i) => {
      const n1 = PG.inN(P[(i - 1 + N) % N], v, s), n2 = PG.inN(v, P[(i + 1) % N], s);
      let bx = n1[0] + n2[0], by = n1[1] + n2[1]; const L = Math.hypot(bx, by) || 1; bx /= L; by /= L;
      const m = d / Math.max(bx * n1[0] + by * n1[1], .4);
      return [v[0] + bx * m, v[1] + by * m];
    });
  },
  circ(cx, cy, r, n = 20, rot = 0, ry = r) { const P = []; for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n - 90) * Math.PI / 180; P.push([cx + r * Math.cos(a), cy + ry * Math.sin(a)]); } return P; },
  rect(x, y, w, h, c = 0) { return c ? [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]] : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; },
  rot(P, deg, cx = 60, cy = 60) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); },
  mv(P, dx, dy, k = 1, ox = 0, oy = 0) { return P.map(([x, y]) => [ox + (x - ox) * k + dx, oy + (y - oy) * k + dy]); },
  fit(P, x0, y0, x1, y1) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys), k = Math.min((x1 - x0) / (b - a), (y1 - y0) / (e - c));
    return P.map(([x, y]) => [x0 + (x1 - x0 - (b - a) * k) / 2 + (x - a) * k, y0 + (y1 - y0 - (e - c) * k) / 2 + (y - c) * k]); },
  heart(n = 30) { const P = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; P.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return P; },
  gear(cx, cy, n, ro, ri) { const P = [], s = Math.PI / n; for (let i = 0; i < n; i++) { const a = i * 2 * s - Math.PI / 2; [[ri, -s * .64], [ro, -s * .34], [ro, s * .34], [ri, s * .64]].forEach(([R, o]) => P.push([cx + R * Math.cos(a + o), cy + R * Math.sin(a + o)])); } return P; },
  star(cx, cy, ro, ri) { return IP.starPts(cx, cy, ro, ri); },
  cen(P) { return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]; },
};
const LIGHT = [-.5, -.866];   // light from the top, a little to the left
const toneOf = (c, lum) => { const lv = [c[3], c[2], mixHex(c[2], c[1], .5), mixHex(c[1], c[0], .35), mixHex(c[1], c[0], .7), c[0]]; return lv[Math.max(0, Math.min(5, Math.floor((lum + 1) / 2 * 6)))]; };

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
  // poly part: { poly: pts | [pts...], p, z, inset, fc: face tone, band, faces: [[pts, colour]], holes: [pts], sym, gl, ag: auto glint (1) }
  const polyPart = pt => {
    const c = PAL[pt.p || 'gold'], polys = Array.isArray(pt.poly[0][0]) ? pt.poly : [pt.poly], z = pt.z ?? 9, d = pt.inset ?? 6, S = polys.map(PG.d);
    let o = '';
    if (z > 0) for (let k = z; k > 0; k -= 1.25) o += G(S, k > z * .55 ? c[4] : c[3], `translate(0,${k})`);
    const inner = [];
    polys.forEach((P, pi) => {
      const N = P.length, I = d > 0 ? PG.inset(P, d) : P, sg = Math.sign(PG.area(P)); let best = -9, bi = 0;
      inner.push(PG.d(I));
      if (d > 0) for (let i = 0; i < N; i++) {
        const a = P[i], b = P[(i + 1) % N], nn = PG.inN(a, b, sg), lum = -(nn[0] * LIGHT[0] + nn[1] * LIGHT[1]), col = toneOf(c, lum);
        if (lum > best && Math.hypot(b[0] - a[0], b[1] - a[1]) > 8) { best = lum; bi = i; }
        o += `<path d="${PG.d([a, b, I[(i + 1) % N], I[i]])}" fill="${col}" stroke="${col}" stroke-width=".7" stroke-linejoin="round"/>`;
      }
      o += `<path d="${PG.d(I)}" fill="${c[pt.fc ?? 1]}"/>`;
      if (pt.ag !== 0 && pi === 0 && d > 0) {   // auto glint on the brightest facet
        const a = P[bi], b = P[(bi + 1) % N], u = t => [a[0] + (b[0] - a[0]) * t + (I[bi][0] - a[0]) * .3, a[1] + (b[1] - a[1]) * t + (I[bi][1] - a[1]) * .3];
        o += `<path d="${IP.sliver([.14, .26, .38, .5, .62, .74, .86].map(u), Math.min(d * .5, 3.6), PG.cen(P))}" fill="#ffffff"/>`;
      }
    });
    if (pt.band !== 0 && pt.band !== undefined) o += inside(inner, '', band(pt.band, c[0]));
    for (const [F, col] of pt.faces || []) o += inside(inner, '', `<path d="${PG.d(F)}" fill="${col}"/>`);
    for (const H of pt.holes || []) {
      const N = H.length, hd = pt.hd ?? 4, I = PG.inset(H, hd), sg = Math.sign(PG.area(H));
      for (let i = 0; i < N; i++) { const a = H[i], b = H[(i + 1) % N], nn = PG.inN(a, b, sg), col = toneOf(c, nn[0] * LIGHT[0] + nn[1] * LIGHT[1]);
        o += `<path d="${PG.d([a, b, I[(i + 1) % N], I[i]])}" fill="${col}" stroke="${col}" stroke-width=".7"/>`; }
      o += `<path d="${PG.d(I)}" fill="${pt.holeC || c[3]}"/>`;
    }
    for (const sy of pt.sym || []) {
      const SS = [].concat(sy.s);
      if (sy.c) { o += G(SS, sy.c); continue; }
      if (sy.p === 'ink') { o += G(SS, INK); continue; }
      if (sy.p === 'white' || !sy.p) { o += G(SS, '#ffffff'); o += rim(SS, '', 2.6, 2.6, mixHex('#ffffff', c[1], .13)); continue; }
      const q = PAL[sy.p]; o += G(SS, q[2]); o += rim(SS, '', 2.4, 2.4, q[4]);
    }
    for (const g of pt.gl || []) o += `<path d="${g}" fill="#ffffff"/>`;
    return pt.cl ? inside(pt.cl, '', o) : o;
  };
  let body = '';
  for (const pt of def) {
    if (pt.poly) { body += polyPart(pt); continue; }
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
      if (sy.c) { o += G(SS, sy.c, tf); continue; }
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
const ROT_TIP = (() => {   // arrow head for the circular arrow, placed on the arc at -24 degrees, pointing clockwise
  const a = -24 * Math.PI / 180, P = [58 + 36 * Math.cos(a), 58 + 36 * Math.sin(a)], t = [-Math.sin(a), Math.cos(a)], nn = [t[1], -t[0]];
  const B = [P[0] - t[0] * 5, P[1] - t[1] * 5];
  return IP.rp([[B[0] + nn[0] * 19, B[1] + nn[1] * 19], [P[0] + t[0] * 20, P[1] + t[1] * 20], [B[0] - nn[0] * 19, B[1] - nn[1] * 19]], 4);
})();
// ---- low-poly helpers for the hand-built icons ----
const LN = P => 'M' + P.map(p => PG.n(p[0]) + ',' + PG.n(p[1])).join('L');
const SPK = (x, y, r) => `M${x},${y - r}Q${x},${y} ${x + r},${y}Q${x},${y} ${x},${y + r}Q${x},${y} ${x - r},${y}Q${x},${y} ${x},${y - r}Z`;   // 4-point sparkle
const HALF = (C, dir, P = 120) => {   // the half-plane on the shaded side of an axis through C pointing along dir
  let p = [-dir[1], dir[0]]; if (p[0] * LIGHT[0] + p[1] * LIGHT[1] > 0) p = [-p[0], -p[1]];
  return [[C[0] - dir[0] * P, C[1] - dir[1] * P], [C[0] + dir[0] * P, C[1] + dir[1] * P], [C[0] + dir[0] * P + p[0] * P, C[1] + dir[1] * P + p[1] * P], [C[0] - dir[0] * P + p[0] * P, C[1] - dir[1] * P + p[1] * P]];
};
const LEAFP = (cx, cy, w, h) => [[0, -1], [.56, -.6], [.9, -.1], [.82, .4], [.46, .8], [0, 1], [-.46, .8], [-.82, .4], [-.9, -.1], [-.56, -.6]].map(([x, y]) => [cx + x * w / 2, cy + y * h / 2]);
const HEART_P = PG.fit(PG.heart(32), 8, 10, 112, 104);
const SHIELD_P = [[60, 4], [106, 16], [105, 56], [94, 80], [60, 106], [26, 80], [15, 56], [14, 16]];
const starFaces = (cx, cy, ro, ri, c) => {   // the pack's bevelled star: each arm split into a lit and a shaded half
  const P = IP.starPts(cx, cy, ro, ri), out = [];
  for (let i = 0; i < 10; i++) {
    const a = P[i], b = P[(i + 1) % 10], mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, L = Math.hypot(mx, my), lit = (mx * LIGHT[0] + my * LIGHT[1]) / L;
    out.push([[[cx, cy], a, b], lit > .3 ? mixHex(c[1], c[0], .55) : lit > -.4 ? c[1] : c[2]]);
  }
  return out;
};
const SWORD = deg => {
  const R = P => PG.rot(PG.mv(P, 0, 0, 1.16, 60, 58), deg, 60, 58);
  return [
    { poly: R([[53, 80], [53, 22], [60, 8], [67, 22], [67, 80]]), p: 'steel', z: 7, inset: 3, ag: 0, faces: [[R([[60, 2], [70, 20], [70, 84], [60, 84]]), PAL.steel[2]]],
      gl: [IP.sliver(R([[57, 24], [57, 40], [57, 56], [57, 70]]), 2.2, R([[64, 50]])[0])] },
    { poly: R(PG.rect(55, 86, 10, 17, 2)), p: 'brown', z: 7, inset: 2.5, ag: 0, sym: [{ s: { l: LN(R([[55, 91], [65, 91]])) + LN(R([[55, 97], [65, 97]])), w: 2 }, c: PAL.brown[4] }] },
    { poly: R(PG.rect(40, 77, 40, 10, 3)), p: 'gold', z: 7, inset: 3 },
    { poly: R(PG.circ(60, 107, 6.5, 8, 22.5)), p: 'gold', z: 6, inset: 2.5, ag: 0 },
  ];
};
const CLOVER = () => {
  const C = [60, 52], out = [{ s: { l: 'M62,60c6,16 14,30 30,44', w: 9 }, p: 'forest', z: 5, bev: 2 }];
  for (const a of [-135, -45, 45, 135]) {
    const r = a * Math.PI / 180, dir = [Math.cos(r), Math.sin(r)], k = 1.42;
    const P = PG.heart(24).map(([x, y]) => [x * k, (y - 17) * k]).map(([x, y]) => { const t = r + Math.PI / 2, c = Math.cos(t), s = Math.sin(t); return [C[0] + dir[0] * 1 + x * c - y * s, C[1] + dir[1] * 1 + x * s + y * c]; });
    out.push({ poly: P, p: 'green', z: 8, inset: 4.5, faces: [[HALF(C, dir), PAL.green[2]]], sym: [{ s: { l: LN([[C[0] + dir[0] * 8, C[1] + dir[1] * 8], [C[0] + dir[0] * 30, C[1] + dir[1] * 30]]), w: 2.5 }, c: PAL.green[0] }] });
  }
  out.push({ poly: PG.circ(60, 52, 7, 8), p: 'green', z: 2, inset: 2.5, ag: 0 });
  return out;
};
const LEAF = () => {
  const R = [[60, 4], [78, 16], [92, 34], [98, 56], [92, 76], [76, 92], [60, 100]], L = R.map(([x, y]) => [120 - x, y]);
  const V = [[60, 4], [60, 18], [61, 36], [61, 56], [60, 76], [60, 92], [60, 100]], c = PAL.green, faces = [];
  for (let k = 0; k < 6; k++) {
    faces.push([[L[k], L[k + 1], V[k + 1], V[k]], k % 2 ? c[1] : mixHex(c[1], c[0], .55)]);
    faces.push([[R[k], R[k + 1], V[k + 1], V[k]], k % 2 ? c[2] : mixHex(c[2], c[3], .35)]);
  }
  return [
    { s: { l: 'M60,96c-2,8 -6,13 -12,18', w: 7 }, p: 'forest', z: 3, bev: 2 },
    { poly: R.concat(L.slice(1, -1).reverse()), p: 'green', z: 8, inset: 3, faces, sym: [{ s: { l: LN(V.slice(1, -1)), w: 3 }, c: mixHex(c[0], '#ffffff', .25) }] },
  ];
};
const POT = liq => {
  const q = PAL[liq], liqP = []; for (let i = 0; i <= 16; i++) { const a = (-11 + i * 202 / 16) * Math.PI / 180; liqP.push([60 + 30 * Math.cos(a), 72 + 30 * Math.sin(a)]); }
  return [
    { poly: PG.circ(60, 72, 38, 24), p: 'glass', z: 7, inset: 6 },
    { poly: liqP, p: liq, z: 0, inset: 4, ag: 0, faces: [[HALF([60, 72], [.2, 1]), q[2]]],
      sym: [{ s: PG.d(PG.circ(60, 66.5, 28.5, 16, 0, 5)), c: q[0] }, { s: [IP.c(48, 80, 3.5), IP.c(70, 88, 2.5), IP.c(58, 92, 2)], c: 'rgba(255,255,255,.75)' }] },
    { poly: PG.rect(44, 20, 32, 20, 3), p: 'glass', z: 3, inset: 4, gl: [IP.arc(60, 72, 31, 196, 250, 5), SPK(86, 62, 6)] },
    { poly: PG.rect(40, 16, 40, 9, 3), p: 'glass', z: 3, inset: 3 },
    { poly: PG.rect(48, 4, 24, 14, 3), p: 'brown', z: 4, inset: 3.5 },
  ];
};
const GEMR = (cx, cy, r) => [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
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
  admin: [
    { s: SHIELD, p: 'gold', z: 8, bev: 3, gl: [IP.edge(20, 24, 40, 14, 58, 9, 4, [60, 55])] },
    { s: SHIELD_IN, p: 'purple', z: 0, inner: 4, innerC: '#ff6724', sym: [{ s: IP.star(60, 56, 22, 10, 2.5), p: 'white' }] },
  ],
  pin: [{ s: 'M60,106C40,82 17,64 17,43a43,43 0 0 1 86,0C103,64 80,82 60,106Z', p: 'red', z: 8, bev: 3, sym: [{ s: IP.c(60, 43, 15), p: 'white' }], gl: [IP.arc(60, 43, 38, 196, 248, 5)] }],
  lightning: [{ s: IP.rp([[72, 4], [20, 64], [53, 64], [41, 106], [102, 42], [68, 42], [86, 4]], 5), p: 'gold', z: 8,
    split: 'M60,53L130,53V130H40Z', gl: [IP.edge(68, 12, 52, 30, 30, 58, 4, [60, 55])] }],
  codes: [{ s: 'M18,22h84a8,8 0 0 1 8,8v14a10,10 0 0 0 0,20v14a8,8 0 0 1 -8,8h-84a8,8 0 0 1 -8,-8v-14a10,10 0 0 0 0,-20v-14a8,8 0 0 1 8,-8Z', p: 'purple', z: 9, bev: 3,
    sym: [{ s: IP.star(60, 54, 21, 9.5, 2.5), p: 'gold' }], gl: [IP.edge(14, 40, 14, 25, 30, 25, 4, [60, 54])] }],
  trash: [
    { s: { l: 'M45,22V17a7,7 0 0 1 7,-7h16a7,7 0 0 1 7,7v5', w: 7 }, p: 'grey', z: 3 },
    { s: IP.rp([[23, 40], [97, 40], [90, 104], [30, 104]], 8), p: 'grey', z: 8, sym: [{ s: { l: 'M46,56l2,34M60,56v34M74,56l-2,34', w: 7 }, p: 'grey', k: 'sink' }] },
    { s: IP.rr(11, 22, 98, 17, 8), p: 'grey', z: 6, bev: 2.5, gl: [IP.edge(16, 30, 16, 24, 30, 24, 3, [60, 30])] },
  ],
  rotate: [
    { s: { l: 'M90.9,43.4A36,36 0 1 0 89.2,79.2', w: 15, cap: 'butt' }, p: 'green', z: 8, gl: [IP.arc(58, 58, 41, 190, 240, 4)] },
    { s: ROT_TIP, p: 'green', z: 8 },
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
  calendar: [
    { s: IP.rr(14, 22, 92, 84, 12), p: 'paper', z: 8, bev: 3 },
    { s: 'M26,22h68a12,12 0 0 1 12,12v14h-92v-14a12,12 0 0 1 12,-12Z', p: 'red', z: 0, gl: [IP.edge(18, 36, 18, 26, 30, 26, 3, [60, 35])] },
    { s: [IP.rr(33, 10, 11, 25, 5.5), IP.rr(76, 10, 11, 25, 5.5)], p: 'steel', z: 3, band: 0 },
    { s: IP.rr(14, 46, 92, 2, 0), p: 'paper', z: 0, band: 0, sym: [{ s: [{ l: 'M35,59H57L47,71H49A11,11 0 0 1 49,93H34', w: 9, cap: 'butt', join: 'miter' }, { l: 'M67,64L78,58V95', w: 9, cap: 'butt', join: 'miter' }], p: 'ink' }] },
  ],
  // ---- low-poly bevelled icons (every edge its own lit or shaded facet) ----
  settings: [{ poly: PG.gear(60, 54, 8, 52, 40), p: 'grey', z: 10, inset: 6, holes: [PG.circ(60, 54, 17, 8, 22.5)], hd: 5, holeC: PAL.grey[2] }],
  star: [{ poly: PG.star(60, 57, 57, 25), p: 'gold', z: 9, inset: 7, faces: starFaces(60, 57, 57, 25, PAL.gold), sym: [{ s: SPK(84, 30, 7), c: '#ffffff' }] }],
  heart: [{ poly: HEART_P, p: 'red', z: 10, inset: 8, faces: [[HALF([60, 60], [.5, .86]), PAL.red[2]]], sym: [{ s: SPK(36, 36, 6), c: '#ffffff' }] }],
  shield: [
    { poly: SHIELD_P, p: 'blue', z: 9, inset: 7, holes: [PG.inset(SHIELD_P, 12)], hd: 4, holeC: PAL.green[1] },
    { poly: PG.inset(SHIELD_P, 16), p: 'green', z: 0, inset: 0, ag: 0, faces: [[[[60, -10], [130, -10], [130, 130], [60, 130]], PAL.green[2]]] },
    { poly: LEAFP(60, 55, 30, 44), p: 'gold', z: 4, inset: 3, sym: [{ s: { l: 'M60,40V70', w: 2.5 }, c: PAL.gold[3] }] },
  ],
  lock: [
    { s: { l: 'M37,50V36a23,23 0 0 1 46,0V50', w: 13, cap: 'butt' }, p: 'steel', z: 7, bev: 2.5, gl: [IP.arc(60, 36, 25, 200, 250, 3)] },
    { poly: PG.rect(14, 44, 92, 62, 9), p: 'gold', z: 9, inset: 7, sym: [{ s: [IP.c(60, 68, 9.5), IP.rp([[54.5, 70], [65.5, 70], [68, 92], [52, 92]], 3)], p: 'brown' }] },
  ],
  music: [
    { poly: [PG.rect(42, 26, 10, 64, 2), PG.rect(92, 16, 10, 64, 2)], p: 'pink', z: 9, inset: 3, ag: 0 },
    { poly: [PG.rot(PG.circ(34, 88, 16, 14, 0, 12), -22, 34, 88), PG.rot(PG.circ(84, 78, 16, 14, 0, 12), -22, 84, 78)], p: 'pink', z: 9, inset: 5 },
    { poly: [[42, 22], [102, 8], [102, 28], [42, 42]], p: 'pink', z: 9, inset: 5, sym: [{ s: SPK(30, 84, 5), c: '#ffffff' }] },
  ],
  sound: [
    { s: [{ l: 'M80,40c8,9 8,23 0,32', w: 9 }, { l: 'M94,26c16,16 16,44 0,60', w: 9 }], p: 'blue', z: 6, bev: 2.5, gl: [IP.arc(80, 56, 14, 280, 330, 2.5), IP.arc(86, 56, 26, 285, 330, 3)] },
    { poly: [[8, 38], [32, 38], [62, 12], [62, 100], [32, 74], [8, 74]], p: 'navy', z: 9, inset: 6 },
    { poly: PG.rect(56, 8, 12, 96, 4), p: 'gold', z: 9, inset: 3.5 },
    { poly: PG.circ(20, 56, 6, 8, 22.5), p: 'gold', z: 2, inset: 2.5, ag: 0 },
  ],
  sword: [...SWORD(-42), ...SWORD(42)],
  skull: [
    { poly: PG.rect(34, 78, 52, 26, 6), p: 'bone', z: 9, inset: 5, ag: 0, sym: [{ s: { l: 'M48,88V102M60,88V102M72,88V102', w: 3 }, c: INK }] },
    { poly: PG.circ(60, 46, 46, 18, 0, 42), p: 'bone', z: 9, inset: 6, faces: [[HALF([60, 46], [.25, 1]), PAL.bone[2]]],
      sym: [{ s: [PG.d([[28, 48], [46, 44], [54, 56], [48, 70], [32, 70], [24, 58]]), PG.d([[92, 48], [74, 44], [66, 56], [72, 70], [88, 70], [96, 58]]), PG.d([[60, 72], [66, 82], [54, 82]])], c: INK },
        { s: [IP.c(36, 53, 3.2), IP.c(78, 53, 3.2)], c: '#ffffff' }, { s: { l: 'M84,12l-6,10l7,6l-6,9', w: 2.5 }, c: PAL.bone[3] }] },
  ],
  crown: [
    { poly: [[16, 80], [8, 28], [36, 52], [60, 16], [84, 52], [112, 28], [104, 80]], p: 'gold', z: 10, inset: 6, sym: [] },
    { poly: [PG.circ(8, 26, 7, 8, 22.5), PG.circ(60, 13, 8, 8, 22.5), PG.circ(112, 26, 7, 8, 22.5)], p: 'gold', z: 4, inset: 3 },
    { poly: PG.circ(60, 52, 8, 6), p: 'red', z: 3, inset: 3 },
    { poly: PG.rect(12, 72, 96, 30, 4), p: 'gold', z: 10, inset: 5, fc: 2 },
    { poly: GEMR(60, 87, 11), p: 'red', z: 3, inset: 4 },
    { poly: [PG.circ(32, 87, 7, 8, 22.5), PG.circ(88, 87, 7, 8, 22.5)], p: 'blue', z: 3, inset: 3, ag: 0 },
  ],
  cart: [
    { s: { l: 'M4,16H18L30,82H98', w: 8 }, p: 'grey', z: 5, bev: 2 },
    { poly: [[14, 26], [112, 26], [100, 76], [28, 76]], p: 'red', z: 9, inset: 6, holes: [PG.rect(33, 36, 17, 13, 2), PG.rect(55, 36, 17, 13, 2), PG.rect(77, 36, 17, 13, 2), PG.rect(35, 55, 15, 12, 2), PG.rect(55, 55, 17, 12, 2), PG.rect(77, 55, 15, 12, 2)], hd: 3, holeC: PAL.red[4] },
    { poly: PG.rect(10, 20, 106, 10, 3), p: 'red', z: 4, inset: 3 },
    { poly: [PG.circ(38, 98, 10, 10), PG.circ(88, 98, 10, 10)], p: 'navy', z: 4, inset: 4, ag: 0, sym: [{ s: [IP.c(38, 98, 3.5), IP.c(88, 98, 3.5)], c: PAL.grey[1] }] },
  ],
  home: [
    { poly: PG.rect(78, 16, 14, 30, 2), p: 'brown', z: 6, inset: 3 },
    { poly: PG.rect(22, 54, 76, 50, 2), p: 'cream', z: 9, inset: 5, ag: 0 },
    { poly: [PG.rect(28, 72, 14, 14, 2), PG.rect(78, 72, 14, 14, 2)], p: 'glass', z: 0, inset: 3, ag: 0, sym: [{ s: { l: 'M35,73V85M29,79H41M85,73V85M79,79H91', w: 2 }, c: PAL.cream[1] }] },
    { poly: PG.rect(48, 70, 24, 34, 2), p: 'brown', z: 0, inset: 4, ag: 0, sym: [{ s: IP.c(66, 89, 2.6), c: PAL.gold[1] }] },
    { poly: [[4, 62], [60, 10], [116, 62], [104, 70], [60, 30], [16, 70]], p: 'red', z: 9, inset: 5 },
  ],
  leaf: LEAF(),
  clover: CLOVER(),
  gift: [
    { poly: PG.rect(16, 54, 88, 50, 3), p: 'purple', z: 7, inset: 5, ag: 0, sym: [{ s: IP.rr(16, 54, 88, 6, 0), c: PAL.purple[3] }] },
    { poly: PG.rect(52, 54, 16, 50), p: 'gold', z: 7, inset: 3, ag: 0, sym: [{ s: IP.rr(52, 54, 16, 6, 0), c: PAL.gold[3] }] },
    { poly: [[12, 38], [108, 38], [98, 25], [22, 25]], p: 'purple', z: 0, inset: 0, fc: 0, ag: 0 },
    { poly: [[53, 38], [67, 38], [65, 25], [55, 25]], p: 'gold', z: 0, inset: 0, fc: 0, ag: 0 },
    { poly: PG.rect(10, 38, 100, 18, 3), p: 'purple', z: 0, inset: 4 },
    { poly: PG.rect(51, 38, 18, 18), p: 'gold', z: 0, inset: 3, ag: 0 },
    { poly: [[[58, 30], [44, 12], [30, 6], [18, 10], [16, 22], [26, 31], [44, 33]], [[62, 30], [76, 12], [90, 6], [102, 10], [104, 22], [94, 31], [76, 33]]], p: 'gold', z: 4, inset: 4.5,
      holes: [[[46, 26], [36, 15], [27, 15], [25, 22], [33, 27]], [[74, 26], [84, 15], [93, 15], [95, 22], [87, 27]]], hd: 2.5, holeC: PAL.orange[3] },
    { poly: PG.rect(49, 20, 22, 17, 4), p: 'orange', z: 3, inset: 3.5, ag: 0 },
  ],
  book: [
    { poly: PG.rect(12, 92, 92, 15, 4), p: 'forest', z: 0, inset: 3, ag: 0 },
    { poly: PG.rect(22, 84, 80, 15, 2), p: 'paper', z: 0, inset: 2, ag: 0, sym: [{ s: { l: 'M26,90H98M26,95H98', w: 1.6 }, c: PAL.paper[3] }] },
    { poly: [[84, 96], [94, 96], [94, 116], [89, 111], [84, 116]], p: 'red', z: 0, inset: 2, ag: 0 },
    { poly: PG.rect(8, 4, 18, 98, 5), p: 'forest', z: 3, inset: 4 },
    { poly: PG.rect(18, 4, 88, 86, 4), p: 'green', z: 3, inset: 6, sym: [{ s: [IP.rr(48, 64, 40, 4, 2), IP.rr(54, 72, 28, 4, 2)], c: PAL.gold[2] }] },
    { poly: [[[88, 4], [106, 4], [106, 22]], [[106, 72], [106, 90], [88, 90]]], p: 'gold', z: 0, inset: 3, ag: 0 },
    { poly: PG.rect(42, 18, 52, 38, 4), p: 'paper', z: 3, inset: 4, ag: 0 },
    { poly: LEAFP(68, 37, 18, 26), p: 'green', z: 2, inset: 2.5, ag: 0, sym: [{ s: { l: 'M68,28V46', w: 2 }, c: PAL.green[0] }] },
  ],
  potion: POT('green'), potion_blue: POT('blue'), potion_purple: POT('purple'),
};
// money and eggs are in-world items: their names resolve to the voxel renders
const ICON_VOX = { coin: 'voxel/Shilling', shilling: 'voxel/Shilling', egg: 'voxel/Egg_Moss' };

const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSVG2(def)));
}
// every icon is also an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
for (const k in ICON_DEFS) ASSETS['pk/' + k] = iconSVG(k);
for (const k in ICON_VOX) ASSETS['pk/' + k] = ASSETS[ICON_VOX[k]];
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
