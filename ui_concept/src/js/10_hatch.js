'use strict';
// ====================================================================================================
// HATCH: incubator pop-ups -> egg shakes and cracks -> flash -> the 3D collectible card.
// The card is a stack of depth layers (sky, rays, far hills, mid trees, window frame, creature, foreground grass,
// text...). CSS 3D + a pointer-driven pitch/yaw gives real parallax; a specular glare follows the cursor and a hidden
// foil texture only shows at the right tilt. (In Roblox: each layer is a Part inside a ViewportFrame.)
// ====================================================================================================
const FEATURED = { common: 'Garden Snail', uncommon: 'Common Frog', rare: 'Stag Beetle', epic: 'Crested Gecko', legendary: 'Chameleon', mythic: 'Goliath Birdeater' };
const SCENE = {   // palettes for the six diorama layers, per rarity
  common:    { sky: ['#8fd8ff', '#e8fbff'], sun: '#fff6b0', hill: ['#9edb7a', '#6cc24e'], tree: ['#4aa84c', '#2f8a3a'], trunk: '#6a4326', grass: ['#58b83e', '#3a9a30'], accent: '#ffe27a', mood: 'day' },
  uncommon:  { sky: ['#ffd9a8', '#cdeeff'], sun: '#fff1c0', hill: ['#8fd08a', '#58b068'], tree: ['#3a9a5a', '#26784a'], trunk: '#5e3d24', grass: ['#46b060', '#2f8f4c'], accent: '#ffdca0', mood: 'dawn' },
  rare:      { sky: ['#4aa8f0', '#bfe8ff'], sun: '#eaf8ff', hill: ['#6fc4d8', '#3f9ab8'], tree: ['#2f8aa8', '#1f6a88'], trunk: '#3d4a5e', grass: ['#38b8d0', '#2090b0'], accent: '#9ff4ff', mood: 'river' },
  epic:      { sky: ['#3a2670', '#d58ad8'], sun: '#ffd0f0', hill: ['#7a52b8', '#53388f'], tree: ['#5a3fa0', '#3d2878'], trunk: '#2a1d4a', grass: ['#8a5ad0', '#6a3fb0'], accent: '#e8b0ff', mood: 'dusk' },
  legendary: { sky: ['#ff8a3a', '#ffe08a'], sun: '#fff6c8', hill: ['#e8a24a', '#c07a2a'], tree: ['#b86a1e', '#8a4a14'], trunk: '#4a2a10', grass: ['#f0b040', '#d08a20'], accent: '#fff0a0', mood: 'sunset' },
  mythic:    { sky: ['#2a0a24', '#e0583a'], sun: '#ffd0b0', hill: ['#8a2c40', '#5c1d32'], tree: ['#6a2038', '#43142a'], trunk: '#2a0d18', grass: ['#e0583a', '#a82a2a'], accent: '#ffb08a', mood: 'ember' },
};
const FOIL = { common: 0, uncommon: .35, rare: .6, epic: .78, legendary: .85, mythic: .9 };

