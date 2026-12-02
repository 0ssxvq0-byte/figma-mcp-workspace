'use strict';
// ====================================================================================================
// ADVENT CALENDAR (round 20): when the Christmas theme is on, Daily Rewards becomes a 24-day Advent Calendar.
// Every day is a wrapped door; what is behind an unopened door stays HIDDEN until it is claimed.
// Days up to today's date can be opened (missed days can still be caught up); later days stay shut.
// Roblox: 24 entries in a ModuleScript, claimed days saved per player, "today" from os.date("*t").day in December.
// ====================================================================================================
const advEgg = id => { const e = EGGS.find(x => x.id === id); return { kind: 'egg', egg: id, icon: e.icon, name: e.name }; };
const advCash = n => ({ kind: 'cash', amt: n, icon: n >= 50000 ? 'pk/coins3' : n >= 10000 ? 'pk/coins2' : 'pk/coins1', name: fmt(n) + ' Shillings' });
const ADVENT = [
  advCash(1000), advEgg('moss'), { kind: 'potion', icon: 'pk/potion', name: 'Luck Potion' }, advCash(5000), advEgg('pebble'), { kind: 'potion', icon: 'pk/potion_blue', name: 'Shilling Potion' },
  { kind: 'luck', mult: 2, icon: 'pk/clover', name: 'Server Luck x2' }, advCash(10000), advEgg('fern'), { kind: 'potion', icon: 'pk/potion_purple', name: 'Hatch Potion' }, advCash(25000), advEgg('amber'),
  { kind: 'potion', icon: 'pk/potion', name: '2x Luck Potion' }, advCash(50000), advEgg('dusk'), { kind: 'luck', mult: 3, icon: 'pk/clover2', name: 'Server Luck x3' }, advCash(75000), advEgg('canopy'),
  { kind: 'gift', icon: 'pk/gift', name: 'Mystery Gift' }, advCash(100000), { kind: 'potion', icon: 'pk/potion_blue', name: '2x Shilling Potion' }, advCash(250000), { kind: 'luck', mult: 4, icon: 'pk/clover3', name: 'Rainbow Luck x4' },
  advEgg('primordial'),
].map((r, i) => ({ ...r, n: i + 1 }));

// EDIT HERE: special tiles. 'wide' spans 2 columns, 'big' spans the whole row; label = the banner across the tile.
// Layout maths (4 columns): 22 normal tiles + one wide (2) + one big (4) = 28 cells = 7 full rows, so no gaps.
// If you change which days are special, keep (normal + 2 x wide + 4 x big) a multiple of 4 and put a wide tile where a row has 2 free cells.
const ADVENT_SPECIAL = { 7: { size: 'wide', label: 'Week one bonus!' }, 24: { size: 'big', label: 'Christmas Eve!' } };

