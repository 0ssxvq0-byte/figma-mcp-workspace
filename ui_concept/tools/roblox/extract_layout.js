// Measures the concept at 1920x1080 and writes the numbers the Roblox build uses (positions, sizes, colours, titles).
// Usage: node tools/roblox/extract_layout.js <out.json>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const out = process.argv[2], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForFunction(() => window.__ready);
  const data = await p.evaluate(() => {
    const sr = document.querySelector('#stage').getBoundingClientRect();
    const rect = el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left - sr.left), y: Math.round(r.top - sr.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const skinOf = el => { const s = el.matches('.skin') ? el : el.querySelector(':scope > .skin'); if (!s) return null; return [...s.classList].find(c => ['red', 'blue', 'green', 'lime', 'gold', 'orange', 'purple', 'emerald', 'gray', 'metal', 'earth', 'dark'].includes(c)) || null; };
    const hud = {};
    ['btn-settings', 'btn-admin', 'tab-shop', 'tab-base', 'tab-upg', 'btn-daily', 'badge-daily', 'tile-store', 'tile-guide', 'tile-reb', 'starter', 'eggs-cnt', 'tile-eggs', 'rebirths', 'money-row', 'btn-add', 'bio-icon', 'xpbar', 'income', 'events', 'area', 'toasts']
      .forEach(id => { const el = document.getElementById(id); if (el) hud[id] = { ...rect(el), skin: skinOf(el) }; });
    const panels = {};
    Object.values(Panels.defs).forEach(d => panels[d.id] = { title: d.title, color: d.color, icon: d.icon || null, w: d.w, h: d.h, left: d.left, top: d.top, dim: d.dim, vines: d.vines, noHead: !!d.noHead, titleSize: d.titleSize || 58, hud: d.hud || null });
    return { hud, panels };
  });
  require('fs').writeFileSync(out, JSON.stringify(data, null, 1)); console.log(Object.keys(data.hud).length, 'hud', Object.keys(data.panels).length, 'panels'); await b.close();
})();
