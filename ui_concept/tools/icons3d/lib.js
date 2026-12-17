import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

// ---------- chainable helpers ----------
const O = THREE.Object3D.prototype;
O.at = function (x = 0, y = 0, z = 0) { this.position.set(x, y, z); return this; };
O.rot = function (x = 0, y = 0, z = 0) { this.rotation.set(x, y, z); return this; };
O.sc = function (x, y, z) { this.scale.set(x, y ?? x, z ?? x); return this; };
O.add2 = function (...a) { a.forEach(c => c && this.add(c)); return this; };

// ---------- palette: [main, shade] ----------
export const C = {
  green: '#35c95a', lime: '#8fe03d', red: '#ef3f55', pink: '#ff6fa5', orange: '#ff9322', gold: '#ffc61a', yellow: '#ffe14a',
  blue: '#2f8cff', sky: '#59c8ff', teal: '#19c3b0', purple: '#8a55f0', violet: '#6b3fd1', brown: '#a8683a', dkbrown: '#6e3f22', tan: '#d9a35d',
  cream: '#f6e8c8', white: '#ffffff', steel: '#8b98b5', dk: '#3a4668', ink: '#1a1530', glass: '#9fe9ff', leaf: '#3fc85a', dkgreen: '#1f9a45',
};

const matCache = {};
const gm = (() => { const d = new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export function mat(col, o = {}) {
  const k = col + JSON.stringify(o);
  return matCache[k] ||= new THREE.MeshToonMaterial({ color: new THREE.Color(col), gradientMap: gm, transparent: o.alpha != null, opacity: o.alpha ?? 1, emissive: new THREE.Color(o.emit || '#000'), emissiveIntensity: o.ei ?? 0 });
}

const OUT = 0.05;
const outMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { th: { value: OUT }, col: { value: new THREE.Color('#1b1633') } },
  vertexShader: `uniform float th; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*th; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }`,
});
const glassOut = outMat.clone(); glassOut.uniforms = { th: { value: OUT * .8 }, col: { value: new THREE.Color('#5f86b8') } };
function smooth(g) { const h = g.clone(); h.deleteAttribute('normal'); h.deleteAttribute('uv'); const m = mergeVertices(h, 1e-3); m.computeVertexNormals(); return m; }

// Build a mesh (+ dark outline hull)
export function mesh(geo, col, o = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, typeof col === 'string' ? mat(col, o) : col); g.add(m);
  if (!o.noOutline) { const h = new THREE.Mesh(smooth(geo), o.alpha != null ? glassOut : outMat); if (o.thin) { h.material = outMat.clone(); h.material.uniforms = { th: { value: OUT * .6 }, col: outMat.uniforms.col }; } g.add(h); }
  return g;
}

// ---------- primitives ----------
export const rbox = (w, h, d, r, col, o) => mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), col, o);
export const ball = (r, col, o) => mesh(new THREE.SphereGeometry(r, 40, 28), col, o);
export const ell = (rx, ry, rz, col, o) => { const g = new THREE.SphereGeometry(1, 40, 28); g.scale(rx, ry, rz); return mesh(g, col, o); };
export function cyl(rt, rb, h, col, o = {}) { // rounded cylinder, axis Y, via lathe profile with soft rim
  const r = o.round ?? Math.min(rt, rb, h / 2) * .35, P = [];
  const hh = h / 2;
  P.push(new THREE.Vector2(0, -hh));
  P.push(new THREE.Vector2(rb - r, -hh));
  for (let i = 1; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; P.push(new THREE.Vector2(rb - r + Math.cos(a) * r, -hh + r + Math.sin(a) * r)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; P.push(new THREE.Vector2(rt - r + Math.cos(a) * r, hh - r + Math.sin(a) * r)); }
  P.push(new THREE.Vector2(0, hh));
  return mesh(new THREE.LatheGeometry(P, 48), col, o);
}
export const disc = (r, h, col, o) => cyl(r, r, h, col, o).rot(Math.PI / 2, 0, 0); // faces +z
export const tor = (R, r, col, o = {}) => mesh(new THREE.TorusGeometry(R, r, 20, 64, o.arc ?? Math.PI * 2), col, o);
export const lathe = (pts, col, o = {}) => { let p = pts.map(q => new THREE.Vector2(q[0], q[1])); if (p[0].y > p[p.length - 1].y) p = p.reverse(); return mesh(new THREE.LatheGeometry(p, 48), col, o); };
export function tube(pts, r, col, o = {}) { const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .5); return mesh(new THREE.TubeGeometry(cu, 48, r, 14, false), col, o); }
export function cone(r, h, col, o = {}) { const g = new THREE.ConeGeometry(r, h, 40); g.translate(0, 0, 0); return mesh(g, col, o); }

