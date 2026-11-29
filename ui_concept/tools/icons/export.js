// Renders every UI icon (src/js/05_icons.js) to a transparent PNG for upload to Roblox, plus sheet.png (a contact sheet).
// Build first (node build.js). Usage: node tools/icons/export.js [outdir] [px]
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
(async () => {
  const out = path.resolve(process.argv[2] || 'icons_png'), px = +(process.argv[3] || 256); fs.mkdirSync(out, { recursive: true });
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await p.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForTimeout(800);
  const icons = await p.evaluate(() => Object.keys(ICON_DEFS).map(n => [n, iconSVG(n)]));
  const vox = await p.evaluate(() => Object.keys(ICON_VOX).map(n => [n + ' (3D)', A('pk/' + n)]));
  const p2 = await b.newPage({ viewport: { width: px, height: px } });
  for (const [n, src] of icons) {
    await p2.setContent(`<body style="margin:0;background:transparent"><img src="${src}" style="display:block;width:${px}px;height:${px}px"></body>`);
    await p2.screenshot({ path: path.join(out, n + '.png'), omitBackground: true });
  }
  await p2.setViewportSize({ width: 1240, height: 120 + Math.ceil((icons.length + vox.length) / 10) * 124 });
  await p2.setContent(`<body style="margin:0;padding:20px;background:#1d3324;font:14px sans-serif;color:#cfe;display:flex;flex-wrap:wrap;gap:4px">${[...icons, ...vox].map(([n, s]) => `<div style="width:116px;text-align:center"><img src="${s}" style="width:96px;height:96px"><div>${n}</div></div>`).join('')}</body>`);
  await p2.screenshot({ path: path.join(out, 'sheet.png'), fullPage: true });
  await b.close(); console.log('exported', icons.length, 'icons to', out);
})();
