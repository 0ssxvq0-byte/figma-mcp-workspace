// LIVE extraction: opens every screen/state of the built concept at 1920x1080 and records, per element, its box in stage
// pixels (absolute + relative to its parent), z-index, every non-default computed style, ::before/::after, text and
// images; then measures hover / pressed differences for the interactive elements of each screen.
// Usage: node tools/spec/live.js <outdir> [onlyNamePrefix]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'spec_out'), ONLY = process.argv[3] || '';
fs.mkdirSync(path.join(OUT, 'layout'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'interaction'), { recursive: true });
const HTML = 'file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html');

// demo data so lists / grids are populated (the concept itself starts as a fresh player)
const SEED = `G.shillings=572831;G.bio=57;G.rebirths=4;G.eggs={moss:5,pebble:3,fern:2,amber:1,dusk:1,canopy:0,primordial:0};
G.creatures=[3,2,4,20,21,8,6];G.holding=[13,9];[0,1,2,3,4,5,6,7,8,9,10,11,14,20,21].forEach(i=>SPECIES[i].found=true);
G.daily={day:3,claimed:[1,2],streak:3};Upg.list.forEach((u,i)=>u.lv=[2,1,3,2,0,4][i]||0);HUD.build();`;   // HUD.build() re-renders the HUD from the seeded G
const FRESH = '';
const click = (t, scope = '#stage') => `(()=>{const rs=[...document.querySelectorAll('${scope} *')].filter(e=>e.children.length===0||e.matches('.t'));const el=rs.find(e=>e.textContent.trim()==='${t}'&&e.offsetParent!==null);if(el)el.click();})()`;
const S = [
  // name, setup js, wait ms, root selectors
  ['hud_fresh', FRESH, 900, ['#hud']],
  ['hud_populated', SEED + 'HUD.setBio(57);', 1200, ['#hud']],
  ['hud_christmas', SEED + 'Xmas.set(true)', 1600, ['#hud']],
  ['hud_snowfall', SEED + "Theme.set('snow')", 1600, ['#hud', '#world']],
  ['keeper_rotating', SEED + "Panels.open('keeper')", 1600, ['#pw-keeper']],
  ['keeper_backdrops', SEED + "Panels.open('keeper');setTimeout(()=>{" + click('Backdrops') + "},900)", 2200, ['#pw-keeper']],
  ['keeper_night', SEED + "Theme.set('night');Panels.open('keeper')", 1600, ['#pw-keeper']],
  ['keeper_snow', SEED + "Theme.set('snow');Panels.open('keeper')", 1600, ['#pw-keeper']],
  ['keeper_toxic', SEED + "Theme.set('toxic');Panels.open('keeper')", 1600, ['#pw-keeper']],
  ['keeper_blossom', SEED + "Theme.set('blossom');Panels.open('keeper')", 1600, ['#pw-keeper']],
  ['store', SEED + "Panels.open('store')", 1800, ['#pw-store']],
  ['store_gift_pane', SEED + "Panels.open('store');setTimeout(()=>{document.querySelector('#p-store [data-gift]')?.click()},1000)", 2400, ['#pw-store']],
  ['upgrades', SEED + "Panels.open('upgrades')", 1600, ['#pw-upgrades']],
  ['eggs', SEED + "Panels.open('eggs')", 1600, ['#pw-eggs']],
  ['guide_all', SEED + "Panels.open('guide')", 1600, ['#pw-guide']],
  ['guide_detail_found', SEED + "Panels.open('guide');setTimeout(()=>{Guide.sel=1;Guide.detail&&Guide.detail()},700)", 2000, ['#pw-guide']],
  ['cardview_legendary', SEED + 'CardView.show(SPECIES.find(s=>s.rar==="legendary"));Loop.del(CardView.loop)', 1800, ['#overlays']],
  ['daily', SEED + "Panels.open('daily')", 1600, ['#pw-daily']],
  ['daily_day7_finale', SEED + "G.daily.day=7;Panels.open('daily');setTimeout(()=>Daily.claim(7),800)", 3600, ['#overlays', '#pw-daily']],
  ['advent_calendar', SEED + "Xmas.set(true);Advent.offset=5;Panels.open('daily')", 2400, ['#pw-daily']],
  ['advent_door_opening', SEED + "Xmas.set(true);Advent.offset=5;Panels.open('daily');setTimeout(()=>Advent.claim(2),1200)", 1900, ['#pw-daily']],
  ['settings', SEED + "Panels.open('settings')", 1600, ['#pw-settings']],
  ['rebirth', SEED + "Panels.open('rebirth')", 1600, ['#pw-rebirth']],
  ['admin', SEED + "Panels.open('admin')", 1600, ['#pw-admin']],
  ['admin_sections_open', SEED + "Panels.open('admin');setTimeout(()=>{['Events','Give','Moderation','Teleport','Other','Seasonal'].forEach(t=>{" + 'const el=[...document.querySelectorAll("#p-admin .asec-h")].find(h=>h.textContent.includes(t));el&&el.click();});},900)', 2600, ['#pw-admin']],
  ['hub_creatures', SEED + "Panels.open('hub')", 1700, ['#pw-hub']],
  ['hub_holding', SEED + "Panels.open('hub');setTimeout(()=>{" + click('Holding', '#p-hub') + "},900)", 2200, ['#pw-hub']],
  ['hub_stats', SEED + "Panels.open('hub');setTimeout(()=>{" + click('Stats', '#p-hub') + "},900)", 2200, ['#pw-hub']],
  ['edit_layers', SEED + "Panels.open('edit')", 1800, ['#pw-edit']],
  ['edit_plants', SEED + "Panels.open('edit');setTimeout(()=>{" + click('Plants', '#p-edit') + "},900)", 2200, ['#pw-edit']],
  ['edit_decor', SEED + "Panels.open('edit');setTimeout(()=>{" + click('Decor', '#p-edit') + "},900)", 2200, ['#pw-edit']],
  ['edit_backdrops', SEED + "Panels.open('edit');setTimeout(()=>{" + click('Backdrops', '#p-edit') + "},900)", 2200, ['#pw-edit']],
  ['edit_finetune', SEED + "Panels.open('edit');setTimeout(()=>{" + click('Fine-Tune', '#p-edit') + "},900)", 2400, ['#pw-edit']],
  ['incubators_fresh', FRESH + 'Incubators.show()', 1500, ['#overlays']],
  ['incubators_all_states', SEED + "Incubators.list=[{egg:EGGS[3],left:0,state:'ready'},{egg:EGGS[1],left:94,total:180,state:'incubating'},{egg:null,state:'empty'}];Incubators.show()", 1500, ['#overlays']],
  ['hatch_legendary_first', SEED + "Hatch.start({rar:'legendary',first:true});setTimeout(()=>{Loop.del&&0},10)", 3200, ['#overlays']],
  ['hatch_mythic_stack3', SEED + "Hatch.start({count:3,rars:['legendary','mythic'],first:true})", 3600, ['#overlays']],
  ['hatch_epic_toast', SEED + "Hatch.start({rar:'epic',first:true})", 1200, ['#toasts']],
  ['release_common', SEED + "Release.show('common')", 1400, ['#overlays']],
  ['release_epic_hold', SEED + "Release.show('epic')", 1400, ['#overlays']],
  ['release_bulk', SEED + "Release.show('bulk')", 1400, ['#overlays']],
  ['welcome_back', SEED + 'Welcome.show()', 1600, ['#overlays']],
  ['tutorial_0_welcome', 'Tutorial.start()', 1500, ['#tut']],
  ['tutorial_1_egg', 'Tutorial.start();setTimeout(()=>Tutorial.go(1),300)', 1900, ['#tut']],
  ['tutorial_2_eggs', 'Tutorial.start();setTimeout(()=>Tutorial.go(2),300)', 2300, ['#tut']],
  ['tutorial_3_incubate', 'Tutorial.start();setTimeout(()=>Tutorial.go(3),300)', 2600, ['#tut', '#pw-eggs']],
  ['tutorial_4_daily', 'Tutorial.start();setTimeout(()=>Tutorial.go(4),300)', 2600, ['#tut']],
  ['tutorial_5_done', 'Tutorial.start();setTimeout(()=>Tutorial.go(5),300)', 2000, ['#tut']],
  ['toasts_all_kinds', ["egg|Your Moss Egg is ready!|Head to your incubator to hatch it", "species|New species: Stag Beetle|Added to your Field Guide", "money|Not enough Shillings|You need 12K more", "tank|Your Terrarium is full|Release a creature or upgrade your tank", "inv|Egg inventory is full|30 / 30 eggs banked", "code|Code redeemed!|+5,000 Shillings", "ok|Saved!|Settings", "info|You are already here|My Terrarium Plot", "shop|Keeper restocked|New items", "gift|Daily reward|500 Shillings"].map((s, i) => { const [k, t, u] = s.split('|'); return `setTimeout(()=>Notify.toast({kind:'${k}',title:'${t}',sub:'${u}',key:'k${i}',dur:9000}),${i * 80})`; }).join(';'), 2400, ['#toasts']],
  ['banner_wilds_and_event', "Teleport.go('wilds');setTimeout(()=>Notify.event({icon:'voxel/Clover_Tier2',title:'Server Luck x3!',sub:'Lasts 10 minutes',c:'gold'}),2600)", 4200, ['#banners', '#toasts', '#hud']],
  ['library', SEED + "Panels.open('library')", 1600, ['#pw-library']],
  ['snow_window_settings', SEED + "Theme.set('snow');Panels.open('settings')", 2200, ['#pw-settings', '#uisnow']],
  ['xmas_keeper', SEED + "Xmas.set(true);Panels.open('keeper')", 1800, ['#pw-keeper']],
  ['xmas_upgrades_lights', SEED + "Xmas.set(true);Panels.open('upgrades')", 1800, ['#pw-upgrades']],
];

