// Voxel icon models for Build a Terrarium.
// Each model returns { voxels: Map("x,y,z" -> "#rrggbb"), view: { rx, ry } }.
// x = right, y = up, z = toward the camera. Colours are sRGB hex.

function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const parse = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = parse(a), B = parse(b); return hex(...A.map((v, i) => v + (B[i] - v) * t)); };
const shade = (c, k) => hex(...parse(c).map(v => v * k));
function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return hex(f(0) * 255, f(8) * 255, f(4) * 255);
}

class Grid {
  constructor(seed = 1) { this.v = new Map(); this.r = rng(seed); }
  set(x, y, z, c) { this.v.set(`${x},${y},${z}`, c); }
  has(x, y, z) { return this.v.has(`${x},${y},${z}`); }
  jitter(c, amt = .05) { return shade(c, 1 - amt / 2 + this.r() * amt); }
}

// ---------------------------------------------------------------- clovers (server luck tiers)
function clover(tier) {
  const g = new Grid(7 + tier), N = 24, cx = 12, cy = 11;
  const leaves = [45, 135, 225, 315].map(a => { const t = a * Math.PI / 180; return { d: [Math.cos(t), Math.sin(t)], p: [-Math.sin(t), Math.cos(t)], a }; });
  const inLeaf = (px, py) => {
    for (const L of leaves) {
      for (const s of [-1, 1]) {
        const ox = cx + L.d[0] * 6.4 + L.p[0] * 2.8 * s, oy = cy + L.d[1] * 6.4 + L.p[1] * 2.8 * s;
        if ((px - ox) ** 2 + (py - oy) ** 2 <= 3.35 ** 2) return L;
      }
      const t = (px - cx) * L.d[0] + (py - cy) * L.d[1], q = Math.abs((px - cx) * L.p[0] + (py - cy) * L.p[1]);
      if (t > -0.8 && t < 6 && q < 0.9 + t * 0.62) return L;
    }
    return null;
  };
  const inLeafRaw = inLeaf;
  const inLeafGap = (px, py) => {                 // notches between neighbouring leaves
    const dx = Math.abs(px - cx), dy = Math.abs(py - cy);
    if (Math.hypot(dx, dy) > 2.6 && (dx < 0.75 || dy < 0.75)) return null;
    return inLeafRaw(px, py);
  };
  const isStem = (px, py) => py > cy + 1 && py <= cy + 12 && Math.abs(px - (cx + (py - cy) * 0.28)) < 1.1;
  const pal = [
    { c: '#d2ff6e', t: '#35d21c', vein: '#3cb91e', edge: '#1f8e12', stem: '#2f9e1a' },
    { c: '#fff27a', t: '#ff8f12', vein: '#f59a1a', edge: '#d9560c', stem: '#d97a12' },
    null][tier];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const L = inLeafGap(px + .5, py + .5), stem = !L && isStem(px + .5, py + .5);
    if (!L && !stem) continue;
    const dist = Math.hypot(px + .5 - cx, py + .5 - cy) / 10;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !inLeafGap(px + .5 + dx, py + .5 + dy) && !isStem(px + .5 + dx, py + .5 + dy));
    let col;
    if (stem) col = pal ? pal.stem : hsl(140, .7, .38);
    else {
      const q = Math.abs((px + .5 - cx) * L.p[0] + (py + .5 - cy) * L.p[1]);
      const vein = q < .6 && dist > .08 && dist < .5;
      if (pal) col = edge ? pal.edge : vein ? pal.vein : mix(pal.c, pal.t, Math.min(1, dist * 1.05));
      else {
        const hue = Math.max(0, Math.min(1, (px + py - 9) / 26)) * 285;
        const base = hsl(hue, 1, .6 - dist * .08);
        col = edge ? shade(base, .72) : vein ? shade(base, .82) : base;
      }
    }
    const y = N - 1 - py, depth = stem ? 3 : dist < .25 ? 7 : dist > .9 ? 4 : 5 + (dist < .5 ? 1 : 0);
    for (let z = 0; z < depth; z++) g.set(px, y, z - Math.floor(depth / 2), g.jitter(z === depth - 1 && !stem ? shade(col, 1.06) : col, .06));
  }
  return { voxels: g.v, view: { rx: .52, ry: -.62 } };
}

// ---------------------------------------------------------------- cash stacks (currency packs)
function bill(g, ox, oy, oz, rot, layer, top) {
  const W = rot ? 6 : 12, D = rot ? 12 : 6;
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    const u = rot ? z : x, v = rot ? x : z;
    const border = u === 0 || u === 11 || v === 0 || v === 5;
    const emblem = (u - 5.5) ** 2 + (v - 2.5) ** 2 < 2.6;
    let c;
    if (!top && border) c = layer % 2 ? '#dff7c4' : '#9ad873';             // paper edges down the side
    else c = border ? '#34a826' : emblem ? '#c4f79a' : '#62d93c';
    g.set(ox + x, oy, oz + z, g.jitter(c, .04));
  }
}
function stack(g, ox, oy, oz, n, band, rot = 0) {
  for (let i = 0; i < n; i++) {
    const jx = Math.round((g.r() - .5) * 1.2), jz = Math.round((g.r() - .5) * 1.2);
    bill(g, ox + (i ? jx : 0), oy + i, oz + (i ? jz : 0), rot, i, i === n - 1);
  }
  if (band) {
    // a gold paper band wrapped around the middle of the stack: two side walls plus a strip over the top
    const L = rot ? 6 : 6;                       // the band always crosses the bill's short side
    for (let k = -1; k <= L; k++) for (let b = 0; b < 2; b++) {
      const at = (y) => { const x = ox + (rot ? k : 5 + b), z = oz + (rot ? 5 + b : k); g.set(x, y, z, b ? '#f2b21e' : '#ffe06a'); };
      if (k === -1 || k === L) for (let i = 0; i <= n; i++) at(oy + i);
      else at(oy + n);
    }
  }
}
function cash(tier) {
  const g = new Grid(20 + tier);
  if (tier === 0) stack(g, 0, 0, 0, 3, false);
  if (tier === 1) stack(g, 0, 0, 0, 6, true);
  if (tier === 2) { stack(g, 0, 0, 0, 7, true); stack(g, 13, 0, 1, 5, true); }
  if (tier === 3) {
    stack(g, 0, 0, 0, 6, true); stack(g, 13, 0, 0, 6, true); stack(g, 0, 0, 7, 6, true); stack(g, 13, 0, 7, 6, true);
    stack(g, 6, 7, 3, 5, true);
  }
  return { voxels: g.v, view: { rx: .55, ry: -.5 } };
}

// ---------------------------------------------------------------- bioactivity seedling
function seedling() {
  const g = new Grid(31);
  for (let x = 0; x < 13; x++) for (let z = 0; z < 13; z++) for (let y = 0; y < 5; y++) {
    if ((x - 6) ** 2 / 40 + (z - 6) ** 2 / 40 + (y + .5) ** 2 / 25 > 1) continue;
    const top = !((x - 6) ** 2 / 40 + (z - 6) ** 2 / 40 + (y + 1.5) ** 2 / 25 <= 1);
    g.set(x, y, z, g.jitter(top ? (g.r() < .25 ? '#5a3a1e' : '#7a5230') : '#8f6038', .12));
  }
  for (let y = 4; y < 11; y++) g.set(6, y, 6, g.jitter('#4fbf2a', .06));
  const leaf = (cx, cy, dir) => {
    for (let x = -5; x <= 5; x++) for (let y = -3; y <= 3; y++) {
      const lx = x * dir, t = (lx + 1) / 6;
      if (lx < 0 || y * y > (3.2 * Math.sin(Math.PI * Math.min(1, t))) ** 2 * .45) continue;
      for (let z = 5; z <= 7; z++) {
        if (z !== 6 && (y * y > 1 || lx > 4)) continue;
        g.set(cx + x, cy + y + Math.round(lx * .35), z, g.jitter(y === 0 ? '#58c92e' : mix('#9cf05a', '#3fb022', t), .05));
      }
    }
  };
  leaf(6, 11, -1); leaf(6, 12, 1);
  return { voxels: g.v, view: { rx: .32, ry: -.5 } };
}