const Advent = {
  claimed: new Set(), offset: 0,
  today() { return Math.max(1, Math.min(24, new Date().getDate() + this.offset)); },
  state(n) { return this.claimed.has(n) ? 'open' : n <= this.today() ? 'ready' : 'shut'; },
  anyReady() { return ADVENT.some(d => this.state(d.n) === 'ready'); },
  // round 23: every door is one of the user's 9 present paintings (assets/advent/present_N_*.png, cut from their sprite sheet).
  // EDIT HERE: PRESENTS = the art list; pick() = which present a day gets (special days fixed in PRESENT_FOR).
  // Wide/big tiles: the present is drawn at full height in the middle and its left edge strip (strip_N) is repeated sideways.
  PRESENTS: ['present_1_gold_dots', 'present_2_purple_zigzag', 'present_3_cream_confetti', 'present_4_blue_stripes', 'present_5_red_snowflakes', 'present_6_green_holly', 'present_7_plaid', 'present_8_teal_candycane', 'present_9_gold_grand'],
  PRESENT_FOR: { 7: 6, 24: 9 },
  pick(n) { return this.PRESENT_FOR[n] || [5, 1, 4, 2, 8, 3, 7, 6][(n * 3) % 8]; },
  teaser(d) { return d.n === 24 ? 'The big one!' : d.kind === 'egg' ? 'Something round…' : d.kind === 'cash' ? 'Jingles a bit' : d.kind === 'potion' ? 'Sloshes when shaken' : d.kind === 'luck' ? 'Feels lucky' : 'A mystery!'; },
  door(d) {
    const st = this.state(d.n), sp = ADVENT_SPECIAL[d.n], big = sp && sp.size === 'big', wide = sp && sp.size === 'wide', W = this.WRAP, n = d.n - 1;
    const k = this.pick(d.n), art = `background-image:url(${A('advent/' + this.PRESENTS[k - 1])}),url(${A('advent/strip_' + k)})`;
    const inside = st === 'open' ? `<div class="adv-in">${IMG(d.icon, '', 'icon')}${T(d.name, { fs: 20, cls: 'adv-nm' })}<div class="adv-got">${PK('check', 22)}${T('Opened', { fs: 15, tf: 'green' })}</div></div>`
      : `<div class="adv-in hid">${T('?', { fs: 64, tf: 'muted' })}</div>`;
    const foot = st === 'ready' ? `<div class="adv-foot go">${T('Tap to open!', { fs: 19, tf: 'yellow' })}</div>`
      : st === 'shut' ? `<div class="adv-foot">${PK('lock', 20)}${T(`Opens Dec ${d.n}`, { fs: 17, tf: 'cream' })}</div>` : '';
    const hint = st === 'open' ? '' : `<div class="adv-hint">${T(this.teaser(d), { fs: 18, tf: 'cream' })}</div>`;
    const banner = sp ? `<div class="adv-ban">${big ? PK('star', 34) : ''}${T(sp.label, { fs: big ? 26 : 20, tf: 'white' })}${big ? PK('star', 34) : ''}</div>` : '';
    return `<div class="adv ${st} ${sp ? sp.size : ''} rv" data-n="${d.n}" ${st === 'ready' ? `data-adv="${d.n}"` : ''}>
      ${inside}
      ${st === 'open' ? '' : `<div class="adv-door"><i class="adv-back"></i><div class="adv-face" style="${art}">${banner}
        <div class="adv-tag"><span class="adv-day">${T('DEC', { fs: 14, tf: 'ink' })}${T(String(d.n), { fs: big ? 40 : 34, tf: 'ink' })}</span></div>${hint}${foot}</div></div>`}</div>`;
  },
  // pop the tiles in as they scroll into view, same as the Store (Store.reveal, 18_store.js)
  reveal(g) {
    const sc = g.querySelector('.adv-grid'); if (!sc) return; if (this._io) this._io.disconnect();
    let batch = 0, t0 = 0;
    this._io = new IntersectionObserver(es => {
      const now = performance.now(); if (now - t0 > 140) batch = 0; t0 = now;
      es.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left).forEach(e => {
        const c = e.target, root = e.rootBounds, above = !!root && e.boundingClientRect.top < root.top;
        if (e.isIntersecting) { c.style.transitionDelay = (batch++ * 70 / S.speed) + 'ms'; c.classList.toggle('rv-up', above); c.classList.add('rv-in'); }
        else { c.style.transitionDelay = '0ms'; c.classList.toggle('rv-up', above); c.classList.remove('rv-in'); }
      });
    }, { root: sc, threshold: .08 });
    sc.querySelectorAll('.adv.rv').forEach(c => this._io.observe(c));
  },
  render(animate) {
    const g = $('#dgrid'); if (!g) return;
    g.classList.add('advent'); g.innerHTML = `<div class="adv-grid scroll">${ADVENT.map(d => this.door(d)).join('')}</div>`;
    // scroll to the first door you can open
    requestAnimationFrame(() => { const f = g.querySelector('.adv.ready') || g.querySelector('.adv.shut'); const sc = g.querySelector('.adv-grid'); if (f && sc) sc.scrollTop = Math.max(0, f.offsetTop - 20); });
    requestAnimationFrame(() => requestAnimationFrame(() => this.reveal(g)));
    { const t = $('#d-streak .t'); if (t) setT(t, `Day ${this.today()} of 24`); }
    this.badge();
  },
  badge() { const any = this.anyReady(); $('#badge-daily')?.classList.toggle('gone', !any); },
  claim(n, quiet) {
    if (this.state(n) !== 'ready') return; this.claimed.add(n);
    const d = ADVENT[n - 1], el = $(`.adv[data-n="${n}"]`); if (!el) { this.apply(d); return; }
    el.removeAttribute('data-adv'); el.classList.remove('ready'); el.classList.add('opening');
    el.querySelector('.adv-in').outerHTML = `<div class="adv-in">${IMG(d.icon, '', 'icon')}${T(d.name, { fs: 20, cls: 'adv-nm' })}<div class="adv-got">${PK('check', 22)}${T('Opened', { fs: 15, tf: 'green' })}</div></div>`;
    el.querySelector('.adv-foot')?.remove(); Snd.claim();
    const [x, y] = centerOf(el);
    setTimeout(() => { const dr = el.querySelector('.adv-door'); setTimeout(() => dr && dr.remove(), 1100 / S.speed); el.classList.add('open'); FX.sparkle(x, y, 10, ['#ffffff', '#ffd54a', '#ff6a78', '#6fe07a']); FX.ring(x, y, '#fff3a0', 120);
      if (n === 24) { FX.confetti(x, y, ['#ff3b4e', '#3fbf5a', '#ffd54a', '#ffffff'], 60, 360, 1.1); if (G.settings.shake) Notify.shakeScreen(6, 360); }
      const target = d.kind === 'cash' ? $('#money') : d.kind === 'egg' ? $('#tile-eggs') : $('#events');
      if (!quiet || n === 24) Fly.to(d.kind === 'cash' ? 'coin' : d.icon, x, y, target, { n: d.kind === 'cash' ? 5 : 1, size: 70, onArrive: (i) => { if (d.kind !== 'cash' || i === 4) this.apply(d); } });
      else this.apply(d);
      this.badge(); }, 380 / S.speed);
  },
  claimAll() {
    const ready = ADVENT.filter(d => this.state(d.n) === 'ready');
    if (!ready.length) { Snd.error(); Notify.toast({ kind: 'info', title: 'Nothing to open', sub: 'Come back tomorrow for the next door', key: 'noadv' }); return; }
    ready.forEach((d, i) => setTimeout(() => this.claim(d.n, true), i * 260 / S.speed));
  },
  apply(d) {
    if (d.kind === 'cash') Cash.add(d.amt);
    else if (d.kind === 'egg') { G.eggs[d.egg] = (G.eggs[d.egg] || 0) + 1; Notify.eggArrive && Notify.eggArrive(); }
    else if (d.kind === 'luck') { G.events = true; Notify.event({ icon: 'voxel/Clover_Tier1', title: d.name + '!', sub: 'Advent gift · 10 minutes', c: 'green' }); return; }
    Notify.toast({ kind: 'gift', title: d.name, sub: `Advent Calendar · Day ${d.n}`, icon: d.icon, key: 'adv' + d.n });
  },
  // Christmas on/off: rename Daily Rewards <-> Advent Calendar everywhere and redraw if it is open
  retitle() {
    const on = G.xmas, title = on ? 'Advent Calendar' : 'Daily Rewards'; Cal.sync();
    const ht = $('#p-daily .phead .ttl .t'); if (ht) setT(ht, title);
    const hb = $('#btn-daily .content > .t'); if (hb) setT(hb, title);
    Panels.defs.daily.title = title;
    if (!on) { $('#dgrid')?.classList.remove('advent'); { const t = $('#d-streak .t'); if (t) setT(t, G.daily.streak + ' day streak'); } }
    if (Panels.cur === 'daily') Daily.render(true); else if (on) this.badge(); else Daily.badge();
  },
};
