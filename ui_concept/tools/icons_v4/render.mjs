// node render.mjs <module.js> <outdir> [keys]  -> 256/512 PNG (auto-fit to the pack's 14..242 frame) + SVG + outline variants
import fs from 'fs'; import { createRequire } from 'module'; import path from 'path';
const pw = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const mod = await import(path.resolve(process.argv[2])), out = process.argv[3], only = process.argv[4]?.split(',');
const L = mod.ICONS.filter(i => !only || only.includes(i.key)); for (const d of ['svg', 'png512', 'png256', 'out512', 'out256', 'svg_outline']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
const b = await pw.chromium.launch(); const queue = [...L]; const worker = async () => { const p = await b.newPage({ viewport: { width: 512, height: 512 } });
const css = `<style>.ol path{fill:#040435!important;stroke:#040435!important;stroke-width:19px!important;stroke-linejoin:round;opacity:1!important;vector-effect:non-scaling-stroke}.ol clipPath path{stroke:none!important}</style>`;
const doc = (body, sz) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="${sz}" height="${sz}">${body}</svg>`;
const shot = async (svg, sz, file) => { await p.setViewportSize({ width: sz, height: sz }); await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`); return p.screenshot({ path: file, omitBackground: true }); };
const bbox = async body => { const buf = await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 512 512" width="512" height="512">${body}</svg>`, 512); return p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 512, 512).data; let a = 512, b = 512, e = 0, f = 0; for (let y = 0; y < 512; y++) for (let z = 0; z < 512; z++) if (d[(y * 512 + z) * 4 + 3] > 40) { if (z < a) a = z; if (z > e) e = z; if (y < b) b = y; if (y > f) f = y; } return [a - 128, b - 128, e - 127, f - 127]; }, 'data:image/png;base64,' + buf.toString('base64')); };
for (let i; (i = queue.shift());) { let body; try { body = i.fn(); } catch (e) { console.log('FAIL', i.key, e.stack.split('\n').slice(0, 3).join('|')); continue; } if (/NaN|undefined/.test(body)) console.log('BAD', i.key);
  const [x0, y0, x1, y1] = await bbox(body); const fit = m => { const s = (256 - 2 * m) / Math.max(x1 - x0, y1 - y0); return `translate(128 128) scale(${s.toFixed(4)}) translate(${(-(x0 + x1) / 2).toFixed(2)} ${(-(y0 + y1) / 2).toFixed(2)})`; };
  const A = `<g transform="${fit(14)}">${body}</g>`; const dup = body.replace(/k(\d+)/g, 'o$1'), T = fit(17), O = `${css}<g class="ol" transform="${T}">${dup}</g><g transform="${T}">${body}</g>`;
  fs.writeFileSync(`${out}/svg/${i.key}.svg`, doc(A, 256)); fs.writeFileSync(`${out}/svg_outline/${i.key}.svg`, doc(O, 256));
  await shot(doc(A, 512), 512, `${out}/png512/${i.key}.png`); await shot(doc(O, 512), 512, `${out}/out512/${i.key}.png`); await shot(doc(A, 256), 256, `${out}/png256/${i.key}.png`); await shot(doc(O, 256), 256, `${out}/out256/${i.key}.png`); }
};
await Promise.all([worker(), worker(), worker(), worker()]);
fs.writeFileSync(`${out}/list.json`, JSON.stringify(mod.ICONS.map(({ key, name, group }) => ({ key, name, group })), null, 1)); await b.close(); console.log('rendered', L.length);
