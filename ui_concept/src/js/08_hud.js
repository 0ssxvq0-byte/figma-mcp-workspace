'use strict';
// ====================================================================================================
// HUD + WORLD + AREA (section indicator) + TELEPORT + INTERACTION PROMPT
// ====================================================================================================
function raysSVG(n, col = '#fffbe6', a = .55, seed = 3) {
  const r = rngSeed(seed), id = 'ry' + (svgUid++); let s = '';
  for (let i = 0; i < n; i++) {
    const c = i * 360 / n + r() * 4, half = (i % 2 ? 3 : 6.5) * Math.PI / 180, len = i % 2 ? 78 : 100, t = c * Math.PI / 180;
    s += `<polygon points="0,0 ${(len * Math.cos(t - half)).toFixed(1)},${(len * Math.sin(t - half)).toFixed(1)} ${(len * Math.cos(t + half)).toFixed(1)},${(len * Math.sin(t + half)).toFixed(1)}"/>`;
  }
  return `<svg viewBox="-100 -100 200 200" width="100%" height="100%"><defs><radialGradient id="${id}" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset=".45" stop-color="${col}" stop-opacity="${a * .55}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><g fill="url(#${id})">${s}</g></svg>`;
}
// button whose sticker icon may overhang the skin (the skin itself clips its content)
function hbtn(color, inner, sticker, o = {}) {
  return `<div class="hb btn hbw ${o.cls || ''}" id="${o.id}" ${o.attrs || ''} style="${o.st || ''}"><div class="skin ${color}" style="position:absolute;inset:0"><i class="shine"></i><div class="content">${inner}</div></div>${sticker || ''}</div>`;
}
const rbxIcon = (px, col = '#fff') => `<span class="rbx" style="width:${px}px;height:${px}px;color:${col}"></span>`;

// ---------------------------------------------------------------------------------------------
// WORLD: the faux game viewport behind the HUD. Sky follows the weather theme, hills follow the area.
// ---------------------------------------------------------------------------------------------
const World = {
  flip: 0,
  set(area, theme, instant) {
    const a = AREAS[area], th = THEMES[theme];
    const sky = (area === 'wilds') ? a.world.sky : (theme === 'day' ? a.world.sky : th.sky);
    const svg = sceneSVG({ step: 3, seed: 3 + Object.keys(AREAS).indexOf(area) * 5, sky, stars: theme === 'night' && area !== 'wilds', sun: theme === 'night' ? { x: 150, y: 28, r: 11, c: '#eef4ff', round: 11 } : (area === 'wilds' ? { x: 60, y: 40, r: 14, c: '#ffb08a' } : { x: 46, y: 28, r: 11, c: '#fff6b0' }),
      layers: [{ c: a.world.hill[0], y: 46, amp: 12 }, { c: a.world.hill[1], y: 34, amp: 10 }, { c: a.world.hill[2], y: 20, amp: 6 }] });
    const host = $('#world'), layer = html(`<div class="wl" style="opacity:${instant ? 1 : 0}">${svg}</div>`);
    host.insertBefore(layer, host.querySelector('.tint') || host.querySelector('.vig'));
    const old = [...host.querySelectorAll('.wl')].filter(n => n !== layer);
    if (!instant) { void layer.offsetWidth; layer.style.opacity = 1; setTimeout(() => old.forEach(n => n.remove()), 520 / S.speed); } else old.forEach(n => n.remove());
    $('#world .tint').style.background = area === 'wilds' ? 'rgba(80,0,10,.2)' : th.tint;
  },
  init() { $('#world').innerHTML = '<div class="tint"></div><div class="vig"></div>'; this.set(G.area, G.theme, true); },
};

