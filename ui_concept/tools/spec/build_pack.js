// Assembles the UI spec pack (Parts 0-10) from the extracted data + the sources.
// Usage: node tools/spec/build_pack.js <extractDir> <packDir> <renderedImagesDir>
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.resolve(__dirname, '../..'), X = path.resolve(process.argv[2]), P = path.resolve(process.argv[3]), IMGS = path.resolve(process.argv[4]);
const J = f => JSON.parse(fs.readFileSync(path.join(X, f), 'utf8')), rd = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const mk = d => fs.mkdirSync(d, { recursive: true }), w = (f, s) => { mk(path.dirname(path.join(P, f))); fs.writeFileSync(path.join(P, f), s); };
const cpR = (a, b) => { mk(path.dirname(b)); cp.execSync(`cp -r "${a}" "${b}"`); };
fs.rmSync(P, { recursive: true, force: true }); mk(P);
const tokens = J('tokens.json'), states = J('states.json'), effects = J('effects.json'), anims = J('animations_css.json'), sites = J('js_sites.json'), strings = J('js_strings.json'), inv = J('inventory.json'), assets = J('assets.json'), rules = J('css_rules.json');
const live = fs.existsSync(path.join(X, 'live_summary.json')) ? J('live_summary.json') : [];
const code = s => '```\n' + s + '\n```', jcode = o => '```json\n' + JSON.stringify(o, null, 2) + '\n```';
const jsFiles = fs.readdirSync(path.join(root, 'src/js')).filter(f => f.endsWith('.js')).sort(), cssFiles = fs.readdirSync(path.join(root, 'src/css')).filter(f => f.endsWith('.css')).sort();

// ============================== PART 0: files ==============================
cpR(path.join(root, 'src'), path.join(P, 'Part_00_Files/source/src')); cpR(path.join(root, 'build.js'), path.join(P, 'Part_00_Files/source/build.js')); cpR(path.join(root, 'COMPONENTS.md'), path.join(P, 'Part_00_Files/source/COMPONENTS.md'));
cpR(path.join(root, 'dist/Build_a_Terrarium_UI_Concept.html'), path.join(P, 'Part_00_Files/Build_a_Terrarium_UI_Concept.html'));
cpR(path.join(root, 'assets'), path.join(P, 'Part_00_Files/assets')); cpR(IMGS, path.join(P, 'Part_00_Files/Art_Rendered'));
const sz = a => a.width ? `${a.width} x ${a.height}` : a.viewBox ? `viewBox ${a.viewBox}` : (a.type || '');
const lineCount = f => fs.readFileSync(f, 'utf8').split('\n').length;
let p0 = `# Part 0: Files

Everything below is in this folder. Nothing is abridged.

## Source of truth
| File | What |
|---|---|
| \`Part_00_Files/Build_a_Terrarium_UI_Concept.html\` | the final single-file build (all CSS + JS + every image embedded as base64). Open in desktop Chrome at any window size. The right-hand 272 px column is a TEST SIDEBAR (not part of the UI). The game itself is the 1920x1080 \`#stage\` |
| \`Part_00_Files/source/src/index.html\` | HTML shell (the whole UI is built by JS into it) |
| \`Part_00_Files/source/src/css/*.css\` | ${cssFiles.length} CSS files, concatenated in this order by build.js |
| \`Part_00_Files/source/src/js/*.js\` | ${jsFiles.length} JS files, concatenated in this order |
| \`Part_00_Files/source/build.js\` | the bundler (node build.js) |
| \`Part_00_Files/source/COMPONENTS.md\` | component index: where each reusable piece is defined |

### CSS files (in cascade order; later files override earlier ones)
| File | Lines | Bytes |
|---|---|---|
${cssFiles.map(f => `| ${f} | ${lineCount(path.join(root, 'src/css', f))} | ${fs.statSync(path.join(root, 'src/css', f)).size} |`).join('\n')}

### JS files (in load order)
| File | Lines | Bytes |
|---|---|---|
${jsFiles.map(f => `| ${f} | ${lineCount(path.join(root, 'src/js', f))} | ${fs.statSync(path.join(root, 'src/js', f)).size} |`).join('\n')}

## Images used by the concept (\`Part_00_Files/assets/<dir>/<file>\`)
Every file with its pixel size. \`key\` is the string the JS/CSS uses (\`A('voxel/Egg_Moss')\`, \`@asset(misc/snowframe.png)\`).
| key | file | size (px) | bytes |
|---|---|---|---|
${assets.assets.map(a => `| ${a.key} | ${a.file} | ${sz(a)} | ${a.bytes} |`).join('\n')}

## Pre-rendered art for the Roblox build (\`Part_00_Files/Art_Rendered/<file>\`)
The concept draws these in code (SVG / CSS / canvas); they were rendered to transparent PNGs from the live concept (all <= 1024 px, the Roblox upload limit). Names are used again in Part 6 / Part 7.
| file | size (px) | bytes |
|---|---|---|
${assets.rendered.map(a => `| ${a.file.replace('Art_Rendered/', '')} | ${sz(a)} | ${a.bytes} |`).join('\n')}

## Fonts
- \`assets/misc/ComicNeueAngular-Bold.ttf\`: the UI font ("CNA", weight 400-700 mapped to this one file). \`assets/misc/calnum.otf\`: the calendar number font ("CalNum", Inter Black).
${fs.readFileSync(path.join(X, 'font_faces.css'), 'utf8').trim() ? code(fs.readFileSync(path.join(X, 'font_faces.css'), 'utf8').trim()) : ''}
`;
w('Part_00_Files/PART_0_FILES.md', p0);

