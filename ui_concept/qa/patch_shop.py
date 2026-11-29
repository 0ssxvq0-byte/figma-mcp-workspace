import re
s = open('src/js/12_shop.js').read()
def r(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b)
r("[['rotating', 'Rotating'], ['perm', 'Permanent'], ['bd', 'Backdrops']]", "[['rotating', 'Rotating'], ['bd', 'Backdrops']]")
r("      <div class=\"deco d-day\"><div class=\"sunwrap\">${raysSVG(12, '#fff6b0', .9, 5)}<div class=\"sunc\"></div></div></div>\n", "")
a = s.index("  rowHTML(it, i) {"); b = s.index("  permHTML(p, i) {")
s = s[:a] + '''  // ITEM TILE (one reusable card): rarity + stock on top, big art with a soft glow, name, full-width price button
  check: `<div class="sdone"><svg viewBox="0 0 24 24"><path d="M4 12 L10 18 L20 6" fill="none" stroke="#0b0f1d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`,
  stockText: it => it.stock <= 0 ? 'Sold out' : it.stock === 1 ? '1 left' : 'x' + it.stock + ' stock',
  priceBtn(it) {
    if (it.stock <= 0) return skin('gray', T('SOLD OUT', { fs: 28 }), { cls: 'sbuy disabled' });
    return skin(G.shillings >= it.price ? 'green' : 'gray', `${IMG('voxel/Shilling', 'width:34px;height:34px')}${T(fmt(it.price), { fs: 32 })}`, { btn: 1, cls: 'sbuy', attrs: 'data-buy="1"' });
  },
  rowHTML(it, i) {
    const out = it.stock <= 0, art = it.bd ? `<div class="tbd">${sceneSVG(bdById(it.bd).pal)}</div>` : IMG(it.icon, 'width:128px;height:128px', 'icon lg sicon');
    return `<div class="srow stile ${out ? 'out' : ''}" data-i="${i}" style="--i:${i};--rc:${RCOL[it.rar]}">
      <div class="ttop"><span class="pill r-${it.rar}">${T(RNAME[it.rar].toUpperCase(), { fs: 14 })}</span><span class="sstock">${T(this.stockText(it), { fs: 18, tf: out ? 'red' : 'cream' })}</span></div>
      <div class="tart"><div class="tglow"></div>${art}</div>${T(it.name, { fs: 30, cls: 'tname' })}<div class="tbtn">${this.priceBtn(it)}</div>${this.check}</div>`;
  },
  bdHTML(bd, i) {
    const own = Tank.owned.has(bd.id), price = BD_PRICE[bd.id] || 49;
    return `<div class="srow stile bdt" data-bd="${bd.id}" style="--i:${i};--rc:${RCOL[bd.rar]}">
      <div class="ttop"><span class="pill r-${bd.rar}">${T(RNAME[bd.rar].toUpperCase(), { fs: 14 })}</span>${own ? `<span>${T('Owned', { fs: 18, tf: 'green' })}</span>` : ''}</div>
      <div class="tart"><div class="tbd wide">${sceneSVG(bd.pal)}</div></div>${T(bd.name.replace(' Backdrop', ''), { fs: 30, cls: 'tname' })}
      <div class="tbtn two">${skin('blue', T('Demo', { fs: 26 }), { btn: 1, cls: 'sbuy', attrs: 'data-demo="1"' })}${own ? skin('gray', T('Owned', { fs: 24 }), { cls: 'sbuy disabled' }) : skin('green', `${rbxIcon(24, '#fff')}${T(String(price), { fs: 28 })}`, { btn: 1, cls: 'sbuy', attrs: 'data-bdbuy="1"' })}</div>${this.check}</div>`;
  },
''' + s[b:]
a = s.index("    it.stock--;\n    Fly.to("); b = s.index("  tickTimer(left) {")
s = s[:a] + '''    it.stock--;
    Fly.to(it.icon || 'voxel/Terrarium', bx, by, $('#tab-base'), { size: 64, dur: 800 });
    const st = row.querySelector('.sstock'); setT(st.querySelector('.t'), this.stockText(it)); st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump');
    Notify.toast({ kind: 'ok', title: it.name + ' bought', sub: 'Added to your inventory', icon: it.icon || 'voxel/Terrarium', key: 'bought-' + it.id });
    if (it.stock <= 0) setTimeout(() => { row.classList.add('out', 'slam'); row.querySelector('.tbtn').innerHTML = this.priceBtn(it); Snd.stamp(); }, 700 / S.speed);
    // the other tiles: grey out buttons you can no longer afford (updated in place, no re-render)
    $$('#shop-grid .stile[data-i]').forEach(t => { const x = G.shop.items[+t.dataset.i]; if (x && x.stock > 0 && t !== row) t.querySelector('.tbtn').innerHTML = this.priceBtn(x); });
  },
''' + s[b:]
r("row.classList.add('bought'); setTimeout(() => row.classList.remove('bought'), 800 / S.speed);",
  "row.classList.remove('bought'); void row.offsetWidth; row.classList.add('bought'); setTimeout(() => row.classList.remove('bought'), 1300 / S.speed);")
open('src/js/12_shop.js', 'w').write(s)

