'use strict';
// ====================================================================================================
// VINES: the decorative vines that wrap panel edges (generator adapted from the original mockup).
// Both ends tuck behind the element so vines always grow out from under the UI. Five sets, random per open.
// Positions in a spec are fractions of the edge (0..1) so the same set fits every panel size.
// ====================================================================================================
function vOutline(rect, cr) {
  const [x, y, w, h] = rect, q = Math.PI / 2 * cr;
  const L = (x0, y0, x1, y1, nx, ny) => ({ len: Math.hypot(x1 - x0, y1 - y0), at: t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, nx, ny] });
  const Ar = (cx, cy, a0) => ({ len: q, at: t => { const a = a0 + t * Math.PI / 2; return [cx + cr * Math.cos(a), cy + cr * Math.sin(a), Math.cos(a), Math.sin(a)]; } });
  const segs = [L(x + cr, y, x + w - cr, y, 0, -1), Ar(x + w - cr, y + cr, -Math.PI / 2), L(x + w, y + cr, x + w, y + h - cr, 1, 0), Ar(x + w - cr, y + h - cr, 0),
    L(x + w - cr, y + h, x + cr, y + h, 0, 1), Ar(x + cr, y + h - cr, Math.PI / 2), L(x, y + h - cr, x, y + cr, -1, 0), Ar(x + cr, y + cr, Math.PI)];
  const P = segs.reduce((a, g) => a + g.len, 0);
  const pos = (edge, v) => { const a = w - 2 * cr, b = h - 2 * cr;
    return { top: v - cr, right: a + q + (v - cr), bottom: a + q + b + q + (w - cr - v), left: a + q + b + q + a + q + (h - cr - v) }[edge]; };
  return { P, pos, at(s) { s = ((s % P) + P) % P; for (const g of segs) { if (s <= g.len) return g.at(s / g.len); s -= g.len; } return segs[0].at(0); } };
}
const vSmooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function vineSVG(spec, rect) {
  const o = vOutline(rect, spec.cr ?? 18), r = rngSeed(spec.seed);
  let s0 = o.pos(...spec.from), s1 = o.pos(...spec.to);
  if (s1 <= s0) s1 += o.P;
  const len = s1 - s0, N = Math.ceil(len / 3), lam = spec.wave ?? 170, ph = r() * 6.28, ph2 = r() * 6.28;
  const aOut = spec.out ?? 20, aIn = spec.in ?? 8, anchor = spec.anchor ?? 38, ramp = Math.min(80, len * .18);
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const s = s0 + len * i / N, [x, y, nx, ny] = o.at(s);
    const raw = Math.sin((s - s0) / lam * 2 * Math.PI + ph) + .25 * Math.sin((s - s0) / 53 + ph2);
    let d = raw > 0 ? raw * aOut * (spec.sag && ny > .5 ? 1.35 : 1) : raw * aIn;
    const w = vSmooth(0, ramp, s - s0) * vSmooth(0, ramp, s1 - s);
    d = d * w - anchor * (1 - w);
    pts.push({ x: x + nx * d, y: y + ny * d, d, nx, ny });
  }
  const runs = []; let cur = null;
  pts.forEach((p, i) => { const inside = p.d < 0; if (!cur || cur.inside !== inside) { cur = { inside, a: i, b: i }; runs.push(cur); } else cur.b = i; });
  let flip = spec.frontFirst === false ? 1 : 0;
  runs.forEach((run, k) => { if (!run.inside) run.layer = 'out'; else if (k === 0 || k === runs.length - 1) run.layer = 'hidden'; else run.layer = (flip++ % 2 === 0) ? 'front' : 'behind'; });
  const layerAt = i => runs.find(run => i >= run.a && i <= run.b).layer;
  const P = arr => 'M' + arr.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');
  const stem = d => `<path d="${d}" fill="none" stroke="#0b0f1d" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#3aa822" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#8fe35a" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="6 10" transform="translate(-.6 -1)"/>`;
  const frontPaths = runs.filter(run => run.layer === 'front').map(run => P(pts.slice(Math.max(0, run.a - 1), run.b + 2)));
  let back = '', front = '';
  const gap = spec.leafGap ?? 44;
  for (let t = ramp * .8 + r() * gap, n = 0; t < len - ramp * .8; t += gap * (.7 + r() * .6), n++) {
    const i = Math.round(t / len * N), p = pts[i], q2 = pts[Math.min(N, i + 1)], layer = layerAt(i);
    if (layer === 'hidden' || layer === 'behind') continue;
    const tan = Math.atan2(q2.y - p.y, q2.x - p.x) * 180 / Math.PI, out = Math.atan2(p.ny, p.nx) * 180 / Math.PI, side = n % 2 ? 1 : -1;
    const ang = layer === 'out' ? out + side * (25 + r() * 35) : tan + side * (35 + r() * 20), sc = (layer === 'out' ? .72 : .56) + r() * .22;
    const leaf = `<use href="#leaf${r() < .5 ? 'A' : 'B'}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(0)}) scale(${sc.toFixed(2)})"/>`;
    if (layer === 'front') front += leaf; else back += leaf;
  }
  let drapes = '';
  if (spec.drapes) {
    const peaks = [];
    runs.filter(run => run.layer === 'out').forEach(run => { let best = run.a; for (let i = run.a; i <= run.b; i++) if (pts[i].d > pts[best].d) best = i; if (pts[best].ny > .5 && pts[best].d > aOut * .6) peaks.push(best); });
    peaks.filter((_, k) => k % 2 === 0).slice(0, spec.drapes).forEach((i, k) => {
      const p = pts[i], L = 34 + r() * 26, sw = (k % 2 ? 1 : -1) * 6;
      const d = `M${p.x.toFixed(1)} ${p.y.toFixed(1)} C${(p.x + sw).toFixed(1)} ${(p.y + L * .4).toFixed(1)} ${(p.x - sw).toFixed(1)} ${(p.y + L * .7).toFixed(1)} ${(p.x + sw * .5).toFixed(1)} ${(p.y + L).toFixed(1)}`;
      drapes += stem(d) + `<use href="#leafB" transform="translate(${(p.x + sw * .5).toFixed(1)} ${(p.y + L).toFixed(1)}) rotate(${80 + sw * 4}) scale(.62)"/><use href="#leafA" transform="translate(${(p.x + sw * .3).toFixed(1)} ${(p.y + L * .55).toFixed(1)}) rotate(${sw > 0 ? 20 : 160}) scale(.55)"/>`;
    });
  }
  // the stem's two ends fade out in steps, so the tips never show as hard ends through see-through areas
  const E = Math.max(4, Math.round(N * .08)), fades = [.12, .32, .58, .85];
  const piece = (a, b) => P(pts.slice(Math.max(0, a), Math.min(N, b) + 1));
  let body = stem(piece(E, N - E));
  fades.forEach((op, k) => { const a = Math.round(k * E / 4), b = Math.round((k + 1) * E / 4);
    body += `<g opacity="${op}">${stem(piece(a, b))}</g><g opacity="${op}">${stem(piece(N - b, N - a))}</g>`; });
  return { back: body + drapes + back, front: frontPaths.map(stem).join('') + front };
}

