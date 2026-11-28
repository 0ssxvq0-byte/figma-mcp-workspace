const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready);
  await p.waitForTimeout(500);
  try { await p.click('#btn-daily', { timeout: 5000 }); console.log('fresh click ok, panel =', await p.evaluate(() => Panels.cur)); } catch (e) { console.log('FRESH FAIL\n' + e.message.slice(0, 900)); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.click('#tab-shop'); await p.waitForTimeout(1600); await p.keyboard.press('e'); await p.waitForTimeout(1200); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  try { await p.click('#btn-daily', { timeout: 5000 }); console.log('after shop click ok, panel =', await p.evaluate(() => Panels.cur)); } catch (e) { console.log('AFTER-SHOP FAIL\n' + e.message.slice(0, 1200)); }
  console.log(await p.evaluate(() => { const r = document.querySelector('#btn-daily').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.tagName + '.' + e.className + ' #' + e.id + ' parent ' + e.parentElement.className; }));
  await b.close();
})();
