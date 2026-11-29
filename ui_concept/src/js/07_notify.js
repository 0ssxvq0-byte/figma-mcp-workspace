'use strict';
// ====================================================================================================
// NOTIFY: toasts (stack, merge duplicates, timer bar), banners (Wilds / safe), rare-hatch strip,
// area title card, event card, and a generic "fly to the HUD" effect.
// ====================================================================================================
const TOAST = {   // flat glyph (fi) unless an icon asset is given
  egg: { c: 'green', icon: 'voxel/Egg_Moss' }, species: { c: 'blue', icon: 'voxel/FieldGuide' }, money: { c: 'red', fi: 'warn' },
  tank: { c: 'red', fi: 'warn' }, inv: { c: 'red', fi: 'warn' }, ok: { c: 'green', fi: 'check' }, info: { c: 'blue', fi: 'info' },
  shop: { c: 'orange', icon: 'voxel/Decor_Fern' }, pvp: { c: 'red', icon: 'voxel/PvP_Swords' }, safe: { c: 'green', icon: 'voxel/Safe_Shield' }, gift: { c: 'gold', icon: 'pk/gift' }, code: { c: 'purple', icon: 'pk/codes' },
};
const Notify = {
  live: [],
  toast(o) {
    const k = o.color ? { c: o.color, icon: o.icon } : (TOAST[o.kind || 'info'] || TOAST.info), key = o.key || o.title;
    const dup = this.live.find(t => t.key === key);
    if (dup && o.replace) { dup.el.className = `toast strip sm tk-${k.c}`; const art2 = (o.icon || k.icon) ? IMG(o.icon || k.icon, 'width:38px;height:38px') : (FI[k.fi] || FI.info)(34);
      dup.el.querySelector('.srow1').innerHTML = `${art2}<div class="ttxt">${T(o.title, { fs: 25 })}${o.sub ? T(o.sub, { fs: 17, tf: 'cream', cls: 'sub' }) : ''}</div><div class="tcount"></div>`; dup.count = dup.el.querySelector('.tcount');
      anim(dup.el, [{ transform: 'scale(.96)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'none' }], { dur: 260, ease: 'out', fill: 'none' }); dup.restart(); Snd.toast(); return dup; }
    if (dup) { dup.n++; dup.count.textContent = 'x' + dup.n; dup.count.classList.add('on'); dup.el.classList.remove('shake'); void dup.el.offsetWidth; dup.el.classList.add('shake'); dup.restart(); Snd.tick(.4); return; }
    const art = (o.icon || k.icon) ? IMG(o.icon || k.icon, 'width:38px;height:38px') : (FI[k.fi] || FI.info)(34);
    const slot = html(`<div class="toast-slot"><div class="twrap"><div class="toast strip sm tk-${k.c}"><div class="srow1">${art}<div class="ttxt">${T(o.title, { fs: 25 })}${o.sub ? T(o.sub, { fs: 17, tf: 'cream', cls: 'sub' }) : ''}</div><div class="tcount"></div></div></div></div></div>`);
    const el = slot.querySelector('.toast'), count = slot.querySelector('.tcount');
    const rec = { key, n: 1, el, count, slot };
    const dur = o.dur || 3400;
    let tm;
    rec.restart = () => { clearTimeout(tm); tm = setTimeout(rec.close, dur / S.speed); };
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
    host.appendChild(node); $('#toasts').classList.add('bn');
    void node.offsetWidth; node.classList.add('in');
    const hide = () => { node.classList.remove('in'); node.classList.add('out'); setTimeout(() => { node.remove(); if (!host.querySelector('.banner:not(.out)') ) $('#toasts').classList.remove('bn'); }, 420 / S.speed); };
    setTimeout(hide, ms / S.speed);
    node.addEventListener('click', hide);
    return node;
  },
  // PvP on / off and hatch announcements use the same plaque as every other top announcement
  wilds(entering) {
    const e = entering;
    this.plaque({ label: e ? 'DANGER ZONE' : 'SAFE ZONE', title: e ? 'PvP is ON' : 'PvP is OFF', sub: e ? "You've entered the Wilds" : "You're safe again", color: e ? 'red' : 'green', icon: IMG(e ? 'voxel/PvP_Swords' : 'voxel/Safe_Shield', '', 'icon'), ms: 3400 });
    if (e) { Snd.boom(); this.vignette('#ff2a3a', .28); if (G.settings.shake) this.shakeScreen(3, 260); } else { Snd.shimmer(2); FX.sparkle(960, 190, 8, ['#b8f82e', '#ffffff', '#fff3a0']); }
  },
  announce(who, species) {
    const r = species.rar, col = RCOL[r];
    this.plaque({ label: who + ' hatched', title: RNAME[r] + ' ' + species.name + '!', color: { c1: RLIGHT[r], c2: col, c3: RDARK[r], td: 'color-mix(in srgb, ' + RDARK[r] + ' 70%, #000)' }, icon: IMG(species.icon, '', 'icon'), ms: 4800 });
    Snd.fanfare(RAR.indexOf(r));
    setTimeout(() => FX.confetti(960, 210, [col, '#fff3a0', '#ffffff', RLIGHT[r]], 36, 110, .7), 150 / S.speed);
  },
  areaCard(area) {
    const a = AREAS[area];
    const n = html(`<div class="banner acard ${a.pvp ? 'pvp' : ''}"><div class="acard-in">${skin(a.color, IMG(a.icon, 'width:64px;height:64px'), { cls: 'acard-ico' })}
      <div class="acard-t">${T(a.pvp ? 'DANGER ZONE' : 'NOW ENTERING', { fs: 20, tf: a.pvp ? 'red' : 'gold' })}${T(a.name, { fs: 46 })}</div></div></div>`);
    this.banner(n, 2300);
  },
  // PLAQUE: the one top-announcement component (restock, zones, events, PvP, hatches, admin broadcasts).
  // A glossy colour plaque that springs open from the centre, a round icon badge on its left, a dark label tab on its
  // top edge, a big title with a colour-matched outline, and an optional sub line (with live timer) hanging below.
  PLQ: { gold: ['#ffe866', '#ffc21f', '#f08c0a', '#6e3700'], green: ['#c8fb52', '#72d61a', '#2f9a0c', '#174705'], red: ['#ff8080', '#f2334a', '#b8102a', '#560312'],
    purple: ['#ec96ff', '#b444f6', '#7a1ee0', '#36096a'], blue: ['#86e4ff', '#26a8f5', '#0d6fdd', '#062c66'] },
  plaque({ label = '', title, sub = '', color = 'gold', icon = '', ms = 3400, timer = 0 }) {
    const c = typeof color === 'string' ? this.PLQ[color] || this.PLQ.gold : [color.c1, color.c2, color.c3, color.td];
    const st = `--p1:${c[0]};--p2:${c[1]};--p3:${c[2]};--pd:${c[3]}`;
    const leaf = `<svg viewBox="0 0 40 24"><path d="M2,20C10,4 26,0 38,4C30,16 16,22 2,20Z" fill="#6fd418" stroke="#163f08" stroke-width="2.5" stroke-linejoin="round"/><path d="M6,18C16,12 26,8 34,6" fill="none" stroke="#2e7a10" stroke-width="2" stroke-linecap="round"/></svg>`;
    const n = html(`<div class="banner plq ${icon ? 'has-ico' : ''}" style="${st}">
      <div class="plq-body"><span class="plq-fx"><i class="plq-stripes"></i><i class="plq-gloss"></i><i class="plq-shine"></i></span>
        <span class="plq-leaf l">${leaf}</span><span class="plq-leaf r">${leaf}</span>
        ${T(title, { fs: 46, cls: 'plq-t' })}
        ${label ? `<div class="plq-label">${T(label.toUpperCase(), { fs: 18, cls: 'plq-lt' })}</div>` : ''}
        ${icon ? `<div class="plq-ico"><i></i>${icon}</div>` : ''}</div>
      ${sub || timer ? `<div class="plq-sub">${sub ? T(sub, { fs: 21, tf: 'cream' }) : ''}${timer ? `<span class="s-timer">${T(Timers.fmtMS(timer), { fs: 22, tf: 'gold' })}</span>` : ''}</div>` : ''}</div>`);
    this.banner(n, ms);
    if (timer) { const t0 = Date.now(), tt = n.querySelector('.s-timer .t'); const iv = setInterval(() => { if (!n.isConnected) return clearInterval(iv); setT(tt, Timers.fmtMS(Math.max(0, timer - (Date.now() - t0) / 1000))); }, 250); }
    return n;
  },
  strip(o) { return this.plaque(o); },
  zone(name, sub, color) { Snd.whoosh(); return this.plaque({ label: 'Now entering', title: name, sub, color, ms: 2600 }); },
  event(o) { Snd.toast(); return this.plaque({ label: 'Server event', title: o.title, sub: o.sub, color: o.c || 'green', icon: IMG(o.icon, '', 'icon'), ms: 3600 }); },
  vignette(col, a = .5) {
    const v = html(`<div class="vign" style="--vc:${col};--va:${a}"></div>`); $('#stage').appendChild(v);
    anim(v, [{ opacity: 0 }, { opacity: a, offset: .2 }, { opacity: 0 }], { dur: 900, ease: 'linear' }).finished.then(() => v.remove());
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
