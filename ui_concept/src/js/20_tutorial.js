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
//   icon      the asset key shown in the step badge (an icon, not a character): 'pk/star', 'voxel/Egg_Moss'...
//   color     header skin colour ('green' by default)
//   allow     panel ids this step may open; opening ANY other menu dismisses the tour (e.g. the Shop)
//   target    CSS selector of the element to light up (kind 'ui')
//   side      where the speech card sits: 'left' | 'right' | 'top' | 'bottom'
//   wait      ms to wait before showing (let a panel finish opening)
//   prep()    run when the step starts (open a panel, select something...)
//   world     { x, y, key, done } for kind 'world' (screen position + art + a function that finishes it)
// No mascot: every card is a mini panel (same header strip as the game's windows) with an icon badge.
// Roblox: one ScreenGui, high DisplayOrder. Dim = four Frames around the target (sized from AbsolutePosition /
//   AbsoluteSize), ring = UIStroke Frame, pointer = ImageLabel tweened in a loop, cards = the Welcome Back frame
//   template. Steps = a ModuleScript table like the one below.
// ====================================================================================================
const TUTORIAL = {
  steps: [
    { id: 'welcome', kind: 'card', icon: 'pk/leaf', title: 'Welcome, Keeper!',
      text: 'This little terrarium is all yours. Let’s hatch your very first critter. It only takes a minute!',
      buttons: [['Let’s go!', 'next', 'green'], ['Skip tour', 'skip', 'gray']] },
    { id: 'egg', kind: 'world', icon: 'voxel/Egg_Moss', title: 'Ooh, what’s that?', text: 'A wild egg just rolled in! Walk up to it and press E before it wobbles away.',
      world: { x: 960, y: 690, key: 'voxel/Egg_Moss' } },
    { id: 'eggs', kind: 'ui', icon: 'voxel/Egg_Moss', target: '#tile-eggs', side: 'left', allow: ['eggs'], title: 'Into the satchel!', text: 'Every egg you collect waits in here. Tap Eggs to peek inside.' },
    { id: 'incubate', kind: 'ui', icon: 'pk/clock', color: 'gold', target: '#p-eggs .incub', side: 'top', wait: 800, allow: ['eggs'], title: 'Warm it up!', text: 'Pick your Moss Egg and hit Incubate. Something in there is already wiggling…',
      prep() { try { Eggs.sel = 'moss'; Eggs.render(false); } catch (e) { } } },
    { id: 'daily', kind: 'ui', icon: 'misc/cal31', color: 'blue', target: '#btn-daily', side: 'right', wait: 500, allow: ['daily'], title: 'Free stuff, every day!', text: 'Come back daily for a new reward, and Day 7 is something special. Your first gift is ready now!',
      prep() { try { Incubators.hide && Incubators.hide(); } catch (e) { } if (Panels.cur) Panels.close(true); $$('.ovl.in').forEach(o => o.classList.remove('in')); } },
    { id: 'done', kind: 'card', icon: 'pk/star', color: 'gold', title: 'You’re a natural!', text: 'Your terrarium is up and running. Hatch, collect and fill that Field Guide. The rarest critters are still out there!',
      prep() { if (Panels.cur) Panels.close(true); },
      buttons: [['Let’s grow!', 'finish', 'green']] },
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
      ${this.BAR}</div>`);
    $('#stage').appendChild(root); this.el = root;
    // every badge icon is centred on its VISUAL mass (2.5D icons carry their shading to one side, so box-centring looks off)
    new MutationObserver(() => root.querySelectorAll('.tb-disc img:not([data-c]), .tb-medal-disc img:not([data-c])').forEach(i => Tutorial.centreIcon(i))).observe(root, { childList: true, subtree: true }); requestAnimationFrame(() => root.classList.add('on'));
    root.addEventListener('click', e => { const b = e.target.closest('[data-tut]'); if (!b) return; const a = b.dataset.tut; Snd.click(); if (a === 'next') this.go(this.i + 1); else if (a === 'skip') this.skip(); else if (a === 'finish') this.finish(); });
    const key = e => { const s = this.cur; if (s && s.kind === 'world' && (e.key === 'e' || e.key === 'E')) this.grab(); };
    const cap = e => { const s = this.cur; if (!s || s.kind !== 'ui') return; const t = $(s.target); if (t && t.contains(e.target)) this.next(); };
    document.addEventListener('keydown', key); document.addEventListener('click', cap, true);
    const onPanel = id => { const s2 = this.cur; if (!this.on || !s2) return; if ((s2.allow || []).includes(id)) return; this.dismiss(); };
    Bus.on('panel', onPanel);
    this.off = [() => document.removeEventListener('keydown', key), () => document.removeEventListener('click', cap, true), () => { const l = Bus.h.panel || []; const k = l.indexOf(onPanel); if (k >= 0) l.splice(k, 1); }];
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
    return `${skin(s.color || 'green', `<div class="dots"></div>${T(s.title, { fs: 36 })}`, { cls: 'tut-head' })}
      <div class="tut-badge"><i class="tb-ring"></i><i class="tb-glow"></i><div class="tb-disc">${IMG(s.icon || 'pk/star', '', 'icon')}</div></div>
      <div class="tut-body"><div class="tut-copy">${T(s.text, { fs: 25, tf: 'cream', cls: 'l wrap', st: 'white-space:normal;text-align:left' })}${extra}</div></div>`;
  },
  card(s) {
    this.setDim(false); this.el.classList.remove('worldy');
    const btns = (s.buttons || []).map(([l, a, c]) => skin(c, T(l, { fs: 30 }), { btn: 1, cls: 'tut-btn', attrs: `data-tut="${a}"` })).join('');
    const w = html(`<div class="dlg tut-card in tc-${s.id}">${this.cardHTML(s)}<div class="tut-btns">${btns}</div></div>`);
    this.el.appendChild(w); this.stage = w; Snd.whoosh(); w.style.cssText = ''; requestAnimationFrame(() => w.classList.add('pop'));
    if (s.id === 'done') { Snd.fanfare && Snd.fanfare(2); FX.confetti(960, 330, ['#b8f82e', '#ffd54a', '#ffffff', '#6ff0c0'], 44, 240, .9); }
  },
  world(s) {
    this.setDim(false); this.el.classList.add('worldy');
    const say = html(`<div class="dlg tut-say top">${this.cardHTML(s)}</div>`), w = s.world,
      m = html(`<div class="tut-egg" style="left:${w.x}px;top:${w.y}px"><div class="tut-ekey"><span>E</span></div>${IMG(w.key, '', 'icon lg')}<i class="tut-shadow"></i></div>`);
    say.style.cssText = 'left:50%;top:200px;margin-left:-280px'; this.el.appendChild(say); this.el.appendChild(m); this.stage = [say, m]; this.marker = m;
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
  // ---- the TOUR BAR (bottom centre). Round 22 redesign: a themed plate with the current step's icon in a medal on the left,
  // "TOUR · STEP 2 OF 4" + the step title, a rail with one checkpoint per task (ticks when done, pulses on the current one),
  // and a red Skip button. EDIT: markup is BAR below, styles are the "TOUR BAR" block at the end of 98_tutorial.css.
  // Only real tasks are counted (not the welcome / finish cards).
  BAR: `<div class="tut-bar"><div class="tb-medal"><i class="tb-medal-ring"></i><div class="tb-medal-disc"></div></div>
      <div class="tb-mid"><div class="tb-top"><span class="tb-chip"></span><span class="tb-ttl"></span></div><div class="tut-prog"><div class="tb-rail"><i class="tb-fill"></i></div><div class="tb-nodes"></div></div></div>
      <div class="tb-skipw" data-tut="skip"></div></div>`,
  progress() {
    const bar = $('.tut-bar', this.el); if (!bar) return; const n = this.steps.length, k = this.i, tasks = n - 2, s = this.cur || {}, at = Math.min(Math.max(k, 1), tasks);
    $('.tb-nodes', bar).innerHTML = Array.from({ length: tasks }, (_, j) => `<i class="tb-node ${j + 1 < k ? 'done' : j + 1 === k ? 'now' : ''}" style="left:${((j + 1) / tasks * 100).toFixed(2)}%">${j + 1 < k ? PK('check', 22) : T(String(j + 1), { fs: 15 })}</i>`).join('');
    $('.tb-fill', bar).style.width = (((at - 1) + (k >= 1 && k <= tasks ? .5 : 1)) / tasks * 100).toFixed(1) + '%';
    $('.tb-chip', bar).innerHTML = T(`TOUR \u00b7 STEP ${at} OF ${tasks}`, { fs: 16, tf: 'yellow' });
    $('.tb-ttl', bar).innerHTML = T(s.title || '', { fs: 26 });
    const disc = $('.tb-medal-disc', bar); if (s.icon && disc.dataset.icon !== s.icon) { disc.dataset.icon = s.icon; disc.innerHTML = IMG(s.icon, '', 'icon'); disc.classList.remove('pop'); void disc.offsetWidth; disc.classList.add('pop'); }
    const sk = $('.tb-skipw', bar); if (!sk.firstChild) sk.innerHTML = skin('red', T('Skip', { fs: 22 }) + T('\u2715', { fs: 18 }), { btn: 1, cls: 'tut-skip', attrs: 'data-tut="skip"' });
    bar.classList.toggle('show', k > 0 && k < n - 1); },
  clearStage() { [].concat(this.stage || []).forEach(n => { if (!n) return; n.classList.remove('pop'); n.classList.add('bye'); setTimeout(() => n.parentNode && n.parentNode.removeChild(n), 300 / S.speed); }); this.stage = null; this.marker = null; this.dimmed = false; if (this.el) { this.el.classList.remove('dim', 'worldy'); } },
  finish() { clearInterval(this.timer); if (Panels.cur) Panels.close(true); Snd.pop(); this.end(); },
  skip() { Snd.close(); this.end(); },
  // another menu was opened mid-tour: get out of the way quietly
  dismiss() { if (!this.on) return; this.end(); Notify.toast({ kind: 'info', title: 'Tour closed', sub: 'Have fun exploring!', key: 'tutoff', dur: 1800 }); },
  end(silent) {
    clearInterval(this.timer); this.off.forEach(f => f()); this.off = []; this.clearStage();
    if (this.el) { const el = this.el; el.classList.add('leave'); setTimeout(() => el.remove(), silent ? 0 : 320 / S.speed); }
    this.el = null; this.on = false; this.i = -1;
  },
  _cc: {},
  centreIcon(img) {
    img.dataset.c = 1;
    const go = () => { let o = this._cc[img.src];
      if (!o) { const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.drawImage(img, 0, 0, N, N);
        const d = x.getImageData(0, 0, N, N).data; let sx = 0, sy = 0, sw = 0;
        let x0 = N, x1 = 0, y0 = N, y1 = 0;
        for (let k = 0; k < N * N; k++) { const a = d[k * 4 + 3]; if (a > 60) { const px = k % N, py = (k / N) | 0; sx += px * a; sy += py * a; sw += a; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
        // halfway between the weighted centre and the bounding-box centre: shading pulls the first, odd silhouettes pull the second
        o = this._cc[img.src] = sw ? [(N - 1) / 2 - (sx / sw + (x0 + x1) / 2) / 2, (N - 1) / 2 - (sy / sw + (y0 + y1) / 2) / 2].map(v => v / N) : [0, 0]; }
      const w = img.offsetWidth || 66; img.style.translate = `${(o[0] * w).toFixed(1)}px ${(o[1] * w).toFixed(1)}px`; };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  },
  POINTER: `<svg viewBox="0 0 48 56" width="64" height="74"><path d="M8 4v38l10-9 7 16 8-4-7-15h14z" fill="#fff" stroke="#10151f" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
};
