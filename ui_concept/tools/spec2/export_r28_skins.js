// 9-slice surfaces for the Round 28 screens, rendered from the real CSS (2x). Usage: node tools/spec2/export_r28_skins.js <outdir>
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const out = path.resolve(process.argv[2]); fs.mkdirSync(out, { recursive: true }); const URL = 'file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html');
const SK = [
  ['poll_card_frame', `<div class="pollcard" style="position:relative;left:0;top:0;opacity:1;transform:none;width:740px;height:360px;pointer-events:none"></div>`, 740, 360, 16, 'Poll card body (purple dark glass, 3.5px ink border, radius 16)'],
  ['poll_row', `<div class="pc-row" style="width:640px;height:62px"></div>`, 640, 62, 14, 'Poll answer row (dark); colour bar and letter badge are separate'],
  ['poll_tab', `<div class="polltab show" style="position:relative;left:0;top:0;width:64px;height:180px;transform:none"><div class="skin purple" style="border-radius:14px 0 0 14px"></div></div>`, 64, 180, 14, 'Collapsed poll tab'],
  ['wscap_frame', `<div class="wscap show" style="position:relative;left:0;top:0;transform:none;width:200px;height:150px"></div>`, 200, 150, 12, 'WalkSpeed cap card'],
  ['dw3_hint_bar', `<div id="dw3-hint" class="in" style="position:relative;left:0;top:0;transform:none;opacity:1;width:1030px;height:84px"></div>`, 1030, 84, 16, '3-point tool hint bar'],
  ['dw3_step_off', `<div class="dw3-st" style="width:150px"></div>`, 150, 46, 22, 'Step pill (idle)'], ['dw3_step_now', `<div class="dw3-st now" style="width:150px"></div>`, 150, 46, 22, 'Step pill (current)'], ['dw3_step_done', `<div class="dw3-st done" style="width:150px"></div>`, 150, 46, 22, 'Step pill (done)'],
  ['loading_bar_track', `<div class="ld-bar" style="position:relative;left:0;top:0;width:1100px;height:54px"></div>`, 1100, 54, 26, 'Loading bar track (fill is a separate lime gradient with stripes)'],
  ['suggestion_panel', `<div class="a2sug-in" style="width:1000px;height:200px"></div>`, 1000, 200, 14, 'CMDR suggestion dropdown'], ['cmd_bar', `<div class="a2cmd-bar" style="width:1000px;height:64px"></div>`, 1000, 64, 16, 'CMDR input bar'],
  ['category_tile', `<div class="a2cat" style="width:200px;height:150px"></div>`, 200, 150, 14, 'Category launcher tile'], ['picker_action_bar', `<div class="a2pgp-bar on" style="width:1200px;height:92px"></div>`, 1200, 92, 14, 'Picker action bar'],
  ['cmdr_hud_button', `<div class="skin dark" style="width:102px;height:44px"></div>`, 102, 44, 11, 'HUD Cmdr button'], ['classic_cmdr_page', `<div id="cmdr-classic" class="in" style="position:relative;transform:none;width:900px;height:240px"></div>`, 900, 240, 10, 'Classic Cmdr terminal'],
];
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 700 }, deviceScaleFactor: 2 }); await p.goto(URL); await p.waitForTimeout(1300);
  await p.evaluate(() => { document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent'; [...document.body.children].forEach(c => c.style.display = 'none'); const h = document.createElement('div'); h.id = 'sample'; h.style.cssText = 'position:fixed;left:20px;top:20px;padding:24px;background:transparent;'; document.body.appendChild(h); });
  const man = [];
  for (const [name, html, w, h, slice, note] of SK) {
    await p.evaluate(html => { document.getElementById('sample').innerHTML = html; }, html); await p.waitForTimeout(80);
    await p.locator('#sample').screenshot({ path: path.join(out, name + '.png'), omitBackground: true });
    man.push({ name, file: 'Assets/Skins_R28/' + name + '.png', scale: 2, content_px: [w, h], padding_px: 24, png_px: [(w + 48) * 2, (h + 48) * 2], slice_center_png_px: { left: (24 + slice) * 2, top: (24 + slice) * 2, right: (24 + slice) * 2, bottom: (24 + slice) * 2 }, note });
  }
  fs.writeFileSync(path.join(out, '..', 'skins_r28_manifest.json'), JSON.stringify(man, null, 1)); console.log(man.length, 'skins'); await b.close();
})();
