'use strict';
// ====================================================================================================
// MAIN: boot + timers
// ====================================================================================================
const Timers = {
  fmtMS: s => `${Math.floor(s / 60)}m ${String(Math.floor(s % 60)).padStart(2, '0')}s`,
  tick() {
    const left = Math.max(0, (G.keeperEnds - Date.now()) / 1000);
    const r = $('#restock .t:last-child'); if (r) setT(r, Timers.fmtMS(left));
    if ((typeof Shop !== 'undefined' && Shop) && Shop.tickTimer) Shop.tickTimer(left);
    if (left <= 0) { G.keeperEnds = Date.now() + 300000; if ((typeof Shop !== 'undefined' && Shop)) Shop.restock(true); }
    if ((typeof Incubators !== 'undefined' && Incubators) && Incubators.tick) Incubators.tick();
  },
};

function boot() {
  document.documentElement.style.setProperty('--foil-tile', FOIL_TILE);
  document.documentElement.style.setProperty('--rbx', `url(${A('misc/robux')})`);
  fitStage(); window.addEventListener('resize', fitStage);
  new ResizeObserver(fitStage).observe($('#viewport'));
  G.keeperEnds = Date.now() + 231000;
  World.init(); HUD.build(); Bus.emit('init');
  if ((typeof Sidebar !== 'undefined' && Sidebar)) Sidebar.build();
  setInterval(Timers.tick, 500);
  document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });
  window.__ready = true;
}
window.addEventListener('DOMContentLoaded', boot);