// ============================== PART 1: inventory ==============================
const HUDN = { 'btn-settings': 'Settings gear', 'btn-admin': 'Admin shield (admins only in the real game)', 'tab-shop': 'Teleport tab: Shop', 'tab-base': 'Teleport tab: My Terrarium', 'tab-upg': 'Teleport tab: Upgrades', 'btn-daily': 'Daily Rewards / Advent Calendar button', 'badge-daily': 'red "!" badge on the Daily button', 'tile-store': 'Store tile', 'tile-guide': 'Field Guide tile', 'tile-reb': 'Rebirth button', starter: 'Starter Pack offer', 'eggs-cnt': 'Egg count tag (x/30)', 'tile-eggs': 'Eggs tile', rebirths: 'Rebirth count', 'money-row': 'Shillings counter row', 'btn-add': '+ add Shillings button', 'bio-icon': 'Bioactivity seedling icon', xpbar: 'Bioactivity bar', income: 'Income multiplier text', events: 'Active Events list', 'hv-back': 'HUD vines behind buttons (SVG layer)', 'hv-front': 'HUD vines in front of buttons (SVG layer)', prompt: '(removed in round 24)' };
let p1 = `# Part 1: Inventory

ids below are the real DOM ids / classes in the concept. A window is \`#pw-<id>\` (wrapper: dim + window) > \`#p-<id>\` (the window) > \`.panel\` > \`.pbody\`.

## 1.1 Stage layers (children of \`#stage\`, 1920x1080, bottom to top in DOM order)
| id | tag | z-index | rect | what |
|---|---|---|---|---|
${inv.layers.map(l => `| #${l.id} | ${l.tag} | ${l.z} | ${l.rect.x},${l.rect.y} ${l.rect.w}x${l.rect.h} | ${({ world: 'sky + hills backdrop (weather themed), blurred 1.5px', tankview: 'the tank diorama (My Terrarium preview)', hud: 'always-on HUD (children below)', panels: 'every window wrapper #pw-*', toasts: 'toast stack', banners: 'zone / event banners', overlays: 'modal overlays (hatch reveal, card view, incubators, release, welcome back, floaters)', fx: 'full-screen particle canvas', flash: 'white flash layer (teleport, hatch)' })[l.id] || ''} |`).join('\n')}
Tutorial (\`#tut\`) is appended to \`#stage\` while a tour runs. Snow-over-windows canvas \`#uisnow\` lives inside \`#panels\` (z-index 40).

## 1.2 HUD elements (children of \`#hud\`)
| id | classes | rect (x,y w x h) | opens / does | description |
|---|---|---|---|---|
${inv.hud.map(h => `| ${h.id ? '#' + h.id : '(' + h.tag + ')'} | ${h.cls || ''} | ${h.rect.x},${h.rect.y} ${h.rect.w}x${h.rect.h} | ${h.opens ? 'toggle window "' + h.opens + '"' + (h.section ? ' (section ' + h.section + ')' : '') : h.teleport ? 'teleport to "' + h.teleport + '"' : ''} | ${HUDN[h.id] || ''} |`).join('\n')}

## 1.3 Windows (registered with \`Panels.register\`)
Open: \`Panels.open(id, opts)\` (closes the current window first, so only one is open). Close: the red X (\`[data-close]\`), a click on the dim (\`.pdim[data-close]\`, only windows with dim=true), Esc (only while no overlay is active), or clicking its HUD button again (\`Panels.toggle\`). Parent for all: \`#panels\`.
| id | DOM | dock | window rect (x,y w x h) | header colour | title | header icon | HUD button | dim | vines | notes |
|---|---|---|---|---|---|---|---|---|---|---|
${inv.panels.map(d => `| ${d.id} | #p-${d.id} (wrap #pw-${d.id}) | ${d.dock} | ${d.left},${d.top} ${d.w}x${d.h} | ${d.color} | ${d.title} (${d.titleSize}px) | ${d.icon || (d.id === 'daily' ? 'bent calendar (CAL, live day number)' : d.id === 'guide' ? 'book_guide icon' : d.id === 'settings' ? 'FI.gear' : d.id === 'rebirth' ? 'FI.rebirth' : d.id === 'store' ? 'basket3d' : d.id === 'admin' ? 'admin shield' : '')} | ${d.hudButton ? '#' + d.hudButton : ''} | ${d.dim} | ${d.vines} | ${[d.noHead ? 'no header' : '', d.noClose ? 'no X' : '', d.cls ? 'class ' + d.cls : '', d.closeTo ? 'closes to ' + d.closeTo : ''].filter(Boolean).join(', ')} |`).join('\n')}
dock = how it slides in: "center"/"pop" = translateY(54px) scale(.9) -> none; "side"/"hub" = translateX(150px) -> none (Part 5).
\`library\` is a developer-only "Component Library" window (shows every component); it is NOT part of the game UI.

## 1.4 Overlays and transient UI (parent \`#overlays\` unless noted)
| name | DOM root | how it opens | how it closes | parent |
|---|---|---|---|---|
| Incubator pop-ups | \`.inc-wrap\` (3 \`.inc\` cards) | \`Incubators.show()\` | click the dim, Esc, or Hatch / Add Egg | #overlays (\`.ovl\`) |
| Hatch reveal (full 3D card, Legendary/Mythic + brand-new species only) | \`.hatch-wrap\` | \`Hatch.start({rar, first})\` | front card click / action button / Esc sends it to the terrarium; next card slides forward; last one closes the overlay | #overlays |
| Hatch text pop (every other rarity) | a toast, kind hatch | \`Hatch.textPop\` | auto (3400 ms) | #toasts |
| Card viewer (Field Guide "View Card") | \`.cv-wrap\` | \`CardView.show(species)\` | Close button, dim, Esc | #overlays |
| Release dialog | \`.dlg\` (class rel) | \`Release.show('common'\\|'epic'\\|'legendary'\\|'bulk')\` | cancel, dim, release complete | #overlays |
| Welcome Back | \`.dlg\` (Welcome) | \`Welcome.show()\` | Continue button | #overlays |
| Toasts | \`.toast-slot > .twrap > .toast\` | \`Notify.toast(opts)\` | auto 3400 ms (opts.dur), click, or pushed out when more than 5 | #toasts |
| Banner (zone: Wilds / Safe Zone / area), rare-hatch strip, event card | \`.banner\`, \`.strip\` | \`Notify.zone / event / banner\` | auto | #banners |
| Floating text (+500, -200) | \`.floater\` | \`FX.float\` | auto 900 ms | #overlays |
| Fly-to effects (egg flight, reward flight) | \`.fly\` | \`Fly.to / Notify.eggFlight\` | on arrival | #overlays |
| Tutorial | \`#tut\` (\`.tut-b\` x4, \`.tut-hole\`, \`.tut-ptr\`, \`.tut-bar\`, \`.tut-card\` / \`.tut-say\`) | \`Tutorial.start()\` | finish, Skip, or opening a window the step does not allow | #stage |
| Gift pane (Store) | \`.gift-pane\` | Gift button on a Store card | its X, or switching windows | inside #p-store |
| Day 7 finale | \`.d7\` | claiming Day 7 | auto / click | #overlays |

## 1.5 Reusable components (class names; styles in Part 2 / Part 4)
${rd(root, 'COMPONENTS.md')}
`;
w('Part_01_Inventory.md', p1); w('Part_01_Inventory/inventory.json', JSON.stringify(inv, null, 1));

// ============================== PART 2: tokens ==============================
const gl = Object.entries(tokens.gradients).map(([css, g]) => { const pg = g.parsed; if (!pg) return `- \`${css}\` (x${g.count}; ${g.examples[0]})`; return `- **${pg.type}** ${pg.head ? '`' + pg.head + '`' : '(default direction)'} | stops: ${pg.stops.map(s => `${s.hex || s.color} @ ${s.pos || '?'}${s.pos2 ? '-' + s.pos2 : ''}`).join(' , ')} | used x${g.count} e.g. \`${g.examples[0]}\``; });
const topn = (m, n) => Object.entries(m).sort((a, b) => b[1].count - a[1].count).slice(0, n);
let p2 = `# Part 2: Design tokens

All values are authored values copied from the CSS (\`rgb()\`/hex exactly as written; hex+alpha given as #rrggbbaa where alpha<1). Full raw data: \`Part_02_Tokens/tokens.json\`, every CSS rule: \`Part_02_Tokens/css_rules.json\`.

## 2.1 :root variables (verbatim)
${jcode(tokens.rootVars)}
Notes: \`--spd\` = animation speed multiplier (1 = default; every duration in the UI is \`ms / --spd\`). \`--ink\` #0b0f1d is the outline colour of everything.

## 2.2 Skins (button / tile / header colour sets). Each skin sets --c1 (top-left), --c2 (middle), --c3 (bottom-right), optional --rim
Surface formula (\`.skin\`): background \`linear-gradient(172deg, var(--c1) 0%, var(--c2) 48%, var(--c3) 100%)\`, border 3px solid var(--ink), radius 8px, shadows below. Facet overlay = \`.skin::before\`, bevel/rim = \`.skin::after\` (Part 3 shows the exact computed values).
${jcode(tokens.skins)}

## 2.3 Text
Every text is a \`.t\` span: an outline copy \`.o\` behind a gradient fill copy \`.f\`.
- font-family: \`"CNA", "Comic Sans MS", sans-serif\`, font-weight 700 (body), line-height 1.1 (\`.t\`), letter-spacing .012em, white-space nowrap (\`.wrap\` = normal), text-align center.
- size = \`--fs\` (px, set per element; the sizes used are listed in Part 3 as fontSize per text node).
- outline \`.o\`: \`-webkit-text-stroke: min(3px, calc(var(--fs) * .075)) var(--ink); paint-order: stroke fill; text-shadow: 0 min(2.5px, calc(var(--fs) * .06)) 0 var(--ink)\` (so: stroke = min(3, fs*0.075) px, drop = min(2.5, fs*0.06) px straight down, both #0b0f1d).
- fill \`.f\`: \`background: var(--tf); background-clip: text\`. Fill gradients are the \`--tf-*\` variables in 2.1 (vertical, 180deg, stops listed there).
Text-effect rules found in the CSS:
${jcode(tokens.textOutline)}

## 2.4 Gradients: every unique gradient (${gl.length}), parsed
Percent positions that were omitted in the CSS were filled the way CSS does (even spacing); \`@ ?\` = non-percent unit (see raw css).
${gl.join('\n')}

## 2.5 Colours (every unique value; count = occurrences in the CSS)
| colour (hex / #rrggbbaa) | count | authored as |
|---|---|---|
${topn(tokens.colors, 400).map(([k, v]) => `| ${k} | ${v.count} | ${v.authored.join(' ; ')} |`).join('\n')}

Rarity palette (\`--r-*\`) and per-rarity light/dark variants used by the cards (JS, \`04_data.js\`):
${jcode({ common: { main: '#e2ded1', light: '#fbf9f2', dark: '#8c8672' }, uncommon: { main: '#8bbe7a', light: '#b6dfa6', dark: '#4a7c3c' }, rare: { main: '#609dd6', light: '#95c6f2', dark: '#2f5f94' }, epic: { main: '#a36ed6', light: '#cba0f2', dark: '#5d3790' }, legendary: { main: '#e2a83e', light: '#f7cf72', dark: '#94601a' }, mythic: { main: '#e05454', light: '#f59090', dark: '#8a2a2a' } })}

Weather themes (\`THEMES\`, \`04_data.js\`): ${jcode(inv.themes)}

## 2.6 Borders, radii, shadows
### border / outline declarations (value, count, first examples)
${topn(tokens.borders, 120).map(([k, v]) => `- \`${k}\` x${v.count} (${v.examples[0]})`).join('\n')}
### border-radius values
${topn(tokens.radii, 80).map(([k, v]) => `- \`${k}\` x${v.count} (${v.examples[0]})`).join('\n')}
### box-shadow / text-shadow / filter values
${topn(tokens.shadows, 400).map(([k, v]) => `- \`${k}\` x${v.count} (${v.examples[0]})`).join('\n')}

