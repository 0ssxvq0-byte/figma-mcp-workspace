'use strict';
// ====================================================================================================
// REMAINING SCREENS: Store (Robux), Field Guide, Upgrades, Egg Inventory, Settings + Codes, Rebirth, Welcome Back
// ====================================================================================================
const robuxBtn = (px = 28, col = '#fff') => `<span class="rbx" style="width:${px}px;height:${px}px;color:${col}"></span>`;

// ---------------------------------------------------------------- STORE
const Store = {
  def: {
    id: 'store', color: 'red', title: 'Store', icon: 'misc/chest', hud: 'tile-store',
    build() {
      const cats = [['feat', 'Featured', 'misc/gift'], ['pass', 'Game Passes', 'voxel/VIP_Crown'], ['luck', 'Server Luck', 'voxel/Clover_Tier2'], ['cash', 'Shillings', 'voxel/Shillings_Tier2']];
      const buy = (p, id) => skin('green', `${robuxBtn(26, '#fff')}${T(String(p), { fs: 30 })}`, { btn: 1, cls: 'sbuy2', attrs: `data-rb="${id}|${p}"` });
      return `<div class="st-side stg">${cats.map(([id, l, ic], i) => skin(i === 0 ? 'red' : 'off', `${IMG(ic, 'width:42px;height:42px')}${T(l, { fs: 24 })}`, { btn: 1, cls: 'scat' + (i === 0 ? ' on' : ''), attrs: `data-cat="${id}"` })).join('')}
        <div class="st-note">${T('Purchases are processed by Roblox. Passes are yours forever.', { fs: 16, tf: 'cream', cls: 'wrap', st: 'width:170px;white-space:normal' })}</div></div>
      <div class="st-main scroll" id="st-main">
        <div class="sec" id="sec-feat"><div class="feat skin gold stg"><div class="frays">${raysSVG(14, '#fff', .8, 4)}</div><div class="content" style="justify-content:flex-start;gap:18px;padding:0 22px">${IMG('misc/gift', 'width:112px;height:112px;flex:none', 'icon lg ico-b')}
          <div class="ftxt">${T('Starter Pack', { fs: 40, cls: 'l' })}${T('5 mixed eggs, 50K Shillings and a Server Luck boost.', { fs: 20, tf: 'cream', cls: 'l' })}<div class="chips">${[['voxel/Egg_Fern', 'x5'], ['voxel/Shilling', '50K'], ['voxel/Clover_Tier1', 'x2']].map(([i, t]) => `<span class="chip">${IMG(i, '')}${T(t, { fs: 19 })}</span>`).join('')}</div></div>${buy(19, 'starter').replace('sbuy2', 'sbuy2 big')}</div>
          <div class="ribbon">${T('BEST VALUE', { fs: 24, tf: 'gold' })}</div><i class="shine"></i></div></div>
        <div class="sec" id="sec-pass"><div class="sl2 stg">${T('GAME PASSES', { fs: 22, tf: 'cream' })}</div><div class="passes">${[['voxel/VIP_Crown', 'VIP', '+25% income, exclusive backdrop', 399, 'gold'], ['voxel/PocketWatch', '2x Hatch Speed', 'Eggs hatch twice as fast', 249, 'blue'], ['voxel/Satchel', 'Bigger Satchel', '+20 egg slots', 149, 'green'], ['voxel/Clover_Tier3', 'Lucky Hatch', '+2% rare chance, forever', 299, 'purple']].map(([ic, n, d, p, c], i) =>
          `<div class="pass skin ${c} stg" style="--i:${i + 2}"><div class="content" style="justify-content:flex-start;gap:12px;padding:0 14px 0 10px">${IMG(ic, 'width:84px;height:84px;flex:none', 'icon lg ico-b')}<div class="ptxt">${T(n, { fs: 29, cls: 'l' })}${T(d, { fs: 16, tf: 'cream', cls: 'l wrap', st: 'width:170px;white-space:normal;line-height:1.05' })}</div>${buy(p, n).replace('sbuy2', 'sbuy2 mid')}</div><i class="shine"></i></div>`).join('')}</div></div>
        <div class="sec" id="sec-luck"><div class="sl2 stg">${T('SERVER LUCK', { fs: 22, tf: 'cream' })}${T('everyone on the server benefits for 15 minutes', { fs: 17, tf: 'muted' })}</div><div class="lucks">${[['voxel/Clover_Tier1', 'x2', 49, 'green'], ['voxel/Clover_Tier2', 'x3', 99, 'gold'], ['voxel/Clover_Tier3', 'x5', 199, 'rainbow']].map(([ic, m, p, c], i) =>
          `<div class="luck skin ${c} stg" style="--i:${i + 3}"><div class="content" style="gap:6px;padding:0 10px 0 6px">${IMG(ic, 'width:92px;height:92px;flex:none', 'icon lg ico-b')}<div class="lcol">${T('Server Luck', { fs: 20, tf: 'cream' })}${T(m, { fs: 54, tf: 'gold' })}${buy(p, 'luck' + m).replace('sbuy2', 'sbuy2 sm')}</div></div><i class="shine"></i></div>`).join('')}</div></div>
        <div class="sec" id="sec-cash"><div class="sl2 stg">${T('SHILLINGS', { fs: 22, tf: 'cream' })}</div><div class="packs">${[['voxel/Shillings_Tier1', '100K', 49, 'blue', ''], ['voxel/Shillings_Tier2', '500K', 149, 'blue', '+10%'], ['voxel/Shillings_Tier3', '2M', 399, 'purple', '+25%'], ['voxel/Shillings_Tier4', '10M', 999, 'gold', '+50%']].map(([ic, a, p, c, b], i) =>
          `<div class="pack skin ${c} stg" style="--i:${i + 4}"><div class="content" style="flex-direction:column;justify-content:space-between;padding:6px 0 9px">${IMG(ic, 'width:104px;height:84px', 'icon lg ico-b')}${T(a, { fs: 36, tf: 'gold' })}${buy(p, 'cash' + a).replace('sbuy2', 'sbuy2 sm')}</div>${b ? `<div class="bonus">${T(b, { fs: 22, tf: 'gold' })}</div>` : ''}<i class="shine"></i></div>`).join('')}</div></div></div>`;
    },
    init(n) {
      n.addEventListener('click', e => {
        const c = e.target.closest('[data-cat]'); if (c) { Snd.tab(); n.querySelectorAll('.scat').forEach(x => { x.classList.toggle('on', x === c); x.classList.toggle('red', x === c); x.classList.toggle('off', x !== c); }); $('#sec-' + c.dataset.cat).scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        const b = e.target.closest('[data-rb]'); if (b) Store.buy(b);
      });
    },
    onOpen() { },
  },
  buy(b) {
    const [id, p] = b.dataset.rb.split('|'), [x, y] = centerOf(b); Snd.buy();
    b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 300);
    FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#ffffff', '#5fd0f2'], 26, 160, .7); FX.sparkle(x, y, 10);
    if (id.startsWith('cash')) { const amt = { '100K': 1e5, '500K': 5e5, '2M': 2e6, '10M': 1e7 }[id.slice(4)]; Fly.to('coin', x, y, $('#money'), { n: 6, onArrive: i => { if (i === 5) Cash.add(amt); } }); }
    else Notify.toast({ kind: 'gift', title: 'Purchase complete!', sub: 'Thanks for supporting the game', icon: 'misc/gift', key: 'rbuy' });
  },
};
Panels.register(Store.def);