// ---- procedural diorama layers (SVG strings, 464 x 374 window) ----------------------------------
function dioSky(p, rar) {
  const id = 'ds' + (svgUid++), r = rngSeed(rar.length * 17);
  const dark = rar === 'mythic' || rar === 'epic';
  let s = `<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient></defs><rect width="464" height="374" fill="url(#${id})"/>`;
  if (dark) for (let i = 0; i < 40; i++) s += `<rect x="${r() * 464 | 0}" y="${r() * 200 | 0}" width="${r() < .25 ? 4 : 2}" height="${r() < .25 ? 4 : 2}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`;
  s += `<circle cx="${rar === 'legendary' ? 232 : 340}" cy="${rar === 'legendary' ? 215 : 92}" r="${rar === 'legendary' ? 64 : 42}" fill="${p.sun}" opacity=".95"/><circle cx="${rar === 'legendary' ? 232 : 340}" cy="${rar === 'legendary' ? 215 : 92}" r="${rar === 'legendary' ? 100 : 70}" fill="${p.sun}" opacity=".22"/>`;
  for (let i = 0; i < 4; i++) { const x = r() * 400, y = 40 + r() * 100, w = 70 + r() * 70; s += `<g fill="#fff" opacity="${dark ? .12 : .8}"><rect x="${x}" y="${y}" width="${w}" height="16" rx="8"/><rect x="${x + 16}" y="${y - 12}" width="${w * .5}" height="18" rx="9"/></g>`; }
  return s + '</svg>';
}
function dioFar(p, rar) {
  const r = rngSeed(rar.length * 29 + 3); let s = '<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%">';
  [[p.hill[0], 215, 34, 0], [p.hill[1], 255, 28, 1]].forEach(([c, y, amp, k]) => { let d = ''; for (let x = 0; x < 464; x += 24) { const h = Math.round((374 - y + Math.sin(x * .02 + k * 2 + rar.length) * amp + r() * 12) / 6) * 6; d += `<rect x="${x}" y="${374 - h}" width="25" height="${h}"/>`; } s += `<g fill="${c}">${d}</g>`; });
  return s + '</svg>';
}
function voxTree(x, base, h, w, p, r) {
  const tw = Math.max(8, w * .16); let s = `<rect x="${x - tw / 2}" y="${base - h * .45}" width="${tw}" height="${h * .45}" fill="${p.trunk}"/>`;
  const tiers = 3 + (r() * 2 | 0);
  for (let i = 0; i < tiers; i++) { const tw2 = w * (1 - i * .2), ty = base - h * .38 - i * (h * .6 / tiers); s += `<rect x="${x - tw2 / 2}" y="${ty - h * .6 / tiers}" width="${tw2}" height="${h * .6 / tiers + 2}" fill="${i % 2 ? p.tree[0] : p.tree[1]}"/><rect x="${x - tw2 / 2}" y="${ty - h * .6 / tiers}" width="${tw2}" height="5" fill="#fff" opacity=".14"/>`; }
  return s;
}
function dioMid(p, rar) {
  const r = rngSeed(rar.length * 41 + 5); let s = '<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%">';
  const n = 8; for (let i = 0; i < n; i++) { const x = (i + .5) * 464 / n + (r() - .5) * 30, h = 120 + r() * 90, w = 44 + r() * 26; s += voxTree(x, 300 + r() * 18, h, w, p, r); }
  s += `<defs><linearGradient id="mf${svgUid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[1]}" stop-opacity="0"/><stop offset="1" stop-color="${p.sky[1]}" stop-opacity=".55"/></linearGradient></defs><rect x="0" y="230" width="464" height="144" fill="url(#mf${svgUid++})"/>`;
  return s + '</svg>';
}
function dioFg(p, rar) {   // foreground grass + ferns, wider and taller than the window so it overlaps the frame
  const r = rngSeed(rar.length * 53 + 9); let s = '<svg viewBox="0 0 520 190" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible">';
  s += `<g fill="${p.grass[1]}">`; for (let x = 0; x < 520; x += 10) { const h = 22 + r() * 40 + (Math.abs(x - 260) / 260) * 30; s += `<path d="M${x} 190 L${x + 3} ${190 - h} L${x + 9} 190Z"/>`; } s += '</g>';
  s += `<g fill="${p.grass[0]}">`; for (let x = 4; x < 520; x += 14) { const h = 16 + r() * 34 + (Math.abs(x - 260) / 260) * 40; s += `<path d="M${x} 190 L${x + 4} ${190 - h} L${x + 11} 190Z"/>`; } s += '</g>';
  for (const x of [26, 480]) { s += `<g transform="translate(${x} 190)" fill="${p.grass[0]}" stroke="#0b0f1d" stroke-width="3" stroke-linejoin="round">`; for (let k = -2; k <= 2; k++) s += `<path d="M0 0 Q${k * 22} -50 ${k * 34} -${96 - Math.abs(k) * 12} Q${k * 14 + 6} -50 8 0Z"/>`; s += '</g>'; }
  for (let i = 0; i < 5; i++) { const x = 60 + r() * 400, y = 190 - 20 - r() * 20; s += `<rect x="${x}" y="${y}" width="7" height="7" fill="${p.accent}"/><rect x="${x + 7}" y="${y - 7}" width="7" height="7" fill="#fff"/>`; }
  return s + '</svg>';
}
const FOIL_TILE = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34"><path d="M17 6 L18.4 15.6 L28 17 L18.4 18.4 L17 28 L15.6 18.4 L6 17 L15.6 15.6Z" fill="#000"/><rect x="0" y="0" width="3" height="3" fill="#000"/></svg>')}")`;

