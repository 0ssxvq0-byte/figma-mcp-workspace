'use strict';
// ====================================================================================================
// TERRARIUM: the tank view (props you can drag, placeholder creatures wandering), Edit Tank (Layers / Plants / Decor /
// Backdrops with drag-and-drop), the FINE-TUNE slider overlay, and the My Terrarium hub (Creatures / Holding / Stats).
// ====================================================================================================
const TANK_ITEMS = {
  layers: [['soil', 'Soil', 'voxel/Layer_Soil'], ['filter', 'Filter', 'voxel/Layer_Filter'], ['clay', 'Clay Balls', 'voxel/Layer_ClayBalls'], ['pebbles', 'Pebbles', 'voxel/Layer_Pebbles'], ['charcoal', 'Charcoal', 'voxel/Layer_Charcoal'], ['litter', 'Leaf Litter', 'voxel/Layer_LeafLitter'], ['moss', 'Moss', 'voxel/Layer_Moss']],
  plants: [['fern', 'Fern', 'voxel/Decor_Fern', 3], ['toadstool', 'Toadstool', 'voxel/Decor_Mushroom', 2], ['seedling', 'Seedling', 'voxel/Seedling', 2]],
  decor: [['driftwood', 'Driftwood', 'voxel/Decor_Branch', 2], ['mossrock', 'Mossy Rock', 'voxel/Decor_MossyRock', 3]],
};
// Substrate layers: crisp pixel textures (one 96x24 tile per layer, repeated) + a light top edge and dark bottom edge.
const LAYER_PAL = {
  soil: ['#6b4427', '#5a371e', '#7c5232', '#4a2d17'], filter: ['#6f7e90', '#5d6b7c', '#4e5b6b', '#82909f'], clay: ['#b85a28', '#a04a1e', '#c8682f', '#8e401a'],
  pebbles: ['#7f898f', '#6a747a', '#8d979c', '#5d666b'], charcoal: ['#2c2c31', '#3a3a41', '#1f1f24', '#34343a'], litter: ['#8c5624', '#6e421a', '#a0642a', '#5e3814'], moss: ['#4a8426', '#3a6c1e', '#5a9a30', '#44792a'],
};
function layerTex(id) {
  const pal = LAYER_PAL[id], r = rngSeed(id.length * 31 + id.charCodeAt(0)), c = 6; let s = '';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) s += `<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}" fill="${pal[Math.floor(r() * pal.length)]}"/>`;
  if (id === 'clay') for (let i = 0; i < 6; i++) { const x = 8 + i * 16, y = 7 + (i % 2) * 9; s += `<circle cx="${x}" cy="${y}" r="6" fill="#e07a3c"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#f6a066"/>`; }
  if (id === 'pebbles') for (let i = 0; i < 7; i++) { const x = 2 + i * 14, y = 4 + (i % 3) * 6; s += `<rect x="${x}" y="${y}" width="11" height="8" rx="4" fill="${['#b8c0c2', '#a2abb0', '#c9cfcf'][i % 3]}"/><rect x="${x + 2}" y="${y + 1}" width="4" height="2" rx="1" fill="#e6eaea"/>`; }
  if (id === 'filter') for (let x = 0; x < 96; x += 8) s += `<rect x="${x}" y="0" width="2" height="24" fill="#9aa8b8" opacity=".55"/>`;
  if (id === 'litter') for (let i = 0; i < 8; i++) s += `<rect x="${i * 12 + 2}" y="${(i * 7) % 18}" width="7" height="4" fill="${['#d08a3a', '#b8722e', '#e0a050'][i % 3]}" transform="rotate(${(i % 2 ? 20 : -15)} ${i * 12 + 5} ${(i * 7) % 18 + 2})"/>`;
  if (id === 'moss') for (let i = 0; i < 10; i++) s += `<rect x="${i * 10 + 2}" y="${(i * 5) % 16 + 2}" width="4" height="4" fill="#7ecb46"/>`;
  if (id === 'soil') for (let i = 0; i < 6; i++) s += `<rect x="${i * 16 + 5}" y="${(i * 9) % 18 + 3}" width="3" height="3" fill="#a07048"/>`;
  // unquoted url with every risky character escaped, so it is safe inside an inline style="..." attribute
  return `url(data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='24' shape-rendering='crispEdges'>${s}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')})`;
}
const LAYER_CSS = {};
for (const id of Object.keys(LAYER_PAL)) LAYER_CSS[id] = `background:${layerTex(id)} 0 0 / 96px 24px;`;

