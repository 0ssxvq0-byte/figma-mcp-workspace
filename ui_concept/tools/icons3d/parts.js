import { THREE, C, mat, mesh, rbox, ball, ell, cyl, disc, tor, lathe, tube, cone, ext, rext, chaikin, shapeHeart, shapeLeaf, ngon, star } from './lib.js';
const G = () => new THREE.Group();
const PI = Math.PI;
export const P = {};

// ---- tiny helpers ----
const place = (o, p, n, k = 1) => { o.position.set(p.x * k, p.y * k, p.z * k); o.lookAt(p.x * 2, p.y * 2, p.z * 2); return o; };
P.sparkle = (r = .2, col = '#fff6b0') => ext(star(4, r, r * .28), r * .25, col, { bevel: r * .06, thin: true, cc: .8 });
P.sparks = (...a) => { const g = G(); a.forEach(([x, y, z, r, c]) => g.add(P.sparkle(r, c).at(x, y, z))); return g; };

// ---- egg ----
const eggR = (y) => .72 * Math.sqrt(Math.max(0, 1 - y * y)) * (1.08 - .16 * y);
P.egg = (col = '#f1dcae', o = {}) => {
  const g = G(), pts = []; for (let i = 0; i <= 40; i++) { const y = -1 + i / 20; if (y > 1) break; pts.push([eggR(y), y]); }
  pts[0][0] = 0; pts[pts.length - 1][0] = 0;
  g.add(lathe(pts, col, { cc: .35 }));
  if (o.spots !== false) {
    const sp = o.spotCol || '#b98748';
    [[.15, .2, 0.42], [-.45, .0, .28], [.35, -.35, .0], [-.1, -.55, .2], [.45, .5, .2], [-.25, .55, .0]].forEach(([y, a, s], i) => {
      const yy = y + .1, ang = a * 2.3 + .35, r = eggR(yy) * 1.0, p = new THREE.Vector3(Math.sin(ang) * r, yy, Math.cos(ang) * r);
      const sx = .15 + s * .08; const e = ell(sx, sx * .72, .03, sp, { noOutline: true, cc: .1 }); e.position.copy(p).multiplyScalar(.985); e.lookAt(p.x * 2, p.y * 2, p.z * 2); g.add(e);
    });
  }
  return g;
};
P.eggHalf = (col = '#f1dcae', jag = true) => { // bottom shell half with zigzag rim
  const g = G(), pts = []; for (let i = 0; i <= 14; i++) { const y = -1 + i * .05; pts.push([eggR(y), y]); }
  pts[0][0] = 0; pts.push([eggR(-.3) - .05, -.3]); pts.push([eggR(-.3) - .13, -.28]); pts.push([.0, -.6]);
  g.add(lathe(pts, col, { cc: .3 }));
  const z = jag ? 1 : 0; const tp = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; tp.push(ext([[-.12, 0], [0, .24], [.12, 0]], .06, col, { bevel: .02, thin: true }).at(Math.sin(a) * (eggR(-.3) - .02), -.3 + .08, Math.cos(a) * (eggR(-.3) - .02)).rot(0, a, 0)); }
  tp.forEach(t => g.add(t));
  return g;
};

// ---- coin (shillings leaf coin) ----
P.coin = (r = .62) => {
  const g = G();
  g.add(disc(r, .22, '#ffb90d', { cc: .7, metal: .25 }));
  g.add(tor(r * .84, .035, '#ffe36a', { noOutline: true }).at(0, 0, .12));
  g.add(disc(r * .8, .06, '#ffd13a', { noOutline: true }).at(0, 0, .12));
  const lf = ext(shapeLeaf(.22, 1.05), .05, '#ff8a1e', { bevel: .02, noOutline: true }); lf.scale.setScalar(r * .62); lf.rotation.z = -.65; lf.position.set(0, 0, .17);
  g.add(lf);
  return g;
};

// ---- globe ----
P.globe = (r = .7) => {
  const geo = new THREE.SphereGeometry(r, 56, 40), pos = geo.attributes.position, col = []; const c1 = new THREE.Color('#2b8bff'), c2 = new THREE.Color('#3fcb58'), c3 = new THREE.Color('#2373e0');
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / r, y = pos.getY(i) / r, z = pos.getZ(i) / r; const n = Math.sin(x * 3.1 + 1) * Math.sin(y * 2.7 + .5) + Math.sin(z * 3.7 + x * 2) * .6 + Math.sin(y * 5 + z * 3) * .25; (n > .55 ? c2 : (n < -.9 ? c3 : c1)).toArray(col, i * 3); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = mat('#ffffff', { cc: .7 }).clone(); m.vertexColors = true;
  return mesh(geo, m);
};

