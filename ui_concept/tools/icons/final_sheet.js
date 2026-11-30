// Renders every icon the UI actually uses (ASSETS["pk/*"]: pack PNGs, traced SVGs and our drawn icons) into one labelled sheet.
// Usage: node tools/icons/final_sheet.js out.png
const path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1320, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForTimeout(800);
  await p.evaluate(() => {
    const src = n => ASSETS[n].startsWith('data:image/png') ? 'pack PNG' : n.match(/potion/) && !ASSETS[n].includes('utf-8') ? 'traced SVG' : 'ours';
    const ks = Object.keys(ASSETS).filter(k => k.startsWith('pk/') && !/_v2$/.test(k)).sort();
    document.body.innerHTML = `<div style="padding:16px;background:#27392f;display:grid;grid-template-columns:repeat(10,120px);gap:8px;font:12px sans-serif;color:#dfe">${ks.map(k => `<div style="text-align:center"><img src="${ASSETS[k]}" style="width:92px;height:92px;object-fit:contain"><div>${k.slice(3)}</div><div style="color:#9b9">${src(k)}</div></div>`).join('')}</div>`;
    document.body.style.margin = 0;
  });
  await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2], fullPage: true }); await b.close();
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'ok');
})();
