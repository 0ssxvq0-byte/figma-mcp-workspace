// Panel definitions + HUD element list straight from the running concept -> inventory.json
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForFunction(() => window.__ready);
  const data = await p.evaluate(() => {
    const sr = document.querySelector('#stage').getBoundingClientRect();
    const rect = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left - sr.left), y: Math.round(r.top - sr.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const panels = Object.values(Panels.defs).map(d => ({ id: d.id, domId: 'p-' + d.id, wrapId: 'pw-' + d.id, dock: d.dock, left: d.left, top: d.top, w: d.w, h: d.h, color: d.color, title: d.title, icon: d.icon || null, hudButton: d.hud || null, dim: d.dim, vines: d.vines, noHead: !!d.noHead, noClose: !!d.noClose, titleSize: d.titleSize || 58, cls: d.cls || null, closeTo: d.closeTo || null }));
    const hud = [...document.querySelectorAll('#hud > *')].map(e => ({ tag: e.tagName.toLowerCase(), id: e.id || null, cls: e.className && e.className.baseVal === undefined ? e.className : null, rect: rect(e), opens: e.dataset.open || null, section: e.dataset.sec || null, teleport: e.dataset.tele || null }));
    const layers = [...document.querySelectorAll('#stage > *')].map(e => ({ id: e.id || null, tag: e.tagName.toLowerCase(), cls: typeof e.className === 'string' ? e.className : null, z: getComputedStyle(e).zIndex, rect: rect(e) }));
    const areas = Object.fromEntries(Object.entries(AREAS).map(([k, a]) => [k, { name: a.name, tag: a.tag, icon: a.icon, color: a.color, pvp: !!a.pvp, opens: a.open || null }]));
    return { panels, hud, layers, areas, themes: Object.fromEntries(Object.entries(THEMES).map(([k, t]) => [k, { name: t.name, icon: t.icon, sky: t.sky, tint: t.tint, body: t.body, accent: t.accent }])) };
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(data, null, 1)); console.log(data.panels.length, 'panels', data.hud.length, 'hud children', data.layers.length, 'stage layers'); await b.close();
})();