// ---- in-page capture ----
const CAPTURE = `(rootSels) => {
  const stage = document.querySelector('#stage'), sr = stage.getBoundingClientRect(), K = (window.STAGE && STAGE.scale) || 1;
  const rev = window.__rev || (window.__rev = new Map(Object.entries(ASSETS).map(([a, b]) => [b, a])));
  const r1 = n => Math.round(n * 10) / 10;
  const urlKey = v => v.replace(/url\\(("?)(data:[^")]+)\\1\\)/g, (m, q, d) => { const k = rev.get(d); if (k) return 'url(asset:' + k + ')'; if (/^data:image\\/svg/.test(d)) { let t = d; try { t = decodeURIComponent(d.replace(/^data:image\\/svg\\+xml(;charset=utf-8)?,/, '')); } catch (e) {} return 'url(inline-svg:' + t.slice(0, 700) + (t.length > 700 ? '...' : '') + ')'; } return 'url(data:...)'; });
  const SKIP = { display: ['block', 'inline'], position: ['static'], left: ['auto'], top: ['auto'], right: ['auto'], bottom: ['auto'], margin: ['0px'], padding: ['0px'], 'z-index': ['auto'], overflow: ['visible'], opacity: ['1'], transform: ['none'], translate: ['none'], rotate: ['none'], scale: ['none'], 'background-color': ['rgba(0, 0, 0, 0)'], 'background-image': ['none'], 'box-shadow': ['none'], 'border-radius': ['0px'], filter: ['none'], 'backdrop-filter': ['none'], 'mix-blend-mode': ['normal'], 'clip-path': ['none'], '-webkit-mask-image': ['none'], 'letter-spacing': ['normal'], 'text-transform': ['none'], 'text-shadow': ['none'], cursor: ['auto', 'default'], 'pointer-events': ['auto'], visibility: ['visible'], 'object-fit': ['fill'], 'text-align': ['start'], 'white-space': ['normal'], 'flex-direction': ['row'], 'justify-content': ['normal'], 'align-items': ['normal'], gap: ['normal'], flex: ['0 1 auto'], 'transform-style': ['flat'], 'backface-visibility': ['visible'], perspective: ['none'], 'border-image-source': ['none'], '-webkit-text-stroke-width': ['0px'], 'background-clip': ['border-box'], 'background-size': ['auto'], 'background-repeat': ['repeat'], 'background-position': ['0% 0%'], 'aspect-ratio': ['auto'] };
  const BOX = ['display','position','left','top','right','bottom','margin','padding','z-index','overflow','opacity','transform','transform-origin','translate','rotate','scale','background-color','background-image','background-size','background-position','background-repeat','background-clip','box-shadow','border-radius','filter','backdrop-filter','mix-blend-mode','clip-path','-webkit-mask-image','cursor','pointer-events','visibility','object-fit','flex-direction','justify-content','align-items','gap','flex','transform-style','backface-visibility','perspective','border-image-source','aspect-ratio'];
  const TXT = ['color','font-family','font-size','font-weight','line-height','letter-spacing','text-transform','text-align','white-space','text-shadow','-webkit-text-stroke-width','-webkit-text-stroke-color'];
  function borders(cs) { const o = {}; for (const s of ['top','right','bottom','left']) { const w = cs.getPropertyValue('border-' + s + '-width'); if (w && w !== '0px' && cs.getPropertyValue('border-' + s + '-style') !== 'none') o['border-' + s] = w + ' ' + cs.getPropertyValue('border-' + s + '-style') + ' ' + cs.getPropertyValue('border-' + s + '-color'); } const v = Object.values(o); if (v.length === 4 && v.every(x => x === v[0])) return { border: v[0] }; return o; }
  function style(cs, hasText) {
    const o = {}; const add = k => { let v = cs.getPropertyValue(k); if (v === '' || v == null) return; if (SKIP[k] && SKIP[k].includes(v)) return; if (k === 'transform-origin' && cs.transform === 'none') return; if (/url\\(/.test(v)) v = urlKey(v); o[k] = v; };
    BOX.forEach(add); Object.assign(o, borders(cs)); if (hasText) TXT.forEach(add);
    if (cs.animationName !== 'none') o.animation = [cs.animationName, cs.animationDuration, cs.animationTimingFunction, cs.animationDelay, cs.animationIterationCount, cs.animationDirection, cs.animationFillMode].join(' | ');
    if (cs.transitionDuration && !/^0s(, 0s)*$/.test(cs.transitionDuration)) o.transition = [cs.transitionProperty, cs.transitionDuration, cs.transitionTimingFunction, cs.transitionDelay].join(' | ');
    const vars = ['--tf','--fs','--c1','--c2','--c3','--rim','--i','--d','--k','--z','--p','--rc','--rl','--rd','--tilt','--x','--y']; const cv = {}; for (const v of vars) { const x = cs.getPropertyValue(v).trim(); if (x) cv[v] = x; } if (Object.keys(cv).length) o.vars = cv;
    return o;
  }
  function pseudo(el, which) { const cs = getComputedStyle(el, which); const c = cs.content; if (!c || c === 'none' || c === 'normal') return null; const o = style(cs, false); for (const k of ['width','height','left','top','right','bottom']) o['used-' + k] = cs.getPropertyValue(k); o.content = c; return o; }
  const sel = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].slice(0, 4).map(c => '.' + c).join('');
  let count = 0;
  function node(el, parent) {
    const cs = getComputedStyle(el); if (cs.display === 'none') return null;
    const r = el.getBoundingClientRect(); const x = (r.left - sr.left) / K, y = (r.top - sr.top) / K, w = r.width / K, h = r.height / K;
    const n = { sel: sel(el), x: r1(x), y: r1(y), w: r1(w), h: r1(h) };
    if (parent) { n.rx = r1(x - parent.x); n.ry = r1(y - parent.y); }
    if (el.id) n.id = el.id; if (el.className && typeof el.className === 'string') n.cls = el.className.trim();
    for (const a of el.getAttributeNames()) if (/^data-/.test(a)) (n.data = n.data || {})[a] = el.getAttribute(a);
    count++;
    if (el.classList.contains('t')) { const f = el.querySelector('.f'), o = el.querySelector('.o'); n.kind = 'text'; n.text = (f ? f.textContent : el.textContent); n.fontSize = cs.fontSize; n.fill = cs.getPropertyValue('--tf').trim() || null; n.align = cs.textAlign; n.letterSpacing = cs.letterSpacing; n.fontFamily = cs.fontFamily; n.fontWeight = cs.fontWeight; if (o) { const oc = getComputedStyle(o); n.outline = { width: oc.webkitTextStrokeWidth, color: oc.webkitTextStrokeColor, shadow: oc.textShadow }; } const z = cs.zIndex; if (z !== 'auto') n.z = z; if (cs.opacity !== '1') n.opacity = cs.opacity; if (cs.transform !== 'none') n.transform = cs.transform; return n; }
    const tag = el.tagName.toLowerCase();
    const own = [...el.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent.trim()).filter(Boolean).join(' ');
    if (own) n.ownText = own;
    n.style = style(cs, !!own || tag === 'input' || tag === 'button');
    if (cs.zIndex !== 'auto') n.z = cs.zIndex;
    if (tag === 'img') { n.kind = 'image'; n.src = rev.get(el.src) || el.src.slice(0, 60); n.natural = [el.naturalWidth, el.naturalHeight]; }
    if (tag === 'svg') { n.kind = 'svg'; n.viewBox = el.getAttribute('viewBox'); n.svgChildren = el.querySelectorAll('*').length; return n; }
    if (tag === 'canvas') { n.kind = 'canvas'; n.canvas = [el.width, el.height]; }
    if (tag === 'input' || tag === 'textarea') { n.placeholder = el.placeholder; n.value = el.value; }
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) n.scroll = { scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
    const b = pseudo(el, '::before'), a = pseudo(el, '::after'); if (b) n.before = b; if (a) n.after = a;
    const kids = []; for (const c of el.children) { if (count > 4000) break; const k = node(c, { x, y }); if (k) kids.push(k); } if (kids.length) n.children = kids;
    return n;
  }
  const out = {}; for (const s of rootSels) { const el = document.querySelector(s); if (el && el.children.length >= 0) { const k = node(el, null); if (k) out[s] = k; } }
  const probe = {}; return { scale: K, roots: out, nodes: count };
}`;

