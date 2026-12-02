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
    if (this.on && !g) {
      const pts = []; for (let x = -20; x <= 1940; x += 160) pts.push([x, 12]);
      g = html(`<div id="xgarland"><svg viewBox="0 0 1920 70" width="1920" height="70" style="overflow:visible">${XL.string(pts, [0, 1], 80, 0)}</svg></div>`);
      $('#hud').appendChild(g);
    }
    if (g) g.classList.toggle('on', this.on);
    if (this.on) { FX.confetti(960, 120, ['#ff3b4e', '#3fbf5a', '#ffffff', '#ffd54a'], 40, 200, .8); Notify.toast({ kind: 'gift', title: 'Merry Christmas!', sub: 'Festive theme is on', icon: 'misc/cal31', key: 'xmas' }); }
    else Notify.toast({ kind: 'info', title: 'Festive theme off', sub: 'Back to the usual look', key: 'xmas' });
    Advent.retitle(); if (Panels.cur) Panels.newVines(Panels.node(Panels.cur), Panels.defs[Panels.cur]);
    $$('[data-a="xmas"]').forEach(b => { b.classList.toggle('on', this.on); const t = b.querySelector('.t'); if (t) setT(t, this.on ? 'Turn off' : 'Turn on'); });
  },
};

// ---- 3D book rotation tester (TEMPORARY, remove before shipping) ----
// A thin CSS-3D book sits on the HUD Field Guide tile; X / Y / Z sliders rotate it (Blender-style: X = pitch, Y = spin, Z = tilt).
// "Copy" puts the values on the clipboard so they can be sent back and baked into the real icon.
const BookTest = {
  rx: 32, ry: -32, rz: 13, el: null,
  html() {
    const s = (ax, v) => `<div class="bt-row"><b class="bt-ax ${ax}">${ax.toUpperCase()}</b><input type="range" min="-180" max="180" step="1" value="${v}" data-bt="${ax}"><span class="bt-v" id="bt-${ax}">${v}°</span></div>`;
    return `<div class="bt">${s('x', this.rx)}${s('y', this.ry)}${s('z', this.rz)}
      <div class="arow even">${Admin.b('green', 'Save angle', 'bt:save', 20)}${Admin.b('blue', 'Thin book', 'bt:show', 20)}${Admin.b('dark', 'Reset', 'bt:reset', 20)}${Admin.b('gold', 'Copy', 'bt:copy', 20)}</div>
      ${T('The real Field Guide icon on the HUD follows the sliders live. Save angle keeps it; Copy gives you the numbers.', { fs: 16, tf: 'muted', cls: 'l wrap', st: 'white-space:normal' })}</div>`;
  },
  book() {
    const f = (c, extra = '') => `<i class="bk-f ${c}"${extra}></i>`;
    return `<div id="bt-book"><div class="bk">${f('front')}${f('back')}${f('spine')}${f('pages')}${f('top')}${f('bottom')}</div><div class="bt-tag"></div></div>`;
  },
  show(on = true) {
    if (on && !this.el) { this.el = html(this.book()); $('#hud').appendChild(this.el); }
    if (this.el) this.el.classList.toggle('on', on); $('#tile-guide')?.classList.toggle('bt-hide', on); this.apply();
  },
  apply() {
    if (!this.el) return;
    this.el.querySelector('.bk').style.transform = `rotateX(${this.rx}deg) rotateY(${this.ry}deg) rotateZ(${this.rz}deg)`;
    this.el.querySelector('.bt-tag').textContent = `X ${this.rx}°  Y ${this.ry}°  Z ${this.rz}°`;
  },
  set(ax, v) { this['r' + ax] = +v; const o = $('#bt-' + ax); if (o) o.textContent = v + '°'; this.apply(); this.applyIcon(); },
  // the REAL HUD icon follows the sliders live: Y = spin, X = pitch (re-renders the 3D book), Z = tilt. "Save angle" keeps it.
  applyIcon() {
    const svg = withView(this.ry, this.rx, () => BOOK3({})), src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    ASSETS['pk/book_guide'] = src; const img = $('#tile-guide .pk'); if (img) { img.src = src; img.style.rotate = this.rz + 'deg'; }
  },
  save() { try { localStorage.setItem('bt-angle', JSON.stringify([this.rx, this.ry, this.rz])); } catch (e) { }
    Notify.toast({ kind: 'ok', title: 'Book angle saved', sub: `X ${this.rx}  Y ${this.ry}  Z ${this.rz}`, key: 'btsave' }); },
  load() { try { const v = JSON.parse(localStorage.getItem('bt-angle') || 'null'); if (Array.isArray(v) && v.length === 3) { [this.rx, this.ry, this.rz] = v.map(Number); this.applyIcon(); const w = () => $('#tile-guide .pk') ? this.applyIcon() : setTimeout(w, 200); w(); } } catch (e) { } },
  reset() { this.rx = 32; this.ry = -32; this.rz = 13; this.applyIcon(); try { localStorage.removeItem('bt-angle'); } catch (e) { } $$('[data-bt]').forEach(i => { i.value = this['r' + i.dataset.bt]; $('#bt-' + i.dataset.bt).textContent = i.value + '°'; }); this.apply(); },
  copy() { const t = `Field Guide book angle: X ${this.rx}, Y ${this.ry}, Z ${this.rz}`; try { navigator.clipboard.writeText(t); } catch (e) { }
    Notify.toast({ kind: 'ok', title: 'Values copied', sub: t, key: 'btcopy' }); },
};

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
setTimeout(() => { UISnow.init(); BookTest.load(); }, 0);

