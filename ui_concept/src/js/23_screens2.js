'use strict';
// ====================================================================================================
// ROUND 28 SCREENS (functional-list screens): Driftwood 3-point shaping (Edit Tank), WalkSpeed cap (HUD),
// in-game Poll card, Loading screen, classic Cmdr button + page.
// Roblox notes are in each block. Admin-side Poll / Item picker / CMDR live in 19b_admin2.js.
// ====================================================================================================

// ---------------------------------------------------------------------------------------------
// A1  DRIFTWOOD: Fine-Tune sliders for "Custom Driftwood" + the 3-point shaping tool
// Roblox: the tool is a LocalScript: ContextActionService sink for MouseButton1, Mouse.Hit raycast against the soil part,
//   three Part markers + a Beam for the preview, one RemoteFunction ShapeDriftwood(uid, {startPos, bendPos, endPos}) (0.3 s throttle).
// ---------------------------------------------------------------------------------------------
const DW = {
  tool: null, DEF: { rot: 0, xt: 0, zt: 0, lift: 0, len: 24, arch: 20, rise: 0, thick: 140, bark: 2 },
  SL: [['rot', 'Rotation (Y turn)', -180, 180, '°'], ['xt', 'X tilt', -45, 45, '°'], ['zt', 'Z tilt', -45, 45, '°'], ['lift', 'Lift', 0, 30, ''], ['len', 'Length', 10, 40, ''], ['arch', 'Arch', -60, 100, ''], ['rise', 'Rise', -40, 100, ''], ['thick', 'Thickness', 60, 240, ''], ['bark', 'Bark tone', 1, 4, '']],
  add() {   // test sidebar: put a Custom Driftwood piece in the tank and open Fine-Tune on it
    Panels.open('edit'); if (Edit.tab !== 'tune') { Edit.tab = 'tune'; $$('[data-etab]').forEach(x => x.classList.toggle('on', x.dataset.etab === 'tune')); }
    let p = Tank.props.find(q => q.id === 'customwood');
    if (!p) { p = Tank.addProp(['customwood', 'Custom Driftwood', 'voxel/Decor_Branch', 4], .46, 0); p.dw = { ...DW.DEF }; DW.apply(p); }
    Tank.select(p.uid, true); Edit.render(true);
  },
  apply(p) {   // map the shape numbers onto the preview prop (the real game rebuilds the mesh)
    const d = p.dw; p.r = d.rot > 180 ? d.rot - 360 : d.rot; p.s = Math.max(.5, d.len / 24 * (d.thick / 140) ** .35); p.y = d.lift * 2.4;
    Tank.upd(p); const n = $(`.prop[data-uid="${p.uid}"]`); if (n) { n.dataset.bark = d.bark; n.style.setProperty('--arch', d.arch); }
  },
  augment(b) {   // called after FineTune.render: swaps the generic sliders for the driftwood set
    const p = Tank.cur; if (!p || p.id !== 'customwood' || !$('#ft-chips', b)) return; if (!p.dw) p.dw = { ...this.DEF };
    const pan = $('.ft-panel', b); pan.classList.add('dw');
    [...pan.querySelectorAll('#sl-x,#sl-y,#sl-s,#sl-r,.ft-btns')].forEach(n => n.remove());
    const wrap = html(`<div class="dw-sl">${this.SL.map(([k]) => `<div id="dw-${k}"></div>`).join('')}</div>`);
    const acts = html(`<div class="dw-top"><div class="dw-acts">${skin('green', `${PK('rotate', 30)}${T('New shape', { fs: 24 })}`, { btn: 1, cls: 'dw-btn', attrs: 'data-dw="reroll"' })}${skin('purple', `${PK('pin', 30)}${T('Place with 3 points', { fs: 24 })}`, { btn: 1, cls: 'dw-btn big', id: 'dw-3pt', attrs: 'data-dw="three"' })}</div><div class="dw-note">${T('Bark tone: 1 light to 4 dark', { fs: 17, tf: 'muted' })}</div>`);
    pan.append(acts, wrap); this.sl = {};
    for (const [k, l, mn, mx, u] of this.SL) this.sl[k] = Slider($('#dw-' + k, pan), { label: l, min: mn, max: mx, value: p.dw[k], def: this.DEF[k], unit: u, onInput: v => { p.dw[k] = v; DW.apply(p); } });
    pan.addEventListener('click', e => { const a = e.target.closest('[data-dw]'); if (!a) return; Snd.click(); if (a.dataset.dw === 'reroll') this.reroll(p); if (a.dataset.dw === 'three') this.begin(p); });
  },
  reroll(p) { const d = p.dw; d.len = Math.round(rnd(14, 34)); d.arch = Math.round(rnd(-30, 80)); d.rise = Math.round(rnd(-20, 60)); d.bark = 1 + Math.floor(Math.random() * 4); this.apply(p); ['len', 'arch', 'rise', 'bark'].forEach(k => this.sl[k].set(d[k])); FX.sparkle(...centerOf($(`.prop[data-uid="${p.uid}"]`)), 6); Notify.toast({ kind: 'ok', title: 'New shape', sub: 'The seed was re-rolled', key: 'dwr', dur: 1600 }); },
  // ---- 3-point tool ----
  begin(p) {
    if (this.tool) return; this.tool = { uid: p.uid, pts: [], busy: false };
    const ov = html(`<div id="dw3"><div class="dw3-surface"></div><svg class="dw3-svg" viewBox="0 0 800 560"><path id="dw3-curve" d="" /><polyline id="dw3-line" points=""/></svg></div>`);
    const hint = html(`<div id="dw3-hint"><div class="dw3-steps">${['Start', 'Bend', 'End'].map((s, i) => `<div class="dw3-st" data-i="${i}"><i>${i + 1}</i>${T(s, { fs: 20 })}</div>`).join('')}</div><div class="dw3-msg" id="dw3-msg"></div>${skin('red', `${T('Cancel', { fs: 24 })}`, { btn: 1, cls: 'dw3-cancel', attrs: 'data-dw3="cancel"' })}</div>`);
    $('#stage').append(ov, hint); this.msg(); requestAnimationFrame(() => { ov.classList.add('in'); hint.classList.add('in'); });
    ov.addEventListener('pointerdown', e => this.click(e)); hint.addEventListener('click', e => { if (e.target.closest('[data-dw3="cancel"]')) this.end('cancel'); });
    document.body.classList.add('dw3-on'); Snd.open();
  },
  msg(t, tone) { const m = $('#dw3-msg'); if (!m || !this.tool) return; const n = this.tool.pts.length, def = ['Click the soil to set the START.', 'Click to set the BEND (the arch).', 'Click to set the END (its height = Rise).'][n] || 'Shaping...';
    m.innerHTML = T(t || def, { fs: 25, tf: tone || 'white' }); $$('#dw3-hint .dw3-st').forEach((s, i) => { s.classList.toggle('done', i < n); s.classList.toggle('now', i === n); }); },
  click(e) {
    const T0 = this.tool; if (!T0 || T0.busy) return; const r = $('#dw3 .dw3-surface').getBoundingClientRect(), x = (e.clientX - r.left) / STAGE.scale, y = (e.clientY - r.top) / STAGE.scale;
    if (y < 424 || y > 528 || x < 14 || x > 786) { Snd.error(); this.msg('Click inside the tank', 'red'); $('#dw3-hint').classList.remove('shake'); void $('#dw3-hint').offsetWidth; $('#dw3-hint').classList.add('shake'); setTimeout(() => this.tool && this.msg(), 1300); return; }
    if (Date.now() - (T0.last || 0) < 300) return; T0.last = Date.now();   // server limit: one request every 0.3 s
    T0.pts.push([x, y]); Snd.pop(); const n = T0.pts.length, tag = ['S', 'B', 'E'][n - 1], col = ['#6ada12', '#ffc10a', '#f5173f'][n - 1];
    $('#dw3').insertAdjacentHTML('beforeend', `<div class="dw3-pin" style="left:${x}px;top:${y}px;--c:${col}"><b>${tag}</b></div>`); FX.sparkle(...centerOf($('#dw3 .dw3-pin:last-child')), 5);
    this.draw(); if (n === 3) return this.send(); this.msg();
  },
  draw() {
    const P = this.tool.pts, ln = $('#dw3-line'), cv = $('#dw3-curve'); ln.setAttribute('points', P.map(q => q.join(',')).join(' '));
    cv.setAttribute('d', P.length === 3 ? `M${P[0]} Q${P[1][0] * 2 - (P[0][0] + P[2][0]) / 2},${P[1][1] * 2 - (P[0][1] + P[2][1]) / 2} ${P[2]}` : '');
  },
  send() {
    const T0 = this.tool; T0.busy = true; this.msg('Shaping...', 'cream'); $('#dw3').classList.add('busy');
    const [a, b, c] = T0.pts, dist = Math.hypot(c[0] - a[0], c[1] - a[1]) / 20;   // 20 design px = 1 stud
    setTimeout(() => {
      if (dist < 4) { Snd.error(); Notify.toast({ kind: 'tank', title: 'Pick two points further apart', sub: 'Start and End need 4+ studs', key: 'dwerr' }); return this.end('error'); }
      const p = Tank.props.find(q => q.uid === T0.uid); if (!p) { Notify.toast({ kind: 'tank', title: 'That piece is gone' }); return this.end('error'); }
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, d = p.dw;
      d.len = clamp(Math.round(dist), 10, 40); d.arch = clamp(Math.round(-(b[1] - my) / 20 * 14 + (b[0] - mx) / 20 * 3), -60, 100); d.rise = clamp(Math.round((a[1] - c[1]) / 20 * 25), -40, 100); d.rot = Math.round(Math.atan2(c[1] - a[1], c[0] - a[0]) * 180 / Math.PI / 4) * 0;
      const inRoom = mx > 120 && mx < 700; p.x = clamp((mx + 0) / 800, .12, .88); this.apply(p);
      Object.keys(this.sl || {}).forEach(k => this.sl[k] && this.sl[k].set(d[k]));
      Snd.buy(); FX.confetti(...centerOf($(`.prop[data-uid="${p.uid}"]`)), ['#c9a46a', '#8ae712', '#fff'], 14, 120, .5);
      Notify.toast({ kind: 'ok', title: inRoom ? 'Driftwood shaped' : 'Shaped in place (no room to move it there)', sub: `Length ${d.len} · Arch ${d.arch} · Rise ${d.rise}`, key: 'dwok' }); this.end('ok');
    }, 650 / S.speed);
  },
  end(why) { const t = this.tool; if (!t) return; this.tool = null; document.body.classList.remove('dw3-on'); ['#dw3', '#dw3-hint'].forEach(s => { const n = $(s); if (n) { n.classList.remove('in'); setTimeout(() => n.remove(), 220 / S.speed); } }); if (why === 'cancel') { Snd.close(); Notify.toast({ kind: 'info', title: 'Cancelled', sub: 'Nothing was changed', key: 'dwc', dur: 1400 }); } },
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && DW.tool) { e.stopImmediatePropagation(); DW.end('cancel'); } }, true);
(() => { const r = FineTune.render.bind(FineTune), s = FineTune.sync.bind(FineTune);
  FineTune.render = function (b) { r(b); DW.augment(b); };
  FineTune.sync = function () { s(); if (DW.sl && Tank.cur && Tank.cur.id === 'customwood' && Tank.cur.dw) Object.keys(DW.sl).forEach(k => DW.sl[k] && DW.sl[k].set(Tank.cur.dw[k])); }; })();

