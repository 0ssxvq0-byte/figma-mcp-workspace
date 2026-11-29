def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('src/js/10_hatch.js', [
    # nameplate locked to the card (no parallax drift), text keeps a little depth
    ("${L('hdr', 40, 4, `", "${L('hdr', 40, 0, `"),
    ("${L('txt', 60, 8, `", "${L('txt', 60, 3, `"),
    # rule: ONLY Legendary / Mythic get a card (new or not). Everything else is a simple text popup.
    ("    const big = items.filter(i => i.first && RAR.indexOf(i.rar) >= 4).slice(0, 5), small = items.filter(i => !big.includes(i));\n"
     "    if (big.length && !this.busy) this.full(big); else small.push(...big.filter(x => this.busy));\n"
     "    small.forEach((it, k) => setTimeout(() => SideCard.show(it, k), 120 + k * 260));",
     "    const big = items.filter(i => RAR.indexOf(i.rar) >= 4).slice(0, 5), small = items.filter(i => !big.includes(i));\n"
     "    if (big.length && this.busy) small.push(...big.splice(0));\n"
     "    if (big.length) this.full(big);\n"
     "    small.forEach((it, k) => setTimeout(() => this.textPop(it), 120 + k * 380));"),
    ("  // ---------------------------------------------------------------- full-screen reveal (and the stack)\n",
     "  // below Legendary: no card, just a clean line of text in the rarity colour (and the creature goes to the tank)\n"
     "  textPop({ sp, rar, first }) {\n"
     "    sp.found = true; (G.creatures.length >= Hub.cap ? G.holding : G.creatures).push(sp.id); HUD.setBio(G.bio + 2);\n"
     "    const r = Notify.toast({ kind: 'hatch', title: `You got a ${sp.name}!`, sub: `${RNAME[rar]}${first ? '  \\u00b7  New species!' : ''}`, icon: sp.icon, key: 'hatch-' + sp.id + Math.random(), color: rar });\n"
     "    if (r && r.el) { const t = r.el.querySelector('.ttxt .t'); if (t) t.style.setProperty('--tf', `linear-gradient(180deg,#fff,${RLIGHT[rar]} 60%,${RCOL[rar]})`); }\n"
     "    Snd.pop(); if (RAR.indexOf(rar) >= 2) Snd.shimmer(1);\n"
     "  },\n"
     "  // ---------------------------------------------------------------- full-screen reveal (and the stack)\n"),
    # queue: cards packed right behind the front card, peeking out to the RIGHT, slightly smaller each step and darkened
    ("    const pose = i => i === 0 ? 'none' : `translate(${-650 + (i - 1) * 64}px, ${30 + (i - 1) * 12}px) scale(.46) rotate(${(i - 1) * 5 - 3}deg)`;   // centre card, then minis on the left",
     "    const pose = i => i === 0 ? 'none' : `translate(${54 + (i - 1) * 46}px, ${-4 + (i - 1) * 10}px) scale(${.94 - (i - 1) * .04}) rotate(${3 + (i - 1) * 2.5}deg)`;   // queued cards peek out to the right, just behind the front card"),
    ("if (i > 0) { c.back.style.display = 'none'; c.face.style.display = 'block'; host.style.opacity = 0; host.style.transform = pose(i) + ' translateX(-260px)'; c.host.classList.add('behind'); }",
     "if (i > 0) { c.back.style.display = 'none'; c.face.style.display = 'block'; host.style.opacity = 0; host.style.transform = pose(i) + ' translateX(-120px)'; c.host.classList.add('behind'); }"),
    # a REAL 3D entrance: perspective() is part of the transform, so depth and the X/Y spin read as 3D
    ("    const MAXT = 15, D = 950 / S.speed,", "    const MAXT = 15, D = 1250 / S.speed,"),
    ("        const t = clamp((performance.now() - g.t0) / D, 0, 1), e = 1 - Math.pow(1 - t, 4), spin = (1 - e) * -180, sc = .78 + .22 * e, y = (1 - e) * 160;\n"
     "        if (!g.swapped && Math.abs(spin) < 90) { g.swapped = true; c.back.style.display = 'none'; c.face.style.display = 'block'; Snd.flash(); Snd.fanfare(ri0); this.burst(R0, col0, ri0); }\n"
     "        c.host.style.transform = `translateY(${y}px) scale(${sc}) rotateY(${spin}deg)`; c.host.style.opacity = Math.min(1, t * 4);",
     "        const t = clamp((performance.now() - g.t0) / D, 0, 1), e = 1 - Math.pow(1 - t, 4), u = 1 - e;\n"
     "        const z = -1500 * u, spin = -540 * u, tilt = 38 * u * u, y = 180 * u, roll = -8 * u;\n"
     "        const facing = Math.cos(spin * Math.PI / 180) > 0;   // show the face or the egg back depending on which side points at us\n"
     "        if (facing !== g.facing) { g.facing = facing; c.back.style.display = facing ? 'none' : ''; c.face.style.display = facing ? 'block' : 'none'; }\n"
     "        if (!g.swapped && t > .55) { g.swapped = true; Snd.flash(); Snd.fanfare(ri0); this.burst(R0, col0, ri0); }\n"
     "        c.host.style.transform = `perspective(1600px) translate3d(0, ${y}px, ${z}px) rotateX(${tilt}deg) rotateY(${spin}deg) rotateZ(${roll}deg)`; c.host.style.opacity = Math.min(1, t * 6);"),
    ("        if (t >= 1) { g.phase = 'ready'; c.host.style.transform = pose(0);",
     "        if (t >= 1) { g.phase = 'ready'; c.back.style.display = 'none'; c.face.style.display = 'block'; c.host.style.transform = pose(0);"),
])

