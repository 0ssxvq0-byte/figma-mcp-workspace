'use strict';
// ====================================================================================================
// FX: canvas particle systems (the stand-in for Roblox's 2D UI ParticleEmitter).
// A Sys owns a canvas, a list of particles and an optional "ambient" emitter (weather, motes, fireflies).
// ====================================================================================================
const glowCache = {};
function glowSprite(col) {
  if (glowCache[col]) return glowCache[col];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, col); g.addColorStop(.35, col.replace(/[\d.]+\)$/, '.35)').replace('rgb(', 'rgba(')); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return glowCache[col] = c;
}
const toRGBA = (hex, a = 1) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

class Sys {
  constructor(canvas, w, h) {
    this.cv = canvas; this.w = w; this.h = h; this.ctx = canvas.getContext('2d'); this.p = []; this.amb = null; this.acc = 0; this.ratio = 1; this.on = false;
    this.tick = (dt, t) => this.step(dt, t);
    this.resize(1);
  }
  resize(r) { this.ratio = r; this.cv.width = Math.round(this.w * r); this.cv.height = Math.round(this.h * r); }
  wake() { if (!this.on) { this.on = true; Loop.add(this.tick); } }
  burst(x, y, o = {}) {
    const n = Math.max(1, Math.round((o.n || 10) * S.quality));
    const cols = Array.isArray(o.col) ? o.col : [o.col || '#ffffff'], shapes = Array.isArray(o.shape) ? o.shape : [o.shape || 'sq'];
    const [s0, s1] = o.speed || [100, 300], [a0, a1] = o.ang || [0, 360], [l0, l1] = o.life || [.5, 1], [z0, z1] = o.size || [6, 12];
    for (let i = 0; i < n; i++) {
      const a = rnd(a0, a1) * Math.PI / 180, sp = rnd(s0, s1), life = rnd(l0, l1);
      const px = x + (o.spread ? rnd(-o.spread, o.spread) : 0), py = y + (o.spreadY ? rnd(-o.spreadY, o.spreadY) : (o.spread ? rnd(-o.spread, o.spread) : 0));
      this.p.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g ?? 500, drag: o.drag ?? 0, life, max: life, size: rnd(z0, z1), end: o.end ?? 1,
        col: pick(cols), shape: pick(shapes), rot: rnd(0, 6.28), vr: o.vr ? rnd(-o.vr, o.vr) : 0, blend: o.blend || 'source-over', fade: o.fade || 'out',
        sway: o.sway || 0, swayF: o.swayF || 2, ph: rnd(0, 6.28), delay: o.delay ? rnd(0, o.delay) : 0, tw: o.tw || 0 });
    }
    this.wake();
  }
  setAmbient(cfg) { this.amb = cfg; this.acc = 0; if (cfg) { if (cfg.prefill) for (let i = 0; i < cfg.prefill * S.quality; i++) cfg.spawn(this, true); this.wake(); } }
  clear() { this.p.length = 0; this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); }
  step(dt, t) {
    if (this.amb) { this.acc += dt * this.amb.rate * S.quality; while (this.acc >= 1) { this.acc -= 1; this.amb.spawn(this, false); } }
    const ps = this.p;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.life -= dt;
      if (p.life <= 0 || p.y > this.h + 80 || p.x < -120 || p.x > this.w + 120 || p.y < -160) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
      if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
      p.vy += p.g * dt; p.x += p.vx * dt + (p.sway ? Math.cos(t * p.swayF + p.ph) * p.sway * dt : 0); p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    this.draw();
    if (!ps.length && !this.amb) { this.on = false; Loop.del(this.tick); this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); }
  }
  draw() {
    const c = this.ctx, r = this.ratio;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    for (const p of this.p) {
      if (p.delay > 0) continue;
      const k = p.life / p.max, prog = 1 - k;
      let a = p.fade === 'none' ? 1 : p.fade === 'inout' ? Math.min(1, prog * 6) * Math.min(1, k * 2.5) : Math.min(1, k * 2);
      if (p.tw) a *= .65 + .35 * Math.sin(prog * p.tw * 6.28 + p.ph);
      if (a <= .01) continue;
      const s = p.size * lerp(1, p.end, prog);
      c.globalAlpha = a; c.globalCompositeOperation = p.blend;
      c.setTransform(r, 0, 0, r, p.x * r, p.y * r);
      this.shape(c, p, s, prog);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  shape(c, p, s, prog) {
    switch (p.shape) {
      case 'sq': c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-s / 2, -s / 2, s, s); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-s / 2, -s / 2, s, s * .34); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-s / 2, s * .2, s, s * .3); break;
      case 'px': c.fillStyle = p.col; c.fillRect(-s / 2, -s / 2, s, s); break;
      case 'dot': c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, s / 2, 0, 6.283); c.fill(); break;
      case 'star': c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * .14, -s * .14, s, 0); c.quadraticCurveTo(s * .14, s * .14, 0, s); c.quadraticCurveTo(-s * .14, s * .14, -s, 0); c.quadraticCurveTo(-s * .14, -s * .14, 0, -s); c.fill(); break;
      case 'streak': { const k = .035; c.strokeStyle = p.col; c.lineWidth = s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-p.vx * k, -p.vy * k); c.stroke(); break; }
      case 'crystal': { c.rotate(p.rot * .2); c.strokeStyle = p.col; c.lineWidth = Math.max(1.6, s * .12); c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-s * .5, 0); c.lineTo(s * .5, 0); c.moveTo(s * .22, 0); c.lineTo(s * .36, -s * .13); c.moveTo(s * .22, 0); c.lineTo(s * .36, s * .13); c.moveTo(-s * .22, 0); c.lineTo(-s * .36, -s * .13); c.moveTo(-s * .22, 0); c.lineTo(-s * .36, s * .13); c.stroke(); } break; }
      case 'flake': { const u = s / 3; c.rotate(p.rot * .15); c.fillStyle = p.col; c.fillRect(-u / 2, -u / 2, u, u); c.fillRect(-u / 2, -u * 1.5, u, u); c.fillRect(-u / 2, u * .5, u, u); c.fillRect(-u * 1.5, -u / 2, u, u); c.fillRect(u * .5, -u / 2, u, u); break; }
      case 'heart': { const u = s / 2; c.rotate(Math.sin(p.rot) * .35); c.fillStyle = p.col; c.beginPath(); c.moveTo(0, u * 1.1); c.lineTo(-u * 1.1, -u * .1); c.lineTo(-u * .75, -u * .85); c.lineTo(-u * .15, -u * .85); c.lineTo(0, -u * .45); c.lineTo(u * .15, -u * .85); c.lineTo(u * .75, -u * .85); c.lineTo(u * 1.1, -u * .1); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-u * .8, -u * .15); c.lineTo(-u * .55, -u * .6); c.lineTo(-u * .2, -u * .6); c.lineTo(-u * .5, -u * .15); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(0, u * 1.1); c.lineTo(u * 1.1, -u * .1); c.lineTo(u * .75, -u * .85); c.lineTo(u * .15, -u * .85); c.lineTo(0, -u * .45); c.closePath(); c.fill(); break; }
      case 'leaf': c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, -s * .55); c.lineTo(s, 0); c.lineTo(0, s * .55); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-s, 0); c.lineTo(0, -s * .55); c.lineTo(s, 0); c.closePath(); c.fill(); break;
      case 'bloom': { c.rotate(p.rot); const u = s / 2; for (let k = 0; k < 5; k++) { c.rotate(Math.PI * 2 / 5); c.fillStyle = p.col; c.beginPath(); c.ellipse(0, -u * .62, u * .46, u * .62, 0, 0, 6.283); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 5; k++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.ellipse(0, -u * .7, u * .16, u * .3, 0, 0, 6.283); c.fill(); }
        c.fillStyle = '#ffd54a'; c.beginPath(); c.arc(0, 0, u * .28, 0, 6.283); c.fill(); break; }
      case 'petal': c.rotate(p.rot); c.fillStyle = p.col; c.beginPath(); c.ellipse(0, 0, s, s * .55, 0, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * .15, -s * .12, s * .55, s * .2, 0, 0, 6.283); c.fill(); break;
      case 'coin': { const w = Math.abs(Math.cos(p.rot)); c.fillStyle = '#7a4a05'; c.beginPath(); c.ellipse(0, 1.5, s * w + 1, s + 1, 0, 0, 6.283); c.fill(); c.fillStyle = '#ffd54a'; c.beginPath(); c.ellipse(0, 0, s * w, s, 0, 0, 6.283); c.fill(); c.fillStyle = '#fff3a0'; c.beginPath(); c.ellipse(-s * .15 * w, -s * .25, s * w * .5, s * .3, 0, 0, 6.283); c.fill(); break; }
      case 'ring': c.strokeStyle = p.col; c.lineWidth = Math.max(1, (p.size * .12) * (1 - prog)); c.beginPath(); c.arc(0, 0, s * (.2 + prog * 1.2), 0, 6.283); c.stroke(); break;
      case 'glow': { const g = glowSprite(p.col); c.drawImage(g, -s, -s, s * 2, s * 2); break; }
      case 'firefly': { const g = glowSprite(p.col); c.drawImage(g, -s * 2.4, -s * 2.4, s * 4.8, s * 4.8); c.fillStyle = '#fffbd0'; c.fillRect(-s * .22, -s * .22, s * .44, s * .44); break; }
      case 'bubble': c.strokeStyle = p.col; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, s / 2, 0, 6.283); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-s * .25, -s * .28, s * .16, s * .16); break;
      case 'rain': { const k = .028; c.strokeStyle = p.col; c.lineWidth = s; c.lineCap = 'butt'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-p.vx * k, -p.vy * k); c.stroke(); break; }
    }
  }
}