// ---------------------------------------------------------------- event icons
function blob(g, spheres, colorAt) {
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const [x, y, z, r] of spheres) { mn = [Math.min(mn[0], x - r), Math.min(mn[1], y - r), Math.min(mn[2], z - r)]; mx = [Math.max(mx[0], x + r), Math.max(mx[1], y + r), Math.max(mx[2], z + r)]; }
  for (let x = Math.floor(mn[0]); x <= mx[0]; x++) for (let y = Math.floor(mn[1]); y <= mx[1]; y++) for (let z = Math.floor(mn[2]); z <= mx[2]; z++)
    if (spheres.some(([sx, sy, sz, r]) => (x + .5 - sx) ** 2 + (y + .5 - sy) ** 2 + (z + .5 - sz) ** 2 <= r * r)) g.set(x, y, z, colorAt(x, y, z));
}
function toxicRain() {
  const g = new Grid(41);
  blob(g, [[6, 9, 4, 4], [11.5, 10, 4, 4.6], [16.5, 9, 4, 3.8], [9, 12.5, 4, 3.6], [13.5, 13, 4, 3.3]],
    (x, y) => g.jitter(mix('#3d8a26', '#b4f266', Math.min(1, Math.max(0, (y - 6) / 10))), .08));
  for (const [x, y, z] of [[4, 1, 6], [10, -1, 6], [16, 1, 5], [7, -5, 6], [13, -6, 6]]) {
    for (const zz of [z, z + 1]) {
      g.set(x, y, zz, '#8fe010'); g.set(x + 1, y, zz, '#8fe010');
      g.set(x, y + 1, zz, '#b4ff1e'); g.set(x + 1, y + 1, zz, '#a8f418');
      g.set(x, y + 2, zz, '#d2ff5e');
      g.set(x, y + 3, zz, '#ecffb0');
    }
  }
  return { voxels: g.v, view: { rx: .45, ry: -.6 } };
}
function nightTime() {
  const g = new Grid(51);
  for (let x = 0; x < 18; x++) for (let y = 0; y < 20; y++) {
    const inA = (x + .5 - 8) ** 2 + (y + .5 - 11) ** 2 <= 7.6 ** 2, inB = (x + .5 - 11.5) ** 2 + (y + .5 - 13) ** 2 <= 6.6 ** 2;
    if (!inA || inB) continue;
    for (let z = 0; z < 7; z++) g.set(x, y, z, g.jitter(mix('#fff27a', '#ffb81e', Math.min(1, (x + 20 - y) / 30)), .05));
  }
  blob(g, [[11, 4, 6, 3.2], [15, 5, 6, 3.8], [19, 4, 6, 2.8]], (x, y) => g.jitter(mix('#3a4a92', '#7488d8', Math.min(1, Math.max(0, (y - 1) / 7))), .06));
  for (const [sx, sy] of [[19, 16], [3, 19]]) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) g.set(sx + dx, sy + dy, 1, '#fff27a');
  return { voxels: g.v, view: { rx: .45, ry: -.6 } };
}

function clearDay() {
  const g = new Grid(71), c = 11;
  for (let x = 0; x < 23; x++) for (let y = 0; y < 23; y++) {
    const d = Math.hypot(x + .5 - c - .5, y + .5 - c - .5), a = Math.atan2(y - c, x - c), ray = (Math.cos(a * 8) > .55) && d < 11.2 && d > 7.4;
    if (d <= 6.6) for (let z = 0; z < 8; z++) g.set(x, y, z, g.jitter(mix('#ffd23a', '#fff6a0', Math.min(1, Math.max(0, (y - 4) / 13))), .05));
    else if (ray) for (let z = 1; z < 7; z++) g.set(x, y, z, g.jitter(mix('#ff9a1a', '#ffc83a', (d - 7.4) / 4), .05));
  }
  return { voxels: g.v, view: { rx: .45, ry: -.6 } };
}
function snowfall() {
  const g = new Grid(72);
  blob(g, [[6, 13, 5, 4], [11.5, 14.5, 5, 5], [17, 13, 5, 3.8], [9, 10.5, 5, 3.6], [14, 10.5, 5, 3.5]],
    (x, y) => g.jitter(mix('#b8d4ee', '#ffffff', Math.min(1, Math.max(0, (y - 7) / 10))), .05));
  for (const [x, y] of [[5, 3], [11, 1], [17, 4], [8, -3], [14, -2]]) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) g.set(x + dx, y + dy, 5, dx || dy ? '#d8f0ff' : '#ffffff');
  return { voxels: g.v, view: { rx: .45, ry: -.6 } };
}
function blossom() {
  const g = new Grid(73), c = 10;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2, px = c + Math.cos(a) * 5.4, py = c - Math.sin(a) * 5.4;
    ball(g, px, py, 2.5, 3.6, (x, y) => g.jitter(mix('#ff7ab8', '#ffd0e6', Math.min(1, Math.hypot(x - c, y - c) / 9)), .05)); }
  ball(g, c, c, 4, 2.6, () => g.jitter('#ffd23a', .08));
  for (const [x, y] of [[c - 1, c + 1], [c + 1, c], [c, c - 1]]) g.set(x, y, 7, '#fff3a0');
  return { voxels: g.v, view: { rx: .45, ry: -.55 } };
}

// ---------------------------------------------------------------- helpers for chunky shapes
function ball(g, cx, cy, cz, r, colorAt) {
  for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++)
    if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 + (z + .5 - cz) ** 2 <= r * r) g.set(x, y, z, colorAt(x, y, z));
}
function mask(g, rows, colors, depth = 3, z0 = 0) {
  const H = rows.length;
  rows.forEach((row, py) => [...row].forEach((ch, px) => {
    if (ch === '.' || ch === ' ') return;
    const d = typeof depth === 'function' ? depth(ch) : depth;
    for (let z = 0; z < d; z++) g.set(px, H - 1 - py, z0 + z, g.jitter(colors[ch], .05));
  }));
}

// ---------------------------------------------------------------- Shillings coin (embossed leaf)
function shilling() {
  const g = new Grid(61), R = 9.2;
  for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
    const d = Math.hypot(x + .5, y + .5);
    if (d > R) continue;
    const rim = d > R - 1.6;
    for (let z = 0; z < 3; z++) g.set(x, y, z, g.jitter(rim ? mix('#ffd84a', '#d98c12', (y + 10) / -20 + .5) : mix('#ffe46a', '#f2a91e', Math.min(1, Math.max(0, (d + y * .4) / 12))), .04));
  }
  // raised leaf emblem on the face
  for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
    const u = (x + y) / Math.SQRT2, v = (x - y) / Math.SQRT2;        // leaf axis on the diagonal
    const inLeaf = Math.abs(v) <= 3.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 6) / 12)));
    if (!inLeaf || Math.abs(u) > 6) continue;
    g.set(x, y, 3, Math.abs(v) < .8 ? '#e39a18' : g.jitter('#fff1a8', .04));
  }
  return { voxels: g.v, view: { rx: .18, ry: -.5 } };
}
function coinFlat(g, cx, cy, cz, layer) {
  for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
    const d = Math.hypot(x + .5, z + .5);
    if (d > 4.9) continue;
    g.set(cx + x, cy, cz + z, g.jitter(d > 3.7 ? (layer % 2 ? '#e8a81e' : '#f5bf2a') : '#ffd84a', .04));
  }
}
function coinStack(g, cx, cy, cz, n) { for (let i = 0; i < n; i++) coinFlat(g, cx + Math.round((g.r() - .5) * .9), cy + i, cz + Math.round((g.r() - .5) * .9), i); }
function coins(tier) {
  const g = new Grid(70 + tier);
  if (tier === 0) { coinStack(g, 0, 0, 0, 3); }
  if (tier === 1) { coinStack(g, 0, 0, 0, 6); coinStack(g, 11, 0, 2, 3); }
  if (tier === 2) { coinStack(g, 0, 0, 0, 8); coinStack(g, 11, 0, -1, 5); coinStack(g, 5, 0, 10, 4); }
  if (tier === 3) {
    coinStack(g, 0, 0, 0, 10); coinStack(g, 11, 0, 0, 8); coinStack(g, 0, 0, 11, 6); coinStack(g, 11, 0, 11, 7); coinStack(g, 22, 0, 5, 5);
    coinStack(g, 5, 10, 5, 3);
  }
  return { voxels: g.v, view: { rx: .5, ry: -.55 } };
}

