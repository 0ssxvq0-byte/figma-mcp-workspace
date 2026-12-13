// Exports everything an implementer needs for the Beta Admin Panel (admin2):
//   Reference/screens/*.png     full 1920x1080 reference screenshots of every tab + important states
//   Layout/<state>.json         every painted node under the panel: box (relative to the panel), colours, gradients, border, radius, shadow, font, flex/grid
//   Assets/Icons/*.png          every icon/image used (PNG), Assets/assets_manifest.json
//   Assets/Skins/*.png          9-slice surfaces rendered from the real CSS (2x), Assets/skins_manifest.json (slice insets)
//   Assets/Fonts/ComicNeueAngular-Bold.ttf
// Usage: node tools/spec2/export_admin.js <outdir>   (build the concept first)
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const out = path.resolve(process.argv[2]); for (const d of ['Reference/screens', 'Layout', 'Assets/Icons', 'Assets/Skins', 'Assets/Fonts']) fs.mkdirSync(path.join(out, d), { recursive: true });
const URL = 'file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html');
const CAPTURE = () => {
  const root = document.querySelector('#p-admin2'), R = root.getBoundingClientRect(), sc = R.width / 1560, nodes = [];
  const px = v => Math.round(parseFloat(v) * 100) / 100 || 0;
  const walk = (el, depth, parent) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (cs.display === 'none' || r.width < 1 || r.height < 1) return;
    const cls = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).join('.'), id = el.id;
    const bgi = cs.backgroundImage !== 'none' ? cs.backgroundImage : '', bgc = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : '';
    const bw = px(cs.borderTopWidth), shadow = cs.boxShadow !== 'none' ? cs.boxShadow : '', isT = el.classList.contains('t') && el.querySelector(':scope > .f'), isImg = el.tagName === 'IMG';
    const painted = bgi || bgc || bw || shadow || isImg || isT || ['INPUT', 'TEXTAREA'].includes(el.tagName) || (el.children.length === 0 && el.textContent.trim());
    const n = { n: (id ? '#' + id : '') + (cls ? '.' + cls : '') || el.tagName.toLowerCase(), d: depth, x: px((r.left - R.left) / sc), y: px((r.top - R.top) / sc), w: px(r.width / sc), h: px(r.height / sc) };
    if (isT) { n.text = el.textContent.trim().slice(0, 80); n.fs = px(cs.getPropertyValue('--fs')); n.tf = (el.getAttribute('style') || '').match(/--tf:var\(--tf-([a-z]+)\)/)?.[1] || 'white'; n.align = getComputedStyle(el.querySelector('.f')).textAlign; }
    else if (el.children.length === 0 && el.textContent.trim() && !isImg) { n.text = el.textContent.trim().slice(0, 80); n.font = cs.fontSize + ' ' + cs.fontWeight + ' ' + cs.fontFamily.split(',')[0]; n.color = cs.color; }
    if (isImg) { n.img = el.getAttribute('data-key') || ''; n.src = el.src.slice(0, 40); n.fit = cs.objectFit; }
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { n.placeholder = el.placeholder; n.value = el.value; n.font = cs.fontSize + ' ' + cs.fontWeight; n.color = cs.color; }
    if (bgi) n.bgImage = bgi.slice(0, 600); if (bgc) n.bg = bgc; if (bw) { n.border = `${bw}px ${cs.borderTopStyle} ${cs.borderTopColor}`; } const rad = cs.borderTopLeftRadius; if (px(rad)) n.radius = rad;
    if (shadow) n.shadow = shadow.slice(0, 400); if (cs.opacity !== '1') n.opacity = cs.opacity; if (cs.filter !== 'none') n.filter = cs.filter.slice(0, 120);
    if (cs.transform !== 'none') n.transform = cs.transform; if (cs.overflow !== 'visible') n.overflow = cs.overflow;
    if (cs.display.includes('flex')) { n.flex = `${cs.flexDirection} gap:${cs.gap} align:${cs.alignItems} justify:${cs.justifyContent}`; } if (cs.display === 'grid') n.grid = `${cs.gridTemplateColumns.split(' ').length}col gap:${cs.gap}`;
    if (cs.padding !== '0px') n.pad = cs.padding; if (cs.zIndex !== 'auto') n.z = cs.zIndex; if (cs.position !== 'static') n.pos = cs.position;
    if (painted || el.children.length) nodes.push(n);
    for (const c of el.children) walk(c, depth + 1, n);
  };
  walk(root.querySelector('.panel'), 0);
  // header icon (outside .panel)
  const hi = root.querySelector('.phead-icon'); if (hi) { const r = hi.getBoundingClientRect(); nodes.push({ n: '.phead-icon', d: 0, x: px((r.left - R.left) / sc), y: px((r.top - R.top) / sc), w: px(r.width / sc), h: px(r.height / sc) }); }
  return nodes;
};
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.evaluate(() => { S.sound = false; document.querySelectorAll('#tutorial,.tut').forEach(n => n.remove()); Panels.open('admin2'); Admin2.sample(); });
  await p.waitForTimeout(900);
  const used = new Set(), manifest = {};
  const grab = async name => {
    await p.waitForTimeout(450);
    await p.evaluate(() => { document.querySelectorAll('#p-admin2 img').forEach(i => { if (i.dataset.key) return; for (const k in ASSETS) if (ASSETS[k] === i.getAttribute('src')) { i.dataset.key = k; break; } }); });
    fs.writeFileSync(path.join(out, 'Layout', name + '.json'), JSON.stringify(await p.evaluate(CAPTURE)));
    await p.locator('#stage').screenshot({ path: path.join(out, 'Reference/screens', name + '.png') });
    (await p.evaluate(() => [...document.querySelectorAll('#p-admin2 img')].map(i => i.dataset.key).filter(Boolean))).forEach(k => used.add(k));
  };
  const go = t => p.evaluate(t => Admin2.go(t, true), t), click = s => p.locator('#p-admin2 ' + s).first().click();
  for (const t of ['home', 'players', 'events', 'weather', 'give', 'economy', 'effects', 'mod', 'tp', 'announce', 'polls', 'codes', 'server', 'logs', 'cmdr', 'dev']) { await go(t); await grab('tab_' + t); }
  await go('players'); await p.locator('#p-admin2 [data-pid="d1"]').click();
  for (const [i, n] of [[0, 'overview'], [1, 'give'], [2, 'effects'], [3, 'moderate'], [4, 'teleport']]) { await p.locator(`#p-admin2 [data-seg="psub"] button[data-v="${i}"]`).click(); await grab('players_' + n); }
  await go('events'); await click('[data-a2="evstart:money"]'); await click('[data-a2="evstart:luck"]'); await p.waitForTimeout(500); await grab('events_active');
  await go('give'); await click('[data-pick="g-all"]'); await grab('picker_all'); await p.locator('#p-admin2 [data-pkrar="legendary"]').click(); await grab('picker_legendary');
  await p.locator('#p-admin2 [data-pkrar="all"]').click(); await p.locator('#p-admin2 [data-pkcat="egg"]').click(); await p.locator('#p-admin2 [data-pkit]').nth(2).click(); await p.waitForTimeout(300); await click('[data-a2="give:item:g-all"]'); await p.waitForTimeout(600); await grab('give_toast');
  await go('codes'); await click('[data-a2="code:addrw"]'); await grab('codes_two_rewards');
  await go('cmdr'); await p.fill('#a2-cmd', 'give'); await grab('cmdr_typing'); await p.fill('#a2-cmd', 'help'); await p.keyboard.press('Enter'); await grab('cmdr_output');
  await go('weather'); await click('[data-tg="xmas"]'); await grab('weather_xmas_on'); await click('[data-tg="xmas"]');
  // ---------- icons ----------
  const catIcons = await p.evaluate(() => [...new Set(A2CATS.flatMap(c => [c.icon, ...c.items.map(i => i.icon)]).concat(A2CMDS.map(c => c[3]), A2EV.map(e => e[1]), A2EFX.map(e => e[1]), A2TABS.map(t => 'pk/' + t[2]), ['pk/shield', 'pk/person', 'pk/admin', 'voxel/Terrarium', 'voxel/Shilling']))]);
  catIcons.forEach(k => used.add(k));
  const srcs = await p.evaluate(keys => keys.map(k => [k, ASSETS[k] || null]), [...used]);
  const pg2 = await b.newPage({ viewport: { width: 256, height: 256 } }); const am = [];
  for (const [k, src] of srcs) {
    if (!src) continue; const file = k.replace('/', '__') + '.png', m = src.match(/^data:([^;,]+)/)?.[1];
    if (m === 'image/png') { const buf = Buffer.from(src.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, 'Assets/Icons', file), buf); am.push({ key: k, file: 'Assets/Icons/' + file, type: 'png', px: buf.readUInt32BE(16) + 'x' + buf.readUInt32BE(20) }); }
    else { await pg2.setContent(`<body style="margin:0;background:transparent"><img src="${src}" style="width:256px;height:256px;display:block"></body>`); await pg2.waitForTimeout(40); await pg2.screenshot({ path: path.join(out, 'Assets/Icons', file), omitBackground: true }); am.push({ key: k, file: 'Assets/Icons/' + file, type: 'svg-rendered', px: '256x256' }); }
  }
  const usedBy = {}; Object.assign(manifest, { icons: am }); fs.writeFileSync(path.join(out, 'Assets/assets_manifest.json'), JSON.stringify(manifest, null, 1));
  fs.copyFileSync(path.resolve(__dirname, '../../assets/misc/ComicNeueAngular-Bold.ttf'), path.join(out, 'Assets/Fonts/ComicNeueAngular-Bold.ttf'));
  // ---------- 9-slice skins rendered from the real CSS ----------
  const SK = []; const add = (name, html, w, h, slice, note) => SK.push({ name, html, w, h, slice, note });
  for (const c of ['red', 'blue', 'green', 'lime', 'gold', 'orange', 'purple', 'emerald', 'gray', 'dark', 'metal']) add('skin_' + c, `<div class="skin ${c}" style="width:240px;height:96px"><div class="content"></div></div>`, 240, 96, 11, 'Button / tab / chip surface. Border 3 + radius 8 + hard 3px ink drop + soft shadow.');
  add('tab_selected_ring', `<div class="skin blue a2tab on" style="width:240px;height:60px"><div class="content"></div></div>`, 240, 60, 14, 'Selected tab: skin + white 3px ring + glow (use over skin_<accent>).');
  add('glass_card', `<div class="a2c" style="width:400px;height:200px"></div>`, 400, 200, 14, 'Glass card body, rgba(30,44,86,.52)->rgba(14,22,48,.6), 3px ink border, radius 12, hard 3px drop.');
  for (const c of ['red', 'blue', 'green', 'gold', 'orange', 'purple', 'emerald', 'gray', 'dark']) add('card_header_' + c, `<div class="a2c ${c}" style="width:400px;height:54px;border-bottom:0;box-shadow:none"><div class="a2c-h" style="border-bottom:0"></div></div>`, 400, 54, 14, 'Card header band (54px high, colour gradient + facets).');
  add('chip_off', `<div class="a2cp" style="width:96px;height:44px"></div>`, 96, 44, 12, 'Option chip, unselected.'); add('chip_on', `<div class="a2cp on" style="width:96px;height:44px;--cc1:#6be0ff;--cc2:#1c8cf0"></div>`, 96, 44, 12, 'Option chip, selected (blue). Gold/green variants recolour the gradient.');
  add('chip_on_gold', `<div class="a2cp on" style="width:96px;height:44px;--cc1:#ffd54a;--cc2:#ff9000"></div>`, 96, 44, 12, 'Selected chip, gold (multipliers).'); add('chip_on_green', `<div class="a2cp on" style="width:96px;height:44px;--cc1:#8af02a;--cc2:#3aa80f"></div>`, 96, 44, 12, 'Selected chip, green (quantities).');
  add('stepper', `<div class="a2step" style="width:360px;height:52px"></div>`, 360, 52, 14, 'Light stepper field (arrow buttons are separate children).'); add('input', `<input class="ainput" style="width:360px;height:54px">`, 360, 54, 14, 'Text field, #f2f5ee.');
  add('switch_off', `<button class="a2sw" style="position:relative"><i class="k"></i></button>`, 92, 42, 20, 'Switch track OFF (knob is a separate circle).'); add('switch_on', `<button class="a2sw on"><i class="k"></i></button>`, 92, 42, 20, 'Switch track ON.');
  add('scope_track', `<div class="a2scope" style="width:470px;height:68px"></div>`, 470, 68, 18, 'Global/This Server track.'); add('scope_knob_global', `<div class="a2scope" style="width:240px;height:68px;padding:0;background:none;border:0;box-shadow:none"><i class="knob" style="left:0;width:240px;top:0;bottom:0"></i></div>`, 240, 68, 14, 'Scope knob, purple.');
  add('scope_knob_server', `<div class="a2scope srv" style="width:240px;height:68px;padding:0;background:none;border:0;box-shadow:none"><i class="knob" style="left:0;width:240px;top:0;bottom:0;transform:none;background:linear-gradient(180deg,#a8f23a,#2fae10)"></i></div>`, 240, 68, 14, 'Scope knob, green.');
  add('glass_row', `<div class="a2prow" style="width:360px;height:74px"></div>`, 360, 74, 14, 'Player row (unselected).'); add('glass_row_selected', `<div class="a2prow on" style="width:360px;height:74px"></div>`, 360, 74, 14, 'Player row (selected, blue + white ring).');
  add('tile', `<div class="a2tile" style="width:300px;height:88px"></div>`, 300, 88, 14, 'Stat tile.'); add('item_tile', `<div class="a2it" style="width:150px;height:150px"></div>`, 150, 150, 14, 'Picker tile (bottom rarity strip recoloured per item).');
  add('event_card', `<div class="a2ev" style="width:600px;height:300px"></div>`, 600, 300, 14, 'Event card body (header band is separate).'); add('picker_button', `<div class="a2pkb" style="width:420px;height:76px"></div>`, 420, 76, 14, 'Item picker button (inset).');
  add('terminal', `<div class="a2term" style="width:400px;height:140px"></div>`, 400, 140, 14, 'Console output well.'); add('cmd_row', `<div class="a2cmd" style="width:600px;height:70px"></div>`, 600, 70, 14, 'Command row.');
  const pg3 = await b.newPage({ viewport: { width: 900, height: 500 }, deviceScaleFactor: 2 }); await pg3.goto(URL); await pg3.waitForTimeout(1200);
  await pg3.evaluate(() => { document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent'; [...document.body.children].forEach(c => c.style.display = 'none'); const h = document.createElement('div'); h.id = 'sample'; h.style.cssText = 'position:fixed;left:30px;top:30px;padding:24px;background:transparent'; document.body.appendChild(h); });
  const sm = [];
  for (const s of SK) {
    await pg3.evaluate(html => { document.getElementById('sample').innerHTML = html; }, s.html); await pg3.waitForTimeout(60);
    await pg3.locator('#sample').screenshot({ path: path.join(out, 'Assets/Skins', s.name + '.png'), omitBackground: true });
    sm.push({ name: s.name, file: 'Assets/Skins/' + s.name + '.png', scale: 2, content_px: [s.w, s.h], padding_px: 24, png_px: [(s.w + 48) * 2, (s.h + 48) * 2], slice_center_png_px: { left: (24 + s.slice) * 2, top: (24 + s.slice) * 2, right: (24 + s.slice) * 2, bottom: (24 + s.slice) * 2 }, note: s.note });
  }
  fs.writeFileSync(path.join(out, 'Assets/skins_manifest.json'), JSON.stringify(sm, null, 1));
  console.log('states:', fs.readdirSync(path.join(out, 'Layout')).length, 'icons:', am.length, 'skins:', sm.length, 'errors:', errs);
  await b.close();
})();
