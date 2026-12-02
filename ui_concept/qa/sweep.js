// Full bug sweep: every panel x every weather x Christmas on/off, plus the main flows. Reports page/console errors and
// text that overflows its button (a label wider than its skin). Usage: node qa/sweep.js
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } }), errs = [], over = new Set();
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready);
  const W = ms => p.waitForTimeout(ms);
  const overflow = async tag => { const r = await p.evaluate(() => [...document.querySelectorAll('.pw.open .skin.btn, .pw.open .skin, #hud .skin')].filter(s => s.offsetParent).flatMap(s => {
      const c = s.querySelector(':scope > .content'); if (!c) return []; const sr = s.getBoundingClientRect(); if (sr.width < 30) return [];
      return [...c.querySelectorAll(':scope > .t')].filter(t => { const r = t.getBoundingClientRect(); return r.width > 4 && (r.left < sr.left - 2 || r.right > sr.right + 2); }).map(t => (s.id || s.className.split(' ').slice(0, 3).join('.')) + ' "' + t.textContent.trim().slice(0, 24) + '"'); }));
    r.forEach(x => over.add(tag + ': ' + x)); };
  const panels = await p.evaluate(() => Object.keys(Panels.defs));
  for (const xm of [false, true]) {
    await p.evaluate(x => Xmas.set(x), xm);
    for (const th of ['day', 'snow', 'night', 'toxic', 'blossom']) {
      await p.evaluate(t => Theme.set(t), th);
      for (const id of panels) { await p.evaluate(i => { if (G.area !== 'plot' && (i === 'hub' || i === 'edit')) Teleport.go('plot'); Panels.open(i); }, id); await W(420); if (th === 'day') await overflow(id + (xm ? ' xmas' : '')); await p.evaluate(() => Panels.close(true)); }
    }
  }
  await p.evaluate(() => Theme.set('day'));
  // flows
  const flows = {
    hatch5: async () => { await p.evaluate(() => Hatch.start({ count: 5, rars: ['mythic', 'legendary'], first: true })); await W(2300); for (let i = 0; i < 5; i++) { await p.evaluate(() => document.querySelector('.hatch-actions [data-act]')?.click()); await W(1000); } await W(800); },
    hatchSmall: async () => { await p.evaluate(() => Hatch.start({ rar: 'rare', count: 3 })); await W(1500); },
    daily7: async () => { await p.evaluate(() => { G.daily.day = 7; Panels.open('daily'); }); await W(600); await p.evaluate(() => Daily.claimAll()); await W(5000); await p.evaluate(() => document.querySelector('.d7-ok')?.click()); await W(1500); await p.evaluate(() => Panels.close(true)); },
    nextDay: async () => { await p.evaluate(() => Daily.nextDay()); await W(300); const n = await p.evaluate(() => [...document.querySelectorAll('.cal-n')].map(x => x.textContent)); if (new Set(n).size > 1) errs.push('calendar numbers out of sync ' + n); },
    tutorial: async () => { await p.evaluate(() => Tutorial.start()); await W(500); for (const i of [1, 2, 3, 4, 5]) { await p.evaluate(k => Tutorial.go(k), i); await W(700); } await p.evaluate(() => Tutorial.finish()); await W(500); },
    tutorialDismiss: async () => { await p.evaluate(() => Tutorial.start()); await W(400); await p.evaluate(() => Panels.open('store')); await W(500); if (await p.evaluate(() => Tutorial.on)) errs.push('tutorial did not dismiss'); await p.evaluate(() => Panels.close(true)); },
    admin: async () => { await p.evaluate(() => Panels.open('admin')); await W(500); await p.evaluate(() => { document.querySelector('[data-a="xmas"]').click(); document.querySelector('[data-a="xmas"]').click(); BookTest.set('x', 10); BookTest.set('y', 50); BookTest.set('z', -20); document.querySelector('[data-a="bt:reset"]').click(); document.querySelector('[data-a="bt:show"]').click(); }); await W(300); await p.evaluate(() => Panels.close(true)); },
    incubators: async () => { await p.evaluate(() => Incubators.show()); await W(600); await p.evaluate(() => document.querySelector('.inc.ready [data-i]')?.click()); await W(2500); await p.evaluate(() => { Incubators.hide(true); if (Hatch.busy) document.querySelector('.hatch-actions [data-act]')?.click(); }); await W(1500); },
    cardView: async () => { await p.evaluate(() => { Panels.open('guide'); }); await W(400); await p.evaluate(() => CardView.show(SPECIES[1])); await W(800); await p.evaluate(() => CardView.close()); await W(400); await p.evaluate(() => Panels.close(true)); },
    upgradesPoor: async () => { await p.evaluate(() => { Panels.open('upgrades'); Cash.add(-G.shillings + 1000); }); await W(500); const g = await p.evaluate(() => document.querySelectorAll('#upg-grid .sbuy.green').length); if (g) errs.push('upgrades green while poor: ' + g); await p.evaluate(() => { Cash.add(5e6); }); await W(400); await p.evaluate(() => Panels.close(true)); },
    advent: async () => { await p.evaluate(() => { Xmas.set(true); Panels.open('daily'); }); await W(700); await p.evaluate(() => document.querySelector('[data-claimall]').click()); await W(1800);
      const st = await p.evaluate(() => ({ open: document.querySelectorAll('.adv.open').length, hidden: [...document.querySelectorAll('.adv.shut .adv-in')].every(x => x.classList.contains('hid')), title: document.querySelector('#p-daily .phead .ttl').textContent.trim() }));
      if (!st.open || !st.hidden || !/Advent/.test(st.title)) errs.push('advent wrong ' + JSON.stringify(st)); await p.evaluate(() => { Daily.nextDay(); }); await W(300); await p.evaluate(() => { Panels.close(true); Xmas.set(false); }); await W(300);
      const t2 = await p.evaluate(() => document.querySelector('#btn-daily .content > .t').textContent.trim()); if (!/Daily/.test(t2)) errs.push('title not restored ' + t2); },
    fineTune: async () => { await p.evaluate(() => Sidebar.screen('edit')); await W(900); await p.evaluate(() => [...document.querySelectorAll('#p-edit [data-etab]')].find(x => x.dataset.etab === 'tune').click()); await W(60);
      const n = await p.evaluate(() => document.querySelectorAll('#edit-body .rin').length); if (!n) errs.push('fine-tune has no entrance animation'); await W(600); await p.evaluate(() => Panels.close(true)); },
    starterEnd: async () => { await p.evaluate(() => Starter.takeAway('expired')); await W(700); const top = await p.evaluate(() => getComputedStyle(document.querySelector('#tile-eggs')).top); if (top !== '461px') errs.push('eggs not centred: ' + top); },
  };
  for (const [n, f] of Object.entries(flows)) { const before = errs.length; try { await f(); } catch (e) { errs.push(n + ' THREW ' + e.message); } console.log(n.padEnd(16), errs.length > before ? 'ERRORS' : 'ok'); }
  console.log('\npanels x themes x xmas:', panels.length * 10, 'opens');
  console.log('errors:', errs.length ? '\n  ' + [...new Set(errs)].join('\n  ') : 'none');
  console.log('text overflow:', over.size ? '\n  ' + [...over].join('\n  ') : 'none');
  await b.close();
})();
