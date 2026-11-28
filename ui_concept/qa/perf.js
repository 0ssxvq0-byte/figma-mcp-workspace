// Measures frames per second (software-rendered here, so only relative numbers matter) in a few states.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1464, height: 824 } });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
  await p.waitForFunction(() => window.__ready);
  const fps = async label => {
    const r = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); }; requestAnimationFrame(f); }));
    console.log(label.padEnd(28), r.toFixed(1), 'fps');
  };
  await fps('idle HUD');
  await p.evaluate(() => Panels.open('keeper')); await p.waitForTimeout(800); await fps('shop (day)');
  await p.evaluate(() => Theme.set('snow')); await p.waitForTimeout(800); await fps('shop (snow)');
  await p.evaluate(() => Panels.close(true)); await p.evaluate(() => Panels.open('hub')); await p.waitForTimeout(800); await fps('hub + tank view');
  await p.evaluate(() => { Panels.close(true); Hatch.start({ rar: 'mythic' }); }); await p.waitForTimeout(7500); await fps('hatch card (mythic)');
  await b.close();
})();
