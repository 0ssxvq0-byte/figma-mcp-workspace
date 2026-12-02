'use strict';
// ====================================================================================================
// PANELS: one open at a time, snappy pop-in, shared header / close button / vines.
// A screen registers a definition: { id, dock, w, h, left, top, color, title, icon, hud, build(), init(root), onOpen(root,opts), onClose(root) }
// ====================================================================================================
const Panels = {
  defs: {}, cur: null, tm: 0,
  register(def) { this.defs[def.id] = Object.assign({ dock: 'center', w: 1168, h: 684, left: 376, top: 204, color: 'blue', dim: true, vines: true }, def); },
  node(id) { return $('#p-' + id); },
  ensure(id) {
    const d = this.defs[id]; if (!d) throw new Error('unknown panel ' + id);
    let n = this.node(id);
    if (n) return n;
    const head = d.noHead ? '' : `
      <div class="skin phead ${d.color}"><div class="dots"></div><i class="hsweep"></i><i class="xlights"></i>${d.headBg || ''}<div class="content" style="justify-content:flex-start">
        <div class="ttl" style="margin-left:${d.icon || d.iconHTML ? 142 : 28}px">${T(d.title, { fs: d.titleSize || 58 })}</div>${d.head || ''}</div></div>
      ${d.noClose ? '' : `<div class="skin red btn xbtn" data-close="1"><i class="shine"></i><div class="content">${T('X', { fs: 50 })}</div></div>`}`;
    const wrap = html(`<div class="pwrap" id="pw-${id}">
      ${d.dim ? '<div class="pdim" data-close="1"></div>' : ''}
      <div class="pw dock-${d.dock}" id="p-${id}" style="left:${d.left}px;top:${d.top}px;width:${d.w}px;height:${d.h}px">
        <div class="vback"></div>
        <div class="panel pc-${d.color} ${d.cls || ''}"><div class="body-studs studs"></div><div class="body-rim"></div>
          <div class="pbody">${d.build ? d.build() : ''}</div>${head}</div>
        ${d.iconHTML ? `<div class="phead-icon">${d.iconHTML}</div>` : d.icon ? `<div class="phead-icon">${IMG(d.icon, '', 'icon lg')}</div>` : ''}
        <div class="vfront"></div><div class="snowframe"></div>
      </div></div>`);
    $('#panels').appendChild(wrap);
    n = wrap.querySelector('.pw');
    if (d.init) d.init(n, d);
    return n;
  },
  newVines(n, d) {
    if (!d.vines || !G.settings.vines) { n.querySelector('.vback').innerHTML = ''; n.querySelector('.vfront').innerHTML = ''; return; }
    if (G.xmas && typeof XL !== 'undefined') { n.querySelector('.vback').innerHTML = ''; n.querySelector('.vfront').innerHTML = XL.forPanel(d.w, d.h); return; }   // Christmas: light strings instead of vines
    const v = vinesFor(d.w, d.h);
    n.querySelector('.vback').innerHTML = v.back; n.querySelector('.vfront').innerHTML = v.front;
  },
  open(id, opts = {}) {
    if (this.cur === id) return;
    if (this.cur) this.close(true);
    const d = this.defs[id], n = this.ensure(id);
    this.cur = id; clearTimeout(this.node(id).parentElement._tm);
    const wrap = n.parentElement;
    wrap.style.zIndex = 20;
    this.newVines(n, d);
    n.querySelectorAll('.stg').forEach((e, i) => { if (!e.style.getPropertyValue('--i')) e.style.setProperty('--i', Math.min(i, 14)); });
    wrap.classList.add('show'); void n.offsetWidth;
    n.classList.add('open'); wrap.classList.add('open');
    Snd.open(); if (typeof Incubators !== 'undefined') Incubators.hide(true);
    if (d.hud) $('#' + d.hud)?.classList.add('sel');
    if (d.body) document.body.classList.add(d.body);
    if (d.dimHud) $('#hud').classList.add('dim');
    if (d.onOpen) d.onOpen(n, opts);
    Bus.emit('panel', id);
  },
  close(instant) {
    const id = this.cur; if (!id) return;
    const d = this.defs[id], n = this.node(id), wrap = n.parentElement;
    this.cur = null;
    n.classList.remove('open'); wrap.classList.remove('open');
    if (!instant) Snd.close();
    if (d.hud) $('#' + d.hud)?.classList.remove('sel');
    if (d.body) document.body.classList.remove(d.body);
    if (d.dimHud) $('#hud').classList.remove('dim');
    if (d.onClose) d.onClose(n);
    clearTimeout(wrap._tm); wrap._tm = setTimeout(() => { if (!wrap.classList.contains('open')) wrap.classList.remove('show'); }, 200 / S.speed);
    if (d.closeTo && !instant) setTimeout(() => { if (!Panels.cur) Panels.open(d.closeTo); }, 120 / S.speed);
    Bus.emit('panel', null);
  },
  toggle(id, opts) { this.cur === id ? this.close() : this.open(id, opts); },
};

document.addEventListener('click', e => {
  const c = e.target.closest('[data-close]'); if (c && Panels.cur) { Snd.click(); Panels.close(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Panels.cur && !Overlay.active) Panels.close(); });

// generic modal overlays (dialogs, hatch card, welcome back). One at a time, above the panels.
const Overlay = {
  active: null,
  show(node, o = {}) {
    this.hide(true);
    const wrap = html(`<div class="ovl ${o.cls || ''}"><div class="ovl-dim" ${o.closable === false ? '' : 'data-ovl-close="1"'}></div></div>`);
    wrap.appendChild(node); $('#overlays').appendChild(wrap);
    this.active = { wrap, node, o }; void wrap.offsetWidth; wrap.classList.add('in');
    return wrap;
  },
  hide(instant) {
    const a = this.active; if (!a) return;
    this.active = null; a.wrap.classList.remove('in');
    if (a.wrap.querySelector('#toasts') && typeof Hatch !== 'undefined') Hatch.restoreToasts();   // the hatch reveal borrows the toast layer
    if (a.o.onHide) a.o.onHide();
    if (instant) a.wrap.remove(); else setTimeout(() => a.wrap.remove(), 180 / S.speed);
  },
};
document.addEventListener('click', e => { if (e.target.closest('[data-ovl-close]') && Overlay.active) { Snd.close(); Overlay.hide(); } });

// Snowfall event: every window wears the ice frame (assets/misc/snowframe.png, 9-sliced in CSS)
document.documentElement.style.setProperty('--snowframe', `url("${A('misc/snowframe')}")`);
