'use strict';
// ====================================================================================================
// ROUND 19 extras: the Christmas theme (Admin > Seasonal) and a TEMPORARY 3D book rotation tester (Admin > 3D Tester).
// ====================================================================================================

// ---- Christmas: one switch. Adds .xmas to the stage; CSS (99_polish.css "CHRISTMAS") does the theming:
// Daily Rewards becomes a Christmas calendar (red binding, holly, snow cap, red/green day cards), every window header gets a
// twinkling light string, a garland with bulbs hangs across the top of the HUD, HUD buttons get snow caps.
const Xmas = {
  on: false,
  set(on) {
    this.on = !!on; G.xmas = this.on; $('#stage').classList.toggle('xmas', this.on);
    let g = $('#xgarland');
    if (g) g.classList.toggle('on', this.on);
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

// ---- Christmas light strings and holly (round 21 redesign) ----
// Lights: the wire hangs in smooth swags between hooks along the TOP edge of a window; every bulb hangs straight down
// (gravity) with a small swing. Bulb = ridged socket + glossy glass with a soft halo and a curved highlight, outlined like the icons.
// Holly: two smooth scalloped leaves, light/dark halves split on the midrib, three glossy berries.
const XL = {
  cols: [['#ff5a5f', '#d11a2a', '#ffd0d0'], ['#ffd54a', '#e0951a', '#fff4c2'], ['#5ee070', '#1f9a3a', '#d6ffd8'], ['#5cb8ff', '#1c63d6', '#d8f0ff']],
  uid: 0,
  defs() {   // shared gradients, one set per svg
    const g = this.cols.map(([c, d, l], k) => `<radialGradient id="xbG${k}" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="${l}"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
      <radialGradient id="xbH${k}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
    return `<defs>${g}<linearGradient id="xbS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d5a26"/><stop offset=".45" stop-color="#4fa458"/><stop offset="1" stop-color="#1d5a26"/></linearGradient>
      <linearGradient id="xhL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fdc6a"/><stop offset=".5" stop-color="#4cc24f"/><stop offset=".5" stop-color="#2a9a3c"/><stop offset="1" stop-color="#1f7f31"/></linearGradient>
      <radialGradient id="xhB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a8f"/><stop offset=".45" stop-color="#e8202f"/><stop offset="1" stop-color="#9a0a18"/></radialGradient></defs>`;
  },
  bulb(x, y, k, swing) {
    const c = k % this.cols.length;
    return `<g class="xbl t${k % 4}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${swing.toFixed(1)}) scale(1.3)">
      <circle class="xglow" cx="0" cy="22" r="26" fill="url(#xbH${c})"/>
      <path d="M-8.5 9 C-11 17 -8 26 0 33 C8 26 11 17 8.5 9 Z" fill="url(#xbG${c})" stroke="#10151f" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-4.6 13 C-6 18 -4.6 23 -1.8 27" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><circle cx="3.6" cy="14.5" r="1.3" fill="#fff" opacity=".7"/>
      <rect x="-6.5" y="-1" width="13" height="11" rx="2.5" fill="url(#xbS)" stroke="#10151f" stroke-width="2.4"/>
      <path d="M-5 3 H5 M-5 6.5 H5" stroke="#163f1c" stroke-width="1.3" opacity=".8"/></g>`;
  },
  // swags along a straight run from (x0,y) to (x1,y): hooks every ~span px, the wire sags `sag` px between them, bulbs hang from the sag
  swags(x0, x1, y, span = 150, sag = 20, perSwag = 2, k0 = 0) {
    const n = Math.max(1, Math.round((x1 - x0) / span)), w = (x1 - x0) / n; let d = `M${x0} ${y}`, bulbs = '', hooks = '', k = k0;
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w, b = a + w, m = (a + b) / 2;
      d += ` C${(a + w * .3).toFixed(1)} ${y + sag * 1.33} ${(b - w * .3).toFixed(1)} ${y + sag * 1.33} ${b.toFixed(1)} ${y}`;
      for (let j = 0; j < perSwag; j++) { const t = (j + 1) / (perSwag + 1), u = 1 - t;
        const bx = u * u * u * a + 3 * u * u * t * (a + w * .3) + 3 * u * t * t * (b - w * .3) + t * t * t * b, by = y + 3 * u * t * (sag * 1.33);
        bulbs += this.bulb(bx, by - 1, k++, (t - .5) * -16 + (k % 2 ? 4 : -4)); }
      if (i > 0) hooks += `<circle cx="${a.toFixed(1)}" cy="${y}" r="3.6" fill="#2f7d3a" stroke="#10151f" stroke-width="2"/>`;
    }
    const wire = `<path d="${d}" fill="none" stroke="#10151f" stroke-width="6.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f7d3a" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#86d88e" stroke-width="1.1" stroke-linecap="round" transform="translate(0 -1)" opacity=".8"/>`;
    return wire + hooks + bulbs;
  },
  holly(x, y, sc = 1, rot = 0) {
    const leaf = (ang, L = 44, W = 15) => {   // smooth scalloped leaf along +x, three spikes per side
      const top = [], bot = [], sp = [.2, .45, .7];
      let dT = `M0 0`, dB = '';
      const pts = [[0, 0]]; sp.forEach(t => pts.push([t * L, -W * (t < .5 ? .9 + t * .2 : 1.05 - (t - .5))]));
      pts.push([L, 0]);
      for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i]; dT += ` Q${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2 + W * .32).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`; }
      const back = pts.slice().reverse().map(([px, py]) => [px, -py]);
      for (let i = 1; i < back.length; i++) { const [px, py] = back[i - 1], [qx, qy] = back[i]; dB += ` Q${((px + qx) / 2).toFixed(1)} ${((py + qy) / 2 - W * .32).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}`; }
      return `<g transform="rotate(${ang})"><path d="${dT}${dB}Z" fill="url(#xhL)" stroke="#10151f" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M2 0 Q${L * .5} ${-W * .12} ${L - 4} 0" fill="none" stroke="#17602a" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M${L * .18} ${-W * .45} Q${L * .4} ${-W * .7} ${L * .62} ${-W * .55}" fill="none" stroke="#c4f7a8" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></g>`; };
    const berry = (bx, by, r = 7.5) => `<circle cx="${bx}" cy="${by}" r="${r}" fill="url(#xhB)" stroke="#10151f" stroke-width="2.4"/><ellipse cx="${bx - r * .35}" cy="${by - r * .38}" rx="${r * .32}" ry="${r * .22}" fill="#fff" opacity=".85" transform="rotate(-30 ${bx - r * .35} ${by - r * .38})"/>`;
    return `<g class="xholly" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${leaf(-160)}${leaf(-20)}${berry(-7, -3)}${berry(6, -5)}${berry(-1, 7, 7)}</g>`;
  },
  // lights clipped along the TOP edge of a window, bulbs standing up off the frame (they never cover the title);
  // the wire dips a little between clips, bulbs lean slightly left/right in turn
  edge(x0, x1, y, gap = 64, k0 = 0) {
    const n = Math.max(2, Math.round((x1 - x0) / gap)), w = (x1 - x0) / n; let d = `M${x0} ${y}`, bulbs = '';
    for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; d += ` Q${((a + b) / 2).toFixed(1)} ${y + 7} ${b.toFixed(1)} ${y}`; }
    for (let i = 0; i <= n; i++) { const x = x0 + i * w; bulbs += this.bulb(x, y + 2, k0 + i, 180 + (i % 2 ? 10 : -10)); }
    const wire = `<path d="${d}" fill="none" stroke="#10151f" stroke-width="6.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f7d3a" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#86d88e" stroke-width="1.1" stroke-linecap="round" transform="translate(0 -1)" opacity=".8"/>`;
    return wire + bulbs;
  },
  forPanel(w, h) {
    const svg = this.defs() + this.edge(70, w - 70, -2, 66, 0) + this.holly(38, -4, 1.05, 0) + this.holly(w - 38, -4, 1.05, 0);
    return `<svg class="wv xlts" style="left:0;top:0;overflow:visible" width="${w}" height="${h}">${svg}</svg>`;
  },
  garland() { return `<svg viewBox="0 0 1920 80" width="1920" height="80" style="overflow:visible">${this.defs()}${this.swags(-40, 1960, 4, 200, 24, 2, 1)}</svg>`; },
  hollyURI() { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-56 -34 112 68">${this.defs()}${this.holly(0, 0, 1.1, 0)}</svg>`); },
};
document.documentElement.style.setProperty('--holly', `url("${XL.hollyURI()}")`);