// ---------------------------------------------------------------- VIP crown, egg, terrarium tank
function crown() {
  const g = new Grid(81);
  mask(g, [
    '..X.......X.......X..',
    '.XXX.....XXX.....XXX.',
    '.XXXX...XXXXX...XXXX.',
    '.XXXXX.XXXXXXX.XXXXX.',
    '.XXXXXXXXXXXXXXXXXXX.',
    '.XXXXXXXXXXXXXXXXXXX.',
    '.HHHHHHHHHHHHHHHHHHH.',
    '.HHRRHHHHHBBHHHHHGGH.',
    '.HHRRHHHHHBBHHHHHGGH.',
    '.HHHHHHHHHHHHHHHHHHH.',
    '..LLLLLLLLLLLLLLLLL..',
  ], { X: '#ffd23a', H: '#f2a91e', L: '#c9780f', R: '#ff4a5e', B: '#4ab8ff', G: '#5fe04a' }, ch => 'RBG'.includes(ch) ? 4 : 3);
  for (const x of [2, 10, 18]) g.set(x, 11, 1, '#fff6c8');   // bright tips
  return { voxels: g.v, view: { rx: .22, ry: -.4 } };
}
function egg() {
  const g = new Grid(91);
  ball(g, 0, 0, 0, 1, () => '#000'); g.v.clear();
  for (let x = -7; x <= 7; x++) for (let y = -9; y <= 11; y++) for (let z = -7; z <= 7; z++) {
    const yy = y > 0 ? y / 10.5 : y / 8.5;
    if ((x + .5) ** 2 / 42 + yy * yy + (z + .5) ** 2 / 42 > 1) continue;
    const speck = g.r() < .07;
    g.set(x, y, z, speck ? g.jitter('#7fb865', .1) : g.jitter(mix('#fff8e6', '#e6d7b4', (1 - y / 11) / 2), .03));
  }
  return { voxels: g.v, view: { rx: .2, ry: -.5 } };
}
function tank() {
  const g = new Grid(101), W = 18, D = 12, H = 14;
  const glass = (x, y, z) => g.set(x, y, z, g.jitter(y === H - 1 ? '#e6f8ff' : '#a9ddf2', .03));
  for (let x = 0; x < W; x++) for (const [y, z] of [[0, 0], [0, D - 1], [H - 1, 0], [H - 1, D - 1]]) glass(x, y, z);
  for (let z = 0; z < D; z++) for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) glass(x, y, z);
  for (let y = 0; y < H; y++) for (const [x, z] of [[0, 0], [W - 1, 0], [0, D - 1], [W - 1, D - 1]]) glass(x, y, z);
  const layers = [['#d4733a', '#b85a28'], ['#9aa0a6', '#c2c6ca'], ['#3a3f46', '#3a3f46'], ['#6b4526', '#5a3a1f'], ['#6b4526', '#7a4f2c'], ['#5fbf2e', '#7fd83e']];
  layers.forEach(([a, b], y) => { for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) g.set(x, y + 1, z, g.r() < .5 ? a : b); });
  for (let y = 7; y < 11; y++) g.set(6, y, 5, '#3f9a1f');                         // a little plant
  for (const [x, y] of [[5, 10], [7, 10], [4, 9], [8, 9], [6, 11]]) g.set(x, y, 5, '#7fd83e');
  ball(g, 12.5, 7.6, 7, 2.2, () => g.jitter('#8d949a', .1));                       // mossy rock
  for (let x = 11; x < 15; x++) for (let z = 6; z < 9; z++) g.set(x, 9, z, '#5fbf2e');
  return { voxels: g.v, view: { rx: .38, ry: -.55 } };
}

// ---------------------------------------------------------------- terrarium building layers (all the same slab size)
function slab(type) {
  const g = new Grid(200 + type.length * 7), N = 10;
  const fill = (h, colorAt) => { for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) for (let y = 0; y < h; y++) g.set(x, y, z, colorAt(x, y, z)); };
  const pick = arr => arr[Math.floor(g.r() * arr.length)];
  if (type === 'clay') {
    fill(1, () => '#7a3a18');
    const clayBall = (cx, cy, cz, r) => { const base = pick(['#e0803f', '#d4733a', '#ea8f4a', '#c86a32']);
      ball(g, cx, cy, cz, r, (x, y, z) => (y + .5 - cy) > r * .45 && (x + .5 - cx) < 0 ? mix(base, '#ffd0a0', .45) : (y + .5 - cy) < -r * .3 ? shade(base, .82) : base); };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) clayBall(1.8 + i * 3.4, 2.5, 1.8 + j * 3.4, 1.5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) clayBall(3.5 + i * 3.4, 5.2, 3.5 + j * 3.4, 1.5);
  }
  if (type === 'pebbles') {
    fill(2, () => g.jitter('#7d8388', .08));
    for (let k = 0; k < 11; k++) ball(g, 1 + g.r() * 8, 2.6, 1 + g.r() * 8, 1.1 + g.r() * .9, () => g.jitter(pick(['#9aa0a6', '#c2c6ca', '#b8a58a', '#8d949a']), .04));
  }
  if (type === 'filter') {
    for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) g.set(x, Math.round(Math.sin(x * .7) * .4 + .4), z, (x + z) % 2 ? '#454b54' : '#5f6670');
    for (let y = 1; y < 4; y++) for (let x = 7; x < N; x++) g.set(x, y, N - 1 - (y - 1), (x + y) % 2 ? '#454b54' : '#5f6670');   // folded corner
  }
  if (type === 'charcoal') {
    fill(2, () => g.jitter('#26262b', .1));
    for (let k = 0; k < 14; k++) { const x = Math.floor(g.r() * 9), z = Math.floor(g.r() * 9); for (const [dx, dz] of [[0, 0], [1, 0], [0, 1]]) g.set(x + dx, 2 + (g.r() < .4 ? 1 : 0), z + dz, g.jitter(pick(['#3a3a40', '#2e2e34', '#4a4a52']), .06)); }
  }
  if (type === 'soil') {
    fill(4, (x, y) => g.jitter(g.r() < .14 ? '#8a5a32' : y === 3 ? '#5e3c20' : '#6b4526', .1));
    for (let k = 0; k < 8; k++) g.set(Math.floor(g.r() * N), 4, Math.floor(g.r() * N), '#5a3a1f');
  }
  if (type === 'litter') {
    fill(2, () => g.jitter('#5e3c20', .08));
    for (let k = 0; k < 16; k++) {
      const x = Math.floor(g.r() * 8), z = Math.floor(g.r() * 8), c = pick(['#c8742a', '#9a5a22', '#d8a23a', '#b0461e']);
      for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]]) if (g.r() < .85) g.set(x + dx, 2 + (k % 3 === 0 ? 1 : 0), z + dz, g.jitter(c, .05));
    }
  }
  if (type === 'moss') {
    fill(2, () => g.jitter('#5e3c20', .08));
    for (let k = 0; k < 10; k++) ball(g, 1 + g.r() * 8, 2.2, 1 + g.r() * 8, 1.4 + g.r() * 1.1, () => g.jitter(pick(['#5fbf2e', '#7fd83e', '#4aa826', '#8fe34a']), .05));
  }
  return { voxels: g.v, view: { rx: .5, ry: -.62 } };
}

