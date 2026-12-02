'use strict';
// ====================================================================================================
// STORE (Robux). One scrolling column, wooden section dividers, wide cards + 3-up tiles.
// No pay-to-win passes: only boosts (Server Luck + potions), the Starter Pack and Shilling packs.
// Every item ends in the same buy row: green Robux price bar + blue gift button.
// Gift: the Store slides left and a Gifting pane expands on its right with the players in this server.
// Roblox: StoreCard (wide) + StoreTile templates in a ScrollingFrame; GiftPane = Frame tweened in from Size X 0.
// ====================================================================================================
const STORE = {
  potions: [
    { id: 'luckpot', title: 'Luck Potion', desc: 'x2 Luck for 30 min', c1: '#b8f04a', c2: '#3fae16', pk: 'potion', liq: '#8ae712', price: 39 },
    { id: 'cashpot', title: 'Shilling Potion', desc: 'x2 Shillings for 30 min', c1: '#7fd8ff', c2: '#2a7ee8', pk: 'potion_blue', liq: '#5fd0f2', price: 39 },
    { id: 'hatchpot', title: 'Hatch Potion', desc: 'Faster hatching for 30 min', c1: '#d08cff', c2: '#7a34e0', pk: 'potion_purple', liq: '#c78af0', price: 29 },
  ],
  // Server Luck is one card that levels up: each purchase starts the event for everyone, then the card offers the next tier
  luck: [
    { from: 1, to: 2, price: 49, icon: 'voxel/Clover_Tier1', c1: '#b8f04a', c2: '#2e9a12' },
    { from: 2, to: 4, price: 149, icon: 'voxel/Clover_Tier2', c1: '#ffd84a', c2: '#e08a10' },
    { from: 4, to: 8, price: 440, icon: 'voxel/Clover_Tier3', c1: '#ff9ad0', c2: '#6a5af0' },
  ],
  cash: [
    { amt: '100K', v: 1e5, art: 'voxel/Shillings_Tier1', price: 49 },
    { amt: '250K', v: 2.5e5, art: 'voxel/Shillings_Tier1', price: 99, bonus: '+5%' },
    { amt: '500K', v: 5e5, art: 'voxel/Shillings_Tier2', price: 149, bonus: '+10%' },
    { amt: '1M', v: 1e6, art: 'voxel/Shillings_Tier2', price: 249, bonus: '+15%' },
    { amt: '2M', v: 2e6, art: 'voxel/Shillings_Tier3', price: 399, bonus: '+25%' },
    { amt: '5M', v: 5e6, art: 'voxel/Shillings_Tier4', price: 699, bonus: '+30%' },
  ],
};
// the Starter Pack offer runs on one shared clock (HUD button + Store card)
// Starter Pack: a 15-minute, one-time offer. Bought (or received as a gift) once, it's gone for that player.
// When the clock runs out, nobody can buy or receive it.
const Starter = {
  ends: Date.now() + 15 * 60 * 1000, owned: false, giftedTo: new Set(['p4']),   // FernFriend already has it (demo)
  get left() { return Math.max(0, Math.round((this.ends - Date.now()) / 1000)); },
  get live() { return this.left > 0 && !this.owned; },
  fmt() { const s = this.left, p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 60))}:${p(s % 60)}`; },
  tick() { const f = this.fmt(); $$('.st-time .t').forEach(t => setT(t, f)); if (this.left <= 0 && !this._gone) this.takeAway('expired'); },
  // take the offer away everywhere (HUD button, Store card, gift pane)
  takeAway(why) {
    this._gone = true; $('#stage').classList.add('no-starter'); const hud = $('#starter'); if (hud) { hud.classList.add('gone'); setTimeout(() => hud.parentNode && hud.parentNode.removeChild(hud), 500 / S.speed); }
    const card = $('#p-store .sc[data-item="starter"]'), sec = $('#ssec-starter');
    [card, sec].forEach(n => { if (n) { n.classList.add('sc-gone'); setTimeout(() => n.parentNode && n.parentNode.removeChild(n), 520 / S.speed); } });
    if (Store.item && Store.item.id === 'starter') Store.ungift();
    if (why === 'expired') Notify.toast({ kind: 'info', title: 'The Starter Pack offer has ended', key: 'stend' });
  },
};
setInterval(() => Starter.tick(), 1000);
// game-pass items are in-world things, so they use the voxel renders
const POTV = { potion: 'voxel/UI_PotionGreen', potion_blue: 'voxel/UI_PotionBlue', potion_purple: 'voxel/UI_PotionPurple' };
const stTimer = (fs = 22) => `<span class="st-time">${T(Starter.fmt(), { fs, tf: 'cream' })}</span>`;

const Store = {
  item: null,
  buyRow: (id, price, big, noGift, maxed) => `<div class="sc-buy ${big ? 'big' : ''}">${maxed ? skin('gray', T('Maxed out', { fs: 32 }), { cls: 'sc-price disabled' }) : skin('green', `${rbxIcon(big ? 36 : 30)}${T(fmt(price), { fs: big ? 34 : 30 })}`, { btn: 1, cls: 'sc-price', attrs: `data-rb="${id}|${price}"` })}${noGift ? '' : skin('blue', PK('gift', big ? 46 : 40), { btn: 1, cls: 'sc-gift', attrs: `data-gift="${id}"` })}</div>`,
  tierNow() { return STORE.luck.find(t => t.from === G.luck) || null; },
  luckItem(sparks) {
    const t = this.tierNow(), top = STORE.luck[STORE.luck.length - 1], cur = t || { from: top.to, to: top.to, price: 0, icon: top.icon, c1: top.c1, c2: top.c2 };
    const ladder = [1, ...STORE.luck.map(x => x.to)];
    return { perks: [['pk/person', 'Every player on the server'], ['pk/potion', 'Stacks with Luck Potions'], ['pk/star', 'Rarer hatches for everyone']], id: 'luck', title: t ? 'Server Luck!' : `Server Luck x${G.luck}!`, desc: t ? 'Everyone on the server gets it.' : 'The whole server is at full luck.', c1: cur.c1, c2: cur.c2, price: cur.price, fx: sparks || '<div class="sc-sparks"></div>', noGift: 1, maxed: !t,
      art: () => `<div class="sc-luck"><span class="lk-art"><i class="sc-rays"></i>${IMG(cur.icon, 'width:140px;height:140px', 'icon lg sc-spin')}</span><div class="sc-luck-t">${T(t ? `${t.from}x > ${t.to}x` : `x${G.luck}`, { fs: 46, tf: 'gold' })}${T('Lasts 15 minutes', { fs: 24, tf: 'cream' })}</div></div>` };

  },
  div: (label, id) => `<div class="sdiv stg" id="ssec-${id}"><i></i>${T(label, { fs: 30, tf: "cream" })}<i></i></div>`,
  wide(o, kind) {
    const old = o.old ? `<div class="sc-old">${rbxIcon(24)}${T(fmt(o.old), { fs: 26, tf: 'cream' })}</div>` : '';
    return `<div class="sc wide rv ${kind || ''}" data-item="${o.id}" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div><i class="sc-deco"><b style="--x:8%;--y:18%;--d:0s"></b><b style="--x:88%;--y:14%;--d:.7s"></b><b style="--x:72%;--y:72%;--d:1.4s"></b><b style="--x:22%;--y:78%;--d:2.1s"></b></i><i class="sc-shn"></i><div class="sc-glow"></div>${o.rays ? '<i class="sc-rays"></i>' : ''}${o.fx || ''}
      <div class="sc-l">${T(o.title, { fs: 44, cls: 'l' })}${o.timer ? stTimer(24) : ''}${T(o.desc, { fs: 20, tf: 'cream', cls: 'l' })}<div class="sc-art">${o.art()}</div>${o.mid ? `<div class="sc-mid">${o.mid()}</div>` : ''}</div>
      ${o.perks ? `<div class="sc-perks">${o.perks.map(([ic, t]) => `<div class="sc-perk">${IMG(ic, 'width:30px;height:30px', 'icon')}${T(t, { fs: 19, cls: 'l' })}</div>`).join('')}</div>` : ''}
      <div class="sc-r">${o.tag ? `<div class="sc-tag">${T(o.tag, { fs: 26, tf: 'gold' })}</div>` : ''}${old}${this.buyRow(o.id, o.price, true, o.noGift, o.maxed)}</div><i class="shine"></i></div>`;
  },
  tile(o) {
    // potions: the liquid bubbles; Shillings: the stack floats
    const art = o.pk ? `<div class="sc-pot" style="--liq:${o.liq}">${IMG(POTV[o.pk], 'width:132px;height:132px', 'icon lg')}<b></b><b></b><b></b></div>` : IMG(o.art, 'width:132px;height:132px', 'icon lg sc-img');
    return `<div class="sc sct rv" data-item="${o.id}" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div><i class="sc-deco"><b style="--x:8%;--y:18%;--d:0s"></b><b style="--x:88%;--y:14%;--d:.7s"></b><b style="--x:72%;--y:72%;--d:1.4s"></b><b style="--x:22%;--y:78%;--d:2.1s"></b></i><i class="sc-shn"></i>
      <div class="sc-top">${T(o.title, { fs: 32 })}${T(o.desc, { fs: 17, tf: 'cream' })}</div>
      <div class="sc-art"><div class="sc-glow"></div>${art}${o.badge ? `<div class="sc-badge">${T(o.badge, { fs: 30, tf: 'gold' })}</div>` : ''}</div>
      ${this.buyRow(o.id, o.price)}<i class="shine"></i></div>`;
  },
  items: {},
  def: {
    id: 'store', color: 'red', title: 'Store', iconHTML: IMG('pk/basket3d', '', 'icon lg outl basket-xl'), hud: 'tile-store',
    build() {
      const S2 = Store, D = STORE, sparks = `<div class="sc-sparks">${Array.from({ length: 10 }, (_, i) => `<i style="--x:${8 + i * 9}%;--d:${(i * .37) % 2.4}s"></i>`).join('')}</div>`;
      const luck = S2.luckItem(sparks);
      const sum = STORE.potions.reduce((a, p) => a + p.price, 0), bprice = 79;   // 39 + 39 + 29 = 107 bought one by one
      const bundle = { id: 'potpack', title: 'Potion Pack', desc: 'One of every potion.', tag: `SAVE ${Math.round((1 - bprice / sum) * 100)}%`, old: sum, price: bprice, c1: '#7fd8ff', c2: '#3a5ae8',
        art: () => `<div class="sc-trio">${STORE.potions.map(p => `<div class="sc-pot sm" style="--liq:${p.liq}">${IMG(POTV[p.pk], 'width:110px;height:110px', 'icon lg')}<b></b><b></b></div>`).join('')}</div>`,
        mid: () => `<div class="pk-list">${STORE.potions.map(p => `<div class="pk-row"><i style="background:${p.liq}"></i>${T('1x ' + p.title, { fs: 22, cls: 'l' })}<span>${rbxIcon(18)}${T(String(p.price), { fs: 20, tf: 'muted' })}</span></div>`).join('')}</div>` };
      const starter = { perks: [['voxel/Egg_Fern', 'x5 Fern Eggs'], ['pk/coin', '50K Shillings'], ['pk/clover', 'x2 Server Luck, 30 min']], id: 'starter', title: 'Starter Pack!', desc: '5 Fern Eggs, 50K Shillings and x2 Server Luck.', tag: 'BEST DEAL!', old: 99, price: 19, c1: '#c070ff', c2: '#5a22c8', timer: 1, fx: sparks,
        art: () => `<div class="sc-plus">${IMG('voxel/Egg_Fern', 'width:104px;height:104px', 'icon lg sc-bob')}${T('+', { fs: 54 })}${IMG('voxel/Shillings_Tier2', 'width:104px;height:104px', 'icon lg sc-bob')}${T('+', { fs: 54 })}${IMG('voxel/Clover_Tier1', 'width:96px;height:96px', 'icon lg sc-bob')}</div>` };
      const cash = D.cash.map(o => ({ id: 'cash' + o.amt, title: o.amt + ' Shillings', desc: o.bonus ? 'Bonus Shillings included' : 'A little head start', c1: '#ffe07a', c2: '#e8a01a', art: o.art, price: o.price, badge: o.bonus }));
      [luck, bundle, starter, ...D.potions, ...cash].forEach(o => S2.items[o.id] = o);
      return `<div class="st-scroll scroll" id="st-main">
        ${S2.div('Boosts', 'boost')}${S2.wide(luck, 'luck')}<div class="sc-grid">${D.potions.map(o => S2.tile(o)).join('')}</div>${S2.wide(bundle, 'bundle')}
        ${Starter.live ? S2.div('Starter Pack', 'starter') + S2.wide(starter, 'starter') : ''}
        ${S2.div('Shillings', 'cash')}<div class="sc-grid">${cash.map(o => S2.tile(o)).join('')}</div>
        <div class="st-foot">${T('Purchases are processed by Roblox. Boosts never stack with each other.', { fs: 18, tf: 'muted' })}</div></div>`;
    },
    init(n) {
      // gifting pane lives next to the Store window (same red theme, a small gap between them)
      n.parentElement.insertAdjacentHTML('beforeend', `<div class="gift-pane" id="gift-pane"><div class="panel"><div class="body-studs studs"></div>
        <div class="skin red gp-head"><div class="content">${PK('gift', 44)}${T('Send a Gift', { fs: 36 })}</div></div>${skin('red', T('X', { fs: 34 }), { btn: 1, cls: 'gp-x', attrs: 'data-gpx="1"' })}
        <div class="gp-item" id="gp-item"></div>${T('Pick a player in this server', { fs: 20, tf: 'cream', cls: 'gp-lbl' })}<div class="gp-list scroll" id="gp-list"></div></div></div>`);
      const gp = n.parentElement.querySelector('#gift-pane');
      n.addEventListener('click', e => {
        const b = e.target.closest('[data-rb]'); if (b) return Store.buy(b);
        const g = e.target.closest('[data-gift]'); if (g) return Store.gift(g.dataset.gift);
      });
      gp.addEventListener('click', e => {
        if (e.target.closest('[data-gpx]')) return Store.ungift();
        const p = e.target.closest('[data-gp]'); if (p) Store.sendGift(p.dataset.gp, p);
      });
    },
    onOpen(n, opts = {}) {
      const sc = n.querySelector('#st-main'); sc.style.scrollBehavior = 'auto'; sc.scrollTop = 0; sc.style.scrollBehavior = '';
      Starter.tick(); Store.reveal(n);
      // from the HUD Starter Pack button: open, then glide straight down to the offer and pulse it
      if (opts.sec) setTimeout(() => {
        const t = n.querySelector('#ssec-' + opts.sec); if (!t) return;
        sc.scrollTo({ top: t.offsetTop - 8, behavior: 'smooth' });
        const card = t.nextElementSibling; if (card) setTimeout(() => { card.classList.remove('hl'); void card.offsetWidth; card.classList.add('hl'); }, 420 / S.speed);
      }, 200 / S.speed);
    },
    onClose(n) { Store.ungift(true); if (Store._io) Store._io.disconnect(); },
  },
  gift(id) {
    const o = this.items[id]; if (!o) return;
    const gp0 = $('#gift-pane'); if (gp0 && gp0.classList.contains('in') && this.item && this.item.id === id) return this.ungift();   // second click on the same Gift closes the pane
    Snd.click(); this.item = o;
    const V = k => IMG(k, 'width:84px;height:84px', 'icon');
    const art = o.pk ? V(POTV[o.pk]) : id === 'starter' ? V('pk/gift_starter') : id === 'luck' ? V('voxel/Clover_Tier1') : id === 'potpack' ? V('voxel/UI_PotionBlue') : V(o.art);
    $('#gp-item').innerHTML = `<div class="gp-art" style="--c1:${o.c1};--c2:${o.c2}">${art}</div><div class="gp-it">${T(o.title, { fs: 28, cls: 'l' })}<span class="gp-pr">${rbxIcon(24)}${T(fmt(o.price), { fs: 24, tf: 'green' })}</span></div>`;
    const has = p => id === 'starter' && Starter.giftedTo.has(p.id);
    $('#gp-list').innerHTML = PLAYERS.filter(p => !p.you).map((p, i) => `<div class="gp-row" style="--i:${i}">${avatar(p, 44)}${T(p.name, { fs: 22, cls: 'l gp-n' })}${has(p) ? skin('gray', T('Has it', { fs: 22 }), { cls: 'gp-go disabled' }) : skin('green', `${PK('gift', 26)}${T('Gift', { fs: 22 })}`, { btn: 1, cls: 'gp-go', attrs: `data-gp="${p.id}"` })}</div>`).join('');
    const pw = $('#p-store'), gp = $('#gift-pane');
    if (gp.classList.contains('in')) { const it = $('#gp-item'); it.classList.remove('swap'); void it.offsetWidth; it.classList.add('swap'); return; }
    pw.classList.add('gifting'); gp.classList.add('in'); Snd.whoosh();
  },
  ungift(instant) {
    const gp = $('#gift-pane'); if (!gp || !gp.classList.contains('in')) return;
    gp.classList.remove('in'); $('#p-store').classList.remove('gifting'); if (!instant) Snd.close();
  },
  sendGift(pid, btn) {
    if (btn.classList.contains('disabled')) return;
    if (this.item.id === 'starter') { if (!Starter.live && Starter.left <= 0) return; if (Starter.giftedTo.has(pid)) return; Starter.giftedTo.add(pid); }
    const p = PLAYERS.find(x => x.id === pid), [x, y] = centerOf(btn), lbl = btn.querySelector('.t'); btn.classList.add('disabled', 'sent'); setT(lbl, 'Sent!');
    Snd.buy(); FX.confetti(x, y, ['#c070ff', '#ffffff', '#ffd54a', '#8aff2a'], 22, 150, .7);
    Notify.toast({ kind: 'gift', title: 'Gift sent to ' + p.name + '!', sub: this.item.title, key: 'gift' + pid });
    // the pane stays open so several players can be gifted in a row; the button comes back after a moment
    if (this.item.id === 'starter') { setTimeout(() => { btn.classList.remove('sent'); setT(lbl, 'Has it'); btn.className = btn.className.replace(/\bgreen\b/, 'gray'); btn.removeAttribute('data-gp'); }, 900 / S.speed); return; }
    setTimeout(() => { btn.classList.remove('disabled', 'sent'); setT(lbl, 'Gift'); }, 1400 / S.speed);
  },
  // pop the cards in as they scroll into view (staggered per batch), like the reference shop
  // cards pop in as they scroll into view and tuck away again as they leave, in both directions, on every open
  reveal(n) {
    const sc = n.querySelector('#st-main'); if (!sc) return; if (this._io) this._io.disconnect();
    const cards = [...sc.querySelectorAll('.rv')]; cards.forEach(c => { c.classList.remove('rv-in', 'rv-up'); c.style.transitionDelay = ''; });
    let batch = 0, t0 = 0;
    this._io = new IntersectionObserver(es => {
      const now = performance.now(); if (now - t0 > 140) batch = 0; t0 = now;
      es.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left).forEach(e => {
        const c = e.target, root = e.rootBounds, above = !!root && e.boundingClientRect.top < root.top;
        if (e.isIntersecting) { c.style.transitionDelay = (batch++ * 70 / S.speed) + 'ms'; c.classList.toggle('rv-up', above); c.classList.add('rv-in'); }
        else { c.style.transitionDelay = '0ms'; c.classList.toggle('rv-up', above); c.classList.remove('rv-in'); }
      });
    }, { root: sc, threshold: .08 });
    requestAnimationFrame(() => cards.forEach(c => this._io.observe(c)));
  },
  // a small, tidy reward: the card nods, one soft sparkle and a few themed bits. No confetti storm, no big ring.
  fx(id, x, y, card) {
    const o = this.items[id] || {};
    if (card) { card.classList.remove('bought'); void card.offsetWidth; card.classList.add('bought'); }
    if (id === 'luck') FX.leaves(x, y - 10, 8);
    else if (o.liq) FX.burst(x, y - 10, { n: 7, col: [o.liq, '#ffffff'], shape: 'bubble', speed: [80, 200], ang: [-150, -30], size: [10, 18], life: [.6, 1], g: 60, drag: 1.4 });
    else if (id === 'starter' || id === 'potpack') FX.sparkle(x, y - 10, 9, ['#ffffff', '#fff3a0', '#e7c5ff']);
    else FX.coins(x, y - 10, 6);
    FX.sparkle(x, y, 4);
  },
  buy(b) {
    const [id, p] = b.dataset.rb.split('|'), [x, y] = centerOf(b); if (b.classList.contains('disabled')) return; if (id === 'starter') { if (!Starter.live) return; b.classList.add('disabled'); b.removeAttribute('data-rb'); } Snd.buy();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 320);
    const card = b.closest('.sc'); this.fx(id, x, y, card);
    const cash = STORE.cash.find(c => 'cash' + c.amt === id);
    if (cash) Fly.to('coin', x, y, $('#money'), { n: 6, onArrive: i => { if (i === 5) Cash.add(cash.v); } });
    else if (id === 'luck') this.levelLuck(card);
    else if (id === 'starter') { Starter.owned = true; Notify.toast({ kind: 'gift', title: 'Starter Pack unlocked!', sub: '5 Fern Eggs, 50K Shillings, x2 Luck', key: 'rbuy' }); setTimeout(() => Starter.takeAway('bought'), 450 / S.speed); }
    else Notify.toast({ kind: 'gift', title: 'Purchase complete!', sub: (this.items[id] || {}).title || 'Thanks for supporting the game', key: 'rbuy' });
  },
  // Server Luck: start the event for everyone, then swap the card for the next tier
  levelLuck(card) {
    const t = this.tierNow(); if (!t) return; Snd.fanfare && Snd.fanfare(Math.min(4, t.to === 8 ? 4 : 2));
    G.luck = t.to; HUD.events();
    Notify.event({ label: 'Server event', icon: t.icon, title: `Server Luck x${t.to}!`, sub: 'Everyone on the server · 15 minutes', c: t.to >= 8 ? 'purple' : t.to >= 4 ? 'gold' : 'green' });
    setTimeout(() => {
      const item = this.luckItem(); this.items.luck = item; const nn = html(this.wide(item, 'luck')); nn.classList.add('rv-in', 'swapin');
      card.replaceWith(nn); FX.sparkle(...centerOf(nn), 12, ['#ffffff', '#fff3a0']);
    }, 650 / S.speed);
  },
};
Panels.register(Store.def);
