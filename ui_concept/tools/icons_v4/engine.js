// 2.5D flat-vector engine. Rules measured from the reference pack ("1st" variant), 256px canvas:
//  front face sheared up to the right with slight perspective, walls pushed back UP-LEFT (left wall darkest, top wall lighter),
//  hard diagonal light band(s) on the front, 3-armed concave white glint on a front corner, flat colours only.
export const NAVY = '#040435';
const p = (l, m, t, s, d) => ({ l, m, t, s, d });
export const C = {
  green: p('#47c64e', '#39b742', '#009345', '#007231', '#229124'), lime: p('#7fe04a', '#61d835', '#45cc1f', '#229124', '#45cc1f'),
  red: p('#f7375c', '#d31e49', '#aa1345', '#700a39', '#aa1345'), gold: p('#ffc41d', '#ffb41f', '#ff941f', '#ff7b22', '#ff941f'),
  orange: p('#ffa81d', '#ff941f', '#ff7b22', '#e85a12', '#ff7b22'), blue: p('#4dc9ff', '#33a8ff', '#3377ff', '#334cff', '#3386ff'),
  purple: p('#8073ff', '#7252f7', '#5c33db', '#2a16a3', '#5c33db'), pink: p('#ff5c9c', '#ff3584', '#e01e6d', '#bf0d5e', '#e01e6d'),
  steel: p('#b9deef', '#a1cde5', '#759eba', '#638ea5', '#86b4ce'), teal: p('#7fc6e2', '#6bb5d6', '#307d91', '#266e7f', '#4aa6c6'),
  white: p('#ffffff', '#e1e8ef', '#c7d6e2', '#aebfd0', '#c7d6e2'), ice: p('#f3fdff', '#dcf7ff', '#afe3ef', '#8fd6e2', '#b9ebf5'),
  brown: p('#cb6236', '#bf552c', '#aa4826', '#8a3318', '#a0401f'), tan: p('#ffbb8d', '#ffb07b', '#ffa466', '#ff954d', '#ffa466'),
  cream: p('#fff4dc', '#ffe6b8', '#ffcf7e', '#ffbb55', '#ffd692'), navy: p('#54549a', '#464684', '#30306b', '#24245a', '#30306b'),
  cyan: p('#f3fdff', '#d2f0ff', '#b0e9ff', '#7de0ff', '#b0e9ff'),
};
const FW = {'green': '#00893b', 'lime': '#229124', 'red': '#9b1045', 'gold': '#ff7b22', 'orange': '#e85a12', 'blue': '#334cff', 'purple': '#3c25c1', 'pink': '#bf0d5e', 'steel': '#638ea5', 'teal': '#266e7f', 'white': '#b0c1d1', 'ice': '#8fd6e2', 'brown': '#8a3318', 'tan': '#ff954d', 'cream': '#ffbb55', 'navy': '#24245a', 'cyan': '#7de0ff'}; for (const k in FW) C[k].w = FW[k];
const f = n => (Math.round(n * 100) / 100).toString();
let uid = 0;
export let FLAT = false; export const setFlat = v => { FLAT = v; }; // false = "1st" 2.5D, true = "2nd" front-on with a straight-down edge
// ---------- path helpers (all return path strings in local units) ----------
export const circ = (x, y, r, ry = r) => { const k = .5523, a = r * k, b = ry * k; return `M${x},${y - ry}C${x + a},${y - ry} ${x + r},${y - b} ${x + r},${y}C${x + r},${y + b} ${x + a},${y + ry} ${x},${y + ry}C${x - a},${y + ry} ${x - r},${y + b} ${x - r},${y}C${x - r},${y - b} ${x - a},${y - ry} ${x},${y - ry}Z`; };
export const pg = (pts, r = 0) => { // polygon; r = corner radius (number or per-vertex array)
  const n = pts.length; let d = '';
  pts.forEach((c, i) => { const R = Array.isArray(r) ? r[i] : r, a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; const la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]), q = Math.min(R, la / 2, lb / 2);
    if (!q) { d += (i ? 'L' : 'M') + c[0] + ',' + c[1]; return; }
    const A = [c[0] + (a[0] - c[0]) / la * q, c[1] + (a[1] - c[1]) / la * q], B = [c[0] + (b[0] - c[0]) / lb * q, c[1] + (b[1] - c[1]) / lb * q];
    const k = .45, c1 = [A[0] + (c[0] - A[0]) * (1 - k + .1), A[1] + (c[1] - A[1]) * (1 - k + .1)], c2 = [B[0] + (c[0] - B[0]) * (1 - k + .1), B[1] + (c[1] - B[1]) * (1 - k + .1)];
    d += `${i ? 'L' : 'M'}${A}C${c1} ${c2} ${B}`; }); return d + 'Z';
};
export const rr = (x, y, w, h, r = 0) => pg([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export const ngon = (n, r, rot = 0) => Array.from({ length: n }, (_, i) => { const a = rot + i / n * 2 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)]; });
export function flat(d, N = 40) { // -> array of polylines
  const tk = d.match(/[MLHVCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi), out = []; let i = 0, c = '', cur, x = 0, y = 0; const num = () => +tk[i++];
  while (i < tk.length) { if (/[A-Z]/i.test(tk[i]) && !/^-?\d/.test(tk[i])) c = tk[i++];
    if (c === 'Z') { continue; }
    if (c === 'M') { x = num(); y = num(); cur = [[x, y]]; out.push(cur); c = 'L'; } else if (c === 'L') { x = num(); y = num(); cur.push([x, y]); } else if (c === 'H') { x = num(); cur.push([x, y]); } else if (c === 'V') { y = num(); cur.push([x, y]); }
    else if (c === 'C') { const [a, b, e, g, u, v] = [num(), num(), num(), num(), num(), num()]; for (let t = 1; t <= N; t++) { const s = t / N, q = 1 - s; cur.push([q * q * q * x + 3 * q * q * s * a + 3 * q * s * s * e + s * s * s * u, q * q * q * y + 3 * q * q * s * b + 3 * q * s * s * g + s * s * s * v]); } x = u; y = v; }
    else if (c === 'Q') { const [a, b, u, v] = [num(), num(), num(), num()]; for (let t = 1; t <= N; t++) { const s = t / N, q = 1 - s; cur.push([q * q * x + 2 * q * s * a + s * s * u, q * q * y + 2 * q * s * b + s * s * v]); } x = u; y = v; } }
  return out.map(P => P.filter((q, k) => !k || Math.hypot(q[0] - P[k - 1][0], q[1] - P[k - 1][1]) > .05)).map(P => Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < .05 ? P.slice(0, -1) : P);
}
export function ribbon(d, w, cap = 'round') { // centreline -> closed outline path; w = number or [start,end]
  const L = flat(d, 18)[0], n = L.length, A = [], B = []; const W = i => Array.isArray(w) ? w[0] + (w[1] - w[0]) * i / (n - 1) : w;
  L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = W(i) / 2; A.push([q[0] + nx * h, q[1] + ny * h]); B.push([q[0] - nx * h, q[1] - ny * h]); });
  const capPts = (c, from, h) => { const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); return Array.from({ length: 17 }, (_, k) => [c[0] + h * Math.cos(a0 - (k + 1) / 18 * Math.PI), c[1] + h * Math.sin(a0 - (k + 1) / 18 * Math.PI)]); };
  const P = [...A, ...(cap === 'round' ? capPts(L[n - 1], A[n - 1], W(n - 1) / 2) : []), ...B.reverse(), ...(cap === 'round' ? capPts(L[0], B[n - 1], W(0) / 2) : [])];
  return 'M' + P.map(q => f(q[0]) + ',' + f(q[1])).join('L') + 'Z';
}
export const arcD = (cx, cy, r, a0, a1, ry = r, n = 40) => 'M' + Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return f(cx + r * Math.cos(a)) + ',' + f(cy + ry * Math.sin(a)); }).join('L');