## 2.7 Fonts and text sizes
${topn(tokens.fonts, 120).map(([k, v]) => `- \`${k}\` x${v.count} (${v.examples[0]})`).join('\n')}
letter-spacing values: ${topn(tokens.letterSpacing, 40).map(([k, v]) => '`' + k + '` x' + v.count).join(', ')}

## 2.8 Spacing scale (gap / padding values used, by count)
gap: ${topn(tokens.gaps, 40).map(([k, v]) => '`' + k + '` x' + v.count).join(', ')}
padding: ${topn(tokens.paddings, 60).map(([k, v]) => '`' + k + '` x' + v.count).join(', ')}
There is no formal spacing scale: layout is absolute px on the 1920x1080 stage (Part 3 gives the real positions).

## 2.9 Easings and durations used
${topn(tokens.easings, 40).map(([k, v]) => `- \`${k}\` x${v.count} (${v.examples[0]})`).join('\n')}
Named easings (JS, \`01_core.js\` EASE): out cubic-bezier(.2,.9,.25,1); quad cubic-bezier(.25,.46,.45,.94); in cubic-bezier(.55,0,.9,.5); inout cubic-bezier(.65,0,.35,1); back cubic-bezier(.3,1.55,.5,1); backBig cubic-bezier(.25,2.1,.5,1); expo cubic-bezier(.16,1,.3,1); linear; elastic = linear() sampled from elasticOut (48 points); bounce = linear() sampled from bounceOut. CSS vars: --e-back cubic-bezier(.3,1.55,.5,1), --e-out cubic-bezier(.2,.9,.25,1), --e-in cubic-bezier(.55,0,.9,.5), --e-spring cubic-bezier(.34,1.56,.64,1), --e-snap cubic-bezier(.2,.8,.2,1).

## 2.10 z-index layers (every declaration, sorted)
| z | selector | file:line |
|---|---|---|
${tokens.zIndex.map(z => `| ${z.z} | ${z.selector.slice(0, 110)} | ${z.file}:${z.line} |`).join('\n')}
Overall stacking (low to high): #world, #tankview, #hud (children use z-index up to 30; HUD front vines 30), #panels (window z-index 20; snow canvas 40), #toasts 60, #banners 61, #overlays, #fx 900, #flash 950.
`;
w('Part_02_Tokens.md', p2); w('Part_02_Tokens/tokens.json', JSON.stringify(tokens, null, 1)); w('Part_02_Tokens/css_rules.json', JSON.stringify(rules)); cpR(path.join(X, 'css_rules.json'), path.join(P, 'Part_02_Tokens/css_rules.json'));

// ============================== PART 3: layout ==============================
const layoutDir = path.join(X, 'layout'); mk(path.join(P, 'Part_03_Layout/screens'));
const names = fs.existsSync(layoutDir) ? fs.readdirSync(layoutDir).filter(f => f.endsWith('.json')).sort() : [];
let idx = [];
for (const f of names) { const d = JSON.parse(fs.readFileSync(path.join(layoutDir, f), 'utf8')); const n = f.replace('.json', ''); fs.copyFileSync(path.join(layoutDir, f), path.join(P, 'Part_03_Layout/screens', f)); const png = path.join(layoutDir, n + '.png'); if (fs.existsSync(png)) cp.execSync(`/usr/bin/python3 -I -c "from PIL import Image;Image.open('${png}').convert('RGB').save('${path.join(P, 'Part_03_Layout/screens', n + '.jpg')}',quality=84)"`); const count = o => 1 + (o.children || []).reduce((a, c) => a + count(c), 0); idx.push({ n, setup: d.setup, roots: Object.keys(d.roots), nodes: Object.values(d.roots).reduce((a, r) => a + count(r), 0) }); }
const scaleRows = [[1920, 1080], [1280, 720], [2560, 1080], [2560, 1440], [1366, 768], [1080, 1920], [844, 390], [390, 844]].map(([W, H]) => { const s = Math.min(W / 1920, H / 1080); return `| ${W}x${H} | ${s.toFixed(6)} | ${(1920 * s).toFixed(2)} x ${(1080 * s).toFixed(2)} | ${((W - 1920 * s) / 2).toFixed(2)} | ${((H - 1080 * s) / 2).toFixed(2)} |`; });
let p3 = `# Part 3: Layout (1920x1080 reference)

## 3.0 How the layout scales (the rule for ALL screens)
The UI is a fixed **1920 x 1080** design canvas (\`#stage\`). It never re-flows: \`fitStage()\` computes \`scale = min(viewportW / 1920, viewportH / 1080)\`, applies \`transform: scale(scale)\` (origin top-left) and centres it (\`left = (vw - 1920*scale)/2\`, \`top = (vh - 1080*scale)/2\`). The unused strip is the page background \`#070b12\` (letterbox / pillarbox). No element changes position, size or visibility with the aspect ratio. Pointer coordinates convert with \`(client - stageRect.left) / scale\`.
| viewport | scale | stage size on screen | left offset | top offset |
|---|---|---|---|---|
${scaleRows.join('\n')}
(The Roblox build may instead anchor HUD pieces to their nearest screen edge so that wide screens use the extra space. That was a deliberate Roblox-side choice; the concept itself letterboxes. Windows are centred in both.)

## 3.1 How to read the per-screen JSON (\`Part_03_Layout/screens/<name>.json\`)
Each file: \`{ name, viewport, stageScale, setup (JS that produced the state), roots: { "<css selector of the captured root>": node } }\`. Every node:
- \`sel\` tag#id.classes; \`id\`, \`cls\`, \`data\` (data-* attributes); \`kind\`: text | image | svg | canvas (absent for containers).
- \`x,y,w,h\`: absolute box on the 1920x1080 stage (px, border box). \`rx,ry\`: position relative to the parent's box = the number to use for a child Frame inside its parent Frame.
- \`z\`: computed z-index (only if not auto; otherwise siblings stack in DOM order = array order).
- \`style\`: every non-default computed style (position, left/top/right/bottom, margin, padding, overflow, opacity, transform, background-image/-color/-size/-position, box-shadow, border (shorthand), border-radius, filter, mix-blend-mode, clip-path, mask, flex/gap, cursor, animation, transition, plus text props for text-bearing nodes). Colours are computed \`rgb()/rgba()\`; gradients are computed (angle + stops with exact colours). \`vars\`: the CSS custom properties that drive the node (--c1/--c2/--c3 skin colours, --tf text fill, --fs font size...).
- \`before\` / \`after\`: the ::before / ::after pseudo-elements (these draw the facets, bevels and rims of every skin) with their used box (\`used-left/top/width/height\`).
- text nodes (\`kind: "text"\`): \`text\`, \`fontSize\`, \`fill\` (the --tf gradient), \`align\`, \`outline\` { stroke width/colour, drop shadow }.
- images: \`src\` = asset key (see Part 0/7) and \`natural\` = pixel size. svg: \`viewBox\`, child count (the SVG art is pre-rendered, Part 6). canvas: pixel size.
- scroll containers: \`scroll\` { scrollHeight, clientHeight } = the canvas size to give a ScrollingFrame.
- A \`.jpg\` screenshot with the same name sits next to each JSON: it is the ground truth for visual comparison.
Captured with demo data (money 572,831; 4 rebirths; some species discovered; items in the tank) so lists are populated; numbers shown are examples. \`hud_fresh\` / \`incubators_fresh\` show the true empty new-player state.

## 3.2 Screens captured
| file | roots | nodes | state setup (JS) |
|---|---|---|---|
${idx.map(i => `| ${i.n} | ${i.roots.join(', ')} | ${i.nodes} | \`${i.setup.replace(/G\.shillings=572831;[\s\S]*?HUD\.setBio&&0;/, '<DEMO DATA>').slice(0, 160).replace(/\|/g, '/')}\` |`).join('\n')}

