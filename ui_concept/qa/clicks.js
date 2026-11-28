const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready);
  const names = await p.$$eval('#sidebar button.sb', bs => bs.map(b => b.textContent.trim()));
  console.log(names.length, 'buttons');
  for (const n of names) {
    if (/Reset/.test(n)) continue;
    try { await p.locator('#sidebar button.sb', { hasText: n }).first().click({ timeout: 4000 }); } catch (e) { console.log('CLICK FAIL', n, e.message.split('\n')[0]); }
    await p.waitForTimeout(120);
    if (errs.length) { console.log('ERR after', n, errs.splice(0).join('|')); }
    if (/Hatch|Common|Uncommon|Rare|Epic|Legendary|Mythic/.test(n) && !/hatch\)|Rare hatch/i.test(n)) { await p.waitForTimeout(150); }
  }
  console.log('done');
  await b.close();
})();