// ---------- projection ----------
export function plane(cx = 128, cy = 128, s = 1, o = {}) {
  const k = FLAT ? 0 : o.k ?? .00065, sk = FLAT ? 0 : o.skew ?? -.085, sx = FLAT ? 1 : o.sx ?? .95, a = (o.rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), E = FLAT ? [0, 23 * s * Math.min(1, o.dep ?? 1)] : [(-25) * s * (o.dep ?? 1), (-17) * s * (o.dep ?? 1)];
  const P = (u, v) => { const U = u * ca - v * sa, V = u * sa + v * ca; return [cx + U * sx * s, cy + (V * (1 - k * U) + U * sk) * s]; };
  return { P, E, s, cx, cy };
}
const area = P => P.reduce((t, q, i) => { const r = P[(i + 1) % P.length]; return t + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const inside = (pt, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > pt[1]) !== (P[j][1] > pt[1]) && pt[0] < (P[j][0] - P[i][0]) * (pt[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const str = Ps => Ps.map(P => 'M' + P.map(q => f(q[0]) + ',' + f(q[1])).join('L') + 'Z').join('');
export const project = (M, d) => { const Ps = flat(d).map(P => P.map(q => M.P(q[0], q[1]))); return Ps.map((P, i) => { const hole = Ps.filter((Q, j) => j !== i && inside(P[0], Q)).length % 2 === 1; return (area(P) > 0) === !hole ? P : P.slice().reverse(); }); };
export const fill = (M, d, c, op) => `<path d="${str(project(M, d))}" fill="${c}"${op ? ` opacity="${op}"` : ''}/>`;
export const raw = (pts, c, op) => `<path d="M${pts.map(q => f(q[0]) + ',' + f(q[1])).join('L')}Z" fill="${c}"${op ? ` opacity="${op}"` : ''}/>`;
export const clip = (M, d, inner) => { const id = 'k' + (uid++); return `<clipPath id="${id}"><path d="${str(project(M, d))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const bbox = Ps => { const a = Ps.flat(); const X = a.map(q => q[0]), Y = a.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
// diagonal band across a bbox: a,b = -1..1 positions along the band normal
const DIR = [.64, -.77], NOR = [.77, .64];
export const band = (bb, a, b, c, op) => { const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, h = ((bb[2] - bb[0]) * .77 + (bb[3] - bb[1]) * .64) / 2, L = 400; const q = (t, s) => [cx + NOR[0] * t * h + DIR[0] * s * L, cy + NOR[1] * t * h + DIR[1] * s * L]; return raw([q(a, -1), q(a, 1), q(b, 1), q(b, -1)], c, op); };
// concave star at V with arms toward given points
export function glint(V, arms, c = '#fff', w = 3.2, op) {
  const A = arms.map(([to, len]) => { const l = Math.hypot(to[0] - V[0], to[1] - V[1]) || 1; return { d: [(to[0] - V[0]) / l, (to[1] - V[1]) / l], len }; }).sort((a, b) => Math.atan2(a.d[1], a.d[0]) - Math.atan2(b.d[1], b.d[0]));
  const T = A.map(a => [V[0] + a.d[0] * a.len, V[1] + a.d[1] * a.len]); let d = `M${f(T[0][0])},${f(T[0][1])}`;
  A.forEach((a, i) => { const b = A[(i + 1) % A.length]; let bx = a.d[0] + b.d[0], by = a.d[1] + b.d[1]; let l = Math.hypot(bx, by); const cr = a.d[0] * b.d[1] - a.d[1] * b.d[0]; if (l < .25) { bx = -a.d[1]; by = a.d[0]; l = 1; } else if (cr < 0) { bx = -bx; by = -by; } const n = T[(i + 1) % A.length], q = [V[0] + bx / l * w, V[1] + by / l * w]; const m = (P0, t) => [q[0] + (P0[0] - q[0]) * t, q[1] + (P0[1] - q[1]) * t], h1 = m(T[i], .16), h2 = m(n, .16); d += `L${f(h1[0])},${f(h1[1])}Q${f(q[0])},${f(q[1])} ${f(h2[0])},${f(h2[1])}L${f(n[0])},${f(n[1])}`; });
  return `<path d="${d}Z" fill="${c}"${op ? ` opacity="${op}"` : ''}/>`;
}
// L-shaped white corner cut used by the flat variant
export function shard(V, A, B, len, c = '#fff', op) { const u = Q => { const l = Math.hypot(Q[0] - V[0], Q[1] - V[1]) || 1; return [(Q[0] - V[0]) / l, (Q[1] - V[1]) / l, l]; }, a = u(A), b = u(B), la = Math.min(len * 1.15, a[2]), lb = Math.min(len, b[2]), t = len * .25; return raw([V, [V[0] + a[0] * la, V[1] + a[1] * la], [V[0] + (a[0] + b[0]) * t, V[1] + (a[1] + b[1]) * t], [V[0] + b[0] * lb, V[1] + b[1] * lb]], c, op); }
// ---------- the main primitive: extruded flat shape ----------
// o: dep, bands [[a,b],...], g: [[V],[A],[B],len] glints in local units, wall:'one', noFront
export function ext(M, ds, c, o = {}) {
  const Fs = [].concat(ds).map(d => project(M, d)), dq = FLAT ? Math.min(1, o.dep ?? 1) : o.dep ?? 1, E = [M.E[0] * dq, M.E[1] * dq], Q = []; let s = '';
  Fs.flat().forEach(P => P.forEach((a, i) => { const b = P[(i + 1) % P.length], nx = b[1] - a[1], ny = -(b[0] - a[0]); if (nx * E[0] + ny * E[1] <= 1e-6) return; const l = Math.hypot(nx, ny); Q.push({ q: [a, b, [b[0] + E[0], b[1] + E[1]], [a[0] + E[0], a[1] + E[1]]], k: (a[0] + b[0]) * E[0] + (a[1] + b[1]) * E[1], c: FLAT ? c.w || c.t : o.wall === 'one' ? c.t : (-ny / l > (o.split ?? .72) ? c.t : c.s) }); }));
  Q.sort((a, b) => a.k - b.k).forEach(q => { s += `<path d="M${q.q.map(z => f(z[0]) + ',' + f(z[1])).join('L')}Z" fill="${q.c}" stroke="${q.c}" stroke-width=".7" stroke-linejoin="round"/>`; });
  const bb = bbox(Fs.flat());
  Fs.forEach(F => { const D = str(F), id = 'k' + (uid++); s += `<path d="${D}" fill="${c.m}"/><clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${(o.bands ?? [[-.3, .22]]).map(b => band(bb, b[0], b[1], b[2] || c.l)).join('')}${o.in || ''}</g>`; });
  (o.g || []).forEach(([v, a, b, len = 26, e = .75]) => { const V = M.P(...v), k = M.s; if (FLAT) { s += Fs.map(F => { const id = 'k' + (uid++); return `<clipPath id="${id}"><path d="${str(F)}"/></clipPath><g clip-path="url(#${id})">${shard(V, M.P(...a), M.P(...b), len * 1.25 * k)}</g>`; }).join(''); return; } s += glint(V, [[[V[0] + E[0], V[1] + E[1]], Math.hypot(...E) * e], [M.P(...a), len * k], [M.P(...b), len * 1.25 * k]], '#fff', 4.6 * k); });
  return s;
}
// rounded organic body: base + left limb + right shade + soft band + glint
export function blob(M, d, c, o = {}) {
  const F = project(M, d), D = str(F), bb = bbox(F), w = bb[2] - bb[0], h = bb[3] - bb[1], id = 'k' + (uid++), sh = (x, y, col) => `<path d="${D}" transform="translate(${f(x)} ${f(y)})" fill="${col}"/>`;
  const id2 = 'k' + (uid++), lx = (o.limb ?? .11) * w, rx = (o.shade ?? .16) * w;
  return `<clipPath id="${id}"><path d="${D}"/></clipPath><clipPath id="${id2}"><path d="${D}" transform="translate(${f(lx)} ${f(h * (o.ly ?? .02))})"/></clipPath><g clip-path="url(#${id})"><path d="${D}" fill="${c.s}"/>${sh(lx, h * (o.ly ?? .02), c.t)}<g clip-path="url(#${id2})">${sh(-rx, -h * (o.ry ?? .06), c.m)}</g>${(o.bands ?? [[-.32, .12]]).map(b => `<g clip-path="url(#${id2})">${band(bb, b[0], b[1], c.l, b[2] || .8)}</g>`).join('')}${o.in || ''}</g>`;
}
// round disc with thick edge
export function disc(M, r, c, o = {}) {
  const w = arcD(0, 0, r + .3, 180 + 8, 262), E = M.E; const A = flat(w)[0].map(q => M.P(...q)), dp = o.dep ?? 1;
  const inner = A.map(q => [q[0] + E[0] * dp * .12, q[1] + E[1] * dp * .12]), outer = A.map(q => [q[0] + E[0] * dp, q[1] + E[1] * dp]).reverse();
  return ext(M, circ(0, 0, r), c, { wall: 'one', ...o }).replace(/^/, '') + (o.sheen === false ? '' : FLAT ? raw([...flat(arcD(0, 0, r, 158, 212))[0], [-r * .9, -r * .22], [-r * .93, r * .16]].map(q => M.P(...q)), '#fff') : raw([...inner.slice(4, -10), ...outer.slice(2, -14)], '#fff', .55));
}
// corner-on box (three faces). Returns faces + bilinear mappers for decals
export function box(b, c, o = {}) {
  const { x0, x1, x2, tm, ts, tb, bm, bs, tp = 0, xb = x0 + x2 - x1, ts2 = ts, bs2 = bs } = b;
  const L = [[x0, ts], [x1, tm], [x1, bm], [x0 + tp, bs]], R = [[x1, tm], [x2, ts2], [x2 - tp, bs2], [x1, bm]], T = [[x0, ts], [xb, tb], [x2, ts2], [x1, tm]];
  const bi = Q => (u, v) => [0, 1].map(k => (Q[0][k] * (1 - u) + Q[1][k] * u) * (1 - v) + (Q[3][k] * (1 - u) + Q[2][k] * u) * v);
  const quad = Q => (u0, v0, u1, v1, col, op) => { const m = bi(Q); return raw([m(u0, v0), m(u1, v0), m(u1, v1), m(u0, v1)], col, op); };
  const poly = Q => (pts, col, op) => raw(pts.map(q => bi(Q)(...q)), col, op);
  const svg = raw(T, o.T || c.l) + raw(L, o.L || c.m) + raw(R, o.R || c.t);
  return { svg, L: quad(L), R: quad(R), T: quad(T), Lp: poly(L), Rp: poly(R), Tp: poly(T), l: bi(L), r: bi(R), t: bi(T), glint: (len = 24, w = 3.4, c = '#fff', op) => glint([x1, tm], [[[x0, ts], len], [[x2, ts2], len * 1.05], [[x1, bm], len * 1.2]], c, w, op) };
}
export const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) scale(${s})${r ? ` rotate(${r})` : ''} translate(-128 -128)">${inner}</g>`;
export const spark = (x, y, r, c = '#fff') => glint([x, y], [[[x, y - 9], r], [[x + 9, y], r * .78], [[x, y + 9], r], [[x - 9, y], r * .78]], c, r * .2);