## 3.3 Window geometry summary (from the window registry)
Header strip: height 93 px (\`.phead\`, border-bottom 3.5 px, no radius), body starts at y = 93. Window panel: border 3.5 px solid #0b0f1d, radius 12 px, background \`linear-gradient(180deg, rgba(20,38,26,.96) 0%, rgba(13,27,18,.97) 100%)\`, shadow \`0 10px 30px rgba(0,0,0,.45)\`. Close button \`.xbtn\`: right 14, top 11, 78 x 68. Header icon \`.phead-icon\`: left -26, top -38, 146 x 146. Title \`.ttl\`: margin-left 142 (with icon) or 28, margin-top -4. Studs texture \`.body-studs\` fills y=93..bottom. Rim \`.body-rim\` inset shadows (Part 3 JSON, node \`div.body-rim\`).
${jcode(inv.panels.map(d => ({ id: d.id, x: d.left, y: d.top, w: d.w, h: d.h, dock: d.dock })))}

(Per-element detail for each window is in the screens JSON; open the matching file and search for the element's id/class.)
`;
w('Part_03_Layout.md', p3);

// ============================== PART 4: states ==============================
const intDir = path.join(X, 'interaction'); mk(path.join(P, 'Part_04_States/interaction'));
const ints = fs.existsSync(intDir) ? fs.readdirSync(intDir).filter(f => f.endsWith('.json')).sort() : [];
for (const f of ints) fs.copyFileSync(path.join(intDir, f), path.join(P, 'Part_04_States/interaction', f));
const stateLines = Object.entries(states).map(([base, e]) => `### \`${base}\`\n` + (e.default.length ? 'default:\n' + e.default.slice(0, 3).map(d => `- ${d.file}:${d.line}${d.media ? ' @' + d.media : ''} \`${d.selector}\` { ${Object.entries(d.decls).map(([k, v]) => k + ': ' + v).join('; ')} }`).join('\n') + '\n' : '') + 'states:\n' + e.states.map(d => `- **${d.states.join(' ')}** (${d.file}:${d.line}${d.media ? ' @' + d.media : ''}) \`${d.selector}\` { ${Object.entries(d.decls).map(([k, v]) => k + ': ' + v).join('; ')} }`).join('\n'));
let p4 = `# Part 4: States

Two complementary sources, both exact:
1. **Authored state rules** (this file, section 4.2 + \`Part_04_States/states.json\`): every CSS rule whose selector contains :hover, :active, :focus, .disabled, .sel, .on, .open, .in, .show, .ready, .locked, .claimed, .shut, .gone, .sent ... grouped by the base element, with the default rule(s) next to them. Later rules win (cascade order = file order in Part 0).
2. **Measured differences** (\`Part_04_States/interaction/<screen>.json\`): for up to 16 distinct interactive elements per screen the pointer was moved off, then onto, then pressed on the element, and every computed property that changed was recorded for the element and all its descendants and ::before/::after (\`hover\` = default -> hover after 450 ms; \`pressed\` = hover -> mouse down after 220 ms), plus the element's \`transition\` (property | duration | easing | delay). Property names are CSS; \`from\`/\`to\` are computed values.

## 4.1 The universal button (\`.btn\`) and HUD button (\`.hbw\`): FINAL values (cascade winners in 99_polish.css; 00_base.css has older values that are overridden, e.g. hover scale 1.055 is NOT final)
| state | exact change | transition |
|---|---|---|
| default | none | \`.btn { transition: transform var(--t-lift) var(--e-spring), filter calc(160ms / var(--spd)) var(--e-snap), box-shadow calc(200ms / var(--spd)) var(--e-snap) }\` = transform 280 ms cubic-bezier(.34,1.56,.64,1); filter 160 ms cubic-bezier(.2,.8,.2,1); box-shadow 200 ms cubic-bezier(.2,.8,.2,1) |
| hover | \`.btn:hover { transform: translateY(-3px) scale(1.04); filter: brightness(1.06) saturate(1.04) }\`; icon child \`.btn:hover > .content > .pk / .icon { transform: scale(1.08) }\`; the \`.shine\` strip sweeps (keyframes \`shine\`: left -40% > 120%, opacity 0 > 1 at 20% > 0, 520 ms cubic-bezier(.2,.9,.25,1)). HUD button wrapper \`.hbw\` also gets the .btn hover; its inner \`.hbw:hover > .skin { transform: translateY(-3px) }\` | as default |
| pressed | \`.btn:active, .btn.down { transform: translateY(2px) scale(.95); filter: brightness(.97); transition: transform var(--t-press) var(--e-snap), filter var(--t-press) var(--e-snap) }\` (--t-press = 70 ms, --e-snap = cubic-bezier(.2,.8,.2,1)); icon child scale(.9) over 70 ms; HUD inner skin: \`.hbw:active > .skin { transform: translateY(2px) scale(.96); filter: brightness(.97); transition: transform 70ms var(--e-snap), filter 70ms }\` | 70 ms |
| disabled (\`.btn.disabled\`, \`.btn.off-state\`) | \`filter: saturate(.25) brightness(.85); cursor: default\`; hover keeps \`transform: none; filter: saturate(.25) brightness(.85)\`; active the same; \`.shine\` hidden (display none). The skin colour is usually swapped to \`gray\` as well | none |
| selected HUD button (\`.hb.sel\`, window open) | \`transform: translateY(-4px)\`; skin shadow \`0 5px 0 var(--ink), 0 12px 14px rgba(0,0,0,.28)\`; skin ::after \`box-shadow: inset 0 0 0 4px rgba(255,255,255,.92), inset 0 -6px 0 rgba(0,0,0,.24)\`; Settings gear icon rotates 90deg (\`#btn-settings.sel .fi\`) | default |
| pop (one-shot) | \`.btn.pop { animation: pop var(--d-pop) var(--e-back) }\` = 220 ms, keyframes pop: 0% scale(.88), 55% scale(1.1), 100% scale(1) | |
| shake (error) | \`.shake { animation: shake calc(380ms / var(--spd)) linear }\`: translate 0 > -7px (15%) > 6px (35%) > -4px (55%) > 3px (75%) > 0 | |
| reduced motion | \`@media (prefers-reduced-motion)\` block in 99_polish.css sets transition-duration 1 ms and removes hover transforms (ignore on Roblox) | |
The numbers above were verified by measurement (see \`Part_04_States/interaction/hud_populated.json\`: hover \`matrix(1.04,0,0,1.04,0,-3)\`, \`brightness(1.06) saturate(1.04)\`; pressed \`matrix(0.95,0,0,0.95,0,2)\`, \`brightness(0.97)\`).

## 4.2 Every authored state rule, by element
${stateLines.join('\n\n')}
`;
w('Part_04_States.md', p4); w('Part_04_States/states.json', JSON.stringify(states, null, 1));

// ============================== PART 5: animations ==============================
const kf = fs.readFileSync(path.join(X, 'keyframes.css'), 'utf8');
function excerpt(file, start, end, inclEnd) { const s = rd(root, 'src/js', file); const a = s.indexOf(start); if (a < 0) throw new Error('missing marker ' + start + ' in ' + file); const b = end ? s.indexOf(end, a + start.length) : s.length; if (b < 0) throw new Error('missing end ' + end + ' in ' + file); const ln = s.slice(0, a).split('\n').length; return { file, line: ln, code: s.slice(a, b + (inclEnd ? end.length : 0)).trimEnd() }; }
const EX = [
  ['Easing table, anim() (Web Animations helper), countTo (number counter), Loop (shared rAF loop)', 'function linearEase', '// tiny event bus'],
  ['Stage fit (scale-to-fit)', 'function fitStage', 'function centerOf'],
  ['Particle system Sys: burst(), ambient, step() physics, draw() fade/size/shape code', '', null, '03_fx.js'],
  ['Window open / close / overlay', 'const Panels = {', "document.addEventListener('click', e => {\n  const c = e.target.closest('[data-close]')"],
  ['Toast (stack, merge duplicates, timer, shake on error)', '  toast(o) {', '  banner(node'],
  ['Cash counter + floater + coin spin + sparkle', 'const Cash = {', '// ---------------------------------------------------------------------------------------------\n// AREA'],
  ['Teleport (flash, area change)', 'const Teleport = {', '// round 24: the bottom [E] prompt bar'],
  ['3D card viewer (tilt spring, idle sway, foil/glare formulas)', 'const CardView = {', 'G.guideFound'],
  ['Full hatch reveal: entrance spin, phases, multi-card stack, hype shake', '  full(items) {', 'const Incubators = {'],
  ['Incubators (ring progress, timers, states)', 'const Incubators = {', null],
  ['Release hold button', '', null, '11_release.js'],
  ['Day 7 finale and daily claim', '  // DAY 7: the streak finale', '  nextDay()'],
  ['Advent door open (claim) + retitle', '  claim(n, quiet) {', '  claimAll()'],
  ['Tutorial spotlight + progress + dismiss', '  spot(s, quiet) {', '  clearStage()'],
  ['Snow drifting over windows (Snowfall)', 'const UISnow = {', 'setTimeout(() => { UISnow.init'],
  ['Store scroll pop-in (IntersectionObserver)', '  reveal(n) {', '  // a small, tidy reward'],
  ['Fine-Tune sliders + drag', 'const FineTune = {', 'const Edit = {'],
];
const files = { 'Easing table, anim() (Web Animations helper), countTo (number counter), Loop (shared rAF loop)': '01_core.js', 'Stage fit (scale-to-fit)': '01_core.js', 'Window open / close / overlay': '06_panels.js', 'Toast (stack, merge duplicates, timer, shake on error)': '07_notify.js', 'Cash counter + floater + coin spin + sparkle': '08_hud.js', 'Teleport (flash, area change)': '08_hud.js', '3D card viewer (tilt spring, idle sway, foil/glare formulas)': '10_hatch.js', 'Full hatch reveal: entrance spin, phases, multi-card stack, hype shake': '10_hatch.js', 'Incubators (ring progress, timers, states)': '10_hatch.js', 'Day 7 finale and daily claim': '13_daily.js', 'Advent door open (claim) + retitle': '22_advent.js', 'Tutorial spotlight + progress + dismiss': '20_tutorial.js', 'Snow drifting over windows (Snowfall)': '21_extras.js', 'Store scroll pop-in (IntersectionObserver)': '18_store.js', 'Fine-Tune sliders + drag': '14_terrarium.js' };
const exBlocks = EX.map(([label, a, b, whole]) => { if (whole) { const t = rd(root, 'src/js', whole); return `### ${label} (${whole}, whole file)\n` + code(t); } const e = excerpt(files[label], a, b); return `### ${label} (${e.file}:${e.line})\n` + code(e.code); });
let p5 = `# Part 5: Animation catalogue

Every animation is one of: (A) a CSS @keyframes + the rule that applies it, (B) a CSS transition, (C) a Web-Animations call \`anim(node, frames, {dur, ease, delay, fill, iter})\` in JS, (D) per-frame JS (requestAnimationFrame / Loop.add / canvas particles). **All durations are divided by \`S.speed\` (default 1; the CSS uses \`calc(Xms / var(--spd))\`).** Default \`anim()\` options: dur 200, ease "out" (cubic-bezier(.2,.9,.25,1)), delay 0, fill "both", iter 1.

## 5.1 Window / overlay shell (the most important motions)
| name | trigger | target | property keyframes | duration | easing |
|---|---|---|---|---|---|
| window open (dock center/pop) | Panels.open | \`.pw\` | transform: translateY(54px) scale(.9) [origin 50% 70%] -> none; opacity 0 -> 1; visibility visible | transform var(--d-open)=190ms; opacity calc(var(--d-open) * .55)=104.5ms linear | transform var(--e-back) = cubic-bezier(.3,1.55,.5,1) |
| window close | Panels.close | \`.pw\` | reverse | transform var(--d-close)=105ms; opacity 105ms linear; visibility after 105ms | var(--e-in) = cubic-bezier(.55,0,.9,.5) |
| window open (dock side/hub) | Panels.open | \`.pw\` | transform: translateX(150px) [origin 100% 50%] -> none | 190ms | back |
| dim | open/close | \`.pdim\` | opacity 0 -> 1 (background radial-gradient(ellipse at 50% 50%, rgba(2,10,6,.12), rgba(2,10,6,.5))) | 150ms | default (ease) |
| header icon pop | open | \`.phead-icon\` | transform: scale(0) -> none (transition 300ms var(--e-back), delay 70ms); inner \`.icon\` animation \`hdrwig\` 900ms var(--e-out) delay 120ms: 0% scale(.9), 45% scale(1.08), 100% none | | |
| stagger of content | open | elements with class \`.stg\` get \`--i\` = index (max 14) | (see \`.stg\` rule in 5.2) | delay = --i * step | |
Exact rules: see the \`.pw\`, \`.pw.open\`, \`.pdim\`, \`.phead-icon\` rows in 5.2.

## 5.1b Ambient / idle loops (every infinite CSS animation; these run while the element is on screen, and most only while their window has class .open)
| selector | animation (name duration easing delay iterations ...) | file:line |
|---|---|---|
${anims.filter(a => /infinite/.test(a.animation || a['animation-name'] || '')).map(a => `| \`${a.selector.slice(0, 120)}\` | ${a.animation || a['animation-name']} | ${a.file}:${a.line} |`).join('\n')}
Notes: names refer to the @keyframes in 5.3; \`--i\` / \`--g\` / \`--k\` are per-element indices set inline (delay = index * a constant, so neighbours bob out of step). Durations carry \`/ var(--spd)\`.

## 5.2 CSS rules that start an animation or transition (every one, with file:line)
${jcode(anims)}

## 5.3 @keyframes (verbatim, all ${(kf.match(/@keyframes/g) || []).length})
${code(kf)}

## 5.4 JS Web-Animations calls \`anim(...)\` (every call site, verbatim)
${sites.anim.map(s => `- **${s.file}:${s.line}** \`${s.text.replace(/`/g, "'")}\``).join('\n')}