// ---------------------------------------------------------------- FIELD GUIDE
const Guide = {
  sel: 20, filter: 'all',
  def: {
    id: 'guide', color: 'blue', title: 'Field Guide', icon: 'voxel/FieldGuide', hud: 'tile-guide',
    head: `<div class="gprog bar green-fill"><div class="fill" id="g-fill" style="--p:47%"></div><div class="content" style="justify-content:center">${T('14 / 30 discovered', { fs: 24 })}</div></div>`,
    build() { const cnt = r => { const l = SPECIES.filter(x => r === 'all' || x.rar === r); return l.filter(x => x.found).length + '/' + l.length; }; return `<div class="g-top stg">${['all', ...RAR].map(r => skin(r === 'all' ? 'blue' : 'r-' + r, T((r === 'all' ? 'All' : RNAME[r]) + ' ' + cnt(r), { fs: 17 }), { btn: 1, cls: 'gfil' + (r === 'all' ? ' on' : ''), attrs: `data-gf="${r}"` })).join('')}</div>
      <div class="g-grid scroll stg" id="g-grid"></div><div class="g-det stg" id="g-det"></div><div class="g-ms stg" id="g-ms"></div>`; },
    init(n) { n.addEventListener('click', e => { const f = e.target.closest('[data-gf]'); if (f) { Snd.tab(); Guide.filter = f.dataset.gf; n.querySelectorAll('.gfil').forEach(x => x.classList.toggle('on', x === f)); Guide.grid(true); return; } const c = e.target.closest('[data-sp]'); if (c) { Guide.sel = +c.dataset.sp; Snd.pop(); Guide.grid(false); Guide.detail(); return; } const m = e.target.closest('[data-ms]'); if (m && m.classList.contains('ready')) { m.classList.remove('ready'); m.classList.add('got'); Snd.claim(); const [x, y] = centerOf(m); FX.confetti(x, y, ['#ffd54a', '#fff', '#8aff2a'], 20, 160, .6); Cash.add(5000); } }); },
    onOpen() { Guide.grid(true); Guide.detail(); Guide.ms(); },
  },
  grid(anim) {
    const g = $('#g-grid'); const list = SPECIES.filter(s => this.filter === 'all' || s.rar === this.filter);
    g.innerHTML = list.map((s, i) => `<div class="gc ${s.found ? '' : 'unk'} ${s.id === this.sel ? 'sel' : ''} ${anim ? 'rin' : ''}" data-sp="${s.id}" style="animation-delay:${i * 18 / S.speed}ms"><div class="skin ${s.found ? 'r-' + s.rar : 'unknown'} gcs"><div class="content" style="flex-direction:column;gap:0;padding-top:6px">${IMG(s.icon, 'width:70px;height:70px', 'icon' + (s.found ? '' : ' sil'))}${T(s.found ? s.name : '???', { fs: s.name.length > 12 ? 16 : 19 })}</div><i class="gdot" style="--rc:${RCOL[s.rar]}"></i></div></div>`).join('');
  },
  detail() {
    const s = SPECIES[this.sel], d = $('#g-det'), job = JOBS[s.job];
    d.innerHTML = `<div class="skin ${s.found ? 'r-' + s.rar : 'unknown'} gd-tile"><div class="glow2"></div><div class="content">${IMG(s.icon, 'width:150px;height:150px;position:relative', 'icon lg' + (s.found ? '' : ' sil'))}</div></div>
      ${T(s.found ? s.name : 'Undiscovered', { fs: 36 })}<div class="gd-p"><span class="pill r-${s.rar}">${T(RNAME[s.rar].toUpperCase(), { fs: 17 })}</span>${s.found ? `<span class="pill jb">${IMG(job.icon, 'width:20px;height:20px;margin-right:3px', 'icon')}${T(job.label, { fs: 17 })}</span>` : ''}</div>
      ${T(s.found ? noteFor(s) : 'Hatch this species to fill in its Field Guide entry.', { fs: 19, tf: 'cream', cls: 'wrap', st: 'width:320px;white-space:normal;line-height:1.15' })}${s.found ? `<div class="gd-job">${IMG(job.icon, 'width:34px;height:34px', 'icon plain')}${T(job.fx, { fs: 21, cls: 'l' })}</div>` : ''}${T('Field Guide #' + s.no, { fs: 16, tf: 'muted' })}`;
    d.style.background = `linear-gradient(180deg, color-mix(in srgb, ${RCOL[s.rar]} 28%, rgba(0,0,0,.3)), rgba(0,0,0,.28))`;
    anim(d, [{ transform: 'translateX(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 220, ease: 'back', fill: 'none' });
  },
  ms() {
    const ms = [['common', 'COMMON 6/8', '5K', 'ready'], ['uncommon', 'UNCOMMON 5/7', '15K', ''], ['rare', 'RARE 3/6', 'Title', ''], ['epic', 'EPIC 0/4', 'Backdrop', ''], ['legendary', 'LEGENDARY 0/2', '250K', ''], ['mythic', 'MYTHIC 0/3', 'Backdrop', '']];
    $('#g-ms').innerHTML = ms.map(([r, l, rw, st]) => `<div class="ms skin r-${r} ${st}" data-ms="1"><div class="content" style="flex-direction:column;gap:0">${T(l, { fs: 15 })}${T(rw, { fs: 24, tf: 'gold' })}</div></div>`).join('');
  },
};
Panels.register(Guide.def);

// ---------------------------------------------------------------- UPGRADES
const Upg = {
  list: [{ n: 'Tank Tier', d: 'Room for 2 more creatures', ic: 'voxel/Terrarium', lv: 2, max: 6, p: 150000 }, { n: 'Incubator Slot', d: 'Hatch another egg at once', ic: 'voxel/Egg_Moss', lv: 1, max: 4, p: 400000 }, { n: 'Satchel Size', d: '+5 egg slots', ic: 'voxel/Satchel', lv: 3, max: 8, p: 90000 },
    { n: 'Faster Hatching', d: 'Eggs hatch 5% faster', ic: 'voxel/PocketWatch', lv: 2, max: 10, p: 60000 }, { n: 'Keeper Discount', d: '3% off in the shop', ic: 'voxel/Keeper', lv: 0, max: 6, p: 250000 }, { n: 'Compost Bin', d: '+8% Bioactivity gain', ic: 'voxel/Seedling', lv: 1, max: 8, p: 120000 }],
  def: {
    id: 'upgrades', color: 'green', title: 'Upgrades', iconHTML: FI.upgrade(140), hud: 'tab-upg',
    build() { return `<div class="upg-grid" id="upg-grid"></div>`; },
    init(n) { n.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) Upg.buy(+b.dataset.u, b); }); },
    onOpen() { Upg.render(true); },
  },
  render(anim) {
    $('#upg-grid').innerHTML = this.list.map((u, i) => { const mx = u.lv >= u.max, ok = G.shillings >= u.p;
      return `<div class="srow perm stg ${anim ? '' : ''}" style="--i:${i}"><div class="skin dark swell"><div class="glow"></div><div class="content">${IMG(u.ic, 'width:92px;height:92px;position:relative')}</div></div><div class="sinfo">${T(u.n, { fs: 34, cls: 'l' })}${T(u.d, { fs: 21, tf: 'cream', cls: 'l' })}<div class="pips">${Array.from({ length: u.max }, (_, k) => `<i class="${k < u.lv ? 'on' : ''}"></i>`).join('')}</div><div class="sprice">${IMG('voxel/Shilling', 'width:32px;height:32px')}${T(mx ? 'MAX' : fmt(u.p), { fs: 34, tf: mx ? 'green' : ok ? 'gold' : 'red' })}</div></div>
        ${skin(mx ? 'gray' : ok ? 'green' : 'gray', T(mx ? 'Maxed' : 'Upgrade', { fs: 28 }), { btn: !mx, cls: 'sbuy' + (mx ? ' disabled' : ''), attrs: mx ? '' : `data-u="${i}"` })}</div>`; }).join('');
  },
  buy(i, b) {
    const u = this.list[i];
    if (G.shillings < u.p) { Snd.error(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); Notify.toast({ kind: 'money', title: 'Not enough Shillings', sub: `You need ${fmt(u.p - G.shillings)} more`, key: 'poor' }); return; }
    const [x, y] = centerOf(b); Cash.add(-u.p); u.lv++; u.p = Math.round(u.p * 1.6 / 1000) * 1000; Snd.buy(); FX.sparkle(x, y, 14); FX.confetti(x, y, ['#8aff2a', '#fff', '#ffd54a'], 18, 140, .6);
    Notify.toast({ kind: 'ok', title: u.n + ' upgraded!', sub: `Level ${u.lv} / ${u.max}`, icon: u.ic, key: 'u' + i });
    setTimeout(() => this.render(false), 250 / S.speed);
  },
};
Panels.register(Upg.def);

