const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1464, height: 824 } });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
  await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => Hatch.start({ rar: 'mythic' })); await p.waitForTimeout(7500);
  const fps = async label => { const r = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f); else res(n / 1.5); }; requestAnimationFrame(f); })); console.log(label.padEnd(34), r.toFixed(1)); };
  await fps('baseline');
  const hide = async (label, sel) => { await p.evaluate(s => document.querySelectorAll(s).forEach(e => e.style.display = 'none'), sel); await p.waitForTimeout(300); await fps('- ' + label); };
  await hide('foil + sheen + glare', '.foilwrap,.glarewrap');
  await hide('fx canvases', '#hatch-fx');
  await hide('rays + glow', '.hatch-rays,.hatch-glow,.raywrap');
  await hide('motes', '.lyr.motes');
  await hide('window layers', '.lyr.win');
  await hide('creature + fg', '.lyr.creature,.lyr.fg');
  await hide('everything but base', '.lyr:not(.base)');
  await b.close();
})();