// ---------------------------------------------------------------- decor
function fern() {
  const g = new Grid(301);
  ball(g, 6, 0, 6, 3.4, (x, y) => g.jitter(y > 0 ? '#5a3a1f' : '#6b4526', .1));
  const frond = (ang, len, lift) => {
    for (let i = 0; i < len; i++) {
      const t = i / len, x = 6 + Math.cos(ang) * i, z = 6 + Math.sin(ang) * i, y = 2 + Math.sin(t * Math.PI * .8) * lift;
      g.set(Math.round(x), Math.round(y), Math.round(z), '#3f9a1f');
      const w = Math.round(2.2 * (1 - t));
      for (let s = 1; s <= w; s++) for (const sg of [-1, 1]) g.set(Math.round(x - Math.sin(ang) * s * sg), Math.round(y - s * .3), Math.round(z + Math.cos(ang) * s * sg), g.jitter(mix('#8fe34a', '#4aa826', t), .05));
    }
  };
  [0, 1.3, 2.5, 3.8, 5.0].forEach((a, i) => frond(a, 7 + (i % 2) * 2, 6 + (i % 3)));
  return { voxels: g.v, view: { rx: .35, ry: -.5 } };
}
function mossyRock() {
  const g = new Grid(311);
  blob(g, [[6, 3, 6, 4.4], [9.5, 2.4, 7, 3.2], [3.5, 2, 5, 2.8]], (x, y) => g.jitter(mix('#6e757c', '#a7aeb4', Math.min(1, y / 7)), .08));
  const top = new Map();
  for (const k of g.v.keys()) { const [x, y, z] = k.split(',').map(Number); if (!top.has(x + ',' + z) || top.get(x + ',' + z) < y) top.set(x + ',' + z, y); }
  for (const [k, y] of top) { const [x, z] = k.split(',').map(Number); if (y > 4 || g.r() < .35) g.set(x, y, z, g.jitter(g.r() < .5 ? '#5fbf2e' : '#7fd83e', .05)); }
  return { voxels: g.v, view: { rx: .35, ry: -.5 } };
}
function branch() {
  const g = new Grid(321);
  for (let i = 0; i < 20; i++) { const x = i, y = Math.round(2 + Math.sin(i / 4) * 1.5 + i * .18); ball(g, x, y, 4, 1.7 - i * .03, () => g.jitter(g.r() < .2 ? '#6a4222' : '#8a5a32', .08)); }
  for (let i = 0; i < 6; i++) g.set(12 + Math.round(i * .5), 5 + i, 4, '#7a4f2c');                  // twig
  for (const [x, y] of [[14, 11], [15, 11], [14, 12], [16, 10]]) g.set(x, y, 4, '#7fd83e');
  for (let i = 2; i < 9; i++) g.set(i, Math.round(2 + Math.sin(i / 4) * 1.5 + i * .18) + 2, 4 - (i % 2), '#5fbf2e'); // moss strip
  return { voxels: g.v, view: { rx: .3, ry: -.45 } };
}
function mushroom() {
  const g = new Grid(331);
  for (let y = 0; y < 6; y++) for (const [x, z] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.set(x + 5, y, z + 5, g.jitter('#f3ead6', .04));
  for (let x = -1; x <= 12; x++) for (let z = -1; z <= 12; z++) for (let y = 5; y <= 10; y++) {
    const dx = x + .5 - 6, dz = z + .5 - 6, dy = y - 5;
    if ((dx * dx + dz * dz) / 36 + (dy * dy) / 25 > 1 || dy < 0) continue;
    g.set(x, y, z, g.r() < .1 && dy > 1 ? '#fff6ea' : g.jitter(mix('#ff5a4a', '#c8281e', 1 - dy / 5), .04));
  }
  for (let y = 0; y < 3; y++) for (const [x, z] of [[10, 9], [10, 10]]) g.set(x, y, z, '#f3ead6');       // small second mushroom
  ball(g, 10.5, 3.5, 9.5, 1.9, (x, y) => y >= 3 ? '#ff6a4a' : '#e2402e');
  return { voxels: g.v, view: { rx: .3, ry: -.5 } };
}


function satchel() {
  const g = new Grid(341), W = 14, H = 10, D = 6;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    const corner = (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
    if (corner) continue;
    g.set(x, y, z, g.jitter(y < 2 ? '#8a5a2e' : '#b0773c', .06));
  }
  for (let x = 1; x < W - 1; x++) for (let y = 5; y < H + 1; y++) g.set(x, y, D, g.jitter(y === 5 ? '#6e4420' : '#9a6632', .05));    // flap
  for (const [x, y] of [[6, 6], [7, 6], [6, 5], [7, 5]]) g.set(x, y, D + 1, '#ffd23a');                                          // buckle
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = Math.round(1 + t * 11), y = Math.round(H + 1 + Math.sin(t * Math.PI) * 6); g.set(x, y, 2, '#6e4420'); g.set(x, y, 3, '#6e4420'); } // strap
  for (const [x, y] of [[2, 3], [3, 3], [2, 4]]) g.set(x, y, D, '#7fd83e');                                                     // leaf patch
  return { voxels: g.v, view: { rx: .28, ry: -.5 } };
}

// ---------------------------------------------------------------- the in-game terrarium (from the reference screenshot)
// Tall tank: dark studded frame, blue glass, rocky back wall, soil, black vent strip with a centre latch,
// and a lower compartment with white pebbles. Glass voxels are drawn see-through.
function terrarium() {
  const g = new Grid(113), glass = new Map(), W = 16, D = 12, H = 21;
  const F = '#2a2e36', F2 = '#1d2027';
  const frame = (x, y, z) => g.set(x, y, z, g.jitter(y < 2 ? F2 : F, .05));
  const gl = (x, y, z, c) => glass.set(`${x},${y},${z}`, c);
  // base plinth, 2 high and one wider on every side
  for (let x = -1; x <= W; x++) for (let z = -1; z <= D; z++) for (let y = 0; y < 2; y++) frame(x, y, z);
  // corner posts + top rim + the top cross bar
  for (let y = 2; y < H; y++) for (const [x, z] of [[0, 0], [W - 1, 0], [0, D - 1], [W - 1, D - 1]]) frame(x, y, z);
  for (let x = -1; x <= W; x++) for (const z of [-1, D]) frame(x, H, z);
  for (let z = -1; z <= D; z++) for (const x of [-1, W]) frame(x, H, z);
  for (let x = 0; x < W; x++) frame(x, H, 4);
  // lower compartment: dark gravel with white pebbles, behind the glass
  for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) for (let y = 2; y < 5; y++)
    g.set(x, y, z, y === 4 && g.r() < .12 ? g.jitter('#e9ecef', .05) : g.jitter(y === 4 ? '#3d4550' : '#323841', .08));
  // black vent strip across the front, with lighter slots and the centre latch
  for (let x = 0; x < W; x++) for (let y = 5; y < 7; y++) for (let z = 1; z < D; z++) frame(x, y, z);
  for (let x = 1; x < W - 1; x += 2) if (x < 6 || x > 9) g.set(x, 5, D - 1, '#6b7482');
  for (let x = 6; x < 10; x++) { frame(x, 7, D - 1); frame(x, 7, D - 2); }
  // soil: slopes up toward the back wall
  for (let x = 1; x < W - 1; x++) for (let z = 1; z < D - 1; z++) {
    const top = 7 + Math.round((D - 1 - z) * .38 + (g.r() < .3 ? 1 : 0));
    for (let y = 7; y <= top; y++) g.set(x, y, z, g.jitter(y === top ? '#4a4a55' : '#3b3a44', .08));
  }
  // rocky back wall with ledges
  for (let x = 1; x < W - 1; x++) for (let y = 8; y < H - 1; y++) {
    const depth = 1 + Math.round(1.2 + Math.sin(x * .9 + y * .45) * .9 + Math.sin(y * 1.3 - x * .3) * .6);
    for (let z = 1; z <= depth; z++) g.set(x, y, z, g.jitter(mix('#a77a55', '#7a5a42', (z - 1) / 3 + (g.r() - .5) * .3), .07));
  }
  // a bit of life so it reads as a terrarium at icon size: moss, a fern and a white pebble
  for (let x = 2; x < W - 2; x++) for (let z = 4; z < D - 2; z++) if (Math.sin(x * .8) + Math.cos(z * 1.1) > .7) {
    let y = H; while (y > 7 && !g.has(x, y, z)) y--; if (!g.has(x, y + 1, z)) g.set(x, y + 1, z, g.jitter('#63b23c', .1));
  }
  const fx = 4, fz = 6; let fy = 7; while (g.has(fx, fy + 1, fz)) fy++;
  for (let i = 1; i < 5; i++) g.set(fx, fy + i, fz, '#3f8f2a');
  for (const [dx, dy, dz] of [[-1, 4, 0], [1, 4, 0], [-2, 3, 0], [2, 3, 0], [0, 5, 0], [0, 4, -1], [0, 4, 1], [-1, 2, 1], [1, 2, -1]]) g.set(fx + dx, fy + dy, fz + dz, g.jitter('#6cc43f', .08));
  // glass panes: front, both sides, top; a couple of lighter diagonal glints on the front
  for (let x = 1; x < W - 1; x++) for (let y = 2; y < H; y++) if (!g.has(x, y, D - 1)) {
    const glint = ((x + y) % 11 === 0) || ((x + y) % 11 === 1 && y > 12);
    gl(x, y, D - 1, glint ? '#f2fbff' : '#bfe2fb');
  }
  for (let z = 1; z < D - 1; z++) for (let y = 2; y < H; y++) for (const x of [0, W - 1]) if (!g.has(x, y, z)) gl(x, y, z, '#bfe2fb');
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if (!g.has(x, H, z)) gl(x, H, z, '#c5e4fa');
  return { voxels: g.v, glass, view: { rx: .32, ry: -.58 } };
}

