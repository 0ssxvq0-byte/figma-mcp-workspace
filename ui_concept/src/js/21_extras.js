'use strict';
// ====================================================================================================
// ROUND 19 extras: the Christmas theme (Admin > Seasonal) and a TEMPORARY 3D book rotation tester (Admin > 3D Tester).
// ====================================================================================================

// ---- Christmas: one switch. Adds .xmas to the stage; CSS (99_polish.css "CHRISTMAS") does the theming:
// Daily Rewards becomes a Christmas calendar (red binding, holly, snow cap, red/green day cards), every window gets a colour-
// cycling light string + holly along its top edge, the top HUD buttons get a snow cap cut from the snow border
// (each button shows a different stretch of the border's top edge; see 99_polish.css "HUD snow caps").
const Xmas = {
  on: false,
  set(on) {
    this.on = !!on; G.xmas = this.on; $('#stage').classList.toggle('xmas', this.on);
    if (this.on) { FX.confetti(960, 120, ['#ff3b4e', '#3fbf5a', '#ffffff', '#ffd54a'], 40, 200, .8); Notify.toast({ kind: 'gift', title: 'Merry Christmas!', sub: 'Festive theme is on', icon: 'misc/cal31', key: 'xmas' }); }
    else Notify.toast({ kind: 'info', title: 'Festive theme off', sub: 'Back to the usual look', key: 'xmas' });
    Advent.retitle(); if (Panels.cur) Panels.newVines(Panels.node(Panels.cur), Panels.defs[Panels.cur]);
    $$('[data-a="xmas"]').forEach(b => { b.classList.toggle('on', this.on); const t = b.querySelector('.t'); if (t) setT(t, this.on ? 'Turn off' : 'Turn on'); });
  },
};

// (The temporary 3D book tester was removed in round 20: the final angle X 32 / Y -32 / Z 13 is baked into ICON_DEFS.book_guide + #tile-guide .pk.)

// ---- Snowfall over every open menu (the Keeper's Shop has its own weather, so it is skipped) ----
const UISnow = {
  sys: null, cur: null,
  init() {
    const cv = html(`<canvas id="uisnow" width="1920" height="1080"></canvas>`); $('#panels').appendChild(cv);
    this.sys = new Sys(cv, 1920, 1080); this.sys.resize(1);
    Bus.on('panel', () => setTimeout(() => this.update(), 30));
    setInterval(() => this.update(), 500);
  },
  update() {
    const id = Panels.cur, want = G.theme === 'snow' && id && id !== 'keeper' ? id : null;
    if (want === this.cur) return; this.cur = want;
    if (!want) { this.sys.setAmbient(null); return; }
    const d = Panels.defs[want], x0 = d.left, x1 = d.left + d.w, y0 = d.top, h = d.h;
    this.sys.setAmbient({ rate: 11, prefill: 26, spawn: (s, pre) => s.burst(rnd(x0, x1), pre ? rnd(y0, y0 + h * .8) : y0 - 10, { n: 1, col: ['rgba(255,255,255,.95)', 'rgba(225,242,255,.9)'], shape: Math.random() < .35 ? 'crystal' : 'dot',
      speed: [26, 52], ang: [80, 100], size: [8, 16], life: [h / 55, h / 40], g: 6, sway: 30, swayF: 1.1, vr: 1.4, fade: 'inout' }) });
  },
};
setTimeout(() => { UISnow.init(); try { localStorage.removeItem('bt-angle'); } catch (e) { } }, 0);   // drop any angle saved by the old tester

