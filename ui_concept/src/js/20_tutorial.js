'use strict';
// ====================================================================================================
// FIRST-TIME TUTORIAL (start it from the test sidebar: "First-time Tutorial").
//
// HOW TO ADD A STEP: add one object to TUTORIAL.steps. Nothing else needs touching. Fields:
//   id        unique name
//   kind      'card'   a full themed card in the middle (welcome / finish), buttons from `buttons`
//             'world'  a world task: a bobbing marker in the world, finishes when `world.done()` runs
//             'ui'     spotlight a real UI element: dims the rest, lights `target`, bobbing pointer + a themed
//                      speech card. Finishes when the player clicks the target (or `until()` returns true).
//   title     big line on the card header (kept short)
//   text      one friendly sentence
//   art       a voxel/pk asset key shown on the card ('voxel/Keeper' by default)
//   target    CSS selector of the element to light up (kind 'ui')
//   side      where the speech card sits: 'left' | 'right' | 'top' | 'bottom'
//   wait      ms to wait before showing (let a panel finish opening)
//   prep()    run when the step starts (open a panel, select something...)
//   world     { x, y, key, done } for kind 'world' (screen position + art + a function that finishes it)
// The Keeper is the guide: he is on every card, so the tutorial has one consistent voice.
// Roblox: one ScreenGui, high DisplayOrder. Dim = four Frames around the target (sized from AbsolutePosition /
//   AbsoluteSize), ring = UIStroke Frame, pointer = ImageLabel tweened in a loop, cards = the Welcome Back frame
//   template. Steps = a ModuleScript table like the one below.
// ====================================================================================================
const TUTORIAL = {
  steps: [
    { id: 'welcome', kind: 'card', title: 'Welcome, Keeper!', text: 'Your terrarium is empty. Want a quick tour of how it all works?',
      buttons: [['Show me!', 'next', 'green'], ['Skip', 'skip', 'gray']] },
    { id: 'egg', kind: 'world', title: 'Grab your first egg', text: 'Walk up to the glowing egg and press E.', art: 'voxel/Egg_Moss',
      world: { x: 960, y: 690, key: 'voxel/Egg_Moss' } },
    { id: 'eggs', kind: 'ui', target: '#tile-eggs', side: 'left', title: 'Your eggs live here', text: 'Open the Eggs menu to see what you picked up.' },
    { id: 'incubate', kind: 'ui', target: '#p-eggs .incub', side: 'top', wait: 800, title: 'Time to hatch', text: 'Pick the Moss Egg, then press Incubate.',
      prep() { try { Eggs.sel = 'moss'; Eggs.render(false); } catch (e) { } } },
    { id: 'daily', kind: 'ui', target: '#btn-daily', side: 'right', wait: 500, title: 'Free rewards', text: 'Come back every day for a free reward. Claim your first now!',
      prep() { try { Incubators.hide && Incubators.hide(); } catch (e) { } if (Panels.cur) Panels.close(true); $$('.ovl.in').forEach(o => o.classList.remove('in')); } },
    { id: 'done', kind: 'card', title: 'You’re all set!', text: 'Grow, hatch and collect. Your terrarium is waiting.', art: 'voxel/Terrarium',
      prep() { if (Panels.cur) Panels.close(true); },
      buttons: [['Let’s go!', 'finish', 'green']] },
  ],
};

