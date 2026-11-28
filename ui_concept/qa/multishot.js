// node multishot.js outdir name=code@wait ...   (each step runs in a FRESH page so states don't leak)
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [out, ...steps] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const st of steps) {
    const [name, rest] = [st.slice(0, st.indexOf('=')), st.slice(st.indexOf('=') + 1)];
    const [code, wait = '1200'] = rest.split('@@');
    const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
    const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html');
    await p.waitForFunction(() => window.__ready).catch(() => errs.push('NOT READY'));
    await p.evaluate(code).catch(e => errs.push('EVAL ' + e.message));
    await p.waitForTimeout(+wait);
    await p.screenshot({ path: `${out}/${name}.png`, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    console.log(name, errs.length ? errs.join(' | ') : 'ok');
    await p.close();
  }
  await b.close();
})();
