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
    { id: 'welcome', kind: 'card', mood: 'wave', title: 'Psst! Over here!',
      text: 'I’m the Keeper. Every great terrarium starts with a single egg… and I happen to have a spare. Want me to show you around?',
      buttons: [['Show me around!', 'next', 'green'], ['I’ll explore', 'skip', 'gray']] },
    { id: 'egg', kind: 'world', mood: 'point', title: 'First things first', text: 'See that glowing egg? It’s yours. Walk over and press E to scoop it up.',
      world: { x: 960, y: 690, key: 'voxel/Egg_Moss' } },
    { id: 'eggs', kind: 'ui', mood: 'happy', target: '#tile-eggs', side: 'left', title: 'Nice catch!', text: 'Every egg you find lands in here. Tap Eggs to take a look.' },
    { id: 'incubate', kind: 'ui', mood: 'point', target: '#p-eggs .incub', side: 'top', wait: 800, title: 'Let’s get it hatching', text: 'Pick your Moss Egg and hit Incubate. Something’s already wriggling in there…',
      prep() { try { Eggs.sel = 'moss'; Eggs.render(false); } catch (e) { } } },
    { id: 'daily', kind: 'ui', mood: 'wink', target: '#btn-daily', side: 'right', wait: 500, title: 'One last secret', text: 'Pop back every day and I’ll have a free gift waiting. Your first one’s ready now!',
      prep() { try { Incubators.hide && Incubators.hide(); } catch (e) { } if (Panels.cur) Panels.close(true); $$('.ovl.in').forEach(o => o.classList.remove('in')); } },
    { id: 'done', kind: 'card', mood: 'happy', title: 'You’re a natural!', text: 'Your terrarium is ready to grow. If you need anything, you’ll find me at my shop.',
      prep() { if (Panels.cur) Panels.close(true); },
      buttons: [['Let’s grow!', 'finish', 'green']] },
  ],
};

