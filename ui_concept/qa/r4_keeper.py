def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:100]); s = s.replace(a, b)
    open(p, 'w').write(s)

s = open('src/js/12_shop.js').read()
a = s.index("  // ITEM TILE (one reusable card)"); b = s.index("  permHTML(p, i) {")
s = s[:a] + '''  // ITEM TILE (one reusable card): name, a single "rarity . stock" line, art on a rarity glow, and a full-width buy bar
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
''' + s[b:]
a2 = "    if (it.stock <= 0) setTimeout(() => { row.classList.add('out', 'slam'); row.querySelector('.tbtn').innerHTML = this.priceBtn(it); Snd.stamp(); }, 700 / S.speed);"
assert a2 in s
s = s.replace(a2, "    if (it.stock <= 0) setTimeout(() => { row.classList.add('out'); const tb = row.querySelector('.tbtn'); tb.classList.add('swap'); setTimeout(() => { tb.innerHTML = this.priceBtn(it); setT(st.querySelector('.t'), this.stockText(it)); tb.classList.remove('swap'); }, 220 / S.speed); Snd.tick(.2); }, 900 / S.speed);")
s = s.replace("const SHOP_W = 1158, SHOP_H = 586;", "const SHOP_W = 1158, SHOP_H = 642;")
s = s.replace("id: 'keeper', color: 'red', title: \"Keeper's Shop\", icon: 'voxel/Decor_Fern', hud: 'tab-shop', cls: 'shopp',", "id: 'keeper', color: 'red', title: \"Keeper's Shop\", icon: 'voxel/Decor_Fern', hud: 'tab-shop', cls: 'shopp', h: 740, top: 176,")
open('src/js/12_shop.js', 'w').write(s)

c = open('src/css/60_shop.css').read()
a = c.index("/* ---- item tile (reusable shop card) ---- */")
c = c[:a] + '''/* ---- item tile (reusable shop card) ---- */
.shop-grid { grid-auto-rows: 262px; gap: 14px 16px; }
.shopcv { height: 642px; }
.stile { flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 0; padding: 10px 14px 14px; overflow: hidden; }
.stile::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px; background: var(--rc); opacity: .85; }
.stile:hover { transform: translateY(-4px); }
.tname { text-align: center; line-height: 1.05; }
.tmeta { display: flex; align-items: center; justify-content: center; gap: 10px; height: 26px; }
.tmeta > i { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.45); }
.tart { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; transition: filter calc(500ms / var(--spd)) ease, opacity calc(500ms / var(--spd)) ease; }
.tglow { position: absolute; left: 50%; top: 50%; width: 230px; height: 150px; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(ellipse, color-mix(in srgb, var(--rc) 50%, transparent), transparent 70%); }
.tart .icon { position: relative; transition: transform calc(300ms / var(--spd)) var(--e-back); } .stile:hover .tart .icon { transform: scale(1.08) rotate(-4deg); }
.tbd { position: relative; width: 150px; height: 104px; border: 4px solid var(--ink); border-radius: 8px; overflow: hidden; } .tbd.wide { width: 230px; height: 116px; }
.tbtn { width: 100%; height: 54px; flex: none; display: flex; gap: 10px; transition: opacity calc(220ms / var(--spd)) ease, transform calc(220ms / var(--spd)) ease; }
.tbtn.swap { opacity: 0; transform: translateY(6px); }
.tbtn .sbuy { position: relative !important; right: auto; bottom: auto; flex: 1; width: auto; height: 100%; } .tbtn .sbuy .content { gap: 8px; }
.stile.out .tart { filter: grayscale(.9) brightness(.62); opacity: .8; } .stile.out .tname { opacity: .65; transition: opacity calc(500ms / var(--spd)); }
.stile.out::before { background: #6b7280; }
.srow.out .swell::after { content: none; }
'''
open('src/css/60_shop.css', 'w').write(c)
print('ok')