const Tank = {
  W: 800, H: 520, GW: 772, GH: 490,
  layers: ['soil', 'filter', 'clay', 'pebbles'], bd: 'meadow', owned: new Set(['meadow', 'bog', 'dunes', 'moonlit']),
  props: [
    { uid: 1, id: 'driftwood', name: 'Driftwood', icon: 'voxel/Decor_Branch', x: 0.25, y: 4, s: 1.35, r: -6, flip: false },
    { uid: 2, id: 'fern', name: 'Fern', icon: 'voxel/Decor_Fern', x: 0.62, y: 2, s: 1.15, r: 0, flip: false },
    { uid: 3, id: 'mossrock', name: 'Mossy Rock', icon: 'voxel/Decor_MossyRock', x: 0.82, y: 0, s: 1.0, r: 4, flip: true },
    { uid: 4, id: 'toadstool', name: 'Toadstool', icon: 'voxel/Decor_Mushroom', x: 0.44, y: 0, s: .8, r: -4, flip: false },
  ],
  sel: 1, uid: 10, creatures: [], shown: false,
  subH() { return this.layers.length * 24; },
  html() {
    return `<div class="tank"><div class="tk-lid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="tk-glass" id="tk-glass"><div class="tk-bd" id="tk-bd">${sceneSVG(bdById(this.bd).pal)}</div><div class="tk-props" id="tk-props"></div><div class="tk-crit" id="tk-crit"></div>
        <div class="tk-sub" id="tk-sub"></div><div class="tk-refl"></div><div class="tk-drop" id="tk-drop"><span>${T('Release to add to your terrarium', { fs: 24 })}</span></div></div><div class="tk-base"></div></div>`;
  },
  mount() {
    const v = $('#tankview'); v.innerHTML = this.html();
    this.renderSub(); this.renderProps();
    const crit = SPECIES.filter(s => G.creatures.includes(s.id)).slice(0, 4);
    this.creatures = crit.map((s, i) => ({ s, x: rnd(.15, .85), dir: Math.random() < .5 ? -1 : 1, sp: rnd(.012, .03), t: rnd(0, 9) }));
    $('#tk-crit').innerHTML = this.creatures.map((c, i) => `<div class="tc" id="tc${i}">${IMG(c.s.icon, 'width:62px;height:62px', 'icon')}</div>`).join('');
    this.loop = this.loop || Loop.add((dt, now) => { if (!this.shown) return; this.creatures.forEach((c, i) => { c.x += c.dir * c.sp * dt; if (c.x > .92) c.dir = -1; if (c.x < .08) c.dir = 1; const n = $('#tc' + i); if (n) n.style.cssText = `left:${c.x * 100}%;bottom:${this.subH() - 6 + Math.abs(Math.sin(now * 3 + i)) * 4}px;transform:translateX(-50%) scaleX(${-c.dir})`; }); });
    v.addEventListener('pointerdown', e => this.propDown(e));
  },
  show() { this.shown = true; $('#tankview').classList.add('show'); },
  hide() { this.shown = false; $('#tankview').classList.remove('show'); },
  renderSub() { $('#tk-sub').innerHTML = this.layers.map(id => `<div class="tl-band" style="${LAYER_CSS[id]}"></div>`).join(''); $('#tk-sub').style.height = this.subH() + 'px'; },
  renderBd() { const b = $('#tk-bd'); b.innerHTML = sceneSVG(bdById(this.bd).pal); anim(b, [{ opacity: 0 }, { opacity: 1 }], { dur: 300, ease: 'out', fill: 'none' }); },
  propStyle(p) { return `left:${p.x * 100}%;bottom:${this.subH() - 10 + p.y}px;--s:${p.s};--r:${p.r}deg;--fx:${p.flip ? -1 : 1}`; },
  renderProps() {
    $('#tk-props').innerHTML = this.props.map(p => `<div class="prop ${p.uid === this.sel ? 'sel' : ''}" data-uid="${p.uid}" style="${this.propStyle(p)}">${IMG(p.icon, '', 'icon')}<i class="ring"></i></div>`).join('');
  },
  upd(p) { const n = $(`.prop[data-uid="${p.uid}"]`); if (n) { n.style.cssText = this.propStyle(p); n.classList.remove('tweak'); void n.offsetWidth; n.classList.add('tweak'); } },
  get cur() { return this.props.find(p => p.uid === this.sel); },
  select(uid, silent) {
    this.sel = uid; $$('#tk-props .prop').forEach(n => n.classList.toggle('sel', +n.dataset.uid === uid));
    if (!silent) Snd.tick(.5); FineTune.sync();
  },
  addProp(item, x = rnd(.2, .8), y = 0) {
    const p = { uid: ++this.uid, id: item[0], name: item[1], icon: item[2], x, y, s: 1, r: 0, flip: false };
    this.props.push(p); this.sel = p.uid; this.renderProps();
    const n = $(`.prop[data-uid="${p.uid}"]`); n.classList.add('drop-in'); const [px, py] = centerOf(n); Snd.pop(); FX.puff(px, py + 30, '#c9a46a', 7); FX.sparkle(px, py, 6);
    FineTune.sync(); Edit.refresh(); return p;
  },
  removeProp(uid) {
    const p = this.props.find(q => q.uid === uid); if (!p) return; const n = $(`.prop[data-uid="${uid}"]`); const [px, py] = centerOf(n);
    this.props = this.props.filter(q => q.uid !== uid); if (this.sel === uid) this.sel = this.props.length ? this.props[this.props.length - 1].uid : 0;
    n.classList.add('drop-out'); Snd.close(); FX.puff(px, py, '#ffffff', 7);
    setTimeout(() => { this.renderProps(); FineTune.sync(); Edit.refresh(); }, 180 / S.speed);
  },
  propDown(e) {
    const n = e.target.closest('.prop'); if (!n || !Panels.cur) return;
    const uid = +n.dataset.uid; this.select(uid, true); Snd.tick(.6);
    const p = this.cur, g = $('#tk-glass'), r = g.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY, ox = p.x, oy = p.y; n.classList.add('grab');
    const mv = ev => { p.x = clamp(ox + (ev.clientX - sx) / r.width * 1, .04, .96); p.y = clamp(oy - (ev.clientY - sy) / STAGE.scale * 1 * (r.width / (this.GW * STAGE.scale)), 0, 260); this.upd(p); FineTune.sync(true); };
    const up = () => { n.classList.remove('grab'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); Snd.pop(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  },
};

// ---------------------------------------------------------------------------------------------
// SLIDER component (chunky track, springy thumb, value pill, detent at the default, double-click to reset)
// ---------------------------------------------------------------------------------------------
function Slider(host, o) {
  const { label, min, max, step = 1, value, def = value, unit = '', icon, onInput } = o;
  host.innerHTML = `<div class="sl"><div class="sl-top">${icon ? IMG(icon, 'width:26px;height:26px', 'icon plain') : ''}${T(label, { fs: 24, cls: 'l' })}<span class="sl-val"><span class="t" style="--fs:24px"><span class="o">0</span><span class="f">0</span></span></span></div>
    <div class="sl-track"><div class="sl-fill"></div><i class="sl-tick" style="left:${(def - min) / (max - min) * 100}%"></i><div class="sl-thumb"><i></i><i></i><i></i></div></div></div>`;
  const track = host.querySelector('.sl-track'), fill = host.querySelector('.sl-fill'), th = host.querySelector('.sl-thumb'), val = host.querySelector('.sl-val .t');
  let v = value, last = value;
  const show = () => { const p = (v - min) / (max - min); fill.style.width = (p * 100) + '%'; th.style.left = (p * 100) + '%'; setT(val, (Number.isInteger(step) ? Math.round(v) : v.toFixed(2)) + unit); };
  const set = (nv, fire = true, snd = true) => {
    nv = clamp(Math.round(nv / step) * step, min, max);
    if (Math.abs(nv - def) <= (max - min) * .018) nv = def;       // sticky detent at the default
    if (nv === v) return; v = nv; show();
    if (snd && Math.abs(v - last) >= (max - min) * .04) { last = v; Snd.tick((v - min) / (max - min)); }
    val.parentElement.classList.remove('bump'); void val.offsetWidth; val.parentElement.classList.add('bump');
    if (v === def) { th.classList.remove('snap'); void th.offsetWidth; th.classList.add('snap'); }
    if (fire) onInput(v);
  };
  const at = e => { const r = track.getBoundingClientRect(); return min + clamp((e.clientX - r.left) / r.width, 0, 1) * (max - min); };
  drag(track, { start: e => { host.classList.add('active'); set(at(e)); }, move: e => set(at(e)), end: () => host.classList.remove('active') });
  track.addEventListener('dblclick', () => { v = NaN; set(def); Snd.pop(); });
  show();
  return { set(nv) { v = clamp(nv, min, max); last = v; show(); }, get value() { return v; } };
}

// ---------------------------------------------------------------------------------------------
// FINE-TUNE overlay: sliders for the selected prop. Toggle with the toolbar button or the T key.
// ---------------------------------------------------------------------------------------------
const FineTune = {
  sl: {},
  // rendered inside the Edit Tank panel as its own tab
  render(b) {
    if (Tank.props.length && !Tank.cur) Tank.sel = Tank.props[Tank.props.length - 1].uid;   // always have something selected so the controls work straight away
    if (!Tank.props.length) { b.innerHTML = `<div class="ft-empty">${T('Add a prop to the tank, then select it here to fine-tune it.', { fs: 24, tf: 'cream', cls: 'wrap', st: 'width:340px;white-space:normal;text-align:center' })}</div>`; return; }
    b.innerHTML = `<div class="ft-panel"><div class="ft-chips" id="ft-chips"></div><div class="ft-name" id="ft-name"></div>
      <div id="sl-x"></div><div id="sl-y"></div><div id="sl-s"></div><div id="sl-r"></div>
      <div class="ft-btns">${skin('green', `${FI.rotate(30)}${T('Flip', { fs: 26 })}`, { btn: 1, cls: 'ft-btn', attrs: 'data-ft="flip"' })}${skin('green', T('Reset', { fs: 26 }), { btn: 1, cls: 'ft-btn', attrs: 'data-ft="reset"' })}${skin('red', FI.trash(32), { btn: 1, cls: 'ft-btn sm', attrs: 'data-ft="del"' })}</div></div>`;
    const upd = k => v => { const p = Tank.cur; if (!p) return; if (k === 'x') p.x = .05 + (v + 100) / 200 * .9; if (k === 'y') p.y = v * 2.4; if (k === 's') p.s = v / 100; if (k === 'r') p.r = v; Tank.upd(p); };
    this.sl.x = Slider($('#sl-x', b), { label: 'Position', min: -100, max: 100, value: 0, def: 0, onInput: upd('x') });
    this.sl.y = Slider($('#sl-y', b), { label: 'Height', min: 0, max: 100, value: 0, def: 0, unit: '%', onInput: upd('y') });
    this.sl.s = Slider($('#sl-s', b), { label: 'Scale', min: 40, max: 220, value: 100, def: 100, unit: '%', onInput: upd('s') });
    this.sl.r = Slider($('#sl-r', b), { label: 'Rotation', min: -180, max: 180, value: 0, def: 0, unit: '°', onInput: upd('r') });
    b.onclick = e => {
      const f = e.target.closest('[data-ft]'); if (f) { Snd.click(); const p = Tank.cur, a = f.dataset.ft;
        if (a === 'flip' && p) { p.flip = !p.flip; Tank.upd(p); }
        if (p && (a === 'rm' || a === 'rp')) { p.r = ((p.r + (a === 'rp' ? 45 : -45) + 540) % 360) - 180; Tank.upd(p); this.sync(); }
        if (p && (a === 'sm' || a === 'sp')) { p.s = clamp(p.s + (a === 'sp' ? .15 : -.15), .4, 2.2); Tank.upd(p); this.sync(); }
        if (a === 'del' && p) { Tank.removeProp(p.uid); }
        if (a === 'reset' && p) { Object.assign(p, { y: 0, s: 1, r: 0, flip: false }); Tank.upd(p); this.sync(); FX.sparkle(...centerOf($(`.prop[data-uid="${p.uid}"]`)), 6); } return; }
      const c = e.target.closest('[data-pu]'); if (c) Tank.select(+c.dataset.pu);
    };
    this.sync();
  },
  sync() {
    if (Panels.cur !== 'edit' || Edit.tab !== 'tune') return;
    if (!$('#sl-x')) { Edit.render(false); return; }
    const p = Tank.cur; if (!p) return;
    $('#ft-chips').innerHTML = Tank.props.map(q => `<div class="ftc ${q.uid === Tank.sel ? 'on' : ''}" data-pu="${q.uid}">${IMG(q.icon, 'width:40px;height:40px')}</div>`).join('');
    setT($('#ft-name .t') || (($('#ft-name').innerHTML = T(p.name, { fs: 30 })), $('#ft-name .t')), p.name);
    this.sl.x.set((p.x - .05) / .9 * 200 - 100); this.sl.y.set(p.y / 2.4); this.sl.s.set(p.s * 100); this.sl.r.set(p.r);
  },
};
document.addEventListener('keydown', e => { if ((e.key === 't' || e.key === 'T') && Panels.cur === 'edit' && !e.target.closest('input')) { Edit.tab = 'tune'; $$('[data-etab]').forEach(x => x.classList.toggle('on', x.dataset.etab === 'tune')); Edit.render(true); } });

// ---------------------------------------------------------------------------------------------
// EDIT TANK panel (right side)
// ---------------------------------------------------------------------------------------------
const Edit = {
  tab: 'layers',
  def: {
    id: 'edit', dock: 'side', color: 'green', title: 'Edit Tank', icon: 'voxel/Terrarium', left: 1432, top: 130, w: 480, h: 840, dim: false, hud: 'tab-base', body: 'edit-open', dimHud: false, titleSize: 38, closeTo: 'hub',
    build() { return `<div class="edit-tabs stg">${[['layers', 'Layers'], ['plants', 'Plants'], ['decor', 'Decor'], ['backdrops', 'Backdrops'], ['tune', 'Fine-Tune']].map(([t, l]) => skin('green', T(l, { fs: 17 }), { btn: 1, cls: 'tab' + (t === 'layers' ? ' on' : ''), attrs: `data-etab="${t}"` })).join('')}</div>
      <div id="edit-body" class="stg"></div>
      <div class="edit-tools stg">${skin('green', FI.rotate(40), { btn: 1, cls: 'etool', attrs: 'data-etool="rot" title="Rotate"' })}${skin('red', FI.trash(40), { btn: 1, cls: 'etool', attrs: 'data-etool="del" title="Remove"' })}${skin('green', T('DONE', { fs: 38 }), { btn: 1, cls: 'edone', attrs: 'data-close="1"' })}</div>`; },
    init(n) {
      n.addEventListener('click', e => {
        const t = e.target.closest('[data-etab]'); if (t) { Snd.tab(); Edit.tab = t.dataset.etab; n.querySelectorAll('[data-etab]').forEach(x => x.classList.toggle('on', x === t)); Edit.render(true); return; }
        const tl = e.target.closest('[data-etool]'); if (tl) { Snd.click(); const k = tl.dataset.etool, p = Tank.cur;
          if (k === 'rot' && p) { p.r = (p.r + 45 + 180) % 360 - 180; Tank.upd(p); FineTune.sync(); } if (k === 'del' && p) Tank.removeProp(p.uid); return; }
      });
    },
    onOpen(n) { Edit.tab = 'layers'; n.querySelectorAll('[data-etab]').forEach(x => x.classList.toggle('on', x.dataset.etab === 'layers')); Tank.show(); Edit.render(true); },
    onClose() { },
  },
  has(id) { return Tank.props.some(p => p.id === id); },
  refresh() { if (Panels.cur === 'edit') this.render(false); },
  render(animate) {
    const b = $('#edit-body'); if (!b) return;
    if (this.tab === 'layers') {
      b.innerHTML = `<div class="yt"><div class="yt-h">${T('YOUR TANK', { fs: 22, tf: 'cream' })}${T('drag to reorder  \u00b7  top \u2191', { fs: 17, tf: 'muted' })}</div><div class="yt-stack">${Tank.layers.slice().reverse().map(id => { const it = TANK_ITEMS.layers.find(x => x[0] === id); return `<div class="yt-row" style="${LAYER_CSS[id]}" data-lr="${id}"><span class="yt-grip"></span>${T(it[1], { fs: 22 })}<span class="yt-x" data-rm="${id}">${T('\u2715', { fs: 18 })}</span></div>`; }).join('') || `<div class="yt-empty">${T('Drag a layer here', { fs: 22, tf: 'muted' })}</div>`}<div class="yt-ph"></div></div></div>
        <div class="egrid scroll">${TANK_ITEMS.layers.map(it => this.card(it, Tank.layers.includes(it[0]))).join('')}</div>`;
    } else if (this.tab === 'tune') { FineTune.render(b);
      // same entrance as the other tabs: each block of the Fine-Tune panel springs in, one after another
      if (animate) b.querySelectorAll('.ft-panel > *, .ft-empty, .ft-chips > *').forEach((e, i) => { e.classList.add('rin'); e.style.animationDelay = (i * 45 / S.speed + 60 / S.speed) + 'ms'; });
      this.bindDrag(); return;
    } else if (this.tab === 'backdrops') {
      b.innerHTML = `<div class="bdnow"><div class="bdnow-img">${sceneSVG(bdById(Tank.bd).pal)}</div><div class="bdn-t">${T('Equipped', { fs: 18, tf: 'muted', cls: 'l' })}${T(bdById(Tank.bd).name.replace(' Backdrop', ''), { fs: 28, cls: 'l' })}</div></div>
        <div class="egrid scroll bd">${BACKDROPS.map(bd => { const own = Tank.owned.has(bd.id), eq = Tank.bd === bd.id;
          return `<div class="ecard bdc ${own ? '' : 'locked'} ${eq ? 'eq' : ''}" data-bd="${bd.id}"><div class="bdthumb2">${sceneSVG(bd.pal)}<span class="pill r-${bd.rar} bdp">${T(RNAME[bd.rar].toUpperCase(), { fs: 13 })}</span>${own ? '' : `<div class="bdlock">${FI.lock(40)}</div>`}</div>${T(bd.name.replace(' Backdrop', ''), { fs: 22 })}
          ${own ? skin(eq ? 'gray' : 'green', T(eq ? 'Equipped' : 'Equip', { fs: 20 }), { btn: !eq, cls: 'ebtn' }) : skin('blue', T('Demo', { fs: 20 }), { btn: 1, cls: 'ebtn', attrs: 'data-edemo="1"' })}</div>`; }).join('')}</div>`;
    } else {
      const list = TANK_ITEMS[this.tab];
      b.innerHTML = `<div class="egrid scroll full">${list.map(it => this.card(it, this.has(it[0]))).join('')}</div>${T('Drag an item into the tank, or click to add. Select a prop in the tank to fine-tune it.', { fs: 19, tf: 'cream', cls: 'wrap', st: 'width:370px;white-space:normal;margin:6px auto 0;display:block' })}`;
    }
    if (animate) b.querySelectorAll('.ecard,.yt').forEach((e, i) => { e.classList.add('rin'); e.style.animationDelay = (i * 35 / S.speed + 80 / S.speed) + 'ms'; });
    this.bindDrag();
  },
  card(it, inTank) { return `<div class="ecard ${inTank ? 'in' : ''}" data-it="${it[0]}"><div class="skin r-common ecsk"><div class="content">${IMG(it[2], 'width:84px;height:84px;position:relative', 'icon lg')}${inTank ? `<div class="intank">${T('IN TANK', { fs: 15 })}</div>` : ''}${it[3] ? `<div class="ecnt">${T('x' + it[3], { fs: 20 })}</div>` : ''}</div></div>${T(it[1], { fs: 22 })}</div>`; },
  bindDrag() {
    const b = $('#edit-body');
    b.querySelectorAll('.ecard[data-it]').forEach(c => c.addEventListener('pointerdown', e => this.startDrag(e, c)));
    b.querySelectorAll('[data-rm]').forEach(r => r.addEventListener('pointerdown', e => e.stopPropagation()));
    b.querySelectorAll('[data-rm]').forEach(r => r.addEventListener('click', () => { const row = r.closest('.yt-row'); row.classList.add('gone'); Snd.close(); setTimeout(() => { Tank.layers = Tank.layers.filter(x => x !== r.dataset.rm); Tank.renderSub(); this.render(false); }, 200 / S.speed); }));
    b.querySelectorAll('.yt-row[data-lr]').forEach(r => r.addEventListener('pointerdown', e => this.startDrag(e, r, r.dataset.lr)));
    b.querySelectorAll('[data-bd]').forEach(c => c.addEventListener('click', () => { const id = c.dataset.bd; if (!Tank.owned.has(id)) { Demo.start(id); return; } Tank.bd = id; Tank.renderBd(); Snd.pop(); this.render(false); }));
  },
  // Drag from the item grid (or grab a row of YOUR TANK). Layers: hovering over the stack opens a gap between two
  // layers (or above the top one) that follows the pointer; dropping there inserts it. Props/layers can also go on the tank.
  startDrag(e, card, fromRow) {
    const id = fromRow || card.dataset.it, all = [...TANK_ITEMS.layers, ...TANK_ITEMS.plants, ...TANK_ITEMS.decor], item = all.find(x => x[0] === id), isLayer = !!fromRow || this.tab === 'layers';
    const sx = e.clientX, sy = e.clientY; let ghost = null, over = false, gap = -1; const g = $('#tk-glass'), drop = $('#tk-drop');
    const stack = isLayer ? $('#edit-body .yt-stack') : null, ph = stack && stack.querySelector('.yt-ph');
    let rows = [], centers = [], sRect = null;
    const begin = () => {
      ghost = html(`<div class="ghost">${IMG(item[2], 'width:96px;height:96px', 'icon lg')}</div>`); $('#overlays').appendChild(ghost); drop.classList.add('on'); Snd.pop();
      if (!stack) return;
      if (fromRow) card.classList.add('lift');   // the grabbed row folds away while you carry it
      stack.classList.add('dragging'); ph.setAttribute('style', LAYER_CSS[id]); ph.innerHTML = T(item[1], { fs: 20 });
      rows = [...stack.querySelectorAll('.yt-row')].filter(r => r !== card); sRect = stack.getBoundingClientRect(); const top = sRect.top + 4 * STAGE.scale; centers = rows.map((r, i) => top + (i * 34 + 17) * STAGE.scale);
    };
    const setGap = k => {
      if (k === gap) return; gap = k; if (k >= 0) Snd.tick(.3 + k * .08);
      const ROW = 34 * STAGE.scale; let y = 0;
      rows.forEach((r, i) => { r.style.marginTop = i === k ? '38px' : '0px'; });
      if (k < 0) { ph.classList.remove('on'); stack.style.paddingBottom = '0px'; return; }
      stack.style.paddingBottom = k === rows.length ? '38px' : '0px';
      y = k * 34; ph.style.top = (y + 2) + 'px'; ph.classList.add('on');
    };
    const mv = ev => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) begin();
      if (!ghost) return; const [x, y] = toStage(ev.clientX, ev.clientY); ghost.style.transform = `translate(${x - 48}px,${y - 60}px) rotate(${(x - toStage(sx, sy)[0]) * .04}deg)`;
      if (stack && sRect) {
        const pad = 46 * STAGE.scale, inStack = ev.clientX > sRect.left - pad && ev.clientX < sRect.right + pad && ev.clientY > sRect.top - pad && ev.clientY < sRect.bottom + pad;
        setGap(inStack ? centers.filter(c => c < ev.clientY).length : -1);
      }
      const r = g.getBoundingClientRect(); over = gap < 0 && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; drop.classList.toggle('over', over);
    };
    const up = ev => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); drop.classList.remove('on', 'over');
      if (!ghost) { if (!fromRow) this.clickAdd(item, isLayer); return; }
      ghost.remove();
      if (stack && gap >= 0) {
        // the gap is counted from the TOP of the visual stack; Tank.layers is stored bottom -> top
        const rest = Tank.layers.filter(x => x !== id), at = rest.length - gap;
        if (!rest.includes(id) && Tank.layers.length >= 7 && !Tank.layers.includes(id)) { Notify.toast({ kind: 'tank', title: 'Layer limit reached', sub: 'Remove a layer first', key: 'll' }); this.render(false); return; }
        Tank.layers = rest; Tank.layers.splice(clamp(at, 0, rest.length), 0, id); Snd.pop(); Tank.renderSub(); this.render(false);
        const nr = $(`#edit-body .yt-row[data-lr="${id}"]`); if (nr) nr.classList.add('landed');
        const [x2, y2] = centerOf($('#tk-sub')); FX.puff(x2, y2 - 10, '#c9a46a', 6); return;
      }
      if (over) { const r = g.getBoundingClientRect(); isLayer ? this.addLayer(id, Math.round(((r.bottom - ev.clientY) / STAGE.scale - 14) / 24)) : Tank.addProp(item, clamp((ev.clientX - r.left) / r.width, .08, .92), 0); return; }
      if (stack) { stack.classList.remove('dragging'); setGap(-1); card.classList.remove('lift'); }
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  },
  clickAdd(item, isLayer) {
    if (isLayer) { Tank.layers.includes(item[0]) ? (Tank.layers = Tank.layers.filter(x => x !== item[0]), Snd.close()) : this.addLayer(item[0]); Tank.renderSub(); this.render(false); return; }
    const ex = Tank.props.find(p => p.id === item[0]); ex ? Tank.removeProp(ex.uid) : Tank.addProp(item);
  },
  addLayer(id, at) { if (Tank.layers.includes(id)) Tank.layers = Tank.layers.filter(x => x !== id); else if (Tank.layers.length >= 7) { Notify.toast({ kind: 'tank', title: 'Layer limit reached', sub: 'Remove a layer first', key: 'll' }); return; } at = at == null ? Tank.layers.length : clamp(at, 0, Tank.layers.length); Tank.layers.splice(at, 0, id); Snd.pop(); Tank.renderSub(); this.render(false); const [x, y] = centerOf($('#tk-sub')); FX.puff(x, y - 10, '#c9a46a', 6); },
};

