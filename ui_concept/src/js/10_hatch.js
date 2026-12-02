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

// ---- procedural diorama layers (SVG strings, 464 x 374 window). `seed` makes every species' card its own place. ----
const shadeHex = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };
function dioSky(p, rar, seed = 0) {
  const id = 'ds' + (svgUid++), r = rngSeed(rar.length * 17 + seed * 7);
  const dark = rar === 'mythic' || rar === 'epic', sx = 90 + r() * 290, sy = rar === 'legendary' ? 210 : 70 + r() * 60;
  let s = `<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="${p.sun}" stop-opacity=".9"/><stop offset=".35" stop-color="${p.sun}" stop-opacity=".35"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient></defs><rect width="464" height="374" fill="url(#${id})"/>`;
  if (dark) for (let i = 0; i < 46; i++) { const x = r() * 464, y = r() * 220, z = r() < .2 ? 2.2 : 1.2; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z}" fill="#fff" opacity="${(.35 + r() * .6).toFixed(2)}"/>`; }
  s += `<circle cx="${sx}" cy="${sy}" r="150" fill="url(#${id}s)"/><circle cx="${sx}" cy="${sy}" r="${rar === 'legendary' ? 56 : 34}" fill="${p.sun}"/>`;
  // soft rounded clouds
  for (let i = 0; i < 4; i++) { const x = r() * 420, y = 30 + r() * 110, w = 60 + r() * 70, o = dark ? .1 : .75;
    s += `<g fill="#fff" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${w * .55}" ry="${w * .16}"/><ellipse cx="${x - w * .18}" cy="${y - w * .1}" rx="${w * .22}" ry="${w * .16}"/><ellipse cx="${x + w * .12}" cy="${y - w * .14}" rx="${w * .26}" ry="${w * .2}"/></g>`; }
  return s + '</svg>';
}
function dioFar(p, rar, seed = 0) {
  const r = rngSeed(rar.length * 29 + 3 + seed * 13), id = 'df' + (svgUid++);
  let s = `<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%"><defs>`;
  const layers = [[shadeHex(p.hill[0], 1.08), 200, 40], [p.hill[0], 232, 34], [p.hill[1], 268, 26]];
  layers.forEach(([c, y], k) => { s += `<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${shadeHex(c, .82)}"/></linearGradient>`; });
  s += `</defs>`;
  layers.forEach(([c, y, amp], k) => {
    const ph = r() * 6, f = .012 + r() * .01; let d = `M0 374 L0 ${y}`;
    for (let x = 0; x <= 464; x += 16) d += ` L${x} ${(y + Math.sin(x * f + ph) * amp * .6 + Math.sin(x * f * 2.3 + ph * 2) * amp * .25).toFixed(1)}`;
    s += `<path d="${d} L464 374Z" fill="url(#${id}${k})" opacity="${k === 0 ? .55 : 1}"/>`;
  });
  return s + '</svg>';
}
// a rounded canopy tree: trunk + three overlapping crowns with a lit side and a shaded side
function canopy(x, base, h, w, p, r) {
  const tw = Math.max(7, w * .13), cy = base - h * .62;
  let s = `<path d="M${x - tw / 2} ${base} Q${x - tw * .3} ${cy + h * .2} ${x - tw * .15} ${cy} L${x + tw * .15} ${cy} Q${x + tw * .3} ${cy + h * .2} ${x + tw / 2} ${base}Z" fill="${p.trunk}"/>`;
  const blobs = [[0, 0, .5], [-.32, .14, .36], [.32, .12, .38], [-.12, -.2, .34], [.16, -.18, .32]];
  s += blobs.map(([dx, dy, k]) => `<circle cx="${(x + dx * w).toFixed(1)}" cy="${(cy + dy * w).toFixed(1)}" r="${(k * w).toFixed(1)}" fill="${p.tree[1]}"/>`).join('');
  s += blobs.map(([dx, dy, k]) => `<circle cx="${(x + dx * w - k * w * .22).toFixed(1)}" cy="${(cy + dy * w - k * w * .22).toFixed(1)}" r="${(k * w * .72).toFixed(1)}" fill="${p.tree[0]}"/>`).join('');
  s += `<circle cx="${(x - w * .16).toFixed(1)}" cy="${(cy - w * .22).toFixed(1)}" r="${(w * .1).toFixed(1)}" fill="#fff" opacity=".16"/>`;
  return s;
}
function dioMid(p, rar, seed = 0) {
  const r = rngSeed(rar.length * 41 + 5 + seed * 31), id = 'mf' + (svgUid++);
  let s = '<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%">';
  const n = 5 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const x = (i + .5) * 464 / n + (r() - .5) * 40, h = 118 + r() * 70, w = 64 + r() * 36; s += canopy(x, 312 + r() * 16, h, w, p, r); }
  // bushes along the ground line
  for (let i = 0; i < 9; i++) { const x = r() * 464, y = 318 + r() * 10, w = 26 + r() * 30; s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .55}" fill="${shadeHex(p.grass[1], .85)}"/><ellipse cx="${x - w * .2}" cy="${y - w * .14}" rx="${w * .6}" ry="${w * .35}" fill="${p.grass[0]}"/>`; }
  s += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[1]}" stop-opacity="0"/><stop offset="1" stop-color="${p.sky[1]}" stop-opacity=".45"/></linearGradient></defs><rect x="0" y="210" width="464" height="164" fill="url(#${id})"/>`;
  return s + '</svg>';
}
// foreground: dense, curved, tapered grass blades in three tones, fern fronds, a few flowers and pebbles
function blade(x, base, h, lean, w) { const tx = x + lean, cx = x + lean * .35; return `M${(x - w).toFixed(1)} ${base} Q${(cx - w * .4).toFixed(1)} ${(base - h * .55).toFixed(1)} ${tx.toFixed(1)} ${(base - h).toFixed(1)} Q${(cx + w * .5).toFixed(1)} ${(base - h * .5).toFixed(1)} ${(x + w).toFixed(1)} ${base}Z`; }
function frond(x, base, h, lean, col) {
  let s = `<path d="M${x} ${base} Q${x + lean * .5} ${base - h * .6} ${x + lean} ${base - h}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
  for (let i = 1; i < 9; i++) { const t = i / 9, px = x + lean * t * t * .9 + lean * .1 * t, py = base - h * t, L = (1 - t) * h * .28 + 5;
    s += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} q${(-L * .6).toFixed(1)} ${(-L * .2).toFixed(1)} ${(-L).toFixed(1)} ${(L * .25).toFixed(1)} q${(L * .5).toFixed(1)} ${(-L * .05).toFixed(1)} ${L.toFixed(1)} ${(-L * .25).toFixed(1)}Z M${px.toFixed(1)} ${py.toFixed(1)} q${(L * .6).toFixed(1)} ${(-L * .2).toFixed(1)} ${L.toFixed(1)} ${(L * .25).toFixed(1)} q${(-L * .5).toFixed(1)} ${(-L * .05).toFixed(1)} ${(-L).toFixed(1)} ${(-L * .25).toFixed(1)}Z" fill="${col}"/>`; }
  return s;
}
function dioFg(p, rar, seed = 0) {
  const r = rngSeed(rar.length * 53 + 9 + seed * 17), id = 'fg' + (svgUid++), B = 190;
  const dark = shadeHex(p.grass[1], .7), mid = p.grass[1], lite = p.grass[0], tip = shadeHex(p.grass[0], 1.25);
  let s = `<svg viewBox="0 0 520 190" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:hidden"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tip}"/><stop offset=".55" stop-color="${lite}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>`;
  s += `<path d="M0 ${B} L0 150 Q130 132 260 146 T520 140 L520 ${B}Z" fill="${dark}"/>`;
  const edge = x => (Math.abs(x - 260) / 260);
  let back = '', midg = '', front = '';
  for (let x = -6; x < 526; x += 4 + r() * 4) back += `<path d="${blade(x, B, 34 + r() * 46 + edge(x) * 40, (r() - .5) * 26, 2.6 + r() * 1.6)}"/>`;
  for (let x = -6; x < 526; x += 5 + r() * 5) midg += `<path d="${blade(x, B, 26 + r() * 40 + edge(x) * 50, (r() - .5) * 34, 3 + r() * 1.8)}"/>`;
  for (let x = -6; x < 526; x += 8 + r() * 9) front += `<path d="${blade(x, B, 18 + r() * 34 + edge(x) * 58, (r() - .5) * 40, 3.4 + r() * 2)}"/>`;
  s += `<g fill="${dark}">${back}</g><g fill="${mid}">${midg}</g>`;
  // ferns at the sides, a couple of pebbles, small flowers in the rarity accent
  s += frond(18 + r() * 30, B, 120 + r() * 30, 40 + r() * 20, shadeHex(lite, .92)) + frond(500 - r() * 30, B, 110 + r() * 30, -40 - r() * 20, shadeHex(lite, .92));
  for (let i = 0; i < 3; i++) { const x = 80 + r() * 360, w = 10 + r() * 10; s += `<ellipse cx="${x}" cy="${B - 4}" rx="${w}" ry="${w * .55}" fill="#8a8f96"/><ellipse cx="${x - w * .3}" cy="${B - 4 - w * .2}" rx="${w * .45}" ry="${w * .2}" fill="#c4c9cf"/>`; }
  s += `<g fill="url(#${id})">${front}</g>`;
  const fl = [p.accent, '#ffffff', shadeHex(p.accent, 1.15)];
  for (let i = 0; i < 6; i++) { const x = 30 + r() * 460, y = B - 26 - r() * 40, c = fl[i % 3];
    s += `<path d="M${x} ${B} Q${x + 2} ${(y + B) / 2} ${x} ${y}" stroke="${mid}" stroke-width="2" fill="none"/>` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="${(x + Math.cos(a * Math.PI / 180) * 4.5).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * 4.5).toFixed(1)}" rx="3.4" ry="3.4" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2.4" fill="#ffd54a"/>`; }
  return s + '</svg>';
}
// distant landmark, one per mood: snowy peaks, misty ridges, a waterfall, crystal spires under an aurora, desert mesas, a volcano
function dioLand(p, rar, seed = 0) {
  const r = rngSeed(rar.length * 71 + 11 + seed * 23), id = 'dl' + (svgUid++), m = p.mood, haze = p.sky[1];
  let s = `<svg viewBox="0 0 464 374" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%"><defs>
    <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeHex(p.hill[1], .78)}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${haze}" stop-opacity="0"/><stop offset="1" stop-color="${haze}" stop-opacity=".85"/></linearGradient></defs>`;
  const peaks = (n, base, hmin, hmax, cap) => { let d = `M-20 ${base}`, caps = ''; const w = 504 / n;
    for (let i = 0; i < n; i++) { const x = -20 + w * (i + .5) + (r() - .5) * w * .4, h = hmin + r() * (hmax - hmin), sh = w * (.45 + r() * .2);
      d += ` L${(x - sh).toFixed(0)} ${base} L${x.toFixed(0)} ${(base - h).toFixed(0)} L${(x + sh).toFixed(0)} ${base}`;
      if (cap) caps += `<path d="M${(x - sh * .3).toFixed(0)} ${(base - h * .7).toFixed(0)} L${x.toFixed(0)} ${(base - h).toFixed(0)} L${(x + sh * .3).toFixed(0)} ${(base - h * .7).toFixed(0)} L${(x + sh * .12).toFixed(0)} ${(base - h * .76).toFixed(0)} L${(x - sh * .05).toFixed(0)} ${(base - h * .68).toFixed(0)} Z" fill="#fff" opacity=".9"/>`; }
    return `<path d="${d} L484 ${base} L484 374 L-20 374Z" fill="url(#${id}m)"/>` + caps; };
  if (m === 'day' || m === 'river') s += peaks(5, 250, 90, 150, true);
  if (m === 'dawn') { s += peaks(7, 240, 50, 90, false); for (let i = 0; i < 3; i++) s += `<ellipse cx="${(r() * 464).toFixed(0)}" cy="${220 + i * 12}" rx="${140 + r() * 80}" ry="9" fill="#fff" opacity=".35"/>`; }
  if (m === 'river') { const x = 180 + r() * 100; s += `<path d="M${x - 14} 150 Q${x - 8} 200 ${x - 18} 260 L${x + 18} 260 Q${x + 10} 200 ${x + 14} 150Z" fill="#dff6ff" opacity=".9"/>` +
    [0, 1, 2].map(k => `<path d="M${x - 8 + k * 7} 156 L${x - 10 + k * 8} 256" stroke="#9fdcf5" stroke-width="2" opacity=".8"/>`).join('') + `<ellipse cx="${x}" cy="262" rx="44" ry="8" fill="#fff" opacity=".7"/>`; }
  if (m === 'dusk') { s += `<path d="M330 54 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40Z" fill="#fff4fb" opacity=".95"/>`;
    for (let k = 0; k < 3; k++) s += `<path d="M-10 ${70 + k * 22} C120 ${30 + k * 30} 240 ${120 + k * 10} 480 ${50 + k * 26}" stroke="${['#7dffcf', '#a8f0ff', '#e4a8ff'][k]}" stroke-width="${16 - k * 4}" fill="none" opacity=".28" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) { const x = 20 + r() * 424, h = 50 + r() * 90, w = 10 + r() * 12; s += `<path d="M${x - w} 262 L${x - w * .5} ${262 - h * .8} L${x} ${262 - h} L${x + w * .5} ${262 - h * .8} L${x + w} 262Z" fill="${shadeHex(p.hill[0], 1.2)}" opacity=".85"/><path d="M${x} ${262 - h} L${x + w * .5} ${262 - h * .8} L${x + w} 262 L${x} 262Z" fill="${shadeHex(p.hill[1], .8)}" opacity=".85"/>`; } }
  if (m === 'sunset') { for (let i = 0; i < 4; i++) { const x = r() * 440, w = 50 + r() * 70, h = 40 + r() * 60, t = 260 - h; s += `<path d="M${x} 262 L${x + 8} ${t + 6} L${x + 12} ${t} L${x + w - 12} ${t} L${x + w - 8} ${t + 6} L${x + w} 262Z" fill="url(#${id}m)"/><rect x="${x + 12}" y="${t}" width="${w - 24}" height="4" fill="#fff" opacity=".18"/>`; }
    for (let i = 0; i < 4; i++) { const x = 60 + r() * 340, y = 60 + r() * 60; s += `<path d="M${x} ${y} q6 -6 12 0 q6 -6 12 0" stroke="${shadeHex(p.trunk, 1.4)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; } }
  if (m === 'ember') { const x = 150 + r() * 160; s += `<path d="M${x - 150} 266 L${x - 30} 140 L${x + 30} 140 L${x + 150} 266Z" fill="url(#${id}m)"/><path d="M${x - 30} 140 Q${x} 128 ${x + 30} 140 L${x + 18} 150 Q${x} 140 ${x - 18} 150Z" fill="#ffb347"/>` +
    `<path d="M${x - 6} 146 Q${x - 26} 196 ${x - 52} 240" stroke="#ff7a2a" stroke-width="5" fill="none" opacity=".8" stroke-linecap="round"/><ellipse cx="${x}" cy="132" rx="60" ry="22" fill="#ff8a3a" opacity=".25"/>` +
    [0, 1, 2, 3].map(k => `<circle cx="${x - 10 + k * 14 + r() * 10}" cy="${110 - k * 22}" r="${16 + k * 6}" fill="#3a1424" opacity="${.55 - k * .1}"/>`).join(''); }
  return s + `<rect x="0" y="200" width="464" height="80" fill="url(#${id}h)"/></svg>`;
}

// ---- CARD BACKGROUNDS: every card background is a stack of swappable layers. ----
// To swap a layer, set it to an asset key (an image, e.g. 'cards/forest_sky') or to a function (p, rar, seed) => svg string,
// or to null to hide it. Lookup order: CARD_BG.species['Chameleon'].sky -> CARD_BG.rarity.legendary.sky -> the built-in default.
const CARD_BG = {
  order: ['sky', 'land', 'far', 'mid', 'fg'],          // back to front (rays sit between sky and land for non-common cards)
  defaults: { sky: dioSky, land: dioLand, far: dioFar, mid: dioMid, fg: dioFg },
  rarity: {},                                          // e.g. CARD_BG.rarity.mythic = { sky: 'cards/ember_sky' }
  species: {},                                         // e.g. CARD_BG.species['Chameleon'] = { far: null, mid: 'cards/jungle_mid' }
};
function cardLayer(layer, sp, rar) {
  const pick = o => o && Object.prototype.hasOwnProperty.call(o, layer) ? o[layer] : undefined;
  let v = pick(CARD_BG.species[sp.name]); if (v === undefined) v = pick(CARD_BG.rarity[rar]); if (v === undefined) v = CARD_BG.defaults[layer];
  if (!v) return '';
  if (typeof v === 'string') return `<img src="${A(v)}" style="display:block;width:100%;height:100%;object-fit:cover" draggable="false">`;
  return v(SCENE[rar], rar, sp.id || 0);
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
          ${winClip('w-sky', 6, 5, cardLayer('sky', sp, rar))}
          ${rar !== 'common' ? winClip('w-rays', 10, 8, rays) : ''}
          ${winClip('w-land', 11, 9, cardLayer('land', sp, rar))}
          ${winClip('w-far', 14, 12, cardLayer('far', sp, rar))}
          ${winClip('w-mid', 22, 20, cardLayer('mid', sp, rar))}
          ${L('plate', 12, 3, `<div class="iplate"></div>`)}
          ${L('wborder', 34, 6, `<div class="wb"></div>`)}
          ${L('cshad', 36, 14, `<div class="cshad2"></div>`)}
          ${L('creature', 56, 30, `<div class="cr-bob">${IMG(sp.icon, '', 'icon lg cr-img')}</div>`)}
          ${L('fg', 70, 30, `<div class="fgwrap">${cardLayer('fg', sp, rar)}</div>`)}
          ${L('motes', 62, 38, `<canvas class="motes" width="520" height="740"></canvas>`)}
          ${L('hdr', 40, 0, `<div class="skin r-${rar} hdr"><div class="content"></div></div>`)}
          ${L('txt', 60, 3, `<div class="nm">${T(sp.name, { fs: sp.name.length > 14 ? 32 : 36 })}<div class="stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">&#9733;</span>`).join('')}</div></div>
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
const CardView = {
  show(sp) {
    if (this.el) this.close(true);
    const rar = sp.rar, el = html(`<div class="cv-wrap" style="--rc:${RCOL[rar]}"><div class="cv-dim" data-cvx="1"></div><div class="cv-rays"><i></i></div>
      <div class="cv-host">${HatchCard.build(sp, rar, false)}</div>
      <div class="cv-bar">${skin('red', T('Close', { fs: 30 }), { btn: 1, cls: 'cv-x', attrs: 'data-cvx="1"' })}</div></div>`);
    $('#overlays').appendChild(el); this.el = el;
    const host = el.querySelector('.cv-host'), c3 = host.querySelector('.card3d');
    host.querySelector('.cback').style.display = 'none'; host.querySelector('.cface').style.display = 'block';
    const st = { rx: 0, ry: 0, tx: 0, ty: 0, mx: .5, my: .5, tmx: .5, tmy: .5 }, MAXT = 15;
    const mv = e => { const r = host.getBoundingClientRect(); st.tx = clamp((e.clientX - r.left - r.width / 2) / (r.width * .75), -1, 1) * MAXT; st.ty = clamp((e.clientY - r.top - r.height / 2) / (r.height * .75), -1, 1) * MAXT; st.tmx = clamp((e.clientX - r.left) / r.width, 0, 1); st.tmy = clamp((e.clientY - r.top) / r.height, 0, 1); st.t = performance.now(); };
    window.addEventListener('pointermove', mv);
    this.loop = Loop.add((dt, now) => {
      if (!st.t || performance.now() - st.t > 2200) { const a = now * .8; st.tx = Math.sin(a) * 5; st.ty = Math.cos(a * 1.3) * 4; st.tmx = .5 + Math.sin(a) * .25; st.tmy = .5 + Math.cos(a * 1.3) * .25; }
      const k = 1 - Math.pow(.0009, dt); st.ry = lerp(st.ry, st.tx, k); st.rx = lerp(st.rx, -st.ty, k); st.mx = lerp(st.mx, st.tmx, k); st.my = lerp(st.my, st.tmy, k);
      const nx = st.ry / MAXT, ny = st.rx / MAXT, mag = Math.min(1, Math.hypot(nx, ny)), y = c3.style;
      y.setProperty('--rx', st.rx.toFixed(2) + 'deg'); y.setProperty('--ry', st.ry.toFixed(2) + 'deg'); y.setProperty('--px', nx.toFixed(3)); y.setProperty('--py', ny.toFixed(3));
      y.setProperty('--mx', (st.mx - .5).toFixed(3)); y.setProperty('--my', (st.my - .5).toFixed(3)); y.setProperty('--nx', nx.toFixed(3)); y.setProperty('--ny', ny.toFixed(3));
      y.setProperty('--fo', (smoothstep(.12, .55, mag) * FOIL[rar] * .42).toFixed(3)); y.setProperty('--go', (.08 + mag * .3).toFixed(3));
    });
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); } };
    window.addEventListener('keydown', esc, true);
    el.addEventListener('click', e => { if (e.target.closest('[data-cvx]')) this.close(); });
    this.off = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('keydown', esc, true); Loop.del(this.loop); };
    void el.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));   // two frames: the start pose is painted first, so it always animates in
  },
  close(now) {
    const el = this.el; if (!el) return; this.el = null; this.off && this.off();
    el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.parentNode && el.parentNode.removeChild(el), now ? 0 : 360 / S.speed);
  },
};
G.guideFound = () => SPECIES.filter(s => s.found).length;

