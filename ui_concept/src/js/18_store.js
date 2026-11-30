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
const Starter = {
  ends: Date.now() + (23 * 3600 + 59 * 60 + 12) * 1000,
  fmt() { const s = Math.max(0, Math.round((this.ends - Date.now()) / 1000)), p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; },
  tick() { const f = this.fmt(); $$('.st-time .t').forEach(t => setT(t, f)); },
};
setInterval(() => Starter.tick(), 1000);
// game-pass items are in-world things, so they use the voxel renders
const POTV = { potion: 'voxel/UI_PotionGreen', potion_blue: 'voxel/UI_PotionBlue', potion_purple: 'voxel/UI_PotionPurple' };
const stTimer = (fs = 22) => `<span class="st-time">${T(Starter.fmt(), { fs, tf: 'cream' })}</span>`;

const Store = {
  item: null,
  buyRow: (id, price, big) => `<div class="sc-buy ${big ? 'big' : ''}">${skin('green', `${rbxIcon(big ? 36 : 30)}${T(commas(price), { fs: big ? 34 : 30 })}`, { btn: 1, cls: 'sc-price', attrs: `data-rb="${id}|${price}"` })}${skin('blue', PK('gift', big ? 46 : 40), { btn: 1, cls: 'sc-gift', attrs: `data-gift="${id}"` })}</div>`,
  div: (label, id) => `<div class="sdiv stg" id="ssec-${id}"><i></i>${T(label, { fs: 30, tf: "cream" })}<i></i></div>`,
  wide(o, kind) {
    const old = o.old ? `<div class="sc-old">${rbxIcon(24)}${T(commas(o.old), { fs: 26, tf: 'cream' })}</div>` : '';
    return `<div class="sc wide stg ${kind || ''}" data-item="${o.id}" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div><div class="sc-glow"></div>${o.fx || ''}
      <div class="sc-l">${T(o.title, { fs: 44, cls: 'l' })}${o.timer ? stTimer(24) : ''}${T(o.desc, { fs: 20, tf: 'cream', cls: 'l' })}<div class="sc-art">${o.art()}</div></div>
      <div class="sc-r">${o.tag ? `<div class="sc-tag">${T(o.tag, { fs: 26, tf: 'gold' })}</div>` : ''}${old}${this.buyRow(o.id, o.price, true)}</div><i class="shine"></i></div>`;
  },
  tile(o) {
    // potions: the liquid bubbles; Shillings: the stack floats
    const art = o.pk ? `<div class="sc-pot" style="--liq:${o.liq}">${IMG(POTV[o.pk], 'width:132px;height:132px', 'icon lg')}<b></b><b></b><b></b></div>` : IMG(o.art, 'width:132px;height:132px', 'icon lg sc-img');
    return `<div class="sc sct stg" data-item="${o.id}" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div>
      <div class="sc-top">${T(o.title, { fs: 32 })}${T(o.desc, { fs: 17, tf: 'cream' })}</div>
      <div class="sc-art"><div class="sc-glow"></div>${art}${o.badge ? `<div class="sc-badge">${T(o.badge, { fs: 30, tf: 'gold' })}</div>` : ''}</div>
      ${this.buyRow(o.id, o.price)}<i class="shine"></i></div>`;
  },
  items: {},
  def: {
    id: 'store', color: 'red', title: 'Store', iconHTML: PK('robux_flat', 146), hud: 'tile-store',
    build() {
      const S2 = Store, D = STORE, sparks = `<div class="sc-sparks">${Array.from({ length: 10 }, (_, i) => `<i style="--x:${8 + i * 9}%;--d:${(i * .37) % 2.4}s"></i>`).join('')}</div>`;
      const luck = { id: 'luck', title: 'Server Luck!', desc: 'Everyone on the server gets it.', c1: '#b8f04a', c2: '#2e9a12', price: 49, fx: sparks,
        art: () => `<div class="sc-luck">${IMG('voxel/Clover_Tier1', 'width:140px;height:140px', 'icon lg sc-spin')}<div class="sc-luck-t">${T('1x > 2x', { fs: 46, tf: 'gold' })}${T('Lasts 15 minutes', { fs: 24, tf: 'cream' })}</div></div>` };
      const bundle = { id: 'potpack', title: 'Potion Pack', desc: '2 of every potion.', tag: 'SAVE 30%', old: 214, price: 149, c1: '#7fd8ff', c2: '#3a5ae8',
        art: () => `<div class="sc-trio">${STORE.potions.map(p => `<div class="sc-pot sm" style="--liq:${p.liq}">${IMG(POTV[p.pk], 'width:110px;height:110px', 'icon lg')}<b></b><b></b></div>`).join('')}</div>` };
      const starter = { id: 'starter', title: 'Starter Pack!', desc: '5 Fern Eggs, 50K Shillings and x2 Server Luck.', tag: 'BEST DEAL!', old: 99, price: 19, c1: '#c070ff', c2: '#5a22c8', timer: 1, fx: sparks,
        art: () => `<div class="sc-plus">${IMG('voxel/Egg_Fern', 'width:104px;height:104px', 'icon lg sc-bob')}${T('+', { fs: 54 })}${IMG('voxel/Shillings_Tier2', 'width:104px;height:104px', 'icon lg sc-bob')}${T('+', { fs: 54 })}${IMG('voxel/Clover_Tier1', 'width:96px;height:96px', 'icon lg sc-bob')}</div>` };
      const cash = D.cash.map(o => ({ id: 'cash' + o.amt, title: o.amt + ' Shillings', desc: o.bonus ? 'Bonus Shillings included' : 'A little head start', c1: '#ffe07a', c2: '#e8a01a', art: o.art, price: o.price, badge: o.bonus }));
      [luck, bundle, starter, ...D.potions, ...cash].forEach(o => S2.items[o.id] = o);
      return `<div class="st-scroll scroll" id="st-main">
        ${S2.div('Boosts', 'boost')}${S2.wide(luck, 'luck')}<div class="sc-grid">${D.potions.map(o => S2.tile(o)).join('')}</div>${S2.wide(bundle, 'bundle')}
        ${S2.div('Starter Pack', 'starter')}${S2.wide(starter, 'starter')}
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
      Starter.tick();
      // from the HUD Starter Pack button: open, then glide straight down to the offer and pulse it
      if (opts.sec) setTimeout(() => {
        const t = n.querySelector('#ssec-' + opts.sec); if (!t) return;
        sc.scrollTo({ top: t.offsetTop - 8, behavior: 'smooth' });
        const card = t.nextElementSibling; if (card) setTimeout(() => { card.classList.remove('hl'); void card.offsetWidth; card.classList.add('hl'); }, 420 / S.speed);
      }, 200 / S.speed);
    },
    onClose(n) { Store.ungift(true); },
  },
  gift(id) {
    const o = this.items[id]; if (!o) return;
    const gp0 = $('#gift-pane'); if (gp0 && gp0.classList.contains('in') && this.item && this.item.id === id) return this.ungift();   // second click on the same Gift closes the pane
    Snd.click(); this.item = o;
    const V = k => IMG(k, 'width:84px;height:84px', 'icon');
    const art = o.pk ? V(POTV[o.pk]) : id === 'starter' ? V('pk/gift_starter') : id === 'luck' ? V('voxel/Clover_Tier1') : id === 'potpack' ? V('voxel/UI_PotionBlue') : V(o.art);
    $('#gp-item').innerHTML = `<div class="gp-art" style="--c1:${o.c1};--c2:${o.c2}">${art}</div><div class="gp-it">${T(o.title, { fs: 28, cls: 'l' })}<span class="gp-pr">${rbxIcon(24)}${T(commas(o.price), { fs: 24, tf: 'green' })}</span></div>`;
    $('#gp-list').innerHTML = PLAYERS.filter(p => !p.you).map((p, i) => `<div class="gp-row" style="--i:${i}">${avatar(p, 44)}${T(p.name, { fs: 22, cls: 'l gp-n' })}${skin('green', `${PK('gift', 26)}${T('Gift', { fs: 22 })}`, { btn: 1, cls: 'gp-go', attrs: `data-gp="${p.id}"` })}</div>`).join('');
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
    const p = PLAYERS.find(x => x.id === pid), [x, y] = centerOf(btn); btn.classList.add('disabled');
    Snd.buy(); FX.confetti(x, y, ['#c070ff', '#ffffff', '#ffd54a', '#8aff2a'], 22, 150, .7);
    Notify.toast({ kind: 'gift', title: 'Gift sent to ' + p.name + '!', sub: this.item.title, key: 'gift' });
    setTimeout(() => this.ungift(), 500 / S.speed);
  },
  buy(b) {
    const [id, p] = b.dataset.rb.split('|'), [x, y] = centerOf(b); Snd.buy();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 320);
    FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#ffffff', '#5fd0f2'], 22, 160, .7); FX.sparkle(x, y, 10);
    const cash = STORE.cash.find(c => 'cash' + c.amt === id);
    if (cash) Fly.to('coin', x, y, $('#money'), { n: 6, onArrive: i => { if (i === 5) Cash.add(cash.v); } });
    else Notify.toast({ kind: 'gift', title: 'Purchase complete!', sub: (this.items[id] || {}).title || 'Thanks for supporting the game', key: 'rbuy' });
  },
};
Panels.register(Store.def);