## 5.5 Counters, loops, particle calls (every call site)
countTo: ${sites.countTo.map(s => `\n- ${s.file}:${s.line} \`${s.text.slice(0, 200)}\``).join('')}
Loop.add (per-frame callbacks): ${sites.loop.map(s => `\n- ${s.file}:${s.line} \`${s.text.slice(0, 160)}\``).join('')}
Particle bursts / ambient emitters (every FX / Sys call, with its constants):
${sites.particles.map(s => `- ${s.file}:${s.line} \`${s.text.replace(/`/g, "'").slice(0, 420)}\``).join('\n')}

## 5.6 Formulas and constants of the JS-driven motion (authoritative summary; verbatim code follows in 5.7)
- **Number counter** \`countTo(node, from, to, dur, fmt)\`: p = clamp((now - t0) / (dur / speed), 0, 1); e = 1 - (1 - p)^3; text = fmt(from + (to - from) * e). Money counter dur 520 ms; on change also \`#money.bump\` for 180 ms and the coin icon gets class \`spin\`; floater text (+/-N, fs 46) at (min(x + 40, 420), y - 62).
- **Particles (Sys.step)**: per frame dt = min(.05, elapsed). ambient: acc += dt * rate * quality; while acc >= 1 spawn. Particle: vx = cos(a) * speed, vy = sin(a) * speed (a random in ang range, degrees); each frame: drag: k = max(0, 1 - drag * dt), vx *= k, vy *= k; vy += g * dt; x += vx * dt + (sway ? cos(t * swayF + ph) * sway * dt : 0); y += vy * dt; rot += vr * dt; life -= dt; removed when life <= 0 or off-screen margins (y > h + 80, x < -120, x > w + 120, y < -160). Draw: k = life/max, prog = 1 - k; alpha: fade 'out' = min(1, k * 2); 'inout' = min(1, prog * 6) * min(1, k * 2.5); 'none' = 1; twinkle (tw): alpha *= .65 + .35 * sin(prog * tw * 6.28 + ph); size = size * lerp(1, end, prog). Shapes: sq, px, dot, star, streak, crystal, flake, heart, leaf, bloom, petal, coin, ring, glow, firefly, bubble, rain (see code in 5.7). quality S.quality: High 1, Medium .6, Low .3 (default in the concept), Off .001; particle count n = max(1, round(n * quality)).
- **FX presets** (all in the code block 5.7 for 03_fx.js): sparkle (n 8: star/star/px, speed 60-220, size 7-15, life .4-.85, g 60, drag 2.5, vr 4, additive blend), coins (n 10, speed 200-520, ang -140..-40, g 1300), confetti (n 40, speed 250-800, ang -90 +/- spread/2, g 1000, drag 1.2, vr 9, size 8-16, life 1-1.9), puff, ring (1 particle, life .45 s, radius s * (.2 + prog * 1.2)), shards, hearts, leaves, float(text).
- **3D card tilt (CardView and Hatch.full)**: MAXT = 15 deg. pointer -> target: tx = clamp((cx - centreX) / (width * .75), -1, 1) * 15; ty likewise with height. Spring each frame: k = 1 - .0009^dt; ry += (tx - ry) * k; rx += (-ty - rx) * k; nx = ry / 15, ny = rx / 15, mag = min(1, hypot(nx, ny)). CSS vars set: --rx, --ry (deg), --px = nx, --py = ny (layer parallax: translate = --px * --k px, --py * --k px, translateZ --z px), --mx/--my = pointer within card - .5, --nx/--ny, --fo (foil opacity) = smoothstep(.12, .55, mag) * FOIL[rarity] * .42, --go (glare opacity) = .08 + mag * .3. FOIL = { common 0, uncommon .35, rare .6, epic .78, legendary .85, mythic .9 }. Idle (no pointer move for 2200 ms in CardView / 2600 ms in the hatch reveal): a = now * .8; tx = sin(a) * 5 (hatch: 4); ty = cos(a * 1.3) * 4 (hatch: 3); pointer-glare target = .5 + sin(a) * .25, .5 + cos(a * 1.3) * .25. Card perspective 1300 px; card rotate = rotateX(--rx) rotateY(--ry). Layer depths (--k parallax px at full tilt / --z px): see \`HatchCard.build\` in 10_hatch.js.
- **Hatch entrance** (Hatch.full): D = 1250 ms / speed; t = clamp(elapsed / D, 0, 1); e = 1 - (1 - t)^3.2; u = 1 - e; z = -1500 * u (px), spin = -540 * u (deg about Y), tilt = 38 * u * u (deg about X), y = 180 * u (px), roll = -8 * u (deg about Z); transform = perspective(1600px) translate3d(0, y, z) rotateX(tilt) rotateY(spin) rotateZ(roll); opacity = min(1, t * 6). The egg BACK shows while cos(spin) <= 0, the FACE while cos(spin) > 0. At t > .55: flash + fanfare + burst once. At t = 1: phase "ready": action bar and title fade in, NEW SPECIES sticker slaps (.stk.slap: rotate(-30deg) scale(2.4) opacity 0 -> rotate(-12deg) scale(1) opacity 1, 360 ms cubic-bezier(.22,1,.36,1)), queued cards slide to their stack poses (translate(54 + (i-1)*46 px, -4 + (i-1)*10 px) scale(.94 - (i-1)*.04) rotate(3 + (i-1)*2.5 deg)) 100 ms + 90 ms each.
- **Hold-to-release**: see 11_release.js in 5.7 (hold duration constants and shake amplitude are in the code).
- **Teleport**: \`#flash\` gets class \`tp\` (keyframes in 5.3), area switches after 150 ms / speed, busy lock 700 ms / speed.
- **Toasts**: slot grid-template-rows 0fr -> 1fr over 240 ms (out ease) when in; toast itself transform translateY(-10px) scaleX(.85) opacity 0 -> none opacity 1 over 380 ms (transform) / 260 ms (opacity); leaving: 220 ms rows, opacity/transform 360 ms ease. Duration on screen 3400 ms default (o.dur). Max 5 (the oldest is closed). Duplicates (same key) do not add a toast: counter "xN" and \`shake\` class (380 ms) and the timer restarts.
- **Window content stagger**: elements with \`.stg\` use \`--i\`; see the \`.stg\` rules in 5.2.
- **Tutorial**: the spotlight position is re-measured every 250 ms (setInterval) and eased by CSS transitions on \`.tut-b\`/\`.tut-hole\`/\`.tut-ptr\` (see 5.2).
- **Keeper restock timer** 300000 ms; Starter Pack timer 15 min; incubator ring updates every 500 ms (Timers.tick).

## 5.7 Verbatim JS for the motion above
${exBlocks.join('\n\n')}
`;
w('Part_05_Animations.md', p5); w('Part_05_Animations/keyframes.css', kf); w('Part_05_Animations/animations_css.json', JSON.stringify(anims, null, 1)); w('Part_05_Animations/js_sites.json', JSON.stringify(sites, null, 1));