// ---- beetle ----
P.beetle = (shell = '#34c75c', spot = '#fff07a') => {
  const g = G();
  g.add(ell(.58, .62, .46, shell, { cc: .75 }).at(0, -.05, 0));
  g.add(ell(.025, .56, .02, C.ink, { noOutline: true }).at(0, -.02, .455));
  [[-.27, .12], [.27, .12], [-.27, -.28], [.27, -.28]].forEach(([x, y]) => { const e = ell(.12, .12, .05, spot, { cc: .6 }); e.position.set(x, y, .43 - Math.abs(x) * .22 * 0); e.lookAt(x * 1.4, y * 1.2, 2); g.add(e); });
  g.add(ball(.27, '#2a2f46', { cc: .8 }).at(0, .6, .1));
  g.add(ball(.07, '#fff', { noOutline: true }).at(-.1, .66, .33)); g.add(ball(.07, '#fff', { noOutline: true }).at(.1, .66, .33));
  [[-1, 1], [1, 1]].forEach(([s]) => g.add(tube([[s * .1, .8, .1], [s * .22, 1.0, .1], [s * .38, 1.07, .1]], .028, '#2a2f46', { thin: true })));
  return g;
};

// ---- sprout ----
P.sprout = (s = 1) => {
  const g = G();
  g.add(tube([[0, -.8, 0], [.02, -.3, 0], [.0, .15, 0], [-.04, .35, 0]], .06, '#4a9a2e'));
  const l1 = ext(shapeLeaf(.3, 1.0), .12, '#3fd45e', { bevel: .06, cc: .8 }); l1.rotation.set(0, 0, 1.05); l1.position.set(.45, .45, 0);
  const l2 = ext(shapeLeaf(.26, .85), .12, '#2fb84f', { bevel: .06, cc: .8 }); l2.rotation.set(0, 0, -1.1); l2.position.set(-.42, .3, 0);
  g.add(l1, l2); g.scale.setScalar(s); return g;
};
P.leaf = (col = '#3fd45e') => { const l = ext(shapeLeaf(.38, 1.6), .16, col, { bevel: .07, cc: .8 }); l.add(tube([[0, -.62, .21], [0, .62, .21]], .03, '#1f8a3a', { noOutline: true })); l.rotation.z = -.7; return l; };

// ---- server / db ----
P.server = (n = 3, col = C.steel) => {
  const g = G(), h = .42, gap = .06, tot = n * h + (n - 1) * gap;
  for (let i = 0; i < n; i++) {
    const y = tot / 2 - h / 2 - i * (h + gap), s = rbox(1.3, h, .8, .1, i % 2 ? '#7a89aa' : col, { cc: .4 }).at(0, y, 0); g.add(s);
    g.add(ball(.065, i == 1 ? '#ffc61a' : '#3fe27a', { emit: i == 1 ? '#ffc61a' : '#3fe27a', ei: .4, noOutline: true }).at(-.45, y, .42));
    g.add(rbox(.5, .06, .03, .02, '#2a3050', { noOutline: true }).at(.18, y + .06, .41)); g.add(rbox(.5, .06, .03, .02, '#2a3050', { noOutline: true }).at(.18, y - .07, .41));
  }
  return g;
};
P.db = (col = C.blue) => { const g = G(); [-.5, 0, .5].forEach((y, i) => { g.add(cyl(.62, .62, .4, col, { cc: .6 }).at(0, y, 0)); g.add(tor(.62, .02, '#bfe0ff', { noOutline: true }).rot(PI / 2, 0, 0).at(0, y + .17, 0)); g.add(ball(.05, i == 1 ? '#ffc61a' : '#3fe27a', { noOutline: true, emit: '#3fe27a', ei: .3 }).at(.3, y - .02, .62)); }); return g; };