// ---------------------------------------------------------------- EGG INVENTORY
const Eggs = {
  sel: 'moss',
  def: {
    id: 'eggs', color: 'emerald', title: 'Egg Inventory', icon: 'voxel/Egg_Moss', hud: 'tile-eggs',
    head: `<div class="ecap bar green-fill"><div class="fill" id="e-fill" style="--p:40%"></div><div class="content" style="justify-content:center">${T('Banked', { fs: 22 })}<span id="e-cnt">${T('12 / 30', { fs: 26 })}</span></div></div>`,
    build() { return `<div class="eg-grid stg" id="eg-grid"></div><div class="eg-det stg" id="eg-det"></div>`; },
    init(n) { n.addEventListener('click', e => { const c = e.target.closest('[data-eg]'); if (c) { Eggs.sel = c.dataset.eg; Snd.pop(); Eggs.render(false); return; } if (e.target.closest('[data-inc]')) Eggs.incubate(); }); },
    onOpen() { Eggs.render(true); },
  },
  render(anim) {
    const tot = eggCount(); setT($('#e-cnt .t'), `${tot} / ${G.eggCap}`); $('#e-fill').style.setProperty('--p', tot / G.eggCap * 100 + '%');
    $('#eg-grid').innerHTML = EGGS.map((e, i) => { const n = G.eggs[e.id]; return `<div class="egc ${n ? '' : 'none'} ${e.id === this.sel ? 'sel' : ''} ${anim ? 'rin' : ''}" data-eg="${e.id}" style="animation-delay:${i * 40 / S.speed}ms"><div class="skin r-${e.rar} egs"><div class="glow2"></div><div class="content">${IMG(e.icon, 'width:96px;height:96px;position:relative', 'icon lg')}<div class="egn">${T('x' + n, { fs: 28, tf: n ? 'white' : 'muted' })}</div></div></div>${T(e.name, { fs: 21 })}</div>`; }).join('');
    const e = EGGS.find(x => x.id === this.sel), n = G.eggs[e.id];
    $('#eg-det').innerHTML = `<div class="skin r-${e.rar} egd"><div class="glow2"></div><div class="content">${IMG(e.icon, 'width:190px;height:190px;position:relative', 'icon lg egg-wob')}</div></div>${T(e.name, { fs: 40 })}<span class="pill r-${e.rar}">${T(RNAME[e.rar].toUpperCase(), { fs: 18 })}</span>
      <div class="egi">${T('Hatch time', { fs: 20, tf: 'cream' })}${T(e.time, { fs: 28, tf: 'gold' })}</div><div class="egi">${T('Can hatch', { fs: 20, tf: 'cream' })}${T(e.hatches, { fs: 22 })}</div>
      ${skin(n ? 'green' : 'gray', T('Incubate', { fs: 40 }), { btn: !!n, cls: 'incub' + (n ? '' : ' disabled'), attrs: n ? 'data-inc="1"' : '' })}`;
  },
  incubate() {
    const e = EGGS.find(x => x.id === this.sel); if (!G.eggs[e.id]) return;
    if (!Incubators.list.length) Incubators.reset();
    const slot = Incubators.list.findIndex(c => c.state === 'empty');
    if (slot < 0) { Snd.error(); Notify.toast({ kind: 'tank', title: 'All incubators are busy', sub: 'Hatch or wait for one to finish', key: 'busy' }); return; }
    G.eggs[e.id]--; Incubators.list[slot] = { egg: e, left: 120, total: 120, state: 'incubating' }; HUD.setEggs(eggCount());
    const b = $('.incub'), [x, y] = centerOf(b); Snd.buy(); FX.sparkle(x, y, 12); Notify.toast({ kind: 'egg', title: e.name + ' is incubating', sub: 'Ready in ' + e.time, icon: e.icon, key: 'inc' }); this.render(false);
  },
};
Panels.register(Eggs.def);

