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
  mint:   ['#f2ffe4', '#d4f1ba', '#b8e09a', '#8ec070', '#6a9a4e'],
  obsidian: ['#5a4660', '#352a3a', '#2a2130', '#1c1622', '#100b14'],
  lime:   ['#eaff90', '#b8f23c', '#92dc1a', '#5fae0c', '#3a7a06'],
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
  let RND = false;
  const el = (s, fill, tf) => {
    const t = tf ? ` transform="${tf}"` : '';
    if (typeof s === 'string') return `<path d="${s}" fill="${fill}"${RND ? ` stroke="${fill}" stroke-width="3" stroke-linejoin="round"` : ''}${t}/>`;
    if (s.l) return `<path d="${s.l}" fill="none" stroke="${fill}" stroke-width="${s.w}" stroke-linecap="${s.cap || 'round'}" stroke-linejoin="${s.join || 'round'}" stroke-miterlimit="8"${t}/>`;
    return `<path d="${s.d}" fill="${fill}" fill-rule="evenodd"${t}/>`;
  };
  const G = (arr, fill, tf = '') => [].concat(arr).map(s => el(s, fill, tf)).join('');
  const inside = (arr, tf, content) => `<g mask="url(#${M(G(arr, '#fff', tf))})">${content}</g>`;
  const rim = (arr, tf, dx, dy, fill) => `<g mask="url(#${M(G(arr, '#fff', tf) + G(arr, '#000', `translate(${dx},${dy}) ${tf}`))})">${G(arr, fill, tf)}</g>`;
  const band = (b, fill) => { const [a, c] = Array.isArray(b) ? b : [92, 146]; return `<path d="M${a + 40},-40L${c + 40},-40L-40,${c + 40}L-40,${a + 40}Z" fill="${fill}"/>`; };
  // poly part: { poly: pts | [pts...], p, z, inset, fc: face tone, band, faces: [[pts, colour]], holes: [pts], sym, gl, ag: auto glint (1) }
  const polyPart = pt => { RND = true; try { return polyPart0(pt); } finally { RND = false; } };
  const polyPart0 = pt => {
    const c = PAL[pt.p || 'gold'], polys = Array.isArray(pt.poly[0][0]) ? pt.poly : [pt.poly], z = pt.z ?? 9, d = pt.inset ?? 6, S = polys.map(PG.d);
    let o = '';
    if (z > 0) for (let k = z; k > 0; k -= 1.25) o += G(S, k > z * .55 ? c[4] : c[3], `translate(${PG.n(k * (pt.dx ?? .4))},${k})`);
    const inner = [];
    polys.forEach((P, pi) => {
      const N = P.length, I = d > 0 ? PG.inset(P, d) : P, sg = Math.sign(PG.area(P)); let best = -9, bi = 0;
      inner.push(PG.d(I));
      if (d > 0) for (let i = 0; i < N; i++) {
        const a = P[i], b = P[(i + 1) % N], nn = PG.inN(a, b, sg), lum = -(nn[0] * LIGHT[0] + nn[1] * LIGHT[1]), col = toneOf(c, lum);
        if (lum > best && Math.hypot(b[0] - a[0], b[1] - a[1]) > 8) { best = lum; bi = i; }
        o += `<path d="${PG.d([a, b, I[(i + 1) % N], I[i]])}" fill="${col}" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
      }
      o += `<path d="${PG.d(I)}" fill="${c[pt.fc ?? 1]}" stroke="${c[pt.fc ?? 1]}" stroke-width="3" stroke-linejoin="round"/>`;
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
        o += `<path d="${PG.d([a, b, I[(i + 1) % N], I[i]])}" fill="${col}" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`; }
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
    if (pt.cut) o = `<g mask="url(#${M('<rect x="-30" y="-30" width="180" height="190" fill="#fff"/>' + (pt.holes || []).map(H => `<path d="${PG.d(PG.inset(H, pt.hd ?? 4))}" fill="#000"/>`).join(''))})">${o}</g>`;   // see-through hole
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
    if (pt.raw) o += pt.raw;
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
  return IP.rp([[B[0] + nn[0] * 22, B[1] + nn[1] * 22], [P[0] + t[0] * 22, P[1] + t[1] * 22], [B[0] - nn[0] * 22, B[1] - nn[1] * 22]], 4);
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
  pin: [{ s: 'M60,106C40,82 17,64 17,43a43,43 0 0 1 86,0C103,64 80,82 60,106Z', p: 'red', z: 8, bev: 3, tf: 'rotate(-12 60 60)', sym: [{ s: IP.c(60, 43, 15), p: 'white' }], gl: [IP.arc(60, 43, 38, 196, 248, 5)] }],
  lightning: [{ s: IP.rp([[72, 4], [20, 64], [53, 64], [41, 106], [102, 42], [68, 42], [86, 4]], 5), p: 'gold', z: 8,
    split: 'M60,53L130,53V130H40Z', gl: [IP.edge(68, 12, 52, 30, 30, 58, 4, [60, 55])] }],
  codes: [{ s: 'M18,22h84a8,8 0 0 1 8,8v14a10,10 0 0 0 0,20v14a8,8 0 0 1 -8,8h-84a8,8 0 0 1 -8,-8v-14a10,10 0 0 0 0,-20v-14a8,8 0 0 1 8,-8Z', p: 'purple', z: 9, bev: 3,
    sym: [{ s: IP.star(60, 54, 21, 9.5, 2.5), p: 'gold' }], gl: [IP.edge(14, 40, 14, 25, 30, 25, 4, [60, 54])] }],
  trash: [
    { s: { l: 'M45,22V17a7,7 0 0 1 7,-7h16a7,7 0 0 1 7,7v5', w: 7 }, p: 'grey', z: 3 },
    { s: IP.rp([[23, 40], [97, 40], [90, 104], [30, 104]], 8), p: 'grey', z: 8, sym: [{ s: { l: 'M46,56l2,34M60,56v34M74,56l-2,34', w: 7 }, p: 'grey', k: 'sink' }] },
    { s: IP.rr(11, 22, 98, 17, 8), p: 'grey', z: 6, bev: 2.5, gl: [IP.edge(16, 30, 16, 24, 30, 24, 3, [60, 30])] },
  ],
  rotate: [   // white arrow (round 19): it sits on green buttons
    { s: { l: 'M90.9,43.4A36,36 0 1 0 89.2,79.2', w: 19, cap: 'butt' }, p: 'paper', z: 8, gl: [IP.arc(58, 58, 41, 190, 240, 4)] },
    { s: ROT_TIP, p: 'paper', z: 8 },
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
  settings: [{ poly: PG.gear(60, 54, 8, 52, 40), p: 'grey', z: 6, inset: 5, holes: [PG.circ(60, 54, 18, 8, 22.5)], hd: 5, cut: 1 }],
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

// ====================================================================================================
// SMOOTH 3D OBJECTS: the same shading rules, but drawn in a slight three-quarter view so two sides show.
//   * boxy things (gift, book, potion, calendar) are projected from real 3D boxes: top / front / right face,
//     each with its own tone, a light lip on the top-left edges, art painted onto the faces.
//   * round things (coin stacks, clover, eggs, events) are extruded diagonally (down-right) so their side shows.
// ====================================================================================================
const V3 = { a: -32 * Math.PI / 180, p: 30 * Math.PI / 180,
  P([x, y, z]) { const c = Math.cos(this.a), s = Math.sin(this.a), rx = x * c + z * s, rz = -x * s + z * c; return [rx, -y * Math.cos(this.p) + rz * Math.sin(this.p)]; } };
const n2 = v => +v.toFixed(2);
const fc = (O, U, W, w, h, fill, art = '') => {
  const o = V3.P(O), u = V3.P([O[0] + U[0], O[1] + U[1], O[2] + U[2]]), v = V3.P([O[0] + W[0], O[1] + W[1], O[2] + W[2]]);
  return `<g transform="matrix(${[u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map(n2).join(' ')})"><rect width="${w}" height="${h}" rx="1.8" fill="${fill}" stroke="${fill}" stroke-width=".5"/>${art}</g>`;
};
const scene3 = () => ({ s: '', p: [], add(r) { this.s += r.s; this.p.push(...r.p); return this; }, raw(s, pts = []) { this.s += s; this.p.push(...pts); return this; } });
const hull = pts => { const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...P].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
let CLIPN = 0;
const roundBox = (r, rad) => { const id = 'rb' + (CLIPN++); return { s: `<clipPath id="${id}"><path d="${IP.rp(hull(r.p), rad)}"/></clipPath><g clip-path="url(#${id})">${r.s}</g>`, p: r.p }; };
function box(x0, y0, z0, x1, y1, z1, c, o = {}) {
  const t = { top: c[0], front: c[1], right: c[3], ...(o.tone || {}) }, w = x1 - x0, h = y1 - y0, d = z1 - z0, A = k => (o[k] ? o[k](k === 'right' ? d : w, k === 'top' ? d : h) : ''), lite = (col, k) => mixHex(col, '#ffffff', k);
  let s = fc([x1, y1, z1], [0, 0, -1], [0, -1, 0], d, h, t.right, A('right') + `<rect width="${d}" height="1.3" fill="${lite(t.right, .16)}"/><rect x="${d - 1.3}" width="1.3" height="${h}" fill="${mixHex(t.right, '#000000', .18)}"/>`);
  s += fc([x0, y1, z1], [1, 0, 0], [0, -1, 0], w, h, t.front, A('front') + `<rect width="${w}" height="1.4" fill="${lite(t.front, .38)}"/><rect width="1.4" height="${h}" fill="${lite(t.front, .24)}"/>`);
  if (V3.p < 0) s += fc([x0, y0, z1], [1, 0, 0], [0, 0, -1], w, d, mixHex(t.top, '#000000', .12), (o.top ? o.top(w, d) : '') + `<rect y="${d - 1.3}" width="${w}" height="1.3" fill="${mixHex(t.top, '#000000', .3)}"/>`);   // seen from below: the underside shows
  else s += fc([x0, y1, z1], [1, 0, 0], [0, 0, -1], w, d, t.top, `<rect width="${w}" height="${d}" fill="${t.top}"/>` + (o.top ? o.top(w, d) : '') + `<rect width="${w}" height="1.3" fill="${lite(t.top, .55)}"/><rect width="1.3" height="${d}" fill="${lite(t.top, .4)}"/>`);
  const pts = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push(V3.P([x, y, z]));
  return roundBox({ s, p: pts }, o.r ?? 3.4);
}
const fit3 = (sc, round = false) => {
  const xs = sc.p.map(p => p[0]), ys = sc.p.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(108 / (x1 - x0), 108 / (y1 - y0));
  const body = `<g transform="translate(${n2(60 - (x0 + x1) / 2 * k)} ${n2(60 - (y0 + y1) / 2 * k)}) scale(${n2(k)})">${sc.s}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${!round ? body : `<defs><filter id="rd" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.15"/><feComponentTransfer><feFuncA type="linear" slope="16" intercept="-7.5"/></feComponentTransfer></filter></defs><g filter="url(#rd)">${body}</g>`}</svg>`;
};
const SPARK = (x, y, r, col = '#ffffff') => `<path d="${SPK(x, y, r)}" fill="${col}"/>`;
const GIFT3 = () => {
  const g = scene3(), P = PAL.purple, R = PAL.gold, rib = (w, h, col) => `<rect x="${w / 2 - 6}" width="12" height="${h}" fill="${col}"/><rect x="${w / 2 - 6}" width="2.2" height="${h}" fill="${mixHex(col, '#ffffff', .35)}"/>`,
    sheen = (w, h) => `<path d="M0,0H${w * .55}L0,${h * .7}Z" fill="#ffffff" opacity=".14"/>`;
  g.add(box(-24, 0, -24, 24, 26, 24, P, { r: 4, tone: { front: '#7753ff', top: '#a190ff', right: '#3a22bd' }, front: (w, h) => sheen(w, h) + rib(w, h, R[1]), right: (d, h) => rib(d, h, R[3]) }));
  g.add(box(-27, 26, -27, 27, 38, 27, P, { r: 4, tone: { front: '#8661ff', top: '#b3a5ff', right: '#4328cc' }, front: (w, h) => sheen(w, h) + rib(w, h, R[1]), right: (d, h) => rib(d, h, R[3]),
    top: (w, d) => `<rect x="${w / 2 - 6}" width="12" height="${d}" fill="${R[0]}"/><rect y="${d / 2 - 6}" width="${w}" height="12" fill="${R[0]}"/>` }));
  const T = V3.P([0, 38, 0]), tail = dir => `<path d="M${n2(T[0] + dir * 2)},${n2(T[1] - 4)}l${dir * 13},13l${-dir * 4},4l${-dir * 12},-11Z" fill="${R[2]}"/>`,
    loop = dir => `<g transform="translate(${n2(T[0] + dir * 15)} ${n2(T[1] - 9)}) rotate(${-dir * 26})"><ellipse cy="3.4" rx="15" ry="10" fill="${R[3]}"/><ellipse rx="15" ry="10" fill="${R[1]}"/><ellipse rx="9" ry="5.4" fill="${R[4]}"/><ellipse cy="-.6" rx="7.4" ry="3.6" fill="${R[3]}"/><ellipse cx="-6.5" cy="-7" rx="5.4" ry="1.5" fill="#fff"/></g>`;
  g.raw(tail(-1) + tail(1) + loop(-1) + loop(1) + `<rect x="${n2(T[0] - 6.5)}" y="${n2(T[1] - 14)}" width="13" height="12.5" rx="4" fill="${PAL.orange[1]}"/><rect x="${n2(T[0] - 6.5)}" y="${n2(T[1] - 14)}" width="13" height="3.6" rx="1.8" fill="${PAL.orange[0]}"/>` + SPARK(T[0] + 33, T[1] - 14, 5) + `<path d="${IP.sliver([V3.P([-27, 38, 27]), V3.P([-20, 38, 27]), V3.P([-12, 38, 27]), V3.P([-6, 38, 27])], 2.4, V3.P([0, 26, 0]))}" fill="#fff"/><path d="${IP.sliver([V3.P([-24, 24, 24]), V3.P([-24, 17, 24]), V3.P([-24, 10, 24]), V3.P([-24, 5, 24])], 2.2, V3.P([0, 14, 0]))}" fill="#fff"/>`, [[T[0] - 36, T[1] - 28], [T[0] + 40, T[1] + 20]]);
  return fit3(g);
};
const BOOK3 = (opt = {}) => {
  const g = scene3(), MK = [[1, 6, 0], [9, 6, 0], [9, -21, 0], [5, -16, 0], [1, -21, 0]].map(q => V3.P(q)), C = PAL.green, F = PAL.forest, Pa = PAL.paper;
  if (opt.mark) g.raw(`<path d="${PG.d(MK)}" fill="${PAL.red[1]}"/><path d="${PG.d([MK[0], MK[1], [MK[1][0], MK[1][1] + 3], [MK[0][0], MK[0][1] + 3]])}" fill="${PAL.red[3]}"/>`, [MK[2], MK[4]]);   // bookmark: hangs from under the middle of the pages, drawn before the book so the cover hides its top
  g.add(box(-24, 0, -9, 24, 58, 9, C, { r: 5,
    front: (w, h) => `<rect width="6" height="${h}" fill="${F[2]}"/><rect x="6" width="1.4" height="${h}" fill="${F[0]}"/><rect x="9" y="9" width="${w - 18}" height="23" rx="3" fill="${Pa[1]}"/><rect x="9" y="9" width="${w - 18}" height="2.4" rx="1.2" fill="${Pa[0]}"/>` +
      `<path d="M${w / 2 + 2},12C${w / 2 + 12},15 ${w / 2 + 13},25 ${w / 2 + 3},29C${w / 2 - 6},25 ${w / 2 - 6},16 ${w / 2 + 2},12Z" fill="${C[1]}"/><rect x="${w / 2 + 1.5}" y="16" width="1.4" height="11" fill="${C[0]}"/>` +
      `<rect x="14" y="40" width="${w - 24}" height="3.2" rx="1.6" fill="${PAL.gold[1]}"/><rect x="19" y="46" width="${w - 34}" height="3.2" rx="1.6" fill="${PAL.gold[2]}"/>` +
      `<path d="M${w - 12},0H${w}V12Z" fill="${PAL.gold[1]}"/><path d="M${w},${h - 12}V${h}H${w - 12}Z" fill="${PAL.gold[2]}"/>`,
    right: (d, h) => `<rect x="2.4" y="1.8" width="${d - 4.8}" height="${h - 3.6}" fill="${Pa[1]}"/>` + Array.from({ length: Math.floor((d - 4.8) / 1.7) }, (_, i) => `<rect x="${n2(4.4 + i * 1.7)}" y="1.8" width=".6" height="${h - 3.6}" fill="${Pa[3]}"/>`).join('') ,
    top: (w, d) => `<rect x="6" y="2.4" width="${w - 7.5}" height="${d - 4.8}" fill="${Pa[0]}"/>` + Array.from({ length: Math.floor((d - 4.8) / 1.7) }, (_, i) => `<rect x="6" y="${n2(3.6 + i * 1.7)}" width="${w - 7.5}" height=".6" fill="${Pa[3]}"/>`).join('') }));
  return fit3(g);
};
const POT3 = liq => {
  const g = scene3(), G = PAL.glass, L = PAL[liq], yb = 0, yt = 46, sb = 27, st = 8, hf = y => sb + (st - sb) * (y - yb) / (yt - yb), poly = (P, col) => `<path d="${PG.d(P.map(q => V3.P(q)))}" fill="${col}" stroke="${col}" stroke-width=".5" stroke-linejoin="round"/>`;
  const fr = (y0, y1, s0, s1, cf, cr, cx = 0) => poly([[-s0, y0, s0], [s0, y0, s0], [s1, y1, s1], [-s1, y1, s1]], cf) + poly([[s0, y0, s0], [s0, y0, -s0], [s1, y1, -s1], [s1, y1, s1]], cr);
  g.raw(fr(yb, yt, sb, st, mixHex(G[0], G[1], .5), G[2]), [[-sb, yb, sb], [sb, yb, sb], [sb, yb, -sb]].map(q => V3.P(q)));
  const ly = 24, i0 = 3, h0 = hf(i0) - 3, h1 = hf(ly) - 3;
  g.raw(poly([[-h0, i0, h0], [h0, i0, h0], [h1, ly, h1], [-h1, ly, h1]], L[1]) + poly([[h0, i0, h0], [h0, i0, -h0], [h1, ly, -h1], [h1, ly, h1]], L[3]) + poly([[-h1, ly, h1], [h1, ly, h1], [h1, ly, -h1], [-h1, ly, -h1]], L[0]));
  const a = V3.P([-hf(8) + 4, 8, hf(8) - 2]), b = V3.P([-hf(38) + 1.5, 38, hf(38) - 1]);
  g.raw(`<path d="${IP.sliver([0, .25, .5, .75, 1].map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), 3.4, [V3.P([0, 20, 0])[0], V3.P([0, 20, 0])[1]])}" fill="#fff" opacity=".9"/>` + SPARK(V3.P([8, 15, hf(15)])[0], V3.P([8, 15, hf(15)])[1], 3.6) + `<circle cx="${n2(V3.P([-6, 10, hf(10)])[0])}" cy="${n2(V3.P([-6, 10, hf(10)])[1])}" r="2" fill="#ffffff" opacity=".75"/><circle cx="${n2(V3.P([6, 17, hf(17)])[0])}" cy="${n2(V3.P([6, 17, hf(17)])[1])}" r="1.5" fill="#ffffff" opacity=".7"/>`);
  g.add(box(-8, yt, -8, 8, 58, 8, G, { tone: { front: mixHex(G[0], G[1], .5), top: G[0], right: G[2] } }));
  g.add(box(-10, 58, -10, 10, 62, 10, G, { tone: { front: G[0], top: '#ffffff', right: G[2] } }));
  g.add(box(-6.6, 62, -6.6, 6.6, 73, 6.6, PAL.brown));
  return fit3(g, false);
};
const CAL3 = (opt = {}) => {
  const g = scene3(), R = PAL.red, Pa = PAL.paper, ring = x => box(x - 3.4, 52, opt.fix ? 0 : -3.4, x + 3.4, 68, opt.fix ? 6.8 : 3.4, PAL.steel, { r: 2, front: (w, h) => `<rect x="1.6" y="4" width="${w - 3.2}" height="${h - 9}" rx="1.6" fill="${PAL.steel[4]}"/>` });
  if (!opt.fix) g.add(ring(-17)).add(ring(17));
  g.add(box(-30, 0, -6, 30, 58, 6, Pa, { r: 6.5, tone: { front: Pa[0], right: Pa[2] },
    front: (w, h) => `<rect width="${w}" height="18" fill="${R[1]}"/><rect width="${w}" height="2.4" fill="${R[0]}"/><rect y="18" width="${w}" height="1.6" fill="${R[3]}"/><text x="${w / 2}" y="${h - 8}" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="32" fill="${INK}">31</text><rect y="${h - 3}" width="${w}" height="3" fill="${Pa[2]}"/><path d="M0,0H${w * .5}L0,${h * .5}Z" fill="#ffffff" opacity=".18"/>`,
    right: (d, h) => `<rect width="${d}" height="18" fill="${R[3]}"/><rect y="24" width="${d}" height=".8" fill="${Pa[3]}"/><rect y="30" width="${d}" height=".8" fill="${Pa[3]}"/><rect y="36" width="${d}" height=".8" fill="${Pa[3]}"/>`,
    top: (w, d) => `<rect width="${w}" height="${d}" fill="${R[0]}"/>` }));
  if (opt.fix) g.add(ring(-17)).add(ring(17));
  return fit3(g);
};
// round things: diagonal extrusion is built into the poly renderer (dx), these helpers make their outlines
const UNION = (cs, n = 26) => { const pts = []; cs.forEach(([cx, cy, r], i) => { for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (cs.every(([ox, oy, or], j) => j === i || Math.hypot(x - ox, y - oy) >= or - .01)) pts.push([x, y]); } });
  const [mx, my] = PG.cen(pts); return pts.sort((p, q) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(q[1] - my, q[0] - mx)); };
const CRESCENT = (cx, cy, R, kx, ky, r, n = 48) => {
  const run = (c0, c1, rr, keep) => { const all = []; for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, x = c0 + rr * Math.cos(a), y = c1 + rr * Math.sin(a); all.push([x, y, keep(x, y)]); }
    let st = all.findIndex((p, i) => p[2] && !all[(i - 1 + n) % n][2]); if (st < 0) st = 0; return Array.from({ length: n }, (_, i) => all[(st + i) % n]).filter(p => p[2]).map(p => [p[0], p[1]]); };
  const out = run(cx, cy, R, (x, y) => Math.hypot(x - kx, y - ky) >= r), cut = run(kx, ky, r, (x, y) => Math.hypot(x - cx, y - cy) <= R), e = out[out.length - 1];
  if (Math.hypot(cut[0][0] - e[0], cut[0][1] - e[1]) > Math.hypot(cut[cut.length - 1][0] - e[0], cut[cut.length - 1][1] - e[1])) cut.reverse();
  return out.concat(cut); };
const CLOVER_LEAVES = pals => {
  const C = [60, 52], out = [{ s: { l: 'M62,60c6,16 14,30 30,44', w: 9 }, p: 'forest', z: 5, bev: 2 }];
  [-135, -45, 45, 135].forEach((a, i) => {
    const r = a * Math.PI / 180, dir = [Math.cos(r), Math.sin(r)], k = 1.42, pal = pals[i % pals.length];
    const P = PG.heart(24).map(([x, y]) => [x * k, (y - 17) * k]).map(([x, y]) => { const t = r + Math.PI / 2, c = Math.cos(t), s = Math.sin(t); return [C[0] + dir[0] + x * c - y * s, C[1] + dir[1] + x * s + y * c]; });
    out.push({ poly: P, p: pal, z: 9, inset: 4.5, faces: [[HALF(C, dir), PAL[pal][2]]], sym: [{ s: { l: LN([[C[0] + dir[0] * 8, C[1] + dir[1] * 8], [C[0] + dir[0] * 30, C[1] + dir[1] * 30]]), w: 2.5 }, c: PAL[pal][0] }] });
  });
  out.push({ poly: PG.circ(60, 52, 7, 8), p: pals[0], z: 2, inset: 2.5, ag: 0 });
  return out;
};
const EGG_P = PG.circ(0, 0, 1, 3) && (() => { const P = []; for (let i = 0; i < 30; i++) { const t = i / 30 * 2 * Math.PI; P.push([60 + 37 * Math.sin(t) * (.86 - .14 * Math.cos(t)), 58 - 49 * Math.cos(t)]); } return P; })();
const EGGSPEC = {   // body palette, patches [shape, colour]
  moss: ['grey', [[IP.c(46, 36, 13), '#3fae46'], [IP.c(70, 30, 8), '#2b8f35'], [IP.c(40, 54, 6), '#3fae46']]],
  pebble: ['steel', [[IP.c(44, 62, 7), '#56809a'], [IP.c(74, 74, 6), '#56809a'], [IP.c(66, 44, 4), '#93b7cf']]],
  fern: ['mint', [[IP.c(46, 52, 11), '#8ec070'], [IP.c(74, 70, 8), '#8ec070'], [IP.c(64, 36, 5), '#b4dd96']]],
  amber: ['orange', [[IP.c(46, 56, 11), '#ffc41d'], [IP.c(74, 40, 7), '#ffa31d'], [IP.c(70, 74, 6), '#ffc41d']]],
  dusk: ['purple', [[IP.c(48, 44, 9), '#2418a8'], [IP.c(72, 68, 8), '#3c24c0'], [IP.c(50, 78, 5), '#8a7dff']]],
  canopy: ['green', [[IP.c(46, 40, 11), '#00893b'], [IP.c(74, 62, 9), '#2fa835'], [IP.c(54, 78, 5), '#4fcc55']]],
  primordial: ['obsidian', [[{ l: 'M44,34L54,46L48,58L60,70L56,84', w: 3.2 }, '#ff7a22'], [{ l: 'M76,42L68,56L78,68', w: 3 }, '#ffa31d'], [IP.c(60, 58, 4), '#ffc41d']]],
};
const EGG = k => [{ poly: EGG_P, p: EGGSPEC[k][0], z: 10, inset: 6, ag: 0, band: 0, sym: EGGSPEC[k][1].map(([s, c]) => ({ s, c })), gl: [IP.arc(60, 58, 36, 196, 242, 5)] }];
const SUN = () => { const r = []; for (let i = 0; i < 8; i++) { const a = i * 45; r.push(PG.rot([[60 - 9, 58 - 33], [60 + 9, 58 - 33], [60, 58 - 56]], a, 60, 58)); }
  return [{ poly: r, p: 'orange', z: 7, inset: 2.5, ag: 0 }, { poly: PG.circ(60, 58, 32, 16), p: 'gold', z: 11, inset: 7, ag: 0, gl: [IP.arc(60, 58, 28, 196, 246, 5)] }]; };
const CLOUD = (cs, p, extra = []) => ({ poly: UNION(cs), p, z: 9, inset: 5, ag: 0, band: 0, gl: [IP.arc(cs[0][0], cs[0][1], cs[0][2] - 4, 200, 250, 4.5)], ...extra });
const ICON3 = {
  gift: GIFT3, book: () => withView(-36, 40, () => BOOK3({ mark: 1 })), calendar: () => CAL3({ fix: 1 }), potion: () => POT3('green'), potion_blue: () => POT3('blue'), potion_purple: () => POT3('purple'),
};
const COIN_FACE = [{ poly: PG.circ(60, 56, 50, 12, 15), p: 'gold', z: 12, inset: 6, ag: 0, holes: [PG.circ(60, 56, 35, 12, 15)], hd: 4, holeC: PAL.gold[1],
  sym: [{ s: PG.d(PG.rot(LEAFP(60, 56, 24, 42), 38, 60, 56)), c: PAL.orange[3] }, { s: { l: LN(PG.rot([[60, 42], [60, 72]], 38, 60, 56)), w: 2.4 }, c: PAL.gold[0] }], gl: [IP.arc(60, 56, 46, 196, 246, 6)] }];
const cyl = (cx, yb, rx, ry, h, c) => `<path d="M${cx - rx},${yb - h}V${yb}A${rx},${ry} 0 0 0 ${cx + rx},${yb}V${yb - h}Z" fill="${c[2]}"/><path d="M${cx + rx * .15},${yb - h}V${yb + ry}A${rx},${ry} 0 0 0 ${cx + rx},${yb}V${yb - h}Z" fill="${c[3]}"/><ellipse cx="${cx}" cy="${yb - h}" rx="${rx}" ry="${ry}" fill="${c[0]}"/><ellipse cx="${cx}" cy="${yb - h}" rx="${rx * .72}" ry="${ry * .72}" fill="${c[1]}"/><path d="M${cx - rx * .8},${yb - h - ry * .35}Q${cx - rx * .3},${yb - h - ry * .8} ${cx + rx * .1},${yb - h - ry * .85}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const COINS3 = tier => {
  const L = [[[44, 84, 4], [78, 76, 2]], [[44, 84, 5], [76, 76, 3]], [[60, 82, 6], [30, 84, 3], [88, 86, 3]], [[60, 74, 6], [32, 80, 4], [88, 82, 4], [60, 100, 3]]][tier], g = scene3(), c = PAL.gold, h = 7, rx = 19, ry = 7;
  L.sort((a, b) => a[1] - b[1]).forEach(([cx, yb, n]) => { let s = ''; for (let i = 0; i < n; i++) s += cyl(cx, yb - i * h, rx, ry, h, c); g.raw(s, [[cx - rx, yb + ry], [cx + rx, yb + ry], [cx - rx, yb - n * h - ry], [cx + rx, yb - n * h - ry]]); });
  return fit3(g);
};
const EVENTS3 = {
  day: SUN(),
  night: [{ poly: CRESCENT(50, 54, 36, 66, 44, 29, 72), p: 'gold', z: 10, inset: 3, ag: 0, gl: [IP.arc(50, 54, 32, 190, 240, 4.5)], sym: [{ s: SPK(98, 26, 8), c: '#ffd94a' }, { s: SPK(20, 22, 5), c: '#ffd94a' }] }, CLOUD([[70, 90, 12], [86, 92, 10], [56, 94, 9]], 'blue')],
  snow: [CLOUD([[40, 48, 20], [64, 40, 24], [86, 50, 18], [60, 60, 22]], 'white', { sym: [{ s: SPK(36, 92, 7), c: '#8fe0ff' }, { s: SPK(62, 106, 6), c: '#8fe0ff' }, { s: SPK(86, 90, 7), c: '#8fe0ff' }] })],
  blossom: [{ poly: UNION([0, 1, 2, 3, 4].map(i => [60 + 24 * Math.cos(i * 1.2566 - 1.5708), 58 + 24 * Math.sin(i * 1.2566 - 1.5708), 20])), p: 'pink', z: 9, inset: 6, ag: 0, band: 0, gl: [IP.arc(48, 40, 17, 200, 250, 4)] }, { poly: PG.circ(60, 58, 12, 10), p: 'gold', z: 5, inset: 3, ag: 0 }],
  toxic: [CLOUD([[40, 40, 19], [64, 34, 23], [86, 44, 17], [60, 52, 20]], 'green'), { poly: [PG.rect(32, 78, 9, 18, 3), PG.rect(56, 88, 9, 18, 3), PG.rect(80, 78, 9, 18, 3)], p: 'lime', z: 5, inset: 2.5, ag: 0 }],
};
const RAINBOW = () => {
  const svg = iconSVG2(CLOVER_LEAVES(['green'])), C = [60, 52], sil = [];
  [-135, -45, 45, 135].forEach(a => { const r = a * Math.PI / 180, dir = [Math.cos(r), Math.sin(r)], k = 1.42;
    const P = PG.heart(24).map(([x, y]) => [x * k, (y - 17) * k]).map(([x, y]) => { const t = r + Math.PI / 2, c = Math.cos(t), s = Math.sin(t); return [C[0] + dir[0] + x * c - y * s, C[1] + dir[1] + x * s + y * c]; });
    for (let q = 0; q <= 9; q += 1.25) sil.push(`<path d="${PG.d(P)}" transform="translate(${n2(q * .4)},${q})" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`); });
  const ov = `<defs><linearGradient id="rbw" gradientUnits="userSpaceOnUse" x1="14" y1="10" x2="106" y2="100"><stop offset="0" stop-color="#ff2d4a"/><stop offset=".2" stop-color="#ff9a1a"/><stop offset=".4" stop-color="#ffe51f"/><stop offset=".6" stop-color="#2fd24a"/><stop offset=".8" stop-color="#2f8bff"/><stop offset="1" stop-color="#9a4cf0"/></linearGradient><mask id="rbm" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">${sil.join('')}</mask></defs><g mask="url(#rbm)"><rect width="120" height="120" fill="url(#rbw)" style="mix-blend-mode:hue"/></g>`;
  const inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
  return svg.replace('</svg>', ov + `<g style="mix-blend-mode:soft-light">${inner.replace(/<defs>.*?<\/defs>/s, '')}</g></svg>`);
};
Object.assign(ICON_DEFS, ICON3, {
  coin: COIN_FACE, shilling: COIN_FACE, clover: [...CLOVER_LEAVES(['green']), { poly: [[0, 0]], p: 'green', z: 0, inset: 0, ag: 0, sym: [{ s: SPK(100, 22, 7), c: '#ffffff' }] }], clover2: [...CLOVER_LEAVES(['gold']), { poly: [[0, 0]], p: 'gold', z: 0, inset: 0, ag: 0, sym: [{ s: SPK(100, 22, 7), c: '#ffffff' }, { s: SPK(20, 96, 5), c: '#ffe97a' }] }], clover3: RAINBOW,
  coins1: () => COINS3(0), coins2: () => COINS3(1), coins3: () => COINS3(2), coins4: () => COINS3(3),
  ev_day: EVENTS3.day, ev_night: EVENTS3.night, ev_snow: EVENTS3.snow, ev_blossom: EVENTS3.blossom, ev_toxic: EVENTS3.toxic,
});
const PLAIN = (p, sy) => ({ poly: [[0, 0]], p, z: 0, inset: 0, ag: 0, sym: sy });
delete ICON_DEFS.ban;
Object.assign(ICON_DEFS, {
  heart: [{ s: HEART, p: 'red', z: 9, bev: 3.5, gl: [IP.arc(38, 40, 19, 188, 250, 6)] }],
  skull: [{ s: 'M14,50a46,46 0 0 1 92,0c0,18 -8,28 -18,32v14a8,8 0 0 1 -8,8h-40a8,8 0 0 1 -8,-8v-14c-10,-4 -18,-14 -18,-32Z', p: 'bone', z: 8, bev: 3,
    sym: [{ s: [IP.c(40, 54, 12.5), IP.c(80, 54, 12.5), IP.rp([[60, 68], [67, 81], [53, 81]], 2)], c: INK }, { s: { l: 'M50,92v11M60,92v11M70,92v11', w: 2.6 }, c: PAL.bone[3] }, { s: [IP.c(36, 50, 3.4), IP.c(76, 50, 3.4)], c: '#ffffff' }], gl: [IP.arc(60, 50, 41, 196, 246, 5)] }],
  home: [
    { s: IP.rr(79, 18, 13, 30, 3), p: 'brown', z: 6, bev: 2 },
    { s: IP.rp([[22, 62], [60, 26], [98, 62], [98, 104], [22, 104]], 5), p: 'cream', z: 8, bev: 2.5, sym: [{ s: IP.rr(26, 64, 24, 24, 4), p: 'glass' }, { s: IP.rr(68, 62, 26, 42, 4), p: 'brown', k: 'sink' }, { s: IP.c(88, 84, 2.6), c: PAL.gold[1] }] },
    { s: { l: 'M10,64L60,20L110,64', w: 17 }, p: 'red', z: 8, gl: [IP.edge(16, 58, 34, 38, 54, 22, 4, [60, 50])] },
  ],
  clock: [
    { s: IP.c(60, 54, 50), p: 'red', z: 11, bev: 3.5, gl: [IP.arc(60, 54, 46, 192, 246, 5)] },
    { s: IP.c(60, 54, 36), p: 'paper', z: 0, band: 0, inner: 4.5, innerC: PAL.red[3],
      sym: [{ s: [IP.c(60, 28, 3.2), IP.c(60, 80, 3.2), IP.c(34, 54, 3.2), IP.c(86, 54, 3.2)], c: PAL.red[1] }, { s: { l: 'M60,54V34M60,54L75,63', w: 6 }, c: INK }, { s: IP.c(60, 54, 5.5), c: PAL.red[1] }] },
  ],
  music: [
    { s: IP.rr(64, 10, 13, 70, 5), p: 'pink', z: 9, bev: 2.5, gl: [IP.edge(67, 18, 67, 40, 67, 62, 2.6, [75, 50])] },
    { s: 'M66,8C88,10 108,22 104,54C101,40 88,36 66,40Z', p: 'pink', z: 9, bev: 3, gl: [IP.edge(72, 14, 84, 17, 94, 25, 3, [84, 34])] },
    { s: 'M19,86a27,21 0 1 0 54,0a27,21 0 1 0 -54,0Z', p: 'pink', z: 11, bev: 4, tf: 'rotate(-20 46 86)', sym: [{ s: 'M25,79a13,8 0 1 0 26,0a13,8 0 1 0 -26,0Z', c: '#ff9fc9' }], gl: [IP.arc(46, 86, 23, 190, 240, 5)] },
  ],
  cart: [
    { s: IP.rr(16, 46, 88, 60, 5), p: 'cream', z: 8, bev: 2.5, sym: [{ s: IP.rr(24, 62, 36, 26, 4), p: 'glass' }, { s: IP.rr(70, 62, 26, 44, 4), p: 'brown', k: 'sink' }, { s: IP.c(90, 86, 2.6), c: PAL.gold[1] }] },
    { s: 'M18,12H102L114,44' + 'a9,9 0 0 1 -18,0'.repeat(6) + 'Z', p: 'red', z: 8, bev: 3, gl: [IP.edge(24, 16, 40, 13, 58, 13, 3.4, [60, 30])] },
    { s: 'M18,12H102L114,44' + 'a9,9 0 0 1 -18,0'.repeat(6) + 'Z', p: 'paper', z: 0, band: 0, cl: [1, 3, 5].map(i => `M${18 + 14 * i},12H${32 + 14 * i}L${6 + 18 * (i + 1)},62H${6 + 18 * i}Z`).join('') },
  ],
  codes: [
    { s: IP.rr(6, 24, 108, 72, 16), p: 'steel', z: 9, bev: 3.5, gl: [IP.edge(14, 40, 12, 28, 26, 26, 4, [60, 60])] },
    { s: IP.rr(15, 33, 90, 54, 9), p: 'paper', z: 0, band: 0, inner: 3.5, innerC: PAL.steel[2],
      raw: `<text x="60" y="70" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="29" fill="${INK}">COD_</text>` },
  ],
});
// every voxel render the UI used is swapped for its smooth counterpart (the Keeper's Shop decor stays voxel)
const SMOOTH = { 'voxel/UI_Gift': 'gift', 'voxel/UI_Calendar': 'calendar', 'voxel/UI_PotionGreen': 'potion', 'voxel/UI_PotionBlue': 'potion_blue', 'voxel/UI_PotionPurple': 'potion_purple',
  'voxel/FieldGuide': 'book', 'voxel/FieldGuide_Tilted': 'book', 'voxel/Shilling': 'coin', 'voxel/Clover_Tier1': 'clover', 'voxel/Clover_Tier2': 'clover2', 'voxel/Clover_Tier3': 'clover3',
  'voxel/Shillings_Tier1': 'coins1', 'voxel/Shillings_Tier2': 'coins2', 'voxel/Shillings_Tier3': 'coins3', 'voxel/Shillings_Tier4': 'coins4',
  'voxel/PvP_Swords': 'sword', 'voxel/Safe_Shield': 'shield', 'voxel/VIP_Crown': 'crown', 'voxel/Gear': 'settings' };

const withView = (a, p, fn) => { const o = [V3.a, V3.p]; V3.a = a * Math.PI / 180; V3.p = p * Math.PI / 180; try { return fn(); } finally { [V3.a, V3.p] = o; } };
// flat 2D Robux mark with a clean outline (Store): white ring, dark gap, white centre with a square hole
ICON_DEFS.robux_flat = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 131"><path d="${IP.hex(60, 65.5, 60, 9)}" fill="#ffffff" stroke="#1b1f2a" stroke-width="6" stroke-linejoin="round"/><path d="${IP.hex(60, 65.5, 45, 7)}" fill="#1b1f2a"/><path d="${IP.hex(60, 65.5, 38, 6)}" fill="#ffffff"/><rect x="48" y="53.5" width="24" height="24" fill="#1b1f2a"/></svg>`;
// Field Guide tile: the book pitched up at a slight 3D angle (front large, top and right side showing)
ICON_DEFS.book_guide = () => withView(-32, 32, () => BOOK3({}));   // the user's tester values: X 32 (pitch), Y -32 (spin); no Z tilt (reverted in round 21)   // matches the Blender cube: front face upright, top and right side showing
const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(typeof def === 'function' ? def() : iconSVG2(def)));
}
// Daily calendar (round 19): the user's bent Figma calendar (assets/misc/cal*.png) with the day number as LIVE text on its face.
// CAL(px, { flip, day, num:false }) -> flip = the mirrored version; day defaults to today's date.
ASSETS['pk/calendar'] = ASSETS['misc/cal31'];
// the calendar number font (Inter Black, the same face as the baked misc/cal31 images)
(() => { const f = document.createElement('style'); f.textContent = `@font-face{font-family:"CalNum";src:url(${ASSETS['misc/calnum']}) format("opentype");font-weight:900;font-display:block}`; document.head.appendChild(f); })();
const CAL = (px, o = {}) => `<span class="cal${o.flip ? ' flip' : ''}${o.cls ? ' ' + o.cls : ''}" style="width:${px}px;height:${Math.round(px * 501 / 512)}px;font-size:${px}px"><img src="${A(o.flip ? 'misc/cal_flip' : 'misc/cal')}" draggable="false" alt="">` +
  (o.num === false ? '' : `<b class="cal-n">${o.day ?? calDay()}</b>`) + `<i class="cal-holly"></i></span>`;
const calDay = () => (G.xmas && typeof Advent !== 'undefined') ? Advent.today() : new Date().getDate();   // the calendar shows today's date (Dec 2 -> 2)
const Cal = { sync() { document.querySelectorAll('.cal-n').forEach(n => { if (!n.closest('[data-fixday]')) n.textContent = calDay(); }); } };
// every icon is also an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
// the true flat PNGs imported from the icon pack (tools/import_flat_pack.py) win; anything without one falls back to our drawn version
for (const k in ICON_DEFS) if (!ASSETS['pk/' + k]) ASSETS['pk/' + k] = iconSVG(k);
for (const k in SMOOTH) ASSETS[k] = ASSETS['pk/' + SMOOTH[k]];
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
const rbxIcon = (px, _col) => PK('robux_flat', px, 'vertical-align:middle;flex:none');