// ---- person ----
P.person = (body = '#2f8cff', head = '#ffe2c0') => { const g = G(); g.add(ball(.32, head, { cc: .5 }).at(0, .42, 0)); const b = lathe([[0, -.55], [.55, -.55], [.66, -.42], [.64, -.12], [.48, .08], [.22, .16], [0, .17]], body, { cc: .6 }); g.add(b.at(0, -.2, 0)); return g; };

// ---- clover ----
P.clover = (col = '#3fd45e') => {
  const g = G();
  [0, 1, 2, 3].forEach(i => { const h = ext(shapeHeart(), .2, i % 2 ? '#2fbd52' : col, { bevel: .08, cc: .8 }); h.scale.setScalar(.46); const a = i * PI / 2 + PI / 4; h.rotation.z = a - PI / 2; h.position.set(Math.cos(a) * .5, Math.sin(a) * .5, 0); g.add(h); });
  g.add(tube([[.18, -.18, 0], [.4, -.55, 0], [.55, -.85, 0]], .055, '#2a8a3a'));
  return g;
};
P.blossom = () => { const g = G(); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const p = ell(.32, .38, .16, i % 2 ? '#ff4f95' : '#ff6fb0', { cc: .8 }); p.position.set(Math.sin(a) * .42, Math.cos(a) * .42, 0); p.rotation.z = -a; g.add(p); } g.add(ball(.24, '#ffd94a', { cc: .8 }).at(0, 0, .12)); return g; };

// ---- clock ----
P.clock = (r = .5, face = '#fffbe8') => { const g = G(); g.add(disc(r, .2, '#ffc61a', { cc: .7 })); g.add(disc(r * .8, .1, face, { noOutline: true }).at(0, 0, .09)); g.add(rbox(.07, r * .55, .05, .02, '#e8354a', { noOutline: true }).at(0, r * .22, .16)); g.add(rbox(r * .42, .07, .05, .02, '#e8354a', { noOutline: true }).at(r * .17, 0, .17)); g.add(ball(.06, '#e8354a', { noOutline: true }).at(0, 0, .18)); return g; };

// ---- bolt ----
P.bolt = (col = '#ffd21a') => ext([[.12, .9], [-.45, -.05], [-.05, -.05], [-.2, -.9], [.48, .1], [.06, .1], [.4, .9]].map(p => [p[0] * .78, p[1] * .78]), .18, col, { bevel: .08, cc: .8 });

// ---- heart / shield / tag ----
P.heart = (col = '#ff4f6d') => ext(shapeHeart(), .42, col, { bevel: .2, cc: .9 }).sc(.72);
P.shield = (col = '#8a55f0') => { const s = new THREE.Shape(); s.moveTo(0, .95); s.bezierCurveTo(.4, .78, .75, .8, .85, .7); s.bezierCurveTo(.9, -.1, .6, -.6, 0, -.95); s.bezierCurveTo(-.6, -.6, -.9, -.1, -.85, .7); s.bezierCurveTo(-.75, .8, -.4, .78, 0, .95); return ext(s, .3, col, { bevel: .14, cc: .9 }); };