// ---------------------------------------------------------------- eggs (same shape, one surface per type)
// Moss is modelled from the reference: stacked stone blocks, moss spilling over the top, tiny mushrooms.
function eggShape(fn, seed) {
  const g = new Grid(seed), inside = (x, y, z) => { const yy = y > 0 ? y / 11.5 : y / 9; return (x + .5) ** 2 / 56 + yy * yy + (z + .5) ** 2 / 56 <= 1; };
  const cells = [];
  for (let x = -8; x <= 8; x++) for (let y = -9; y <= 12; y++) for (let z = -8; z <= 8; z++) if (inside(x, y, z)) cells.push([x, y, z]);
  const surf = (x, y, z) => !inside(x + 1, y, z) || !inside(x - 1, y, z) || !inside(x, y + 1, z) || !inside(x, y - 1, z) || !inside(x, y, z + 1) || !inside(x, y, z - 1);
  for (const [x, y, z] of cells) g.set(x, y, z, fn(g, x, y, z, surf(x, y, z)));
  return { g, inside };
}
const cellHash = (x, y, z, s = 2) => { const a = Math.floor(x / s), b = Math.floor(y / s), c = Math.floor(z / s); const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); };
const wave = (x, y, z, k = 1) => Math.sin(x * .9 * k + z * .5) * .5 + Math.sin(z * .8 * k - y * .45) * .5 + Math.sin(y * .7 * k + x * .35) * .35;

function eggMoss() {
  const STONE = ['#8e877b', '#a29a89', '#77716a', '#b0a58e', '#857a6b', '#6a655d', '#9a8f7c'];
  const { g, inside } = eggShape((g, x, y, z) => {
    const moss = wave(x, y, z) + y / 7 > .55 || (wave(x * 1.7, y, z * 1.7) > 1.05);
    if (moss) return g.jitter(g.r() < .4 ? '#56852c' : g.r() < .5 ? '#6f9a38' : '#86ad45', .1);
    return g.jitter(STONE[Math.floor(cellHash(x, y, z, 2) * STONE.length)], .07);
  }, 131);
  // moss spills outward from the top as a soft layer, with a few drips
  for (const [k] of [...g.v]) { const [x, y, z] = k.split(',').map(Number);
    if (wave(x, y, z) + y / 7 > .8 && !inside(x, y + 1, z) && !g.has(x, y + 1, z) && g.r() < .75) g.set(x, y + 1, z, g.jitter(g.r() < .5 ? '#9cc454' : '#78a53e', .08)); }
  // three tiny mushrooms
  for (const [x, z] of [[-3, 3], [3, 4], [0, -3]]) {
    let yy = 16; while (yy > -10 && !g.has(x, yy, z)) yy--;
    g.set(x, yy + 1, z, '#efe3c6');
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx * dz === 0) g.set(x + dx, yy + 2, z + dz, g.jitter('#c89b6a', .06));
    g.set(x, yy + 3, z, '#b8875a');
  }
  return { voxels: g.v, view: { rx: .18, ry: -.5 } };
}
// ---- helpers shared by the redesigned eggs and the gear
const topY = (inside, x, z) => { for (let y = 14; y > -12; y--) if (inside(x, y, z)) return y; return null; };
const frontZ = (inside, x, y) => { for (let z = 10; z > -10; z--) if (inside(x, y, z)) return z; return null; };
const arcOf = (x, z) => Math.atan2(z, x);                       // angle round the egg's vertical axis
const arcDist = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const EGG_VIEW = { rx: .18, ry: -.5 };

// Pebble: river stones laid like brickwork, white quartz veins and a tiny cairn on top.
function eggPebble() {
  const STONE = ['#8d98a0', '#aab4b8', '#76838c', '#bfc7c8', '#8396a3', '#9fabae', '#69767e'];
  const { g, inside } = eggShape((g, x, y, z) => {
    const row = Math.floor(y / 3), off = (row & 1) ? 1 : 0, cx = Math.floor((x + off + 9) / 3), cz = Math.floor((z + off + 9) / 3);
    const vein = Math.abs(Math.sin(x * .55 + y * .35) + Math.sin(z * .5 - y * .6)) < .13 && y > -6;
    if (vein) return g.jitter('#f1f4ef', .04);
    const edge = (((x + off) % 3) + 3) % 3 === 0 || (((z + off) % 3) + 3) % 3 === 0 || ((y % 3) + 3) % 3 === 0;
    const base = STONE[Math.floor(cellHash(cx, row, cz, 1) * STONE.length)];
    return g.jitter(edge ? shade(base, .86) : mix(base, '#e6eaea', Math.max(0, y) / 40), .05);
  }, 141);
  const ty = topY(inside, 0, 0);
  const sizes = [[2, 2], [1, 2], [1, 1]]; let y0 = ty + 1;
  sizes.forEach(([r, h], i) => { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
    for (let dy = 0; dy < h; dy++) g.set(dx, y0 + dy, dz, g.jitter(STONE[(i * 2 + 3) % 7], .05)); } y0 += h; });
  g.set(-1, ty + 2, 3, '#f6f8f4'); g.set(3, ty + 1, -2, '#cfd6d6');
  return { voxels: g.v, view: EGG_VIEW };
}

// Fern: pale mint shell with three painted fronds and a curled fiddlehead on top.
function eggFern() {
  const fronds = [0.3, 2.4, 4.5];
  const { g, inside } = eggShape((g, x, y, z) => {
    const a = arcOf(x, z), base = mix('#d6f0b4', '#9ccf7a', (1 - (y + 9) / 21));
    for (const f of fronds) {
      const d = arcDist(a, f), r = Math.hypot(x, z), arc = d * r;
      const half = Math.max(0, 4.6 - Math.abs(y - 1) * .38);
      const leaflets = ((Math.abs(arc) * 1.0 + y * 1.0) % 3 + 3) % 3 < 1.8;
      if (Math.abs(arc) < .6 && y > -7 && y < 10) return g.jitter('#2f7d2c', .06);        // the rachis (stem)
      if (Math.abs(arc) < half && leaflets && y > -7 && y < 10) return g.jitter(mix('#4fa636', '#2c7a2a', Math.abs(arc) / 5), .08);
    }
    return g.jitter(base, .04);
  }, 151);
  const ty = topY(inside, 0, 0), curl = [[0, 0], [0, 1], [0, 2], [1, 3], [2, 3], [3, 2], [3, 1], [2, 0], [1, 0], [1, 1]];
  curl.forEach(([x, y], i) => { g.set(x - 1, ty + 1 + y, 0, g.jitter(i < 3 ? '#3a8c2f' : '#6fc24a', .06)); g.set(x - 1, ty + 1 + y, 1, g.jitter('#58ad3c', .06)); });
  for (const [x, z] of [[-4, 3], [4, -2], [-3, -4]]) { const y = topY(inside, x, z); if (y !== null) { g.set(x, y + 1, z, '#3a8c2f'); g.set(x, y + 2, z, '#6fc24a'); g.set(x + 1, y + 2, z, '#6fc24a'); } }
  return { voxels: g.v, view: EGG_VIEW };
}

