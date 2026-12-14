// Round 28 reference export: screenshots (1920x1080 JPG) + measured layout JSON for every new screen/state.
// Usage: node tools/spec2/export_r28.js <outdir>   (build the concept first)
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const out = path.resolve(process.argv[2]); for (const d of ['Screens', 'Layout']) fs.mkdirSync(path.join(out, d), { recursive: true });
const URL = 'file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html');
const CAPTURE = rootSel => {
  const root = document.querySelector(rootSel); if (!root) return null; const stage = document.querySelector('#stage').getBoundingClientRect(), sc = STAGE.scale, nodes = [];
  const px = v => Math.round(parseFloat(v) * 100) / 100 || 0;
  const walk = (el, depth) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (cs.display === 'none' || r.width < 1 || r.height < 1) return;
    const cls = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).join('.'), id = el.id, bgi = cs.backgroundImage !== 'none' ? cs.backgroundImage : '', bgc = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : '';
    const bw = px(cs.borderTopWidth), shadow = cs.boxShadow !== 'none' ? cs.boxShadow : '', isT = el.classList.contains('t') && el.querySelector(':scope > .f'), isImg = el.tagName === 'IMG';
    const n = { n: (id ? '#' + id : '') + (cls ? '.' + cls : '') || el.tagName.toLowerCase(), d: depth, x: px((r.left - stage.left) / sc), y: px((r.top - stage.top) / sc), w: px(r.width / sc), h: px(r.height / sc) };
    if (isT) { n.text = el.textContent.trim().slice(0, 80); n.fs = px(cs.getPropertyValue('--fs')); n.tf = (el.getAttribute('style') || '').match(/--tf:var\(--tf-([a-z]+)\)/)?.[1] || 'white'; }
    else if (el.children.length === 0 && el.textContent.trim() && !isImg) { n.text = el.textContent.trim().slice(0, 80); n.font = cs.fontSize + ' ' + cs.fontWeight; n.color = cs.color; }
    if (isImg) n.img = el.dataset.key || ''; if (el.tagName === 'INPUT') { n.placeholder = el.placeholder; n.value = el.value; n.font = cs.fontSize; n.color = cs.color; }
    if (bgi) n.bgImage = bgi.slice(0, 500); if (bgc) n.bg = bgc; if (bw) n.border = `${bw}px ${cs.borderTopStyle} ${cs.borderTopColor}`; if (px(cs.borderTopLeftRadius)) n.radius = cs.borderTopLeftRadius;
    if (shadow) n.shadow = shadow.slice(0, 300); if (cs.opacity !== '1') n.opacity = cs.opacity; if (cs.transform !== 'none') n.transform = cs.transform;
    if (cs.display.includes('flex')) n.flex = `${cs.flexDirection} gap:${cs.gap} align:${cs.alignItems} justify:${cs.justifyContent}`; if (cs.display === 'grid') n.grid = `${cs.gridTemplateColumns.split(' ').length}col gap:${cs.gap}`;
    if (cs.padding !== '0px') n.pad = cs.padding; if (cs.zIndex !== 'auto') n.z = cs.zIndex;
    if (bgi || bgc || bw || shadow || isImg || isT || n.text || el.children.length) nodes.push(n); for (const c of el.children) walk(c, depth + 1);
  };
  walk(root, 0); return nodes;
};
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 2192, height: 1080 } }); const errs = [], index = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1600); await p.evaluate(() => { S.sound = false; document.querySelectorAll('#tutorial,.tut').forEach(n => n.remove()); });
  const grab = async (name, roots, note) => {
    await p.waitForTimeout(450); await p.evaluate(() => document.querySelectorAll('img').forEach(i => { if (i.dataset.key) return; for (const k in ASSETS) if (ASSETS[k] === i.getAttribute('src')) { i.dataset.key = k; break; } }));
    const lay = {}; for (const r of roots) lay[r] = await p.evaluate(CAPTURE, r); fs.writeFileSync(path.join(out, 'Layout', name + '.json'), JSON.stringify(lay));
    const png = await p.locator('#stage').screenshot(); require('fs').writeFileSync(path.join(out, 'Screens', name + '.png'), png); index.push({ name, roots, note });
  };
  const ev = f => p.evaluate(f), clear = () => p.evaluate(() => { Notify.live.slice().forEach(r => r.close()); });
  // ---- A1 driftwood
  await ev(() => R28.run('dw')); await p.waitForTimeout(900); await grab('A1_01_finetune_driftwood', ['#p-edit'], 'Edit Tank > Fine-Tune with a Custom Driftwood piece selected');
  await ev(() => $('#dw-3pt').click()); await p.waitForTimeout(500); await grab('A1_02_3pt_wait_start', ['#dw3', '#dw3-hint'], 'tool active, waiting for point 1 (Start)');
  const surf = await p.locator('#dw3 .dw3-surface').boundingBox(), sc = await ev(() => STAGE.scale), at = (x, y) => p.mouse.click(surf.x + x * sc, surf.y + y * sc);
  await at(100, 100); await p.waitForTimeout(400); await grab('A1_03_3pt_error_outside', ['#dw3-hint'], 'click outside the soil: "Click inside the tank"'); await p.waitForTimeout(1400);
  await at(150, 480); await p.waitForTimeout(450); await grab('A1_04_3pt_wait_bend', ['#dw3', '#dw3-hint'], 'point 1 placed (green S marker), waiting for Bend');
  await at(380, 452); await p.waitForTimeout(450); await grab('A1_05_3pt_wait_end', ['#dw3', '#dw3-hint'], 'point 2 placed (gold B marker) + live preview line, waiting for End');
  await at(640, 495); await p.waitForTimeout(250); await grab('A1_06_3pt_sending', ['#dw3', '#dw3-hint'], 'third point placed, request sent: "Shaping..."'); await p.waitForTimeout(1300); await clear(); await ev(() => Notify.toast({ kind: 'ok', title: 'Driftwood shaped', sub: 'Length 25 · Arch 24 · Rise -19', key: 'x' })); await grab('A1_07_3pt_success', ['#p-edit'], 'result toast, sliders refreshed');
  await ev(() => { DW.begin(Tank.cur); }); await p.waitForTimeout(400); await at(150, 480); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(450); await grab('A1_08_3pt_cancelled', ['#p-edit'], 'Esc or Cancel: tool closes, "Cancelled" toast');
  // ---- A2 walkspeed
  await ev(() => { Panels.close(true); Notify.live.slice().forEach(r => r.close()); WS.cap = null; WS.set(16); }); await p.waitForTimeout(600); await grab('A2_01_hidden_below_30', ['#wscap'], 'WalkSpeed 16: widget hidden (off-screen right)');
  await ev(() => WS.set(80)); await p.waitForTimeout(700); await grab('A2_02_shown_off', ['#wscap'], 'WalkSpeed above 30: slides in, no cap ("Off")');
  await ev(() => WS.submit('120')); await p.waitForTimeout(600); await grab('A2_03_capped', ['#wscap'], 'cap 120 applied: green ring, ON chip, toast'); await clear();
  await ev(() => WS.submit('5000')); await p.waitForTimeout(350); await grab('A2_04_invalid_shake', ['#wscap'], 'invalid value: shake + red hint, previous value kept');
  // ---- A3 poll
  await ev(() => { WS.cap = null; WS.set(16); Notify.live.slice().forEach(r => r.close()); R28.run('poll'); }); await p.waitForTimeout(1900); await grab('A3_01_open_unvoted', ['#pollcard'], 'poll card open, unvoted: live counts per answer');
  await ev(() => Poll.vote(1)); await p.waitForTimeout(900); await grab('A3_02_voted_results', ['#pollcard'], 'after voting: chosen row marked, results live'); await clear();
  await p.waitForTimeout(1800); await grab('A3_03_collapsed_tab', ['#polltab'], 'collapsed to a tab on the right edge');
  await ev(() => Poll.peek()); await p.waitForTimeout(800); await grab('A3_04_hover_reopen', ['#pollcard'], 'hovering the tab reopens the card for 10 s');
  await ev(() => Poll.end()); await p.waitForTimeout(700); await grab('A3_05_ended', [], 'poll ended: card and tab removed, toast with the winner');
  // ---- A11 loading
  await ev(() => { Notify.live.slice().forEach(r => r.close()); Loading.show(9000); }); await p.waitForTimeout(1300); await grab('A11_01_loading_start', ['#loading'], 'loading screen, early (egg intact, "Planting ferns...")');
  await p.waitForTimeout(2800); await grab('A11_02_loading_mid', ['#loading'], 'mid loading: cracks appear, beetle on the bar');
  await ev(() => $('#ld-egg').dispatchEvent(new PointerEvent('pointerdown'))); await p.waitForTimeout(150); await ev(() => $('#ld-egg').dispatchEvent(new PointerEvent('pointerdown'))); await p.waitForTimeout(350); await grab('A11_03_loading_egg_tap', ['#loading'], 'player taps the egg: squash, sparkles, "Egg taps" counter');
  await p.waitForTimeout(3600); await grab('A11_04_loading_late', ['#loading'], 'almost done: egg shakes fast, strong crack glow'); await p.waitForTimeout(2000); await grab('A11_05_loading_hatch', ['#loading'], 'ready: egg hatches, confetti, screen fades out'); await p.waitForTimeout(2200);
  // ---- B3 classic cmdr + HUD button
  await ev(() => { CmdrClassic.on = false; CmdrClassic.toggle(); }); await p.waitForTimeout(700); await grab('B3_00_classic_cmdr_page', ['#cmdr-classic', '#cmdr-btn'], 'CmdrUiButton (admins only) opens the classic Cmdr page'); await ev(() => CmdrClassic.toggle()); await p.waitForTimeout(400);
  // ---- admin states
  await ev(() => { Panels.open('admin2'); Admin2.sample(); Admin2.target = 'd1'; }); await p.waitForTimeout(800);
  const click = s => p.locator('#p-admin2 ' + s).first().click(), go = t => p.evaluate(t => Admin2.go(t, true), t);
  await go('players'); await p.locator('#p-admin2 [data-pid="d1"]').click(); await p.locator('#p-admin2 [data-seg="psub"] button[data-v="1"]').click(); await grab('B1_01_players_give_launcher', ['#p-admin2'], 'Players > Give: chooser launcher + category tiles');
  await click('[data-a2="pg:open:all"]'); await p.waitForTimeout(500); await grab('B1_02_picker_all', ['#p-admin2'], 'item picker replaces the page: categories, rarities, search, grid');
  await p.locator('#p-admin2 [data-pkcat="creature"]').click(); await p.locator('#p-admin2 [data-pkrar="rare"]').click(); await p.waitForTimeout(300); await grab('B1_03_picker_filtered', ['#p-admin2'], 'category + rarity filter'); await p.fill('#a2-pksearch', 'moth'); await p.waitForTimeout(300); await grab('B1_04_picker_search', ['#p-admin2'], 'live search');
  await p.fill('#a2-pksearch', ''); await p.waitForTimeout(200); await p.locator('#p-admin2 [data-pkit]').nth(1).click(); await p.waitForTimeout(300); await grab('B1_05_picker_selected', ['#p-admin2'], 'item selected: amount field + Give + Give All');
  await p.fill('#a2-pgamt', '2.5x'); await click('[data-a2="pg:give"]'); await p.waitForTimeout(500); await grab('B1_06_picker_amount_error', ['#p-admin2'], 'bad amount: field shakes + red toast'); await clear();
  await p.fill('#a2-pgamt', '5'); await click('[data-a2="pg:giveall"]'); await p.waitForTimeout(700); await grab('B1_07_picker_give_all', ['#p-admin2'], 'Give All toast'); await clear();
  await p.locator('#p-admin2 [data-pkrar="all"]').click(); await p.locator('#p-admin2 [data-pkcat="shillings"]').click(); await p.waitForTimeout(250); await p.locator('#p-admin2 [data-pkit]').first().click(); await p.fill('#a2-pgamt', '-2.5M'); await p.waitForTimeout(250); await grab('B1_08_picker_shillings_take', ['#p-admin2'], 'Shillings: K M B T, inf, negative = take');
  await p.locator('#p-admin2 [data-pkcat="upgrade"]').click(); await p.waitForTimeout(250); await p.locator('#p-admin2 [data-pkit]').first().click(); await p.fill('#a2-pgamt', ''); await p.waitForTimeout(250); await grab('B1_09_picker_upgrade_level', ['#p-admin2'], 'Upgrades: level, blank = max');
  await click('[data-pkx]'); await p.waitForTimeout(300); await go('codes'); await click('[data-a2="code:addrw"]'); await p.waitForTimeout(400); await p.locator('#p-admin2 [data-pkcat="egg"]').click(); await p.locator('#p-admin2 [data-pkit]').nth(3).click(); await p.fill('#a2-pgamt', '3'); await grab('B1_10_picker_reward_mode', ['#p-admin2'], 'Codes > add reward: amount + "Add reward"');
  await click('[data-a2="pg:reward"]'); await p.waitForTimeout(500); await clear(); await grab('B1_11_codes_with_reward', ['#p-admin2'], 'back on Codes with the new reward row');
  await go('polls'); await p.waitForTimeout(300); await grab('B2_01_poll_create_empty', ['#p-admin2'], 'Polls tab: new poll form');
  await p.fill('#a2-pq', 'Which event should we run next?'); await p.locator('#p-admin2 [data-pans="0"]').fill('Server Luck x3'); await p.locator('#p-admin2 [data-pans="1"]').fill('Double Income'); await click('[data-a2="poll:addans"]'); await p.locator('#p-admin2 [data-pans="2"]').fill('Blossom Bloom'); await p.waitForTimeout(300); await grab('B2_02_poll_create_filled', ['#p-admin2'], 'question, 3 answers, duration chips + custom minutes');
  await click('[data-a2="poll:start"]'); await p.waitForTimeout(2800); await clear(); await grab('B2_03_poll_running', ['#p-admin2'], 'running poll: live result bars, time left, End Poll');
  await ev(() => Poll.vote(0)); await p.waitForTimeout(1500); await grab('B2_04_poll_running_later', ['#p-admin2'], 'live bars after more votes from other servers');
  await click('[data-a2="poll:end"]'); await p.waitForTimeout(800); await clear(); await grab('B2_05_poll_last_results', ['#p-admin2'], 'after ending: last results with winner');
  await go('cmdr'); await p.waitForTimeout(300); await grab('B3_01_cmdr_idle', ['#p-admin2'], 'CMDR: input, filter pills, Custom only switch, console, command list');
  await p.fill('#a2-cmd', 'gi'); await p.waitForTimeout(400); await grab('B3_02_cmdr_suggestions', ['#p-admin2'], 'suggestions while typing (Tab completes the first)');
  await p.keyboard.press('Tab'); await p.keyboard.type('cash 2.5M'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.type('give cash'); await p.keyboard.press('Enter'); await p.keyboard.type('gve'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300); await grab('B3_03_cmdr_history_errors', ['#p-admin2'], 'output history, errors, did-you-mean, Up arrow recalls history');
  await p.evaluate(() => { $('#a2-cmd').value = ''; $('#a2-sug').innerHTML = ''; }); await p.locator('#p-admin2 [data-tg="customonly"]').click({ force: true }); await p.waitForTimeout(400); await grab('B3_04_cmdr_custom_only', ['#p-admin2'], 'Custom only ON: built-in commands hidden');
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 1)); console.log(index.length, 'states', errs); await b.close();
})();