const HatchCard = {
  cur: null,
  build(sp, rar, first) {
    const p = SCENE[rar], col = RCOL[rar], job = JOBS[sp.job], stars = RSTARS[rar];
    const L = (cls, z, k, inner, st = '') => `<div class="lyr ${cls}" style="--z:${z};--k:${k};${st}">${inner}</div>`;
    const winClip = (cls, z, k, svg, st = '') => `<div class="lyr win ${cls}" style="--z:${z};--k:${k};${st}"><div class="wclip"><div class="wsc">${svg}</div></div></div>`;
    const rays = `<div class="raywrap"><div class="rayspin" style="background:repeating-conic-gradient(from 0deg, ${toRGBA(RLIGHT[rar], .55)} 0 6deg, transparent 6deg 18deg)"></div></div>`;
    return `<div class="card3d rar-${rar}" style="--fblend:${rar === 'mythic' || rar === 'epic' ? 'overlay' : 'color-dodge'};--rc:${col};--rl:${RLIGHT[rar]};--rd:${RDARK[rar]};--foil:${FOIL[rar]}">
      <div class="cshadow"></div>
      <div class="card">
        <div class="cback"><div class="skin r-${rar} cbk"><div class="content"><div class="cbk-pat"></div>${IMG('voxel/Egg_Moss', 'width:240px;height:240px;position:relative', 'icon lg')}</div></div></div>
        <div class="cface" style="display:none">
          ${L('base', 0, 0, `<div class="skin r-${rar} cbase"><div class="content"></div></div>`)}
          ${winClip('w-sky', 6, 5, dioSky(p, rar))}
          ${rar !== 'common' ? winClip('w-rays', 10, 8, rays) : ''}
          ${winClip('w-far', 14, 12, dioFar(p, rar))}
          ${winClip('w-mid', 22, 20, dioMid(p, rar))}
          ${L('plate', 12, 3, `<div class="iplate"></div>`)}
          ${L('wborder', 34, 6, `<div class="wb"></div>`)}
          ${L('cshad', 36, 14, `<div class="cshad2"></div>`)}
          ${L('creature', 56, 30, `<div class="cr-bob">${IMG(sp.icon, '', 'icon lg cr-img')}</div>`)}
          ${L('fg', 74, 46, `<div class="fgwrap">${dioFg(p, rar)}</div>`)}
          ${L('motes', 62, 38, `<canvas class="motes" width="520" height="740"></canvas>`)}
          ${L('hdr', 40, 4, `<div class="skin r-${rar} hdr"><div class="content"></div></div>`)}
          ${L('txt', 64, 10, `<div class="nm">${T(sp.name, { fs: sp.name.length > 14 ? 38 : 44 })}</div>
            <div class="stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">&#9733;</span>`).join('')}</div>
            <div class="pills"><span class="pill r-${rar}">${T(RNAME[rar].toUpperCase(), { fs: 22, st: 'margin-top:-1px' })}</span><span class="pill jb">${IMG(job.icon, 'width:24px;height:24px;margin-right:4px', 'icon')}${T(job.label, { fs: 22 })}</span><span class="pill jb">${T(job.fx, { fs: 19, tf: 'cream' })}</span></div>
            <div class="fnote"><div class="fn-h">${T('FIELD NOTE', { fs: 17, tf: 'gold' })}</div>${T(noteFor(sp), { fs: 21, cls: 'wrap l', st: 'width:420px;white-space:normal;line-height:1.12' })}
              <div class="fn-f">${T('Field Guide #' + sp.no, { fs: 16, tf: 'cream' })}${T(first ? 'First hatched today' : 'Already discovered', { fs: 16, tf: 'cream' })}${T((G.guideFound()) + ' / 30 discovered', { fs: 16, tf: 'cream' })}</div></div>`)}
          ${first ? L('sticker', 92, 60, `<div class="stk">${T('NEW SPECIES!', { fs: 27, tf: 'white', st: '' })}</div>`) : ''}
          <div class="lyr foilwrap" style="--z:80;--k:10"><div class="foil"><i class="fl"></i></div><div class="foil2"><i class="fl"></i></div><div class="sheen"><i class="fl"></i></div></div>
          <div class="lyr glarewrap" style="--z:90;--k:0"><div class="glare"><i class="gl"></i></div></div>
        </div>
      </div>
    </div>`;
  },
  mount(sp, rar, first) {
    const wrap = html(`<div class="hatch-wrap" data-rar="${rar}"><canvas id="hatch-fx" width="1920" height="1080"></canvas><div class="hatch-glow"></div><div class="hatch-rays"><i></i></div>
      <div class="hatch-title"></div>
      <div class="hatch-card-host">${this.build(sp, rar, first)}</div>
      <div class="hatch-actions"></div></div>`);
    return wrap;
  },
};
G.guideFound = () => SPECIES.filter(s => s.found).length;

