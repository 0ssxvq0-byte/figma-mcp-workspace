s = open('src/js/10_hatch.js').read()
a = s.index("const Incubators = {"); b = s.index("};", s.index("  hide(instant) { if (!this.node) return;", a)) + 2
s = s[:a] + '''const Incubators = {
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
    return `<div class="inc ${c.state}" data-slot="${i}" style="left:${560 + i * 285}px;--rc:${RCOL[rar]};--p:${p}"><div class="inc-card">
      <div class="inc-ring"><i></i><div class="inc-art">${art}</div></div>${T(name, { fs: 26 })}<div class="inc-st">${status}</div>${btn}</div><div class="inc-tail"></div></div>`;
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
};''' + s[b:]
open('src/js/10_hatch.js', 'w').write(s)

c = open('src/css/40_hatch.css').read()
a = c.index(".inc { position: absolute;"); b = c.index(".egg-wob {")
c = c[:a] + '''.inc { position: absolute; top: 360px; width: 250px; pointer-events: auto; transform: translateY(46px) scale(.6); opacity: 0; transform-origin: 50% 100%;
  transition: transform calc(420ms / var(--spd)) cubic-bezier(.3,1.45,.5,1), opacity calc(180ms / var(--spd)); }
.inc.in { transform: none; opacity: 1; animation: incfloat calc(3.2s / var(--spd)) ease-in-out calc(500ms / var(--spd)) infinite; }
.inc:nth-child(2).in { animation-delay: calc(-1s / var(--spd)); } .inc:nth-child(3).in { animation-delay: calc(-2.1s / var(--spd)); }
@keyframes incfloat { 50% { translate: 0 -6px; } }
.inc-card { position: relative; height: 300px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 14px 14px 16px; border-radius: 20px; border: 5px solid var(--ink);
  background: linear-gradient(180deg, rgba(30,56,40,.96), rgba(16,32,24,.97)); box-shadow: 0 6px 0 var(--ink), 0 16px 30px rgba(0,0,0,.4), inset 0 3px 0 rgba(255,255,255,.1); }
.inc-tail { position: absolute; left: 50%; bottom: -17px; width: 26px; height: 26px; margin-left: -13px; transform: rotate(45deg); background: rgb(16,32,24); border-right: 5px solid var(--ink); border-bottom: 5px solid var(--ink); border-radius: 0 0 6px 0; }
.inc.ready .inc-card { box-shadow: 0 6px 0 var(--ink), 0 0 0 3px rgba(184,248,46,.6), 0 0 30px rgba(184,248,46,.45), 0 16px 30px rgba(0,0,0,.4), inset 0 3px 0 rgba(255,255,255,.1); }
/* the ring: background track + conic progress in the egg's rarity colour (full and green when ready) */
.inc-ring { position: relative; width: 138px; height: 138px; flex: none; margin-bottom: 2px; }
.inc-ring > i { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(var(--rc) calc(var(--p) * 360deg), rgba(255,255,255,.1) 0); -webkit-mask: radial-gradient(circle, transparent 57px, #000 58px); mask: radial-gradient(circle, transparent 57px, #000 58px); transition: background calc(400ms / var(--spd)); }
.inc.ready .inc-ring > i { background: conic-gradient(#8ae712 360deg, #8ae712 0); animation: ringp calc(1.1s / var(--spd)) ease-in-out infinite; }
@keyframes ringp { 50% { filter: brightness(1.4) drop-shadow(0 0 8px #b8f82e); } }
.inc.empty .inc-ring > i { background: none; -webkit-mask: none; mask: none; border: 4px dashed rgba(255,255,255,.28); }
.inc-art { position: absolute; inset: 10px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, color-mix(in srgb, var(--rc) 35%, transparent), transparent 70%); }
.inc.empty .inc-art { background: none; }
.inc-st { height: 28px; display: flex; align-items: center; }
.incbtn { height: 54px; width: 200px; margin-top: auto; position: relative; } .incbtn .content { gap: 8px; }
.inc .icon { position: relative; }
''' + c[b:]
c = c.replace(".incbtn { height: 56px; width: 220px; margin-top: 6px; }\n", "")
open('src/css/40_hatch.css', 'w').write(c)
print('ok')
