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
  const r = rngSeed(rar.length * 53 + 9); let s = '<svg viewBox="0 0 520 190" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:hidden">';
  s += `<g fill="${p.grass[1]}">`; for (let x = 0; x < 520; x += 10) { const h = 22 + r() * 40 + (Math.abs(x - 260) / 260) * 30; s += `<path d="M${x} 190 L${x + 3} ${190 - h} L${x + 9} 190Z"/>`; } s += '</g>';
  s += `<g fill="${p.grass[0]}">`; for (let x = 4; x < 520; x += 14) { const h = 16 + r() * 34 + (Math.abs(x - 260) / 260) * 40; s += `<path d="M${x} 190 L${x + 4} ${190 - h} L${x + 11} 190Z"/>`; } s += '</g>';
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
          ${L('fg', 70, 30, `<div class="fgwrap">${dioFg(p, rar)}</div>`)}
          ${L('motes', 62, 38, `<canvas class="motes" width="520" height="740"></canvas>`)}
          ${L('hdr', 40, 4, `<div class="skin r-${rar} hdr"><div class="content"></div></div>`)}
          ${L('txt', 60, 8, `<div class="nm">${T(sp.name, { fs: sp.name.length > 14 ? 32 : 36 })}<div class="stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">&#9733;</span>`).join('')}</div></div>
            <div class="pills"><span class="pill r-${rar}">${T(RNAME[rar].toUpperCase(), { fs: 22, st: 'margin-top:-1px' })}</span><span class="pill jb">${IMG(job.icon, 'width:24px;height:24px;margin-right:4px', 'icon')}${T(job.label, { fs: 22 })}</span><span class="pill jb">${T(job.fx, { fs: 19, tf: 'cream' })}</span></div>
            <div class="fnote"><div class="fn-h">${T('FIELD NOTE', { fs: 17, tf: 'gold' })}</div>${T(noteFor(sp), { fs: 21, cls: 'wrap l', st: 'width:420px;white-space:normal;line-height:1.12' })}
              <div class="fn-f">${T('Field Guide #' + sp.no, { fs: 16, tf: 'cream' })}${T(first ? 'First hatched today' : 'Already discovered', { fs: 16, tf: 'cream' })}${T((G.guideFound()) + ' / 30 discovered', { fs: 16, tf: 'cream' })}</div></div>`)}
          ${first ? L('sticker', 92, 60, `<div class="stk">${T('NEW SPECIES!', { fs: 27, tf: 'white', st: '' })}</div>`) : ''}
          <div class="lyr foilwrap" style="--z:30;--k:14"><div class="foil"><i class="fl"></i></div></div>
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
  busy: false, st: null,
  // pick a species that matches "brand new or not" so the Field Guide stays consistent
  pickSpecies(rar, first, avoid = []) {
    let pool = rolePool(rar).filter(x => !avoid.includes(x.id)); const f = pool.filter(x => x.found === !first); if (f.length) pool = f;
    return (FEATURED[rar] && pool.find(x => x.name === FEATURED[rar] && Math.random() < .5)) || pick(pool);
  },
  start({ rar = 'legendary', first = true, count = 1, rars } = {}) {
    if (this.busy && count < 2) { /* a reveal is already open: send this one to the side */ }
    Incubators.hide(true); Prompt.hide();
    const items = []; for (let i = 0; i < count; i++) { const r = rars ? rars[i % rars.length] : rar; items.push({ rar: r, first, sp: this.pickSpecies(r, first, items.map(x => x.sp.id)) }); }
    // rule: only a BRAND-NEW Legendary or Mythic gets the full-screen 3D card (max 5, stacked). Everything else slides in at the side.
    const big = items.filter(i => i.first && RAR.indexOf(i.rar) >= 4).slice(0, 5), small = items.filter(i => !big.includes(i));
    if (big.length && !this.busy) this.full(big); else small.push(...big.filter(x => this.busy));
    small.forEach((it, k) => setTimeout(() => SideCard.show(it, k), 120 + k * 260));
  },
  // ---------------------------------------------------------------- full-screen reveal (and the stack)
  full(items) {
    this.busy = true;
    const R0 = items[0].rar, ri0 = RAR.indexOf(R0), col0 = RCOL[R0];
    const dlg = html(`<div class="hatch-wrap" data-rar="${R0}" style="--rc:${col0}"><canvas id="hatch-fx" width="1920" height="1080"></canvas><div class="hatch-glow"></div><div class="hatch-rays"><i></i></div>
      <div class="hatch-title"></div><div class="stack"></div><div class="hatch-actions"></div></div>`);
    Overlay.show(dlg, { cls: 'hatch-ovl', closable: false }); dlg.style.cssText += ';position:absolute;inset:0';
    const stack = dlg.querySelector('.stack'), title = dlg.querySelector('.hatch-title'), acts = dlg.querySelector('.hatch-actions');
    const pose = i => i === 0 ? 'none' : `translate(${-650 + (i - 1) * 64}px, ${30 + (i - 1) * 12}px) scale(.46) rotate(${(i - 1) * 5 - 3}deg)`;   // centre card, then minis on the left
    const cards = items.map((it, i) => {
      const host = html(`<div class="hatch-card-host" style="z-index:${20 - i}">${HatchCard.build(it.sp, it.rar, it.first)}</div>`); stack.appendChild(host);
      const c = { ...it, host, c3: host.querySelector('.card3d'), card: host.querySelector('.card'), face: host.querySelector('.cface'), back: host.querySelector('.cback'), i,
        mot: host.querySelector('canvas.motes'), st: { rx: 0, ry: 0, tx: 0, ty: 0, mx: .5, my: .5, tmx: .5, tmy: .5 } };
      c.mctx = c.mot.getContext('2d'); c.motes = Array.from({ length: 14 + RAR.indexOf(it.rar) * 4 }, () => ({ x: rnd(30, 490), y: rnd(100, 470), s: rnd(2, 5), v: rnd(10, 30), p: rnd(0, 6.28) }));
      if (i > 0) { c.back.style.display = 'none'; c.face.style.display = 'block'; host.style.opacity = 0; host.style.transform = pose(i) + ' translateX(-260px)'; c.host.classList.add('behind'); }
      return c;
    });
    const setTitle = c => { const rar = c.rar, col = RCOL[rar]; title.innerHTML = `<div class="ht"><div class="ht-sub">${T(cards.length > 1 ? 'NEW DISCOVERIES' : 'NEW DISCOVERY', { fs: 22, tf: 'gold' })}</div><div class="ht-main"><i></i>${T(RNAME[rar].toUpperCase() + ' HATCH', { fs: 64, st: `--tf:linear-gradient(180deg,#fff,${RLIGHT[rar]} 40%,${col} 85%)` })}<i></i></div></div>`; };
    const setAct = () => { const left = cards.length, full = !!G.tankFull; acts.innerHTML = full ? skin('gray', T('Send to Holding', { fs: 38 }) + (left > 1 ? `<span class="cnt">${T(left + ' cards', { fs: 24 })}</span>` : ''), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="hold"' }) : skin('green', T('Add to Terrarium', { fs: 42 }) + (left > 1 ? `<span class="cnt">${T(left + ' cards', { fs: 24 })}</span>` : ''), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="add"' }); };
    setTitle(cards[0]); setAct();
    const sys = new Sys($('#hatch-fx'), 1920, 1080); sys.resize(1); this.sys = sys;
    sys.setAmbient({ rate: 6 + ri0 * 3, spawn: s => s.burst(rnd(560, 1360), rnd(700, 1000), { n: 1, col: [RLIGHT[R0], '#ffffff', col0], shape: ['star', 'px'], speed: [30, 90], ang: [-100, -80], size: [5, 11], life: [1.4, 2.6], g: -20, sway: 30, swayF: 1.5, fade: 'inout', blend: 'lighter' }) });
    const MAXT = 15, D = 950 / S.speed, ease = { cubic: t => 1 - Math.pow(1 - t, 3), back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
    const g = this.st = { cur: cards[0], phase: 'enter', t0: performance.now(), swapped: false, lastMove: 0, cards, flying: false };
    const onMove = e => { const c = g.cur; if (!c) return; const r = c.host.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, s = c.st;
      s.tx = clamp((e.clientX - cx) / (r.width * .75), -1, 1) * MAXT; s.ty = clamp((e.clientY - cy) / (r.height * .75), -1, 1) * MAXT;
      s.tmx = clamp((e.clientX - r.left) / r.width, 0, 1); s.tmy = clamp((e.clientY - r.top) / r.height, 0, 1); g.idleOff = true; g.lastMove = performance.now(); };
    window.addEventListener('pointermove', onMove);
    this.loop = Loop.add((dt, now) => {
      const c = g.cur; if (!c) return; const st = c.st;
      if (g.phase === 'enter') {
        const t = clamp((performance.now() - g.t0) / D, 0, 1), e = 1 - Math.pow(1 - t, 4), spin = (1 - e) * -180, sc = .78 + .22 * e, y = (1 - e) * 160;
        if (!g.swapped && Math.abs(spin) < 90) { g.swapped = true; c.back.style.display = 'none'; c.face.style.display = 'block'; Snd.flash(); Snd.fanfare(ri0); this.burst(R0, col0, ri0); }
        c.host.style.transform = `translateY(${y}px) scale(${sc}) rotateY(${spin}deg)`; c.host.style.opacity = Math.min(1, t * 4);
        if (t >= 1) { g.phase = 'ready'; c.host.style.transform = pose(0); acts.classList.add('in'); title.classList.add('in'); c.host.querySelector('.stk')?.classList.add('slap'); Snd.stamp(); g.lastMove = performance.now();
          cards.slice(1).forEach((o, k) => setTimeout(() => { o.host.style.transform = pose(o.i); o.host.style.opacity = 1; Snd.pop(); }, 100 + k * 90)); }
      } else if (performance.now() - g.lastMove > 2600) { const a = now * .9; st.tx = Math.sin(a) * 7; st.ty = Math.cos(a * 1.3) * 5; st.tmx = .5 + Math.sin(a) * .25; st.tmy = .5 + Math.cos(a * 1.3) * .25; }
      const k = 1 - Math.pow(.0009, dt);
      st.ry = lerp(st.ry, st.tx, k); st.rx = lerp(st.rx, -st.ty, k); st.mx = lerp(st.mx, st.tmx, k); st.my = lerp(st.my, st.tmy, k);
      const nx = st.ry / MAXT, ny = st.rx / MAXT, mag = Math.min(1, Math.hypot(nx, ny)), s = c.c3.style;
      s.setProperty('--rx', st.rx.toFixed(2) + 'deg'); s.setProperty('--ry', st.ry.toFixed(2) + 'deg'); s.setProperty('--px', nx.toFixed(3)); s.setProperty('--py', ny.toFixed(3));
      s.setProperty('--mx', (st.mx - .5).toFixed(3)); s.setProperty('--my', (st.my - .5).toFixed(3)); s.setProperty('--nx', nx.toFixed(3)); s.setProperty('--ny', ny.toFixed(3));
      s.setProperty('--fo', (smoothstep(.12, .55, mag) * FOIL[c.rar] * .42).toFixed(3)); s.setProperty('--go', (.08 + mag * .3).toFixed(3));
      const m = c.mctx; m.clearRect(0, 0, 520, 740); m.globalCompositeOperation = 'lighter';
      for (const o of c.motes) { o.y -= o.v * dt; o.x += Math.sin(now * 1.2 + o.p) * 10 * dt; if (o.y < 100) { o.y = 466; o.x = rnd(40, 480); } const a = .5 + .5 * Math.sin(now * 3 + o.p); m.globalAlpha = a * .85; m.fillStyle = RLIGHT[c.rar]; m.fillRect(o.x, o.y, o.s, o.s); m.globalAlpha = a * .2; m.fillRect(o.x - o.s, o.y - o.s, o.s * 3, o.s * 3); }
    });
    // clicking the FRONT card (or the button / Esc) sends it to the terrarium; the next card slides forward
    const send = act => this.finishFront(act, dlg, pose, setTitle, setAct, acts, title);
    stack.addEventListener('click', e => { const h = e.target.closest('.hatch-card-host'); if (h && g.cur && h === g.cur.host && g.phase === 'ready') send(G.tankFull ? 'hold' : 'add'); });
    acts.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && g.phase === 'ready') send(b.dataset.act); });
    this.escHandler = e => { if (e.key === 'Escape' && g.phase === 'ready') send('add'); }; window.addEventListener('keydown', this.escHandler);
    this.cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('keydown', this.escHandler); Loop.del(this.loop); sys.setAmbient(null); sys.clear(); };
  },
  burst(rar, col, ri) {
    const cols = [col, RLIGHT[rar], '#ffffff', '#fff3a0'];
    FX.confetti(960, 520, cols, 20 + ri * 8, 200, .8); FX.ring(960, 520, RLIGHT[rar], 260); FX.sparkle(960, 520, 8 + ri * 2, cols);
    if (ri >= 4 && G.settings.shake) Notify.shakeScreen(ri >= 5 ? 5 : 3, 320);
  },
  finishFront(act, dlg, pose, setTitle, setAct, acts, title) {
    const g = this.st, c = g.cur; if (!c) return; if (g.flying) { g.pending = act; return; } g.flying = true; Snd.click();   // a click mid-slide is queued, never dropped
    const [cx, cy] = centerOf(c.host), [tx, ty] = centerOf($('#tab-base')); Snd.whoosh(); FX.sparkle(cx, cy - 300, 8, [RCOL[c.rar], '#ffffff']);
    c.host.style.transition = 'none';
    anim(c.host, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-1150px) rotate(-4deg)', opacity: 1 }], { dur: 520, ease: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' }).finished.then(() => {
      c.sp.found = true; (G.creatures.length >= Hub.cap || act === 'hold' ? G.holding : G.creatures).push(c.sp.id); HUD.setBio(G.bio + 4); FX.sparkle(tx, ty, 8); Snd.pop();
      Notify.toast({ kind: act === 'add' ? 'ok' : 'tank', title: act === 'add' ? c.sp.name + ' added!' : c.sp.name + ' sent to Holding', sub: act === 'add' ? 'Now living in your Terrarium' : 'Your Terrarium is full', icon: c.sp.icon });
      if (c.first) setTimeout(() => Notify.toast({ kind: 'species', title: 'New species: ' + c.sp.name, sub: 'Added to your Field Guide' }), 300 / S.speed);
      c.host.remove(); g.cards.shift();
      if (!g.cards.length) { acts.classList.remove('in'); title.classList.remove('in'); this.cleanup(); Overlay.hide(); this.busy = false; setTimeout(() => { if (Panels.cur == null && G.area === 'plot') { } }, 0); return; }
      // bring the next card forward with a springy move
      const n = g.cards[0]; g.cards.forEach((o, i) => { o.i = i; o.host.style.transition = 'transform ' + (620 / S.speed) + 'ms cubic-bezier(.22,1,.36,1), opacity .25s'; o.host.style.transform = pose(i); o.host.style.opacity = 1; o.host.style.zIndex = i === 0 ? 20 : 19 - i; });
      g.cur = n; setTitle(n); setAct(); Snd.pop(); n.host.classList.remove('behind'); setTimeout(() => { g.flying = false; FX.ring(960, 540, RLIGHT[n.rar], 180); if (g.pending) { const a = g.pending; g.pending = null; this.finishFront(a, dlg, pose, setTitle, setAct, acts, title); } }, 520 / S.speed);
      const stk = n.host.querySelector('.stk'); if (stk) { stk.classList.remove('slap'); void stk.offsetWidth; stk.classList.add('slap'); }
    });
  },
};

// ---------------------------------------------------------------------------------------------
// SIDE CARD: the lighter reveal for everything that is not a brand-new Legendary / Mythic. Slides in at the side of the screen.
// ---------------------------------------------------------------------------------------------
const SideCard = {
  n: 0,
  show(it, k = 0) {
    const { sp, rar, first } = it, col = RCOL[rar], idx = this.n++;
    const wrap = html(`<div class="side-card" style="--rc:${col};top:${250 + k * 34}px;left:${390 + k * 60}px;z-index:${30 + k}"><div class="sc-host">${HatchCard.build(sp, rar, first).replace('class="card3d', 'class="card3d simple')}</div>
      <div class="sc-label">${T(RNAME[rar] + ' hatch!', { fs: 34, st: `--tf:linear-gradient(180deg,#fff,${RLIGHT[rar]} 50%,${col})` })}</div>${skin('green', T('Add', { fs: 28 }), { btn: 1, cls: 'sc-add' })}</div>`);
    $('#overlays').appendChild(wrap);
    const host = wrap.querySelector('.sc-host'), c3 = wrap.querySelector('.card3d');
    wrap.querySelector('.cback').style.display = 'none'; wrap.querySelector('.cface').style.display = 'block';
    void wrap.offsetWidth; wrap.classList.add('in'); Snd.whoosh(); setTimeout(() => Snd.pop(), 220 / S.speed);
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(), nx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), ny = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
      c3.style.setProperty('--ry', (nx * 9).toFixed(1) + 'deg'); c3.style.setProperty('--rx', (-ny * 9).toFixed(1) + 'deg'); c3.style.setProperty('--px', nx.toFixed(2)); c3.style.setProperty('--py', ny.toFixed(2)); });
    host.addEventListener('pointerleave', () => { ['--ry', '--rx', '--px', '--py'].forEach(p => c3.style.setProperty(p, p.length === 4 && p[2] !== 'x' ? '0' : p === '--ry' || p === '--rx' ? '0deg' : '0')); });
    let done = false;
    const add = () => { if (done) return; done = true; clearTimeout(tm); const [cx, cy] = centerOf(host), [tx, ty] = centerOf($('#tab-base')); Snd.click(); Snd.whoosh();
      anim(wrap, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-140px) scale(.92)', opacity: 0 }], { dur: 460, ease: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.then(() => { wrap.remove();
        sp.found = true; (G.creatures.length >= Hub.cap || G.tankFull ? G.holding : G.creatures).push(sp.id); HUD.setBio(G.bio + 2); FX.sparkle(tx, ty, 6);
        Notify.toast({ kind: 'ok', title: sp.name + ' added!', sub: first ? 'New species added to your Field Guide' : 'Now living in your Terrarium', icon: sp.icon, key: 'sc' + idx }); }); };
    wrap.addEventListener('click', add); const tm = setTimeout(add, 9000 / S.speed);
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
      if (c.state === 'ready') { const rar = this.pickRar(c.egg); this.list[i] = { egg: null, state: 'empty' }; this.show(); Hatch.start({ rar, first: Math.random() < .6 }); }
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
