// Packages every UI icon into clean folders + a labelled reference sheet.
// Build first (node build.js). Usage: node tools/icons/package_icons.js <outdir> [path to 'Free Icon Pack 3.0.1 (Basic)']
//   01_Flat_in_use/        every flat icon the UI uses, named "<what it's for> (<key>).png", 256px
//   02_Angled_3D_in_use/   the tilted / 3D icons the UI uses (currencies, clovers, potions, gift, book, calendar...)
//   03_Variants_by_icon/   one folder per icon with every version we have: flat, angled (pack 1st), angled_left (mirrored),
//                          outlines, white, black, and ours (drawn) where it exists
//   04_SVG_editable/       our drawn icons and the traced potions as SVG
//   REFERENCE_SHEET.png    all icons in use on one sheet, grouped, with their key and use
//   INDEX.md               the same as a table
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const OUT = path.resolve(process.argv[2] || 'icon_library'), PACK = process.argv[3] || '';

// what each icon is for (key -> [group, label, use])
const USE = {
  settings: ['Flat', 'Settings', 'HUD settings button, Settings window header'], calendar: ['Angled', 'Calendar', 'Daily Rewards button and header'],
  book: ['Angled', 'Field Guide Book', 'Field Guide window header'], book_guide: ['Angled', 'Field Guide Book (pitched)', 'HUD Field Guide tile'],
  gift: ['Angled', 'Gift', 'Gifting buttons, Daily gift rows'], gift_starter: ['Angled', 'Starter Pack Gift', 'Starter Pack HUD offer and Store card'],
  basket: ['Flat', 'Store Basket (flat)', 'Small store links'], basket3d: ['Angled', 'Store Basket (3D)', 'HUD Store tile, Store header'], cart: ['Flat', 'Shopping Bag', 'Shop purchase rows'],
  robux: ['Angled', 'Robux (tilted)', 'Robux bundles'], robux_flat: ['Flat', 'Robux (flat)', 'Every Robux price tag'],
  coin: ['Angled', 'Shilling Coin', 'Money counter, prices'], shilling: ['Angled', 'Shilling Coin (alias)', 'Same art as coin'],
  coins1: ['Angled', 'Shillings Pile 1', 'Store Shillings tier 1'], coins2: ['Angled', 'Shillings Pile 2', 'Store Shillings tier 2'], coins3: ['Angled', 'Shillings Pile 3', 'Store Shillings tier 3'], coins4: ['Angled', 'Shillings Pile 4', 'Store Shillings tier 4'],
  clover: ['Angled', 'Clover Tier 1', 'Server Luck x2, Egg Luck'], clover2: ['Angled', 'Clover Tier 2 (gold)', 'Server Luck x3'], clover3: ['Angled', 'Clover Tier 3 (rainbow)', 'Server Luck top tier'],
  potion: ['Angled', 'Luck Potion (green)', 'Store potions'], potion_blue: ['Angled', 'Shilling Potion (blue)', 'Store potions, water drop'], potion_purple: ['Angled', 'Hatch Potion (purple)', 'Store potions'],
  check: ['Flat', 'Check', 'Claimed / done states'], close: ['Flat', 'Close X', 'Close buttons'], plus: ['Flat', 'Plus', 'Add money button'], minus: ['Flat', 'Minus', 'Steppers'],
  info: ['Flat', 'Info', 'Info toasts'], excl: ['Flat', 'Exclamation', 'Alert badges'], question: ['Flat', 'Question', 'Unknown / help'], warn: ['Flat', 'Warning', 'Warning toasts'],
  skip: ['Flat', 'Skip', 'Skip timers'], person: ['Flat', 'Player', 'Player lists, gifting'], search: ['Flat', 'Search', 'Search fields'], lightning: ['Flat', 'Lightning', 'Events section'],
  shield: ['Flat', 'Shield', 'Safe zone / PvP off'], lock: ['Flat', 'Lock', 'Locked items and days'], sword: ['Flat', 'Sword', 'PvP on'], clock: ['Flat', 'Clock', 'Timers, Faster Hatching'],
  skull: ['Flat', 'Skull', 'Toxic event, danger'], crown: ['Flat', 'Crown', 'VIP'], heart: ['Flat', 'Heart', 'Favourites, likes'], star: ['Flat', 'Star', 'Ratings, View Card, sparkle'],
  music: ['Flat', 'Music', 'Settings music toggle'], sound: ['Flat', 'Sound', 'Settings sound toggle'], codes: ['Flat', 'Codes', 'Settings > Codes'],
  admin: ['Flat', 'Admin', 'Admin panel button'], pin: ['Flat', 'Pin', 'Pin a creature'], trash: ['Flat', 'Trash', 'Release / delete'], rotate: ['Flat', 'Rotate', 'Edit Tank rotate'],
  megaphone: ['Flat', 'Megaphone', 'Admin announcements'], send: ['Flat', 'Send', 'Admin send message'], globe: ['Flat', 'Globe', 'Admin Global scope'], home: ['Flat', 'Home', 'My Terrarium'],
  leaf: ['Flat', 'Leaf', 'Nature notifications, tutorial'],
  ev_day: ['Flat', 'Event: Clear Day', 'Event banners'], ev_night: ['Flat', 'Event: Night Time', 'Event banners'], ev_snow: ['Flat', 'Event: Snowfall', 'Event banners'],
  ev_blossom: ['Flat', 'Event: Blossom Bloom', 'Event banners'], ev_toxic: ['Flat', 'Event: Toxic Rain', 'Event banners'],
};
// pack stems for the variant folders (key -> pack file stem without the " 1st/2nd/... 256px" suffix)
const STEM = { close: 'X', plus: 'Plus', minus: 'Minus', info: 'Info', excl: 'Exclamation Mark', question: 'Question Mark', skip: 'Skip', warn: 'Warning', person: 'Player',
  search: 'Magnifying Glass', lightning: 'Lighting', shield: 'Shield', lock: 'Lock', sword: 'Sword', clock: 'Clock', skull: 'Skull', crown: 'Crown', cart: 'Red Shopping Bag',
  basket: 'Red Shopping Cart', basket3d: 'Red Shopping Cart', heart: 'Heart', star: 'Golden Star', music: 'Music ON', codes: 'Codes', robux: 'Golden Robux', coin: 'Golden Coin',
  clover: 'Clover', gift_starter: 'Purple Gift', gift: 'Purple Gift', potion: 'Green Potion', potion_blue: 'Blue Potion', potion_purple: 'Purple Potion', settings: 'Settings',
  sound: 'Sound ON', home: 'House', trash: 'Trash Can' };