// ---- Christmas light strings (replace the vines while Christmas is on) and holly ----
const XL = {
  cols: [['#ff4a5a', '#b3101f'], ['#5fe06a', '#1f8a2c'], ['#4cb4ff', '#1b5fc4'], ['#ffd34a', '#d08a10'], ['#ff8ad0', '#c2307e']],
  uid: 0,
  // one C9 bulb: glow, socket, glass with a gradient and a highlight. (x, y) = where it hangs on the wire, ang = direction it points
  bulb(x, y, ang, k) {
    const [c, d] = this.cols[k % this.cols.length], id = 'xg' + (this.uid++);
    return `<g class="xbl t${k % 4}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${d}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
      <circle class="xglow" cx="0" cy="19" r="22" fill="${c}" opacity=".35"/>
      <path d="M0 6 C9 9 10 22 6 30 C4 34 -4 34 -6 30 C-10 22 -9 9 0 6Z" fill="url(#${id})" stroke="#10151f" stroke-width="2.4"/>
      <ellipse cx="-2.6" cy="15" rx="2" ry="5.5" fill="#fff" opacity=".65"/>
      <rect x="-5" y="-1" width="10" height="9" rx="2" fill="#1d4a24" stroke="#10151f" stroke-width="2"/><rect x="-3.5" y=".5" width="3" height="6" rx="1" fill="#3f8a46"/></g>`;
  },
  // twisted wire along a polyline of points, sagging between them; bulbs hang off it pointing outward
  string(pts, out, gap = 58, k0 = 0) {
    let d = `M${pts[0][0]} ${pts[0][1]}`, bulbs = '', k = k0;
    const sag = 12;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2 + out[0] * sag, my = (y0 + y1) / 2 + out[1] * sag;
      d += ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}`;
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / gap));
      for (let j = 0; j < n; j++) { const t = (j + .5) / n, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
        const ang = Math.atan2(out[1], out[0]) * 180 / Math.PI - 90 + (k % 2 ? 14 : -14);
        bulbs += this.bulb(x, y, ang, k++); }
    }
    return `<path d="${d}" fill="none" stroke="#10151f" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3d8a44" stroke-width="4.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9be07a" stroke-width="1.8" stroke-dasharray="6 6" stroke-linecap="round"/>${bulbs}`;
  },
  // a clean holly cluster: three spiky leaves with a midrib, three glossy berries
  holly(x, y, sc = 1, rot = 0) {
    const leaf = (a, l = 46) => { const w = 15, P = [[0, 0]];
      [[.18, 1], [.34, .62], [.5, 1], [.66, .62], [.82, 1]].forEach(([t, k]) => P.push([t * l, -w * k]));
      P.push([l, 0]); [[.82, 1], [.66, .62], [.5, 1], [.34, .62], [.18, 1]].forEach(([t, k]) => P.push([t * l, w * k]));
      const id = 'hl' + (this.uid++);
      return `<g transform="rotate(${a})"><defs><linearGradient id="${id}" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#5fd06a"/><stop offset=".55" stop-color="#2e9a3e"/><stop offset="1" stop-color="#1d6e2a"/></linearGradient></defs>
        <path d="M${P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}Z" fill="url(#${id})" stroke="#10151f" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M3 0 Q${l * .5} -2 ${l - 5} 0" fill="none" stroke="#a6ee8a" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>`; };
    const berry = (bx, by) => `<circle cx="${bx}" cy="${by}" r="7.5" fill="#d81a2b" stroke="#10151f" stroke-width="2.4"/><circle cx="${bx - 2.4}" cy="${by - 2.6}" r="2.4" fill="#fff" opacity=".8"/><circle cx="${bx + 2}" cy="${by + 2.4}" r="1.2" fill="#6e0a14"/>`;
    return `<g class="xholly" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${leaf(-150)}${leaf(-30)}${leaf(80, 40)}${berry(-6, -4)}${berry(7, -6)}${berry(0, 7)}</g>`;
  },
  // lights for one window (w x h): along the top edge and down both sides, holly on the top corners
  forPanel(w, h) {
    const top = [], left = [], right = [], side = Math.min(h * .62, 420);
    for (let x = 40; x <= w - 40; x += 150) top.push([x, 2]); if (top[top.length - 1][0] < w - 40) top.push([w - 40, 2]);
    for (let y = 40; y <= side; y += 130) { left.push([-2, y]); right.push([w + 2, y]); }
    const svg = this.string(top, [0, -1], 62, 0) + this.string(left, [-1, 0], 64, 1) + this.string(right, [1, 0], 64, 3) + this.holly(18, 6, .9, -20) + this.holly(w - 18, 6, .9, 200);
    return `<svg class="wv xlts" style="left:0;top:0;overflow:visible" width="${w}" height="${h}">${svg}</svg>`;
  },
  // a holly cluster as an image (calendar decoration)
  hollyURI() { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -50 120 100">${this.holly(0, 0, 1.1, -10)}</svg>`); },
};
document.documentElement.style.setProperty('--holly', `url("${XL.hollyURI()}")`);
