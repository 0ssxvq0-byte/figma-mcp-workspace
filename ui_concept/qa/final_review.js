// Final visual review: renders every screen changed in rounds 19-20 at final size into one labelled sheet, plus
// a Day 7 rays before/after comparison and a measurement of the Field Guide book position vs the original.
// Usage: node qa/final_review.js out.png
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const out = process.argv[2], b = await chromium.launch(), shots = [], errs = [];
  const page = async () => { const p = await b.newPage({ viewport: { width: 2192, height: 1080 } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready); return p; };
  const shot = async (label, code, wait, clip) => { const p = await page(); if (code) await p.evaluate(code); await p.waitForTimeout(wait);
    shots.push({ label, png: (await p.screenshot({ clip, type: 'png' })).toString('base64') }); await p.close(); };
  const full = { x: 0, y: 0, width: 1920, height: 1080 };
  // Day 7: rays at the old strength (opacity 1 / 1) vs now (.55 / .4)
  const d7 = "G.daily.day=7;Panels.open('daily');setTimeout(()=>Daily.claim(7),700)";
  await shot('Day 7, BEFORE (old ray strength)', d7 + ";setTimeout(()=>{const s=document.createElement('style');s.textContent='.d7.in .d7-rays,.d7.in .d7-rays.r2{opacity:1 !important}';document.head.appendChild(s)},100)", 3000, full);
  await shot('Day 7, AFTER (rays reduced)', d7, 3000, full);
  // book position: the original rule (top -16px, no tilt) vs final (top -4px, X 32 / Y -32 baked, Z 13)
  const p = await page();
  const now = await p.evaluate(() => { const i = document.querySelector('#tile-guide .pk'), r = i.getBoundingClientRect(), t = document.querySelector('#tile-guide').getBoundingClientRect(); return { top: getComputedStyle(i).top, rot: getComputedStyle(i).rotate, centreY: Math.round(r.top + r.height / 2 - t.top) }; });
  await p.evaluate(() => { const i = document.querySelector('#tile-guide .pk'); i.style.top = '-16px'; i.style.rotate = '0deg'; });
  const was = await p.evaluate(() => { const i = document.querySelector('#tile-guide .pk'), r = i.getBoundingClientRect(), t = document.querySelector('#tile-guide').getBoundingClientRect(); return { top: getComputedStyle(i).top, centreY: Math.round(r.top + r.height / 2 - t.top) }; });
  shots.push({ label: 'Field Guide book at the ORIGINAL position (top -16px)', png: (await p.screenshot({ clip: { x: 180, y: 400, width: 190, height: 200 } })).toString('base64') });
  await p.close();
  await shot('Field Guide book FINAL (top -4px, X 32 / Y -32 / Z 13)', '', 700, { x: 180, y: 400, width: 190, height: 200 });
  await shot('Rebirth (calm, new icons, button text fits, icon not spinning)', "Panels.open('rebirth')", 1500, full);
  await shot('Store (no circles, aligned, perk chips)', "Panels.open('store')", 1700, full);
  await shot('Field Guide detail + View Card', "Panels.open('guide');setTimeout(()=>{Guide.sel=1;Guide.detail();},500)", 1500, full);
  await shot('Card popup mid-opening', "Panels.open('guide');setTimeout(()=>CardView.show(SPECIES[1]),500)", 760, full);
  await shot('Incubators (landscape, ring timer)', 'Incubators.show()', 1300, full);
  await shot('Edit Tank Fine-Tune (green Flip/Reset, white rotate)', "Sidebar.screen('edit');setTimeout(()=>[...document.querySelectorAll('#p-edit [data-etab]')].find(x=>x.dataset.etab==='tune').click(),900)", 1900, full);
  await shot('Snowfall (ice frame under icons/vines, snow on menus)', "Theme.set('snow');Panels.open('settings')", 2200, full);
  await shot('Daily Rewards (no header watermark, date 2)', "Panels.open('daily')", 1500, full);
  await shot('Christmas: Advent Calendar', "Xmas.set(true);Panels.open('daily');setTimeout(()=>Advent.claim(1),1200)", 2700, full);
  await shot('Christmas: HUD + lights on a window', "Xmas.set(true);Panels.open('keeper')", 1700, full);
  await shot('HUD (events label hidden, eggs, income text, basket)', "Starter.takeAway('expired')", 1500, full);
  // contact sheet
  const s = await b.newPage({ viewport: { width: 1640, height: 900 } });
  await s.setContent(`<body style="margin:0;padding:16px;background:#18221c;font:15px system-ui,sans-serif;color:#dfeee2">
    <h2 style="margin:0 0 4px">Final review: rounds 19-20</h2>
    <div style="margin:0 0 12px;color:#b8f82e">Book position: original centre ${was.centreY}px from tile top (top ${was.top}) &rarr; final ${now.centreY}px (top ${now.top}, tilt ${now.rot}): ${now.centreY - was.centreY}px lower. Page errors during review: ${errs.length}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${shots.map(x => `<div><div style="margin:0 0 4px">${x.label}</div><img src="data:image/png;base64,${x.png}" style="width:100%;border-radius:8px;border:2px solid #2c3e33"></div>`).join('')}</div></body>`);
  await s.waitForTimeout(500); await s.screenshot({ path: out, fullPage: true });
  console.log('book', JSON.stringify(was), '->', JSON.stringify(now), 'errors', errs.length); await b.close();
})();