// ---------------------------------------------------------------------------------------------
// A2  WALKSPEED CAP (HUD, under the Eggs tile). Slides in only while WalkSpeed > 30.
// Roblox: a Frame in the HUD ScreenGui; TextBox.FocusLost(enterPressed) -> RemoteEvent SetSpeedCap(number|nil); server clamps 8..2000.
// ---------------------------------------------------------------------------------------------
const WS = {
  speed: 16, cap: null, open: false,
  build() {
    $('#hud').append(html(`<div id="wscap" class="wscap"><div class="wsc-bar">${skin('red', `<i class="studs wsc-st"></i><div class="wsc-read"><i class="studs wsc-st in"></i><span>${T('SPEED', { fs: 17 })}</span><span id="wsc-num">${T('16', { fs: 34 })}</span></div><button class="wsc-tgt" id="wsc-tgt" aria-label="Set speed cap">${IMG('fluent/bullseye', 'width:44px;height:44px', 'icon')}<i class="wsc-on"></i></button>`, { cls: 'wsc-skin' })}</div>
      <div class="wsc-pop" id="wsc-pop"><i class="studs wsc-st in"></i><div class="wsc-pt">${T('SPEED CAP', { fs: 18, tf: 'gold' })}<span id="wsc-chip"></span></div><div class="wsc-row"><input id="wsc-in" inputmode="decimal" placeholder="Off" spellcheck="false" autocomplete="off" maxlength="6"><span class="wsc-unit">${T('stud/s', { fs: 16, tf: 'muted' })}</span></div><div class="wsc-hint" id="wsc-hint">${T('8-2000 · Enter · blank = Off', { fs: 14, tf: 'muted' })}</div></div></div>`));
    const i = $('#wsc-in'); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') this.submit(i.value); if (e.key === 'Escape') this.toggle(false); });
    $('#wsc-tgt').addEventListener('click', () => this.toggle(!this.open)); this.set(16, true);
  },
  toggle(on) { this.open = on; $('#wscap').classList.toggle('pop', on); Snd.tick(.7); if (on) setTimeout(() => $('#wsc-in').focus(), 120); },
  set(v, silent) { this.speed = v; const n = $('#wscap'); if (!n) return; const show = v > 30; n.classList.toggle('show', show); if (!show) this.open = false, n.classList.remove('pop'); setT($('#wsc-num .t'), String(Math.round(v))); this.paint(); if (!silent && show) Snd.tick(.6); },
  paint() { const i = $('#wsc-in'), c = $('#wsc-chip'); if (i && document.activeElement !== i) i.value = this.cap ? String(this.cap) : ''; c.innerHTML = this.cap ? T('ON', { fs: 15, tf: 'green' }) : T('OFF', { fs: 15, tf: 'muted' }); $('#wscap').classList.toggle('capped', !!this.cap); },
  submit(raw) {
    const s = String(raw).trim().toLowerCase(), n = $('#wscap');
    if (s === '' || s === 'off' || s === '0') { this.cap = null; this.paint(); Snd.close(); Notify.toast({ kind: 'info', title: 'Speed cap removed', sub: `Running at ${this.speed}`, key: 'wsc' }); this.toggle(false); return; }
    const v = Number(s); if (!isFinite(v) || v < 8 || v > 2000) { Snd.error(); n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); $('#wsc-hint').classList.add('err'); setTimeout(() => $('#wsc-hint').classList.remove('err'), 1500); $('#wsc-in').value = this.cap ? String(this.cap) : ''; return; }
    this.cap = Math.round(v); this.paint(); Snd.buy(); Notify.toast({ kind: 'ok', title: `Speed capped at ${this.cap}`, sub: this.cap < this.speed ? `You were ${this.speed}` : 'Your speed is already below it', key: 'wsc' }); this.toggle(false);
  },
};
Bus.on('init', () => WS.build());