// ---------------------------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------------------------
const HUD = {
  shown: { money: 0, bio: 0 },
  build() {
    const h = $('#hud');
    const tab = (id, color, label, fs, icon, open, tele) => hbtn(color, T(label, { fs }), `<div class="stick">${IMG(icon, 'width:100%;height:100%', 'icon lg')}</div>`, { cls: 'tabbtn', id, attrs: `data-tele="${tele}"` });
    h.innerHTML = `
      <div class="hudv" id="hv-back"></div>
      ${skin('earth', IMG('voxel/Gear', 'filter:url(#outline-sm)'), { btn: 1, cls: 'hb', id: 'btn-settings', attrs: 'data-open="settings"' })}
      <div id="area" class="hb"><div class="skin dark pillbg"></div>
        <div class="tile"><div class="skin blue"><div class="content"></div></div></div>
        <div class="txt"><div class="tag"><i class="dot"></i><span class="swap" id="area-tag"></span></div><div class="nm"><span class="swap" id="area-name"></span></div></div>
        <div class="pvpchip skin red"><div class="content" style="position:relative;inset:auto;padding:0 12px 2px">${T('PvP ON', { fs: 22 })}</div></div>
      </div>
      ${tab('tab-shop', 'red', 'Shop', 48, 'voxel/Keeper', 'keeper', 'shop')}
      ${tab('tab-base', 'blue', 'My Terrarium', 42, 'voxel/Terrarium', 'hub', 'plot')}
      ${tab('tab-upg', 'green', 'Upgrades', 38, 'voxel/Satchel', 'upgrades', 'upgrades')}
      <div id="restock">${T('The Keeper restocks in', { fs: 24 })}${T('3m 51s', { fs: 26, tf: 'gold', cls: '', st: '' })}</div>

      ${hbtn('green', T('Daily Rewards', { fs: 37 }), `<div class="stickd">${IMG('misc/calendar', 'width:100%;height:100%', 'icon lg')}</div>`, { cls: 'wide', id: 'btn-daily', attrs: 'data-open="daily"' })}
      <div class="badge" id="badge-daily">${T('!', { fs: 34 })}</div>
      ${skin('red', `<span class="wm rbxwm"></span>${rbxIcon(84)}${T('Store', { fs: 40 })}`, { btn: 1, cls: 'hb tile', id: 'tile-store', attrs: 'data-open="store"' }).replace('<span class="wm rbxwm"></span>', '')}
      ${skin('blue', `${IMG('voxel/FieldGuide_Tilted', '', 'icon lg')}${T('Field\nGuide', { fs: 30, st: 'line-height:.98' })}`, { btn: 1, cls: 'hb tile', id: 'tile-guide', attrs: 'data-open="guide"' })}
      ${skin('purple', `${IMG('misc/rebirth', '', 'icon')}${T('Rebirth', { fs: 42 })}`, { btn: 1, cls: 'hb wide', id: 'tile-reb', attrs: 'data-open="rebirth"' })}

      <div id="starter" class="hb" data-open="store"><div class="rays">${raysSVG(14, '#fffbe6', .8)}</div><div class="ico">${IMG('misc/gift', 'width:100%;height:100%', 'icon lg')}</div><div class="lbl">${T('Starter Pack', { fs: 30 })}</div><div class="price">${rbxIcon(36, '#7dff3a')}${T('19', { fs: 40, tf: 'green' })}</div></div>
      <div id="eggs-cnt">${T('12/30', { fs: 24 })}</div>
      ${skin('emerald', `${IMG('voxel/Egg_Moss', '', 'icon lg')}${T('Eggs', { fs: 36 })}`, { btn: 1, cls: 'hb tile', id: 'tile-eggs', attrs: 'data-open="eggs"' })}

      <div id="rebirths">${IMG('misc/rebirth', '', 'icon')}${T(String(G.rebirths), { fs: 46, tf: 'purple' })}</div>
      <div id="money-row">${IMG('voxel/Shilling', '', 'icon coin')}<span id="money">${T(commas(G.shillings), { fs: 60, tf: 'gold' })}</span>
        ${skin('green', T('+', { fs: 54, st: 'margin-top:-6px' }), { btn: 1, id: 'btn-add', attrs: 'data-open="store"' })}</div>
      <div id="bio-icon">${IMG('voxel/Seedling', 'width:100%;height:100%', 'icon lg')}</div>
      <div id="xpbar"><div class="bar green-fill"><div class="fill" style="--p:57%"></div><div class="content">${T('Bioactivity', { fs: 34 })}<span id="bio-val">${T('57 / 100', { fs: 32 })}</span></div></div></div>
      <div id="income">${T('INCOME', { fs: 15, tf: 'cream' })}${T('1.07x', { fs: 36, tf: 'gold', st: 'margin-top:-2px' })}</div>
      <div id="events"><div class="head">${T('ACTIVE EVENTS', { fs: 22, tf: 'cream' })}</div><div id="ev-list"></div></div>
      <div id="prompt"><div class="key"><span>E</span></div><div id="prompt-t"></div></div>
      <div class="hudv" id="hv-front" style="z-index:30"></div>`;
    // the Store tile uses the real Robux symbol (mask) with the shared outline
    $('#tile-store .rbx').style.filter = 'url(#outline)';
    this.vines();
    this.setArea(G.area, true);
    this.events();
  },
  vines() {
    const back = $('#hv-back'), front = $('#hv-front'); back.innerHTML = front.innerHTML = '';
    if (!G.settings.vines) return;
    const specs = [
      [{ from: ['bottom', 210], to: ['left', 26], seed: 14, out: 15, in: 6, wave: 120, cr: 10 }, [500, 14, 265, 92]],
      [{ from: ['top', 250], to: ['top', 520], seed: 15, out: 14, in: 4, wave: 130, cr: 8, leafGap: 38, frontFirst: false }, [571, 1010, 640, 54]],
      [{ from: ['left', 290], to: ['left', 30], seed: 25, out: 12, in: 6, wave: 140, cr: 10 }, [23, 322, 326, 374]],
      [{ from: ['top', 230], to: ['bottom', 120], seed: 24, out: 15, in: 6, wave: 120, cr: 10 }, [1155, 14, 265, 92]],
    ];
    for (const [sp, rect] of specs) { const v = vineSVG(sp, rect); back.insertAdjacentHTML('beforeend', `<svg class="wv back" style="z-index:0">${v.back}</svg>`); front.insertAdjacentHTML('beforeend', `<svg class="wv front">${v.front}</svg>`); }
  },
  setMoney(n) { this.shown.money = n; setT($('#money .t'), commas(n)); },
  setEggs(n) { setT($('#eggs-cnt .t'), `${n}/${G.eggCap}`); },
  setBio(n, flash = true) {
    const old = this.shown.bio; n = clamp(n, 0, G.bioMax); G.bio = n; this.shown.bio = n;
    $('#xpbar .fill').style.setProperty('--p', n + '%'); setT($('#bio-val .t'), `${Math.round(n)} / ${G.bioMax}`);
    if (flash && n > old) {
      const f = $('#xpbar .fill'); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash');
      if (Math.floor(n / 10) > Math.floor(old / 10)) { const b = $('#bio-icon'); b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); const [x, y] = centerOf(b); FX.leaves(x, y - 20, 10); FX.sparkle(x, y - 30, 8, ['#d8ff6a', '#ffffff']); Snd.pop(); }
    }
  },
  // events list: Server Luck is always on; the weather theme adds its own row
  events() {
    const list = $('#ev-list'), th = THEMES[G.theme];
    const rows = [{ id: 'luck', icon: 'voxel/Clover_Tier1', name: 'Server Luck', val: 'x2 · 14m', ac: '#7dff3a', p: 70 }];
    if (G.theme !== 'day') rows.push({ id: G.theme, icon: th.icon, name: th.name, val: G.theme === 'night' ? 'Lasts 3m' : 'Lasts 5m', ac: th.accent, p: 55, pulse: 1 });
    const have = new Set([...list.children].map(n => n.dataset.id));
    [...list.children].forEach(n => { if (!rows.find(r => r.id === n.dataset.id)) { n.classList.add('out'); setTimeout(() => n.remove(), 240 / S.speed); } });
    for (const r of rows) if (!have.has(r.id)) {
      list.insertAdjacentHTML('beforeend', `<div class="event" data-id="${r.id}" style="--ac:${r.ac}"><div class="ev-txt">${T(r.name, { fs: 20, tf: 'cream' })}${T(r.val, { fs: 30, tf: 'green', st: `--tf:linear-gradient(180deg,#fff,${r.ac} 55%,${r.ac})` })}</div>${IMG(r.icon, '', 'icon ev-icon ' + (r.pulse ? 'pulse' : ''))}<div class="ev-bar"><i style="--p:${r.p}%"></i></div></div>`);
    }
  },
  setArea(id, instant) { Area.set(id, instant); },
};

// ---------------------------------------------------------------------------------------------
// Currency helpers (count-up, floaters, coin spin)
// ---------------------------------------------------------------------------------------------
const Cash = {
  add(delta, from) {
    const old = G.shillings; G.shillings = Math.max(0, old + delta);
    countTo($('#money .t'), old, G.shillings, 520, commas, () => HUD.shown.money = G.shillings);
    const m = $('#money'); m.classList.add('bump'); setTimeout(() => m.classList.remove('bump'), 180 / S.speed);
    const c = $('#money-row .coin'); c.classList.remove('spin'); void c.offsetWidth; c.classList.add('spin');
    const [x, y] = centerOf(m);
    FX.float(Math.min(x + 40, 420), y - 62, (delta > 0 ? '+' : '-') + fmt(Math.abs(delta)), delta > 0 ? 'green' : 'red');
    if (delta > 0) { FX.sparkle(x - 60, y, 6, ['#ffd54a', '#ffffff']); Snd.coin(); } else Snd.coin();
  },
};

// ---------------------------------------------------------------------------------------------
// AREA: the section indicator. Slides its text, spins the icon tile, flashes, and drops a title card.
// ---------------------------------------------------------------------------------------------
const Area = {
  set(id, instant) {
    const a = AREAS[id], pill = $('#area'); const prev = G.area; G.area = id;
    const tile = pill.querySelector('.tile .skin'), tag = $('#area-tag'), nm = $('#area-name');
    const draw = () => {
      tile.className = 'skin ' + a.color; tile.querySelector('.content').innerHTML = IMG(a.icon, 'width:54px;height:54px');
      tag.innerHTML = T(a.tag, { fs: 17, tf: a.pvp ? 'red' : 'gold' }); nm.innerHTML = T(a.name, { fs: a.name.length > 15 ? 26 : a.name.length > 12 ? 29 : 32, cls: 'l' });
      pill.style.setProperty('--ac', a.pvp ? '#ff5a6c' : '#7dff3a'); pill.classList.toggle('pvp', !!a.pvp);
    };
    if (instant) { draw(); World.set(id, G.theme, true); return; }
    // out
    anim(tag, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px)', opacity: 0 }], { dur: 90, ease: 'in' });
    anim(nm, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-22px)', opacity: 0 }], { dur: 110, ease: 'in' });
    anim(tile, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { dur: 100, ease: 'in' }).finished.then(() => {
      draw();
      anim(tile, [{ transform: 'rotateY(-90deg) scale(.7)' }, { transform: 'rotateY(0) scale(1.18)', offset: .7 }, { transform: 'rotateY(0) scale(1)' }], { dur: 300, ease: 'out' });
      anim(tag, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 200, ease: 'back', delay: 40 });
      anim(nm, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 240, ease: 'back', delay: 70 });
      const tl = pill.querySelector('.pillbg'); tl.classList.remove('btn'); anim(pill, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .4 }, { transform: 'scale(1)' }], { dur: 320, ease: 'out' });
      const [x, y] = centerOf(pill.querySelector('.tile')); FX.sparkle(x, y, 10, a.pvp ? ['#ff8a8a', '#ffffff'] : ['#fff3a0', '#ffffff', '#9ff4ff']);
    });
    World.set(id, G.theme);
    if (id !== 'wilds' && prev !== 'wilds') Notify.areaCard(id);
    if (id === 'wilds') { G.pvp = true; Notify.wilds(true); } else if (prev === 'wilds') { G.pvp = false; Notify.wilds(false); }
  },
};

