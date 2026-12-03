'use strict';
// ====================================================================================================
// REMAINING SCREENS: Store (Robux), Field Guide, Upgrades, Egg Inventory, Settings + Codes, Rebirth, Welcome Back
// ====================================================================================================
// (the Robux Store lives in 18_store.js)

// ---------------------------------------------------------------- FIELD GUIDE
const Guide = {
  sel: 20, filter: 'all',
  def: {
    id: 'guide', color: 'blue', title: 'Field Guide', iconHTML: PK('book', 146), hud: 'tile-guide',
    head: `<div class="gprog bar green-fill"><div class="fill" id="g-fill" style="--p:0%"></div><div class="content" style="justify-content:center" id="g-prog">${T('0 / 30 discovered', { fs: 24 })}</div></div>`,
    build() { const cnt = r => { const l = SPECIES.filter(x => r === 'all' || x.rar === r); return l.filter(x => x.found).length + '/' + l.length; }; return `<div class="g-top stg">${['all', ...RAR].map(r => skin(r === 'all' ? 'blue' : 'r-' + r, T((r === 'all' ? 'All' : RNAME[r]) + ' ' + cnt(r), { fs: 17 }), { btn: 1, cls: 'gfil' + (r === 'all' ? ' on' : ''), attrs: `data-gf="${r}"` })).join('')}</div>
      <div class="g-grid scroll stg" id="g-grid"></div><div class="g-det stg" id="g-det"></div><div class="g-ms stg" id="g-ms"></div>`; },
    init(n) { n.addEventListener('click', e => { const v = e.target.closest('[data-view]'); if (v) { CardView.show(SPECIES[+v.dataset.view]); return; } const f = e.target.closest('[data-gf]'); if (f) { Snd.tab(); Guide.filter = f.dataset.gf; n.querySelectorAll('.gfil').forEach(x => x.classList.toggle('on', x === f)); Guide.grid(true); return; } const c = e.target.closest('[data-sp]'); if (c) { Guide.sel = +c.dataset.sp; Snd.pop(); Guide.grid(false); Guide.detail(); return; } const m = e.target.closest('[data-ms]'); if (m && m.classList.contains('ready')) { m.classList.remove('ready'); m.classList.add('got'); Snd.claim(); const [x, y] = centerOf(m); FX.confetti(x, y, ['#ffd54a', '#fff', '#8aff2a'], 20, 160, .6); Cash.add(5000); } }); },
    onOpen() { Guide.grid(true); Guide.detail(); Guide.ms(); },
  },
  grid(anim) {
    const g = $('#g-grid'); const list = SPECIES.filter(s => this.filter === 'all' || s.rar === this.filter);
    g.innerHTML = list.map((s, i) => `<div class="gc ${s.found ? '' : 'unk'} ${s.id === this.sel ? 'sel' : ''} ${anim ? 'rin' : ''}" data-sp="${s.id}" style="animation-delay:${i * 18 / S.speed}ms"><div class="skin ${s.found ? 'r-' + s.rar : 'unknown'} gcs"><div class="content" style="flex-direction:column;gap:0;padding-top:6px">${IMG(s.icon, 'width:70px;height:70px', 'icon' + (s.found ? '' : ' sil'))}${T(s.found ? s.name : '???', { fs: s.name.length > 12 ? 16 : 19 })}</div><i class="gdot" style="--rc:${RCOL[s.rar]}"></i></div></div>`).join('');
  },
  // detail page: a framed mini-diorama built from the SAME swappable layers as the hatch card (CARD_BG), then the entry text
  detail() {
    const s = SPECIES[this.sel], d = $('#g-det'), job = JOBS[s.job], f = s.found, rar = s.rar;
    const lay = k => `<div class="gd-l l-${k}">${cardLayer(k, s, rar)}</div>`;
    d.className = 'g-det stg rar-' + rar + (f ? '' : ' unk');
    d.innerHTML = `<div class="gd-scene" style="--rc:${RCOL[rar]};--rl:${RLIGHT[rar]}">${lay('sky')}${lay('land')}${lay('far')}${lay('mid')}
        <div class="gd-cr">${IMG(s.icon, '', 'icon lg' + (f ? '' : ' sil'))}<i class="gd-sh"></i></div>${lay('fg')}
        ${f ? '' : `<div class="gd-q">${T('?', { fs: 96, tf: 'muted' })}</div>`}<i class="gd-glare"></i>
        <div class="gd-no">${T('#' + String(s.no).padStart(2, '0'), { fs: 20 })}</div></div>
      <div class="gd-name">${T(f ? s.name : 'Undiscovered', { fs: 30 })}</div>
      <div class="gd-p"><span class="pill r-${rar}">${T(RNAME[rar].toUpperCase(), { fs: 17 })}</span>${f ? `<span class="pill jb">${IMG(job.icon, 'width:20px;height:20px;margin-right:3px', 'icon')}${T(job.label, { fs: 17 })}</span>` : ''}</div>
      <div class="gd-note">${T(f ? noteFor(s) : 'Hatch this species to fill in its Field Guide entry.', { fs: 18, tf: 'cream', cls: 'wrap', st: 'white-space:normal;line-height:1.18' })}</div>
      ${f ? `<div class="gd-stats"><div class="gs-chip">${IMG(job.icon, 'width:24px;height:24px', 'icon plain')}${T(job.fx, { fs: 17, cls: 'l' })}</div><div class="gs-chip num">${PK('check', 22)}${T('Discovered', { fs: 16, tf: 'green' })}</div></div>` : `<div class="gd-stats"><div>${T('Field Guide #' + s.no, { fs: 16, tf: 'muted' })}</div></div>`}
      ${f ? skin('gold', `<i class="vc-ico"><b></b><b></b></i>${T('View Card', { fs: 28 })}`, { btn: 1, cls: 'gd-view', attrs: `data-view="${s.id}"` }) : skin('dark', `${PK('lock', 26)}${T('Not found yet', { fs: 24, tf: 'muted' })}`, { cls: 'gd-view off' })}`;
    d.style.background = '';
    anim(d, [{ transform: 'translateX(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 220, ease: 'back', fill: 'none' });
  },
  ms() {
    // round 24: real counts per rarity (a milestone is ready when every species of that rarity is found)
    const rw = { common: '5K', uncommon: '15K', rare: 'Title', epic: 'Backdrop', legendary: '250K', mythic: 'Backdrop' };
    const ms = RAR.map(r => { const all = SPECIES.filter(x => x.rar === r), f = all.filter(x => x.found).length; return [r, `${r.toUpperCase()} ${f}/${all.length}`, rw[r], f === all.length && all.length ? 'ready' : '']; });
    { const f = SPECIES.filter(x => x.found).length, el = document.querySelector('#g-prog .t'); if (el) setT(el, `${f} / ${SPECIES.length} discovered`); const fl = document.getElementById('g-fill'); if (fl) fl.style.setProperty('--p', Math.round(f / SPECIES.length * 100) + '%'); }
    $('#g-ms').innerHTML = ms.map(([r, l, rw, st]) => `<div class="ms skin r-${r} ${st}" data-ms="1"><div class="content" style="flex-direction:column;gap:0">${T(l, { fs: 15 })}${T(rw, { fs: 24, tf: 'gold' })}</div></div>`).join('');
  },
};
Panels.register(Guide.def);

// ---------------------------------------------------------------- UPGRADES
const Upg = {
  list: [{ n: 'Tank Tier', d: 'Room for 2 more creatures', ic: 'voxel/Terrarium', lv: 0, max: 6, p: 150000 }, { n: 'Incubator Slot', d: 'Hatch another egg at once', ic: 'voxel/Egg_Moss', lv: 0, max: 4, p: 400000 }, { n: 'Satchel Size', d: '+5 egg slots', ic: 'voxel/Satchel', lv: 0, max: 8, p: 90000 },
    { n: 'Faster Hatching', d: 'Eggs hatch 5% faster', ic: 'voxel/PocketWatch', lv: 0, max: 10, p: 60000 }, { n: 'Keeper Discount', d: '3% off in the shop', ic: 'voxel/Keeper', lv: 0, max: 6, p: 250000 }, { n: 'Compost Bin', d: '+8% Bioactivity gain', ic: 'voxel/Seedling', lv: 0, max: 8, p: 120000 }],
  def: {
    id: 'upgrades', color: 'green', title: 'Upgrades', icon: 'voxel/Satchel', hud: 'tab-upg',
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
// money changed while Upgrades / the Keeper's Shop are open: redraw so a button is green ONLY when you can afford it
Bus.on('cash', () => { if (Panels.cur === 'upgrades') Upg.render(false); if (Panels.cur === 'keeper' && typeof Shop !== 'undefined') { clearTimeout(Upg._st); Upg._st = setTimeout(() => Panels.cur === 'keeper' && Shop.render(false), 900 / S.speed); } });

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
  // a toggle flashes its row green for a beat; a few themed toggles also pop a small burst
  react(tgl, k) {
    const row = tgl.closest('.srw'), on = !!G.settings[k];
    if (row) { row.classList.remove('flash', 'flash-off'); void row.offsetWidth; row.classList.add(on ? 'flash' : 'flash-off'); }
    if (!on) return;
    const [x, y] = centerOf(tgl);
    if (k === 'cute') { FX.hearts(x - 20, y - 10, 10); Snd.pop(); }
    else if (k === 'envAnim') FX.leaves(x - 20, y - 10, 9);
    else if (k === 'pvp') FX.sparkle(x - 20, y - 6, 8, ['#ff6a7a', '#ffd0d6', '#ffffff']);
  },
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
        <div class="codes-ft stg">${skin('earth', `${T('CODES', { fs: 28 })}<input id="code-in" maxlength="20" placeholder="Enter code" spellcheck="false" autocomplete="off">${skin('green', T('Redeem', { fs: 30 }), { btn: 1, cls: 'redeem', attrs: 'data-redeem="1"' })}`, { cls: 'cbar' })}<div id="code-res" class="cres"></div></div>`;
    },
    onOpen(n) {
      const sc = n.querySelector('#set-scroll'); sc.scrollTop = 0;
      $('#code-res').className = 'cres';
      n.querySelectorAll('.ms-host, .st-host').forEach(h => h._intro && h._intro());
    },
    init(n) {
      MiniSlider(n.querySelector('#ms-music'), { value: G.settings.music, onInput: v => G.settings.music = v });
      MiniSlider(n.querySelector('#ms-amb'), { value: G.settings.ambience, onInput: v => G.settings.ambience = v });
      MiniSlider(n.querySelector('#ms-ui'), { value: 100, onInput: v => S.volume = v / 200 });
      Steps(n.querySelector('#st-gfx'), ['Low', 'Medium', 'High', 'Ultra'], 3, i => { G.settings.quality = ['Low', 'Medium', 'High', 'Ultra'][i]; });
      Steps(n.querySelector('#st-ara'), ['Off', 'Mild', 'Moderate', 'Full Safe'], 0, i => { G.settings.arachno = i; });
      n.addEventListener('click', e => {
        const g = e.target.closest('[data-tg]'); if (g) { const k = g.dataset.tg; G.settings[k] = !G.settings[k]; g.classList.toggle('on', !!G.settings[k]); Snd.click(); Settings.react(g, k); if (k === 'vines') HUD.vines(); if (k === 'particles') S.quality = G.settings.particles ? .6 : .001; if (k === 'pvp') Notify.toast({ kind: G.settings.pvp ? 'pvp' : 'safe', title: G.settings.pvp ? 'PvP Enabled' : 'PvP Disabled', sub: G.settings.pvp ? 'Other players can fight you in the Wilds' : 'You are safe from other players', key: 'pvp', replace: true }); return; }
        if (e.target.closest('[data-redeem]')) Settings.redeem();
      });
      n.querySelectorAll('.set-col').forEach((col, c) => [...col.children].forEach((r, j) => r.style.setProperty('--i', j + c * .5)));
      const inp = n.querySelector('#code-in'); inp.addEventListener('keydown', e => { if (e.key === 'Enter') Settings.redeem(); e.stopPropagation(); }); inp.addEventListener('input', e => e.target.value = e.target.value.toUpperCase());
    },
  },
  used: new Set(),
  redeem() {
    const inp = $('#code-in'), v = inp.value.trim().toUpperCase(), res = $('#code-res'), valid = { TERRARIUM: 5000, MOSSY: 2500, HELLO: 1000 };
    const show = (cls, txt) => { clearTimeout(this._rt); res.className = 'cres show ' + cls; res.innerHTML = (cls === 'good' ? FI.check(30) : FI.warn(30)) + T(txt, { fs: 24, tf: cls === 'good' ? 'green' : 'white' }); anim(res, [{ transform: 'translate(-50%, 10px) scale(.9)', opacity: 0 }, { transform: 'translate(-50%, 0)', opacity: 1 }], { dur: 260, ease: 'back', fill: 'none' }); this._rt = setTimeout(() => res.classList.remove('show'), 2600 / S.speed); };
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
  host._intro = () => { const target = cur, row = host.closest('.stg'), delay = (parseFloat(row && row.style.getPropertyValue('--i')) || 0) * 55 + 160; cur = 0; show();
    setTimeout(() => { const t0 = performance.now(), D = 520 / S.speed; const f = Loop.add(() => { const p = clamp((performance.now() - t0) / D, 0, 1); cur = target * (1 - Math.pow(1 - p, 3)); show(); if (p >= 1) { cur = target; show(); Loop.del(f); } }); }, delay / S.speed); };
}
function Steps(host, labels, idx, onChange) {
  const n = labels.length;
  host.innerHTML = `<div class="stp"><div class="stt"><div class="stf"></div>${labels.map((l, i) => `<i class="sn" style="left:${i / (n - 1) * 100}%"></i>`).join('')}<div class="sk"></div></div><div class="sls">${labels.map((l, i) => `<span data-i="${i}">${T(l, { fs: 18 })}</span>`).join('')}</div></div>`;
  const t = host.querySelector('.stt'), f = host.querySelector('.stf'), k = host.querySelector('.sk');
  const show = () => { const p = idx / (n - 1) * 100; f.style.width = p + '%'; k.style.left = p + '%'; host.querySelectorAll('.sls span').forEach((s, i) => s.classList.toggle('on', i === idx)); };
  const set = i => { i = clamp(i, 0, n - 1); if (i === idx) return; idx = i; show(); Snd.tick(i / (n - 1)); onChange(i); };
  const at = e => { const r = t.getBoundingClientRect(); return Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * (n - 1)); };
  drag(t, { start: e => set(at(e)), move: e => set(at(e)) }); host.querySelectorAll('.sls span').forEach(s => s.addEventListener('click', () => set(+s.dataset.i))); show();
  host._intro = () => { const keep = idx, row = host.closest('.stg'), delay = (parseFloat(row && row.style.getPropertyValue('--i')) || 0) * 55 + 200; f.style.transition = k.style.transition = 'none'; f.style.width = '0%'; k.style.left = '0%'; void f.offsetWidth;
    setTimeout(() => { f.style.transition = `width ${480 / S.speed}ms cubic-bezier(.22,1,.36,1)`; k.style.transition = `left ${480 / S.speed}ms cubic-bezier(.22,1,.36,1)`; idx = keep; show(); setTimeout(() => { f.style.transition = k.style.transition = ''; }, 520 / S.speed); }, delay / S.speed); };
}
Panels.register(Settings.def);

// ---------------------------------------------------------------- REBIRTH (layout from the original design)
const Rebirth = {
  def: {
    id: 'rebirth', color: 'purple', title: 'Rebirth', iconHTML: FI.rebirth(146), hud: 'tile-reb',
    build() {
      const pc = (a, b) => Math.min(100, Math.round(a / b * 100)), found = SPECIES.filter(s => s.found).length;   // round 24: from the player's real state
      const req = [['pk/coins2', 'Earn 1M Shillings', fmt(G.shillings), pc(G.shillings, 1e6), 'gold'], ['pk/leaf', 'Reach Bioactivity 80', G.bio + ' / 80', pc(G.bio, 80), 'green'], ['pk/book', 'Discover 12 species', found + ' / 12', pc(found, 12), 'green']];
      const rw = [['gold', 'pk/coin', 'Shilling Bonus', 'Your terrarium earns more', 'x1.2 > x1.4', 'gold'], ['emerald', 'pk/clover', 'Egg Luck', 'Rarer eggs on the Runway', '+10%', 'green'], ['blue', 'pk/home', 'New Section', 'The Bog opens on the Runway', 'UNLOCK', 'gold']];
      return `<div class="rb-l">
          <div class="skin purple rb-next stg"><div class="rb-rays">${raysSVG(16, '#ffffff', .55, 6)}</div><div class="content" style="flex-direction:column;gap:0;z-index:4">${T('NEXT REBIRTH', { fs: 24 })}<div class="rb-num">${FI.rebirth(96)}${T(String(G.rebirths), { fs: 100 })}${T('>', { fs: 70, tf: 'gold' })}${T(String(G.rebirths + 1), { fs: 100, tf: 'green' })}</div></div></div>
          <div class="rb-h stg"><i></i>${T('REQUIREMENTS', { fs: 26, tf: 'cream', cls: 'l' })}<b></b></div>
          ${req.map(([ic, n, v, p, c], i) => `<div class="rq stg" style="--i:${i + 2}">${IMG(ic, 'width:64px;height:64px;flex:none', 'icon')}<div class="rqt">${T(n, { fs: 28, cls: 'l' })}<div class="bar ${c === 'green' ? 'green-fill' : ''}" style="height:30px"><div class="fill" style="--p:${p}%"></div><div class="content">${T(v, { fs: 19 })}${T(p + '%', { fs: 19 })}</div></div></div><div class="rqs2">${p >= 100 ? PK('check', 44) : PK('clock', 40)}</div></div>`).join('')}</div>
        <div class="rb-r"><div class="rb-h stg"><i></i>${T('REWARDS', { fs: 26, tf: 'cream', cls: 'l' })}<b></b></div>
          ${rw.map(([c, ic, n, d, v, tf], i) => `<div class="skin ${c} rb-rw stg" style="--i:${i + 1}"><div class="content" style="justify-content:flex-start;gap:14px;padding:0 20px 0 14px">${IMG(ic, 'width:78px;height:78px;flex:none', 'icon lg')}<div class="rwt">${T(n, { fs: 34, cls: 'l' })}${T(d, { fs: 19, tf: 'cream', cls: 'l' })}</div>${T(v, { fs: 34, tf })}</div></div>`).join('')}
          <div class="rb-act stg">${skin('gray', `${PK('lock', 36)}${T('REBIRTH', { fs: 38 })}`, { cls: 'rb-btn' })}${T('Resets Shillings & upgrades.\nKeeps creatures & Field Guide.', { fs: 18, tf: 'cream', cls: 'l' })}</div></div>`;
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
        <div class="wb-btns">${skin('green', T('Collect', { fs: 46 }), { btn: 1, cls: 'wbb', attrs: 'data-col="1"' })}${skin('gold', `${T('Collect x2', { fs: 38 })}${rbxIcon(30)}${T('49', { fs: 36 })}`, { btn: 1, cls: 'wbb', attrs: 'data-col="2"' })}</div></div></div>`);
    Overlay.show(dlg, { closable: false }); dlg.querySelectorAll('.stg').forEach((e, i) => e.style.setProperty('--i', i)); Snd.open();
    setTimeout(() => countTo($('#wb-n .t', dlg), 0, amt, 1500, fmt), 400 / S.speed);
    let tk = 0; const lp = Loop.add(dt => { tk += dt; if (tk > .07) { tk = 0; Snd.tick(Math.random()); } }); setTimeout(() => Loop.del(lp), 1500 / S.speed);
    dlg.addEventListener('click', e => { const b = e.target.closest('[data-col]'); if (!b) return; const mult = +b.dataset.col, [x, y] = centerOf(b); Snd.claim(); FX.coins(x, y, 14); Overlay.hide(); Fly.to('coin', x, y, $('#money'), { n: 8, onArrive: i => { if (i === 7) Cash.add(amt * mult); } }); });
  },
};
