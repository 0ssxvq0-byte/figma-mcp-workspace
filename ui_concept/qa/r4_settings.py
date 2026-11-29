def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:100]); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('src/js/15_screens.js', [
    # remove Credits
    ("${skin('gray', T('Credits', { fs: 30 }), { btn: 1, cls: 'redeem cr', attrs: 'data-credits=\"1\"' })}", ""),
    ("        if (e.target.closest('[data-credits]')) { Snd.click(); Notify.toast({ kind: 'info', title: 'Credits', sub: 'Made with love by the Build a Terrarium team', key: 'cr' }); }\n", ""),
    # PvP: one notification that flips between Enabled / Disabled instead of stacking
    ("if (k === 'pvp') Notify.toast({ kind: G.settings.pvp ? 'tank' : 'ok', title: G.settings.pvp ? 'PvP enabled' : 'PvP disabled', sub: G.settings.pvp ? 'Other players can fight you in the Wilds' : 'You are safe from other players', key: 'pvp' }); return; }",
     "if (k === 'pvp') Notify.toast({ kind: G.settings.pvp ? 'pvp' : 'safe', title: G.settings.pvp ? 'PvP Enabled' : 'PvP Disabled', sub: G.settings.pvp ? 'Other players can fight you in the Wilds' : 'You are safe from other players', key: 'pvp', replace: true }); return; }"),
    # open: always scrolled to the top, then a smooth cascade (rows fade up one by one, sliders fill and count up)
    ("      const inp = n.querySelector('#code-in');",
     "      n.querySelectorAll('.set-col').forEach((col, c) => [...col.children].forEach((r, j) => r.style.setProperty('--i', j + c * .5)));\n      const inp = n.querySelector('#code-in');"),
    ("    init(n) {\n      MiniSlider(n.querySelector('#ms-music')",
     "    onOpen(n) {\n      const sc = n.querySelector('#set-scroll'); sc.scrollTop = 0;\n      $('#code-res').className = 'cres';\n      n.querySelectorAll('.ms-host, .st-host').forEach(h => h._intro && h._intro());\n    },\n    init(n) {\n      MiniSlider(n.querySelector('#ms-music')"),
    # code result lives inside the menu: a centred bubble right above the code bar
    ("const show = (cls, txt) => { res.className = 'cres show ' + cls; res.innerHTML = (cls === 'good' ? FI.check(26) : FI.warn(26)) + T(txt, { fs: 22, tf: cls === 'good' ? 'green' : 'red' }); anim(res, [{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { dur: 240, ease: 'back', fill: 'none' }); };",
     "const show = (cls, txt) => { clearTimeout(this._rt); res.className = 'cres show ' + cls; res.innerHTML = (cls === 'good' ? FI.check(30) : FI.warn(30)) + T(txt, { fs: 24, tf: cls === 'good' ? 'green' : 'white' }); anim(res, [{ transform: 'translate(-50%, 10px) scale(.9)', opacity: 0 }, { transform: 'translate(-50%, 0)', opacity: 1 }], { dur: 260, ease: 'back', fill: 'none' }); this._rt = setTimeout(() => res.classList.remove('show'), 2600 / S.speed); };"),
    # sliders: an intro that sweeps the fill from 0 and counts the % up (used when Settings opens)
    ("  drag(t, { start: e => { host.classList.add('active'); set(at(e)); }, move: e => set(at(e)), end: () => host.classList.remove('active') }); show();\n}",
     "  drag(t, { start: e => { host.classList.add('active'); set(at(e)); }, move: e => set(at(e)), end: () => host.classList.remove('active') }); show();\n"
     "  host._intro = () => { const target = cur, row = host.closest('.stg'), delay = (parseFloat(row && row.style.getPropertyValue('--i')) || 0) * 55 + 160; cur = 0; show();\n"
     "    setTimeout(() => { const t0 = performance.now(), D = 520 / S.speed; const f = Loop.add(() => { const p = clamp((performance.now() - t0) / D, 0, 1); cur = target * (1 - Math.pow(1 - p, 3)); show(); if (p >= 1) { cur = target; show(); Loop.del(f); } }); }, delay / S.speed); };\n}"),
    ("  drag(t, { start: e => set(at(e)), move: e => set(at(e)) }); host.querySelectorAll('.sls span').forEach(s => s.addEventListener('click', () => set(+s.dataset.i))); show();\n}",
     "  drag(t, { start: e => set(at(e)), move: e => set(at(e)) }); host.querySelectorAll('.sls span').forEach(s => s.addEventListener('click', () => set(+s.dataset.i))); show();\n"
     "  host._intro = () => { const keep = idx, row = host.closest('.stg'), delay = (parseFloat(row && row.style.getPropertyValue('--i')) || 0) * 55 + 200; f.style.transition = k.style.transition = 'none'; f.style.width = '0%'; k.style.left = '0%'; void f.offsetWidth;\n"
     "    setTimeout(() => { f.style.transition = `width ${480 / S.speed}ms cubic-bezier(.22,1,.36,1)`; k.style.transition = `left ${480 / S.speed}ms cubic-bezier(.22,1,.36,1)`; idx = keep; show(); setTimeout(() => { f.style.transition = k.style.transition = ''; }, 520 / S.speed); }, delay / S.speed); };\n}"),
    ("labels.map((l, i) => `<span data-i=\"${i}\">${T(l, { fs: 13, tf: 'cream' })}</span>`)", "labels.map((l, i) => `<span data-i=\"${i}\">${T(l, { fs: 18 })}</span>`)"),
])

