'use strict';
// ====================================================================================================
// KEEPER'S SHOP: a living window. The weather / daily theme changes the haze, the particles (snow, rain,
// fireflies, pollen, petals) and the ornaments on the frame. Rows lift on hover, Buy has real feedback,
// stock and restocks animate.
// ====================================================================================================
const SHOP_W = 1158, SHOP_H = 642;
const BD_PRICE = { bog: 49, canyon: 79, dunes: 29, pines: 39, lagoon: 59, moonlit: 69, sunset: 79, aurora: 79, cavern: 49 };
const FXC = {   // per-theme ambient particle recipes. (sys, prefill, front) -> spawns one particle
  day: { rate: 6, make(s, pre, f) { if (Math.random() < .12) return s.burst(rnd(0, SHOP_W), pre ? rnd(0, SHOP_H) : -10, { n: 1, col: ['#6ada12', '#b8f82e', '#3b9c22'], shape: 'leaf', speed: [20, 50], ang: [60, 110], size: [7, 12], life: [6, 9], g: 14, sway: 36, vr: 2.4 });
      s.burst(rnd(0, SHOP_W), pre ? rnd(0, SHOP_H) : SHOP_H + 10, { n: 1, col: ['rgba(255,238,160,.9)', 'rgba(255,255,220,.8)'], shape: 'glow', speed: [10, 28], ang: [-80, -20], size: [5, 12 * (f ? 1.4 : 1)], life: [6, 10], g: -3, sway: 12, fade: 'inout', blend: 'lighter' }); } },
  night: { rate: 3.2, make(s, pre, f) { s.burst(rnd(0, SHOP_W), rnd(60, SHOP_H), { n: 1, col: ['rgba(214,255,120,.95)', 'rgba(170,255,160,.9)'], shape: 'firefly', speed: [6, 26], ang: [0, 360], size: [4, f ? 9 : 7], life: [5, 10], g: 0, sway: 46, swayF: 1.1, fade: 'inout', tw: 3, blend: 'lighter' }); } },
  snow: { rate: 16, make(s, pre, f) { s.burst(rnd(-20, SHOP_W + 20), pre ? rnd(0, SHOP_H) : -16, { n: 1, col: ['rgba(255,255,255,.9)', 'rgba(230,245,255,.8)'], shape: Math.random() < .12 ? 'flake' : 'dot', speed: [26, 54], ang: [78, 102], size: f ? [6, 10] : [3, 7], life: [7, 11], g: 10, sway: 30, swayF: 1.2, vr: 1, fade: 'inout' }); } },
  toxic: { rate: 60, make(s, pre, f) { if (Math.random() < .045) return s.burst(rnd(0, SHOP_W), SHOP_H + 10, { n: 1, col: ['rgba(190,255,90,.9)'], shape: 'bubble', speed: [30, 80], ang: [-100, -80], size: [10, 26], life: [2, 4.5], g: -14, sway: 20, fade: 'inout' });
      s.burst(rnd(0, SHOP_W + 360), pre ? rnd(0, SHOP_H) : -30, { n: 1, col: ['rgba(200,255,110,.8)', 'rgba(160,240,80,.7)'], shape: 'rain', speed: [800, 1000], ang: [72, 76], size: [3, f ? 5 : 4], life: [.7, 1], g: 0 }); } },
  blossom: { rate: 9, make(s, pre, f) { s.burst(rnd(-30, SHOP_W), pre ? rnd(0, SHOP_H) : -14, { n: 1, col: ['#ffb3d1', '#ff8fbd', '#ffd6e6', '#fff0f6'], shape: 'petal', speed: [34, 80], ang: [28, 70], size: [8, f ? 17 : 13], life: [6, 10], g: 22, sway: 54, swayF: 1.6, vr: 2.2, fade: 'inout' }); } },
};

