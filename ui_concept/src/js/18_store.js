'use strict';
// ====================================================================================================
// STORE (Robux). Laid out like the reference: ONE scrolling column, brown section dividers, wide banner cards
// (Exclusives / Starter Pack / Server Luck) and 3-up tiles. Every item ends in the same buy row:
// a green Robux price bar + a blue gift button, inset from the card edge so nothing clips.
// Roblox: StoreCard (wide) and StoreTile templates in a ScrollingFrame with a UIListLayout + UIGridLayout per section.
// ====================================================================================================
const STORE = {
  exclusives: [
    { id: 'goldtank', title: 'Golden Terrarium', desc: 'A shining gold tank frame. Yours forever.', tag: 'LIMITED TIME ONLY!', old: 1499, price: 799, c1: '#ffd84a', c2: '#ff9a1a', art: () => IMG('voxel/Terrarium', 'width:190px;height:190px;filter:sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.08)', 'icon lg sc-img') },
    { id: 'mythbundle', title: 'Mythic Egg Bundle', desc: '3 Primordial Eggs with boosted Mythic odds.', tag: 'LIMITED TIME ONLY!', old: 999, price: 499, c1: '#c070ff', c2: '#6a2ad8', art: () => `<div class="sc-trio">${[0, 1, 2].map(i => IMG('voxel/Egg_Primordial', `width:${i === 1 ? 150 : 120}px;height:${i === 1 ? 150 : 120}px`, 'icon lg')).join('')}</div>` },
  ],
  passes: [
    { id: 'vip', title: 'VIP', desc: '+25% income, VIP tag', c1: '#ffcf3a', c2: '#ff8a1a', art: 'voxel/VIP_Crown', price: 399 },
    { id: 'x2cash', title: 'x2 Shillings', desc: 'Double Shillings forever', c1: '#b8f04a', c2: '#3fae16', art: 'voxel/Cash_Tier2', badge: '2x', price: 299 },
    { id: 'x2hatch', title: 'x2 Hatch Speed', desc: 'Eggs hatch twice as fast', c1: '#7fd8ff', c2: '#2a7ee8', art: 'voxel/PocketWatch', badge: '2x', price: 249 },
    { id: 'satchel', title: 'Bigger Satchel', desc: '+20 egg slots', c1: '#6ff0c0', c2: '#16a07a', art: 'voxel/Satchel', price: 149 },
    { id: 'lucky', title: 'Lucky Hatch', desc: '+2% rare chance', c1: '#d08cff', c2: '#7a34e0', art: 'voxel/Clover_Tier3', price: 299 },
    { id: 'autohatch', title: 'Auto Hatch', desc: 'Hatch while you explore', c1: '#ff8a9a', c2: '#d8203c', art: 'voxel/Egg_Canopy', badge: 'AUTO', price: 199 },
  ],
  boosts: [
    { id: 'luckpot', title: 'x2 Luck Potion', desc: 'Lasts 30 minutes', c1: '#b8f04a', c2: '#3fae16', pk: 'potion', price: 39 },
    { id: 'cashpot', title: 'x2 Shilling Potion', desc: 'Lasts 30 minutes', c1: '#7fd8ff', c2: '#2a7ee8', pk: 'potion_blue', price: 39 },
    { id: 'hatchpot', title: 'Hatch Speed Potion', desc: 'Lasts 30 minutes', c1: '#d08cff', c2: '#7a34e0', pk: 'potion_purple', price: 29 },
  ],
  cash: [
    { amt: '100K', v: 1e5, art: 'voxel/Shillings_Tier1', price: 49 },
    { amt: '500K', v: 5e5, art: 'voxel/Shillings_Tier2', price: 149, bonus: '+10%' },
    { amt: '2M', v: 2e6, art: 'voxel/Shillings_Tier3', price: 399, bonus: '+25%' },
    { amt: '5M', v: 5e6, art: 'voxel/Cash_Tier3', price: 699, bonus: '+30%' },
    { amt: '10M', v: 1e7, art: 'voxel/Shillings_Tier4', price: 999, bonus: '+50%' },
    { amt: '50M', v: 5e7, art: 'voxel/Cash_Tier4', price: 2999, bonus: 'BEST VALUE' },
  ],
};
const Store = {
  // the shared buy row: green price bar + blue gift button
  buyRow: (id, price, big) => `<div class="sc-buy ${big ? 'big' : ''}">${skin('green', `${rbxIcon(big ? 36 : 30)}${T(commas(price), { fs: big ? 34 : 30 })}`, { btn: 1, cls: 'sc-price', attrs: `data-rb="${id}|${price}"` })}${skin('blue', PK('gift', big ? 46 : 40), { btn: 1, cls: 'sc-gift', attrs: `data-gift="${id}"` })}</div>`,
  div: (label, id) => `<div class="sdiv stg" id="ssec-${id}"><i></i>${T(label, { fs: 30, tf: "cream" })}<i></i></div>`,
  wide(o, kind) {
    const old = o.old ? `<div class="sc-old">${rbxIcon(24)}${T(commas(o.old), { fs: 26, tf: 'cream' })}</div>` : '';
    return `<div class="sc wide stg ${kind || ''}" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div><div class="sc-glow"></div>
      <div class="sc-l">${T(o.title, { fs: 44, cls: 'l' })}${T(o.desc, { fs: 20, tf: 'cream', cls: 'l' })}<div class="sc-art">${o.art()}</div></div>
      <div class="sc-r">${o.tag ? `<div class="sc-tag">${T(o.tag, { fs: 26, tf: 'gold' })}</div>` : ''}${old}${this.buyRow(o.id, o.price, true)}</div><i class="shine"></i></div>`;
  },
  tile(o) {
    const art = o.pk ? PK(o.pk, 124) : IMG(o.art, 'width:132px;height:132px', 'icon lg sc-img');
    return `<div class="sc sct stg" style="--c1:${o.c1};--c2:${o.c2}"><div class="sc-pat"></div>
      <div class="sc-top">${T(o.title, { fs: 32 })}${T(o.desc, { fs: 17, tf: 'cream' })}</div>
      <div class="sc-art"><div class="sc-glow"></div>${art}${o.badge ? `<div class="sc-badge">${T(o.badge, { fs: 36, tf: o.badge === 'AUTO' ? 'gold' : 'green' })}</div>` : ''}</div>
      ${this.buyRow(o.id, o.price)}<i class="shine"></i></div>`;
  },
  def: {
    id: 'store', color: 'red', title: 'Store', icon: 'pk/cart', hud: 'tile-store',
    build() {
      const S2 = Store, D = STORE;
      const starter = { id: 'starter', title: 'Starter Pack!', desc: '5 Fern Eggs, 50K Shillings and x2 Server Luck.', tag: 'BEST DEAL!', old: 99, price: 19, c1: '#c070ff', c2: '#5a22c8',
        art: () => `<div class="sc-plus">${IMG('voxel/Egg_Fern', 'width:104px;height:104px', 'icon lg')}${T('+', { fs: 54 })}${IMG('voxel/Shillings_Tier2', 'width:104px;height:104px', 'icon lg')}${T('+', { fs: 54 })}${IMG('voxel/Clover_Tier1', 'width:96px;height:96px', 'icon lg')}</div>` };
      const luck = { id: 'luck', title: 'Server Luck!', desc: 'Everyone on the server gets it.', c1: '#b8f04a', c2: '#2e9a12', price: 49,
        art: () => `<div class="sc-luck">${IMG('voxel/Clover_Tier1', 'width:140px;height:140px', 'icon lg')}<div class="sc-luck-t">${T('1x > 2x', { fs: 46, tf: 'gold' })}${T('Lasts 15 minutes', { fs: 24, tf: 'red' })}</div></div>` };
      return `<div class="st-scroll scroll" id="st-main">
        ${S2.div('Exclusives', 'ex')}${D.exclusives.map(o => S2.wide(o, 'ex')).join('')}
        ${S2.div('Passes', 'pass')}${S2.wide(starter, 'starter')}${S2.wide(luck, 'luck')}
        <div class="sc-grid">${D.passes.map(o => S2.tile(o)).join('')}</div>
        ${S2.div('Boosts', 'boost')}<div class="sc-grid">${D.boosts.map(o => S2.tile(o)).join('')}</div>
        ${S2.div('Shillings', 'cash')}<div class="sc-grid">${D.cash.map(o => S2.tile({ id: 'cash' + o.amt, title: o.amt + ' Shillings', desc: o.bonus === 'BEST VALUE' ? 'Best value pack' : o.bonus ? o.bonus + ' bonus' : 'Starter amount', c1: '#ffe07a', c2: '#e8a01a', art: o.art, price: o.price })).join('')}</div>
        <div class="st-foot">${T('Purchases are processed by Roblox. Passes are yours forever.', { fs: 18, tf: 'muted' })}</div></div>`;
    },
    init(n) {
      n.addEventListener('click', e => {
        const b = e.target.closest('[data-rb]'); if (b) return Store.buy(b);
        const g = e.target.closest('[data-gift]'); if (g) { Snd.click(); const [x, y] = centerOf(g); FX.sparkle(x, y, 8, ['#c070ff', '#ffffff', '#ffd54a']); Notify.toast({ kind: 'gift', title: 'Send as a gift', sub: 'Pick a player in this server to gift it to', key: 'gift' }); }
      });
    },
    onOpen(n, opts = {}) { const sc = n.querySelector('#st-main'); sc.style.scrollBehavior = 'auto'; sc.scrollTop = 0; if (opts.sec) { const t = n.querySelector('#ssec-' + opts.sec); if (t) sc.scrollTop = t.offsetTop - 8; } sc.style.scrollBehavior = ''; },
  },
  buy(b) {
    const [id, p] = b.dataset.rb.split('|'), [x, y] = centerOf(b); Snd.buy();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 320);
    FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#ffffff', '#5fd0f2'], 22, 160, .7); FX.sparkle(x, y, 10);
    const cash = STORE.cash.find(c => 'cash' + c.amt === id);
    if (cash) Fly.to('coin', x, y, $('#money'), { n: 6, onArrive: i => { if (i === 5) Cash.add(cash.v); } });
    else Notify.toast({ kind: 'gift', title: 'Purchase complete!', sub: 'Thanks for supporting the game', key: 'rbuy' });
  },
};
Panels.register(Store.def);