// ---------------------------------------------------------------------------------------------
// MY TERRARIUM hub (right side): Creatures / Holding / Stats
// ---------------------------------------------------------------------------------------------
const Hub = {
  tab: 'creatures', cap: 8,
  def: {
    id: 'hub', dock: 'hub', color: 'blue', title: 'My Terrarium', icon: 'voxel/Terrarium', left: 1244, top: 150, w: 668, h: 740, dim: false, hud: 'tab-base', body: 'hub-open', titleSize: 52,
    build() { return `<div class="hub-tabs stg">${[['creatures', 'Creatures'], ['holding', 'Holding'], ['decor', 'Decor'], ['stats', 'Stats']].map(([t, l]) => skin('blue', T(l, { fs: 25 }) + (t === 'holding' ? '<span class="cbadge" id="hold-badge"></span>' : ''), { btn: 1, cls: 'tab' + (t === 'creatures' ? ' on' : ''), attrs: `data-htab="${t}"` })).join('')}</div>
      <div id="hub-body" class="stg"></div><div class="hub-foot stg" id="hub-foot"></div>`; },
    init(n) {
      n.addEventListener('click', e => {
        const t = e.target.closest('[data-htab]'); if (t) { Snd.tab(); if (t.dataset.htab === 'decor') { Panels.open('edit'); return; } Hub.tab = t.dataset.htab; n.querySelectorAll('[data-htab]').forEach(x => x.classList.toggle('on', x === t)); Hub.render(true); return; }
        const r = e.target.closest('[data-rel]'); if (r) { const s = SPECIES[+r.dataset.rel]; Release.show(['epic', 'legendary', 'mythic'].includes(s.rar) ? (s.rar === 'epic' ? 'epic' : 'legendary') : 'common', +r.dataset.rel); return; }
        const m = e.target.closest('[data-mv]'); if (m) { Hub.move(+m.dataset.mv, m.dataset.dir); return; }
        if (e.target.closest('[data-bulk-open]')) { Release.show('bulk'); return; }
        if (e.target.closest('[data-upg]')) { Panels.open('upgrades'); return; }
      });
    },
    onOpen() { Tank.show(); Hub.render(true); }, onClose() { Tank.hide(); },
  },
  render(animate) {
    const b = $('#hub-body'), f = $('#hub-foot'); if (!b) return;
    const row = (sid, mode) => { const s = SPECIES[sid], job = JOBS[s.job], full = G.creatures.length >= this.cap;
      return `<div class="crow"><div class="skin r-${s.rar} crt"><div class="content">${IMG(s.icon, 'width:62px;height:62px', 'icon')}</div></div><div class="cinfo">${T(s.name, { fs: 29, cls: 'l' })}<div class="cp"><span class="pill r-${s.rar}">${T(RNAME[s.rar].toUpperCase(), { fs: 15 })}</span><span class="pill jb">${IMG(job.icon, 'width:20px;height:20px;margin-right:3px', 'icon')}${T(job.label, { fs: 15 })}</span></div></div>
        ${mode === 'hold' ? skin(full ? 'gray' : 'green', T('To Tank', { fs: 20 }), { btn: !full, cls: 'rbn' + (full ? ' disabled' : ''), attrs: full ? '' : `data-mv="${sid}" data-dir="tank"` }) : skin('dark', T('Hold', { fs: 20 }), { btn: 1, cls: 'rbn', attrs: `data-mv="${sid}" data-dir="hold"` })}
        ${skin('red', T('Release', { fs: 20 }), { btn: 1, cls: 'rbn', attrs: `data-rel="${sid}"` })}</div>`; };
    $('#hold-badge').textContent = G.holding.length; $('#hold-badge').style.display = G.holding.length ? 'flex' : 'none';
    if (this.tab === 'creatures') {
      b.innerHTML = `<div class="hcap">${T('Creatures', { fs: 26, tf: 'cream' })}<div class="bar green-fill" style="width:220px;height:30px"><div class="fill" style="--p:${G.creatures.length / this.cap * 100}%"></div><div class="content" style="justify-content:center">${T(G.creatures.length + ' / ' + this.cap, { fs: 20 })}</div></div></div><div class="clist scroll">${G.creatures.map(id => row(id, 'tank')).join('')}</div>`;
      f.innerHTML = `${skin('green', T('Upgrade Tank', { fs: 28 }), { btn: 1, cls: 'fbtn', attrs: 'data-upg="1"' })}${skin('red', T('Release Commons', { fs: 28 }), { btn: 1, cls: 'fbtn', attrs: 'data-bulk-open="1"' })}`;
    } else if (this.tab === 'holding') {
      b.innerHTML = `<div class="hnote">${IMG('pk/clock', 'width:34px;height:34px', 'icon plain')}${T('These creatures are waiting for room. Move them into your tank when there is space.', { fs: 21, tf: 'ink', cls: 'l wrap', st: 'width:500px;white-space:normal' })}</div><div class="clist scroll short">${G.holding.map(id => row(id, 'hold')).join('') || T('Nothing waiting. Nice and tidy!', { fs: 26, tf: 'muted' })}</div>`;
      f.innerHTML = `${skin('green', T('Upgrade Tank', { fs: 28 }), { btn: 1, cls: 'fbtn', attrs: 'data-upg="1"' })}${skin('red', T('Release Commons', { fs: 28 }), { btn: 1, cls: 'fbtn', attrs: 'data-bulk-open="1"' })}`;
    } else {
      const tiles = [['Plants', IMG('voxel/Decor_Fern', 'width:50px;height:50px'), 82, 'green'], ['Decor', IMG('voxel/Decor_MossyRock', 'width:50px;height:50px'), 54, 'gold'], ['Variety', IMG('voxel/Creature_StagBeetle', 'width:50px;height:50px'), 71, 'green'], ['Humidity', FI.drop(46), 38, 'blue']];
      const C = 2 * Math.PI * 78, pct = G.bio / G.bioMax;
      b.innerHTML = `<div class="st-top zone"><div class="gauge"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#0b0f1d" stroke-width="30"/><circle cx="100" cy="100" r="78" fill="none" stroke="#243a2c" stroke-width="20"/>
          <circle cx="100" cy="100" r="78" fill="none" stroke="url(#gg)" stroke-width="20" stroke-linecap="round" stroke-dasharray="${C * pct} ${C}" transform="rotate(-90 100 100)"/><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8ff6a"/><stop offset="1" stop-color="#4cb81f"/></linearGradient></defs></svg>
          <div class="gnum">${T(String(Math.round(G.bio)), { fs: 78 })}${T('of ' + G.bioMax, { fs: 22, tf: 'cream' })}</div></div>
        <div class="st-r">${T('Bioactivity', { fs: 34, cls: 'l' })}<span class="zchip">${T('THRIVING', { fs: 22, tf: 'green' })}</span>${T('Your terrarium is in a healthy zone. Add more variety to reach Flourishing.', { fs: 19, tf: 'cream', cls: 'l wrap', st: 'width:300px;white-space:normal;line-height:1.1' })}
          <div class="inc3">${T('Income', { fs: 20, tf: 'cream' })}${T(G.income.toFixed(2) + 'x', { fs: 36, tf: 'gold' })}</div></div></div>
        <div class="st-grid">${tiles.map(([n, ic, v, c], i) => `<div class="st-tile stg" style="--i:${i}">${ic}<div class="st-tt">${T(n, { fs: 26, cls: 'l' })}<div class="bar ${c === 'green' ? 'green-fill' : c === 'blue' ? 'blue-fill' : ''}" style="height:20px"><div class="fill" style="--p:${v}%"></div></div></div>${T(v + '%', { fs: 30, tf: c === 'blue' ? 'blue' : 'gold' })}</div>`).join('')}</div>`;
      f.innerHTML = skin('green', T('Edit Tank', { fs: 30 }), { btn: 1, cls: 'fbtn wide2', attrs: 'data-htab-open="1"' });
      f.querySelector('.fbtn').addEventListener('click', () => Panels.open('edit'));
    }
    if (animate) b.querySelectorAll('.crow,.st-tile,.zone,.hnote').forEach((e, i) => { e.classList.add('rin'); e.style.animationDelay = (i * 40 / S.speed + 80 / S.speed) + 'ms'; });
    if (this.tab === 'stats' && animate) this.buildUp(b);
  },
  // Stats: the ring sweeps round, the bars fill and every number counts up from 0 (staggered, like Settings)
  buildUp(b) {
    const ring = b.querySelector('.gauge circle:nth-of-type(3)'), C = 2 * Math.PI * 78, target = ring && ring.getAttribute('stroke-dasharray');
    if (ring) { ring.style.transition = 'none'; ring.setAttribute('stroke-dasharray', `0 ${C}`); void ring.getBoundingClientRect(); ring.style.transition = `stroke-dasharray ${900 / S.speed}ms cubic-bezier(.2,.9,.25,1) ${120 / S.speed}ms`; requestAnimationFrame(() => ring.setAttribute('stroke-dasharray', target)); }
    const gn = b.querySelector('.gnum .t'); if (gn) { const to = Math.round(G.bio); setT(gn, '0'); setTimeout(() => countTo(gn, 0, to, 900, v => String(Math.round(v))), 120 / S.speed); }
    const inc = b.querySelector('.inc3 .t:last-child'); if (inc) { setT(inc, '0.00x'); setTimeout(() => countTo(inc, 0, 1.07, 900, v => v.toFixed(2) + 'x'), 260 / S.speed); }
    b.querySelectorAll('.st-tile').forEach((t, i) => {
      const f = t.querySelector('.fill'), to = parseFloat(f.style.getPropertyValue('--p')), pc = [...t.querySelectorAll('.t')].pop();
      f.style.transition = 'none'; f.style.setProperty('--p', '0%'); void f.offsetWidth;
      setTimeout(() => { f.style.transition = ''; f.style.setProperty('--p', to + '%'); if (pc) countTo(pc, 0, to, 760, v => Math.round(v) + '%'); }, (200 + i * 110) / S.speed);
    });
  },
  move(sid, dir) {
    if (dir === 'hold') { G.creatures = G.creatures.filter(x => x !== sid); G.holding.push(sid); Notify.toast({ kind: 'info', title: SPECIES[sid].name + ' moved to Holding', icon: SPECIES[sid].icon, key: 'mv' }); }
    else { G.holding = G.holding.filter(x => x !== sid); G.creatures.push(sid); Notify.toast({ kind: 'ok', title: SPECIES[sid].name + ' is in your tank', icon: SPECIES[sid].icon, key: 'mv' }); }
    Snd.pop(); this.render(false); Tank.mount();
  },
};
Panels.register(Hub.def); Panels.register(Edit.def);
Bus.on('init', () => { G.creatures = []; G.holding = []; Tank.mount(); });   // round 24: empty for a new player