const safe = s => s.replace(/[\\/:*?"<>|]/g, '-');
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  const dirs = ['01_Flat_in_use', '02_Angled_3D_in_use', '03_Variants_by_icon', '04_SVG_editable'].map(d => path.join(OUT, d)); dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await p.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForTimeout(800);
  const all = await p.evaluate(() => Object.keys(ASSETS).filter(k => k.startsWith('pk/')).map(k => [k.slice(3), ASSETS[k]]));
  const r = await b.newPage({ viewport: { width: 256, height: 256 } });
  const render = async (src, file) => { await r.setContent(`<body style="margin:0;background:transparent"><img src="${src}" style="display:block;width:256px;height:256px;object-fit:contain"></body>`); await r.waitForTimeout(30); await r.screenshot({ path: file, omitBackground: true }); };
  const rows = [], packFiles = PACK ? walk(PACK).filter(f => / 256px\.png$/.test(f)) : [];
  for (const [k, src] of all) {
    const [grp, label, use] = USE[k] || ['Flat', k, '']; const isSvg = !src.startsWith('data:image/png'), name = `${safe(label)} (${k}).png`;
    const tgt = path.join(grp === 'Angled' ? dirs[1] : dirs[0], name); await render(src, tgt);
    if (isSvg) { const svg = src.includes('base64,') ? Buffer.from(src.split('base64,')[1], 'base64').toString() : decodeURIComponent(src.split(',').slice(1).join(',')); fs.writeFileSync(path.join(dirs[3], `${k}.svg`), svg); }
    // variants folder
    const vd = path.join(dirs[2], safe(label)); fs.mkdirSync(vd, { recursive: true });
    fs.copyFileSync(tgt, path.join(vd, `in_use_${grp === 'Angled' ? 'angled' : 'flat'}.png`));
    const stem = STEM[k];
    if (stem) for (const f of packFiles) {
      const bn = path.basename(f); if (!bn.startsWith(stem + ' ')) continue; const rest = bn.slice(stem.length + 1).replace(' 256px.png', '');
      if (!/^(1st|2nd|White|Black|1st Outline|2nd Outline|)$/.test(rest) && rest !== '256px.png') continue;
      const tag = { '1st': 'pack_angled', '2nd': 'pack_flat', 'White': 'pack_white_outline', 'Black': 'pack_black_outline', '1st Outline': 'pack_angled_outlined', '2nd Outline': 'pack_flat_outlined' }[rest] || 'pack_flat';
      fs.copyFileSync(f, path.join(vd, tag + '.png'));
      if (rest === '1st') execFileSync('/usr/bin/python3', ['-I', '-c', 'import sys;from PIL import Image,ImageOps;ImageOps.mirror(Image.open(sys.argv[1])).save(sys.argv[2])', f, path.join(vd, 'pack_angled_left.png')]);
    }
    rows.push({ k, grp, label, use, file: path.relative(OUT, tgt), src: !isSvg ? 'icon pack PNG' : src.includes('utf-8') ? 'drawn (SVG)' : 'traced SVG' });
  }
  // reference sheet
  const grp = g => rows.filter(x => x.grp === g).sort((a, c) => a.label.localeCompare(c.label));
  const cell = x => { const s = all.find(([k]) => k === x.k)[1]; return `<div class="c"><div class="im"><img src="${s}"></div><b>${x.label}</b><code>${x.k}</code><i>${x.use}</i></div>`; };
  const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await pg.setContent(`<style>body{margin:0;padding:28px;background:#1d2b22;font:14px system-ui,sans-serif;color:#e6f2ea}h1{margin:0 0 6px;font-size:30px}h2{margin:26px 0 12px;font-size:20px;color:#b8f82e}p{margin:0;color:#9fb8a8}
    .g{display:grid;grid-template-columns:repeat(8,1fr);gap:12px}.c{background:#26382d;border:2px solid #34503f;border-radius:12px;padding:10px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px}
    .im{width:112px;height:112px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#3a5646,#26382d 70%);border-radius:10px}.im img{width:100px;height:100px;object-fit:contain}
    b{font-size:13px}code{font-size:11px;color:#ffd54a}i{font-size:11px;color:#9fb8a8;font-style:normal}</style>
    <h1>Build a Terrarium · Icon Reference</h1><p>${rows.length} icons in use. Flat = upright 2D. Angled / 3D = tilted art (leans left). Key = the name used in code (PK('key')).</p>
    <h2>Flat icons</h2><div class="g">${grp('Flat').map(cell).join('')}</div><h2>Angled / 3D icons</h2><div class="g">${grp('Angled').map(cell).join('')}</div>`);
  await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(OUT, 'REFERENCE_SHEET.png'), fullPage: true });
  fs.writeFileSync(path.join(OUT, 'INDEX.md'), `# Icon index\n\nEvery icon the UI uses. **Key** is the name in code (\`PK('key')\` / asset \`pk/key\`).\n\n| Icon | Key | Style | Used for | Source | File |\n|---|---|---|---|---|---|\n` +
    rows.sort((a, c) => a.grp.localeCompare(c.grp) || a.label.localeCompare(c.label)).map(x => `| ${x.label} | \`${x.k}\` | ${x.grp === 'Angled' ? 'Angled / 3D' : 'Flat'} | ${x.use} | ${x.src} | ${x.file} |`).join('\n') +
    `\n\n## Folders\n- **01_Flat_in_use**: the flat icons exactly as the UI uses them (256px PNG)\n- **02_Angled_3D_in_use**: the tilted / 3D icons exactly as the UI uses them\n- **03_Variants_by_icon**: one folder per icon. \`in_use_*\` is what the UI shows; \`pack_flat\`, \`pack_angled\`, \`pack_angled_left\` (mirrored to lean left), \`pack_*_outlined\`, \`pack_white_outline\`, \`pack_black_outline\` are the other versions from the icon pack where it has them\n- **04_SVG_editable**: our drawn icons and the traced potions as SVG\n`);
  await b.close(); console.log('packaged', rows.length, 'icons into', OUT);
})();
