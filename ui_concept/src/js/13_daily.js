'use strict';
// ====================================================================================================
// DAILY REWARDS: claimable cards pulse and sparkle, claiming flips the card, bursts, flies the reward into the
// right HUD counter and slams a CLAIMED stamp. Claim All plays them one after another.
// ====================================================================================================
const DAYS = [
  { n: 1, icon: 'voxel/Shillings_Tier1', name: '500 Shillings', kind: 'cash', amt: 500, skin: 'blue' },
  { n: 2, icon: 'voxel/Egg_Moss', name: 'Moss Egg', kind: 'egg', egg: 'moss', skin: 'blue' },
  { n: 3, icon: 'voxel/Clover_Tier1', name: 'Server Luck x2', kind: 'luck', skin: 'blue' },
  { n: 4, icon: 'voxel/Shillings_Tier2', name: '5K Shillings', kind: 'cash', amt: 5000, skin: 'purple' },
  { n: 5, icon: 'voxel/Egg_Fern', name: 'Fern Egg', kind: 'egg', egg: 'fern', skin: 'purple' },
  { n: 6, icon: 'voxel/Shillings_Tier3', name: '25K Shillings', kind: 'cash', amt: 25000, skin: 'gold' },
  { n: 7, icon: 'voxel/Egg_Primordial', name: 'Primordial Egg', kind: 'egg', egg: 'primordial', skin: 'rainbow' },
];
const Daily = {
  state(d) { return G.daily.claimed.includes(d.n) ? 'claimed' : d.n <= G.daily.day ? 'ready' : 'locked'; },
  def: {
    id: 'daily', color: 'blue', title: 'Daily Rewards', iconHTML: CAL(146), hud: 'btn-daily',
    head: `<div class="streak">${IMG('voxel/Decor_Fern', 'width:46px;height:46px')}<span id="d-streak">${T(G.daily.streak + ' day streak', { fs: 28 })}</span></div>
           <div class="skin gold btn claimall" data-claimall="1"><i class="shine"></i><div class="content">${T('CLAIM ALL', { fs: 34 })}</div></div>`,
    build() { return '<div id="dgrid"></div>'; },
    init(n) {
      n.addEventListener('click', e => {
        const ad = e.target.closest('[data-adv]'); if (ad) return Advent.claim(+ad.dataset.adv);
        const b = e.target.closest('[data-claim]'); if (b) return Daily.claim(+b.dataset.claim);
        if (e.target.closest('[data-claimall]')) return G.xmas ? Advent.claimAll() : Daily.claimAll();
      });
    },
    onOpen() { Daily.render(true); },
  },
  render(animate) {
    if (G.xmas) return Advent.render(animate);   // Christmas: the 24-day Advent Calendar
    const g = $('#dgrid'); if (!g) return; g.classList.toggle('advent', false);
    g.innerHTML = DAYS.map((d, i) => {
      const st = this.state(d), big = d.n === 7;
      const btn = st === 'claimed' ? skin('gray', T('CLAIMED', { fs: 32 }), { cls: 'dstat' }) : st === 'ready' ? skin('green', T('CLAIM', { fs: big ? 38 : 34 }), { btn: 1, cls: 'dstat pulse', attrs: `data-claim="${d.n}"` }) : skin('dark', `${IMG('pk/lock', 'width:30px;height:30px', 'icon plain')}${T(d.n === G.daily.day + 1 ? 'Tomorrow' : 'Day ' + d.n, { fs: 28, tf: d.n === G.daily.day + 1 ? 'gold' : 'cream' })}`, { cls: 'dstat dlock' });
      return `<div class="dcard ${st} ${big ? 'big' : ''} stg" data-n="${d.n}" style="--i:${i}">
        <div class="skin ${d.skin} dsk" style="--fa:${i * 23}deg"><div class="glow"></div>${big ? `<div class="drays">${raysSVG(16, '#ffffff', .75, 9)}</div>` : ''}
          <div class="content dcont">${T('DAY ' + d.n, { fs: big ? 62 : 44, tf: big ? 'gold' : 'white' })}<div class="dico">${IMG(d.icon, `width:${big ? 200 : 104}px;height:${big ? 200 : 104}px`, 'icon lg dimg')}</div>${T(d.name, { fs: big ? 32 : 25, cls: 'dname' })}${btn}</div>
          ${['a', 'b', 'c', 'd'].map(k => `<i class="spk ${k}"></i>`).join('')}
          <div class="dstamp"><svg viewBox="0 0 24 24"><path d="M4 12.5 L10 18.5 L20 6.5" fill="none" stroke="#0b0f1d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12.5 L10 18.5 L20 6.5" fill="none" stroke="#8aff2a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
        ${big ? `<div class="op">${T('OP', { fs: 40, tf: 'red' })}</div>` : ''}</div>`;
    }).join('');
    if (Panels.cur === 'daily') g.querySelectorAll('.stg').forEach((e, i) => e.style.setProperty('--i', i));
    // when re-rendering after a claim there is no stagger needed
    if (!animate) g.querySelectorAll('.stg').forEach(e => { e.style.transition = 'none'; e.style.opacity = 1; e.style.transform = 'none'; });
    this.badge();
  },
  badge() { if (G.xmas) return Advent.badge(); const any = DAYS.some(d => this.state(d) === 'ready'); $('#badge-daily').classList.toggle('gone', !any); const g = $('#dgrid'); if (g) g.classList.toggle('has-ready', any); },
  claim(n, quiet) {
    const d = DAYS[n - 1]; if (this.state(d) !== 'ready') return;
    G.daily.claimed.push(n);
    const card = $(`.dcard[data-n="${n}"]`); if (!card) { this.apply(d, 0, 0); return; }
    const sk = card.querySelector('.dsk'), ico = card.querySelector('.dimg'), [x, y] = centerOf(ico);
    Snd.claim();
    if (n === 7) return this.mega(d, card, sk, ico);
    anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(.92)', offset: .2 }, { transform: 'scale(1.06) rotateY(180deg)', offset: .55 }, { transform: 'scale(1) rotateY(360deg)' }], { dur: 560, ease: 'out', fill: 'none' });
    setTimeout(() => {
      card.className = card.className.replace('ready', 'claimed') + ' stamping';
      sk.querySelector('.dstat')?.remove();
      const st = html(skin('gray', T('CLAIMED', { fs: d.n === 7 ? 36 : 32 }), { cls: 'dstat' })); sk.querySelector('.dcont').appendChild(st);
      Snd.stamp();
      FX.confetti(x, y, [RCOL[d.n === 7 ? 'mythic' : 'legendary'], '#ffd54a', '#ffffff', '#8aff2a'], d.n === 7 ? 46 : 22, 220, .8); FX.ring(x, y, '#ffffff', 190); FX.sparkle(x, y, 10);
      const target = d.kind === 'cash' ? $('#money') : d.kind === 'egg' ? $('#tile-eggs') : $('#events');
      Fly.to(d.kind === 'cash' ? 'coin' : d.icon, x, y, target, { n: d.kind === 'cash' ? 7 : 1, size: 76, onArrive: i => this.apply(d, i, d.kind === 'cash' ? 7 : 1) });
      this.badge();
    }, 260 / S.speed);
  },
  // DAY 7: the streak finale. The card charges up and shakes harder, the screen flashes, then a full-screen reveal
  mega(d, card, sk, ico) {
    const shake = G.settings.shake; card.classList.add('d7charge'); FX.sparkle(...centerOf(ico), 8);
    [0, 300, 560, 760].forEach((t, i) => setTimeout(() => { FX.ring(...centerOf(ico), i === 3 ? '#fff3a0' : '#ffffff', 120 + i * 40); if (shake) Notify.shakeScreen(2 + i * 2, 200); }, t / S.speed));
    setTimeout(() => {
      card.classList.remove('d7charge'); card.className = card.className.replace('ready', 'claimed') + ' stamping';
      sk.querySelector('.dstat')?.remove(); sk.querySelector('.dcont').appendChild(html(skin('gray', T('CLAIMED', { fs: 36 }), { cls: 'dstat' })));
      anim($('#flash'), [{ opacity: 0 }, { opacity: .85, offset: .15 }, { opacity: 0 }], { dur: 600, ease: 'linear', fill: 'none' }); if (shake) Notify.shakeScreen(12, 520);
      const o = html(`<div class="d7"><div class="d7-dim"></div><div class="d7-rays"></div><div class="d7-rays r2"></div><div class="d7-glow"></div>
        <div class="d7-top">${T('STREAK COMPLETE', { fs: 40, tf: 'yellow' })}</div>
        <div class="d7-title">${'DAY 7!'.split('').map((c, i) => `<span style="--i:${i}">${T(c === ' ' ? '\u00a0' : c, { fs: 150, tf: 'gold' })}</span>`).join('')}</div>
        <div class="d7-egg">${IMG(d.icon, '', 'icon')}<i class="d7-shadow"></i></div>
        <div class="d7-name">${T(d.name, { fs: 54, tf: 'purple' })}${T('Mythic chance · only from a full week', { fs: 26, tf: 'cream' })}</div>
        <div class="skin gold btn d7-ok"><i class="shine"></i><div class="content">${T('AWESOME!', { fs: 40 })}</div></div></div>`);
      $('#overlays').appendChild(o); void o.offsetWidth; o.classList.add('in');
      const fountain = (x, dir) => FX.burst(x, 1080, { n: 40, col: [RCOL.mythic, '#ffd54a', '#ffffff', '#8aff2a', '#ff5d8f', '#4cc9ff'], shape: ['sq', 'star', 'sq'], speed: [900, 1500], ang: dir < 0 ? [-110, -70] : [-110, -70], size: [9, 18], life: [1.4, 2.4], g: 1100, drag: .8, vr: 10 });
      fountain(260, 1); fountain(1660, -1);
      setTimeout(() => { fountain(560, 1); fountain(1360, -1); FX.confetti(960, 420, [RCOL.mythic, '#ffd54a', '#ffffff'], 70, 360, 1.2); }, 380 / S.speed);
      const iv = setInterval(() => FX.sparkle(960 + rnd(-260, 260), 560 + rnd(-180, 140), 5, ['#ffffff', '#fff3a0', '#e3b8ff']), 260 / S.speed);
      const done = () => { if (o._done) return; o._done = true; clearInterval(iv); o.classList.remove('in'); o.classList.add('out');
        const [x, y] = centerOf(o.querySelector('.d7-egg')); setTimeout(() => o.remove(), 420 / S.speed);
        Fly.to(d.icon, x, y, $('#tile-eggs'), { n: 1, size: 150, onArrive: i => this.apply(d, i, 1) }); this.badge(); };
      o.querySelector('.d7-ok').addEventListener('click', e => { e.stopPropagation(); done(); });
      o.addEventListener('click', e => { if (o.classList.contains('in') && Date.now() - o._t > 900) done(); }); o._t = Date.now();
      setTimeout(done, 6500 / S.speed);
    }, 1000 / S.speed);
  },
  apply(d, i, total) {
    if (d.kind === 'cash') { if (i === total - 1) Cash.add(d.amt); else Snd.coin(); }
    else if (d.kind === 'egg') { G.eggs[d.egg]++; Notify.eggArrive(); Notify.toast({ kind: 'gift', title: EGGS.find(e => e.id === d.egg).name + ' claimed!', sub: 'Added to your egg inventory', icon: d.icon }); }
    else { G.events = true; Notify.event({ icon: 'voxel/Clover_Tier1', title: 'Server Luck x2!', sub: 'Lasts 10 minutes · Daily reward', c: 'green' }); }
  },
  claimAll() {
    const ready = DAYS.filter(d => this.state(d) === 'ready');
    if (!ready.length) { Snd.error(); const b = $('.claimall'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Notify.toast({ kind: 'info', title: 'Nothing to claim', sub: 'Come back tomorrow for your next reward', key: 'nodaily' }); return; }
    ready.forEach((d, i) => setTimeout(() => this.claim(d.n, true), i * 420 / S.speed));
  },
  nextDay() { if (G.xmas) {   // round 23: really advances (HUD + header calendar numbers follow), one toast per day, stops at Dec 24
      if (Advent.today() >= 24) { Notify.toast({ kind: 'info', title: 'Every door is unlocked', sub: 'Advent Calendar \u00b7 Day 24', key: 'advmax' }); return; }
      Advent.offset++; const d = Advent.today(); Cal.sync(); if (Panels.cur === 'daily') Advent.render(false); else Advent.badge();
      Notify.toast({ kind: 'gift', title: 'A new door is ready!', sub: 'Advent Calendar \u00b7 Day ' + d, key: 'newday' + d }); return; } G.daily.day = Math.min(7, G.daily.day + 1); G.daily.streak++; setTimeout(() => Cal.sync(), 0); if (Panels.cur === 'daily') this.render(false); this.badge(); Notify.toast({ kind: 'gift', title: 'A new reward is ready!', sub: 'Day ' + G.daily.day + ' of your streak', key: 'newday' }); { const t = $('#d-streak .t'); if (t) setT(t, G.daily.streak + ' day streak'); } },
};
Panels.register(Daily.def);
