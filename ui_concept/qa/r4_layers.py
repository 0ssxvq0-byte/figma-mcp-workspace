def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('src/js/14_terrarium.js', [
    # stack rows: grab to reorder, x to remove; header explains it
    ("      b.innerHTML = `<div class=\"yt\"><div class=\"yt-h\">${T('YOUR TANK', { fs: 22, tf: 'cream' })}${T('top ↑', { fs: 18, tf: 'muted' })}</div><div class=\"yt-stack\">${Tank.layers.slice().reverse().map(id => { const it = TANK_ITEMS.layers.find(x => x[0] === id); return `<div class=\"yt-row\" style=\"${LAYER_CSS[id]}\" data-rm=\"${id}\">${T(it[1], { fs: 22 })}</div>`; }).join('') || `<div class=\"yt-empty\">${T('Drop a layer here', { fs: 22, tf: 'muted' })}</div>`}</div></div>",
     "      b.innerHTML = `<div class=\"yt\"><div class=\"yt-h\">${T('YOUR TANK', { fs: 22, tf: 'cream' })}${T('drag to reorder  \\u00b7  top \\u2191', { fs: 17, tf: 'muted' })}</div><div class=\"yt-stack\">${Tank.layers.slice().reverse().map(id => { const it = TANK_ITEMS.layers.find(x => x[0] === id); return `<div class=\"yt-row\" style=\"${LAYER_CSS[id]}\" data-lr=\"${id}\"><span class=\"yt-grip\"></span>${T(it[1], { fs: 22 })}<span class=\"yt-x\" data-rm=\"${id}\">${T('\\u2715', { fs: 18 })}</span></div>`; }).join('') || `<div class=\"yt-empty\">${T('Drag a layer here', { fs: 22, tf: 'muted' })}</div>`}<div class=\"yt-ph\"></div></div></div>"),
    ("    b.querySelectorAll('[data-rm]').forEach(r => r.addEventListener('click', () => { Tank.layers = Tank.layers.filter(x => x !== r.dataset.rm); Tank.renderSub(); this.render(false); Snd.close(); }));",
     "    b.querySelectorAll('[data-rm]').forEach(r => r.addEventListener('pointerdown', e => e.stopPropagation()));\n"
     "    b.querySelectorAll('[data-rm]').forEach(r => r.addEventListener('click', () => { const row = r.closest('.yt-row'); row.classList.add('gone'); Snd.close(); setTimeout(() => { Tank.layers = Tank.layers.filter(x => x !== r.dataset.rm); Tank.renderSub(); this.render(false); }, 200 / S.speed); }));\n"
     "    b.querySelectorAll('.yt-row[data-lr]').forEach(r => r.addEventListener('pointerdown', e => this.startDrag(e, r, r.dataset.lr)));"),
])

s = open('src/js/14_terrarium.js').read()
a = s.index("  startDrag(e, card) {"); b = s.index("  clickAdd(item, isLayer) {")
s = s[:a] + '''  // Drag from the item grid (or grab a row of YOUR TANK). Layers: hovering over the stack opens a gap between two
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
      requestAnimationFrame(() => { rows = [...stack.querySelectorAll('.yt-row')].filter(r => r !== card); sRect = stack.getBoundingClientRect(); centers = rows.map(r => { const q = r.getBoundingClientRect(); return q.top + q.height / 2; }); });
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
''' + s[b:]
open('src/js/14_terrarium.js', 'w').write(s)

c = open('src/css/72_terrarium.css').read()
c += '''
/* YOUR TANK stack: rows slide apart to open a gap where the dragged layer will land */
.yt-stack { position: relative; transition: padding-bottom calc(180ms / var(--spd)) var(--e-out); }
.yt-row { position: relative; gap: 10px; cursor: grab; touch-action: none; transition: margin-top calc(180ms / var(--spd)) var(--e-out), height calc(180ms / var(--spd)) var(--e-out), opacity calc(180ms / var(--spd)), filter var(--d-hover); }
.yt-row:active { cursor: grabbing; }
.yt-row.lift { height: 0; opacity: 0; border-bottom-width: 0; overflow: hidden; }
.yt-row.gone { height: 0; opacity: 0; border-bottom-width: 0; overflow: hidden; }
.yt-row.landed { animation: ylanded calc(420ms / var(--spd)) var(--e-back); }
@keyframes ylanded { 0% { filter: brightness(1.9); transform: scaleY(.6); } 100% { filter: none; transform: none; } }
.yt-grip { width: 14px; height: 16px; flex: none; opacity: .6; background: radial-gradient(circle, #fff 1.6px, transparent 2.2px) 0 0 / 7px 6px; }
.yt-x { margin-left: auto; margin-right: 8px; width: 26px; height: 26px; border-radius: 7px; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.35); border: 2px solid rgba(0,0,0,.5); opacity: 0; cursor: pointer; transition: opacity var(--d-hover), background var(--d-hover); }
.yt-row:hover .yt-x { opacity: 1; } .yt-x:hover { background: #d8203c; }
.yt-ph { position: absolute; left: 4px; right: 4px; height: 32px; border-radius: 4px; border: 3px dashed rgba(255,255,255,.85); display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; transform: scaleY(.4);
  transition: top calc(180ms / var(--spd)) var(--e-out), opacity calc(140ms / var(--spd)), transform calc(180ms / var(--spd)) var(--e-out); box-shadow: 0 0 14px rgba(184,248,46,.6); }
.yt-ph.on { opacity: .92; transform: none; }
.yt-stack.dragging { box-shadow: 0 0 0 3px rgba(184,248,46,.55); }
'''
open('src/css/72_terrarium.css', 'w').write(c)
print('ok')
