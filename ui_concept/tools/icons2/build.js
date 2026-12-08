// Usage: node tools/icons2/build.js <outdir>   (build the concept first: node build.js)
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const out = path.resolve(process.argv[2]); fs.mkdirSync(out + '/svg', { recursive: true }); fs.mkdirSync(out + '/png', { recursive: true });
(async () => {
  const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: 1400, height: 900 } });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await pg.waitForTimeout(800);
  await pg.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8') });
  const D = await pg.evaluate(() => window.NEWICONS);
  const p2 = await b.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 2 });
  for (const d of D) { fs.writeFileSync(`${out}/svg/${d.key}.svg`, d.svg); await p2.setContent(`<body style="margin:0;background:transparent">${d.svg}</body>`); await p2.waitForTimeout(30); await p2.screenshot({ path: `${out}/png/${d.key}.png`, omitBackground: true }); }
  fs.writeFileSync(out + '/list.json', JSON.stringify(D.map(({ key, name, group }) => ({ key, name, group })), null, 1));
  const cell = d => `<div style="width:150px;text-align:center;color:#eaf5e6;font:12px sans-serif;margin:6px"><img src="data:image/png;base64,${fs.readFileSync(`${out}/png/${d.key}.png`).toString('base64')}" width="110"><br>${d.name}</div>`;
  const p3 = await b.newPage({ viewport: { width: 1700, height: 900 } });
  await p3.setContent(`<body style="margin:0;background:#1d2b25;display:flex;flex-wrap:wrap;padding:14px">${D.map(cell).join('')}</body>`); await p3.waitForTimeout(600);
  await p3.screenshot({ path: out + '/SHEET.png', fullPage: true }); await b.close(); console.log(D.length, 'icons');
})();