# finishFront: the exit and the next card's move overlap, so the queue flows instead of waiting
s = open('src/js/10_hatch.js').read()
a = s.index("  finishFront(act, dlg, pose, setTitle, setAct, acts, title) {"); b = s.index("// ---------------------------------------------------------------------------------------------\n// SIDE CARD")
s = s[:a] + '''  finishFront(act, dlg, pose, setTitle, setAct, acts, title) {
    const g = this.st, c = g.cur; if (!c) return; if (g.flying) { g.pending = act; return; } g.flying = true; Snd.click();   // a click mid-move is queued, never dropped
    const [cx, cy] = centerOf(c.host), [tx, ty] = centerOf($('#tab-base')); Snd.whoosh(); FX.sparkle(cx, cy - 300, 8, [RCOL[c.rar], '#ffffff']);
    c.host.style.transition = 'none'; c.host.style.zIndex = 30;
    const exit = anim(c.host, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px) rotate(-1deg)', opacity: 1, offset: .25 }, { transform: 'translateY(-1150px) rotate(-5deg)', opacity: 1 }], { dur: 620, ease: 'cubic-bezier(.45,0,.7,.25)', fill: 'forwards' });
    const done = () => {
      c.sp.found = true; (G.creatures.length >= Hub.cap || act === 'hold' ? G.holding : G.creatures).push(c.sp.id); HUD.setBio(G.bio + 4); FX.sparkle(tx, ty, 8); Snd.pop();
      Notify.toast({ kind: act === 'add' ? 'ok' : 'tank', title: act === 'add' ? c.sp.name + ' added!' : c.sp.name + ' sent to Holding', sub: act === 'add' ? 'Now living in your Terrarium' : 'Your Terrarium is full', icon: c.sp.icon });
      if (c.first) setTimeout(() => Notify.toast({ kind: 'species', title: 'New species: ' + c.sp.name, sub: 'Added to your Field Guide' }), 300 / S.speed);
    };
    g.cards.shift();
    if (!g.cards.length) { exit.finished.then(() => { done(); c.host.remove(); acts.classList.remove('in'); title.classList.remove('in'); this.cleanup(); Overlay.hide(); this.busy = false; }); return; }
    // while the front card is still rising, the next one glides forward out of the stack and brightens
    setTimeout(() => {
      g.cards.forEach((o, i) => { o.i = i; o.host.style.transition = `transform ${760 / S.speed}ms cubic-bezier(.22,1,.36,1), opacity .3s`; o.host.style.transform = pose(i); o.host.style.opacity = 1; o.host.style.zIndex = 20 - i; });
      const n = g.cards[0]; g.cur = n; n.host.classList.remove('behind'); setTitle(n); setAct(); Snd.pop();
      const stk = n.host.querySelector('.stk'); if (stk) { stk.classList.remove('slap'); void stk.offsetWidth; stk.classList.add('slap'); }
      setTimeout(() => { g.flying = false; FX.ring(960, 540, RLIGHT[n.rar], 180); if (g.pending) { const a2 = g.pending; g.pending = null; this.finishFront(a2, dlg, pose, setTitle, setAct, acts, title); } }, 620 / S.speed);
    }, 170 / S.speed);
    exit.finished.then(() => { done(); c.host.remove(); });
  },
};

''' + s[b:]
open('src/js/10_hatch.js', 'w').write(s)

patch('src/js/07_notify.js', [
    ("    const k = TOAST[o.kind || 'info'], key = o.key || o.title;", "    const k = o.color ? { c: o.color, icon: o.icon } : (TOAST[o.kind || 'info'] || TOAST.info), key = o.key || o.title;"),
])

c = open('src/css/40_hatch.css').read()
c += '''
/* nameplate sits a little lower and stays locked to the card; name + stars centred in it */
.hdr { top: 20px !important; height: 64px !important; }
.lyr.txt .nm { top: 30px; height: 64px; }
/* queued cards: darker, and they brighten smoothly as they come forward */
.stack .hatch-card-host .card3d { transition: filter calc(600ms / var(--spd)) ease; }
.stack .hatch-card-host.behind .card3d { filter: brightness(.5) saturate(.75); }
.stack .hatch-card-host.behind .card3d::after { opacity: 0; }
'''
open('src/css/40_hatch.css', 'w').write(c)

t = open('src/css/30_notify.css').read()
t += '''
/* hatch text popup (below Legendary): rarity-coloured strip */
.tk-common { --tc: #c9d2da; } .tk-uncommon { --tc: #8ae712; } .tk-rare { --tc: #2fb6ff; } .tk-epic { --tc: #c070ff; }
'''
open('src/css/30_notify.css', 'w').write(t)
print('ok')