const Hatch = {
  busy: false, st: null,
  // pick a species that matches "brand new or not" so the Field Guide stays consistent
  pickSpecies(rar, first, avoid = []) {
    let pool = rolePool(rar).filter(x => !avoid.includes(x.id)); if (!pool.length) pool = rolePool(rar); const f = pool.filter(x => x.found === !first); if (f.length) pool = f;
    return (FEATURED[rar] && pool.find(x => x.name === FEATURED[rar] && Math.random() < .5)) || pick(pool);
  },
  start({ rar = 'legendary', first = true, count = 1, rars } = {}) {
    if (this.busy && count < 2) { /* a reveal is already open: send this one to the side */ }
    Incubators.hide(true); Prompt.hide();
    const items = []; for (let i = 0; i < count; i++) { const r = rars ? rars[i % rars.length] : rar; items.push({ rar: r, first, sp: this.pickSpecies(r, first, items.map(x => x.sp.id)) }); }
    // rule: only a BRAND-NEW Legendary or Mythic gets the full-screen 3D card (max 5, stacked). Everything else slides in at the side.
    const big = items.filter(i => RAR.indexOf(i.rar) >= 4).slice(0, 5), small = items.filter(i => !big.includes(i));
    if (big.length && this.busy) small.push(...big.splice(0));
    if (big.length) this.full(big);
    small.forEach((it, k) => setTimeout(() => this.textPop(it), 120 + k * 380));
  },
  // below Legendary: no card, just a clean line of text in the rarity colour (and the creature goes to the tank)
  textPop({ sp, rar, first }) {
    sp.found = true; (G.creatures.length >= Hub.cap ? G.holding : G.creatures).push(sp.id); HUD.setBio(G.bio + 2);
    const r = Notify.toast({ kind: 'hatch', title: `You got a ${sp.name}!`, sub: `${RNAME[rar]}${first ? '  \u00b7  New species!' : ''}`, icon: sp.icon, key: 'hatch-' + sp.id + Math.random(), color: rar });
    if (r && r.el) { const t = r.el.querySelector('.ttxt .t'); if (t) t.style.setProperty('--tf', `linear-gradient(180deg,#fff,${RLIGHT[rar]} 60%,${RCOL[rar]})`); }
    Snd.pop(); if (RAR.indexOf(rar) >= 2) Snd.shimmer(1);
  },
  // ---------------------------------------------------------------- full-screen reveal (and the stack)
  full(items) {
    this.busy = true;
    const R0 = items[0].rar, ri0 = RAR.indexOf(R0), col0 = RCOL[R0];
    const dlg = html(`<div class="hatch-wrap" data-rar="${R0}" style="--rc:${col0}"><canvas id="hatch-fx" width="1920" height="1080"></canvas><div class="hatch-glow"></div><div class="hatch-rays"><i></i></div>
      <div class="hatch-title"></div><div class="stack"></div><div class="hatch-actions"></div></div>`);
    Overlay.show(dlg, { cls: 'hatch-ovl', closable: false }); dlg.style.cssText += ';position:absolute;inset:0';
    const stack = dlg.querySelector('.stack'), title = dlg.querySelector('.hatch-title'), acts = dlg.querySelector('.hatch-actions');
    // toasts move INTO the reveal, below the card stack, so "New species / X added" never covers a card
    const tz = $('#toasts'); this.toastHome = [tz.parentNode, tz.nextSibling]; dlg.insertBefore(tz, stack); dlg.classList.add('has-toasts');
    const pose = i => i === 0 ? 'none' : `translate(${54 + (i - 1) * 46}px, ${-4 + (i - 1) * 10}px) scale(${.94 - (i - 1) * .04}) rotate(${3 + (i - 1) * 2.5}deg)`;   // queued cards peek out to the right, just behind the front card
    const cards = items.map((it, i) => {
      const host = html(`<div class="hatch-card-host" style="z-index:${20 - i}">${HatchCard.build(it.sp, it.rar, it.first)}</div>`); stack.appendChild(host);
      const c = { ...it, host, c3: host.querySelector('.card3d'), card: host.querySelector('.card'), face: host.querySelector('.cface'), back: host.querySelector('.cback'), i,
        mot: host.querySelector('canvas.motes'), st: { rx: 0, ry: 0, tx: 0, ty: 0, mx: .5, my: .5, tmx: .5, tmy: .5 } };
      c.mctx = c.mot.getContext('2d'); c.motes = Array.from({ length: 14 + RAR.indexOf(it.rar) * 4 }, () => ({ x: rnd(30, 490), y: rnd(100, 470), s: rnd(2, 5), v: rnd(10, 30), p: rnd(0, 6.28) }));
      if (i > 0) { c.back.style.display = 'none'; c.face.style.display = 'block'; host.style.opacity = 0; host.style.transform = pose(i) + ' translateX(-120px)'; c.host.classList.add('behind'); }
      return c;
    });
    const setTitle = c => { const rar = c.rar, col = RCOL[rar]; title.innerHTML = `<div class="ht"><div class="ht-sub">${T(cards.length > 1 ? 'NEW DISCOVERIES' : 'NEW DISCOVERY', { fs: 22, tf: 'gold' })}</div><div class="ht-main"><i></i>${T(RNAME[rar].toUpperCase() + ' HATCH', { fs: 64, st: `--tf:linear-gradient(180deg,#fff,${RLIGHT[rar]} 40%,${col} 85%)` })}<i></i></div></div>`; };
    const setAct = () => { const left = cards.length, full = !!G.tankFull; acts.innerHTML = full ? skin('gray', T('Send to Holding', { fs: 38 }) + (left > 1 ? `<span class="cnt">${T(left + ' cards', { fs: 24 })}</span>` : ''), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="hold"' }) : skin('green', T('Add to Terrarium', { fs: 42 }) + (left > 1 ? `<span class="cnt">${T(left + ' cards', { fs: 24 })}</span>` : ''), { btn: 1, cls: 'hbtn-a', attrs: 'data-act="add"' }); };
    setTitle(cards[0]); setAct();
    const sys = new Sys($('#hatch-fx'), 1920, 1080); sys.resize(1); this.sys = sys;
    sys.setAmbient({ rate: 6 + ri0 * 3, spawn: s => s.burst(rnd(560, 1360), rnd(700, 1000), { n: 1, col: [RLIGHT[R0], '#ffffff', col0], shape: ['star', 'px'], speed: [30, 90], ang: [-100, -80], size: [5, 11], life: [1.4, 2.6], g: -20, sway: 30, swayF: 1.5, fade: 'inout', blend: 'lighter' }) });
    const MAXT = 15, D = 1250 / S.speed, ease = { cubic: t => 1 - Math.pow(1 - t, 3), back: t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); } };
    const g = this.st = { cur: cards[0], phase: 'enter', t0: performance.now(), swapped: false, lastMove: 0, cards, flying: false, total: cards.length };
    dlg.style.setProperty('--heat', 0);
    const onMove = e => { const c = g.cur; if (!c) return; const r = c.host.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, s = c.st;
      s.tx = clamp((e.clientX - cx) / (r.width * .75), -1, 1) * MAXT; s.ty = clamp((e.clientY - cy) / (r.height * .75), -1, 1) * MAXT;
      s.tmx = clamp((e.clientX - r.left) / r.width, 0, 1); s.tmy = clamp((e.clientY - r.top) / r.height, 0, 1); g.idleOff = true; g.lastMove = performance.now(); };
    window.addEventListener('pointermove', onMove);
    this.loop = Loop.add((dt, now) => {
      const c = g.cur; if (!c) return; const st = c.st;
      if (g.phase === 'enter') {
        const t = clamp((performance.now() - g.t0) / D, 0, 1), e = 1 - Math.pow(1 - t, 3.2), u = 1 - e;
        const z = -1500 * u, spin = -540 * u, tilt = 38 * u * u, y = 180 * u, roll = -8 * u;
        const facing = Math.cos(spin * Math.PI / 180) > 0;   // show the face or the egg back depending on which side points at us
        if (facing !== g.facing) { g.facing = facing; c.back.style.display = facing ? 'none' : ''; c.face.style.display = facing ? 'block' : 'none'; }
        if (!g.swapped && t > .55) { g.swapped = true; Snd.flash(); Snd.fanfare(ri0); this.burst(R0, col0, ri0); }
        c.host.style.transform = `perspective(1600px) translate3d(0, ${y}px, ${z}px) rotateX(${tilt}deg) rotateY(${spin}deg) rotateZ(${roll}deg)`; c.host.style.opacity = Math.min(1, t * 6);
        if (t >= 1) { g.phase = 'ready'; c.back.style.display = 'none'; c.face.style.display = 'block'; c.host.style.transform = pose(0); acts.classList.add('in'); title.classList.add('in'); c.host.querySelector('.stk')?.classList.add('slap'); Snd.stamp(); g.lastMove = performance.now();
          cards.slice(1).forEach((o, k) => setTimeout(() => { o.host.style.transform = pose(o.i); o.host.style.opacity = 1; Snd.pop(); }, 100 + k * 90)); }
      } else if (performance.now() - g.lastMove > 2600) { const a = now * .8; st.tx = Math.sin(a) * 4; st.ty = Math.cos(a * 1.3) * 3; st.tmx = .5 + Math.sin(a) * .25; st.tmy = .5 + Math.cos(a * 1.3) * .25; }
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
    this.cleanup = () => { this.restoreToasts();
      window.removeEventListener('pointermove', onMove); window.removeEventListener('keydown', this.escHandler); Loop.del(this.loop); sys.setAmbient(null); sys.clear(); };
  },
  restoreToasts() { const tz = $('#toasts'), [home, nx] = this.toastHome || []; if (!tz || !home || tz.parentNode === home) return; home.insertBefore(tz, nx && nx.parentNode === home ? nx : null); },
  // multi-card hype: every card closer to the end shakes harder, the glow heats up; the LAST card lands with a flash and a slam
  buildUp(dlg, stack, n, g) {
    const step = g.total - g.cards.length, heat = step / Math.max(1, g.total - 1), last = g.cards.length === 1, shake = G.settings.shake;
    dlg.style.setProperty('--heat', heat.toFixed(2)); dlg.classList.toggle('final', last);
    const kick = (px, ms) => { if (!shake) return; const fr = Array.from({ length: 10 }, (_, i) => { const k = (1 - i / 9) * px; return { transform: `translate(${rnd(-k, k)}px,${rnd(-k, k)}px) rotate(${rnd(-k, k) * .08}deg)` }; }); fr.push({ transform: 'none' });
      anim(stack, fr, { dur: ms, ease: 'linear', fill: 'none' }); Notify.shakeScreen(px * .6, ms); };
    n.host.classList.remove('tremble'); void n.host.offsetWidth; n.host.style.setProperty('--tr', (1 + heat * 3).toFixed(2)); n.host.classList.add('tremble');
    kick(3 + heat * 9, 320 + heat * 220);
    if (last) {
      setTimeout(() => { kick(18, 620); anim($('#flash'), [{ opacity: 0 }, { opacity: .75, offset: .12 }, { opacity: 0 }], { dur: 520, ease: 'linear', fill: 'none' });
        const cols = [RCOL[n.rar], RLIGHT[n.rar], '#ffffff', '#fff3a0']; FX.confetti(960, 520, cols, 60, 360, 1.15); FX.ring(960, 540, '#ffffff', 380); FX.sparkle(960, 540, 18, cols);
        const tag = html(`<div class="final-tag">${T('FINAL CARD!', { fs: 46, tf: 'gold' })}</div>`); dlg.appendChild(tag); setTimeout(() => tag.remove(), 1700 / S.speed); }, 260 / S.speed);
    } else FX.sparkle(960, 540, 6 + step * 3, [RLIGHT[n.rar], '#ffffff']);
  },
  burst(rar, col, ri) {
    const cols = [col, RLIGHT[rar], '#ffffff', '#fff3a0'];
    FX.confetti(960, 520, cols, 20 + ri * 8, 200, .8); FX.ring(960, 520, RLIGHT[rar], 260); FX.sparkle(960, 520, 8 + ri * 2, cols);
    if (ri >= 4 && G.settings.shake) Notify.shakeScreen(ri >= 5 ? 5 : 3, 320);
  },
  finishFront(act, dlg, pose, setTitle, setAct, acts, title) {
    const g = this.st, c = g.cur; if (!c) return; if (g.flying) { g.pending = act; return; } g.flying = true; Snd.click();   // a click mid-move is queued, never dropped
    const [cx, cy] = centerOf(c.host), [tx, ty] = centerOf($('#tab-base')); Snd.whoosh(); FX.sparkle(cx, cy - 300, 8, [RCOL[c.rar], '#ffffff']);
    c.host.style.transition = 'none'; c.host.style.zIndex = 30; c.host.classList.add('leaving');
    const exit = anim(c.host, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px) rotate(-1deg)', opacity: 1, offset: .25 }, { transform: 'translateY(-1150px) rotate(-5deg)', opacity: 1 }], { dur: 620, ease: 'cubic-bezier(.45,0,.7,.25)', fill: 'forwards' });
    const done = () => {
      c.sp.found = true; (G.creatures.length >= Hub.cap || act === 'hold' ? G.holding : G.creatures).push(c.sp.id); HUD.setBio(G.bio + 4); FX.sparkle(tx, ty, 8); Snd.pop();
      Notify.toast({ kind: act === 'add' ? 'ok' : 'tank', title: act === 'add' ? c.sp.name + ' added!' : c.sp.name + ' sent to Holding', sub: act === 'add' ? 'Now living in your Terrarium' : 'Your Terrarium is full', icon: c.sp.icon });
      if (c.first) setTimeout(() => Notify.toast({ kind: 'species', title: 'New species: ' + c.sp.name, sub: 'Added to your Field Guide' }), 300 / S.speed);
    };
    g.cards.shift();
    if (!g.cards.length) { exit.finished.then(() => { done(); c.host.remove(); acts.classList.remove('in'); title.classList.remove('in'); this.cleanup(); Overlay.hide(); this.busy = false; }); return; }
    // while the front card is still rising, the next one glides forward out of the stack and brightens
    setTimeout(() => {
      g.cards.forEach((o, i) => { o.i = i; o.host.style.transition = `transform ${760 / S.speed}ms cubic-bezier(.22,1,.36,1), opacity .3s`; o.host.style.transform = pose(i); o.host.style.opacity = 1; o.host.style.zIndex = 20 - i; });
      const n = g.cards[0]; g.cur = n; n.host.classList.remove('behind'); setTitle(n); setAct(); Snd.pop();
      this.buildUp(dlg, dlg.querySelector('.stack'), n, g);
      const stk = n.host.querySelector('.stk'); if (stk) { stk.classList.remove('slap'); void stk.offsetWidth; stk.classList.add('slap'); }
      setTimeout(() => { g.flying = false; FX.ring(960, 540, RLIGHT[n.rar], 180); if (g.pending) { const a2 = g.pending; g.pending = null; this.finishFront(a2, dlg, pose, setTitle, setAct, acts, title); } }, 620 / S.speed);
    }, 170 / S.speed);
    exit.finished.then(() => { done(); c.host.remove(); });
  },
};

// ---------------------------------------------------------------------------------------------
// INCUBATOR pop-ups (small cards floating over each incubator)
// ---------------------------------------------------------------------------------------------
const Incubators = {
  list: [], node: null,
  // three incubators: no "locked" state any more
  reset() { this.list = [{ egg: EGGS[3], left: 0, state: 'ready' }, { egg: EGGS[1], left: 94, total: 180, state: 'incubating' }, { egg: null, state: 'empty' }]; },
  show() {
    if (!this.list.length) this.reset();
    this.hide(true);
    const wrap = html(`<div class="inc-wrap">${this.list.map((c, i) => this.card(c, i)).join('')}</div>`);
    $('#overlays').appendChild(wrap); this.node = wrap; Snd.open();
    wrap.querySelectorAll('.inc').forEach((n, i) => setTimeout(() => n.classList.add('in'), i * 80 / S.speed));
    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, c = this.list[i]; Snd.click();
      if (c.state === 'ready') { const rar = this.pickRar(c.egg); this.list[i] = { egg: null, state: 'empty' }; this.show(); Hatch.start({ rar, first: Math.random() < .6 }); }
      else if (c.state === 'incubating') { Notify.toast({ kind: 'ok', title: 'Skipped for Robux', sub: 'Your ' + c.egg.name + ' is ready', icon: c.egg.icon }); c.state = 'ready'; c.left = 0; this.show(); }
      else if (c.state === 'empty') { const eg = EGGS.find(x => G.eggs[x.id] > 0) || EGGS[0]; G.eggs[eg.id] = Math.max(0, G.eggs[eg.id] - 1); this.list[i] = { egg: eg, left: 150, total: 150, state: 'incubating' }; HUD.setEggs(eggCount()); this.show(); }
    });
  },
  pickRar(egg) { const idx = RAR.indexOf(egg.rar); return RAR[clamp(idx + (Math.random() < .35 ? 1 : 0), 0, 5)]; },
  // one compact, equal-size badge per incubator: egg inside a progress ring, name, status, one button, and a tail pointing at the incubator
  card(c, i) {
    const rar = c.egg ? c.egg.rar : 'common', p = c.state === 'ready' ? 1 : c.state === 'incubating' ? 1 - c.left / c.total : 0;
    const art = c.state === 'empty' ? `<div class="inc-plus">${T('+', { fs: 64, tf: 'muted' })}</div>` : IMG(c.egg.icon, 'width:104px;height:104px', `icon lg ${c.state === 'ready' ? 'egg-ready' : 'egg-wob'}`);
    const name = c.state === 'empty' ? 'Empty Incubator' : c.egg.name;
    const status = c.state === 'ready' ? T('Ready to hatch!', { fs: 21, tf: 'green' }) : c.state === 'incubating' ? T(Timers.fmtMS(c.left), { fs: 22, tf: 'cream', cls: 'inc-time' }) : T('Place an egg to start', { fs: 19, tf: 'muted' });
    const btn = c.state === 'ready' ? skin('green', T('Hatch!', { fs: 34 }), { btn: 1, cls: 'incbtn pulse', attrs: `data-i="${i}"` })
      : c.state === 'incubating' ? skin('gold', `${rbxIcon(28)}${T('Skip  49', { fs: 28 })}`, { btn: 1, cls: 'incbtn', attrs: `data-i="${i}"` })
      : skin('blue', T('Add Egg', { fs: 30 }), { btn: 1, cls: 'incbtn', attrs: `data-i="${i}"` });
    // round 19: a rectangular incubator card. Header strip (state colour) > warming chamber (heat glow, lamp rays, hex mesh, straw nest) > progress bar > button
    const head = c.state === 'ready' ? 'green' : c.state === 'incubating' ? 'blue' : 'dark';
    return `<div class="inc inc2 ${c.state}" data-slot="${i}" style="left:${552 + i * 285}px;--rc:${RCOL[rar]};--p:${p}"><div class="inc-card">
      ${skin(head, `<div class="ih-dots"></div>${T(name, { fs: 24 })}`, { cls: 'inc-head' })}
      <div class="inc-ch"><i class="ich-mesh"></i><i class="ich-glow"></i><i class="ich-rays"></i><i class="ich-lamp"></i><i class="ich-nest"></i><div class="inc-art">${art}</div><i class="ich-glass"></i>
        ${c.state === 'incubating' ? '<i class="ich-heat"><b></b><b></b><b></b></i>' : ''}</div>
      <div class="inc-bar"><i></i></div><div class="inc-st">${status}</div>${btn}</div><div class="inc-tail"></div></div>`;
  },
  tick() {
    if (!this.node) return; let ch = false;
    this.list.forEach((c, i) => {
      if (c.state !== 'incubating') return;
      c.left = Math.max(0, c.left - .5);
      if (c.left <= 0) { c.state = 'ready'; ch = true; Notify.toast({ kind: 'egg', title: 'Your ' + c.egg.name + ' is ready!', sub: 'Head to your incubator to hatch it', icon: c.egg.icon }); return; }
      const n = this.node.querySelector(`.inc[data-slot="${i}"]`); if (!n) return;
      n.style.setProperty('--p', 1 - c.left / c.total); const t = n.querySelector('.inc-time'); if (t) setT(t, Timers.fmtMS(c.left));
    });
    if (ch) this.show();
  },
  hide(instant) { if (!this.node) return; const n = this.node; this.node = null; if (instant) n.remove(); else { n.classList.add('out'); setTimeout(() => n.remove(), 220 / S.speed); } },
};
