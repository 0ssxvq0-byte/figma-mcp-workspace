// Turns an engine body (clips, transforms, strokes, opacity) into clean stand-alone SVG: plain <path fill> only, real bezier curves, no masks/CSS/groups.
import { createRequire } from 'module'; const rq = createRequire(process.env.ICON_NPM ? process.env.ICON_NPM + '/' : import.meta.url);
const CL = rq('clipper-lib'), fitCurve = (m => m.default || m)(rq('fit-curve')); import { flat, circ } from './engine.js';
const K = 2000, NZ = CL.PolyFillType.pftNonZero, mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const parseT = t => { let m = [1, 0, 0, 1, 0, 0]; for (const [, k, v] of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const n = v.trim().split(/[\s,]+/).map(Number); if (k === 'translate') m = mul(m, [1, 0, 0, 1, n[0], n[1] || 0]); else if (k === 'scale') m = mul(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]); else if (k === 'rotate') { const a = n[0] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); m = mul(m, [c, s, -s, c, 0, 0]); } } return m; };
const op = (type, A, B) => { const c = new CL.Clipper(), o = new CL.Paths(); if (A.length) c.AddPaths(A, CL.PolyType.ptSubject, true); if (B?.length) c.AddPaths(B, CL.PolyType.ptClip, true); c.Execute(type, o, NZ, NZ); return o; };
const union = (A, B) => op(CL.ClipType.ctUnion, A, B), inter = (A, B) => op(CL.ClipType.ctIntersection, A, B);
const grow = (P, d) => { const o = new CL.ClipperOffset(2, .02 * K), r = new CL.Paths(); o.AddPaths(P, CL.JoinType.jtRound, CL.EndType.etClosedPolygon); o.Execute(r, d * K); return r; };
export function shapes(body) { // -> [{c, o, P}] in body space
  const out = [], clips = {}, st = [{ m: [1, 0, 0, 1, 0, 0], cl: [] }]; let def = null; const at = (s, k) => (s.match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`)) || [])[1];
  const polys = (d, m) => flat(d).filter(p => p.length > 2).map(p => p.map(([x, y]) => ({ X: Math.round((m[0] * x + m[2] * y + m[4]) * K), Y: Math.round((m[1] * x + m[3] * y + m[5]) * K) })));
  for (const [, close, tag, at_, self] of body.matchAll(/<(\/?)(\w+)((?:\s[^<>]*?)?)(\/?)>/g)) { const top = st.at(-1);
    if (tag === 'clipPath') { if (close) def = null; else { def = at(at_, 'id'); clips[def] = []; st.def = top.m; } continue; }
    if (tag === 'g') { if (close) st.pop(); else if (!self) { const c = at(at_, 'clip-path'), m = mul(top.m, parseT(at(at_, 'transform'))); st.push({ m, cl: c ? [...top.cl, clips[c.slice(5, -1)]] : top.cl }); } continue; }
    let d = at(at_, 'd'); if (tag === 'circle') d = circ(+at(at_, 'cx'), +at(at_, 'cy'), +at(at_, 'r')); if (tag === 'ellipse') d = circ(+at(at_, 'cx'), +at(at_, 'cy'), +at(at_, 'rx'), +at(at_, 'ry')); if (!d) continue;
    const m = mul(top.m, parseT(at(at_, 'transform'))); let P = union(polys(d, m)); if (def) { clips[def] = union(clips[def], P); continue; }
    const sw = +(at(at_, 'stroke-width') || 0); if (sw) P = grow(P, sw / 2 * Math.hypot(m[0], m[1])); for (const c of top.cl) P = inter(P, c); if (!P.length) continue;
    const c = at(at_, 'fill').toLowerCase(), o = +(at(at_, 'opacity') || 1); if (o < .01) continue; const last = out.at(-1); if (last && last.c === c && last.o === o && o === 1) last.P = union(last.P, P); else out.push({ c, o, P }); }
  return out;
}
const n2 = v => String(Math.round(v * 100) / 100);
const dense = r => r.flatMap((q, i) => { if (!i) return [q]; const a = r[i - 1], k = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 1.5); return Array.from({ length: k }, (_, t) => [a[0] + (q[0] - a[0]) * (t + 1) / k, a[1] + (q[1] - a[1]) * (t + 1) / k]); });
function ring(p) { // polygon -> corners + fitted beziers
  p = p.filter((q, i) => { const a = p[(i + p.length - 1) % p.length]; return Math.hypot(q[0] - a[0], q[1] - a[1]) > .035; }); const n = p.length; if (n < 3) return ''; const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const seg = i => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]), isC = new Set(), line = new Set();
  for (let i = 0; i < n; i++) { let t = Math.abs(dir(p[i], p[(i + 1) % n]) - dir(p[(i + n - 1) % n], p[i])); if (t > Math.PI) t = 2 * Math.PI - t; if (t > .33) isC.add(i); }
  // a segment much longer than its smooth neighbours is a true straight edge: keep it a line instead of bending it into the curve
  for (let i = 0; i < n; i++) { const L = seg(i), a = isC.has(i) ? 0 : seg((i + n - 1) % n), c = isC.has((i + 1) % n) ? 0 : seg((i + 1) % n); if (L > 1.2 && L > 2.5 * a && L > 2.5 * c) line.add(i); }
  line.forEach(i => { isC.add(i); isC.add((i + 1) % n); }); let cor = [...isC].sort((a, b) => a - b);
  if (cor.length < 2) { const s = cor[0] ?? 0; cor = [s, (s + (n >> 2)) % n, (s + (n >> 1)) % n, (s + 3 * (n >> 2)) % n].sort((a, b) => a - b); cor = [...new Set(cor)]; }
  let d = `M${n2(p[cor[0]][0])} ${n2(p[cor[0]][1])}`; cor.forEach((a, k) => { const b = cor[(k + 1) % cor.length], run = []; for (let i = a; ; i = (i + 1) % n) { run.push(p[i]); if (i === b && run.length > 1) break; } const A = run[0], B = run.at(-1), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const dev = Math.max(...run.map(q => Math.abs((B[0] - A[0]) * (A[1] - q[1]) - (A[0] - q[0]) * (B[1] - A[1])) / L)); if (run.length < 3 || dev < .05) d += `L${n2(B[0])} ${n2(B[1])}`; else for (const c of fitCurve(dense(run), .004)) d += `C${c.slice(1).map(q => n2(q[0]) + ' ' + n2(q[1])).join(' ')}`; }); return d + 'Z';
}
export function bake(body, { outline } = {}) {
  const S = shapes(body); let all = []; S.forEach(s => { all = union(all, s.P); }); let x0 = 1e12, y0 = 1e12, x1 = -1e12, y1 = -1e12; all.flat().forEach(q => { x0 = Math.min(x0, q.X); x1 = Math.max(x1, q.X); y0 = Math.min(y0, q.Y); y1 = Math.max(y1, q.Y); });
  // seal seams: let every solid shape run slightly under the solid shapes painted after it, so no background hairlines show between faces
  let later = []; for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; if (s.o < 1) continue; const own = s.P; if (later.length) s.P = union(own, inter(grow(own, .5), later)); later = union(later, own); }
  const OW = 9.5, mg = outline ? 4 + OW : 14, k = (256 - 2 * mg) * K / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, fit = P => P.map(r => r.map(q => [128 + (q.X - cx) / K * k, 128 + (q.Y - cy) / K * k]));
  const D = P => fit(P).map(ring).join(''); let s = ''; if (outline) s += `<path fill="#040435" d="${D(grow(all, OW / k))}"/>`;
  S.forEach(q => { const P = q.P.filter(r => Math.abs(CL.Clipper.Area(r)) > .15 * K * K); const d = D(P); if (d) s += `<path fill="${q.c}"${q.o < 1 ? ` fill-opacity="${q.o}"` : ''} d="${d}"/>`; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" fill="none">${s}</svg>\n`;
}