const Tutorial = {
  on: false, i: -1, el: null, off: [], timer: null,
  get steps() { return TUTORIAL.steps; },
  get cur() { return this.steps[this.i]; },
  // ---- lifecycle ----
  start() {
    this.end(true); this.on = true; this.i = -1;
    if (Panels.cur) Panels.close(true);
    const root = html(`<div id="tut"><div class="tut-b t"></div><div class="tut-b b"></div><div class="tut-b l"></div><div class="tut-b r"></div>
      <div class="tut-hole"></div><div class="tut-ptr">${this.POINTER}</div>
      <div class="tut-prog"></div>
      <button class="tut-skip" data-tut="skip">${T('Skip tour', { fs: 22, tf: 'cream' })}</button></div>`);
    $('#stage').appendChild(root); this.el = root;
    root.addEventListener('click', e => { const b = e.target.closest('[data-tut]'); if (!b) return; const a = b.dataset.tut; Snd.click(); if (a === 'next') this.go(this.i + 1); else if (a === 'skip') this.skip(); else if (a === 'finish') this.finish(); });
    const key = e => { const s = this.cur; if (s && s.kind === 'world' && (e.key === 'e' || e.key === 'E')) this.grab(); };
    const cap = e => { const s = this.cur; if (!s || s.kind !== 'ui') return; const t = $(s.target); if (t && t.contains(e.target)) this.next(); };
    document.addEventListener('keydown', key); document.addEventListener('click', cap, true);
    this.off = [() => document.removeEventListener('keydown', key), () => document.removeEventListener('click', cap, true)];
    this.go(0);
  },
  next() { const s = this.cur; clearInterval(this.timer); this.setDim(false); setTimeout(() => { if (this.cur === s) this.go(this.i + 1); }, 480 / S.speed); },
  go(i) {
    if (!this.on) return; clearInterval(this.timer); this.clearStage(); this.i = i; const s = this.cur; if (!s) return this.finish();
    this.progress(); if (s.prep) s.prep();
    if (s.kind === 'card') return this.card(s);
    if (s.kind === 'world') return this.world(s);
    this.setDim(false);
    setTimeout(() => { if (!this.on || this.cur !== s) return; this.spot(s); this.timer = setInterval(() => this.spot(s, true), 250); }, (s.wait || 0) / S.speed);
  },
  // ---- the themed pieces ----
  // a speech card in the Welcome Back style: purple header strip, studded body, the Keeper on the left
  cardHTML(s, extra = '') {
    return `<div class="tut-head"><span class="dots"></span>${T(s.title, { fs: 34 })}</div>
      <div class="tut-body studs"><div class="tut-keeper">${IMG(s.art || 'voxel/Keeper', '', 'icon lg')}</div>
        <div class="tut-copy">${T(s.text, { fs: 24, tf: 'cream', cls: 'l wrap', st: 'white-space:normal;text-align:left;max-width:360px' })}${extra}</div></div>`;
  },
  card(s) {
    this.setDim(false); this.el.classList.remove('worldy');
    const btns = (s.buttons || []).map(([l, a, c]) => skin(c, T(l, { fs: 30 }), { btn: 1, cls: 'tut-btn', attrs: `data-tut="${a}"` })).join('');
    const w = html(`<div class="dlg tut-card in">${this.cardHTML(s)}<div class="tut-btns">${btns}</div></div>`);
    this.el.appendChild(w); this.stage = w; Snd.whoosh(); w.style.cssText = ''; requestAnimationFrame(() => w.classList.add('pop'));
    if (s.id === 'done') { Snd.fanfare && Snd.fanfare(2); FX.confetti(960, 330, ['#b8f82e', '#ffd54a', '#ffffff', '#6ff0c0'], 44, 240, .9); }
  },
  world(s) {
    this.setDim(false); this.el.classList.add('worldy');
    const say = html(`<div class="dlg tut-say top">${this.cardHTML(s)}</div>`), w = s.world,
      m = html(`<div class="tut-egg" style="left:${w.x}px;top:${w.y}px"><div class="tut-ekey"><span>E</span></div>${IMG(w.key, '', 'icon lg')}<i class="tut-shadow"></i></div>`);
    say.style.cssText = 'left:50%;top:120px;margin-left:-300px'; this.el.appendChild(say); this.el.appendChild(m); this.stage = [say, m]; this.marker = m;
    requestAnimationFrame(() => { say.classList.add('pop'); m.classList.add('in'); }); Snd.whoosh();
    m.addEventListener('click', () => this.grab());
  },
  grab() {
    const m = this.marker; if (!m || m.classList.contains('got')) return; m.classList.add('got');
    const [x, y] = centerOf(m); FX.sparkle(x, y, 10); Snd.pop(); G.eggs.moss = (G.eggs.moss || 0) + 1; Notify.eggFlight(x, y);
    const s = this.cur; setTimeout(() => { if (this.cur === s) this.go(this.i + 1); }, 1000 / S.speed);
  },
  // ---- spotlight ----
  rect(el) { const r = el.getBoundingClientRect(), sr = $('#stage').getBoundingClientRect(), k = STAGE.scale || 1; return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; },
  spot(s, quiet) {
    const t = $(s.target); if (!t || !t.offsetParent) return;
    const r = this.rect(t), pad = 12, x = r.x - pad, y = r.y - pad, w = r.w + pad * 2, h = r.h + pad * 2, W = 1920, H = 1080;
    const set = (cls, l, tp, ww, hh) => { const n = $('.tut-b.' + cls, this.el); n.style.cssText = `left:${l}px;top:${tp}px;width:${Math.max(0, ww)}px;height:${Math.max(0, hh)}px`; };
    set('t', 0, 0, W, y); set('b', 0, y + h, W, H - y - h); set('l', 0, y, x, h); set('r', x + w, y, W - x - w, h);
    $('.tut-hole', this.el).style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const ptr = $('.tut-ptr', this.el); ptr.style.left = (x + w * .62) + 'px'; ptr.style.top = (y + h * .66) + 'px';
    if (!this.stage || this.stage.dataset.id !== s.id) {
      if (this.stage) this.stage.remove();
      const c = html(`<div class="dlg tut-say ${s.side || 'bottom'}" data-id="${s.id}">${this.cardHTML(s)}</div>`); this.el.appendChild(c); this.stage = c; requestAnimationFrame(() => c.classList.add('pop'));
    }
    const c = this.stage, cw = 560, ch = c.offsetHeight || 150; let sx, sy;
    if (s.side === 'left') { sx = x - cw - 40; sy = y + h / 2 - ch / 2; } else if (s.side === 'right') { sx = x + w + 40; sy = y + h / 2 - ch / 2; } else if (s.side === 'top') { sx = x + w / 2 - cw / 2; sy = y - ch - 40; } else { sx = x + w / 2 - cw / 2; sy = y + h + 40; }
    c.style.left = clamp(sx, 20, W - cw - 20) + 'px'; c.style.top = clamp(sy, 20, H - ch - 20) + 'px';
    if (!this.dimmed) { this.setDim(true); Snd.whoosh(); }
  },
  setDim(on) { this.dimmed = on; this.el && this.el.classList.toggle('dim', on); },
  progress() { const p = $('.tut-prog', this.el); if (!p) return; const n = this.steps.length; p.innerHTML = this.steps.map((_, i) => `<i class="${i < this.i ? 'done' : i === this.i ? 'now' : ''}"></i>`).join(''); p.classList.toggle('show', this.i > 0 && this.i < n - 1); },
  clearStage() { [].concat(this.stage || []).forEach(n => n && n.remove()); this.stage = null; this.marker = null; this.dimmed = false; if (this.el) { this.el.classList.remove('dim', 'worldy'); } },
  finish() { clearInterval(this.timer); if (Panels.cur) Panels.close(true); Snd.pop(); this.end(); },
  skip() { Snd.close(); this.end(); },
  end(silent) {
    clearInterval(this.timer); this.off.forEach(f => f()); this.off = []; this.clearStage();
    if (this.el) { const el = this.el; el.classList.add('leave'); setTimeout(() => el.remove(), silent ? 0 : 320 / S.speed); }
    this.el = null; this.on = false; this.i = -1;
  },
  POINTER: `<svg viewBox="0 0 48 56" width="64" height="74"><path d="M8 4v38l10-9 7 16 8-4-7-15h14z" fill="#fff" stroke="#10151f" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
};
