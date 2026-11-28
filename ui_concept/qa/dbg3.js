const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const S = process.argv[2];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(500);
  // --- daily claim
  await p.click('#btn-daily'); await p.waitForTimeout(900);
  console.log('claim buttons:', await p.$$eval('[data-claim]', n => n.map(x => x.dataset.claim)));
  await p.click('[data-claim="2"]', { force: true }); await p.waitForTimeout(450); await p.screenshot({ path: S + '/d_claim_a.png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await p.waitForTimeout(900); await p.screenshot({ path: S + '/d_claim_b.png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  console.log('shillings', await p.evaluate(() => G.shillings), 'eggs', await p.evaluate(() => JSON.stringify(G.eggs)), 'claimed', await p.evaluate(() => JSON.stringify(G.daily.claimed)));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // --- edit tank: tab + drag
  await p.evaluate(() => Panels.open('edit')); await p.waitForTimeout(900);
  await p.click('[data-etab="decor"]', { force: true }); await p.waitForTimeout(500);
  console.log('decor cards:', await p.$$eval('.ecard[data-it]', n => n.map(x => x.dataset.it)), 'active tab', await p.evaluate(() => Edit.tab));
  const card = await (await p.$('.ecard[data-it="mossrock"]')).boundingBox(); const gl = await (await p.$('#tk-glass')).boundingBox();
  const before = await p.evaluate(() => Tank.props.length);
  await p.mouse.move(card.x + 40, card.y + 40); await p.mouse.down(); await p.mouse.move(gl.x + 300, gl.y + 250, { steps: 8 }); await p.screenshot({ path: S + '/d_drag.png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await p.mouse.up(); await p.waitForTimeout(700);
  console.log('props before/after drop', before, await p.evaluate(() => Tank.props.length));
  await p.screenshot({ path: S + '/d_dropped.png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  console.log(errs.join('|') || 'no page errors');
  await b.close();
})();