const Shop = {
  built: false, sysB: null, sysF: null, rows: [], tab: 'rotating',
  perm: [{ id: 'satchel', name: 'Bigger Satchel', desc: '+5 egg slots', icon: 'voxel/Satchel', lv: 2, max: 5, price: 50000 }, { id: 'hands', name: 'Quick Hands', desc: 'Hatch 5% faster', icon: 'voxel/PocketWatch', lv: 1, max: 10, price: 25000 },
    { id: 'luck', name: 'Lucky Charm', desc: '+1% rare chance', icon: 'voxel/Clover_Tier1', lv: 0, max: 8, price: 120000 }, { id: 'thumb', name: 'Green Thumb', desc: '+5% Bioactivity', icon: 'voxel/Seedling', lv: 3, max: 10, price: 80000 }],
  pickItems() {
    const pool = [...SHOP_POOL].sort(() => Math.random() - .5).slice(0, 6);
    return pool.map(it => ({ ...it, stock: it.bd ? 1 : rndi(1, 6) }));
  },
  def: {
    id: 'keeper', color: 'red', title: "Keeper's Shop", icon: 'voxel/Decor_Fern', hud: 'tab-shop', cls: 'shopp', h: 740, top: 176,
    head: `<div class="shop-timer"><span id="sh-label">${T('New stock in', { fs: 26 })}</span><span id="sh-time">${T('3m 51s', { fs: 30, tf: 'gold' })}</span></div>`,
    build() { return Shop.html(); },
    init(n) { Shop.bind(n); },
    onOpen(n) { Shop.open(n); },
    onClose(n) { Shop.stopFx(); },
  },
  html() {
    return `<div class="tl tl-day"><div class="shaft s1"></div><div class="shaft s2"></div><div class="shaft s3"></div></div>
      <div class="tl tl-night"><div class="stars"></div></div><div class="tl tl-snow"><div class="fog f1"></div><div class="fog f2"></div></div><div class="tl tl-toxic"></div><div class="tl tl-blossom"></div>
      <canvas class="shopcv back" width="${SHOP_W}" height="${SHOP_H}"></canvas>
      <div class="shop-in">
        <div class="shop-tabs stg">${[['rotating', 'Rotating'], ['bd', 'Backdrops']].map(([id, l]) => skin(id === 'rotating' ? 'green' : 'green', T(l, { fs: 28 }), { btn: 1, cls: 'tab' + (id === 'rotating' ? ' on' : ''), attrs: `data-stab="${id}"` })).join('')}
          </div>
        <div class="shop-grid" id="shop-grid"></div></div>
      <canvas class="shopcv front" width="${SHOP_W}" height="${SHOP_H}"></canvas>`;
  },
  decoHTML() {
    const r = rngSeed(11); let cap = '', piles = '', drips = '', stars = '';
    // lumpy snow cap: a union of circles along the top edge (the svg gets the shared ink outline filter)
    // smooth snow drift along the top edge + icicles + soft mounds in the bottom corners
    cap = `<path d="M150 8 C190 -10 230 -8 270 4 C320 -14 380 -6 430 4 C490 -12 560 -8 620 4 C690 -14 760 -6 830 4 C900 -12 970 -8 1040 4 C1090 -8 1130 -6 1162 6 V16 H150Z" fill="#f4faff" stroke="${'#0b0f1d'}" stroke-width="3.5" stroke-linejoin="round"/><path d="M158 12 H1158" stroke="#cfe3f5" stroke-width="5" stroke-linecap="round"/>`;
    for (const x of [640, 700, 790, 880, 960, 1060, 1120]) cap += `<path d="M${x} 14 L${x + 9} 14 L${x + 4.5} ${26 + (x % 5) * 5}Z" fill="#d6ecff" stroke="#0b0f1d" stroke-width="2.5" stroke-linejoin="round"/>`;
    piles = `<path d="M-14 690 C-10 660 24 650 56 662 C90 656 118 670 130 690Z" fill="#f4faff" stroke="#0b0f1d" stroke-width="3.5"/><path d="M1182 690 C1178 660 1144 650 1112 662 C1078 656 1050 670 1038 690Z" fill="#f4faff" stroke="#0b0f1d" stroke-width="3.5"/>`;
    for (let i = 0; i < 11; i++) { const x = 70 + i * 100 + (r() * 36 | 0), len = 22 + (r() * 38 | 0); drips += `<g class="drip" style="--d:${(r() * 2).toFixed(2)}s"><path d="M${x} 678 h20 v${len} a10 10 0 0 1 -20 0z" fill="#8aff2a" stroke="#0b0f1d" stroke-width="3.5" stroke-linejoin="round"/><rect x="${x + 4}" y="684" width="4" height="${len - 8}" fill="#d8ffa0" opacity=".7"/></g>`; }
    for (let i = 0; i < 18; i++) stars += `<path class="tw" style="--d:${(r() * 3).toFixed(2)}s" d="M${(r() * 1100 + 30) | 0} ${(r() * 60 - 46) | 0} l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#fff"/>`;
    return `<div class="deco d-snow"><svg width="1168" height="684" style="position:absolute;left:0;top:0;overflow:visible">${cap}${piles}</svg></div>
      <div class="deco d-toxic"><svg width="1168" height="760" style="position:absolute;left:0;top:0;overflow:visible">${drips}</svg></div>
      <div class="deco d-night"><svg width="1168" height="140" style="position:absolute;left:0;top:0;overflow:visible">${stars}<circle cx="1060" cy="-16" r="30" fill="#eef4ff" stroke="#0b0f1d" stroke-width="4"/><circle cx="1074" cy="-24" r="26" fill="#2a3f78"/></svg></div>
      <div class="deco d-blossom"><svg width="520" height="120" style="position:absolute;left:150px;top:-44px;overflow:visible"><path d="M0 30 C120 6 220 40 380 8" fill="none" stroke="#0b0f1d" stroke-width="12" stroke-linecap="round"/><path d="M0 30 C120 6 220 40 380 8" fill="none" stroke="#7a4a2a" stroke-width="7" stroke-linecap="round"/>
        ${[[60, 20], [130, 22], [200, 34], [270, 28], [340, 10], [100, 8], [240, 18]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="#0b0f1d" stroke-width="3"><circle r="13" fill="#ffb3d1"/><circle r="5" fill="#fff3a0" stroke="none"/></g>`).join('')}</svg></div>`;
  },
  bind(n) {
    const pw = n, panel = n.querySelector('.panel');
    pw.dataset.theme = G.theme;
    pw.insertAdjacentHTML('beforeend', `<div class="shop-deco">${this.decoHTML()}</div>`);
    const dpr = clamp((window.devicePixelRatio || 1) * STAGE.scale, 1, 1.5);
    this.sysB = new Sys(n.querySelector('.shopcv.back'), SHOP_W, SHOP_H); this.sysB.resize(dpr);
    this.sysF = new Sys(n.querySelector('.shopcv.front'), SHOP_W, SHOP_H); this.sysF.resize(dpr);
    this.built = true;
    n.addEventListener('click', e => {
      const t = e.target.closest('[data-stab]'); if (t) { Snd.tab(); this.setTab(t.dataset.stab); return; }
      const dm = e.target.closest('[data-demo]'); if (dm) { Demo.start(dm.closest('.srow').dataset.bd); return; }
      const bb = e.target.closest('[data-bdbuy]'); if (bb) { Demo.buy(bb.closest('.srow').dataset.bd, bb); return; }
      const b = e.target.closest('[data-buy]'); if (b) this.buy(b.closest('.srow'), b);
    });
    G.shop.items = this.pickItems();
  },
  open(n) {
    n.dataset.theme = G.theme;
    this.startFx();
    this.tab = 'rotating'; n.querySelectorAll('[data-stab]').forEach(t => t.classList.toggle('on', t.dataset.stab === 'rotating'));
    this.render(true);
  },
  startFx() {
    const c = FXC[G.theme]; if (!c || !G.settings.particles) return;
    this.sysB.setAmbient({ rate: c.rate, prefill: c.rate * 2.2, spawn: (s, pre) => c.make(s, pre, false) });
    this.sysF.setAmbient({ rate: c.rate * .3, prefill: c.rate * .5, spawn: (s, pre) => c.make(s, pre, true) });
  },
  stopFx() { [this.sysB, this.sysF].forEach(s => { if (s) { s.setAmbient(null); s.clear(); } }); },
  setTheme(name) {
    const n = Panels.node('keeper'); if (!n || !this.built) return;
    n.dataset.theme = name;
    if (Panels.cur === 'keeper') {
      const c = FXC[name];   // existing particles keep drifting out, the new recipe takes over
      this.sysB.setAmbient({ rate: c.rate, prefill: c.rate * 1.2, spawn: (s, pre) => c.make(s, pre, false) });
      this.sysF.setAmbient({ rate: c.rate * .3, prefill: c.rate * .3, spawn: (s, pre) => c.make(s, pre, true) });
      this.render(false);
    }
  },
  setTab(t) {
    if (t === this.tab) return; this.tab = t;
    Panels.node('keeper').querySelectorAll('[data-stab]').forEach(x => x.classList.toggle('on', x.dataset.stab === t));
    this.render(true);
  },
  well(it) {
    if (it.bd) return `<div class="skin r-${it.rar} swell"><div class="content"><div class="bdthumb">${sceneSVG(bdById(it.bd).pal)}</div></div></div>`;
    return `<div class="skin r-${it.rar} swell"><div class="glow"></div><div class="content">${IMG(it.icon, 'width:96px;height:96px;position:relative', 'icon sicon')}</div></div>`;
  },
  // ITEM TILE (one reusable card): name, a single "rarity . stock" line, art on a rarity glow, and a full-width buy bar
  // inset from the bottom. Sold out = the tile calmly dims and the bar turns grey (no stamp).
  check: `<div class="sdone"><svg viewBox="0 0 24 24"><path d="M4 12 L10 18 L20 6" fill="none" stroke="#0b0f1d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`,
  stockText: it => it.stock <= 0 ? 'Restocks soon' : it.stock === 1 ? '1 left' : it.stock + ' left',
  rarT: rar => T(RNAME[rar], { fs: 20, st: `--tf:linear-gradient(180deg,${RLIGHT[rar]},${RCOL[rar]})` }),
  priceBtn(it) {
    if (it.stock <= 0) return skin('gray', T('Sold Out', { fs: 28 }), { cls: 'sbuy disabled' });
    return skin(G.shillings >= it.price ? 'green' : 'gray', `${IMG('voxel/Shilling', 'width:36px;height:36px')}${T(fmt(it.price), { fs: 32 })}`, { btn: 1, cls: 'sbuy', attrs: 'data-buy="1"' });
  },
  rowHTML(it, i) {
    const out = it.stock <= 0, art = it.bd ? `<div class="tbd">${sceneSVG(bdById(it.bd).pal)}</div>` : IMG(it.icon, 'width:132px;height:132px', 'icon lg sicon');
    return `<div class="srow stile ${out ? 'out' : ''}" data-i="${i}" style="--i:${i};--rc:${RCOL[it.rar]}">
      ${T(it.name, { fs: 30, cls: 'tname' })}<div class="tmeta">${this.rarT(it.rar)}<i></i><span class="sstock">${T(this.stockText(it), { fs: 20, tf: out ? 'red' : 'cream' })}</span></div>
      <div class="tart"><div class="tglow"></div>${art}</div><div class="tbtn">${this.priceBtn(it)}</div>${this.check}</div>`;
  },
  bdHTML(bd, i) {
    const own = Tank.owned.has(bd.id), price = BD_PRICE[bd.id] || 49;
    return `<div class="srow stile bdt" data-bd="${bd.id}" style="--i:${i};--rc:${RCOL[bd.rar]}">
      ${T(bd.name.replace(' Backdrop', ''), { fs: 30, cls: 'tname' })}<div class="tmeta">${this.rarT(bd.rar)}<i></i>${T(own ? 'Owned' : 'Backdrop', { fs: 20, tf: own ? 'green' : 'cream' })}</div>
      <div class="tart"><div class="tbd wide">${sceneSVG(bd.pal)}</div></div>
      <div class="tbtn two">${skin('blue', T('Demo', { fs: 28 }), { btn: 1, cls: 'sbuy', attrs: 'data-demo="1"' })}${own ? skin('gray', T('Owned', { fs: 26 }), { cls: 'sbuy disabled' }) : skin('green', `${rbxIcon(30)}${T(String(price), { fs: 30 })}`, { btn: 1, cls: 'sbuy', attrs: 'data-bdbuy="1"' })}</div>${this.check}</div>`;
  },
  permHTML(p, i) {
    const afford = G.shillings >= p.price, maxed = p.lv >= p.max;
    return `<div class="srow perm ${maxed ? 'out' : ''}" data-p="${i}" style="--i:${i}"><div class="skin dark swell"><div class="glow"></div><div class="content">${IMG(p.icon, 'width:96px;height:96px;position:relative')}</div></div>
      <div class="sinfo">${T(p.name, { fs: 36, cls: 'l' })}${T(p.desc, { fs: 22, tf: 'cream', cls: 'l' })}<div class="pips">${Array.from({ length: p.max }, (_, k) => `<i class="${k < p.lv ? 'on' : ''}"></i>`).join('')}</div>
        <div class="sprice">${IMG('voxel/Shilling', 'width:34px;height:34px')}${T(maxed ? 'MAX' : fmt(p.price), { fs: 36, tf: maxed ? 'green' : afford ? 'gold' : 'red' })}</div></div>
      ${skin(maxed ? 'gray' : 'green', T(maxed ? 'Maxed' : 'Upgrade', { fs: 30 }), { btn: !maxed, cls: 'sbuy' + (maxed ? ' disabled' : ''), attrs: maxed ? '' : 'data-buy="1"' })}</div>`;
  },
  render(animate) {
    const grid = $('#shop-grid'); if (!grid) return;
    const list = this.tab === 'rotating' ? G.shop.items.map((it, i) => this.rowHTML(it, i)) : this.tab === 'bd' ? BACKDROPS.filter(b => b.id !== 'meadow').slice(0, 6).map((b, i) => this.bdHTML(b, i)) : this.perm.map((p, i) => this.permHTML(p, i));
    grid.innerHTML = list.join('');
    if (animate) grid.querySelectorAll('.srow').forEach((r, i) => { r.classList.add('rin'); r.style.animationDelay = (i * 45 / S.speed + 60 / S.speed) + 'ms'; });
  },
  buy(row, btn) {
    const perm = row.classList.contains('perm'), it = perm ? this.perm[+row.dataset.p] : G.shop.items[+row.dataset.i];
    // hard lock: a sold-out (or maxed) item can never be bought again, however fast the clicks come in
    if (!it || btn.classList.contains('disabled') || (!perm && it.stock <= 0) || (perm && it.lv >= it.max)) return;
    if (G.shillings < it.price) {
      Snd.error(); row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
      Notify.toast({ kind: 'money', title: 'Not enough Shillings', sub: `You need ${fmt(it.price - G.shillings)} more`, key: 'poor' });
      return;
    }
    const [bx, by] = centerOf(btn); Snd.buy();
    Cash.add(-it.price); FX.coins(bx, by, 8);
    row.classList.remove('bought'); void row.offsetWidth; row.classList.add('bought'); setTimeout(() => row.classList.remove('bought'), 1300 / S.speed);
    if (perm) { it.lv++; if (it.lv >= it.max) { btn.classList.add('disabled'); btn.removeAttribute('data-buy'); } it.price = Math.round(it.price * 1.5 / 1000) * 1000; setTimeout(() => this.render(false), 420 / S.speed); Notify.toast({ kind: 'ok', title: it.name + ' upgraded', sub: `Level ${it.lv} / ${it.max}`, icon: it.icon }); return; }
    it.stock--;
    // the moment the last one is bought the button is dead (the grey 'Sold Out' look follows after the animation)
    if (it.stock <= 0) { btn.classList.add('disabled'); btn.removeAttribute('data-buy'); }
    Fly.to(it.icon || 'voxel/Terrarium', bx, by, $('#tab-base'), { size: 64, dur: 800 });
    const st = row.querySelector('.sstock'); setT(st.querySelector('.t'), this.stockText(it)); st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump');
    Notify.toast({ kind: 'ok', title: it.name + ' bought', sub: 'Added to your inventory', icon: it.icon || 'voxel/Terrarium', key: 'bought-' + it.id });
    if (it.stock <= 0) setTimeout(() => { row.classList.add('out'); const tb = row.querySelector('.tbtn'); tb.classList.add('swap'); setTimeout(() => { tb.innerHTML = this.priceBtn(it); setT(st.querySelector('.t'), this.stockText(it)); tb.classList.remove('swap'); }, 220 / S.speed); Snd.tick(.2); }, 900 / S.speed);
    // the other tiles: grey out buttons you can no longer afford (updated in place, no re-render)
    $$('#shop-grid .stile[data-i]').forEach(t => { const x = G.shop.items[+t.dataset.i]; if (x && x.stock > 0 && t !== row) t.querySelector('.tbtn').innerHTML = this.priceBtn(x); });
  },
  tickTimer(left) {
    const t = $('#sh-time .t'); if (t) setT(t, Timers.fmtMS(left));
    const b = $('.stbar i'); if (b) b.style.transform = `scaleX(${clamp(left / 300, 0, 1)})`;
  },
  restock(announce) {
    G.shop.items = this.pickItems();
    if (announce) { Snd.shimmer(2); Snd.shimmer(1); Notify.strip({ label: 'THE KEEPER', title: 'The Keeper has restocked his shop!', sub: 'Next restock in', timer: 300, color: 'gold', icon: IMG('voxel/Decor_Fern', 'width:50px;height:50px'), ms: 4200 }); }
    if (Panels.cur === 'keeper' && this.tab === 'rotating') {
      const rows = $$('#shop-grid .srow');
      rows.forEach((r, i) => setTimeout(() => r.classList.add('rout'), i * 40 / S.speed));
      setTimeout(() => { this.render(true); Snd.whoosh(); const [x, y] = centerOf($('#shop-grid')); FX.sparkle(x, y, 16, ['#ffffff', '#fff3a0']); }, (rows.length * 40 + 220) / S.speed);
    }
  },
};
Panels.register(Shop.def);
