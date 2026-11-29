'use strict';
// ====================================================================================================
// DEMO: preview a backdrop live inside your own terrarium before buying it.
// ====================================================================================================
const Demo = {
  on: false, prev: null,
  start(id) {
    if (this.on) this.cleanup(true);
    const bd = bdById(id); this.on = true; this.id = id;
    this.prev = { bd: Tank.bd, panel: Panels.cur || 'keeper' };
    Panels.close(true); Tank.bd = id; Tank.renderBd(); Tank.show(); $('#tankview').classList.add('demo');
    const own = Tank.owned.has(id), price = BD_PRICE[id] || 49;
    const bar = html(`<div id="demobar"><div class="dbi">${T('Previewing', { fs: 20, tf: 'cream' })}${T(bd.name, { fs: 34 })}</div>
      ${own ? '' : skin('green', `${rbxIcon(26, '#fff')}${T('Buy ' + price, { fs: 32 })}`, { btn: 1, cls: 'dbb', attrs: 'data-dbuy="1"' })}${skin('gray', T('Exit Demo', { fs: 30 }), { btn: 1, cls: 'dbb', attrs: 'data-dexit="1"' })}</div>`);
    $('#stage').appendChild(bar); void bar.offsetWidth; bar.classList.add('in'); Snd.open();
    bar.addEventListener('click', e => { if (e.target.closest('[data-dexit]')) this.exit(); if (e.target.closest('[data-dbuy]')) this.buy(id, e.target.closest('[data-dbuy]')); });
    Notify.toast({ kind: 'info', title: 'Demo mode', sub: 'This is how it looks in your terrarium', key: 'demo', dur: 2200 });
  },
  cleanup(keepBd) {
    this.on = false; const b = $('#demobar'); if (b) { b.classList.remove('in'); setTimeout(() => b.remove(), 300 / S.speed); }
    $('#tankview').classList.remove('demo');
  },
  exit() { Snd.close(); Tank.bd = this.prev.bd; Tank.renderBd(); Tank.hide(); this.cleanup(); Panels.open(this.prev.panel); },
  buy(id, btn) {
    if (btn && btn.classList.contains('disabled')) return; if (Tank.owned.has(id)) return this.exit();
    const [x, y] = btn ? centerOf(btn) : [960, 900]; Snd.buy(); FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#ffffff'], 24, 160, .7);
    Tank.owned.add(id); Notify.toast({ kind: 'ok', title: bdById(id).name + ' unlocked', sub: 'Equipped in your terrarium', key: 'bdbuy' });
    if (this.on) { Tank.bd = id; this.cleanup(); Tank.hide(); setTimeout(() => Panels.open(this.prev.panel), 200 / S.speed); }
    else if (Panels.cur === 'keeper') Shop.render(false);
  },
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Demo.on) Demo.exit(); });
