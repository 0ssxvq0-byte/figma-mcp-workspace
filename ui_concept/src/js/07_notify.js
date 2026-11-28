'use strict';
// ====================================================================================================
// NOTIFY: toasts (stack, merge duplicates, timer bar), banners (Wilds / safe), rare-hatch strip,
// area title card, event card, and a generic "fly to the HUD" effect.
// ====================================================================================================
const TOAST = {
  egg: { c: 'green', icon: 'voxel/Egg_Moss', tag: 'EGG' }, species: { c: 'blue', icon: 'voxel/FieldGuide', tag: 'NEW' }, money: { c: 'red', icon: 'voxel/Shilling', tag: '' },
  tank: { c: 'red', icon: 'voxel/Terrarium', tag: '' }, inv: { c: 'red', icon: 'voxel/Egg_Pebble', tag: '' }, ok: { c: 'green', icon: 'fluent/sparkles', tag: '' },
  info: { c: 'blue', icon: 'fluent/sparkles', tag: '' }, shop: { c: 'orange', icon: 'voxel/Keeper', tag: '' }, gift: { c: 'gold', icon: 'misc/gift', tag: '' },
  code: { c: 'purple', icon: 'misc/ticket', tag: '' },
};
const Notify = {
  live: [],
  toast(o) {
    const k = TOAST[o.kind || 'info'], key = o.key || o.title;
    const dup = this.live.find(t => t.key === key);
    if (dup) { dup.n++; dup.count.textContent = 'x' + dup.n; dup.count.classList.add('on'); dup.el.classList.remove('shake'); void dup.el.offsetWidth; dup.el.classList.add('shake'); dup.restart(); Snd.tick(.4); return; }
    const slot = html(`<div class="toast-slot"><div class="tw"><div class="toast tk-${k.c}">
      <div class="tico skin ${k.c}"><div class="content">${IMG(o.icon || k.icon, 'width:46px;height:46px')}</div></div>
      <div class="ttxt">${T(o.title, { fs: 29 })}${o.sub ? T(o.sub, { fs: 19, tf: 'cream', cls: 'sub' }) : ''}</div>
      <div class="tcount"></div><i class="shine"></i><div class="tbar"><i></i></div></div></div></div>`);
    const el = slot.querySelector('.toast'), bar = slot.querySelector('.tbar i'), count = slot.querySelector('.tcount');
    const rec = { key, n: 1, el, count, slot };
    const dur = o.dur || 3800;
    let tm;
    rec.restart = () => { clearTimeout(tm); bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: dur / S.speed, easing: 'linear', fill: 'forwards' }); tm = setTimeout(rec.close, dur / S.speed); };
    rec.close = () => { clearTimeout(tm); if (rec.gone) return; rec.gone = true; slot.classList.add('out'); slot.classList.remove('in'); setTimeout(() => { slot.remove(); this.live = this.live.filter(t => t !== rec); }, 330 / S.speed); };
    el.addEventListener('click', rec.close);
    $('#toasts').prepend(slot); this.live.unshift(rec);
    if (this.live.length > 5) this.live[this.live.length - 1].close();
    void slot.offsetWidth; slot.classList.add('in'); rec.restart();
    (o.kind === 'money' || o.kind === 'tank' || o.kind === 'inv') ? Snd.error() : Snd.toast();
    if (o.kind === 'money' || o.kind === 'tank' || o.kind === 'inv') { setTimeout(() => { el.classList.add('shake'); }, 220 / S.speed); }
    return rec;
  },
  banner(node, ms = 3800, o = {}) {
    const host = $('#banners');
    // one banner at a time: a new one replaces the old one instead of drawing on top of it
    host.querySelectorAll('.banner:not(.out)').forEach(old => { old.classList.remove('in'); old.classList.add('out'); setTimeout(() => old.remove(), 320 / S.speed); });
    host.appendChild(node);
    void node.offsetWidth; node.classList.add('in');
    const hide = () => { node.classList.remove('in'); node.classList.add('out'); setTimeout(() => node.remove(), 420 / S.speed); };
    setTimeout(hide, ms / S.speed);
    node.addEventListener('click', hide);
    return node;
  },
  wilds(entering) {
    const e = entering;
    const n = html(`<div class="banner ${e ? 'bn-red' : 'bn-green'}"><div class="stripes"></div><div class="bn-in">
      ${IMG(e ? 'voxel/PvP_Swords' : 'voxel/Safe_Shield', 'width:62px;height:62px;margin:-6px 0', 'icon bn-ico')}
      ${T(e ? "You've entered the Wilds. PvP is on until you're home." : "You're safe again. PvP is off.", { fs: 34 })}</div><i class="shine"></i></div>`);
    this.banner(n, 3800);
    if (e) { Snd.boom(); this.vignette('#ff2a3a'); if (G.settings.shake) this.shakeScreen(7, 380); } else { Snd.shimmer(2); FX.sparkle(960, 232, 14, ['#b8f82e', '#ffffff', '#fff3a0']); this.vignette('#5dff7a', .35); }
  },
  announce(who, species) {
    const col = RCOL[species.rar];
    const n = html(`<div class="banner ann" style="--rc:${col}"><div class="ann-in">${IMG('misc/star', 'width:40px;height:40px;filter:none')}
      ${T(who + ' hatched a', { fs: 30 })}${T(RNAME[species.rar] + ' ' + species.name + '!', { fs: 34, st: `--tf:linear-gradient(180deg,${RLIGHT[species.rar]},${col} 55%,${RDARK[species.rar]})` })}
      ${IMG(species.icon, 'width:46px;height:46px;margin:-4px 0')}</div><i class="shine"></i></div>`);
    this.banner(n, 4800); Snd.fanfare(RAR.indexOf(species.rar));
    setTimeout(() => FX.confetti(960, 260, [col, '#fff3a0', '#ffffff', RLIGHT[species.rar]], 36, 110, .7), 150 / S.speed);
  },
  areaCard(area) {
    const a = AREAS[area];
    const n = html(`<div class="banner acard ${a.pvp ? 'pvp' : ''}"><div class="acard-in">${skin(a.color, IMG(a.icon, 'width:64px;height:64px'), { cls: 'acard-ico' })}
      <div class="acard-t">${T(a.pvp ? 'DANGER ZONE' : 'NOW ENTERING', { fs: 20, tf: a.pvp ? 'red' : 'gold' })}${T(a.name, { fs: 46 })}</div></div></div>`);
    this.banner(n, 2300);
  },
  event(o) {
    const n = html(`<div class="evcard"><div class="skin ${o.c || 'blue'}" style="position:absolute;inset:0"><div class="content" style="justify-content:flex-start;padding:0 14px;gap:12px">${IMG(o.icon, 'width:74px;height:74px;flex:none')}
      <div style="display:flex;flex-direction:column;align-items:flex-start">${T(o.title, { fs: 32, cls: 'l' })}${T(o.sub, { fs: 20, tf: 'cream', cls: 'l' })}</div></div><i class="shine"></i></div></div>`);
    $('#banners').appendChild(n); void n.offsetWidth; n.classList.add('in'); Snd.whoosh(); Snd.toast();
    setTimeout(() => { n.classList.remove('in'); n.classList.add('out'); setTimeout(() => n.remove(), 400 / S.speed); }, 4200 / S.speed);
  },
  vignette(col, a = .5) {
    const v = html(`<div class="vign" style="--vc:${col};--va:${a}"></div>`); $('#stage').appendChild(v);
    anim(v, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { dur: 1100, ease: 'linear' }).finished.then(() => v.remove());
  },
  shakeScreen(px = 8, ms = 360) {
    const st = $('#panels'), hud = $('#hud'), w = $('#world');
    const frames = Array.from({ length: 9 }, (_, i) => { const k = (1 - i / 8) * px; return { transform: `translate(${rnd(-k, k)}px,${rnd(-k, k)}px)` }; }); frames.push({ transform: 'none' });
    [st, hud, w].forEach(n => anim(n, frames, { dur: ms, ease: 'linear', fill: 'none' }));
  },
  // an egg flying from the world into the Eggs button
  eggFlight(fx, fy, key = 'voxel/Egg_Moss') {
    const tile = $('#tile-eggs'); if (!tile) return;
    const [tx, ty] = centerOf(tile), n = html(`<div class="flier">${IMG(key, 'width:84px;height:84px', 'icon lg')}</div>`);
    $('#overlays').appendChild(n); Snd.whoosh();
    const cx = (fx + tx) / 2, cy = Math.min(fy, ty) - 260, t0 = performance.now(), D = 900 / S.speed;
    const f = Loop.add(() => {
      const p = clamp((performance.now() - t0) / D, 0, 1), e = p * p * (3 - 2 * p), u = 1 - e;
      const x = u * u * fx + 2 * u * e * cx + e * e * tx, y = u * u * fy + 2 * u * e * cy + e * e * ty;
      n.style.transform = `translate(${x - 42}px,${y - 42}px) rotate(${e * 360}deg) scale(${1 - e * .45 + Math.sin(p * Math.PI) * .35})`;
      FX.burst(x, y, { n: 1, col: ['#ffffff', '#fff3a0', '#b8f82e'], shape: ['px', 'star'], speed: [10, 50], size: [6, 12], life: [.3, .5], g: 0, blend: 'lighter' });
      if (p >= 1) { Loop.del(f); n.remove(); this.eggArrive(); }
    });
  },
  eggArrive() {
    const tile = $('#tile-eggs'), [x, y] = centerOf(tile);
    tile.classList.remove('bump'); void tile.offsetWidth; tile.classList.add('bump');
    const c = $('#eggs-cnt'); c.classList.remove('wig'); void c.offsetWidth; c.classList.add('wig');
    HUD.setEggs(eggCount()); FX.sparkle(x, y, 12); FX.float(x + 40, y - 70, '+1', 'green'); Snd.pop();
  },
};
// fly one or more icons from a point to a HUD element
const Fly = {
  to(key, x, y, target, o = {}) {
    const n = o.n || 1, [tx, ty] = centerOf(target);
    for (let i = 0; i < n; i++) setTimeout(() => {
      const el = html(`<div class="flier">${key.startsWith('coin') ? IMG('voxel/Shilling', 'width:56px;height:56px') : IMG(key, `width:${o.size || 70}px;height:${o.size || 70}px`, 'icon lg')}</div>`);
      $('#overlays').appendChild(el);
      const sx = x + rnd(-40, 40), sy = y + rnd(-30, 30), cx = (sx + tx) / 2 + rnd(-140, 140), cy = Math.min(sy, ty) - rnd(60, 200), t0 = performance.now(), D = (o.dur || 750) / S.speed;
      const f = Loop.add(() => {
        const p = clamp((performance.now() - t0) / D, 0, 1), e = p * p * p * .35 + p * (1 - .35) * (2 - p) * .5 + p * .15, u = 1 - e;
        const px = u * u * sx + 2 * u * e * cx + e * e * tx, py = u * u * sy + 2 * u * e * cy + e * e * ty;
        el.style.transform = `translate(${px - 30}px,${py - 30}px) scale(${.6 + Math.sin(p * Math.PI) * .5 - p * .1}) rotate(${e * 200}deg)`;
        if (Math.random() < .6) FX.burst(px, py, { n: 1, col: ['#fff3a0', '#ffffff'], shape: 'px', speed: [5, 30], size: [5, 9], life: [.25, .4], g: 0, blend: 'lighter' });
        if (p >= 1) { Loop.del(f); el.remove(); o.onArrive && o.onArrive(i); }
      });
    }, i * (o.gap || 70) / S.speed);
    if (n) Snd.whoosh();
  },
};
