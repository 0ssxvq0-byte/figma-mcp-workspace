const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const D = require('./icons.js'); const out = path.resolve(process.argv[2]);
fs.mkdirSync(out + '/svg', { recursive: true }); fs.mkdirSync(out + '/png', { recursive: true });
(async () => {
  const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 2 });
  for (const d of D) { fs.writeFileSync(`${out}/svg/${d.key}.svg`, d.svg); await pg.setContent(`<body style="margin:0;background:transparent">${d.svg}</body>`); await pg.screenshot({ path: `${out}/png/${d.key}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 256, height: 256 } }); }
  const cell = d => `<div style="width:150px;text-align:center;color:#eaf5e6;font:12px sans-serif;margin:6px"><img src="data:image/png;base64,${fs.readFileSync(`${out}/png/${d.key}.png`).toString("base64")}" width="110"><br>${d.name}</div>`;
  const pg2 = await b.newPage({ viewport: { width: 1700, height: 900 } });
  await pg2.setContent(`<body style="margin:0;background:#1d2b25;display:flex;flex-wrap:wrap;padding:14px">${D.map(cell).join('')}</body>`); await pg2.waitForTimeout(800);
  await pg2.screenshot({ path: out + '/SHEET.png', fullPage: true }); await b.close(); console.log(D.length, 'icons');
})();