const FX = new Sys($('#fx'), 1920, 1080);
FX.resize = function () { Sys.prototype.resize.call(this, clamp((window.devicePixelRatio || 1) * STAGE.scale, 1, 2)); };

// ---------------------------------------------------------------------------------------------
// Ready-made effects (all coordinates are stage pixels)
// ---------------------------------------------------------------------------------------------
Object.assign(FX, {
  sparkle(x, y, n = 8, cols = ['#ffffff', '#fff3a0', '#9ff4ff']) { this.burst(x, y, { n, col: cols, shape: ['star', 'star', 'px'], speed: [60, 220], size: [7, 15], life: [.4, .85], g: 60, drag: 2.5, vr: 4, blend: 'lighter' }); },
  coins(x, y, n = 10) { this.burst(x, y, { n, col: '#ffd54a', shape: 'coin', speed: [200, 520], ang: [-140, -40], size: [9, 15], life: [.8, 1.3], g: 1300, vr: 14, fade: 'inout' }); this.sparkle(x, y, 6); },
  confetti(x, y, cols, n = 40, spread = 360, power = 1) { this.burst(x, y, { n, col: cols, shape: 'sq', speed: [250 * power, 800 * power], ang: [-90 - spread / 2, -90 + spread / 2], size: [8, 16], life: [1, 1.9], g: 1000, drag: 1.2, vr: 9 }); },
  puff(x, y, col = '#ffffff', n = 8) { this.burst(x, y, { n, col, shape: 'dot', speed: [20, 110], size: [10, 22], end: 2.4, life: [.35, .6], g: -30, drag: 3 }); },
  ring(x, y, col = '#fff', size = 110) { this.burst(x, y, { n: 1, col, shape: 'ring', speed: [0, 0], size: [size, size], life: [.45, .45], g: 0 }); },
  shards(x, y, cols, n = 18) { this.burst(x, y, { n, col: cols, shape: 'sq', speed: [180, 640], size: [6, 14], life: [.5, 1.1], g: 1500, vr: 12 }); },
  hearts(x, y, n = 9) { this.burst(x, y, { n, col: ['#ff5d8f', '#ff2d6a', '#ff8fb0', '#e5287c'], shape: 'heart', speed: [60, 240], ang: [-165, -15], size: [14, 24], life: [1, 1.7], g: -30, drag: 1.4 }); },
  leaves(x, y, n = 12) { this.burst(x, y, { n, col: ['#6ada12', '#2ea60c', '#b8f82e', '#3b9c22'], shape: 'leaf', speed: [60, 260], ang: [-170, -10], size: [8, 15], life: [1, 1.8], g: 120, drag: 1.4, vr: 4, sway: 80 }); },
  float(x, y, text, col = 'green') { const n = html(`<div class="floater ${col}" style="left:${x}px;top:${y}px">${T(text, { fs: 46, tf: col })}</div>`); $('#overlays').appendChild(n); anim(n, [{ transform: 'translate(-50%,0) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-18px) scale(1.2)', opacity: 1, offset: .22 }, { transform: 'translate(-50%,-60px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-90px) scale(.9)', opacity: 0 }], { dur: 1100, ease: 'linear' }).finished.then(() => n.remove()); },
});
