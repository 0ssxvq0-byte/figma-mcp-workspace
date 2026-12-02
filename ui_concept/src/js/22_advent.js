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

const Advent = {
  claimed: new Set(), offset: 0,
  today() { return Math.max(1, Math.min(24, new Date().getDate() + this.offset)); },
  state(n) { return this.claimed.has(n) ? 'open' : n <= this.today() ? 'ready' : 'shut'; },
  anyReady() { return ADVENT.some(d => this.state(d.n) === 'ready'); },
  door(d) {
    const st = this.state(d.n), big = d.n === 24;
    const inside = st === 'open' ? `<div class="adv-in">${IMG(d.icon, '', 'icon')}${T(d.name, { fs: 15, cls: 'adv-nm' })}</div>`
      : `<div class="adv-in hid">${T('?', { fs: 54, tf: 'muted' })}</div>`;
    return `<div class="adv ${st} ${big ? 'big' : ''} ${d.n % 2 ? 'r' : 'g'} stg" data-n="${d.n}" style="--i:${d.n - 1}" ${st === 'ready' ? `data-adv="${d.n}"` : ''}>
      ${inside}
      <div class="adv-door"><i class="adv-rib v"></i><i class="adv-rib h"></i><i class="adv-bow"></i><div class="adv-num">${T(String(d.n), { fs: big ? 52 : 40, tf: big ? 'gold' : 'white' })}</div>
        ${st === 'ready' ? `<div class="adv-tap">${T('OPEN!', { fs: 18, tf: 'yellow' })}</div>` : st === 'shut' ? `<div class="adv-lock">${PK('lock', 22)}</div>` : ''}</div></div>`;
  },
  render(animate) {
    const g = $('#dgrid'); if (!g) return;
    g.classList.add('advent'); g.innerHTML = `<div class="adv-grid">${ADVENT.map(d => this.door(d)).join('')}</div>`;
    if (!animate) g.querySelectorAll('.stg').forEach(e => { e.style.transition = 'none'; e.style.opacity = 1; e.style.transform = 'none'; });
    { const t = $('#d-streak .t'); if (t) setT(t, `Day ${this.today()} of 24`); }
    this.badge();
  },
  badge() { const any = this.anyReady(); $('#badge-daily')?.classList.toggle('gone', !any); },
  claim(n, quiet) {
    if (this.state(n) !== 'ready') return; this.claimed.add(n);
    const d = ADVENT[n - 1], el = $(`.adv[data-n="${n}"]`); if (!el) { this.apply(d); return; }
    el.removeAttribute('data-adv'); el.classList.remove('ready'); el.classList.add('opening');
    el.querySelector('.adv-in').outerHTML = `<div class="adv-in">${IMG(d.icon, '', 'icon')}${T(d.name, { fs: 15, cls: 'adv-nm' })}</div>`;
    el.querySelector('.adv-tap')?.remove(); Snd.claim();
    const [x, y] = centerOf(el);
    setTimeout(() => { el.classList.add('open'); FX.sparkle(x, y, 10, ['#ffffff', '#ffd54a', '#ff6a78', '#6fe07a']); FX.ring(x, y, '#fff3a0', 120);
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
    const on = G.xmas, title = on ? 'Advent Calendar' : 'Daily Rewards';
    const ht = $('#p-daily .phead .ttl .t'); if (ht) setT(ht, title);
    const hb = $('#btn-daily .content > .t'); if (hb) setT(hb, title);
    Panels.defs.daily.title = title;
    if (!on) { $('#dgrid')?.classList.remove('advent'); { const t = $('#d-streak .t'); if (t) setT(t, G.daily.streak + ' day streak'); } }
    if (Panels.cur === 'daily') Daily.render(true); else if (on) this.badge(); else Daily.badge();
  },
};