c = open('src/css/60_shop.css').read()
c = c.replace("grid-auto-rows: 148px; align-content: start; }", "grid-auto-rows: 236px; align-content: start; }")
c = c.replace(".shop-grid { display: grid; grid-template-columns: 1fr 1fr;", ".shop-grid { display: grid; grid-template-columns: 1fr 1fr 1fr;")
c = c.replace("@keyframes doneb { 0% { opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { opacity: 0; } }", "@keyframes doneb { 0% { opacity: 0; } 12% { opacity: 1; } 45% { opacity: 1; } 100% { opacity: 0; } }")
c = c.replace(".srow.bought .sdone { animation: doneb calc(780ms / var(--spd)) linear both; }", ".srow.bought .sdone { animation: doneb calc(1250ms / var(--spd)) ease-out both; }")
c += '''
/* ---- item tile (reusable shop card) ---- */
.stile { flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; padding: 10px 12px 12px; }
.stile:hover { transform: translateY(-4px); }
.ttop { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 26px; }
.ttop .pill { padding: 0 8px 2px; border-width: 2px; }
.tart { position: relative; width: 100%; height: 122px; display: flex; align-items: center; justify-content: center; }
.tglow { position: absolute; left: 50%; top: 50%; width: 220px; height: 150px; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(ellipse, color-mix(in srgb, var(--rc) 55%, transparent), transparent 70%); }
.tart .icon { position: relative; transition: transform calc(300ms / var(--spd)) var(--e-back); } .stile:hover .tart .icon { transform: scale(1.08) rotate(-4deg); }
.tbd { position: relative; width: 150px; height: 104px; border: 4px solid var(--ink); border-radius: 8px; overflow: hidden; } .tbd.wide { width: 220px; height: 112px; }
.tname { margin-top: -2px; }
.tbtn { width: 100%; margin-top: auto; display: flex; gap: 8px; } .tbtn .sbuy { position: relative !important; right: auto; bottom: auto; flex: 1; width: auto; height: 50px; } .tbtn .sbuy .content { gap: 6px; }
.stile.out .tart { filter: saturate(.25) brightness(.7); } .stile.out .tname { opacity: .6; }
.stile.out .tart::after { content: "SOLD OUT"; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-6deg); padding: 4px 18px 6px; white-space: nowrap; font-size: 26px; letter-spacing: .05em; background: rgba(168,26,44,.95); border: 3px solid var(--ink); border-radius: 8px; color: #fff; text-shadow: 0 2px 0 var(--ink); }
.stile.slam .tart::after { animation: soldin2 calc(340ms / var(--spd)) cubic-bezier(.22,1,.36,1) both; }
@keyframes soldin2 { from { transform: translate(-50%, -50%) rotate(-6deg) scale(1.8); opacity: 0; } to { transform: translate(-50%, -50%) rotate(-6deg) scale(1); opacity: 1; } }
.srow.out .swell::after { content: none; }
'''
open('src/css/60_shop.css', 'w').write(c)

d = open('src/js/16_demo.js').read()
a = d.index("    const own = Tank.owned.has(id), price = BD_PRICE[id] || 49;"); b = d.index("    Notify.toast({ kind: 'info', title: 'Demo mode'")
d = d[:a] + '''    document.body.classList.add('demo-on');
    const bar = html(`<div id="demobar"><div class="strip dmt"><div class="strip-in">${T('BACKDROP PREVIEW', { fs: 18, tf: 'gold' })}${T(bd.name, { fs: 44 })}</div></div>${skin('red', T('X', { fs: 46 }), { btn: 1, cls: 'dmx', attrs: 'data-dexit="1"' })}</div>`);
    $('#stage').appendChild(bar); void bar.offsetWidth; bar.classList.add('in'); Snd.open();
    bar.addEventListener('click', e => { if (e.target.closest('[data-dexit]')) this.exit(); });
''' + d[b:]
d = d.replace("    Notify.toast({ kind: 'info', title: 'Demo mode', sub: 'This is how it looks in your terrarium', key: 'demo', dur: 2200 });\n", "")
d = d.replace("$('#tankview').classList.remove('demo');", "$('#tankview').classList.remove('demo'); document.body.classList.remove('demo-on');")
open('src/js/16_demo.js', 'w').write(d)

t = open('src/css/72_terrarium.css').read()
t = re.sub(r"#demobar \{[^\n]*\n#demobar\.in \{[^\n]*\n\.dbi \{[^\n]*\n\.dbb \{[^\n]*\n", "", t)
t += '''
/* demo mode: everything else fades to ~10% so the tank is the focus */
body.demo-on #hud, body.demo-on #toasts, body.demo-on #banners { opacity: .1; pointer-events: none; }
#hud, #toasts, #banners { transition: opacity calc(400ms / var(--spd)); }
#tankview.demo { left: 560px !important; top: 220px !important; }
#demobar { position: absolute; left: 0; top: 0; width: 1920px; height: 0; z-index: 30; opacity: 0; transition: opacity calc(350ms / var(--spd)); }
#demobar.in { opacity: 1; }
.dmt { position: absolute; left: 460px; top: 70px; width: 1000px; padding: 12px 0; }
.dmx { position: absolute !important; right: 28px; top: 24px; width: 78px; height: 70px; }
'''
open('src/css/72_terrarium.css', 'w').write(t)
print('ok')
