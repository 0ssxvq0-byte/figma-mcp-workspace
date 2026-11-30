'use strict';
// ====================================================================================================
// FIRST-TIME TUTORIAL (start it from the test sidebar: "Tutorial").
//   1. a compact welcome card ("New here? Want a quick tour?") with Yes, and Skip in its corner
//   2. a WORLD step: grab the glowing egg (press E, or click it)
//   3. UI SPOTLIGHT steps: the rest of the screen is dimmed, one button is cut out and lit, a pointer bobs
//      toward it and a short line says what to tap. Only the lit button can be clicked, so players stay on track.
// Roblox: one ScreenGui (DisplayOrder high). The dim is four Frames around the target (or one Frame with a
//   UIStroke ring on a 9-slice hole image); the pointer is an ImageLabel tweened in a loop; the targets are
//   found by name (HUD buttons / panel buttons), the same objects the rest of the UI uses.
// ====================================================================================================
const Tutorial = {
  on: false, i: -1, steps: null, el: null, timer: null, off: [],
  STEPS: [
    { id: 'egg', kind: 'world', text: 'Go grab an egg — press E when you’re close' },
    { id: 'eggs', kind: 'ui', target: '#tile-eggs', text: 'Tap Eggs next', side: 'left' },
    { id: 'incubate', kind: 'ui', target: '#p-eggs .incub', text: 'Pick an egg, then tap Incubate', side: 'top', wait: 800, prep() { try { Eggs.sel = 'moss'; Eggs.render(false); } catch (e) { } } },
    { id: 'daily', kind: 'ui', target: '#btn-daily', text: 'Free rewards every day. Tap here!', side: 'right', wait: 500, prep() { Incubators.hide && Incubators.hide(); if (Panels.cur) Panels.close(true); $$('.ovl.in').forEach(o => o.classList.remove('in')); } },
    { id: 'done', kind: 'end' },
  ],
  start() {
    this.end(true); this.on = true; this.i = -1;
    const root = html(`<div id="tut"><div class="tut-b t"></div><div class="tut-b b"></div><div class="tut-b l"></div><div class="tut-b r"></div>
      <div class="tut-hole"></div><div class="tut-ptr">${this.POINTER}</div><div class="tut-say"></div>
      <button class="tut-skip" data-tut="skip">${T('Skip tour', { fs: 22, tf: 'cream' })}</button></div>`);
    $('#stage').appendChild(root); this.el = root;
    root.addEventListener('click', e => { if (e.target.closest('[data-tut="skip"]')) this.skip(); });
    const key = e => { if ((e.key === 'e' || e.key === 'E') && this.cur && this.cur.kind === 'world') this.grab(); };
    const cap = e => { const s = this.cur; if (!s || s.kind !== 'ui') return; const t = $(s.target); if (t && t.contains(e.target)) this.advanceSoon(); };
    document.addEventListener('keydown', key); document.addEventListener('click', cap, true);
    this.off = [() => document.removeEventListener('keydown', key), () => document.removeEventListener('click', cap, true)];
    this.welcome();
  },
  get cur() { return this.STEPS[this.i]; },
  // ---- 1. welcome ----
  welcome() {
    if (Panels.cur) Panels.close(true);
    const w = html(`<div class="tut-welcome"><button class="tut-wskip" data-tut="skip">${T('Skip', { fs: 20, tf: 'cream' })}</button>
      <div class="tut-wt">${T('New here?', { fs: 46 })}${T('Want a quick tour?', { fs: 28, tf: 'cream' })}</div>
      ${skin('green', T('Yes, show me!', { fs: 32 }), { btn: 1, cls: 'tut-yes', attrs: 'data-tut="yes"' })}</div>`);
    this.el.appendChild(w); this.w = w; void w.offsetWidth; w.classList.add('in'); Snd.whoosh();
    w.addEventListener('click', e => { if (e.target.closest('[data-tut="yes"]')) { Snd.pop(); this.closeWelcome(); setTimeout(() => this.go(0), 260 / S.speed); } if (e.target.closest('[data-tut="skip"]')) this.skip(); });
  },
  closeWelcome() { if (!this.w) return; const w = this.w; this.w = null; w.classList.remove('in'); w.classList.add('out'); setTimeout(() => w.remove(), 320 / S.speed); },
  // ---- steps ----
  go(i) {
    if (!this.on) return; this.i = i; const s = this.cur; clearInterval(this.timer); this.clearWorld(); this.el.classList.remove('worldy');
    if (s.kind === 'world') return this.worldStep(s);
    if (s.kind === 'end') return this.finish();
    if (s.prep) s.prep();
    this.dim(false);
    setTimeout(() => { if (!this.on || this.cur !== s) return; this.spot(s); this.timer = setInterval(() => this.spot(s, true), 250); }, (s.wait || 0) / S.speed);
  },
  advanceSoon() { const s = this.cur; clearInterval(this.timer); setTimeout(() => { if (this.cur === s) this.go(this.i + 1); }, 420 / S.speed); },
  // ---- 2. world step ----
  worldStep(s) {
    this.dim(false); this.el.classList.add('worldy');
    const top = html(`<div class="tut-top">${T(s.text, { fs: 32 })}</div>`), egg = html(`<div class="tut-egg"><div class="tut-ekey"><span>E</span></div>${IMG('voxel/Egg_Moss', '', 'icon lg')}<i class="tut-shadow"></i></div>`);
    this.el.appendChild(top); this.el.appendChild(egg); this.top = top; this.egg = egg;
    requestAnimationFrame(() => { top.classList.add('in'); egg.classList.add('in'); });
    egg.addEventListener('click', () => this.grab());
  },
  grab() {
    const egg = this.egg; if (!egg || egg.classList.contains('got')) return; egg.classList.add('got');
    const [x, y] = centerOf(egg); FX.sparkle(x, y, 10); Snd.pop();
    G.eggs.moss = (G.eggs.moss || 0) + 1; Notify.eggFlight(x, y);
    this.top && this.top.classList.remove('in');
    setTimeout(() => { egg.remove(); this.go(this.i + 1); }, 1000 / S.speed);
  },
  clearWorld() { [this.top, this.egg].forEach(n => n && n.remove()); this.top = this.egg = null; },
  // ---- 3. spotlight ----
  rect(el) { const r = el.getBoundingClientRect(), sr = $('#stage').getBoundingClientRect(), k = STAGE.scale || 1; return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; },
  spot(s, quiet) {
    const t = $(s.target); if (!t || !t.offsetParent && getComputedStyle(t).position !== 'fixed') return;
    const r = this.rect(t), pad = 12, x = r.x - pad, y = r.y - pad, w = r.w + pad * 2, h = r.h + pad * 2, W = 1920, H = 1080;
    const set = (cls, l, tp, ww, hh) => { const n = $('.tut-b.' + cls, this.el); n.style.cssText = `left:${l}px;top:${tp}px;width:${Math.max(0, ww)}px;height:${Math.max(0, hh)}px`; };
    set('t', 0, 0, W, y); set('b', 0, y + h, W, H - y - h); set('l', 0, y, x, h); set('r', x + w, y, W - x - w, h);
    const hole = $('.tut-hole', this.el); hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const say = $('.tut-say', this.el), ptr = $('.tut-ptr', this.el);
    // the line of text sits on the side with room; the pointer bobs from the opposite corner toward the target
    if (!quiet || !say.dataset.id || say.dataset.id !== s.id) { say.innerHTML = T(s.text, { fs: 34 }); say.dataset.id = s.id; }
    const sw = say.offsetWidth || 420, sh = say.offsetHeight || 64; let sx, sy;
    if (s.side === 'left') { sx = x - sw - 36; sy = y + h / 2 - sh / 2; } else if (s.side === 'right') { sx = x + w + 36; sy = y + h / 2 - sh / 2; } else if (s.side === 'top') { sx = x + w / 2 - sw / 2; sy = y - sh - 36; } else { sx = x + w / 2 - sw / 2; sy = y + h + 36; }
    sx = clamp(sx, 20, W - sw - 20); sy = clamp(sy, 20, H - sh - 20); say.style.left = sx + 'px'; say.style.top = sy + 'px';
    ptr.style.left = (x + w * .62) + 'px'; ptr.style.top = (y + h * .66) + 'px';
    if (!this.lit) { this.lit = true; this.el.classList.add('lit'); Snd.whoosh(); }
    this.dim(true);
  },
  dim(on) { this.el.classList.toggle('dim', on); if (!on) { this.lit = false; this.el.classList.remove('lit'); } },
  // ---- finish / skip ----
  finish() {
    this.dim(false); clearInterval(this.timer); if (Panels.cur) Panels.close(true);
    const d = html(`<div class="tut-welcome in done"><div class="tut-wt">${T('You’re all set!', { fs: 46 })}${T('Have fun building your terrarium.', { fs: 28, tf: 'cream' })}</div>${skin('green', T('Let’s go', { fs: 32 }), { btn: 1, cls: 'tut-yes', attrs: 'data-tut="fin"' })}</div>`);
    this.el.appendChild(d); Snd.fanfare && Snd.fanfare(2); FX.confetti(960, 300, ['#b8f82e', '#ffd54a', '#ffffff', '#6ff0c0'], 40, 220, .8);
    d.addEventListener('click', e => { if (e.target.closest('[data-tut="fin"]')) { Snd.pop(); this.end(); } });
  },
  skip() { Snd.close(); this.end(); },
  end(silent) {
    clearInterval(this.timer); this.off.forEach(f => f()); this.off = []; this.clearWorld();
    if (this.el) { const el = this.el; el.classList.add('leave'); setTimeout(() => el.remove(), silent ? 0 : 320 / S.speed); }
    this.el = null; this.w = null; this.on = false; this.i = -1; this.lit = false;
  },
  POINTER: `<svg viewBox="0 0 48 56" width="64" height="74"><path d="M8 4v38l10-9 7 16 8-4-7-15h14z" fill="#fff" stroke="#10151f" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
};