// ---- Christmas light strings, holly and HUD snow caps (round 22) ----
// EDIT HERE: everything you might want to tweak is in XMAS_TUNE. Colours, spacing, cycle speed, sizes.
// Round 22 fix: every SVG gets its OWN gradient ids (prefix x1_, x2_...). Before, all windows shared one set of ids, so
// when the window that defined them closed, the other lights/holly lost their fills and showed as bare outlines.
// Colour cycling: each bulb's gradient stops are animated with CSS (stop-color keyframes in 99_polish.css "round 22"),
// yellow -> red -> green -> blue -> yellow, each bulb a quarter-cycle behind its neighbour so the colour chases along the wire.
// Roblox: one ImageLabel per bulb (white glass art) and TweenService on ImageColor3 through XMAS_TUNE.cycle.
const XMAS_TUNE = {
  cycle: ['yellow', 'red', 'green', 'blue'],         // order the bulbs cycle through (keys of colours below)
  colours: { yellow: ['#fff4c2', '#ffd54a', '#e0951a'], red: ['#ffd0d0', '#ff5a5f', '#d11a2a'], green: ['#d6ffd8', '#5ee070', '#1f9a3a'], blue: ['#d8f0ff', '#5cb8ff', '#1c63d6'] },   // [highlight, body, edge]
  cycleSec: 6,         // seconds for one bulb to go through the whole cycle
  bulbGap: 66,          // px between bulbs along a window's top edge
  bulbScale: 1.3,
  hollyScale: 1.05,
};
const XL = {
  uid: 0, p: 'x0_',
  // one gradient set per svg, ids prefixed so they never collide with another window's
  defs() {
    this.p = 'x' + (++this.uid) + '_'; const p = this.p, C = XMAS_TUNE.colours[XMAS_TUNE.cycle[0]];
    const g = [0, 1, 2, 3].map(k => `<radialGradient id="${p}G${k}" cx=".38" cy=".32" r=".78"><stop class="xs-l ph${k}" offset="0" stop-color="${C[0]}"/><stop class="xs-c ph${k}" offset=".38" stop-color="${C[1]}"/><stop class="xs-d ph${k}" offset="1" stop-color="${C[2]}"/></radialGradient>
      <radialGradient id="${p}H${k}"><stop class="xs-c ph${k}" offset="0" stop-color="${C[1]}" stop-opacity=".6"/><stop class="xs-c ph${k}" offset="1" stop-color="${C[1]}" stop-opacity="0"/></radialGradient>`).join('');
    return `<defs>${g}<linearGradient id="${p}S" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d5a26"/><stop offset=".45" stop-color="#5cb865"/><stop offset="1" stop-color="#1d5a26"/></linearGradient>
      <linearGradient id="${p}L" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be676"/><stop offset=".5" stop-color="#4cc24f"/><stop offset=".5" stop-color="#2a9a3c"/><stop offset="1" stop-color="#1c772d"/></linearGradient>
      <linearGradient id="${p}L2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4bb44c"/><stop offset=".5" stop-color="#2f9a3a"/><stop offset=".5" stop-color="#1f7f31"/><stop offset="1" stop-color="#155f24"/></linearGradient>
      <radialGradient id="${p}B" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9aa0"/><stop offset=".45" stop-color="#e8202f"/><stop offset="1" stop-color="#8a0814"/></radialGradient></defs>`;
  },
  bulb(x, y, k, swing) {
    const p = this.p, c = k % 4;
    return `<g class="xbl t${c}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${swing.toFixed(1)}) scale(${XMAS_TUNE.bulbScale})">
      <circle class="xglow" cx="0" cy="22" r="27" fill="url(#${p}H${c})"/>
      <path d="M-8.5 9 C-11.5 17 -8.5 26.5 0 33.5 C8.5 26.5 11.5 17 8.5 9 Z" fill="url(#${p}G${c})" stroke="#10151f" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse class="xcore" cx="0" cy="20" rx="3.4" ry="6" fill="#fff" opacity=".55"/>
      <path d="M-4.8 13 C-6.3 18 -4.8 23 -2 27" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><circle cx="3.8" cy="14.2" r="1.4" fill="#fff" opacity=".75"/>
      <path d="M3.5 27.5 C5.5 25.5 6.6 23 7 20.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>
      <rect x="-6.5" y="-1" width="13" height="11" rx="2.5" fill="url(#${p}S)" stroke="#10151f" stroke-width="2.4"/>
      <path d="M-5 3 H5 M-5 6.5 H5" stroke="#163f1c" stroke-width="1.3" opacity=".8"/><path d="M-4 0.8 H2" stroke="#b9f0bd" stroke-width="1.1" stroke-linecap="round" opacity=".8"/></g>`;
  },
  // lights clipped along the TOP edge of a window, bulbs standing up off the frame (they never cover the title)
  edge(x0, x1, y, gap = XMAS_TUNE.bulbGap, k0 = 0) {
    const n = Math.max(2, Math.round((x1 - x0) / gap)), w = (x1 - x0) / n; let d = `M${x0} ${y}`, bulbs = '';
    for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; d += ` Q${((a + b) / 2).toFixed(1)} ${y + 7} ${b.toFixed(1)} ${y}`; }
    for (let i = 0; i <= n; i++) { const x = x0 + i * w; bulbs += this.bulb(x, y + 2, k0 + i, 180 + (i % 2 ? 10 : -10)); }
    const wire = `<path d="${d}" fill="none" stroke="#10151f" stroke-width="6.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f7d3a" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#86d88e" stroke-width="1.1" stroke-linecap="round" transform="translate(0 -1)" opacity=".8"/>`;
    return wire + bulbs;
  },
  holly(x, y, sc = 1, rot = 0) {
    const p = this.p;
    const leaf = (ang, L = 44, W = 15, fill = 'L') => {   // smooth scalloped leaf along +x, three spikes per side
      const sp = [.2, .45, .7]; let dT = `M0 0`, dB = '';
      const pts = [[0, 0]]; sp.forEach(t => pts.push([t * L, -W * (t < .5 ? .9 + t * .2 : 1.05 - (t - .5))])); pts.push([L, 0]);
      for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i]; dT += ` Q${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2 + W * .32).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`; }
      const back = pts.slice().reverse().map(([px, py]) => [px, -py]);
      for (let i = 1; i < back.length; i++) { const [px, py] = back[i - 1], [qx, qy] = back[i]; dB += ` Q${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2 - W * .32).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`; }
      const veins = [.3, .55].map(t => `<path d="M${t * L} ${-W * .05} L${t * L + 7} ${-W * .55} M${t * L} ${W * .05} L${t * L + 7} ${W * .55}" stroke="#17602a" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`).join('');
      return `<g transform="rotate(${ang})"><path d="${dT}${dB}Z" fill="url(#${p}${fill})" stroke="#10151f" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M2 0 Q${L * .5} ${-W * .12} ${L - 4} 0" fill="none" stroke="#17602a" stroke-width="2.2" stroke-linecap="round"/>${veins}
        <path d="M${L * .18} ${-W * .45} Q${L * .4} ${-W * .7} ${L * .62} ${-W * .55}" fill="none" stroke="#d4ffb8" stroke-width="1.8" stroke-linecap="round" opacity=".75"/></g>`; };
    const berry = (bx, by, r = 7.5) => `<circle cx="${bx}" cy="${by}" r="${r}" fill="url(#${p}B)" stroke="#10151f" stroke-width="2.4"/>
      <ellipse cx="${bx - r * .35}" cy="${by - r * .38}" rx="${r * .32}" ry="${r * .22}" fill="#fff" opacity=".9" transform="rotate(-30 ${bx - r * .35} ${by - r * .38})"/><circle cx="${bx + r * .35}" cy="${by + r * .35}" r="${r * .12}" fill="#5a0610" opacity=".7"/>`;
    return `<g class="xholly" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">
      <ellipse cx="0" cy="12" rx="40" ry="7" fill="#000" opacity=".16"/>
      ${leaf(-90, 34, 12, 'L2')}${leaf(-160)}${leaf(-20)}${berry(-7, -3)}${berry(6, -5)}${berry(-1, 7, 7)}</g>`;
  },
  forPanel(w, h) {
    const svg = this.defs() + this.edge(70, w - 70, -2) + this.holly(38, -4, XMAS_TUNE.hollyScale, 0) + this.holly(w - 38, -4, XMAS_TUNE.hollyScale, 0);
    return `<svg class="wv xlts" style="left:0;top:0;overflow:visible" width="${w}" height="${h}">${svg}</svg>`;
  },
  hollyURI() { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-56 -40 112 74">${this.defs()}${this.holly(0, 0, 1.1, 0)}</svg>`); },
};
document.documentElement.style.setProperty('--holly', `url("${XL.hollyURI()}")`);
// colour-cycle keyframes are generated from XMAS_TUNE, so editing the list above is all it takes
(() => {
  const T = XMAS_TUNE, cyc = T.cycle.map(k => T.colours[k]), n = cyc.length;
  const kf = j => cyc.map((c, i) => `${(i * 100 / n).toFixed(1)}%,${((i + .7) * 100 / n).toFixed(1)}%{stop-color:${c[j]}}`).join('') + `100%{stop-color:${cyc[0][j]}}`;
  const css = ['l', 'c', 'd'].map((t, j) => `@keyframes xc${t}{${kf(j)}} .xs-${t}{animation:xc${t} calc(${T.cycleSec}s / var(--spd,1)) ease-in-out infinite}`).join('\n')
    + [0, 1, 2, 3].map(k => `.xs-l.ph${k},.xs-c.ph${k},.xs-d.ph${k}{animation-delay:calc(${(-k * T.cycleSec / 4).toFixed(2)}s / var(--spd,1))}`).join('\n');
  document.head.appendChild(Object.assign(document.createElement('style'), { id: 'xmas-cycle', textContent: css }));
})();