// The Keeper, drawn as clean vector art so he matches the icon style (no voxels). mood: wave | point | happy | wink
const KEEPER_SVG = mood => `<svg class="kp kp-${mood}" viewBox="0 0 160 170" width="150" height="160">
  <ellipse cx="80" cy="163" rx="46" ry="6" fill="rgba(0,0,0,.25)"/>
  <path d="M30 168 C30 128 50 116 80 116 C110 116 130 128 130 168Z" fill="#3d7f3a" stroke="#10151f" stroke-width="4"/>
  <path d="M66 118 L80 140 L94 118Z" fill="#f4e7c8" stroke="#10151f" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="80" cy="143" r="4" fill="#ffd54a" stroke="#10151f" stroke-width="2.5"/>
  <g class="kp-head">
    <circle cx="80" cy="80" r="44" fill="#f2c6a0" stroke="#10151f" stroke-width="4"/>
    <ellipse cx="55" cy="92" rx="8" ry="5" fill="#ff9c8a" opacity=".7"/><ellipse cx="105" cy="92" rx="8" ry="5" fill="#ff9c8a" opacity=".7"/>
    <g class="kp-eyes"><g class="kp-eye l"><ellipse cx="64" cy="80" rx="8" ry="10" fill="#10151f"/><circle cx="66.5" cy="76" r="3" fill="#fff"/></g>
      <g class="kp-eye r"><ellipse cx="96" cy="80" rx="8" ry="10" fill="#10151f"/><circle cx="98.5" cy="76" r="3" fill="#fff"/></g>
      <path class="kp-wk" d="M88 81 Q96 75 104 81" fill="none" stroke="#10151f" stroke-width="4" stroke-linecap="round"/></g>
    <path d="M66 99 Q80 ${mood === 'happy' || mood === 'wave' ? 112 : 106} 94 99" fill="${mood === 'happy' || mood === 'wave' ? '#7a2a2a' : 'none'}" stroke="#10151f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 60 Q80 46 136 60 L130 70 Q80 58 30 70Z" fill="#7a5a32" stroke="#10151f" stroke-width="4" stroke-linejoin="round"/>
    <path d="M44 62 Q46 22 80 20 Q114 22 116 62 Q80 52 44 62Z" fill="#8f6a3a" stroke="#10151f" stroke-width="4" stroke-linejoin="round"/>
    <path d="M46 56 Q80 47 114 56 L114 62 Q80 53 46 62Z" fill="#3d7f3a"/>
    <g class="kp-leaf"><path d="M104 44 Q124 24 132 40 Q118 56 104 44Z" fill="#6ada12" stroke="#10151f" stroke-width="3.5" stroke-linejoin="round"/><path d="M106 44 Q118 38 128 40" fill="none" stroke="#3b9c22" stroke-width="2.4"/></g>
  </g>
  <g class="kp-arm"><path d="M122 132 Q140 112 144 96" fill="none" stroke="#10151f" stroke-width="15" stroke-linecap="round"/><path d="M122 132 Q140 112 144 96" fill="none" stroke="#3d7f3a" stroke-width="9" stroke-linecap="round"/><circle cx="144" cy="94" r="9" fill="#f2c6a0" stroke="#10151f" stroke-width="3.5"/></g>
</svg>`;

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
    $('#stage').appendChild(root); this.el = root; requestAnimationFrame(() => root.classList.add('on'));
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
      <div class="tut-body studs"><div class="tut-keeper">${KEEPER_SVG(s.mood || 'happy')}</div>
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
    if (!this.dimmed) this.el.classList.add('snap'); else this.el.classList.remove('snap');
    const set = (cls, l, tp, ww, hh) => { const n = $('.tut-b.' + cls, this.el); n.style.cssText = `left:${l}px;top:${tp}px;width:${Math.max(0, ww)}px;height:${Math.max(0, hh)}px`; };
    set('t', 0, 0, W, y); set('b', 0, y + h, W, H - y - h); set('l', 0, y, x, h); set('r', x + w, y, W - x - w, h);
    $('.tut-hole', this.el).style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const ptr = $('.tut-ptr', this.el); ptr.style.left = (x + w * .62) + 'px'; ptr.style.top = (y + h * .66) + 'px';
    if (!this.stage || this.stage.dataset.id !== s.id) {
      if (this.stage) { const o = this.stage; o.classList.remove('pop'); o.classList.add('bye'); setTimeout(() => o.parentNode && o.parentNode.removeChild(o), 300 / S.speed); }
      const c = html(`<div class="dlg tut-say ${s.side || 'bottom'}" data-id="${s.id}">${this.cardHTML(s)}</div>`); c.classList.add('fresh'); this.el.appendChild(c); this.stage = c; c._new = true;
    }
    const c = this.stage, cw = 560, ch = c.offsetHeight || 150; let sx, sy;
    if (s.side === 'left') { sx = x - cw - 40; sy = y + h / 2 - ch / 2; } else if (s.side === 'right') { sx = x + w + 40; sy = y + h / 2 - ch / 2; } else if (s.side === 'top') { sx = x + w / 2 - cw / 2; sy = y - ch - 40; } else { sx = x + w / 2 - cw / 2; sy = y + h + 40; }
    c.style.left = clamp(sx, 20, W - cw - 20) + 'px'; c.style.top = clamp(sy, 20, H - ch - 20) + 'px';
    if (c._new) { c._new = false; void c.offsetWidth; requestAnimationFrame(() => { c.classList.remove('fresh'); c.classList.add('pop'); }); }
    if (!this.dimmed) { void this.el.offsetWidth; this.setDim(true); Snd.whoosh(); requestAnimationFrame(() => this.el && this.el.classList.remove('snap')); }
  },
  setDim(on) { this.dimmed = on; this.el && this.el.classList.toggle('dim', on); },
  progress() { const p = $('.tut-prog', this.el); if (!p) return; const n = this.steps.length; p.innerHTML = this.steps.map((_, i) => `<i class="${i < this.i ? 'done' : i === this.i ? 'now' : ''}"></i>`).join(''); p.classList.toggle('show', this.i > 0 && this.i < n - 1); },
  clearStage() { [].concat(this.stage || []).forEach(n => { if (!n) return; n.classList.remove('pop'); n.classList.add('bye'); setTimeout(() => n.parentNode && n.parentNode.removeChild(n), 300 / S.speed); }); this.stage = null; this.marker = null; this.dimmed = false; if (this.el) { this.el.classList.remove('dim', 'worldy'); } },
  finish() { clearInterval(this.timer); if (Panels.cur) Panels.close(true); Snd.pop(); this.end(); },
  skip() { Snd.close(); this.end(); },
  end(silent) {
    clearInterval(this.timer); this.off.forEach(f => f()); this.off = []; this.clearStage();
    if (this.el) { const el = this.el; el.classList.add('leave'); setTimeout(() => el.remove(), silent ? 0 : 320 / S.speed); }
    this.el = null; this.on = false; this.i = -1;
  },
  POINTER: `<svg viewBox="0 0 48 56" width="64" height="74"><path d="M8 4v38l10-9 7 16 8-4-7-15h14z" fill="#fff" stroke="#10151f" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
};
