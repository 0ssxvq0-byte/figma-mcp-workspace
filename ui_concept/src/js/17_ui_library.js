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
  StripStatic(label, title, sub, color = 'gold') { return `<div class="strip tk-${color} ui-strip"><div class="strip-in in">${T(label, { fs: 16, tf: 'gold' })}${T(title, { fs: 34 })}${sub ? T(sub, { fs: 18, tf: 'cream' }) : ''}</div></div>`; },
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
        ${card('UI.Button / with icon', `<div class="lib-row">${UI.Button({ label: '2.5K', icon: IMG('voxel/Shilling', 'width:34px;height:34px'), w: 170 })}${UI.Button({ label: '49', color: 'green', icon: rbxIcon(26, '#fff'), w: 150 })}${UI.Button({ icon: PI('trash', 34), color: 'red', w: 64 })}${UI.Button({ icon: PI('arrow-clockwise', 34), color: 'blue', w: 64 })}${UI.Button({ label: 'X', color: 'red', w: 70, size: 'l' })}</div>`, 'Icons from the Phosphor pack (fill)')}
        ${card('UI.Header + UI.Frame', `<div style="display:flex;flex-direction:column;gap:0">${UI.Header('Panel Title', 'blue', 420)}${UI.Frame(`<div style="padding:14px">${T('Panel body: dark green, ink border, faint studs.', { fs: 18, tf: 'cream', cls: 'wrap', st: 'width:380px;white-space:normal' })}</div>`, { w: 420, h: 110 })}</div>`)}
        ${card('Text styles (thin outline)', `<div class="lib-row">${['white', 'gold', 'green', 'red', 'blue', 'purple', 'cream'].map(t => T(t[0].toUpperCase() + t.slice(1), { fs: 34, tf: t })).join('')}</div>`, 'Gradient fill, outline about 5% of size, max 2px')}
        ${card('UI.Pill (rarity)', `<div class="lib-row">${RAR.map(r => UI.Pill(RNAME[r].toUpperCase(), r)).join('')}</div>`)}
        ${card('UI.Strip (notifications)', `${UI.StripStatic('NOW ENTERING', "Keeper's Shop", '', 'gold')}${UI.StripStatic('THE KEEPER', 'The Keeper has restocked his shop!', 'Next restock in 4:59', 'gold')}`, 'Fades out on both ends, text centred. Zones, restocks, events, toasts')}
        ${card('UI.Toggle / Slider / Steps / Bar', `<div class="lib-row" style="align-items:center">${UI.Toggle(true)}${UI.Toggle(false)}<div id="lib-mini" style="width:260px"></div><div id="lib-steps" style="width:260px"></div>${UI.Bar(62, '62 / 100')}</div>`)}
        ${card('Item tile (shop)', `<div class="lib-row"><div class="shop-grid lib-tiles">${Shop.rowHTML({ id: 'x', name: 'Mossy Rock', rar: 'common', icon: 'voxel/Decor_MossyRock', price: 2500, stock: 4 }, 90)}${Shop.rowHTML({ id: 'y', name: 'Fern', rar: 'uncommon', icon: 'voxel/Decor_Fern', price: 6000, stock: 0 }, 91)}</div></div>`, 'Rarity + stock, art with glow, name, price button')}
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