// ============================== PART 6: effects ==============================
const MAP = {
  'text-stroke': 'Text outline. Build: two TextLabels (outline copy with UIStroke, fill copy on top). Needs no PNG.',
  'text-shadow': 'Hard drop: second label offset down; glow: a Glow_Soft.png behind (256x256, no insets).',
  'text clip': 'Gradient-filled text. Build: TextLabel (white) + UIGradient (Rotation 90, stops = the --tf-* variable). No PNG.',
  'box-shadow inset': 'Bevel / rim lines. Build: a child Frame with UIStroke (inner line) + a gradient Frame (Transparency sequence) for the soft inner shade. For the faceted skin use Skin_Facets.png (256x96, stretched, no insets).',
  filter: '#outline / #outline-sm = an SVG morphology filter that draws a dark outline around icons: icons must be pre-outlined PNGs (the Icons_* sheets are already rendered with it). drop-shadow = a copy of the image tinted black, offset. brightness/saturate on buttons = tween ImageColor3 / UIGradient colours, or a dark overlay Frame.',
  'backdrop-filter': 'not used.',
  mask: 'Fades at the ends of a texture (dots, light shafts, ray cones): bake the faded result into the PNG (Pattern_Dots.png 64x64 tile; Rays_God.png / Rays_Card.png 512x512) and fade with a UIGradient on Transparency. Radial ring mask on the incubator timer = 48 tick Frames.',
  'clip-path': 'inset() reveals (gift pane, banner band, hold fill): animate a clipping Frame (ClipsDescendants) size instead. polygon() star shapes (stars, sparkle decorations): use Particle_Sparkle.png (64x64) tinted.',
  'conic/repeating gradient': 'God rays / sun bursts (repeating-conic-gradient): Rays_God.png (512x512, 16 rays) / Rays_Card.png; spin with Rotation tween. Stripes (repeating-linear-gradient): pre-tiled PNG or a few rotated Frames. conic ring timer: Roblox UIGradient cannot do conic: use the 48-tick ring.',
  '3d': 'perspective / preserve-3d: no GUI equivalent. Cards = layered parallax (Card_<rarity>_sky/land/far/mid/fg.png); doors = width squash on a hinge edge. See Docs/CSS_TO_ROBLOX.md of the Roblox package for the exact translation.',
  'border-image': 'The ice border: snowframe.png (743 x 506), 9-slice with slice 60 on every side (border-image: var(--snowframe) 60 / 60px stretch => SliceCenter Rect(60, 60, 683, 446), drawn inset -26px beyond the window, border width 60px). HUD snow caps use the top strip only.',
  'mix-blend-mode': 'color-dodge / overlay / soft-light / screen on the holo foil, glare and egg glow: no blend modes in Roblox. Pre-bake: Foil_Star.png (34x34 tile) with a rainbow UIGradient and low ImageTransparency; Glow_Soft.png additive-looking white at low alpha.',
  blur: 'blur(Npx) on the world backdrop / fog / card shadow: use pre-blurred PNGs or Glow_Soft.png scaled.',
  svg: 'Inline SVG backgrounds (studs pattern, banner strips, check mark, house watermark, holly): Pattern_Studs.png (96x96 tile), Xmas_Holly.png (128x84).',
};
let p6 = `# Part 6: Effects that do not map 1:1 to Roblox

Every occurrence in the CSS is listed (file:line, selector, property, value) so nothing is missed. Closest faithful build is given per effect type; the PNG names refer to \`Part_00_Files/Art_Rendered/\` (already rendered from the concept, sizes in Part 0) or to the concept's own assets.

## 6.1 Summary: effect -> closest faithful build
| effect | where (count) | build |
|---|---|---|
${Object.entries(effects).map(([k, v]) => `| ${k} | ${v.length} rules | ${MAP[k] || ''} |`).join('\n')}

## 6.2 Things the CSS draws that are rendered as images for Roblox
| what it looks like / where | PNG (size) | stretches? |
|---|---|---|
| Leafy vines hanging over each window (SVG, two layers: behind and in front of the frame; sways 1.5 px) | Vines_<keeper|daily|hub|edit|settings|admin>_Back/Front_N.png (tiles cut to <= 1024 px; positions in package AssetIds.Tiles) | no |
| Vines around the HUD buttons | HudVines_<button>_Back/Front_N.png | no |
| Keeper's Shop living background per weather (haze, light shafts, ornaments) | KeeperBg_day/night/snow/toxic/blossom.png (1162 x 641) | no |
| Card diorama layers per rarity (sky, land, far, mid, foreground grass) | Card_<rarity>_sky/land/far/mid.png (~526 x 424, 122% of the 464 x 374 window), Card_<rarity>_fg.png (451 x 89) | no (parallax layers) |
| Tank backdrops | Backdrop_<id>.png (400 x 280) | no |
| Faceted candy surface bands | Skin_Facets.png (256 x 96) | stretch to the button |
| Shine strip, glow, rays, rings, studs, dots, foil star | Shine_Strip (64 x 256), Glow_Soft (256 x 256), Rays_God (512 x 512), Rays_Card (512 x 512), Ring_Dashed (128 x 128), Pattern_Studs (96 x 96, tile 24), Pattern_Dots (64 x 64, tile 16), Foil_Star (34 x 34, tile) | rays/glow scale; patterns tile |
| Particles (canvas) | Particle_Dot, Particle_Snowflake, Particle_Sparkle, Particle_Leaf, Particle_Petal, Particle_Rain | scale |
| Christmas lights + holly | Xmas_BulbGlass (64 x 64, tinted), Xmas_BulbDetail (64 x 64), Xmas_WireSegment (66 x 16, tile), Xmas_Holly (128 x 84) | wire tiles |
| Ice border | snowframe.png (743 x 506) | 9-slice: slice 60 / 60 / 60 / 60; middle Rect(60,60,683,446) |
| Tutorial pointer | Tutorial_Pointer.png (64 x 74) | no |

## 6.3 Complete list of occurrences
${Object.entries(effects).map(([k, v]) => `### ${k} (${v.length})\n` + v.map(o => `- ${o.file}:${o.line} \`${o.selector.slice(0, 100)}\` { ${o.prop}: ${o.value.length > 220 ? o.value.slice(0, 220) + '...' : o.value} }`).join('\n')).join('\n\n')}

