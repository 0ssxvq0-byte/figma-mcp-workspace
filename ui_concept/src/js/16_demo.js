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
    document.body.classList.add('demo-on');
    const bar = html(`<div id="demobar"><div class="strip dmt"><div class="strip-in">${T('BACKDROP PREVIEW', { fs: 18, tf: 'gold' })}${T(bd.name, { fs: 44 })}</div></div>${skin('red', T('X', { fs: 46 }), { btn: 1, cls: 'dmx', attrs: 'data-dexit="1"' })}</div>`);
    $('#stage').appendChild(bar); void bar.offsetWidth; bar.classList.add('in'); Snd.open();
    bar.addEventListener('click', e => { if (e.target.closest('[data-dexit]')) this.exit(); });
  },
  cleanup(keepBd) {
    this.on = false; const b = $('#demobar'); if (b) { b.classList.remove('in'); setTimeout(() => b.remove(), 300 / S.speed); }
    $('#tankview').classList.remove('demo'); document.body.classList.remove('demo-on');
  },
  exit() { Snd.close(); Tank.bd = this.prev.bd; Tank.renderBd(); Tank.hide(); this.cleanup(); Panels.open(this.prev.panel); },
  buy(id, btn) {
    // owned backdrops can't be bought again: lock the button on the first click, before any animation
    if (btn && btn.classList.contains('disabled')) return; if (Tank.owned.has(id)) { if (this.on) this.exit(); return; }
    if (btn) { btn.classList.add('disabled'); btn.removeAttribute('data-bdbuy'); }
    const [x, y] = btn ? centerOf(btn) : [960, 900]; Snd.buy(); FX.confetti(x, y, ['#ffd54a', '#8aff2a', '#ffffff'], 24, 160, .7);
    Tank.owned.add(id); Notify.toast({ kind: 'ok', title: bdById(id).name + ' unlocked', sub: 'Equipped in your terrarium', key: 'bdbuy' });
    if (this.on) { Tank.bd = id; this.cleanup(); Tank.hide(); setTimeout(() => Panels.open(this.prev.panel), 200 / S.speed); }
    else if (Panels.cur === 'keeper') Shop.render(false);
  },
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Demo.on) Demo.exit(); });