// ---- symbols (white, face +z) in badges ----
const W = '#ffffff';
const bar = (w, h, d = .12) => rbox(w, h, d, Math.min(w, h) * .45, W, { noOutline: true, cc: .6 });
export const SYM = {
  plus: () => { const g = G(); g.add(bar(.52, .15), bar(.15, .52)); return g; },
  minus: () => bar(.52, .15),
  x: () => { const g = G(); g.add(bar(.58, .15).rot(0, 0, PI / 4), bar(.58, .15).rot(0, 0, -PI / 4)); return g; },
  eq: () => { const g = G(); g.add(bar(.52, .13).at(0, .1), bar(.52, .13).at(0, -.1)); return g; },
  ex: () => { const g = G(); g.add(bar(.15, .32).at(0, .1), ball(.085, W, { noOutline: true }).at(0, -.22)); return g; },
  info: () => { const g = G(); g.add(ball(.085, W, { noOutline: true }).at(0, .24), bar(.15, .32).at(0, -.07)); return g; },
  q: () => { const g = G(); g.add(tube([[-.17, .15, 0], [-.14, .27, 0], [0, .31, 0], [.15, .25, 0], [.16, .1, 0], [.04, -.02, 0], [0, -.1, 0]], .075, W, { noOutline: true })); g.add(ball(.085, W, { noOutline: true }).at(0, -.26)); return g; },
  ff: () => { const g = G(); g.add(rext([[-.26, -.2], [-.26, .2], [0, 0]].map(p => [p[0] + .0, p[1]]), .1, W, { noOutline: true, bevel: .03, n: 1 }).at(-.12, 0, 0), rext([[-.26, -.2], [-.26, .2], [0, 0]], .1, W, { noOutline: true, bevel: .03, n: 1 }).at(.16, 0, 0)); return g; },
  check: () => { const g = G(); g.add(bar(.14, .5).rot(0, 0, -PI / 4).at(-.17, -.04), bar(.14, .7).rot(0, 0, PI / 4).at(.08, .04)); return g; },
  play: () => rext([[-.2, -.3], [-.2, .3], [.3, 0]], .14, W, { noOutline: true, bevel: .04, n: 1 }),
  stop: () => rbox(.42, .42, .14, .1, W, { noOutline: true }),
  arrowUp: () => rext([[0, .3], [.28, -.02], [.1, -.02], [.1, -.3], [-.1, -.3], [-.1, -.02], [-.28, -.02]], .12, W, { noOutline: true, bevel: .03, n: 1 }),
  arrowDown: () => SYM.arrowUp().rot(0, 0, PI),
  globe: () => { const g = G(); g.add(tor(.26, .05, W, { noOutline: true }), tor(.26, .035, W, { noOutline: true }).rot(0, PI / 2, 0), bar(.52, .06, .06), bar(.06, .52, .06)); return g; },
  clock: () => { const g = G(); g.add(tor(.28, .055, W, { noOutline: true }), bar(.07, .22, .06).at(0, .07), bar(.18, .07, .06).at(.07, 0)); return g; },
  eye: () => { const g = G(); g.add(ell(.34, .2, .06, W, { noOutline: true }), ball(.11, '#1a1530', { noOutline: true }).at(0, 0, .06)); return g; },
  ban: () => { const g = G(); g.add(tor(.3, .065, W, { noOutline: true }), bar(.58, .12).rot(0, 0, -PI / 4)); return g; },
  bolt: () => P.bolt('#fff').sc(.42),
  z: () => ext([[-.22, .22], [.22, .22], [-.12, -.16], [.22, -.16], [.22, -.24], [-.22, -.24], [.12, .14], [-.22, .14]].map(p => [p[0] * 1.1, p[1] * 1.1]), .1, W, { noOutline: true, bevel: .03 }),
};
P.badge = (col, sym, o = {}) => { const g = G(); g.add(disc(.42, .22, col, { cc: .8 })); g.add(tor(.36, .018, 'rgba(255,255,255,.5)', { noOutline: true, alpha: .5 }).at(0, 0, .115)); const s = SYM[sym](); s.position.z = .13; g.add(s); if (o.s) g.scale.setScalar(o.s); return g; };
P.BC = { green: '#2fc255', red: '#ef3f55', blue: '#2f8cff', gold: '#ffa91a', purple: '#8a55f0', orange: '#ff8a1e', teal: '#19b6a8' };

// ---- magnet ----
P.magnet = () => { const g = G(); g.add(tor(.52, .22, '#ef3f55', { arc: PI, cc: .8 }).rot(0, 0, 0).at(0, .12, 0)); const mk = (x, c) => { const gg = G(); gg.add(rbox(.44, .5, .44, .08, '#ef3f55').at(x, -.18, 0)); gg.add(rbox(.46, .2, .46, .07, '#e9eef8', { cc: .5, metal: .2 }).at(x, -.52, 0)); return gg; }; g.add(mk(-.52), mk(.52)); return g; };

// ---- bell ----
P.bell = () => { const g = G(); g.add(lathe([[0, .72], [.12, .7], [.3, .55], [.4, .25], [.5, -.1], [.62, -.35], [.7, -.42], [.0, -.42]], '#ffc61a', { cc: .85, metal: .1 }).at(0, 0, 0)); g.add(ball(.16, '#ff9a1a').at(0, -.55, 0)); g.add(ball(.1, '#ffc61a').at(0, .78, 0)); return g; };