## 6.4 Canvas particle layers
\`#fx\` (1920x1080, z 900), \`#uisnow\` (1920x1080, z 40), \`#hatch-fx\` (1920x1080 inside the hatch overlay), the Keeper's Shop weather canvases (two per window: behind and in front of cards; size = window body 1158 x 642), card motes canvas \`.motes\` (520 x 740). Behaviour: Part 5.6.
`;
w('Part_06_Effects.md', p6); w('Part_06_Effects/effects.json', JSON.stringify(effects, null, 1));

// ============================== PART 7: assets ==============================
function usage(key) { const hits = []; const base = key.split('/')[1]; for (const f of jsFiles) { const s = rd(root, 'src/js', f); const n = (s.split(`'${key}'`).length - 1) + (s.split(`"${key}"`).length - 1) + (s.split(`'${base}'`).length - 1 && /^(pk|fluent|voxel)\//.test(key) && f.includes('05_icons') ? 0 : 0); if (n) hits.push(`${f} x${n}`); } for (const f of cssFiles) { const s = rd(root, 'src/css', f); const n = s.split(key.replace(/\.[a-z]+$/, '')).length - 1; if (n && s.includes('@asset(' + key)) hits.push(`${f} (css url)`); } return hits; }
const cssAssetRe = /@asset\(([^)]+)\)/g; const cssUse = {}; for (const f of cssFiles) for (const m of rd(root, 'src/css', f).matchAll(cssAssetRe)) (cssUse[m[1].replace(/\.[a-z]+$/, '')] = cssUse[m[1].replace(/\.[a-z]+$/, '')] || new Set()).add(f);
const refsPK = {}; { const s = rd(root, 'src/js', '05_icons.js'); for (const m of s.matchAll(/ICON_DEFS\.(\w+)|\b(\w+): *\(.*?\) *=> *PK\('(\w+)'/g)) { } }
let p7 = `# Part 7: Assets

Full file list with pixel sizes: Part 0 (\`PART_0_FILES.md\`). Machine-readable: \`Part_07_Assets/assets.json\`.

## 7.1 How images are referenced in the concept
- JS: \`A('dir/name')\` (data URI lookup), \`IMG('dir/name', style, cls)\` (img with \`.icon\`), \`PK('name', px)\` (pk/ icon), \`FI.xxx(px)\` (flat icon drawn in code), \`CAL(px)\` (bent calendar with live number).
- CSS: \`url(@asset(dir/file.ext))\` (see 7.3).
- \`.icon\` images get an ink outline from the SVG filter \`#outline-sm\` (1.5 px dilate in #0b0f1d) and \`.icon.lg\` \`#outline\` (2.5 px); \`.pk\` icons get \`drop-shadow(0 2px 1px rgba(11,15,29,.28))\`. Roblox: use pre-outlined PNGs (the Icons_* sheets already have the outline baked).
- Tint / recolour: icons are not tinted in the concept except: rotate icon uses the 'paper' palette (white); \`.wm\` watermarks use \`filter: brightness(10) grayscale(1)\` (white) at low opacity; \`.icon.sil\` = \`brightness(0) opacity(.5)\` (silhouette for undiscovered species); locked/unknown tiles use the \`unknown\` skin and a silhouette icon.
- There are **no animated sprite sheets** (no frame strips): every animation is code (Part 5).

## 7.2 Where each concept asset is used (JS key occurrences)
| key | size | JS files (count) | CSS files |
|---|---|---|---|
${assets.assets.map(a => { const u = usage(a.key); return `| ${a.key} | ${sz(a)} | ${u.filter(x => !x.includes('css url')).join(', ') || '(via icon helpers / aliases)'} | ${[...(cssUse[a.key] || [])].join(', ')} |`; }).join('\n')}

## 7.3 9-slice and stretch rules
| image | use | insets |
|---|---|---|
| misc/snowframe.png (743 x 506) | \`border-image: var(--snowframe) 60 / 60px stretch\` on \`.snowframe\` (window ice border) | slice 60 top / right / bottom / left; border width 60 px; element inset -26 px around the window; middle Rect(60, 60, 683, 446) |
| misc/snowframe.png | HUD button snow caps: \`border-image: var(--snowframe) 60 var(--cap-r) 0 var(--cap-l) / var(--cap-h) calc(var(--cap-r) * .6px) 0 calc(var(--cap-l) * .6px) stretch\` | top strip only; per-button --cap-l / --cap-r / --cap-h / --cap-flip (values in 99_polish.css "HUD snow caps") |
| every other PNG | displayed at its box size with \`object-fit: contain\` (\`.icon\`) | no insets (no other 9-slice images: all frames are CSS-drawn) |

## 7.4 Rendered art (Roblox build)
See Part 6.2 for what each file is and Part 0 for sizes; \`Part_00_Files/Art_Rendered/\` contains all ${assets.rendered.length} files.
`;
w('Part_07_Assets.md', p7); w('Part_07_Assets/assets.json', JSON.stringify(assets, null, 1));

// ============================== PART 8: behaviour (generated half) ==============================
const hs = []; for (const f of jsFiles) { const s = rd(root, 'src/js', f); const rx = /(\.addEventListener\(\s*'(?:click|pointerdown|change|input|keydown)'|\.onclick\s*=|\.onchange\s*=|\.oninput\s*=)/g; let m; while ((m = rx.exec(s))) { let i = s.indexOf('(', m.index); let j; if (s[m.index + 1] === 'a') { let d = 0, q = null; for (j = i; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; continue; } if (c === '(') d++; else if (c === ')') { d--; if (!d) break; } } } else { j = s.indexOf('\n', m.index + 400); } hs.push({ file: f, line: s.slice(0, m.index).split('\n').length, code: s.slice(Math.max(0, s.lastIndexOf('\n', m.index) + 1), j + 1).trimEnd().slice(0, 1800) }); } }
const sndTable = {}; for (const s of sites.snd) (sndTable[s.cue] = sndTable[s.cue] || []).push(`${s.file}:${s.line}`);
const sndSrc = rd(root, 'src/js/02_audio.js');
w('Part_08_Behaviour/handlers.json', JSON.stringify(hs, null, 1)); w('Part_08_Behaviour/sound_call_sites.json', JSON.stringify(sites.snd, null, 1)); w('Part_08_Behaviour/notifications_call_sites.json', JSON.stringify(sites.toast, null, 1));
fs.writeFileSync(path.join(P, '_gen_part8.md'), `
## 8.7 Every event handler (verbatim, ${hs.length}): \`Part_08_Behaviour/handlers.json\`
${hs.map(h => `### ${h.file}:${h.line}\n${code(h.code)}`).join('\n')}

## 8.8 Sound cues
**The concept has sound switched OFF**: the last line of 02_audio.js replaces every Snd function with a no-op. The cue names below are the spec for the Roblox build; the synthesis parameters (frequency, duration, wave, gain) describe the intended character. Source of the cues (verbatim):
${code(sndSrc)}
Cue -> where it fires (file:line):
${Object.entries(sndTable).sort().map(([c, l]) => `- **${c}**: ${l.slice(0, 30).join(', ')}${l.length > 30 ? ' ... (+' + (l.length - 30) + ')' : ''}`).join('\n')}
Full context of each call: \`Part_08_Behaviour/sound_call_sites.json\`.

## 8.9 Every notification / banner / event call (verbatim): \`Part_08_Behaviour/notifications_call_sites.json\`
${sites.toast.map(s => `- ${s.file}:${s.line} \`${s.text.replace(/`/g, "'").slice(0, 300)}\``).join('\n')}
`);

// ============================== PART 9: text ==============================
function texts(n, out) { if (n.kind === 'text') out.push(n.text); if (n.ownText) out.push(n.ownText); if (n.placeholder) out.push('[placeholder] ' + n.placeholder); (n.children || []).forEach(c => texts(c, out)); }
let p9 = `# Part 9: Text

