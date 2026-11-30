'use strict';
// ====================================================================================================
// RELEASE: confirm dialog (Common), HOLD-TO-RELEASE (Epic and above) and bulk release (Commons).
// The hold button shakes more the longer you hold, and a white fill rises strictly INSIDE its border
// (the skin clips children to its rounded padding box). A red copy of the label lives inside the fill so
// the text stays readable on both colours.
// In Roblox: a Frame with the same UICorner, a UIGradient transparency step for the fill, and a TextLabel clipped by it.
// ====================================================================================================
const Release = {
  holdState: null,
  show(kind, sid) {
    this.sid = sid; if (Panels.cur) Panels.close(true); Incubators.hide(true);
    const bulk = kind === 'bulk';
    const sp = bulk ? null : kind === 'common' ? SPECIES.find(s => s.name === 'Garden Snail') : kind === 'epic' ? SPECIES.find(s => s.name === 'Crested Gecko') : SPECIES.find(s => s.name === 'Chameleon');
    const worth = kind === 'common' ? 45 : kind === 'epic' ? 2400 : 48000;
    const dlg = html(`<div class="dlg rel-dlg" style="width:${bulk ? 720 : 640}px">${bulk ? this.bulk() : this.single(kind, sp, worth)}</div>`);
    const ov = Overlay.show(dlg, { cls: 'rel-ovl', onHide: () => { this.stopHold(); setTimeout(() => { if (!Panels.cur && !Overlay.active) { Teleport.busy = false; if (G.area !== 'plot') Area.set('plot'); Panels.open('hub'); } }, 220 / S.speed); } });
    dlg.querySelectorAll('.stg').forEach((e, i) => e.style.setProperty('--i', i));
    Snd.open();
    dlg.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) { Snd.close(); Overlay.hide(); }
      const c = e.target.closest('[data-confirm]'); if (c) this.confirm(dlg, sp, worth, 'Release', c);
      const row = e.target.closest('.brow'); if (row) { row.classList.toggle('on'); Snd.tick(row.classList.contains('on') ? .7 : .2); this.bulkTotal(dlg); }
      const bb = e.target.closest('[data-bulk]'); if (bb) this.bulkGo(dlg);
    });
    if (!bulk && kind !== 'common') this.setupHold(dlg, sp, worth, kind === 'legendary' ? 2300 : 1400);
  },
  head(title) { return `<div class="skin red rel-head"><div class="content" style="justify-content:flex-start;padding-left:26px"><span class="dots"></span>${T(title, { fs: 54 })}</div><div class="skin dark btn rel-x" data-x="1" style="--c1:#ff4a6c;--c2:#f5173f;--c3:#c40b2c"><i class="shine"></i><div class="content">${T('X', { fs: 44 })}</div></div></div>`; },
  single(kind, sp, worth) {
    const hold = kind !== 'common', col = RCOL[sp.rar], job = JOBS[sp.job];
    return `${this.head(hold ? 'Release ' + RNAME[sp.rar] + '?' : 'Release?')}
      <div class="rel-body studs">
        <div class="rel-main stg"><div class="skin r-${sp.rar} rel-tile"><div class="glow"></div><div class="content">${IMG(sp.icon, 'width:124px;height:124px', 'icon lg rel-cr')}</div></div>
          <div class="rel-info">${T(sp.name, { fs: 50, cls: 'l' })}<div class="pills2"><span class="pill r-${sp.rar}">${T(RNAME[sp.rar].toUpperCase(), { fs: 21 })}</span><span class="pill jb">${IMG(job.icon, 'width:24px;height:24px;margin-right:4px', 'icon')}${T(job.label, { fs: 21 })}</span></div>
          <div class="worth">${T('Worth', { fs: 28, tf: 'cream' })}${IMG('voxel/Shilling', 'width:40px;height:40px')}${T(fmt(worth), { fs: 48, tf: 'gold' })}</div></div></div>
        ${hold ? `<div class="warn stg">${T(kind === 'legendary' ? 'Legendary creatures are much harder to find again.' : 'Epic creatures are harder to find again.', { fs: 24, tf: 'ink', cls: 'l wrap', st: 'width:540px;white-space:normal;line-height:1.1' })}</div>` : ''}
        <div class="rel-keep stg">${IMG('voxel/FieldGuide', 'width:38px;height:38px')}${T('Releasing keeps your Field Guide entry.', { fs: 23 })}</div>
        <div class="rel-btns stg">${skin('gray', T(hold ? 'Keep' : 'Cancel', { fs: 42 }), { btn: 1, cls: 'rbtn', attrs: 'data-x="1"' })}
          ${hold ? `<div class="holdwrap" id="holdwrap"><div class="skin red holdskin"><i class="shine"></i><div class="hfill"></div><div class="content hcont">${T('Hold to Release', { fs: 42, cls: 'hl' })}</div></div></div>`
            : skin('red', `${T('Release', { fs: 40 })}${IMG('voxel/Shilling', 'width:36px;height:36px')}${T(fmt(worth), { fs: 40, tf: 'gold' })}`, { btn: 1, cls: 'rbtn big', attrs: 'data-confirm="1"' })}</div>
        ${hold ? `<div class="hint stg">${T('Press and hold. Let go to cancel.', { fs: 20, tf: 'muted' })}</div>` : ''}
      </div>`;
  },
  bulk() {
    const rows = [['Garden Snail', 'fluent/snail', 2, 45], ['Earthworm', 'fluent/worm', 1, 40], ['Common Ant', 'fluent/ant', 3, 35], ['Isopod', 'fluent/cockroach', 1, 35], ['Ground Beetle', 'fluent/beetle', 2, 50], ['Centipede', 'fluent/bug', 1, 45]];
    return `${this.head('Release Commons')}<div class="rel-body studs"><div class="blist stg">${rows.map(([n, ic, q, v], i) => `<div class="brow ${i < 4 ? 'on' : ''}" data-v="${q * v}" data-q="${q}"><div class="chk"><svg viewBox="0 0 24 24"><path d="M4 12 L10 18 L20 6" fill="none" stroke="#0b0f1d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>${IMG(ic, 'width:50px;height:50px')}${T(n, { fs: 31, cls: 'l', st: 'flex:1' })}${T('x' + q, { fs: 26, tf: 'cream' })}${IMG('voxel/Shilling', 'width:32px;height:32px')}${T(String(q * v), { fs: 30, tf: 'gold' })}</div>`).join('')}</div>
      <div class="rel-keep stg">${IMG('voxel/FieldGuide', 'width:38px;height:38px')}${T('Releasing keeps your Field Guide entry.', { fs: 23 })}</div>
      <div class="rel-btns stg">${skin('gray', T('Cancel', { fs: 42 }), { btn: 1, cls: 'rbtn', attrs: 'data-x="1"' })}${skin('red', `<span id="btot">${T('Release 7', { fs: 38 })}</span>${IMG('voxel/Shilling', 'width:34px;height:34px')}<span id="bamt">${T('235', { fs: 38, tf: 'gold' })}</span>`, { btn: 1, cls: 'rbtn big', attrs: 'data-bulk="1"' })}</div></div>`;
  },
  bulkTotal(dlg) {
    let n = 0, v = 0; dlg.querySelectorAll('.brow.on').forEach(r => { n += +r.dataset.q; v += +r.dataset.v; });
    setT($('#btot .t', dlg), 'Release ' + n); setT($('#bamt .t', dlg), fmt(v));
    dlg.querySelector('[data-bulk]').classList.toggle('off-state', n === 0);
  },
  bulkGo(dlg) {
    if (dlg._released) return;   // one payout per batch: locked on the very first click, before the animation starts
    let n = 0, v = 0; const rows = [...dlg.querySelectorAll('.brow.on')]; rows.forEach(r => { n += +r.dataset.q; v += +r.dataset.v; });
    if (!n) { Notify.toast({ kind: 'info', title: 'Nothing selected', sub: 'Tick the creatures you want to release' }); return; }
    dlg._released = true; const b = dlg.querySelector('[data-bulk]'); b.classList.add('disabled', 'off-state'); b.removeAttribute('data-bulk'); dlg.querySelectorAll('.brow').forEach(r => r.style.pointerEvents = 'none');
    const [x, y] = centerOf(b); Snd.release(); FX.leaves(x, y, 16); FX.sparkle(x, y, 12, ['#b8f82e', '#fff']);
    rows.forEach((r, i) => setTimeout(() => { const [rx, ry] = centerOf(r); FX.leaves(rx, ry, 5); r.classList.add('gone'); }, i * 90 / S.speed));
    setTimeout(() => { Overlay.hide(); Cash.add(v); Notify.toast({ kind: 'ok', title: `Released ${n} creatures`, sub: `+${fmt(v)} Shillings · Field Guide entries kept`, icon: 'voxel/Seedling' }); HUD.setBio(G.bio + 2); }, (rows.length * 90 + 380) / S.speed);
  },
  confirm(dlg, sp, worth, kind, btn) {
    if (dlg._released) return; dlg._released = true; if (btn) { btn.classList.add('disabled', 'off-state'); btn.removeAttribute('data-confirm'); }
    const tile = dlg.querySelector('.rel-tile'), [x, y] = centerOf(tile); Snd.release();
    this.flyAway(dlg, sp, worth);
  },
  flyAway(dlg, sp, worth) {
    const tile = dlg.querySelector('.rel-cr'), [x, y] = centerOf(tile);
    FX.leaves(x, y, 18); FX.sparkle(x, y, 14, ['#b8f82e', '#ffffff', '#fff3a0']); FX.ring(x, y, '#b8f82e', 200);
    anim(tile, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px) scale(.9)', offset: .2 }, { transform: 'translateY(-210px) scale(1.5) rotate(8deg)', opacity: 0 }], { dur: 620, ease: 'in', fill: 'forwards' });
    setTimeout(() => { if (this.sid != null) { G.creatures = G.creatures.filter(x => x !== this.sid); G.holding = G.holding.filter(x => x !== this.sid); Tank.mount(); } Overlay.hide(); Cash.add(worth); Notify.toast({ kind: 'ok', title: sp.name + ' released', sub: `+${fmt(worth)} Shillings · Field Guide entry kept`, icon: sp.icon }); HUD.setBio(G.bio + 1); }, 520 / S.speed);
  },
  // ---------------- hold to release ----------------
  setupHold(dlg, sp, worth, dur) {
    const wrap = dlg.querySelector('#holdwrap'), skinEl = wrap.querySelector('.holdskin'), fill = wrap.querySelector('.hfill');
    const st = this.holdState = { p: 0, holding: false, done: false, last: 0, tick: 0, loop: null };
    const start = () => { if (st.done) return; st.holding = true; wrap.classList.add('holding'); if (!st.loop) st.loop = Loop.add(step); Snd.tick(0); };
    const stop = () => { if (!st.holding) return; st.holding = false; wrap.classList.remove('holding'); if (st.p > .08 && !st.done) { const h = dlg.querySelector('.hint'); if (h) { h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake'); } } };
    const step = (dt, now) => {
      if (st.done) return;
      st.p = st.holding ? Math.min(1, st.p + dt * 1000 / (dur / S.speed)) : Math.max(0, st.p - dt / .32);
      const p = st.p, e = p * p;
      skinEl.style.setProperty('--p', p.toFixed(4));
      // shake: tiny at first, violent near the end
      const amp = p <= 0 ? 0 : .5 + e * 7.5;
      wrap.style.transform = p > 0 ? `translate(${rnd(-amp, amp).toFixed(2)}px,${rnd(-amp, amp).toFixed(2)}px) rotate(${rnd(-amp * .12, amp * .12).toFixed(2)}deg) scale(${(1 + e * .06).toFixed(3)})` : '';
      skinEl.style.filter = p > .6 ? `brightness(${1 + (p - .6) * .8})` : '';
      if (st.holding) {
        st.tick += dt; if (st.tick > .09 - p * .04) { st.tick = 0; Snd.shake(p); Snd.tick(p); }
        if (p > .45 && Math.random() < .35 + p * .5) { const b = fill.getBoundingClientRect(), [fx, fy] = toStage(b.left + p * b.width, b.top + rnd(.1, .9) * b.height); FX.burst(fx, fy, { n: 1, col: ['#ffffff', '#ffe9ec'], shape: ['px', 'star'], speed: [40, 160], ang: [-60, 60], size: [5, 10], life: [.3, .55], g: 200, blend: 'lighter' }); }
      }
      if (st.p >= 1 && st.holding) { st.done = true; Loop.del(st.loop); this.complete(dlg, sp, worth, wrap, skinEl); }
      else if (!st.holding && st.p <= 0) { Loop.del(st.loop); st.loop = null; wrap.style.transform = ''; }
    };
    wrap.addEventListener('pointerdown', e => { wrap.setPointerCapture(e.pointerId); start(); });
    wrap.addEventListener('pointerup', stop); wrap.addEventListener('pointercancel', stop); wrap.addEventListener('lostpointercapture', stop);
    st.kd = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } };
    st.ku = e => { if (e.key === ' ' || e.key === 'Enter') stop(); };
    window.addEventListener('keydown', st.kd); window.addEventListener('keyup', st.ku);
  },
  complete(dlg, sp, worth, wrap, skinEl) {
    wrap.style.transform = ''; skinEl.style.filter = ''; skinEl.style.setProperty('--p', 1);
    const [x, y] = centerOf(wrap); Snd.boom(); Snd.release();
    FX.shards(x, y, ['#ffffff', '#ff6a7e', '#fff3a0'], 28); FX.ring(x, y, '#ffffff', 260);
    anim(wrap, [{ transform: 'scale(1.1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { dur: 360, ease: 'out', fill: 'none' });
    anim($('#flash'), [{ opacity: 0 }, { opacity: .5, offset: .2 }, { opacity: 0 }], { dur: 380, ease: 'linear', fill: 'none' });
    if (G.settings.shake) Notify.shakeScreen(6, 300);
    setTimeout(() => this.flyAway(dlg, sp, worth), 260 / S.speed);
  },
  stopHold() { const st = this.holdState; if (!st) return; if (st.loop) Loop.del(st.loop); window.removeEventListener('keydown', st.kd); window.removeEventListener('keyup', st.ku); this.holdState = null; },
};