// ---------------------------------------------------------------- SETTINGS + CODES (layout kept from the game: AUDIO / CREATURES / WORLD / GAMEPLAY + a pinned CODES bar)
const Settings = {
  def: {
    id: 'settings', color: 'purple', title: 'Settings', iconHTML: FI.gear(146, '#ffffff'), hud: 'btn-settings', h: 660, top: 190,
    build() {
      const row = (icon, title, sub, ctl) => skin('earth', `${icon}<div class="srtx">${T(title, { fs: 26, cls: 'l' })}${T(sub, { fs: 15, tf: 'cream', cls: 'l' })}</div>${ctl}`, { cls: 'srw stg' });
      const tgl = k => `<div class="tgl ${G.settings[k] ? 'on' : ''}" data-tg="${k}"><i></i><span class="ton">${T('ON', { fs: 15 })}</span><span class="toff">${T('OFF', { fs: 15 })}</span></div>`;
      const mini = (id) => `<div class="ms-host" id="${id}"></div>`;
      const sec = t => T(t, { fs: 26, tf: 'cream', cls: 'l sec stg' });
      return `<div class="set-scroll scroll" id="set-scroll"><div class="set-grid">
        <div class="set-col">${sec('AUDIO')}
          ${row(FI.music(40), 'Music', 'Background music', mini('ms-music'))}${row(FI.leaf(40), 'Ambience', 'Birds, wind and bugs', mini('ms-amb'))}${row(FI.speaker(40), 'UI Sounds', 'Buttons and menus', mini('ms-ui'))}
          ${sec('WORLD')}
          ${row(FI.tree(40), 'Environment Animation', 'Swaying trees and grass', tgl('envAnim'))}${row(FI.sparkle(40), 'Graphics', 'Quality', `<div class="st-host" id="st-gfx"></div>`)}
          ${row(FI.sparkle(40), 'Particle Effects', 'Sparkles, confetti, snow and rain', tgl('particles'))}${row(FI.leaf(40), 'Vine Decorations', 'The vines around the menus', tgl('vines'))}</div>
        <div class="set-col">${sec('CREATURES')}
          ${row(FI.spider(40), 'Arachnophobia', 'Spider look', `<div class="st-host" id="st-ara"></div>`)}${row(FI.bug(40), 'Cute Creatures', 'Friendlier-looking creatures', tgl('cute'))}
          ${sec('GAMEPLAY')}
          ${row(FI.swords(40), 'PvP', 'Let other players fight you', tgl('pvp'))}${row(FI.sparkle(40), 'Screen Shake', 'Shake on big hatches', tgl('shake'))}</div></div></div>
        <div class="codes-ft stg">${skin('earth', `${T('CODES', { fs: 28 })}<input id="code-in" maxlength="20" placeholder="Enter code" spellcheck="false" autocomplete="off">${skin('green', T('Redeem', { fs: 30 }), { btn: 1, cls: 'redeem', attrs: 'data-redeem="1"' })}${skin('gray', T('Credits', { fs: 30 }), { btn: 1, cls: 'redeem cr', attrs: 'data-credits="1"' })}`, { cls: 'cbar' })}<div id="code-res" class="cres"></div></div>`;
    },
    init(n) {
      MiniSlider(n.querySelector('#ms-music'), { value: G.settings.music, onInput: v => G.settings.music = v });
      MiniSlider(n.querySelector('#ms-amb'), { value: G.settings.ambience, onInput: v => G.settings.ambience = v });
      MiniSlider(n.querySelector('#ms-ui'), { value: 100, onInput: v => S.volume = v / 200 });
      Steps(n.querySelector('#st-gfx'), ['Low', 'Medium', 'High', 'Ultra'], 3, i => { G.settings.quality = ['Low', 'Medium', 'High', 'Ultra'][i]; });
      Steps(n.querySelector('#st-ara'), ['Off', 'Mild', 'Moderate', 'Full Safe'], 0, i => { G.settings.arachno = i; });
      n.addEventListener('click', e => {
        const g = e.target.closest('[data-tg]'); if (g) { const k = g.dataset.tg; G.settings[k] = !G.settings[k]; g.classList.toggle('on', !!G.settings[k]); Snd.click(); if (k === 'vines') HUD.vines(); if (k === 'particles') S.quality = G.settings.particles ? .6 : .001; if (k === 'pvp') Notify.toast({ kind: G.settings.pvp ? 'tank' : 'ok', title: G.settings.pvp ? 'PvP enabled' : 'PvP disabled', sub: G.settings.pvp ? 'Other players can fight you in the Wilds' : 'You are safe from other players', key: 'pvp' }); return; }
        if (e.target.closest('[data-redeem]')) Settings.redeem();
        if (e.target.closest('[data-credits]')) { Snd.click(); Notify.toast({ kind: 'info', title: 'Credits', sub: 'Made with love by the Build a Terrarium team', key: 'cr' }); }
      });
      const inp = n.querySelector('#code-in'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') Settings.redeem(); e.stopPropagation(); }); inp.addEventListener('input', e => e.target.value = e.target.value.toUpperCase());
    },
  },
  used: new Set(),
  redeem() {
    const inp = $('#code-in'), v = inp.value.trim().toUpperCase(), res = $('#code-res'), valid = { TERRARIUM: 5000, MOSSY: 2500, HELLO: 1000 };
    const show = (cls, txt) => { res.className = 'cres show ' + cls; res.innerHTML = (cls === 'good' ? FI.check(26) : FI.warn(26)) + T(txt, { fs: 22, tf: cls === 'good' ? 'green' : 'red' }); anim(res, [{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 240, ease: 'back', fill: 'none' }); };
    const bad = t => { Snd.error(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); show('bad', t); };
    if (!v) return bad('Type a code first'); if (this.used.has(v)) return bad('You already used that code');
    if (valid[v]) { this.used.add(v); const [x, y] = centerOf($('.redeem')); Snd.claim(); FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#fff'], 20, 200, .7); show('good', `Redeemed! +${fmt(valid[v])} Shillings`); setTimeout(() => Cash.add(valid[v]), 300 / S.speed); inp.value = ''; return; }
    bad('That code is not valid');
  },
};
// compact slider (row controls) and a stepped slider with labels
function MiniSlider(host, { value, onInput }) {
  host.innerHTML = `<div class="mini"><div class="mt"><div class="mf"></div><div class="mk"></div></div><span class="mv"></span></div>`;
  const t = host.querySelector('.mt'), f = host.querySelector('.mf'), k = host.querySelector('.mk'), v = host.querySelector('.mv'); let cur = value, last = value;
  const show = () => { f.style.width = cur + '%'; k.style.left = cur + '%'; v.innerHTML = T(Math.round(cur) + '%', { fs: 20 }); };
  const set = x => { x = clamp(Math.round(x), 0, 100); if (x === cur) return; cur = x; show(); if (Math.abs(cur - last) >= 5) { last = cur; Snd.tick(cur / 100); } onInput(cur); };
  const at = e => { const r = t.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * 100; };
  drag(t, { start: e => { host.classList.add('active'); set(at(e)); }, move: e => set(at(e)), end: () => host.classList.remove('active') }); show();
}
function Steps(host, labels, idx, onChange) {
  const n = labels.length;
  host.innerHTML = `<div class="stp"><div class="stt"><div class="stf"></div>${labels.map((l, i) => `<i class="sn" style="left:${i / (n - 1) * 100}%"></i>`).join('')}<div class="sk"></div></div><div class="sls">${labels.map((l, i) => `<span data-i="${i}">${T(l, { fs: 13, tf: 'cream' })}</span>`).join('')}</div></div>`;
  const t = host.querySelector('.stt'), f = host.querySelector('.stf'), k = host.querySelector('.sk');
  const show = () => { const p = idx / (n - 1) * 100; f.style.width = p + '%'; k.style.left = p + '%'; host.querySelectorAll('.sls span').forEach((s, i) => s.classList.toggle('on', i === idx)); };
  const set = i => { i = clamp(i, 0, n - 1); if (i === idx) return; idx = i; show(); Snd.tick(i / (n - 1)); onChange(i); };
  const at = e => { const r = t.getBoundingClientRect(); return Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * (n - 1)); };
  drag(t, { start: e => set(at(e)), move: e => set(at(e)) }); host.querySelectorAll('.sls span').forEach(s => s.addEventListener('click', () => set(+s.dataset.i))); show();
}
Panels.register(Settings.def);

// ---------------------------------------------------------------- REBIRTH (layout from the original design)
const Rebirth = {
  def: {
    id: 'rebirth', color: 'purple', title: 'Rebirth', iconHTML: FI.rebirth(146), hud: 'tile-reb',
    build() {
      const req = [['voxel/Shillings_Tier2', 'Earn 1M Shillings', '572,831', 57, 'gold'], ['voxel/Seedling', 'Reach Bioactivity 80', '57 / 80', 71, 'green'], ['voxel/FieldGuide', 'Discover 12 species', '14 / 12', 100, 'green']];
      const rw = [['gold', 'voxel/Shilling', 'Shilling Bonus', 'Your terrarium earns more', 'x1.2 > x1.4', 'gold'], ['emerald', 'voxel/Clover_Tier1', 'Egg Luck', 'Rarer eggs on the Runway', '+10%', 'green'], ['blue', 'voxel/Decor_Fern', 'New Section', 'The Bog opens on the Runway', 'UNLOCK', 'gold']];
      return `<div class="rb-l">
          <div class="skin purple rb-next stg"><div class="rb-rays">${raysSVG(16, '#ffffff', .55, 6)}</div><div class="content" style="flex-direction:column;gap:0;z-index:4">${T('NEXT REBIRTH', { fs: 24 })}<div class="rb-num">${FI.rebirth(96)}${T('4', { fs: 100 })}${T('>', { fs: 70, tf: 'gold' })}${T('5', { fs: 100, tf: 'green' })}</div></div></div>
          ${T('REQUIREMENTS', { fs: 26, tf: 'cream', cls: 'l stg' })}
          ${req.map(([ic, n, v, p, c], i) => `<div class="rq stg" style="--i:${i + 2}">${IMG(ic, 'width:64px;height:64px;flex:none', 'icon')}<div class="rqt">${T(n, { fs: 28, cls: 'l' })}<div class="bar ${c === 'green' ? 'green-fill' : ''}" style="height:30px"><div class="fill" style="--p:${p}%"></div><div class="content">${T(v, { fs: 19 })}${T(p + '%', { fs: 19 })}</div></div></div><div class="rqs ${p >= 100 ? 'ok' : ''}">${p >= 100 ? '<svg viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' : T('-', { fs: 28, tf: 'muted' })}</div></div>`).join('')}</div>
        <div class="rb-r">${T('REWARDS', { fs: 26, tf: 'cream', cls: 'l stg' })}
          ${rw.map(([c, ic, n, d, v, tf], i) => `<div class="skin ${c} rb-rw stg" style="--i:${i + 1}"><div class="content" style="justify-content:flex-start;gap:14px;padding:0 20px 0 14px">${IMG(ic, 'width:78px;height:78px;flex:none', 'icon lg')}<div class="rwt">${T(n, { fs: 34, cls: 'l' })}${T(d, { fs: 19, tf: 'cream', cls: 'l' })}</div>${T(v, { fs: 34, tf })}</div></div>`).join('')}
          <div class="rb-act stg">${skin('gray', `${FI.lock(40)}${T('REBIRTH', { fs: 44 })}`, { cls: 'rb-btn' })}${T('Resets Shillings & upgrades.\nKeeps creatures & Field Guide.', { fs: 20, tf: 'cream', cls: 'l' })}</div></div>`;
    },
  },
};
Panels.register(Rebirth.def);

// ---------------------------------------------------------------- WELCOME BACK
const Welcome = {
  show() {
    if (Panels.cur) Panels.close(true);
    const amt = 184520;
    const dlg = html(`<div class="dlg wb-dlg" style="width:640px"><div class="skin purple wb-head"><div class="content" style="justify-content:center">${T('Welcome back!', { fs: 54 })}</div></div>
      <div class="wb-body studs"><div class="wb-watch stg">${IMG('voxel/PocketWatch', 'width:150px;height:150px', 'icon lg wbw')}</div>${T('You were away for', { fs: 28, tf: 'cream' })}${T('2h 14m', { fs: 48, tf: 'gold' })}${T('Your terrarium earned', { fs: 28, tf: 'cream' })}
        <div class="wb-amt">${IMG('voxel/Shillings_Tier2', 'width:84px;height:84px')}<span id="wb-n">${T('0', { fs: 78, tf: 'gold' })}</span></div>
        <div class="wb-btns">${skin('green', T('Collect', { fs: 46 }), { btn: 1, cls: 'wbb', attrs: 'data-col="1"' })}${skin('gold', `${T('Collect x2', { fs: 38 })}${robuxBtn(30, '#3a2a00')}${T('49', { fs: 36 })}`, { btn: 1, cls: 'wbb', attrs: 'data-col="2"' })}</div></div></div>`);
    Overlay.show(dlg, { closable: false }); dlg.querySelectorAll('.stg').forEach((e, i) => e.style.setProperty('--i', i)); Snd.open();
    setTimeout(() => countTo($('#wb-n .t', dlg), 0, amt, 1500, commas), 400 / S.speed);
    let tk = 0; const lp = Loop.add(dt => { tk += dt; if (tk > .07) { tk = 0; Snd.tick(Math.random()); } }); setTimeout(() => Loop.del(lp), 1500 / S.speed);
    dlg.addEventListener('click', e => { const b = e.target.closest('[data-col]'); if (!b) return; const mult = +b.dataset.col, [x, y] = centerOf(b); Snd.claim(); FX.coins(x, y, 14); Overlay.hide(); Fly.to('coin', x, y, $('#money'), { n: 8, onArrive: i => { if (i === 7) Cash.add(amt * mult); } }); });
  },
};