// Amber: glossy honey resin, a fossil insect caught inside, a bright highlight and a slow sap drip.
function eggAmber() {
  const { g, inside } = eggShape((g, x, y, z, s) => {
    const swirl = Math.sin(y * .8 + Math.sin(x * .5 + z * .4) * 1.6);
    const base = mix('#ffe08a', '#e8801c', 1 - (y + 9) / 21);
    if (swirl > .8) return g.jitter(shade(base, .82), .04);
    if (swirl < -.85) return g.jitter(mix(base, '#fff1b8', .55), .04);
    return g.jitter(base, .035);
  }, 161);
  // the insect (front face, a little proud of the shell so it reads as sitting just beneath the glaze)
  const bug = ['..#.#..', '.#.#.#.', '..###..', '.#####.', '#.###.#', '..###..', '...#...'];
  bug.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') { const x = i - 3, y = 2 - j, z = frontZ(inside, x, y); if (z !== null) g.set(x, y, z, '#4a2810'); } }));
  for (const [x, y, c] of [[-3, 7, '#fff7d0'], [-2, 8, '#ffffff'], [-4, 6, '#fff3c0'], [-3, 8, '#fff7d0'], [-2, 7, '#fff3c0']]) { const z = frontZ(inside, x, y); if (z !== null) g.set(x, y, z, c); }
  for (const [x, len] of [[3, 7], [4, 5], [2, 3]]) for (let k = 0; k < len; k++) { const y = 7 - k, z = frontZ(inside, x, y); if (z !== null) g.set(x, y, z + 1, g.jitter('#f6b13a', .05)); }
  const z0 = frontZ(inside, 3, 0); if (z0 !== null) { g.set(3, 0, z0 + 1, '#f6b13a'); g.set(3, -1, z0 + 1, '#ffd36a'); }
  return { voxels: g.v, view: EGG_VIEW };
}

// Dusk: deep indigo night with a pale crescent moon, stars and a violet nebula band.
function eggDusk() {
  const { g, inside } = eggShape((g, x, y, z, s) => {
    const neb = wave(x * .8, y * .9, z * .8, .8);
    let c = mix('#a07be0', '#2b2260', 1 - (y + 9) / 21);
    if (neb > .85) c = mix(c, '#ff7fd2', .4); else if (neb < -.9) c = mix(c, '#5cc8ff', .22);
    return g.jitter(c, .045);
  }, 171);
  // crescent moon on the front face
  for (let y = -2; y <= 9; y++) for (let x = -7; x <= 7; x++) {
    const d1 = Math.hypot(x + .3, y - 3.5), d2 = Math.hypot(x - 1.9, y - 4.3);
    if (d1 <= 4.6 && d2 > 4.0) { const z = frontZ(inside, x, y); if (z !== null) g.set(x, y, z, g.jitter(d1 > 3.7 ? '#ffd86a' : '#fff0b0', .03)); }
  }
  const r = rng(77);
  for (let i = 0; i < 46; i++) { const x = Math.floor(r() * 16 - 8), y = Math.floor(r() * 21 - 9), z = frontZ(inside, x, y);
    if (r() < .55 && z !== null && !(Math.hypot(x, y - 3.5) < 5.4)) g.set(x, y, z, r() < .75 ? '#fff4c8' : '#8ff0ff'); }
  for (const [a, y] of [[1.2, 6], [2.2, 1], [3.6, 4], [4.8, 8], [5.5, -2], [0.2, 2]]) for (let z = 10; z >= -10; z--) { const x = Math.round(Math.cos(a) * 9), zz = Math.round(Math.sin(a) * 9); void zz;
    const xx = Math.round(Math.cos(a) * 7.4), zc = Math.round(Math.sin(a) * 7.4); if (inside(xx, y, zc)) { g.set(xx, y, zc, '#fff4c8'); break; } }
  return { voxels: g.v, view: { rx: .18, ry: -.38 } };
}

// Canopy: bark below, a leafy crown spilling over the top, red berries and one pink blossom.
function eggCanopy() {
  const BARK = ['#7a5230', '#8c6038', '#6a4628', '#94683f'];
  const { g, inside } = eggShape((g, x, y, z) => {
    const leaf = wave(x * 1.2, y, z * 1.2, 1.1) + y / 5 > 1.35;
    if (leaf) return g.jitter(g.r() < .35 ? '#2f8f34' : g.r() < .5 ? '#4cb143' : '#70c850', .1);
    const grain = Math.sin(x * 1.6 + Math.sin(y * .5) * 1.2 + z * 1.4) > .55;
    return g.jitter(BARK[Math.floor(cellHash(x, y * .3, z, 2) * BARK.length)], grain ? .16 : .06);
  }, 181);
  for (const [k] of [...g.v]) { const [x, y, z] = k.split(',').map(Number);
    if (wave(x * 1.2, y, z * 1.2, 1.1) + y / 5 > 1.5 && !inside(x, y + 1, z) && !g.has(x, y + 1, z) && g.r() < .8) g.set(x, y + 1, z, g.jitter(g.r() < .5 ? '#5cbc48' : '#86d65a', .08)); }
  for (const [x, z] of [[-4, 3], [3, 4], [5, -2], [-2, -5], [1, 5]]) { const y = topY(inside, x, z); if (y !== null) { g.set(x, y + 1, z, '#d83a35'); g.set(x, y + 2, z, '#ff6b5e'); } }
  const bz = topY(inside, 0, -1); if (bz !== null) { for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) g.set(dx, bz + 1, -1 + dz, '#ff9fc4'); g.set(0, bz + 1, -1, '#ffe14a'); g.set(0, bz + 2, -1, '#ffe14a'); }
  return { voxels: g.v, view: { rx: .2, ry: -.5 } };
}

// Primordial: black volcanic glass veined with glowing magma, crystal spikes and drifting embers.
function eggPrimordial() {
  const GLASS = ['#2b2126', '#392a31', '#1f171c', '#46323c'];
  const { g, inside } = eggShape((g, x, y, z) => {
    const crack = Math.abs(Math.sin(x * .7 + y * .5 + Math.sin(z * .5) * 1.2) + Math.sin(z * .6 - y * .8)) < .24;
    if (crack) { const h = cellHash(x, y, z, 1); return g.jitter(h < .3 ? '#ffe36a' : h < .7 ? '#ffa02a' : '#ee4d1c', .05); }
    return g.jitter(GLASS[Math.floor(cellHash(x, y, z, 2) * GLASS.length)], .08);
  }, 191);
  for (const [x, z, h] of [[-3, 2, 3], [2, -3, 2], [3, 3, 2], [-1, -1, 3], [-4, -2, 2]]) { const y = topY(inside, x, z); if (y === null) continue;
    for (let k = 1; k <= h; k++) g.set(x, y + k, z, g.jitter(k === h ? '#6a4a78' : '#2f2230', .06)); }
  const r = rng(5); for (let i = 0; i < 9; i++) g.set(Math.floor(r() * 12 - 6), 13 + Math.floor(r() * 3), Math.floor(r() * 12 - 6), r() < .5 ? '#ffb02a' : '#ff6a1a');
  return { voxels: g.v, view: EGG_VIEW };
}

// ---------------------------------------------------------------- settings cog (brushed steel, blue hub, little bolts)
function gear() {
  const g = new Grid(401), N = 32, c = 15.5, T = 8, TEETH = 8;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - c, dy = y - c, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const pitch = Math.PI * 2 / TEETH, t = ((a % pitch) + pitch) % pitch / pitch;
    const tooth = Math.abs(t - .5) < .27 - Math.max(0, r - 12.5) * .03;
    const R = 11.4 + (tooth ? 3.9 : 0);
    if (r > R || r < 4.3) continue;
    const light = (-dx - dy) / 24;
    let col = mix('#8e9aab', '#dfe7f0', Math.max(0, Math.min(1, .52 + light * .6)));
    if (r < 6.3) col = mix('#2f9fe0', '#9fe6ff', Math.max(0, Math.min(1, .5 + light)));
    else if (r < 7.3) col = shade(col, .72);
    else if (tooth && r > 13.2) col = mix(col, '#ffffff', .3);
    else if (r > 9.4 && r < 10.4 && !tooth) col = shade(col, .88);
    const d = r < 7.3 ? T + 1 : T;
    for (let z = 0; z < d; z++) g.set(x, y, z, g.jitter(z === d - 1 ? mix(col, '#ffffff', .08) : shade(col, .92 + z * .01), .03));
  }
  return { voxels: g.v, view: { rx: .42, ry: -.52 } };
}