## 9.1 Visible strings per screen (read from the live DOM, in reading order, duplicates removed). Demo-data values (numbers, names) are examples; templates are in 9.2.
`;
for (const f of names) { const d = JSON.parse(fs.readFileSync(path.join(layoutDir, f), 'utf8')); const out = []; for (const r of Object.values(d.roots)) texts(r, out); const u = [...new Set(out.map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean))]; p9 += `\n### ${d.name}\n${u.map(s => '- ' + s).join('\n')}\n`; }
p9 += `\n## 9.2 Every string literal passed to T(...) or used as title/sub/desc/name/label/text/tag/hint/note in the JS (template strings keep their \${...} placeholders), by file\n${Object.entries(strings).map(([f, a]) => `\n### ${f}\n${a.map(s => '- ' + s.replace(/\n/g, '\\n')).join('\n')}`).join('\n')}\n`;
p9 += `\n## 9.3 Number formats\n- Large numbers (\`fmt\`): n = floor(n); >= 1e9: x.xB (one decimal, none when >= 1e10, trailing .0 removed); >= 1e6: x.xM (none decimals when >= 1e7); >= 1e3: x.xK (one decimal; no decimals when >= 1e5); else integer. e.g. 572831 -> "573K", 1000 -> "1K", 1500 -> "1.5K", 12400000 -> "12M".\n- \`commas(n)\` = en-US thousands separators (e.g. 572,831) is used in Rebirth requirement values only.\n- Timers: Keeper restock "3m 51s" (\`Xm YYs\`, seconds zero-padded to 2 when minutes shown, e.g. "3m 05s"); Starter Pack "MM:SS" (zero padded); incubator "1m 33s"; Daily streak "N day streak"; Advent "Day N of 24".\n- Rarity names: Common, Uncommon, Rare, Epic, Legendary, Mythic; pills show them UPPERCASE.\n- Income "1.07x" = value.toFixed(2) + "x"; Bioactivity "57 / 100"; eggs "12/30"; Field Guide "14 / 30 discovered".\n`;
w('Part_09_Text.md', p9);

// ============================== hand-written parts ==============================
const HW = path.join(__dirname, 'handwritten'); for (const f of ['README.md', 'PART_8_BEHAVIOUR.md', 'PART_10_GOTCHAS.md']) { }
let p8 = rd(HW, 'PART_8_BEHAVIOUR.md') + fs.readFileSync(path.join(P, '_gen_part8.md'), 'utf8'); fs.unlinkSync(path.join(P, '_gen_part8.md'));
w('Part_08_Behaviour.md', p8); w('Part_10_Gotchas.md', rd(HW, 'PART_10_GOTCHAS.md'));
w('README.md', rd(HW, 'README.md').replace('{{SCREENS}}', String(names.length)));
console.log('pack built:', P);