// five sets of specs, with edge positions as fractions
const VSETS = {
  1: [{ from: ['top', .45], to: ['right', .65], seed: 11, in: 7 }, { from: ['bottom', .3], to: ['left', .8], seed: 12, out: 16, sag: true, drapes: 1 }],
  2: [{ from: ['left', .3], to: ['top', .45], seed: 21, out: 18, in: 7 }, { from: ['right', .45], to: ['bottom', .7], seed: 22, sag: true, drapes: 2 }],
  3: [{ from: ['top', .16], to: ['top', .9], seed: 31, in: 7 }, { from: ['right', .7], to: ['bottom', .75], seed: 32, sag: true, drapes: 1 }],
  4: [{ from: ['top', .78], to: ['bottom', .86], seed: 41, in: 8, sag: true, drapes: 1 }, { from: ['top', .2], to: ['top', .52], seed: 42, in: 6 }],
  5: [{ from: ['bottom', .92], to: ['bottom', .1], seed: 51, sag: true, drapes: 3, out: 22, in: 8 }, { from: ['top', .66], to: ['right', .32], seed: 52, in: 6 }],
};
// returns { back, front } svg strings for a w x h element (placed at its top-left, overflow visible)
function vinesFor(w, h, set = rndi(1, 5)) {
  let back = '', front = '';
  for (const spec of VSETS[set]) {
    const edgeLen = e => (e === 'top' || e === 'bottom') ? w : h;
    // keep both ends away from the corners (rounded corners and header icons) so they always tuck in behind flat panel
    const clampE = (e, f) => Math.min(.88, Math.max(.12, f)) * edgeLen(e);
    const sp = { ...spec, from: [spec.from[0], clampE(spec.from[0], spec.from[1])], to: [spec.to[0], clampE(spec.to[0], spec.to[1])] };
    const v = vineSVG(sp, [0, 0, w, h]); back += v.back; front += v.front;
  }
  return { back: `<svg class="wv back" style="left:0;top:0">${back}</svg>`, front: `<svg class="wv front" style="left:0;top:0">${front}</svg>` };
}
// a single hand-placed vine on a stage rectangle
function vineRect(spec, rect) { const v = vineSVG(spec, rect); return { back: `<svg class="wv back">${v.back}</svg>`, front: `<svg class="wv front">${v.front}</svg>` }; }
