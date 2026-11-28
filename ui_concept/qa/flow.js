// Click through the whole prototype with real clicks and report any runtime error.
// usage: node flow.js <screenshot dir>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const S = process.argv[2];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
  await p.waitForFunction(() => window.__ready);
  const sb = async t => { await p.locator('#sidebar button', { hasText: t }).first().click(); };
  const shot = async n => { await p.screenshot({ path: `${S}/${n}.png`, clip: { x: 0, y: 0, width: 1920, height: 1080 } }); };
  const log = s => { console.log(s, errs.length ? '  ERR: ' + errs.join(' | ') : 'ok'); errs.length = 0; };
  const step = async (name, fn) => { try { await fn(); log(name); } catch (e) { console.log(name, 'FAILED:', e.message.slice(0, 900)); errs.length = 0; } };

  await step('notifications', async () => {
    for (const t of ['Egg ready', 'New species', 'Not enough Shillings', 'Terrarium full', 'Egg inventory full', 'Code redeemed', 'Event card', 'Egg banked flight', '+ Shillings', '- Shillings', '+ Bioactivity', 'Toast spam', 'Rare hatch (Epic)', 'Mythic hatch']) { await sb(t); await p.waitForTimeout(250); }
    await p.waitForTimeout(700); await shot('f_notifs');
  });
  await step('wilds', async () => { await sb('Wilds'); await p.waitForTimeout(900); await shot('f_wilds'); await p.waitForTimeout(3800); await sb('Terrarium Plot'); await p.waitForTimeout(1300); await shot('f_safe'); });
  await step('tab shop + E prompt', async () => { await p.click('#tab-shop', { force: true }); await p.waitForTimeout(1600); await shot('f_prompt'); await p.keyboard.press('e'); await p.waitForTimeout(1200); });
  await step('shop buy', async () => { const rows = await p.$$('#shop-grid .sbuy[data-buy]'); await rows[0].click(); await p.waitForTimeout(350); await shot('f_buy'); await p.waitForTimeout(900); });
  await step('restock + themes', async () => { await sb('Force Keeper restock'); await p.waitForTimeout(2500); for (const th of ['Night Time', 'Snowfall', 'Toxic Rain', 'Blossom Bloom', 'Clear Day']) { await sb(th); await p.waitForTimeout(300); } await p.keyboard.press('Escape'); });
  await step('daily', async () => {
    await p.click('#btn-daily', { force: true }); await p.waitForTimeout(900); await p.click('[data-claim="2"]', { force: true }); await p.waitForTimeout(500); await shot('f_claim'); await p.waitForTimeout(1500);
    await p.click('.claimall', { force: true }); await p.waitForTimeout(600); await sb('Daily: unlock next day'); await p.waitForTimeout(600); await p.click('.claimall', { force: true }); await p.waitForTimeout(1800); await shot('f_claim2'); await p.keyboard.press('Escape');
  });
  await step('screens', async () => { for (const t of ['Store (Robux)', 'Field Guide', 'Upgrades', 'Egg Inventory', 'My Terrarium', 'Edit Terrarium', 'Settings + Codes']) { await p.locator('#sb-screens button', { hasText: t }).click(); await p.waitForTimeout(700); } });
  await step('slider drag', async () => {
    await p.locator('#sb-screens button', { hasText: 'Edit Terrarium' }).click(); await p.waitForTimeout(900); await p.click('#ft-toggle', { force: true }); await p.waitForTimeout(700);
    const tr = await (await p.$('#sl-s .sl-track')).boundingBox(); await p.mouse.move(tr.x + tr.width * .5, tr.y + 10); await p.mouse.down(); await p.mouse.move(tr.x + tr.width * .85, tr.y + 10, { steps: 6 }); await p.mouse.up();
    await p.waitForTimeout(300); await shot('f_slider');
  });
  await step('item drag and drop', async () => {
    await p.click('[data-etab="decor"]', { force: true }); await p.waitForTimeout(500);
    const card = await (await p.$('.ecard[data-it="mossrock"]')).boundingBox(); const gl = await (await p.$('#tk-glass')).boundingBox();
    await p.mouse.move(card.x + 40, card.y + 40); await p.mouse.down(); await p.mouse.move(gl.x + 200, gl.y + 200, { steps: 8 }); await shot('f_dragging'); await p.mouse.up(); await p.waitForTimeout(600); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  });
  await step('release common + bulk', async () => {
    await sb('Common (confirm)'); await p.waitForTimeout(700); await p.click('[data-confirm]', { force: true }); await p.waitForTimeout(1800);
    await sb('Bulk Commons'); await p.waitForTimeout(700); await p.click('.brow:nth-child(5)', { force: true }); await p.click('[data-bulk]', { force: true }); await p.waitForTimeout(2200);
  });
  await step('incubator -> hatch -> add', async () => { await sb('Show incubator pop-ups'); await p.waitForTimeout(800); await shot('f_inc'); await p.click('.inc.ready .incbtn', { force: true }); await p.waitForTimeout(6500); await shot('f_hatchcard'); await p.click('[data-act="add"]', { force: true }); await p.waitForTimeout(1800); });
  await step('hatch all rarities', async () => { for (const r of ['common', 'uncommon', 'epic', 'mythic']) { await p.locator(`#sidebar button[data-hatch="${r}"]`).click(); await p.waitForTimeout(7200); await p.keyboard.press('Escape'); await p.waitForTimeout(1400); } });
  await step('welcome back', async () => { await sb('Welcome Back'); await p.waitForTimeout(1800); await p.click('[data-col="1"]', { force: true }); await p.waitForTimeout(2000); });
  await b.close();
})();
