'use strict';
// ====================================================================================================
// UI COMPONENT LIBRARY: the reusable building blocks every screen is made from.
// Each one maps to ONE Roblox template (see COMPONENTS.md), so new screens are assembled, never hand-drawn.
// ====================================================================================================
const UI = {
  SIZE: { s: { h: 44, fs: 22 }, m: { h: 56, fs: 28 }, l: { h: 72, fs: 36 }, xl: { h: 84, fs: 44 } },
  // Button: a Skin + centred label (+ optional icon). color: green / red / blue / gold / purple / gray
  Button({ label = '', color = 'green', size = 'm', w = 200, icon = '', disabled = false, attrs = '' } = {}) {
    const z = this.SIZE[size];
    return skin(disabled ? 'gray' : color, icon + (label ? T(label, { fs: z.fs }) : ''), { btn: !disabled, cls: 'ui-btn' + (disabled ? ' disabled' : ''), st: `width:${w}px;height:${z.h}px`, attrs });
  },
  // Frame: the panel body background (dark green, ink border, studs)
  Frame(inner = '', { w = 360, h = 160 } = {}) { return `<div class="ui-frame studs" style="width:${w}px;height:${h}px">${inner}</div>`; },
  // Header: coloured title bar used on every panel and dialog
  Header(title, color = 'blue', w = 360) { return skin(color, `<span class="dots"></span>${T(title, { fs: 40 })}`, { cls: 'ui-header', st: `width:${w}px` }); },
  Pill(text, rar = 'common') { return `<span class="pill r-${rar}">${T(text, { fs: 16 })}</span>`; },
  Section(text) { return `<div class="ui-section">${T(text, { fs: 24, tf: 'cream', cls: 'l' })}</div>`; },
  Bar(p = 50, label = '', fill = 'green') { return `<div class="bar ${fill === 'green' ? 'green-fill' : fill === 'blue' ? 'blue-fill' : ''}" style="height:30px;width:280px"><div class="fill" style="--p:${p}%"></div><div class="content" style="justify-content:center">${T(label, { fs: 18 })}</div></div>`; },
  Toggle(on = true) { return `<div class="tgl ${on ? 'on' : ''}" data-libtgl="1"><i></i><span class="ton">${T('ON', { fs: 15 })}</span><span class="toff">${T('OFF', { fs: 15 })}</span></div>`; },
  // current top notice (static, in flow): band, icon, label over title, inline sub / timer, accent hairline
  Notice(label, title, sub, color = 'gold', icon = '') { const acc = Notify.ACC[color] || Notify.ACC.gold; return `<div class="ui-notice" style="--tc:${acc}"><div class="tn-band">${icon ? `<div class="tn-ico">${icon}</div>` : ''}<div class="tn-txt">${label ? T(label.toUpperCase(), { fs: 15, cls: 'tn-l l' }) : ''}<div class="tn-row">${T(title, { fs: 30, cls: 'tn-t l' })}${sub ? `<span class="tn-sub">${T(sub, { fs: 18, tf: 'cream' })}</span>` : ''}</div></div><i class="tn-line"></i></div></div>`; },
  // chat banner (admin global / server message)
  Chat(name, msg, scope = 'global') { return `<div class="ui-notice cb ${scope}"><div class="cb-band"><span class="cb-tag">${T(scope.toUpperCase(), { fs: 15 })}</span>${T(name, { fs: 26, cls: 'cb-n', tf: 'orange' })}${Notify.VERIFIED(30)}${T(msg, { fs: 26, cls: 'cb-m' })}</div></div>`; },
  // small toast band
  Toast(title, sub, icon) { return `<div class="ui-notice"><div class="toast tns tk-green" style="position:relative;opacity:1;transform:none"><div class="srow1">${icon}<div class="ttxt">${T(title, { fs: 24 })}${sub ? T(sub, { fs: 16, tf: 'cream', cls: 'sub' }) : ''}</div></div><i class="tn-line"></i></div></div>`; },
};