// ---------------------------------------------------------------------------------------------
// A3  POLL CARD (player vote popup)  + the shared Poll model used by the admin Polls tab
// Roblox: ScreenGui "PollCard" (top, below the HUD buttons). RemoteEvent PollStarted/PollUpdate/PollEnded (MessagingService fan-out);
//   one vote per UserId, enforced on the server. Collapsed tab = TextButton on the right edge, MouseEnter -> reopen 10 s.
// ---------------------------------------------------------------------------------------------
const POLL_COL = ['#ff5a78', '#47d2ff', '#ffd54a', '#8af02a', '#c26bff', '#ff9a3a'];
const Poll = {
  cur: null, last: null, mode: 'none', timer: 0, hide: 0, sim: 0,
  start({ q, answers, minutes }) {
    this.end(true); const now = Date.now(); this.cur = { q, answers: answers.slice(0, 6), votes: answers.map(() => 0), voted: null, t0: now, endsAt: now + minutes * 60000, minutes };
    this.build(); this.show(Panels.cur ? 'collapsed' : 'open'); this.sim = setInterval(() => this.simulate(), 1400); this.timer = setInterval(() => this.tick(), 500); clearTimeout(this.hide); this.hide = setTimeout(() => this.collapse(), 60000 / S.speed);
    Bus.emit('poll'); Snd.toast(); return this.cur;
  },
  simulate() { const p = this.cur; if (!p) return; const i = Math.floor(Math.random() * p.answers.length); p.votes[i] += 1 + Math.floor(Math.random() * 3); this.render(); Bus.emit('poll'); },
  total() { return this.cur ? this.cur.votes.reduce((a, b) => a + b, 0) : 0; },
  vote(i) { const p = this.cur; if (!p || p.voted !== null) return; p.voted = i; p.votes[i]++; Snd.buy(); this.render(); Bus.emit('poll'); Notify.toast({ kind: 'ok', title: 'Vote counted', sub: p.answers[i], key: 'pv', dur: 1800 }); clearTimeout(this.hide); this.hide = setTimeout(() => this.collapse(), 1600 / S.speed); },
  end(silent) {
    clearInterval(this.sim); clearInterval(this.timer); clearTimeout(this.hide); const p = this.cur; this.cur = null;
    if (p) { this.last = { q: p.q, answers: p.answers, votes: p.votes.slice(), voted: p.voted, ended: Date.now() }; if (!silent) { const w = p.votes.indexOf(Math.max(...p.votes)); if (p.voted !== null) Notify.toast({ kind: 'info', title: 'Poll ended', sub: `Winner: ${p.answers[w]}`, key: 'pend' }); } }
    ['#pollcard', '#polltab'].forEach(s => { const n = $(s); if (n) { n.classList.remove('open', 'peek'); n.classList.add('gone'); setTimeout(() => n.remove(), 400); } }); this.mode = 'none'; Bus.emit('poll');
  },
  build() {
    const p = this.cur; $('#stage').append(html(`<div id="pollcard" class="pollcard"><div class="pc-h">${PK('check', 38)}${T('COMMUNITY POLL', { fs: 24, tf: 'gold' })}<span class="pc-time" id="pc-time"></span></div>
      <div class="pc-q">${T(p.q, { fs: 34, cls: 'wrap' })}</div><div class="pc-a" id="pc-a"></div>
      <div class="pc-f">${PK('globe', 26)}${T('Votes are combined across all servers', { fs: 17, tf: 'cream' })}<span class="pc-vc" id="pc-vc"></span></div><div class="pc-auto"><i id="pc-auto"></i></div></div>`),
      html(`<div id="polltab" class="polltab">${skin('purple', `${PK('check', 34)}<span class="pt-t">${T('POLL', { fs: 22 })}</span><span class="pt-n" id="pt-n"></span>`, { btn: 1 })}</div>`));
    $('#pollcard').addEventListener('click', e => { const r = e.target.closest('[data-pa]'); if (r) this.vote(+r.dataset.pa); });
    $('#polltab').addEventListener('mouseenter', () => this.peek()); $('#pollcard').addEventListener('mouseenter', () => { if (this.mode === 'peek') clearTimeout(this.hide); }); $('#pollcard').addEventListener('mouseleave', () => { if (this.mode === 'peek') { clearTimeout(this.hide); this.hide = setTimeout(() => this.collapse(), 1500 / S.speed); } });
    this.render();
  },
  render() {
    const p = this.cur, n = $('#pc-a'); if (!p || !n) return; const tot = Math.max(1, this.total());
    n.innerHTML = p.answers.map((a, i) => { const v = p.votes[i], pct = Math.round(v / tot * 100); return `<button class="pc-row ${p.voted === i ? 'mine' : ''} ${p.voted !== null ? 'locked' : ''}" data-pa="${i}" style="--c:${POLL_COL[i]};--w:${pct}%"><i class="pc-bar"></i><span class="pc-l">${T('ABCDEF'[i], { fs: 22 })}</span><span class="pc-t">${T(a, { fs: 26 })}</span><span class="pc-n">${T(fmt(v), { fs: 22 })}${T(pct + '%', { fs: 17, tf: 'muted' })}</span><span class="pc-ck">${p.voted === i ? PK('check', 30) : ''}</span></button>`; }).join('');
    $('#pc-vc').innerHTML = T(`${fmt(this.total())} votes`, { fs: 17, tf: 'gold' }); const tn = $('#pt-n'); if (tn) tn.innerHTML = T(fmt(this.total()), { fs: 16, tf: 'gold' });
  },
  tick() { const p = this.cur; if (!p) return; const left = p.endsAt - Date.now(); if (left <= 0) return this.end(); const s = Math.ceil(left / 1000), t = $('#pc-time'); if (t) t.innerHTML = T(`ends in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, { fs: 20 }); },
  show(m) { this.mode = m; const c = $('#pollcard'), t = $('#polltab'); if (!c) return; c.classList.remove('gone'); void c.offsetWidth; c.classList.toggle('open', m === 'open' || m === 'peek'); c.classList.toggle('peek', m === 'peek'); t.classList.toggle('show', m === 'collapsed'); const bar = $('#pc-auto'); if (bar && (m === 'open' || m === 'peek')) { bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; void bar.offsetWidth; bar.style.transition = `transform ${(m === 'peek' ? 10000 : (this.cur.voted === null ? 60000 : 1600)) / S.speed}ms linear`; bar.style.transform = 'scaleX(0)'; } },
  collapse() { if (!this.cur) return; this.show('collapsed'); },
  peek() { if (!this.cur || this.mode === 'open') return; this.show('peek'); clearTimeout(this.hide); this.hide = setTimeout(() => this.collapse(), 10000 / S.speed); },
};

// ---------------------------------------------------------------------------------------------
// A11  LOADING SCREEN (ReplicatedFirst). Simple and fun: tap the egg, watch it hatch as loading completes.
// Roblox: ReplicatedFirst LocalScript: ScreenGui (IgnoreGuiInset, DisplayOrder 999), ReplicatedFirst:RemoveDefaultLoadingScreen(),
//   progress = ContentProvider:PreloadAsync batches + game:IsLoaded(); on ready tween out and Destroy.
// ---------------------------------------------------------------------------------------------
const Loading = {
  STEPS: ['Planting ferns...', 'Filling the tank...', 'Waking the beetles...', 'Warming the eggs...', 'Almost ready!'],
  TIPS: ['Tip: hatching is faster when you upgrade Faster Hatching.', 'Tip: the Keeper restocks every 5 minutes.', 'Tip: Legendary creatures get their own 3D card.', 'Tip: a full Bioactivity bar boosts your income.', 'Tip: tap the egg. It likes it.'],
  taps: 0, p: 0, raf: 0,
  show(ms = 6500) {
    this.hide(true); this.taps = 0; this.p = 0;
    const el = html(`<div id="loading"><div class="ld-sky"></div><div class="ld-hills"><i></i><i></i></div><div class="ld-leaf l1"></div><div class="ld-leaf l2"></div><div class="ld-leaf l3"></div>
      <div class="ld-logo">${PK('leaf', 90)}<div>${T('BUILD A', { fs: 48, tf: 'cream' })}${T('TERRARIUM', { fs: 110 })}</div></div>
      <div class="ld-egg" id="ld-egg"><div class="ld-glow"></div>${IMG('voxel/Egg_Moss', 'width:260px;height:260px', 'icon')}<div class="ld-crack" id="ld-crack"></div></div>
      <div class="ld-taps" id="ld-taps"></div>
      <div class="ld-bar"><div class="ld-fill" id="ld-fill"></div><div class="ld-bug" id="ld-bug">${IMG('voxel/Creature_StagBeetle', 'width:96px;height:96px', 'icon')}</div></div>
      <div class="ld-row"><div id="ld-step">${T(this.STEPS[0], { fs: 34 })}</div><div id="ld-pct">${T('0%', { fs: 34, tf: 'gold' })}</div></div><div class="ld-tip" id="ld-tip">${T(this.TIPS[0], { fs: 26, tf: 'cream' })}</div></div>`);
    $('#stage').appendChild(el); void el.offsetWidth; el.classList.add('in'); $('#ld-egg').addEventListener('pointerdown', () => this.tap());
    const t0 = performance.now(); let tipI = 0, lastTip = 0;
    const step = now => { const k = clamp((now - t0) / (ms / S.speed), 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; this.set(e);
      if (now - lastTip > 2200) { lastTip = now; tipI = (tipI + 1) % this.TIPS.length; const t = $('#ld-tip'); if (t) { t.classList.remove('sw'); void t.offsetWidth; t.classList.add('sw'); t.innerHTML = T(this.TIPS[tipI], { fs: 26, tf: 'cream' }); } }
      if (k < 1) this.raf = requestAnimationFrame(step); else this.done(); }; this.raf = requestAnimationFrame(step);
  },
  set(p) { this.p = p; const f = $('#ld-fill'); if (!f) return; f.style.width = (p * 100) + '%'; $('#ld-bug').style.left = (p * 100) + '%'; setT($('#ld-pct .t'), Math.round(p * 100) + '%'); const s = this.STEPS[Math.min(this.STEPS.length - 1, Math.floor(p * this.STEPS.length))]; const st = $('#ld-step .t'); if (st && st.querySelector('.f').textContent !== s) setT(st, s); $('#ld-crack').style.setProperty('--p', p); $('#ld-egg').dataset.stage = p > .85 ? 3 : p > .55 ? 2 : p > .25 ? 1 : 0; },
  tap() { const e = $('#ld-egg'); if (!e) return; this.taps++; Snd.pop(); e.classList.remove('tap'); void e.offsetWidth; e.classList.add('tap'); const [x, y] = centerOf(e); FX.sparkle(x, y - 40, 4); const t = $('#ld-taps'); t.innerHTML = T(`Egg taps: ${this.taps}`, { fs: 28, tf: 'gold' }); t.classList.add('on'); },
  done() { const e = $('#ld-egg'); if (!e) return; e.classList.add('hatch'); const [x, y] = centerOf(e); Snd.buy(); FX.confetti(x, y, ['#8ae712', '#ffd54a', '#fff'], 36, 220, .8); setTimeout(() => this.hide(), 900 / S.speed); },
  hide(instant) { cancelAnimationFrame(this.raf); const n = $('#loading'); if (!n) return; if (instant) return n.remove(); n.classList.remove('in'); n.classList.add('out'); setTimeout(() => n.remove(), 500); },
};

// ---------------------------------------------------------------------------------------------
// B3 (player side)  CmdrUiButton + classic Cmdr page: admins only. Normal players must see no Cmdr button.
// ---------------------------------------------------------------------------------------------
const CmdrClassic = {
  on: false,
  build() { $('#hud').append(html(`<div id="cmdr-btn" class="cmdrbtn" title="Classic Cmdr (admins only)">${skin('dark', `${PK('send', 26)}${T('Cmdr', { fs: 20 })}`, { btn: 1, attrs: 'data-cmdrui="1"' })}</div>`)); $('#cmdr-btn').addEventListener('click', () => this.toggle()); },
  toggle() {
    this.on = !this.on; $('#cmdr-btn').classList.toggle('sel', this.on); let n = $('#cmdr-classic');
    if (!this.on) { if (n) { n.classList.remove('in'); setTimeout(() => n.remove(), 220); } return Snd.close(); }
    n = html(`<div id="cmdr-classic"><div class="cc-h">${PK('send', 26)}${T('Cmdr', { fs: 22 })}${T('classic console · admins only · press ` to close', { fs: 16, tf: 'muted' })}</div><div class="cc-log"><div>Cmdr 2.4: type "help" for commands.</div><div class="dim">Tip: this is the classic Cmdr page. The Beta Admin Panel has its own CMDR tab.</div></div><div class="cc-in"><span>&gt;</span><input id="cc-input" spellcheck="false" autocomplete="off" placeholder="Enter command..."></div></div>`);
    $('#stage').append(n); requestAnimationFrame(() => n.classList.add('in')); Snd.open(); const i = $('#cc-input'); i.focus();
    i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && i.value.trim()) { const l = $('#cmdr-classic .cc-log'); l.insertAdjacentHTML('beforeend', `<div class="in">&gt; ${esc(i.value)}</div><div>${i.value.trim() === 'help' ? 'Commands: give, tp, kick, ban, to, bring, respawn, clear' : 'Executed.'}</div>`); i.value = ''; l.scrollTop = l.scrollHeight; } });
  },
};
Bus.on('init', () => CmdrClassic.build());

// ---------------------------------------------------------------------------------------------
// Test sidebar section for these screens
// ---------------------------------------------------------------------------------------------
Bus.on('init', () => setTimeout(() => {
  const sb = $('#sidebar'); if (!sb) return;
  const sec = html(`<div><h2>Round 28 screens</h2><div class="grid">
    <button class="sb accent" data-r28="dw">Driftwood Fine-Tune</button><button class="sb accent" data-r28="dw3">Driftwood: 3 points</button>
    <button class="sb" data-r28="ws30">WalkSpeed 16 (hidden)</button><button class="sb" data-r28="ws80">WalkSpeed 80 (shown)</button><button class="sb" data-r28="wscap">WalkSpeed 80 + cap 50</button><button class="sb" data-r28="wserr">WalkSpeed invalid</button>
    <button class="sb accent" data-r28="poll">Poll card (open)</button><button class="sb" data-r28="pollvote">Poll: vote + collapse</button><button class="sb" data-r28="pollpeek">Poll: hover tab</button><button class="sb" data-r28="pollend">Poll: end</button>
    <button class="sb accent" data-r28="load">Loading screen</button><button class="sb" data-r28="cmdr">Cmdr classic</button></div></div>`);
  sb.append(sec);
  sec.addEventListener('click', e => { const b = e.target.closest('[data-r28]'); if (b) R28.run(b.dataset.r28); });
}, 400));
const R28 = {
  run(k) {
    if (k === 'dw') DW.add();
    if (k === 'dw3') { DW.add(); setTimeout(() => $('#dw-3pt') && $('#dw-3pt').click(), 450); }
    if (k === 'ws30') { WS.cap = null; WS.set(16); } if (k === 'ws80') { WS.set(65); } if (k === 'wscap') { WS.set(80); WS.cap = 50; WS.paint(); WS.toggle(true); }
    if (k === 'wserr') { WS.set(80); setTimeout(() => WS.submit('5000'), 400); }
    if (k === 'poll') Poll.start({ q: 'Which event should we run next?', answers: ['Server Luck x3', 'Double Income', 'Blossom Bloom', 'Snowstorm Sprint'], minutes: 5 });
    if (k === 'pollvote') { if (!Poll.cur) R28.run('poll'); setTimeout(() => Poll.vote(1), 500); }
    if (k === 'pollpeek') { if (!Poll.cur) R28.run('poll'); Poll.collapse(); setTimeout(() => Poll.peek(), 600); }
    if (k === 'pollend') Poll.end();
    if (k === 'load') Loading.show(7000); if (k === 'cmdr') CmdrClassic.toggle();
  },
};

Bus.on('panel', id => { if (id && Poll.cur && Poll.mode === 'open') Poll.collapse(); });