// ---------------------------------------------------------------- Field Guide: a green field book with a gold beetle
function fieldGuide() {
  const g = new Grid(211), W = 15, H = 19, T = 6;
  const cover = (x, y, z) => g.set(x, y, z, g.jitter(mix('#46a34f', '#2f7d3c', y / H * .6 + (x === 0 ? .4 : 0)), .05));
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { cover(x, y, 0); cover(x, y, T - 1); }
  for (let y = 0; y < H; y++) for (let z = 0; z < T; z++) g.set(0, y, z, g.jitter('#276b34', .05));          // spine
  for (const y of [3, 4, H - 5, H - 4]) for (let z = 1; z < T - 1; z++) g.set(-1, y, z, '#e8b52a');         // spine bands
  for (let y = 0; y < H; y++) for (let z = 0; z < T; z++) if (!g.has(-1, y, z)) g.set(-1, y, z, g.jitter('#2c7336', .04));
  for (let x = 1; x < W - 1; x++) for (let y = 1; y < H - 1; y++) for (let z = 1; z < T - 1; z++)           // page block
    g.set(x, y, z, (x === W - 2 || y === H - 2 || y === 1) && z % 2 ? '#dccfa8' : g.jitter('#f6eed6', .03));
  // stamped border and gold beetle on the cover
  for (let x = 2; x < W - 1; x++) for (const y of [2, H - 3]) g.set(x, y, T, '#2c7336');
  for (let y = 2; y < H - 2; y++) for (const x of [2, W - 2]) g.set(x, y, T, '#2c7336');
  const beetle = [
    '.y.....y.',
    '..y...y..',
    '...YYY...',
    '..YYYYY..',
    'y.YYYYY.y',
    '.YYYdYYY.',
    'yYYYdYYYy',
    '.YYYdYYY.',
    'yYYYdYYYy',
    '.YYYdYYY.',
    '..YYdYY..',
    '...YYY...',
  ];
  beetle.forEach((row, py) => [...row].forEach((ch, px) => { if (ch === '.') return;
    g.set(3 + px, H - 4 - py, T, ch === 'd' ? '#c98a12' : ch === 'y' ? '#e8a81e' : g.jitter('#ffd23a', .04)); }));
  // red ribbon bookmark hanging out of the bottom
  for (let y = -4; y < 1; y++) for (const x of [10, 11]) if (!(y === -4 && x === 10)) g.set(x, y, 3, g.jitter('#d8403a', .05));
  return { voxels: g.v, view: { rx: .28, ry: .42 } };
}

// ---------------------------------------------------------------- Stag Beetle (hatch showcase, pixel style)
function stagBeetle() {
  const g = new Grid(221);
  const ell = (cx, cy, cz, rx, ry, rz, col, yMin = -99) => {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++)
      if (y >= yMin && ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 + ((z + .5 - cz) / rz) ** 2 <= 1) g.set(x, y, z, col(x, y, z));
  };
  ell(-3, 0, 0, 8, 3.6, 5.4, (x, y, z) => z === 0 || z === -1 ? '#3f2112' : g.jitter(mix('#9a5a2c', '#5a2e16', 1 - (y + 1) / 4.5), .05), -1);   // wing cases
  ell(6, .4, 0, 3, 3, 4.4, (x, y) => g.jitter(mix('#5a3220', '#2e1a10', 1 - y / 3.5), .05), -1);                                           // thorax
  ell(10, .3, 0, 2.3, 2.2, 3.4, () => g.jitter('#3a2014', .05), -1);                                                                   // head
  for (const s of [1, -1]) {
    // big forked mandibles
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = 11 + t * 7, z = s * (2 + Math.sin(t * Math.PI * .8) * 1.6 - t * t * 1.3);
      for (const dy of [0, 1]) g.set(Math.round(x), 1 + dy, Math.round(z), g.jitter('#9a4622', .05)); }
    g.set(18, 2, Math.round(s * 1.5), '#9a4622'); g.set(15, 1, Math.round(s * 2), '#7a3418');
    // three legs a side, with a knee
    for (const lx of [-5, 0, 5]) {
      for (let i = 0; i <= 6; i++) g.set(lx + Math.round(i * (lx > 0 ? .3 : -.2)), Math.round(-i * .15), Math.round(s * (4 + i)), '#1f1510');
      for (let i = 1; i <= 3; i++) g.set(lx + (lx > 0 ? 2 : -1), -1 - i, Math.round(s * 10), '#1f1510');
    }
    // antennae
    for (let i = 0; i <= 3; i++) g.set(11 + i, 2 + (i > 1 ? 1 : 0), s * (3 + i), '#2a1a12');
  }
  return { voxels: g.v, view: { rx: .62, ry: -.42 } };
}

// ---------------------------------------------------------------- The Keeper (placeholder portrait: blocky head, ranger hat)
function keeper() {
  const g = new Grid(231);
  for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) for (let z = 0; z < 9; z++) g.set(x, y, z, g.jitter('#f2c79a', .03));   // head
  for (let x = -3; x < 13; x++) for (let z = -3; z < 12; z++) g.set(x, 10, z, g.jitter('#8a6a3c', .05));                          // hat brim
  for (let x = 0; x < 10; x++) for (let z = 0; z < 9; z++) for (let y = 11; y < 14; y++) g.set(x, y, z, g.jitter(y === 11 ? '#3f6b2a' : '#a07f4a', .05));  // crown + green band
  for (let x = 1; x < 9; x++) g.set(x, 14, 4, '#8a6a3c');
  // face on the front (z = 9): round glasses, eyes, moustache
  const face = [
    '..........',
    '.BBB..BBB.',
    '..........',
    '..E....E..',
    '..E....E..',
    '..........',
    '..MMMMMM..',
    '...M..M...',
  ];
  face.forEach((row, py) => [...row].forEach((ch, px) => { if (ch === '.') return;
    g.set(px, 8 - py, 9, ch === 'E' ? '#1d2027' : ch === 'B' ? '#6b4526' : '#8a5a30'); }));
  // shirt collar
  for (let x = -1; x < 11; x++) for (let z = -1; z < 10; z++) g.set(x, -1, z, g.jitter('#c2a266', .05));
  for (let x = 3; x < 7; x++) g.set(x, -1, 10, '#3f6b2a');
  return { voxels: g.v, view: { rx: .08, ry: -.32 } };
}

// ---------------------------------------------------------------- crossed swords (PvP / the Wilds)
function swords() {
  const g = new Grid(241);
  const sword = (dir, z0) => {
    const ax = [Math.SQRT1_2 * dir, Math.SQRT1_2], pv = [-ax[1], ax[0]];
    for (let x = -14; x <= 14; x++) for (let y = -14; y <= 14; y++) {
      const px = x + .5, py = y + .5, u = px * ax[0] + py * ax[1] + 3, v = px * pv[0] + py * pv[1], av = Math.abs(v);
      let c = null, raise = 0;
      if (u >= 0 && u <= 14 && av <= 1.6 - Math.max(0, u - 11.5) * .55) { c = av < .6 ? '#ffffff' : v > 0 ? '#c7d0d8' : '#e6ecf1'; raise = av < .6 ? 1 : 0; }
      else if (u >= -1.5 && u < 0 && av <= 4.2) c = av > 3 ? '#e8a81e' : '#ffc93a';
      else if (u >= -6.5 && u < -1.5 && av <= 1) c = (Math.round(u) % 2) ? '#6b4526' : '#8a5a30';
      else if (u >= -8.6 && u < -6.5 && av <= 1.6) c = '#ffc93a';
      if (!c) continue;
      for (let z = 0; z < 2 + raise; z++) g.set(x, y, z0 + z, g.jitter(c, .03));
    }
  };
  sword(1, 0); sword(-1, 3);
  return { voxels: g.v, view: { rx: .12, ry: -.35 } };
}
// ---------------------------------------------------------------- shield with a leaf (safe again / PvP off)
function shield() {
  const g = new Grid(251), W = 18, H = 21;
  const inside = (x, y) => { const cx = x + .5 - W / 2, t = (y + .5) / H; const half = t > .45 ? W / 2 : (W / 2) * Math.sqrt(t / .45); return Math.abs(cx) <= half - .2; };
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    if (!inside(x, y)) continue;
    const rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1) || !inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y + 2);
    for (let z = 0; z < (rim ? 4 : 3); z++) g.set(x, y, z, g.jitter(rim ? '#e8a81e' : mix('#5fd05a', '#2e9a3a', 1 - y / H), .04));
  }
  // leaf emblem
  for (let x = 4; x < 14; x++) for (let y = 5; y < 17; y++) {
    const u = (x - 9 + (y - 11) * .15), v = (y - 11) / 5.6;
    const halfw = 3.6 * Math.sqrt(Math.max(0, 1 - v * v));
    if (Math.abs(u) <= halfw) g.set(x, y, 3, Math.abs(u) < .6 ? '#8fd46a' : g.jitter('#e9ffd2', .03));
  }
  return { voxels: g.v, view: { rx: .14, ry: -.42 } };
}
// ---------------------------------------------------------------- pocket watch (time away)
function pocketWatch() {
  const g = new Grid(261), R = 9.4;
  for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
    const d = Math.hypot(x + .5, y + .5); if (d > R) continue;
    const rim = d > R - 1.7;
    for (let z = 0; z < (rim ? 4 : 3); z++) g.set(x, y, z, g.jitter(rim ? mix('#ffe46a', '#d98c12', (y + 10) / -20 + .5) : '#fbf5e4', .03));
  }
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r = 6.4; g.set(Math.floor(Math.cos(a) * r), Math.floor(Math.sin(a) * r), 3, k % 3 ? '#b8ad92' : '#3a3f46'); }
  for (let i = 0; i <= 5; i++) g.set(0, i, 3, '#2a2e36');                 // minute hand (12)
  for (let i = 0; i <= 3; i++) g.set(i, 0, 3, '#2a2e36');                 // hour hand (3)
  g.set(0, 0, 4, '#d8403a');
  for (const [x, y] of [[-1, 10], [0, 10], [-1, 11], [0, 11]]) for (let z = 1; z < 3; z++) g.set(x, y, z, '#e8a81e');   // crown
  for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2, x = Math.round(Math.cos(t) * 3) - .0, y = Math.round(13.5 + Math.sin(t) * 2.4); g.set(Math.floor(x), y, 1, '#ffc93a'); g.set(Math.floor(x), y, 2, '#ffc93a'); }  // bow ring
  return { voxels: g.v, view: { rx: .14, ry: -.4 } };
}