patch('src/js/07_notify.js', [
    ("  shop: { c: 'orange', icon: 'voxel/Decor_Fern' },", "  shop: { c: 'orange', icon: 'voxel/Decor_Fern' }, pvp: { c: 'red', icon: 'voxel/PvP_Swords' }, safe: { c: 'green', icon: 'voxel/Safe_Shield' },"),
    # replace: the same notification updates in place (new text / colour) instead of stacking "x20"
    ("    if (dup) { dup.n++;",
     "    if (dup && o.replace) { dup.el.className = `toast strip sm tk-${k.c}`; const art2 = (o.icon || k.icon) ? IMG(o.icon || k.icon, 'width:38px;height:38px') : (FI[k.fi] || FI.info)(34);\n"
     "      dup.el.querySelector('.srow1').innerHTML = `${art2}<div class=\"ttxt\">${T(o.title, { fs: 25 })}${o.sub ? T(o.sub, { fs: 17, tf: 'cream', cls: 'sub' }) : ''}</div><div class=\"tcount\"></div>`; dup.count = dup.el.querySelector('.tcount');\n"
     "      anim(dup.el, [{ transform: 'scale(.96)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'none' }], { dur: 260, ease: 'out', fill: 'none' }); dup.restart(); Snd.toast(); return dup; }\n"
     "    if (dup) { dup.n++;"),
])

c = open('src/css/80_screens.css').read()
c += '''
/* settings: smoother cascade (row by row, both columns together), clear step labels, code result inside the menu */
.set-grid .stg { opacity: 0; transform: translateY(22px); transition: opacity 80ms, transform 80ms; }
.pw.open .set-grid .stg { opacity: 1; transform: none; transition: opacity calc(300ms / var(--spd)) ease calc(var(--i, 0) * 55ms / var(--spd) + 120ms / var(--spd)), transform calc(520ms / var(--spd)) cubic-bezier(.22,1,.36,1) calc(var(--i, 0) * 55ms / var(--spd) + 120ms / var(--spd)); }
.sls { margin: 0 -4px; } .sls span { opacity: .72; transition: opacity var(--d-hover), transform var(--d-hover); } .sls span:hover { opacity: 1; }
.sls span.on { opacity: 1; transform: translateY(-1px) scale(1.08); } .sls span.on .t .f { background: linear-gradient(180deg, #fffbe0, #ffd54a); -webkit-background-clip: text; background-clip: text; }
.st-host .stt { margin-bottom: 8px; }
.cres { left: 50%; top: auto; bottom: calc(100% + 8px); transform: translateX(-50%); padding: 8px 20px 8px 12px; border-radius: 12px; border: 4px solid var(--ink); background: linear-gradient(180deg, #2c3a2a, #1a2618); box-shadow: 0 4px 0 var(--ink), 0 10px 20px rgba(0,0,0,.4); white-space: nowrap; pointer-events: none; transition: opacity calc(260ms / var(--spd)); z-index: 5; }
.cres.bad { background: linear-gradient(180deg, #e8384e, #a8122c); } .cres.good { background: linear-gradient(180deg, #3f7a1c, #285312); }
.codes-ft { height: 88px; } .set-scroll { bottom: 108px; }
'''
open('src/css/80_screens.css', 'w').write(c)
print('ok')