// ---- flask ----
P.flask = (liq = '#8a55f0', o = {}) => { const g = G();
  g.add(lathe([[0, -.62], [.3, -.62], [.56, -.5], [.64, -.28], [.52, -.02], [.24, .26], [.2, .5], [0, .5]], liq, { cc: 1, rough: .18, env: 1 }));
  g.add(lathe([[.2, .46], [.24, .5], [.2, .56], [.0, .56]], '#bfeaff', { alpha: .6, noOutline: true }));
  g.add(cyl(.17, .2, .22, '#ffe2a0', { round: .06 }).at(0, .66, 0)); g.add(tor(.23, .05, '#e8f6ff', { noOutline: false, thin: true }).rot(PI / 2, 0, 0).at(0, .5, 0));
  g.add(ell(.1, .2, .05, '#ffffff', { noOutline: true, emit: '#fff', ei: .6, cc: 0 }).at(-.3, -.15, .5).rot(0, 0, .5));
  g.add(ball(.07, '#fff', { noOutline: true, emit: '#fff', ei: .5 }).at(.15, -.32, .58)); return g; };

// ---- crate ----
P.crate = (col = C.brown) => { const g = G(); g.add(rbox(1.2, .95, 1, .1, col, { cc: .3 }).at(0, 0, 0)); [-.3, .3].forEach(x => g.add(rbox(.12, .97, 1.02, .04, '#8a4f28', { noOutline: true }).at(x, 0, 0))); g.add(rbox(1.22, .12, 1.02, .04, '#8a4f28', { noOutline: true }).at(0, .25, 0)); g.add(rbox(1.22, .12, 1.02, .04, '#8a4f28', { noOutline: true }).at(0, -.25, 0)); return g; };
P.gift = () => { const g = G(); g.add(rbox(1.1, .8, 1.1, .08, '#a35cf0').at(0, -.2, 0)); g.add(rbox(1.2, .3, 1.2, .07, '#c58cff').at(0, .32, 0)); g.add(rbox(.2, .82, 1.12, .03, '#ffd21a', { noOutline: true }).at(0, -.2, 0)); g.add(rbox(.22, .32, 1.22, .03, '#ffd21a', { noOutline: true }).at(0, .32, 0)); g.add(tor(.2, .07, '#ffd21a', { cc: .8 }).rot(0, .6, .5).at(-.2, .62, 0)); g.add(tor(.2, .07, '#ffd21a', { cc: .8 }).rot(0, -.6, -.5).at(.2, .62, 0)); return g; };

// ---- jar / terrarium ----
P.jar = () => { const g = G(); g.add(rbox(1.15, 1.2, .95, .22, '#a9ecff', { alpha: .4, cc: 1, rough: .08, env: 1.2 })); g.add(rbox(1.0, .35, .8, .12, '#7a4a2a').at(0, -.5, 0)); g.add(rbox(1.25, .2, 1.05, .07, '#b9773f').at(0, .66, 0)); g.add(P.sprout(.55).at(-.15, -.22, 0)); g.add(P.sprout(.4).rot(0, 0, .2).at(.3, -.27, .05)); return g; };

// ---- arrows ----
P.arrowRing = (col = C.green, arc = PI * 1.55) => { const g = G(); g.add(tor(.62, .15, col, { arc, cc: .85 }).rot(0, 0, 0)); const a = arc; const hp = new THREE.Vector3(Math.cos(a) * .62, Math.sin(a) * .62, 0); const h = cone(.34, .46, col, { cc: .85 }); h.position.copy(hp); h.rotation.z = a - PI / 2 + 0; g.add(h); return g; };
P.bigArrow = (col = '#3fd45e') => ext([[0, .85], [.62, .1], [.3, .1], [.3, -.8], [-.3, -.8], [-.3, .1], [-.62, .1]], .3, col, { bevel: .1, cc: .9 });
P.arrow = (col = '#3fd45e') => P.bigArrow(col).rot(0, 0, -PI / 2);

// ---- sun / moon ----
P.sun = () => { const g = G(); g.add(ball(.5, '#ffd21a', { cc: .9 })); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(rext([[-.07, .62], [.07, .62], [0, .88]], .1, '#ffb90d', { bevel: .03, thin: true, n: 1, center: false }).at(0, 0, 0).rot(0, 0, -a)); } return g; };
P.moon = () => { const s = new THREE.Shape(); s.absarc(0, 0, .5, .9, PI * 2 - .9, false); s.absarc(.22, 0, .4, -1.34, 1.34 - PI * 2, true); return ext(s, .24, '#dfe6ff', { bevel: .08, cc: .8 }); };