// ---------------------------------------------------------------- UI 3D icons (same renderer + lighting as the shop items)
function giftBox() {
  const g = new Grid(901), W = 14, H = 10, D = 12, P = '#a64cf0', PD = '#7a2ad0', R = '#ffd23a', RD = '#e8a414';
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    const rib = (x === 6 || x === 7) || (z === 5 || z === 6);
    g.set(x, y, z, rib ? g.jitter(y < 1 ? RD : R, .05) : g.jitter(y < 1 ? PD : P, .06));
  }
  for (let x = -1; x <= W; x++) for (let y = H; y < H + 3; y++) for (let z = -1; z <= D; z++) {       // lid
    const rib = (x === 6 || x === 7) || (z === 5 || z === 6);
    g.set(x, y, z, rib ? g.jitter(R, .05) : g.jitter(y === H ? PD : '#b866ff', .06));
  }
  // bow: two loops + knot on top
  const loop = sgn => { for (let a = 0; a < 26; a++) { const t = a / 26 * Math.PI * 2, x = 6.5 + sgn * (3 + Math.cos(t) * 2.6), y = H + 5 + Math.sin(t) * 2.4; for (let z = 4; z <= 7; z++) g.set(Math.round(x), Math.round(y), z, g.jitter(a % 6 ? R : RD, .04)); } };
  loop(-1); loop(1);
  for (let x = 6; x <= 7; x++) for (let y = H + 3; y <= H + 6; y++) for (let z = 4; z <= 7; z++) g.set(x, y, z, RD);
  return { voxels: g.v, view: { rx: .34, ry: -.42 } };
}
function calendar3d() {
  const g = new Grid(902), W = 16, H = 16, D = 3;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    if ((x === 0 || x === W - 1) && (y === 0 || y === H - 1)) continue;
    g.set(x, y, z, y >= H - 5 ? g.jitter(y === H - 5 ? '#c41d2e' : '#ef3446', .05) : g.jitter('#f4f6f8', .03));
  }
  for (const rx of [4, 11]) for (let y = H - 3; y <= H + 1; y++) for (let x = rx; x <= rx + 1; x++) g.set(x, y, D, y > H - 1 ? '#c9d2dc' : '#9aa6b2');   // rings
  const F = { 3: ['XXX', '..X', '.XX', '..X', 'XXX'], 1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'] };
  // big blocky "31": each font pixel = 2x2 voxels, stamped one voxel proud of the page
  [[3, 1], [1, 9]].forEach(([dgt, ox]) => F[dgt].forEach((row, i) => [...row].forEach((c, j) => { if (c !== 'X') return; for (const dx of [0, 1]) for (const dy of [0, 1]) g.set(ox + j * 2 + dx, 9 - i * 2 + dy, D, '#2b3352'); })));
  return { voxels: g.v, view: { rx: .26, ry: -.36 } };
}
function potion3d(col) {
  const g = new Grid(903), L = mix(col, '#ffffff', .45);
  ball(g, 0, 0, 0, 6.6, (x, y, z) => (x - y < -6 && z > 1) ? L : g.jitter(y > 2 ? mix(col, '#ffffff', .18) : col, .06));
  for (let x = -2; x <= 1; x++) for (let y = 6; y <= 10; y++) for (let z = -2; z <= 1; z++) g.set(x, y, z, (x === -2 || z === 1) ? '#e8f8ff' : '#bfe6f6');   // glass neck
  for (let x = -3; x <= 2; x++) for (let y = 11; y <= 12; y++) for (let z = -3; z <= 2; z++) g.set(x, y, z, g.jitter('#a8682e', .08));                // cork
  for (const [x, y, z] of [[-3, 3, 6], [-4, 2, 5], [-3, 2, 6], [-4, 3, 5]]) g.set(x, y, z, '#ffffff');                                                  // shine
  return { voxels: g.v, view: { rx: .26, ry: -.4 } };
}

export const MODELS = {
  'UI_Gift': giftBox,
  'UI_Calendar': calendar3d,
  'UI_PotionGreen': () => potion3d('#5fd420'),
  'UI_PotionBlue': () => potion3d('#2f9bff'),
  'UI_PotionPurple': () => potion3d('#a64cf0'),
  'Clover_Tier1': () => clover(0),
  'Clover_Tier2': () => clover(1),
  'Clover_Tier3': () => clover(2),
  'Cash_Tier1': () => cash(0),
  'Cash_Tier2': () => cash(1),
  'Cash_Tier3': () => cash(2),
  'Cash_Tier4': () => cash(3),
  'Seedling': seedling,
  'Event_ToxicRain': toxicRain,
  'Event_NightTime': nightTime,
  'Event_ClearDay': clearDay,
  'Event_Snowfall': snowfall,
  'Event_Blossom': blossom,
  'Shilling': shilling,
  'Shillings_Tier1': () => coins(0),
  'Shillings_Tier2': () => coins(1),
  'Shillings_Tier3': () => coins(2),
  'Shillings_Tier4': () => coins(3),
  'VIP_Crown': crown,

  'Terrarium': terrarium,
  'Gear': gear,
  'Egg_Moss': eggMoss,
  'Egg_Pebble': eggPebble,
  'Egg_Fern': eggFern,
  'Egg_Amber': eggAmber,
  'Egg_Dusk': eggDusk,
  'Egg_Canopy': eggCanopy,
  'Egg_Primordial': eggPrimordial,
  'FieldGuide': fieldGuide,
  'Creature_StagBeetle': stagBeetle,
  'Keeper': keeper,
  'PvP_Swords': swords,
  'Safe_Shield': shield,
  'PocketWatch': pocketWatch,
  'FieldGuide_Tilted': () => ({ ...fieldGuide(), view: { rx: -.42, ry: .4, rz: -.1 } }),
  'Layer_ClayBalls': () => slab('clay'),
  'Layer_Pebbles': () => slab('pebbles'),
  'Layer_Filter': () => slab('filter'),
  'Layer_Charcoal': () => slab('charcoal'),
  'Layer_Soil': () => slab('soil'),
  'Layer_LeafLitter': () => slab('litter'),
  'Layer_Moss': () => slab('moss'),
  'Decor_Fern': fern,
  'Decor_MossyRock': mossyRock,
  'Decor_Branch': branch,
  'Decor_Mushroom': mushroom,
  'Satchel': satchel,
};