const Hatch = {
  busy: false, loop: null, sys: null, st: null,
  async start({ rar = 'rare', first = true, egg } = {}) {
    if (this.busy) return; this.busy = true;
    Incubators.hide(); Overlay.hide(true); Prompt.hide();
    const sp = (FEATURED[rar] && SPECIES.find(s => s.name === FEATURED[rar] && Math.random() < .6)) || pick(rolePool(rar));
    const eg = egg || EGGS.find(e => e.rar === rar) || EGGS[0], ri = RAR.indexOf(rar);
    // --- 1. the egg shakes and cracks in the world (no overlay) ---
    const stage = html(`<div class="egg-stage"><div class="egg-glow"></div><div class="egg-shadow"></div><div class="egg-body">${IMG(eg.icon, '', 'icon lg egg-img')}<svg class="cracks" viewBox="0 0 300 360">
      <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" filter="url(#cg)"><path class="c1" d="M150 78 L138 112 L160 134 L140 160"/><path class="c2" d="M160 134 L186 150 L180 184 L204 206"/><path class="c3" d="M140 160 L112 176 L120 214 L96 238 M150 78 L172 100"/></g>
      <defs><filter id="cg"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg></div></div>`);
    $('#overlays').appendChild(stage);
    const body = stage.querySelector('.egg-body'), glow = stage.querySelector('.egg-glow');
    stage.style.setProperty('--rc', RCOL[rar]);
    anim(stage, [{ transform: 'translateY(60px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 220, ease: 'back', fill: 'forwards' });
    await wait(240);
    const T1 = 380 + ri * 90;   // each shake stage gets slightly longer for higher rarity
    const shake = (deg, ms, n, crack) => { Snd.shake(Math.min(1, deg / 14)); if (crack) { stage.classList.add('c' + crack); Snd.crack(); FX.sparkle(960, 560, 5, ['#ffffff', RLIGHT[rar]]); }
      const fr = []; for (let i = 0; i < n; i++) fr.push({ transform: `rotate(${(i % 2 ? -1 : 1) * deg * (1 - i / (n * 1.4))}deg) scale(${1 + deg / 220})` }); fr.push({ transform: 'none' });
      glow.style.opacity = Math.min(1, deg / 12); glow.style.transform = `translate(-50%,-50%) scale(${1 + deg / 9})`;
      return anim(body, fr, { dur: ms, ease: 'linear', fill: 'none' }).finished; };
    await shake(5, T1, 6, 0); await wait(90);
    await shake(9, T1, 8, 1); await wait(70);
    await shake(13, T1 + 60, 10, 2);
    await shake(17, T1 + 120, 12, 3);
    // --- 2. flash, shell bursts, card ---
    Snd.flash();
    const fl = $('#flash'); anim(fl, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { dur: 460, ease: 'linear', fill: 'none' });
    FX.shards(960, 560, ['#8e877b', '#a29a89', RCOL[rar], '#ffffff'], 26); FX.ring(960, 560, '#ffffff', 220);
    if (ri >= 4 && G.settings.shake) Notify.shakeScreen(12, 520);
    await wait(130);
    stage.remove();
    this.showCard(sp, rar, first);
  },
  showCard(sp, rar, first) {
    const ri = RAR.indexOf(rar), col = RCOL[rar];
    const dlg = HatchCard.mount(sp, rar, first);
    const ov = Overlay.show(dlg, { cls: 'hatch-ovl', closable: false });
    dlg.style.position = 'absolute'; dlg.style.inset = '0';
    const card = dlg.querySelector('.card'), face = dlg.querySelector('.cface'), back = dlg.querySelector('.cback'), c3 = dlg.querySelector('.card3d');
    const title = dlg.querySelector('.hatch-title'), acts = dlg.querySelector('.hatch-actions'), host = dlg.querySelector('.hatch-card-host');
    const tankFull = !!G.tankFull;
    title.innerHTML = `<div class="ht-main">${T(ri >= 4 ? RNAME[rar].toUpperCase() + ' HATCH!' : RNAME[rar] + ' Hatch!', { fs: ri >= 4 ? 88 : 72, st: `--tf:linear-gradient(180deg,#fff,${RLIGHT[rar]} 35%,${col} 80%)` })}</div>`;
    acts.innerHTML = `${tankFull ? skin('gray', T('Send to Holding', { fs: 40 }), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="hold"' }) : skin('green', T('Add to Terrarium', { fs: 44 }), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="add"' })}`;
    const sys = new Sys($('#hatch-fx'), 1920, 1080); sys.resize(1); this.sys = sys;
    sys.setAmbient({ rate: 10 + ri * 5, spawn: s => s.burst(rnd(560, 1360), rnd(700, 1000), { n: 1, col: [RLIGHT[rar], '#ffffff', col], shape: ['star', 'px', 'sq'], speed: [30, 90], ang: [-100, -80], size: [5, 12], life: [1.4, 2.6], g: -20, sway: 30, swayF: 1.5, fade: 'inout', blend: 'lighter' }) });
    // state machine driven by the shared loop
    const st = this.st = { t0: performance.now(), phase: 'enter', rx: 0, ry: 0, tx: 0, ty: 0, mx: .5, my: .5, tmx: .5, tmy: .5, last: performance.now(), swapped: false, burst: false, idle: true };
    const MAXT = 17, D = (rar === 'common' ? 640 : 760 + ri * 60) / S.speed;
    const ease = { cubic: t => 1 - Math.pow(1 - t, 3), back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
    const onMove = e => { const r = host.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      st.tx = clamp((e.clientX - cx) / (r.width * .75), -1, 1) * MAXT; st.ty = clamp((e.clientY - cy) / (r.height * .75), -1, 1) * MAXT;
      st.tmx = clamp((e.clientX - r.left) / r.width, -.2, 1.2); st.tmy = clamp((e.clientY - r.top) / r.height, -.2, 1.2); st.idle = false; st.lastMove = performance.now(); };
    window.addEventListener('pointermove', onMove);
    const mot = dlg.querySelector('canvas.motes'), mctx = mot.getContext('2d'); const motes = Array.from({ length: 14 + ri * 4 }, () => ({ x: rnd(30, 490), y: rnd(100, 470), s: rnd(2, 5), v: rnd(10, 30), p: rnd(0, 6.28) }));
    this.loop = Loop.add((dt, now) => {
      const t = clamp((performance.now() - st.t0) / D, 0, 1);
      if (st.phase === 'enter') {
        const e = ease.cubic(t), spin = -(1 - e) * 600 * (ri >= 4 ? 1.25 : 1), sc = .12 + .88 * ease.back(t), y = (1 - e) * 360;
        if (!st.swapped && Math.abs(spin) < 270 + 90) { st.swapped = true; back.style.display = 'none'; face.style.display = 'block'; Snd.flash(); Snd.fanfare(ri); this.burst(rar, col, ri); }
        host.style.transform = `translateY(${y}px) scale(${sc}) rotateY(${spin}deg)`;
        host.style.opacity = Math.min(1, t * 5);
        if (t >= 1) { st.phase = 'ready'; host.style.transform = 'none'; acts.classList.add('in'); title.classList.add('in'); dlg.querySelector('.stk')?.classList.add('slap'); Snd.stamp(); card.classList.add('live'); st.lastMove = performance.now(); }
      } else {
        // idle auto-tilt when the pointer has been still: a slow figure-eight so the foil still catches the light
        if (performance.now() - (st.lastMove || 0) > 2600) { st.idle = true; }
        if (st.idle) { const a = now * .9; st.tx = Math.sin(a) * 8; st.ty = Math.cos(a * 1.3) * 6; st.tmx = .5 + Math.sin(a) * .28; st.tmy = .5 + Math.cos(a * 1.3) * .28; }
      }
      const k = 1 - Math.pow(.0009, dt);
      st.ry = lerp(st.ry, st.tx, k); st.rx = lerp(st.rx, -st.ty, k); st.mx = lerp(st.mx, st.tmx, k); st.my = lerp(st.my, st.tmy, k);
      const nx = st.ry / MAXT, ny = st.rx / MAXT, mag = Math.min(1, Math.hypot(nx, ny));
      c3.style.setProperty('--rx', st.rx.toFixed(2) + 'deg'); c3.style.setProperty('--ry', st.ry.toFixed(2) + 'deg');
      c3.style.setProperty('--px', nx.toFixed(3)); c3.style.setProperty('--py', ny.toFixed(3));
      c3.style.setProperty('--mx', (st.mx - .5).toFixed(3)); c3.style.setProperty('--my', (st.my - .5).toFixed(3));
      c3.style.setProperty('--nx', nx.toFixed(3)); c3.style.setProperty('--ny', ny.toFixed(3));
      // foil shows only when tilted (smoothstep), head-on it is invisible
      c3.style.setProperty('--fo', (smoothstep(.12, .55, mag) * FOIL[rar] * .85).toFixed(3));
      c3.style.setProperty('--go', (.18 + mag * .6).toFixed(3));
      c3.style.setProperty('--sh', `${(-nx * 36).toFixed(1)}px ${(60 + ny * -18).toFixed(1)}px`);
      // motes layer (fireflies / pollen in front of the window)
      mctx.clearRect(0, 0, 520, 740); mctx.globalCompositeOperation = 'lighter';
      for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(now * 1.2 + m.p) * 10 * dt; if (m.y < 90) { m.y = 470; m.x = rnd(30, 490); } const a = .5 + .5 * Math.sin(now * 3 + m.p); mctx.globalAlpha = a * .9; mctx.fillStyle = RLIGHT[rar]; mctx.fillRect(m.x, m.y, m.s, m.s); mctx.globalAlpha = a * .25; mctx.fillRect(m.x - m.s, m.y - m.s, m.s * 3, m.s * 3); }
    });
    // actions
    acts.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; this.finish(b.dataset.act, sp, rar, dlg, host); });
    this.escHandler = e => { if (e.key === 'Escape' && st.phase === 'ready') this.finish('add', sp, rar, dlg, host); };
    window.addEventListener('keydown', this.escHandler);
    this.cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('keydown', this.escHandler); Loop.del(this.loop); sys.setAmbient(null); sys.clear(); };
    host.style.opacity = 0;
  },
  burst(rar, col, ri) {
    const cols = [col, RLIGHT[rar], '#ffffff', '#fff3a0'];
    FX.confetti(960, 520, cols, 28 + ri * 14, 200 + ri * 20, .85 + ri * .08);
    FX.ring(960, 520, RLIGHT[rar], 260 + ri * 40); FX.ring(960, 520, '#ffffff', 160);
    FX.sparkle(960, 520, 12 + ri * 4, cols);
    if (ri >= 3) setTimeout(() => FX.confetti(560, 700, cols, 20, 90, .7), 160 / S.speed), setTimeout(() => FX.confetti(1360, 700, cols, 20, 90, .7), 160 / S.speed);
    if (ri >= 4 && G.settings.shake) Notify.shakeScreen(ri >= 5 ? 14 : 9, 480);
  },
  finish(act, sp, rar, dlg, host) {
    if (this.st.phase !== 'ready') return; this.st.phase = 'out';
    Snd.click();
    const to = act === 'add' ? $('#tab-base') : $('#tile-eggs'); const [tx, ty] = centerOf(to), [cx, cy] = centerOf(host);
    Snd.whoosh(); FX.sparkle(cx, cy, 14, [RCOL[rar], '#ffffff']);
    dlg.querySelector('.hatch-actions').classList.remove('in'); dlg.querySelector('.hatch-title').classList.remove('in');
    anim(host, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(tx - cx) * .5}px,${(ty - cy) * .5 - 60}px) scale(.55) rotateY(25deg)`, opacity: 1, offset: .5 }, { transform: `translate(${tx - cx}px,${ty - cy}px) scale(.08) rotateY(90deg)`, opacity: 0 }], { dur: 520, ease: 'in', fill: 'forwards' }).finished.then(() => {
      this.cleanup(); Overlay.hide(true); this.busy = false;
      const first = G.firstHatch; sp.found = true;
      FX.sparkle(tx, ty, 14); Snd.pop();
      Notify.toast({ kind: act === 'add' ? 'ok' : 'tank', title: act === 'add' ? sp.name + ' added!' : sp.name + ' sent to Holding', sub: act === 'add' ? 'Now living in your Terrarium' : 'Your Terrarium is full', icon: sp.icon });
      if (first) setTimeout(() => Notify.toast({ kind: 'species', title: 'New species: ' + sp.name, sub: 'Added to your Field Guide' }), 350 / S.speed);
      if (RAR.indexOf(rar) >= 3) setTimeout(() => Notify.announce('You', sp), 700 / S.speed);
      (G.creatures.length >= Hub.cap || act === 'hold' ? G.holding : G.creatures).push(sp.id); HUD.setBio(G.bio + 4);
    });
  },
};

// ---------------------------------------------------------------------------------------------
// INCUBATOR pop-ups (small cards floating over each incubator)
// ---------------------------------------------------------------------------------------------
const Incubators = {
  list: [], node: null,
  reset() { this.list = [{ egg: EGGS[3], left: 0, state: 'ready' }, { egg: EGGS[1], left: 94, total: 180, state: 'incubating' }, { egg: null, state: 'locked' }]; },
  show() {
    if (!this.list.length) this.reset();
    this.hide(true);
    const wrap = html(`<div class="inc-wrap">${this.list.map((c, i) => this.card(c, i)).join('')}</div>`);
    $('#overlays').appendChild(wrap); this.node = wrap; Snd.open();
    wrap.querySelectorAll('.inc').forEach((n, i) => setTimeout(() => n.classList.add('in'), i * 70 / S.speed));
    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, c = this.list[i]; Snd.click();
      if (c.state === 'ready') { const rar = this.pickRar(c.egg); this.list[i] = { egg: null, state: 'empty' }; this.show(); Hatch.start({ rar, first: G.firstHatch, egg: c.egg }); }
      else if (c.state === 'incubating') { Notify.toast({ kind: 'ok', title: 'Skipped for Robux', sub: 'Your ' + c.egg.name + ' is ready', icon: c.egg.icon }); c.state = 'ready'; c.left = 0; this.show(); }
      else if (c.state === 'locked') { Notify.toast({ kind: 'info', title: 'Incubator unlocked!', sub: 'Slot 3 is ready for eggs', icon: 'misc/chest' }); this.list[i] = { egg: EGGS[0], left: 120, total: 120, state: 'incubating' }; this.show(); }
      else if (c.state === 'empty') { const eg = EGGS.find(x => G.eggs[x.id] > 0) || EGGS[0]; G.eggs[eg.id] = Math.max(0, G.eggs[eg.id] - 1); this.list[i] = { egg: eg, left: 150, total: 150, state: 'incubating' }; HUD.setEggs(eggCount()); this.show(); }
    });
  },
  pickRar(egg) { const idx = RAR.indexOf(egg.rar); return RAR[clamp(idx + (Math.random() < .35 ? 1 : 0), 0, 5)]; },
  card(c, i) {
    const rar = c.egg ? c.egg.rar : 'common', top = c.state === 'ready' ? T('READY!', { fs: 30, tf: 'green' }) : c.state === 'locked' ? T('Locked', { fs: 28 }) : c.state === 'empty' ? T('Empty', { fs: 28 }) : T(c.egg.name, { fs: 26 });
    const body = c.state === 'locked' ? IMG('misc/chest', 'width:90px;height:90px;filter:grayscale(1) brightness(.7) url(#outline-sm)') : c.state === 'empty' ? `<div class="emptyring">${T('+', { fs: 60, tf: 'muted' })}</div>` : IMG(c.egg.icon, 'width:96px;height:96px;margin:2px 0', `icon lg ${c.state === 'ready' ? 'egg-ready' : 'egg-wob'}`);
    const bar = c.state === 'incubating' ? `<div class="bar green-fill" style="height:22px;margin:2px 14px"><div class="fill" style="--p:${100 - c.left / c.total * 100}%"></div></div><div class="inc-t">${T(Timers.fmtMS(c.left), { fs: 22, tf: 'cream' })}</div>` : '<div style="height:26px"></div>';
    const btn = c.state === 'ready' ? skin('green', T('HATCH!', { fs: 36 }), { btn: 1, cls: 'incbtn pulse', attrs: `data-i="${i}"` }) : c.state === 'incubating' ? skin('gold', `${rbxIcon(24, '#3a2a00')}${T('Skip 49', { fs: 28 })}`, { btn: 1, cls: 'incbtn', attrs: `data-i="${i}"` }) : c.state === 'locked' ? skin('purple', `${rbxIcon(24)}${T('Unlock 199', { fs: 26 })}`, { btn: 1, cls: 'incbtn', attrs: `data-i="${i}"` }) : skin('blue', T('Add egg', { fs: 30 }), { btn: 1, cls: 'incbtn', attrs: `data-i="${i}"` });
    return `<div class="inc ${c.state}" style="left:${[420, 810, 1200][i]}px"><div class="skin r-${rar} inc-head"><div class="content">${top}</div></div><div class="inc-body"><div class="inc-glow"></div>${body}${bar}${btn}</div></div>`;
  },
  tick() { if (!this.node) return; let ch = false; this.list.forEach((c, i) => { if (c.state === 'incubating') { c.left = Math.max(0, c.left - .5); if (c.left <= 0) { c.state = 'ready'; ch = true; Notify.toast({ kind: 'egg', title: 'Your ' + c.egg.name + ' is ready!', sub: 'Head to your incubator to hatch it', icon: c.egg.icon }); } } }); if (ch) this.show(); else this.node.querySelectorAll('.inc-t .t').forEach((t, k) => { }); },
  hide(instant) { if (!this.node) return; const n = this.node; this.node = null; if (instant) n.remove(); else { n.classList.add('out'); setTimeout(() => n.remove(), 220 / S.speed); } },
};
