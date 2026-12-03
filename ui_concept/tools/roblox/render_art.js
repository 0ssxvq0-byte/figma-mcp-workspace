// Renders every piece of art the concept draws in CODE (SVG/CSS) to transparent PNGs, so the Roblox build has real images.
// Usage: node tools/roblox/render_art.js <outdir>      (build the concept first: node build.js)
// Output names match Config/Assets.lua keys. Images wider/taller than 1024 are split into tiles (Roblox caps uploads at 1024).
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || 'rendered'); fs.mkdirSync(OUT, { recursive: true });
const ISOLATE = `html,body,#stage,#world,#app{background:transparent!important}
  body *{visibility:hidden!important} .__k,.__k *{visibility:visible!important} .__k1{visibility:visible!important}
  *{animation:none!important;transition:none!important}`;

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const fresh = async () => { const p = await b.newPage({ viewport: { width: 2192, height: 1080 } });
    await p.goto('file://' + path.resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForFunction(() => window.__ready); return p; };
  const isolate = p => p.addStyleTag({ content: ISOLATE });
  const shot = async (p, name, clip) => { const f = path.join(OUT, name + '.png'); await p.screenshot({ path: f, clip, omitBackground: true }); return f; };
  const rectOf = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }, sel);
  const keep = (p, sel, only) => p.evaluate(([s, o]) => document.querySelectorAll(s).forEach(e => e.classList.add(o ? '__k1' : '__k')), [sel, !!only]);
  const log = []; const done = (n, note) => { log.push([n, note]); console.log('ok', n); };

  // ---- 1. window vines (back = behind the window, front = over its frame), one set per window size ----
  for (const id of ['keeper', 'daily', 'hub', 'edit', 'settings', 'admin']) {
    const p = await fresh(); await p.evaluate(i => Panels.open(i), id); await p.waitForTimeout(900); await isolate(p);
    const r = await rectOf(p, '#p-' + id), pad = 110, clip = { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.width + pad * 2, height: r.height + pad * 2 };
    clip.width = Math.min(clip.width, 1920 - clip.x); clip.height = Math.min(clip.height, 1080 - clip.y);
    for (const L of ['vback', 'vfront']) { await p.evaluate(() => document.querySelectorAll('.__k').forEach(e => e.classList.remove('__k')));
      await keep(p, `#p-${id} .${L}`); await shot(p, `Vines_${id}_${L === 'vback' ? 'Back' : 'Front'}`, clip); }
    done('Vines_' + id, `window ${id}: image covers the window rect grown by ${pad}px on every side (clipped to screen)`);
    fs.writeFileSync(path.join(OUT, `Vines_${id}.json`), JSON.stringify({ offsetX: Math.round(clip.x - r.x), offsetY: Math.round(clip.y - r.y), w: Math.round(clip.width), h: Math.round(clip.height) }));
    await p.close();
  }
  // ---- 2. HUD vines (around the HUD buttons), full screen ----
  { const p = await fresh(); await p.waitForTimeout(600); await isolate(p);
    for (const L of ['hv-back', 'hv-front']) { await p.evaluate(() => document.querySelectorAll('.__k').forEach(e => e.classList.remove('__k'))); await keep(p, '#' + L);
      await shot(p, 'HudVines_' + (L === 'hv-back' ? 'Back' : 'Front'), { x: 0, y: 0, width: 1920, height: 1080 }); }
    done('HudVines', 'full 1920x1080 layer, split into tiles'); await p.close(); }
  // ---- 3. hatch / field guide card: the diorama layers per rarity (parallax depth layers) ----
  for (const rar of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']) {
    const p = await fresh();
    await p.evaluate(r => { CardView.show(SPECIES.find(s => s.rar === r)); Loop.del(CardView.loop); }, rar); await p.waitForTimeout(900);
    await p.evaluate(() => { const c = document.querySelector('.cv-host .card3d'); ['--rx', '--ry'].forEach(k => c.style.setProperty(k, '0deg')); ['--px', '--py', '--mx', '--my', '--nx', '--ny'].forEach(k => c.style.setProperty(k, '0')); });
    await isolate(p);
    for (const L of ['w-sky', 'w-land', 'w-far', 'w-mid']) { await p.evaluate(() => document.querySelectorAll('.__k').forEach(e => e.classList.remove('__k')));
      await keep(p, `.cv-host .${L} .wsc`); const r = await rectOf(p, `.cv-host .${L} .wsc`); if (!r) continue;
      await p.evaluate(s => { document.querySelectorAll(s).forEach(e => { let n = e.parentElement; while (n) { n.style.overflow = 'visible'; n = n.parentElement; } }); }, `.cv-host .${L} .wsc`);
      await shot(p, `Card_${rar}_${L.slice(2)}`, r); }
    await p.evaluate(() => document.querySelectorAll('.__k').forEach(e => e.classList.remove('__k'))); await keep(p, '.cv-host .fgwrap');
    const fr = await rectOf(p, '.cv-host .fgwrap'); if (fr) await shot(p, `Card_${rar}_fg`, fr);
    done('Card_' + rar, 'sky/land/far/mid = 566x456 (the 464x374 window + 11% bleed for parallax), fg = foreground grass strip');
    await p.close();
  }
  // ---- 4. Keeper's Shop living backgrounds, one per weather ----
  for (const th of ['day', 'night', 'snow', 'toxic', 'blossom']) {
    const p = await fresh(); await p.evaluate(t => { Theme.set(t); Panels.open('keeper'); }, th); await p.waitForTimeout(1100); await isolate(p);
    await keep(p, '#p-keeper .pbody', true); await keep(p, '#p-keeper .pbody > .tl');
    const r = await rectOf(p, '#p-keeper .pbody'); await shot(p, 'KeeperBg_' + th, r); done('KeeperBg_' + th, 'Keeper window body background (no cards), shown behind the item grid'); await p.close();
  }
  // ---- 5. small art drawn here as SVG/CSS: patterns, overlays, rays, glows, particles, christmas, tutorial ----
  const p = await fresh(); await isolate(p);
  const XLp = await p.evaluate(() => { XL.defs(); return XL.p; });
  const pieces = {
    Pattern_Studs: [96, 96, `<div class="studs" style="width:96px;height:96px"></div>`],
    Pattern_Dots: [64, 64, `<div style="width:64px;height:64px;background:radial-gradient(circle, rgba(255,255,255,1) 2.6px, transparent 3.1px) 0 0 / 16px 16px"></div>`],
    Skin_Facets: [256, 96, `<div style="width:256px;height:96px;position:relative"><div class="skin" style="position:absolute;inset:0;background:none;border:0;box-shadow:none;border-radius:0"></div></div><style>.__x .skin::after{display:none}</style>`],
    Shine_Strip: [64, 256, `<div style="width:64px;height:256px;background:linear-gradient(100deg, transparent, rgba(255,255,255,.85), transparent)"></div>`],
    Glow_Soft: [256, 256, `<div style="width:256px;height:256px;background:radial-gradient(circle, rgba(255,255,255,1), rgba(255,255,255,.45) 35%, transparent 70%)"></div>`],
    Rays_God: [512, 512, `<div style="width:512px;height:512px">${'RAYS'}</div>`],
    Rays_Card: [512, 512, `<div style="width:512px;height:512px;border-radius:50%;background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.9) 0 6deg, transparent 6deg 18deg);-webkit-mask:radial-gradient(circle, #000 30%, transparent 70%)"></div>`],
    Ring_Dashed: [128, 128, `<div style="width:128px;height:128px;border-radius:50%;border:6px dashed #fff;box-sizing:border-box"></div>`],
    Tutorial_Pointer: [64, 74, `TUTPTR`],
    Particle_Dot: [64, 64, `<div style="width:64px;height:64px;border-radius:50%;background:radial-gradient(circle, #fff 55%, rgba(255,255,255,0) 72%)"></div>`],
    Particle_Snowflake: [64, 64, `<svg width="64" height="64" viewBox="-32 -32 64 64"><g stroke="#fff" stroke-width="4" stroke-linecap="round">${[0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M-26 0H26M11 0l7-6M11 0l7 6M-11 0l-7-6M-11 0l-7 6"/></g>`).join('')}</g></svg>`],
    Particle_Sparkle: [64, 64, `<svg width="64" height="64" viewBox="0 0 64 64"><path d="M32 2 L37 27 L62 32 L37 37 L32 62 L27 37 L2 32 L27 27Z" fill="#fff"/></svg>`],
    Particle_Leaf: [64, 40, `<svg width="64" height="40" viewBox="0 0 64 40"><path d="M2 20 L32 3 L62 20 L32 37Z" fill="#fff"/><path d="M2 20 L32 3 L62 20Z" fill="#fff" opacity=".7"/></svg>`],
    Particle_Petal: [48, 48, `<svg width="48" height="48" viewBox="0 0 48 48"><path d="M24 4 C38 14 38 34 24 44 C10 34 10 14 24 4Z" fill="#fff"/></svg>`],
    Particle_Rain: [8, 64, `<div style="width:8px;height:64px;border-radius:4px;background:linear-gradient(transparent, #fff)"></div>`],
    Xmas_BulbGlass: [64, 64, `<svg width="64" height="64" viewBox="-20 -6 40 46"><defs><radialGradient id="bg" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".38" stop-color="#e8e8e8"/><stop offset="1" stop-color="#9a9a9a"/></radialGradient></defs><path d="M-8.5 9 C-11.5 17 -8.5 26.5 0 33.5 C8.5 26.5 11.5 17 8.5 9 Z" fill="url(#bg)"/></svg>`],
    Xmas_BulbDetail: [64, 64, `<svg width="64" height="64" viewBox="-20 -6 40 46"><defs><linearGradient id="ss" x1="0" x2="1"><stop offset="0" stop-color="#1d5a26"/><stop offset=".45" stop-color="#5cb865"/><stop offset="1" stop-color="#1d5a26"/></linearGradient></defs><path d="M-8.5 9 C-11.5 17 -8.5 26.5 0 33.5 C8.5 26.5 11.5 17 8.5 9 Z" fill="none" stroke="#10151f" stroke-width="2.6" stroke-linejoin="round"/><path d="M-4.8 13 C-6.3 18 -4.8 23 -2 27" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><circle cx="3.8" cy="14.2" r="1.4" fill="#fff" opacity=".75"/><rect x="-6.5" y="-1" width="13" height="11" rx="2.5" fill="url(#ss)" stroke="#10151f" stroke-width="2.4"/><path d="M-5 3 H5 M-5 6.5 H5" stroke="#163f1c" stroke-width="1.3" opacity=".8"/></svg>`],
    Xmas_Holly: [128, 84, `HOLLY`],
    Foil_Star: [34, 34, `<svg width="34" height="34"><path d="M17 6 L18.4 15.6 L28 17 L18.4 18.4 L17 28 L15.6 18.4 L6 17 L15.6 15.6Z" fill="#fff"/></svg>`],
    Xmas_WireSegment: [66, 16, `<svg width="66" height="16" viewBox="0 0 66 16"><path d="M0 4 Q33 15 66 4" fill="none" stroke="#10151f" stroke-width="6.5" stroke-linecap="round"/><path d="M0 4 Q33 15 66 4" fill="none" stroke="#2f7d3a" stroke-width="3.6" stroke-linecap="round"/><path d="M0 3 Q33 14 66 3" fill="none" stroke="#86d88e" stroke-width="1.1" opacity=".8"/></svg>`],
  };
  for (const [name, [w, h, inner]] of Object.entries(pieces)) {
    let htmlS = inner;
    if (inner.includes('RAYS')) htmlS = inner.replace('RAYS', await p.evaluate(() => raysSVG(16, '#ffffff', .9, 6)));
    if (inner === 'TUTPTR') htmlS = await p.evaluate(() => Tutorial.POINTER);
    if (inner === 'HOLLY') htmlS = await p.evaluate(() => `<svg width="128" height="84" viewBox="-60 -44 120 80" style="overflow:visible">${XL.defs()}${XL.holly(0, 0, 1.1, 0)}</svg>`);
    await p.evaluate(([n, h2, w2, hh]) => { const d = document.createElement('div'); d.id = 'rx_' + n; d.className = '__k __x'; d.style.cssText = `position:fixed;left:0;top:0;width:${w2}px;height:${hh}px;z-index:99999`; d.innerHTML = h2; document.body.appendChild(d); }, [name, htmlS, w, h]);
    await shot(p, name, { x: 0, y: 0, width: w, height: h });
    await p.evaluate(n => document.getElementById('rx_' + n).remove(), name); done(name, `${w}x${h}`);
  }
  // backdrops (Edit Tank / Keeper's Shop thumbnails), 400x280
  const bds = await p.evaluate(() => BACKDROPS.map(b => b.id));
  for (const id of bds) {
    const svg = await p.evaluate(i => sceneSVG(bdById(i).pal, { fit: 'xMidYMid slice' }), id);
    await p.evaluate(([n, h2]) => { const d = document.createElement('div'); d.id = 'rx_' + n; d.className = '__k'; d.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:280px;z-index:99999'; d.innerHTML = h2; document.body.appendChild(d); }, [id, svg]);
    await shot(p, 'Backdrop_' + id, { x: 0, y: 0, width: 400, height: 280 }); await p.evaluate(n => document.getElementById('rx_' + n).remove(), id); done('Backdrop_' + id, '400x280 backdrop scene');
  }
  await p.close(); await b.close();
  fs.writeFileSync(path.join(OUT, 'RENDERED.md'), '| Image | Note |\n|---|---|\n' + log.map(([n, t]) => `| ${n} | ${t} |`).join('\n') + '\n');
})();
