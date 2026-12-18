import { ICONS } from './icons.js'; import { svgDoc } from './kit.js'; import fs from 'fs'; import { createRequire } from 'module';
const pw = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const out = process.argv[2], only = process.argv[3]?.split(','); fs.mkdirSync(out + '/svg', { recursive: true });
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } });
for (const i of ICONS) { if (only && !only.includes(i.key)) continue; let s; try { s = svgDoc(i.fn()); } catch (e) { console.log('FAIL', i.key, e.message); continue; }
  fs.writeFileSync(`${out}/svg/${i.key}.svg`, s); await p.setContent(`<body style="margin:0;background:transparent">${s}</body>`); await p.screenshot({ path: `${out}/${i.key}.png`, omitBackground: true }); }
fs.writeFileSync(out + '/list.json', JSON.stringify(ICONS.map(({ key, name, group }) => ({ key, name, group })), null, 1)); await b.close(); console.log('done', ICONS.length);
