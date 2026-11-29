p = 'src/js/07_notify.js'; s = open(p).read()
a = s.index("  wilds(entering) {"); b = s.index("  areaCard(area) {")
s = s[:a] + r'''  // PvP on / off and hatch announcements use the same plaque as every other top announcement
  wilds(entering) {
    const e = entering;
    this.plaque({ label: e ? 'DANGER ZONE' : 'SAFE ZONE', title: e ? 'PvP is ON' : 'PvP is OFF', sub: e ? "You've entered the Wilds" : "You're safe again", color: e ? 'red' : 'green', icon: IMG(e ? 'voxel/PvP_Swords' : 'voxel/Safe_Shield', '', 'icon'), ms: 3400 });
    if (e) { Snd.boom(); this.vignette('#ff2a3a', .28); if (G.settings.shake) this.shakeScreen(3, 260); } else { Snd.shimmer(2); FX.sparkle(960, 190, 8, ['#b8f82e', '#ffffff', '#fff3a0']); }
  },
  announce(who, species) {
    const r = species.rar, col = RCOL[r];
    this.plaque({ label: who + ' hatched', title: RNAME[r] + ' ' + species.name + '!', color: { c1: RLIGHT[r], c2: col, c3: RDARK[r], td: 'color-mix(in srgb, ' + RDARK[r] + ' 70%, #000)' }, icon: IMG(species.icon, '', 'icon'), ms: 4800 });
    Snd.fanfare(RAR.indexOf(r));
    setTimeout(() => FX.confetti(960, 210, [col, '#fff3a0', '#ffffff', RLIGHT[r]], 36, 110, .7), 150 / S.speed);
  },
''' + s[b:]
a = s.index("  // STRIP: the one banner component."); b = s.index("  zone(name, sub, color) {")
s = s[:a] + r'''  // PLAQUE: the one top-announcement component (restock, zones, events, PvP, hatches, admin broadcasts).
  // A glossy colour plaque that springs open from the centre, a round icon badge on its left, a dark label tab on its
  // top edge, a big title with a colour-matched outline, and an optional sub line (with live timer) hanging below.
  PLQ: { gold: ['#ffe866', '#ffc21f', '#f08c0a', '#6e3700'], green: ['#c8fb52', '#72d61a', '#2f9a0c', '#174705'], red: ['#ff8080', '#f2334a', '#b8102a', '#560312'],
    purple: ['#ec96ff', '#b444f6', '#7a1ee0', '#36096a'], blue: ['#86e4ff', '#26a8f5', '#0d6fdd', '#062c66'] },
  plaque({ label = '', title, sub = '', color = 'gold', icon = '', ms = 3400, timer = 0 }) {
    const c = typeof color === 'string' ? this.PLQ[color] || this.PLQ.gold : [color.c1, color.c2, color.c3, color.td];
    const st = `--p1:${c[0]};--p2:${c[1]};--p3:${c[2]};--pd:${c[3]}`;
    const leaf = `<svg viewBox="0 0 40 24"><path d="M2,20C10,4 26,0 38,4C30,16 16,22 2,20Z" fill="#6fd418" stroke="#163f08" stroke-width="2.5" stroke-linejoin="round"/><path d="M6,18C16,12 26,8 34,6" fill="none" stroke="#2e7a10" stroke-width="2" stroke-linecap="round"/></svg>`;
    const n = html(`<div class="banner plq ${icon ? 'has-ico' : ''}" style="${st}">
      <div class="plq-body"><i class="plq-stripes"></i><i class="plq-gloss"></i><i class="plq-shine"></i>
        <span class="plq-leaf l">${leaf}</span><span class="plq-leaf r">${leaf}</span>
        ${T(title, { fs: 46, cls: 'plq-t' })}
        ${label ? `<div class="plq-label">${T(label.toUpperCase(), { fs: 18, cls: 'plq-lt' })}</div>` : ''}
        ${icon ? `<div class="plq-ico"><i></i>${icon}</div>` : ''}</div>
      ${sub || timer ? `<div class="plq-sub">${sub ? T(sub, { fs: 21, tf: 'cream' }) : ''}${timer ? `<span class="s-timer">${T(Timers.fmtMS(timer), { fs: 22, tf: 'gold' })}</span>` : ''}</div>` : ''}</div>`);
    this.banner(n, ms);
    if (timer) { const t0 = Date.now(), tt = n.querySelector('.s-timer .t'); const iv = setInterval(() => { if (!n.isConnected) return clearInterval(iv); setT(tt, Timers.fmtMS(Math.max(0, timer - (Date.now() - t0) / 1000))); }, 250); }
    return n;
  },
  strip(o) { return this.plaque(o); },
''' + s[b:]
s = s.replace("  zone(name, sub, color) { Snd.whoosh(); return this.strip({ label: 'NOW ENTERING', title: name, sub, color, ms: 2600 }); },",
              "  zone(name, sub, color) { Snd.whoosh(); return this.plaque({ label: 'Now entering', title: name, sub, color, ms: 2600 }); },")
s = s.replace("  event(o) { Snd.toast(); return this.strip({ label: 'SERVER EVENT', title: o.title, sub: o.sub, color: o.c || 'gold', icon: IMG(o.icon, 'width:52px;height:52px'), ms: 3600 }); },",
              "  event(o) { Snd.toast(); return this.plaque({ label: 'Server event', title: o.title, sub: o.sub, color: o.c || 'green', icon: IMG(o.icon, '', 'icon'), ms: 3600 }); },")
open(p, 'w').write(s)

p = 'src/js/12_shop.js'; s = open(p).read()
old = "icon: IMG('voxel/Decor_Fern', 'width:50px;height:50px')"
assert old in s; s = s.replace(old, "icon: IMG('voxel/Keeper', '', 'icon')"); open(p, 'w').write(s)
p = 'src/js/19_admin.js'; s = open(p).read()
s = s.replace("icon: PK('megaphone', 50)", "icon: PK('megaphone', 80)"); open(p, 'w').write(s)
print('ok')