// ---- interactive elements: hover / pressed diffs ----
const INTERACT = `(rootSels) => {
  const stage = document.querySelector('#stage'); const out = []; const seen = new Set();
  const path = e => { const p = []; while (e && e !== stage) { const i = [...e.parentNode.children].indexOf(e); p.unshift(e.tagName.toLowerCase() + ':nth-child(' + (i + 1) + ')'); e = e.parentNode; } return '#stage > ' + p.join(' > '); };
  for (const s of rootSels) { const root = document.querySelector(s); if (!root) continue; for (const e of root.querySelectorAll('*')) {
    const cs = getComputedStyle(e); if (cs.cursor !== 'pointer' || cs.display === 'none') continue; const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) continue;
    if (e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer' && !e.matches('.btn,button')) continue;
    const sig = e.tagName + '.' + [...e.classList].sort().join('.'); if (seen.has(sig)) continue; seen.add(sig); out.push({ sig, path: path(e), text: (e.textContent || '').trim().slice(0, 30) }); if (out.length >= 16) return out; } }
  return out;
}`;
const SNAP = `(p) => {
  const el = document.querySelector(p); if (!el) return null; const rev = window.__rev || (window.__rev = new Map(Object.entries(ASSETS).map(([a, b]) => [b, a])));
  const props = ['transform','translate','scale','rotate','opacity','filter','box-shadow','background-image','background-color','border-color','border-top-color','border-top-width','color','top','left','width','height','margin-top','z-index','outline','text-shadow','-webkit-text-stroke-color','letter-spacing','visibility','display','clip-path','mask-image','background-position','background-size','border-radius'];
  const rows = []; const walk = (e, d) => { if (rows.length > 60) return; for (const w of ['', '::before', '::after']) { if (w && (getComputedStyle(e, w).content === 'none' || getComputedStyle(e, w).content === 'normal')) continue; const cs = getComputedStyle(e, w); const o = {}; for (const k of props) { let v = cs.getPropertyValue(k); if (/url\\(/.test(v)) v = v.replace(/url\\(("?)(data:[^")]+)\\1\\)/g, (m, q, dd) => 'url(' + (rev.get(dd) || 'inline') + ')'); o[k] = v; } rows.push({ node: e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 3).join('.') : '') + w, o }); } for (const c of e.children) walk(c, d + 1); };
  walk(el, 0); const cs = getComputedStyle(el); return { rows, transition: [cs.transitionProperty, cs.transitionDuration, cs.transitionTimingFunction, cs.transitionDelay].join(' | ') };
}`;
const diff = (a, b) => { const ch = []; (a.rows || []).forEach((r, i) => { const q = b.rows[i]; if (!q || q.node !== r.node) return; const d = {}; for (const k in r.o) if (r.o[k] !== q.o[k]) d[k] = { from: r.o[k], to: q.o[k] }; if (Object.keys(d).length) ch.push({ node: r.node, changes: d }); }); return ch; };

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const summary = [];
  for (const [name, setup, wait, roots] of S) {
    if (ONLY && !name.startsWith(ONLY)) continue;
    const p = await b.newPage({ viewport: { width: 2192, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(HTML); await p.waitForFunction(() => window.__ready); await p.evaluate(setup).catch(e => errs.push('setup: ' + e.message)); await p.waitForTimeout(wait);
    const cap = await p.evaluate(`(${CAPTURE})(${JSON.stringify(roots)})`);
    fs.writeFileSync(path.join(OUT, 'layout', name + '.json'), JSON.stringify({ name, viewport: [1920, 1080], stageScale: cap.scale, setup, roots: cap.roots }, null, 0));
    await p.screenshot({ path: path.join(OUT, 'layout', name + '.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    // interactions (skip transient / animated overlays and the tutorial: pointer events there advance the tour)
    let nInt = 0;
    if (!/^(hatch|daily_day7|tutorial|banner|toasts|cardview|advent_door)/.test(name)) {
      const els = await p.evaluate(`(${INTERACT})(${JSON.stringify(roots)})`); const res = [];
      for (const e of els) {
        try {
          await p.mouse.move(5, 5); await p.waitForTimeout(250); const d0 = await p.evaluate(`(${SNAP})(${JSON.stringify(e.path)})`); if (!d0) continue;
          await p.hover(e.path, { timeout: 1500 }); await p.waitForTimeout(450); const d1 = await p.evaluate(`(${SNAP})(${JSON.stringify(e.path)})`);
          await p.mouse.down(); await p.waitForTimeout(220); const d2 = await p.evaluate(`(${SNAP})(${JSON.stringify(e.path)})`);
          await p.mouse.move(5, 5); await p.mouse.up(); await p.waitForTimeout(150);
          res.push({ element: e.sig, text: e.text, path: e.path, transition: d0.transition, hover: diff(d0, d1), pressed: diff(d1, d2) }); nInt++;
        } catch (er) { /* element moved or covered: skip */ }
      }
      fs.writeFileSync(path.join(OUT, 'interaction', name + '.json'), JSON.stringify(res, null, 1));
    }
    summary.push({ name, nodes: cap.nodes, interactive: nInt, errors: errs }); console.log(name, cap.nodes, 'nodes', nInt, 'interactive', errs.length ? 'ERR ' + errs.join('|') : '');
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'live_summary.json'), JSON.stringify(summary, null, 1)); await b.close();
})();