// ---- misc ----
P.mag = (rr = .42) => { const g = G(); g.add(tor(rr, .09, '#8a5a2e', { cc: .6 })); g.add(disc(rr * .98, .08, '#cdf3ff', { noOutline: true, emit: '#8fe0ff', ei: .35 })); g.add(tube([[rr * .7, -rr * .7, 0], [rr * 1.5, -rr * 1.55, 0]], .1, '#8a5a2e')); return g; };
P.crossedSwords = () => { const g = G(); [-1, 1].forEach(s => { const sw = G(); sw.add(rbox(.2, 1.35, .1, .04, '#cfe6ff', { metal: .4, cc: .8 }).at(0, .25, 0)); sw.add(cone(.1, .22, '#cfe6ff', { metal: .4 }).at(0, 1.02, 0).sc(1, 1, .5)); sw.add(rbox(.6, .14, .18, .05, '#ffa91a').at(0, -.45, 0)); sw.add(rbox(.14, .42, .14, .05, '#8a4f28').at(0, -.75, 0)); sw.add(ball(.1, '#ffc61a').at(0, -.98, 0)); sw.rotation.z = s * .72; g.add(sw); }); return g; };
P.hammer = () => { const g = G(); const hm = G(); hm.add(rbox(.2, 1.35, .2, .06, '#a8683a').at(0, -.25, 0)); hm.add(rbox(.95, .46, .42, .1, '#9aa7c2', { metal: .3 }).at(0, .45, 0)); hm.add(rbox(.12, .5, .44, .04, '#c9d3ea', { noOutline: true }).at(-.43, .45, 0)); hm.rotation.z = -.5; g.add(hm); return g; };
P.wrench = () => { const g = G(); g.add(rbox(.2, 1.2, .18, .08, '#c9d3ea', { metal: .3 }).at(0, -.2, 0)); g.add(tor(.26, .13, '#c9d3ea', { arc: PI * 1.6, metal: .3 }).rot(0, 0, PI * .7).at(0, .5, 0)); g.rotation.z = .6; return g; };
P.megaphone = () => { const g = G(); g.add(cone(.55, .95, '#ef3f55', { cc: .9 }).rot(0, 0, -PI / 2).at(.2, 0, 0).sc(1)); g.add(cyl(.2, .26, .34, '#fff', { round: .05 }).rot(0, 0, PI / 2).at(-.52, 0, 0)); g.add(rbox(.2, .4, .2, .05, '#6b4a8a').at(-.25, -.5, 0)); [.34, .5].forEach((r, i) => g.add(tor(r, .045, '#ffd21a', { arc: 1.2, thin: true }).rot(0, 0, -.6).at(.7 + i * .02, 0, 0))); return g; };
P.door = () => { const g = G(); g.add(rbox(.9, 1.5, .2, .06, '#a8683a').at(-.2, 0, 0)); g.add(rbox(.74, 1.34, .08, .04, '#c58247', { noOutline: true }).at(-.2, 0, .12)); g.add(ball(.07, '#ffd21a').at(.1, -.05, .2)); return g; };
P.jail = () => { const g = G(); g.add(rbox(1.5, .2, .7, .08, '#4a5578').at(0, .8, 0)); g.add(rbox(1.5, .2, .7, .08, '#4a5578').at(0, -.8, 0)); for (let i = 0; i < 6; i++) g.add(cyl(.09, .09, 1.6, '#9aa7c2', { round: .03, metal: .2 }).at(-.65 + i * .26, 0, 0)); return g; };
P.snowflake = () => { const g = G(); for (let i = 0; i < 3; i++) { const b = rbox(1.5, .16, .16, .06, '#bfeaff', { cc: .9 }); b.rotation.z = i * PI / 3; g.add(b); } for (let i = 0; i < 6; i++) { const a = i * PI / 3; [[.55, .3], [.38, .22]].forEach(([d, l]) => { [-1, 1].forEach(s => { const br = rbox(l, .1, .1, .04, '#8fd8ff', { noOutline: true }); br.position.set(Math.cos(a) * d + Math.cos(a + s * .8) * l * .4, Math.sin(a) * d + Math.sin(a + s * .8) * l * .4, 0); br.rotation.z = a + s * .8; g.add(br); }); }); } g.add(ball(.14, '#fff')); return g; };
P.tag = () => { const s = new THREE.Shape(); s.moveTo(-.85, 0); s.lineTo(-.3, .6); s.lineTo(.8, .6); s.lineTo(.8, -.6); s.lineTo(-.3, -.6); s.closePath(); const g = G(); g.add(ext(s, .24, '#ef3f55', { bevel: .1, cc: .9 })); g.add(ball(.09, '#fff', { noOutline: true }).at(-.38, 0, .3)); g.add(ext([[-.22, -.2], [.4, .2], [.4, .02], [-.22, -.38]], .06, '#fff', { noOutline: true, bevel: .02 }).at(.1, 0, .3)); g.rotation.z = .35; return g; };
P.tent = () => { const g = G(); g.add(rbox(1.3, .8, 1, .08, '#fff1d0').at(0, -.35, 0)); g.add(rbox(.34, .56, .06, .05, '#a8683a', { noOutline: true }).at(0, -.45, .52)); const roof = ext([[-.85, -.4], [0, .5], [.85, -.4]], 1.1, '#ef3f55', { bevel: .06, cc: .8, n: 0 }); roof.position.set(0, .35, 0); g.add(roof); g.add(rbox(.06, .5, .06, .02, '#8a4f28').at(0, 1.05, 0)); g.add(ext([[0, .15], [.38, 0], [0, -.15]], .04, '#ffc61a', { noOutline: true, bevel: .01 }).at(.2, 1.14, 0)); return g; };
P.portal = () => { const g = G(); g.add(tor(.66, .17, '#8a55f0', { cc: .9 }).at(0, 0, 0)); g.add(disc(.55, .1, '#4fc8ff', { noOutline: true, emit: '#2fa8ff', ei: .5 }).at(0, 0, 0)); g.add(disc(.36, .12, '#aef0ff', { noOutline: true, emit: '#8fe8ff', ei: .7 }).at(0, 0, .02)); g.add(disc(.17, .14, '#ffffff', { noOutline: true, emit: '#fff', ei: .8 }).at(0, 0, .04)); return g; };
P.book = () => { const g = G(); g.add(rbox(1.15, 1.45, .36, .07, '#2fb85a')); g.add(rbox(1.0, 1.3, .3, .05, '#fff3d6', { noOutline: true }).at(.06, 0, .0)); g.add(rbox(1.14, 1.44, .08, .05, '#259b49').at(0, 0, .22)); g.add(P.leaf('#3fd45e').sc(.4).at(0, .15, .3)); return g; };
P.calendar = () => { const g = G(); g.add(rbox(1.3, 1.2, .26, .1, '#fffbe8')); g.add(rbox(1.3, .36, .3, .09, '#ef3f55').at(0, .42, 0)); [-.35, .35].forEach(x => g.add(rbox(.1, .3, .12, .04, '#6b4a8a').at(x, .72, 0))); for (let i = 0; i < 6; i++) g.add(rbox(.16, .14, .05, .03, i == 4 ? '#ef3f55' : '#b8c0d8', { noOutline: true }).at(-.4 + (i % 3) * .4, -.05 - Math.floor(i / 3) * .3, .14)); return g; };
P.doc = () => { const g = G(); g.add(rbox(1.0, 1.35, .14, .08, '#fffbe8')); [.25, 0, -.25].forEach((y, i) => g.add(rbox(.6 - i * .1, .08, .05, .03, '#9aa7c2', { noOutline: true }).at(-.05 - i * .05, y, .09))); return g; };
P.stack = () => { const g = G(); [0, 1, 2].forEach(i => g.add(rbox(.9, .2, .5, .06, i == 0 ? '#8b98b5' : '#6b789a').at(0, -.7 + i * .26, 0))); return g; };
P.bars = (col = '#35c95a') => { const g = G(); [.5, .95, 1.4].forEach((h, i) => g.add(rbox(.34, h, .4, .08, col).at(-.45 + i * .45, -.7 + h / 2, 0))); return g; };
P.boot = () => { const g = G(); g.add(rbox(.62, 1.0, .5, .14, '#35c95a').at(-.2, .15, 0)); g.add(rbox(1.25, .5, .52, .2, '#35c95a').at(.12, -.45, 0)); g.add(rbox(1.3, .16, .56, .07, '#ffffff').at(.12, -.72, 0)); g.add(rbox(.64, .18, .52, .05, '#fff', { noOutline: true }).at(-.2, .66, 0)); g.add(rbox(.28, .07, .08, .03, '#fff', { noOutline: true }).at(.1, -.35, .28)); return g; };
P.spring = () => { const g = G(); for (let i = 0; i < 4; i++) g.add(tor(.36, .07, '#9aa7c2', { metal: .3 }).rot(PI / 2, 0, 0).at(0, -.7 + i * .17, 0)); g.add(rbox(.95, .14, .6, .05, '#6b789a').at(0, -.82, 0)); return g; };
P.speedLines = () => { const g = G(); [[.0, 1], [-.3, .75], [-.6, 1.1]].forEach(([y, l]) => g.add(rbox(l * .6, .07, .07, .03, '#bfeaff', { noOutline: true }).at(-.9 - l * .3, y, 0))); return g; };
P.cornerArrows = () => { const g = G(); const a = () => ext([[0, .34], [.3, -.04], [.12, -.04], [.12, -.3], [-.12, -.3], [-.12, -.04], [-.3, -.04]], .2, '#ff9322', { bevel: .06, cc: .9 }); g.add(a().at(-.85, .75, .2).rot(0, 0, .78), a().rot(0, 0, PI + .78).at(.85, -.75, .2)); return g; };
P.vArrow = () => { const g = G(); const a = () => ext([[0, .34], [.3, -.04], [.12, -.04], [.12, -.3], [-.12, -.3], [-.12, -.04], [-.3, -.04]], .2, '#ff9322', { bevel: .06, cc: .9 }); g.add(a().at(0, .5, 0), a().rot(0, 0, PI).at(0, -.5, 0)); return g; };
P.fish = () => { const g = G(); g.add(ell(.5, .3, .22, '#ff9322', { cc: .85 })); g.add(ext([[0, 0], [-.4, .3], [-.4, -.3]], .1, '#ffc61a', { bevel: .04, center: false }).at(-.35, 0, 0)); g.add(ball(.07, '#fff', { noOutline: true }).at(.25, .08, .18)); g.add(ball(.035, '#1a1530', { noOutline: true }).at(.27, .08, .24)); return g; };
P.mountain = () => { const g = G(); g.add(cone(.55, 1.0, '#3fb36a', { cc: .5 }).at(-.35, -.1, 0).sc(1, 1, .8)); g.add(cone(.42, .7, '#2f9a58', { cc: .5 }).at(.35, -.25, .2).sc(1, 1, .8)); return g; };
P.palm = () => { const g = G(); g.add(tube([[0, -.6, 0], [.04, 0, 0], [0, .45, 0]], .07, '#8a5a2e')); [[-.5, .5, 1.05], [.5, .5, -1.05], [0, .78, 0]].forEach(([x, y, r]) => { const l = ext(shapeLeaf(.22, .9), .1, '#35c95a', { bevel: .05, cc: .8 }); l.position.set(x * .8, y, 0); l.rotation.z = r; g.add(l); }); return g; };
P.panel = (col, inner) => { const g = G(); g.add(rbox(1.5, 1.2, .24, .12, '#fffbe8')); g.add(rbox(1.3, 1.0, .12, .08, col, { noOutline: true }).at(0, 0, .1)); return g; };
P.dome = () => { const g = G(); g.add(lathe([[0, .85], [.45, .75], [.75, .4], [.85, -.1], [.85, -.4], [0, -.4]], '#bfeaff', { alpha: .3, cc: 1, rough: .08, env: 1 })); g.add(cyl(.98, 1.0, .26, '#6b789a', { round: .08 }).at(0, -.5, 0)); g.add(ball(.05, '#3fe27a', { noOutline: true, emit: '#3fe27a', ei: .5 }).at(.6, -.5, .85)); g.add(P.egg(C.cream).sc(.55).at(0, -.1, 0)); return g; };
P.ringArcs = () => { const g = G(); [.38, .62, .86].forEach(r => g.add(tor(r, .06, '#33d8ff', { arc: PI / 2, cc: .9 }).rot(0, 0, 0))); return g; };
P.downArrows = () => { const g = G(); [-.55, .55].forEach(x => g.add(P.bigArrow('#2f9cff').sc(.45).rot(0, 0, PI).at(x, .85, 0))); return g; };