// extrude a polygon / Shape with bevel, centered, in XY facing +z
export function ext(pts, depth, col, o = {}) {
  const sh = pts instanceof THREE.Shape ? pts : (() => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; })();
  const b = o.bevel ?? depth * .35;
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 24 });
  g.translate(0, 0, -depth / 2); g.computeBoundingBox();
  if (o.center !== false) { const c = new THREE.Vector3(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, 0); }
  return mesh(g, col, o);
}
// rounded polygon: soften corners using offsetting arcs approx (simple Chaikin smoothing)
export function chaikin(pts, n = 2) { let p = pts; for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } p = q; } return p; }
export const rext = (pts, depth, col, o) => ext(chaikin(pts, o?.n ?? 2), depth, col, o);

export function shapeHeart(s = 1) { const sh = new THREE.Shape(); sh.moveTo(0, -.9); sh.bezierCurveTo(-.2, -.7, -1, -.25, -1, .25); sh.bezierCurveTo(-1, .75, -.35, .9, 0, .45); sh.bezierCurveTo(.35, .9, 1, .75, 1, .25); sh.bezierCurveTo(1, -.25, .2, -.7, 0, -.9); return sh; }
export function shapeLeaf(w = .5, l = 1) { const sh = new THREE.Shape(); sh.moveTo(0, -l / 2); sh.bezierCurveTo(w * 1.5, -l * .3, w * 1.2, l * .35, 0, l / 2); sh.bezierCurveTo(-w * 1.2, l * .35, -w * 1.5, -l * .3, 0, -l / 2); return sh; }
export function ngon(n, R, rot = 0) { return Array.from({ length: n }, (_, i) => [Math.cos(rot + i / n * Math.PI * 2) * R, Math.sin(rot + i / n * Math.PI * 2) * R]); }
export function star(n, R, r, rot = Math.PI / 2) { return Array.from({ length: n * 2 }, (_, i) => { const a = rot + i / (n * 2) * Math.PI * 2, rr = i % 2 ? r : R; return [Math.cos(a) * rr, Math.sin(a) * rr]; }); }

// ---------- renderer ----------
export function makeRenderer(size) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(size, size, false); r.setClearColor(0x000000, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
  const pm = new THREE.PMREMGenerator(r); const env = pm.fromScene(new RoomEnvironment(), .04).texture;
  return { r, env, canvas };
}
export function renderIcon(R, group, view = {}) {
  const scene = new THREE.Scene(); 
  scene.add(new THREE.HemisphereLight('#ffffff', '#ffffff', 1.5));
  const key = new THREE.DirectionalLight('#ffffff', 1.9); key.position.set(-2.5, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#8fb8ff', .9); rim.position.set(3, 1.5, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight('#ffffff', .3); fill.position.set(3, -1, 4); scene.add(fill);
  const root = new THREE.Group(); root.add(group);
  root.rotation.set(view.rx ?? -.3, view.ry ?? .5, view.rz ?? .09, 'ZXY');
  scene.add(root);
  // fit
  const box = new THREE.Box3().setFromObject(root), sz = new THREE.Vector3(); box.getSize(sz); const ctr = new THREE.Vector3(); box.getCenter(ctr);
  root.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(root), c2 = new THREE.Vector3(); b2.getCenter(c2); const s2 = new THREE.Vector3(); b2.getSize(s2);
  root.position.sub(c2);
  const ext_ = Math.max(s2.x, s2.y) * .5 * (view.pad ?? 1.1) + .05;
  const cam = new THREE.OrthographicCamera(-ext_, ext_, ext_, -ext_, .1, 50); cam.position.set(0, 0, 10); scene.add(cam);
  R.r.render(scene, cam);
  return R.canvas.toDataURL('image/png');
}
