const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader'] }); const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
  await p.goto('file:///home/user/figma-mcp-workspace/ui_concept/dist/Build_a_Terrarium_UI_Concept.html'); await p.waitForFunction(() => window.__ready);
  await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => ['#area-tag', '#area-name', '#area .txt', '#area .tag', '#area .nm'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return s + ' ' + [r.x, r.y, r.width, r.height].map(Math.round).join(','); }).join('\n') + '\n' + document.querySelector('#area .txt').innerHTML.slice(0, 600)));
  await b.close(); })();
