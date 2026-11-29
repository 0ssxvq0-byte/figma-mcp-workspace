'use strict';
// ====================================================================================================
// CORE: helpers, text, easing, stage scaling, main loop
// ====================================================================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const A = k => { const v = ASSETS[k]; if (!v) console.warn('missing asset', k); return v; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rngSeed = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// global settings the sidebar can change
const S = { speed: 1, sound: true, volume: .5, quality: .3 };   // particles always start on Low
const wait = ms => new Promise(r => setTimeout(r, ms / S.speed));

// 12.4K / 3.4M style numbers (the game's rule for large numbers)
const fmt = n => {
  n = Math.floor(n);
  if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return String(n);
};
const commas = n => Math.floor(n).toLocaleString('en-US');

// ---------------------------------------------------------------------------------------------
// Text: gradient fill + thin outline. Usage: T('Shop', { fs: 40, tf: 'gold' })
// ---------------------------------------------------------------------------------------------
function T(text, o = {}) {
  const st = [`--fs:${o.fs || 32}px`];
  if (o.tf) st.push(`--tf:var(--tf-${o.tf})`);
  if (o.st) st.push(o.st);
  const t = o.raw ? text : esc(text).replace(/\n/g, '<br>');
  return `<span class="t ${o.cls || ''}" style="${st.join(';')}"><span class="o">${t}</span><span class="f">${t}</span></span>`;
}
function setT(node, text) {
  const t = esc(text).replace(/\n/g, '<br>');
  const o = node.querySelector('.o'), f = node.querySelector('.f');
  if (o.innerHTML !== t) { o.innerHTML = t; f.innerHTML = t; }
}
const IMG = (key, st = '', cls = 'icon') => `<img class="${cls}" src="${A(key)}" style="${st}" draggable="false">`;
// skin: a faceted, outlined surface. btn=true adds hover/press behaviour and the shine sweep.
function skin(color, inner = '', o = {}) {
  return `<div class="skin ${color} ${o.btn ? 'btn' : ''} ${o.cls || ''}" ${o.id ? `id="${o.id}"` : ''} style="${o.st || ''}" ${o.attrs || ''}>${o.btn ? '<i class="shine"></i>' : ''}<div class="content">${inner}</div></div>`;
}

// ---------------------------------------------------------------------------------------------
// Easing + animation helpers. The names mirror Roblox's TweenService EasingStyles so timings carry over.
// ---------------------------------------------------------------------------------------------
function linearEase(fn, n = 48) { const pts = []; for (let i = 0; i <= n; i++) pts.push(fn(i / n).toFixed(4)); return `linear(${pts.join(',')})`; }
const elasticOut = t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1;
const bounceOut = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
const EASE = {
  out: 'cubic-bezier(.2,.9,.25,1)', quad: 'cubic-bezier(.25,.46,.45,.94)', in: 'cubic-bezier(.55,0,.9,.5)', inout: 'cubic-bezier(.65,0,.35,1)',
  back: 'cubic-bezier(.3,1.55,.5,1)', backBig: 'cubic-bezier(.25,2.1,.5,1)', expo: 'cubic-bezier(.16,1,.3,1)',
  elastic: linearEase(elasticOut), bounce: linearEase(bounceOut), linear: 'linear',
};
function anim(node, frames, o = {}) {
  const { dur = 200, ease = 'out', delay = 0, fill = 'both', iter = 1 } = o;
  return node.animate(frames, { duration: dur / S.speed, delay: delay / S.speed, easing: EASE[ease] || ease, fill, iterations: iter });
}
function countTo(node, from, to, dur, fmtFn = commas, done) {
  const t0 = performance.now(); dur /= S.speed;
  const step = now => {
    const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
    setT(node, fmtFn(lerp(from, to, e)));
    if (p < 1) requestAnimationFrame(step); else if (done) done();
  };
  requestAnimationFrame(step);
}

// ---------------------------------------------------------------------------------------------
// Stage: a fixed 1920x1080 canvas scaled to fit the window (the same design canvas the Roblox UI uses)
// ---------------------------------------------------------------------------------------------
const STAGE = { scale: 1 };
function fitStage() {
  const vp = $('#viewport'), st = $('#stage');
  const s = Math.min(vp.clientWidth / 1920, vp.clientHeight / 1080);
  STAGE.scale = s;
  st.style.transform = `scale(${s})`;
  st.style.left = ((vp.clientWidth - 1920 * s) / 2) + 'px';
  st.style.top = ((vp.clientHeight - 1080 * s) / 2) + 'px';
  if ((typeof FX !== 'undefined' && FX)) FX.resize();
}
// client (mouse) coords -> stage coords, and an element's centre in stage coords
function toStage(cx, cy) { const r = $('#stage').getBoundingClientRect(); return [(cx - r.left) / STAGE.scale, (cy - r.top) / STAGE.scale]; }
function centerOf(node) { const b = node.getBoundingClientRect(); return toStage(b.left + b.width / 2, b.top + b.height / 2); }

// ---------------------------------------------------------------------------------------------
// One shared animation loop for every canvas / per-frame effect
// ---------------------------------------------------------------------------------------------
const Loop = (() => {
  const fns = new Set(); let last = performance.now(), run = false;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000) * 1; last = now;
    for (const f of fns) f(dt, now / 1000);
    if (fns.size) requestAnimationFrame(frame); else run = false;
  }
  return {
    add(f) { fns.add(f); if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } return f; },
    del(f) { fns.delete(f); },
  };
})();

// tiny event bus so screens can talk to each other without importing each other
const Bus = { h: {}, on(e, f) { (this.h[e] = this.h[e] || []).push(f); }, emit(e, ...a) { (this.h[e] || []).forEach(f => f(...a)); } };

// press-and-hold helper (used by the hold-to-release button and the sliders)
function drag(node, { start, move, end }) {
  node.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    node.setPointerCapture(e.pointerId);
    const s = start && start(e);
    if (s === false) return;
    const mv = ev => move && move(ev), up = ev => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); end && end(ev); };
    node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
}
