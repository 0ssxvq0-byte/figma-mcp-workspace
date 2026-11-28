// usage: node shot.js out.png [js-to-eval-before-shot] [waitMs]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [out, code = '', wait = '400', w = '1920', h = '1080'] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: +w + 272, height: +h }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text()); });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 15000 }).catch(() => errs.push('NOT READY'));
  if (code) await p.evaluate(code).catch(e => errs.push('EVAL ' + e.message));
  await p.waitForTimeout(+wait);
  await p.screenshot({ path: out });
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
