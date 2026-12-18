// pk-style vector kit: flat faceted shapes, NO outlines, dark extruded edge (down-right), light/dark facets, white corner shards.
let uid = 0;
const f = n => +n.toFixed(2);
export const PAL = {
  red: ['#ff7f98', '#f93d62', '#e22753', '#b61a45', '#8a1038'], pink: ['#ffa0cc', '#ff6fb0', '#ee4a98', '#c2327a', '#962062'],
  orange: ['#ffb45a', '#ff9a2a', '#ff7f1a', '#e0620f', '#b84a0a'], gold: ['#ffe26a', '#ffc61d', '#ffae1f', '#ff8a1a', '#d9680f'],
  yellow: ['#fff39a', '#ffe14a', '#ffd21f', '#f2ac14', '#c9840c'], lime: ['#c4f56a', '#9be640', '#7dd02c', '#5aa91e', '#3f8014'],
  green: ['#6cf08a', '#3fdb68', '#26bf55', '#1a9645', '#127035'], teal: ['#6af0e0', '#2fd8c6', '#19b8a8', '#118f85', '#0b6b63'],
  sky: ['#8fe2ff', '#4cc8ff', '#2fa8f5', '#1f86d0', '#1766a6'], blue: ['#6cb4ff', '#3a92ff', '#2672e6', '#1c55bd', '#143e92'],
  purple: ['#b08cff', '#8a5cff', '#6b3fe6', '#512ebd', '#3b2092'], violet: ['#c9a0ff', '#a56cff', '#8a4fe0', '#6a37b6', '#4d2788'],
  brown: ['#d9955a', '#bb7440', '#9c5a2e', '#7a4322', '#5a2f18'], tan: ['#ecc088', '#d9a468', '#c28a50', '#a06c38', '#7a4f26'],
  cream: ['#ffffff', '#fff3d6', '#f6e2b4', '#dcc08a', '#b89a62'], white: ['#ffffff', '#ffffff', '#f4f8ff', '#d3dff0', '#aebfd8'],
  steel: ['#e6eefa', '#c4d3e8', '#9db3d0', '#7690b3', '#566f94'], slate: ['#a9bcd6', '#8199bb', '#637ca1', '#4a6286', '#34496a'],
  glass: ['#ffffff', '#d4f5ff', '#aee8fb', '#84cde8', '#5fa9c6'], ink: ['#5a6890', '#3f4b72', '#2c3658', '#1f2742', '#141a2e'],
};
export const rp = (pts, r = 4) => { // rounded polygon path
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2), rr = Math.min(r, l1 / 2.2, l2 / 2.2);
    const a = [p1[0] + v1[0] / l1 * rr, p1[1] + v1[1] / l1 * rr], b = [p1[0] + v2[0] / l2 * rr, p1[1] + v2[1] / l2 * rr];
    d += (i ? 'L' : 'M') + f(a[0]) + ',' + f(a[1]) + 'Q' + f(p1[0]) + ',' + f(p1[1]) + ' ' + f(b[0]) + ',' + f(b[1]);
  }
  return d + 'Z';
};
const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
export const ngon = (cx, cy, r, n = 10, rot = -Math.PI / 2, sy = 1) => Array.from({ length: n }, (_, i) => [cx + Math.cos(rot + i / n * 6.2832) * r, cy + Math.sin(rot + i / n * 6.2832) * r * sy]);
export const rrect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const rot = (pts, a, cx, cy) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const ellD = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)}a${f(rx)},${f(ry)} 0 1 0 ${f(2 * rx)},0a${f(rx)},${f(ry)} 0 1 0 ${f(-2 * rx)},0Z`;
const shapeOf = (s, r) => Array.isArray(s) ? { d: rp(s, r ?? 4), bb: bbox(s) } : s;

// solid(shape, pal, opts): shape = points[] or {d,bb}.  opts: depth, r, mode:'facet'|'cres'|'flat', shard, dx
const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export function solid(shape, pal, o = {}) {
  const sh = shapeOf(shape, o.r), d = sh.d, [x0, y0, x1, y1] = sh.bb, w = x1 - x0, h = y1 - y0, id = 'c' + (uid++);
  const depth = o.depth ?? 9, dx = o.dx ?? .8, mode = o.mode || 'facet', mn = Math.min(w, h);
  let s = '<g>';
  for (let k = depth; k >= 1; k--) s += `<path d="${d}" transform="translate(${f(dx * k)} ${f(k * 1.0)})" fill="${mix(pal[3], pal[4], k / depth)}"/>`;
  if (depth > 0) s += `<path d="${d}" transform="translate(${f(dx * depth)} ${f(depth)})" fill="none" stroke="${pal[4]}" stroke-width="1.2" stroke-linejoin="round"/>`;
  s += `<path d="${d}" fill="${pal[2]}"/>`;
  if (mode !== 'flat') {
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
    if (mode === 'cres') {
      s += `<path d="${d}" fill="${pal[3]}"/><path d="${d}" transform="translate(${f(-w * .1)} ${f(-h * .08)})" fill="${pal[2]}"/>`;
      s += `<path d="${d}" transform="translate(${f(-w * .2)} ${f(-h * .17)}) scale(1)" fill="${pal[1]}" opacity=".0"/>`;
      s += `<ellipse cx="${f(x0 + w * .3)}" cy="${f(y0 + h * .27)}" rx="${f(w * .2)}" ry="${f(h * .15)}" fill="${pal[1]}" opacity=".9" transform="rotate(-30 ${f(x0 + w * .3)} ${f(y0 + h * .27)})"/>`;
    } else {
      s += `<path d="M${f(x0 - 2)},${f(y0 - 2)}H${f(x0 + w * .6)}L${f(x0 + w * .06)},${f(y1 + 2)}H${f(x0 - 2)}Z" fill="${pal[1]}"/>`;
      s += `<path d="M${f(x0 - 2)},${f(y0 - 2)}H${f(x0 + w * .3)}L${f(x0 - 2)},${f(y0 + h * .34)}Z" fill="${pal[0]}" opacity=".55"/>`;
      s += `<path d="M${f(x1 + 2)},${f(y1 + 2)}H${f(x1 - w * .46)}L${f(x1 + 2)},${f(y0 + h * .4)}Z" fill="${pal[3]}"/>`;
    }
    const bw = Math.max(3, Math.min(6, mn * .09));
    s += `<path d="${d}" transform="translate(${f(bw * .5)} ${f(bw * .5)})" fill="none" stroke="${pal[1]}" stroke-width="${f(bw)}" stroke-linejoin="round" opacity=".95"/>`;
    s += `<path d="${d}" transform="translate(${f(-bw * .5)} ${f(-bw * .5)})" fill="none" stroke="${pal[3]}" stroke-width="${f(bw)}" stroke-linejoin="round" opacity=".9"/>`;
    if (o.shard !== false) s += `<path d="M${f(x0)},${f(y0)}H${f(x0 + w * .38)}L${f(x0)},${f(y0 + h * .38)}Z" fill="#fff"/><path d="M${f(x0 + 5)},${f(y0 + 5)}H${f(x0 + w * .3)}L${f(x0 + 5)},${f(y0 + h * .3)}Z" fill="${pal[1]}"/><path d="M${f(x0 + w * .46)},${f(y0)}H${f(x0 + w * .56)}L${f(x0 + w * .46)},${f(y0 + 5)}Z" fill="#fff"/>`;
    s += '</g>';
  }
  return s + '</g>';
}
export const g = (...a) => a.flat().join('');
export const T = (x, y, sc, inner, rotd = 0, cx = 60, cy = 60) => `<g transform="translate(${x} ${y}) scale(${sc})${rotd ? ` rotate(${rotd} ${cx} ${cy})` : ''}">${inner}</g>`;
// stroke tube (white symbols, arcs, handles): drawn deep-offset then main
export function tube(d, pal, w = 9, o = {}) {
  const dp = o.depth ?? 3;
  return `<g fill="none" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"><path d="${d}" stroke="${pal[4]}" stroke-width="${w}" transform="translate(${f(dp * .55)} ${dp})"/><path d="${d}" stroke="${pal[2]}" stroke-width="${w}"/><path d="${d}" stroke="${pal[1]}" stroke-width="${f(w * .3)}" transform="translate(${f(-w * .18)} ${f(-w * .18)})" opacity=".9"/></g>`;
}
export const spark = (x, y, r, c = '#fff', e = '#ffd21f') => `<path d="M${x},${y - r}Q${x + r * .18},${y - r * .18} ${x + r},${y}Q${x + r * .18},${y + r * .18} ${x},${y + r}Q${x - r * .18},${y + r * .18} ${x - r},${y}Q${x - r * .18},${y - r * .18} ${x},${y - r}Z" fill="${c}" stroke="${e}" stroke-width="1.2" stroke-linejoin="round"/>`;
export const svgDoc = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512"><g transform="translate(59 59) scale(.86) translate(-60 -60)">${body}</g></svg>`;