const Teleport = {
  busy: false,
  go(area) {
    if (this.busy) return;
    if (G.area === area) { Prompt.show(area); Notify.toast({ kind: 'info', title: 'You are already here', sub: AREAS[area].name, icon: AREAS[area].icon, dur: 1800 }); return; }
    this.busy = true; setTimeout(() => this.busy = false, 700 / S.speed);
    if (Panels.cur) Panels.close(true); Overlay.hide(true); Prompt.hide();
    Snd.whoosh();
    const f = $('#flash'); f.classList.remove('tp'); void f.offsetWidth; f.classList.add('tp');
    setTimeout(() => { Area.set(area); setTimeout(() => Prompt.show(area), 650 / S.speed); }, 150 / S.speed);
  },
};

const Prompt = {
  area: null,
  show(area) {
    const a = AREAS[area]; if (!a.prompt) { this.hide(); return; }
    this.area = area; const p = $('#prompt'); $('#prompt-t').innerHTML = T(a.prompt, { fs: 32 });
    p.classList.add('show'); Snd.pop();
  },
  hide() { $('#prompt').classList.remove('show'); },
  use() {
    const a = AREAS[G.area]; if (!a.prompt || !$('#prompt').classList.contains('show')) return;
    this.hide(); Snd.click();
    if (a.open === 'incubators') Incubators.show(); else Panels.open(a.open);
  },
};

document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o && o.closest('#hud')) { Snd.click(); const id = o.dataset.open; id === 'hub' ? Teleport.go('plot') : Panels.toggle(id); return; }
  const t = e.target.closest('[data-tele]'); if (t) { Snd.click(); Teleport.go(t.dataset.tele); return; }
  if (e.target.closest('#prompt')) Prompt.use();
});
document.addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'E') && !e.target.closest('input,textarea')) Prompt.use(); });
document.addEventListener('mouseover', e => { const b = e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) Snd.hover(); });
document.addEventListener('pointerdown', e => { const b = e.target.closest('.btn'); if (b) { b.classList.add('down'); const up = () => { b.classList.remove('down'); document.removeEventListener('pointerup', up); }; document.addEventListener('pointerup', up); } });
