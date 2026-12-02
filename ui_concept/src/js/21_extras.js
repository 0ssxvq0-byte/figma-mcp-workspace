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
      const bulbs = Array.from({ length: 22 }, (_, i) => { const x = 40 + i * 84, y = 22 + Math.sin(i * .9) * 6 + (i % 2) * 6;
        return `<g class="xb" style="--d:${(i % 5) * .3}s"><rect x="${x - 3}" y="${y - 2}" width="6" height="6" rx="1" fill="#2f3b2f"/><ellipse cx="${x}" cy="${y + 10}" rx="7" ry="10" fill="${['#ff3b4e', '#ffd54a', '#4cd964', '#4cc9ff', '#ff7ae0'][i % 5]}"/><ellipse cx="${x - 2}" cy="${y + 6}" rx="2" ry="3.4" fill="#fff" opacity=".7"/></g>`; }).join('');
      g = html(`<div id="xgarland"><svg viewBox="0 0 1920 60" width="1920" height="60"><path d="M0 14 ${Array.from({ length: 24 }, (_, i) => `Q${i * 84 + 42} ${36 + (i % 2) * 6} ${i * 84 + 84} 18`).join(' ')}" fill="none" stroke="#1f6b2e" stroke-width="7" stroke-linecap="round"/><path d="M0 14 ${Array.from({ length: 24 }, (_, i) => `Q${i * 84 + 42} ${36 + (i % 2) * 6} ${i * 84 + 84} 18`).join(' ')}" fill="none" stroke="#3fa64a" stroke-width="3" stroke-dasharray="6 8"/>${bulbs}</svg></div>`);
      $('#hud').appendChild(g);
    }
    if (g) g.classList.toggle('on', this.on);
    if (this.on) { FX.confetti(960, 120, ['#ff3b4e', '#3fbf5a', '#ffffff', '#ffd54a'], 40, 200, .8); Notify.toast({ kind: 'gift', title: 'Merry Christmas!', sub: 'Festive theme is on', icon: 'misc/cal31', key: 'xmas' }); }
    else Notify.toast({ kind: 'info', title: 'Festive theme off', sub: 'Back to the usual look', key: 'xmas' });
    $$('[data-a="xmas"]').forEach(b => { b.classList.toggle('on', this.on); const t = b.querySelector('.t'); if (t) setT(t, this.on ? 'Turn off' : 'Turn on'); });
  },
};

// ---- 3D book rotation tester (TEMPORARY, remove before shipping) ----
// A thin CSS-3D book sits on the HUD Field Guide tile; X / Y / Z sliders rotate it (Blender-style: X = pitch, Y = spin, Z = tilt).
// "Copy" puts the values on the clipboard so they can be sent back and baked into the real icon.
const BookTest = {
  rx: 26, ry: -26, rz: 0, el: null,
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
  reset() { this.rx = 26; this.ry = -26; this.rz = 0; this.applyIcon(); try { localStorage.removeItem('bt-angle'); } catch (e) { } $$('[data-bt]').forEach(i => { i.value = this['r' + i.dataset.bt]; $('#bt-' + i.dataset.bt).textContent = i.value + '°'; }); this.apply(); },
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