// ---------------------------------------------------------------------------------------------
// Component Library screen (open it from the test sidebar)
// ---------------------------------------------------------------------------------------------
const Library = {
  def: {
    id: 'library', color: 'dark', title: 'Component Library', w: 1500, h: 900, left: 210, top: 120, titleSize: 50,
    build() {
      const card = (name, inner, note = '') => `<div class="lib-card"><div class="lib-name">${T(name, { fs: 20, tf: 'gold', cls: 'l' })}${note ? T(note, { fs: 14, tf: 'muted', cls: 'l' }) : ''}</div><div class="lib-demo">${inner}</div></div>`;
      const colors = ['green', 'red', 'blue', 'gold', 'purple', 'gray'];
      return `<div class="lib scroll">
        ${card('UI.Button / colours', `<div class="lib-row">${colors.map(c => UI.Button({ label: c[0].toUpperCase() + c.slice(1), color: c, size: 'm', w: 150 })).join('')}</div>`, 'Skin + centred label. One template, six colour skins.')}
        ${card('UI.Button / sizes', `<div class="lib-row">${['s', 'm', 'l', 'xl'].map(z => UI.Button({ label: 'Size ' + z.toUpperCase(), size: z, w: z === 'xl' ? 300 : z === 'l' ? 240 : z === 'm' ? 190 : 150 })).join('')}${UI.Button({ label: 'Disabled', disabled: true, w: 170 })}</div>`, 'S 44 / M 56 / L 72 / XL 84 px tall')}
        ${card('UI.Button / with icon', `<div class="lib-row">${UI.Button({ label: '2.5K', icon: IMG('voxel/Shilling', 'width:34px;height:34px'), w: 170 })}${UI.Button({ label: '49', color: 'green', icon: rbxIcon(26, '#fff'), w: 150 })}${UI.Button({ icon: PK('trash', 40), color: 'red', w: 64 })}${UI.Button({ icon: PK('rotate', 40), color: 'blue', w: 64 })}${UI.Button({ label: 'X', color: 'red', w: 70, size: 'l' })}</div>`, 'Icons from the gvesster Free Icon Pack')}
        ${card('UI.Header + UI.Frame', `<div style="display:flex;flex-direction:column;gap:0">${UI.Header('Panel Title', 'blue', 420)}${UI.Frame(`<div style="padding:14px">${T('Panel body: dark green, ink border, faint studs.', { fs: 18, tf: 'cream', cls: 'wrap', st: 'width:380px;white-space:normal' })}</div>`, { w: 420, h: 110 })}</div>`)}
        ${card('Text styles (thin outline)', `<div class="lib-row">${['white', 'gold', 'green', 'red', 'blue', 'purple', 'cream'].map(t => T(t[0].toUpperCase() + t.slice(1), { fs: 34, tf: t })).join('')}</div>`, 'Gradient fill, outline about 5% of size, max 2px')}
        ${card('UI.Pill (rarity)', `<div class="lib-row">${RAR.map(r => UI.Pill(RNAME[r].toUpperCase(), r)).join('')}</div>`)}
        ${card('Top notice', `${UI.Notice('Now entering', "Keeper's Shop", '', 'gold', PK('pin', 48))}${UI.Notice('The Keeper', 'Fresh stock is in!', 'Next restock in 4m 59s', 'gold')}${UI.Notice('Server event', 'Server Luck x3!', 'Lasts 10 minutes', 'green', IMG('voxel/Clover_Tier2', '', 'icon'))}`, 'Band that fades at both ends, label over title, accent hairline that drains. No icon on the Keeper.')}
        ${card('Chat banner + toast', `${UI.Chat('0ssxvq0YT', 'Server restarting in 5 minutes!', 'global')}${UI.Chat('0ssxvq0YT', 'Welcome to the server!', 'server')}${UI.Toast('Code redeemed!', '+5,000 Shillings', PK('check', 34))}`, 'Admin messages show the name, a verified badge and the text')}
        ${card('UI.Toggle / Slider / Steps / Bar', `<div class="lib-row" style="align-items:center">${UI.Toggle(true)}${UI.Toggle(false)}<div id="lib-mini" style="width:260px"></div><div id="lib-steps" style="width:260px"></div>${UI.Bar(62, '62 / 100')}</div>`)}
        ${card('Item tile (Keeper)', `<div class="lib-row"><div class="shop-grid lib-tiles">${Shop.rowHTML({ id: 'x', name: 'Mossy Rock', rar: 'common', icon: 'voxel/Decor_MossyRock', price: 2500, stock: 4 }, 90)}${Shop.rowHTML({ id: 'y', name: 'Fern', rar: 'uncommon', icon: 'voxel/Decor_Fern', price: 6000, stock: 0 }, 91)}</div></div>`, 'Rarity + stock, art with glow, name, price button')}
        ${card('Store card', `<div class="lib-row lib-store">${Store.tile({ id: 'lib1', title: 'Luck Potion', desc: 'x2 Luck for 30 min', c1: '#b8f04a', c2: '#3fae16', pk: 'potion', liq: '#8ae712', price: 39 })}${Store.tile({ id: 'lib2', title: '100K Shillings', desc: 'A little head start', c1: '#ffe07a', c2: '#e8a01a', art: 'voxel/Shillings_Tier1', price: 49 })}</div>`, 'Inner frame, footer band, art halo, flat outlined Robux')}
        ${card('Admin rows', `<div class="lib-row" style="align-items:center"><div class="achip glob" style="width:340px">${IMG('voxel/Clover_Tier1', 'width:52px;height:52px', 'icon')}${T('Server Luck x2', { fs: 22, cls: 'l' })}${Admin.b('purple', 'Start', 'x', 22)}</div><div class="achip" style="width:340px">${IMG('voxel/Event_Snowfall', 'width:52px;height:52px', 'icon')}${T('Snowfall', { fs: 22, cls: 'l' })}${Admin.b('green', 'Start', 'x', 22)}</div></div><div class="lib-row" style="margin-top:8px"><div class="aseg" style="width:440px">${['1,000', '10,000', '100,000', '1,000,000'].map((a, i) => `<button class="${i === 1 ? 'on' : ''}">${T(a, { fs: 19 })}</button>`).join('')}</div></div>`, 'Global events are purple, server events green')}
        ${card('Icon set (what the UI uses)', `<div class="lib-icons">${Object.keys(ICON_DEFS).concat(Object.keys(ASSETS).filter(k => k.startsWith('pk/')).map(k => k.slice(3))).filter((v, i, a) => a.indexOf(v) === i && ASSETS['pk/' + v]).sort().map(n => `<div class="lib-ic">${PK(n, 54)}${T(n, { fs: 13, tf: 'muted' })}</div>`).join('')}</div>`, 'Pack flat icons, traced potions, our drawn icons; currencies lean left')}
      </div>`;
    },
    init(n) {
      MiniSlider(n.querySelector('#lib-mini'), { value: 60, onInput: () => { } });
      Steps(n.querySelector('#lib-steps'), ['Low', 'Medium', 'High', 'Ultra'], 2, () => { });
      n.addEventListener('click', e => { const t = e.target.closest('[data-libtgl]'); if (t) { t.classList.toggle('on'); Snd.click(); } });
    },
  },
};
Panels.register(Library.def);
