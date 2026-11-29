p = 'src/js/08_hud.js'; s = open(p).read()
a = s.index("  events() {"); b = s.index("  setArea(id, instant)")
s = s[:a] + '''  events() {
    const list = $('#ev-list'), th = THEMES[G.theme];
    // each row: a voxel icon on a soft glow, the event name and a live countdown
    const rows = [{ id: 'luck', icon: 'voxel/Clover_Tier2', name: 'Server Luck', pre: 'x2 \\u00b7 ', secs: 14 * 60 + 12, ac: '#7dff3a' }];
    if (G.theme !== 'day') rows.push({ id: G.theme, icon: th.icon, name: th.name, pre: '', secs: G.theme === 'night' ? 180 : 300, ac: th.accent });
    const have = new Set([...list.children].map(n => n.dataset.id));
    [...list.children].forEach(n => { if (!rows.find(r => r.id === n.dataset.id)) { n.classList.add('out'); setTimeout(() => n.remove(), 240 / S.speed); } });
    for (const r of rows) if (!have.has(r.id)) {
      list.insertAdjacentHTML('beforeend', `<div class="event" data-id="${r.id}" data-end="${Date.now() + r.secs * 1000}" data-pre="${r.pre}" style="--ac:${r.ac}"><div class="ev-txt">${T(r.name, { fs: 20, tf: 'cream' })}${T(r.pre + Timers.fmtMS(r.secs), { fs: 30, cls: 'ev-val', st: `--tf:linear-gradient(180deg,#fff,${r.ac} 55%,${r.ac})` })}</div><div class="ev-ico"><i></i>${IMG(r.icon, '', 'icon ev-icon')}</div></div>`);
    }
    if (!this._evTick) this._evTick = setInterval(() => $$('#ev-list .event').forEach(n => { const left = Math.max(0, (+n.dataset.end - Date.now()) / 1000); setT(n.querySelector('.ev-val'), n.dataset.pre + Timers.fmtMS(left)); }), 1000);
  },
''' + s[b:]
open(p, 'w').write(s)

d = 'src/js/04_data.js'; t = open(d).read()
for a2, b2 in [("icon: 'fluent/sun'", "icon: 'voxel/Event_ClearDay'"), ("icon: 'fluent/cloud'", "icon: 'voxel/Event_Snowfall'"), ("icon: 'fluent/blossom'", "icon: 'voxel/Event_Blossom'")]:
    assert a2 in t; t = t.replace(a2, b2)
open(d, 'w').write(t)

c = open('src/css/10_hud.css').read()
c += '''
/* events polish: voxel icon sits on a soft accent glow and bobs gently; the row has a thin accent edge */
.event .ev-ico { position: relative; width: 60px; height: 60px; flex: none; display: flex; align-items: center; justify-content: center; }
.event .ev-ico i { position: absolute; inset: -6px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--ac) 45%, transparent), transparent 68%); animation: evglow calc(2.4s / var(--spd)) ease-in-out infinite; }
.event .ev-ico .ev-icon { position: relative; width: 58px; height: 58px; animation: evbob calc(2.8s / var(--spd)) ease-in-out infinite; }
.event:nth-child(2) .ev-icon { animation-delay: -1.2s; }
@keyframes evbob { 50% { transform: translateY(-4px) rotate(-4deg); } }
@keyframes evglow { 50% { opacity: .55; transform: scale(.9); } }
.event::after { content: ""; position: absolute; right: 0; top: 10px; bottom: 10px; width: 4px; border-radius: 2px; background: var(--ac); box-shadow: 0 0 10px var(--ac); opacity: .85; }
'''
open('src/css/10_hud.css', 'w').write(c)
print('ok')
