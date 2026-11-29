// Auto-clicker test: hammer the buy button of the last item in stock, and of an unowned backdrop.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
  await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => { G.shillings = 1e9; Panels.open('keeper'); });
  await p.waitForTimeout(600);
  const r = await p.evaluate(async () => {
    const i = G.shop.items.findIndex(x => !x.bd); const it = G.shop.items[i]; it.stock = 1; Shop.render(false);
    const before = G.shillings, row = document.querySelector(`#shop-grid .stile[data-i="${i}"]`);
    for (let k = 0; k < 300; k++) { const btn = row.querySelector('.sbuy'); btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    await new Promise(r => setTimeout(r, 1500));
    for (let k = 0; k < 50; k++) row.querySelector('.sbuy').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    Shop.tab = 'bd'; Shop.render(false); const bdRow = document.querySelector('#shop-grid .srow[data-bd]'); let bd = null;
    if (bdRow) { const id = bdRow.dataset.bd; Tank.owned.delete(id); Shop.render(false); const r2 = document.querySelector(`#shop-grid .srow[data-bd="${id}"]`); let n = 0; const orig = Tank.owned.add.bind(Tank.owned); Tank.owned.add = v => { n++; return orig(v); };
      for (let k = 0; k < 300; k++) { const bb = r2.querySelector('[data-bdbuy]') || r2.querySelector('.tbtn .sbuy:last-child'); bb && bb.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      await new Promise(r => setTimeout(r, 600)); bd = { id, adds: n }; }
    return { stock: it.stock, spent: before - G.shillings, price: it.price, bd };
  });
  console.log(JSON.stringify(r), errs.length ? 'ERR ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
