// STATIC extraction from the raw CSS/JS sources (authored values, not browser-normalised):
//   css_rules.json, keyframes.css, states.json, tokens.json, effects.json, animations_css.json, js_sites.json
// Usage: node tools/spec/static.js <outdir>
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), OUT = path.resolve(process.argv[2] || 'spec_out');
fs.mkdirSync(OUT, { recursive: true });
const cssDir = path.join(root, 'src/css'), jsDir = path.join(root, 'src/js');
const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css')).sort(), jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();

// ---------- tiny CSS parser: keeps authored text + line numbers ----------
function stripComments(s) { return s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')); }
function parseCSS(text, file) {
  const src = stripComments(text), rules = []; let i = 0;
  const lineAt = pos => src.slice(0, pos).split('\n').length;
  function block(start) { let d = 0, j = start; for (; j < src.length; j++) { const c = src[j]; if (c === '"' || c === "'") { const q = c; j++; while (j < src.length && src[j] !== q) { if (src[j] === '\\') j++; j++; } } else if (c === '(') { let p = 1; j++; while (j < src.length && p) { if (src[j] === '(') p++; else if (src[j] === ')') p--; j++; } j--; } else if (c === '{') d++; else if (c === '}') { d--; if (!d) return j; } } return src.length - 1; }
  function walk(from, to, media) {
    let k = from;
    while (k < to) {
      while (k < to && /\s/.test(src[k])) k++;
      if (k >= to) break;
      const br = src.indexOf('{', k); if (br < 0 || br >= to) break;
      const head = src.slice(k, br).trim(), end = block(br), body = src.slice(br + 1, end);
      if (head.startsWith('@media') || head.startsWith('@supports')) walk(br + 1, end, (media ? media + ' and ' : '') + head);
      else if (head.startsWith('@keyframes') || head.startsWith('@-webkit-keyframes')) rules.push({ file, line: lineAt(k), kind: 'keyframes', name: head.replace(/@(-webkit-)?keyframes\s+/, ''), text: text.slice(k, end + 1) });
      else if (head.startsWith('@font-face')) rules.push({ file, line: lineAt(k), kind: 'font-face', text: text.slice(k, end + 1) });
      else if (head.startsWith('@')) rules.push({ file, line: lineAt(k), kind: 'at', head, text: text.slice(k, end + 1) });
      else rules.push({ file, line: lineAt(k), kind: 'style', selector: head.replace(/\s+/g, ' '), media: media || null, decls: parseDecls(body) });
      k = end + 1;
    }
  }
  walk(0, src.length, null); return rules;
}
function parseDecls(body) {
  const out = []; let cur = '', d = 0, q = null;
  for (const c of body) { if (q) { cur += c; if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; cur += c; continue; } if (c === '(') d++; if (c === ')') d--; if (c === ';' && !d) { push(cur); cur = ''; continue; } cur += c; }
  push(cur);
  function push(s) { s = s.trim(); if (!s) return; const k = s.indexOf(':'); if (k < 0) return; out.push([s.slice(0, k).trim(), s.slice(k + 1).trim().replace(/\s+/g, ' ')]); }
  return out;
}
const all = []; for (const f of cssFiles) all.push(...parseCSS(fs.readFileSync(path.join(cssDir, f), 'utf8'), f));
const styles = all.filter(r => r.kind === 'style');
fs.writeFileSync(path.join(OUT, 'css_rules.json'), JSON.stringify(styles.map(r => ({ file: r.file, line: r.line, selector: r.selector, media: r.media, decls: Object.fromEntries(r.decls.map(d => [d[0], d[1]])) })), null, 0));
fs.writeFileSync(path.join(OUT, 'keyframes.css'), all.filter(r => r.kind === 'keyframes').map(r => `/* ${r.file}:${r.line} */\n${r.text}`).join('\n\n') + '\n');
fs.writeFileSync(path.join(OUT, 'font_faces.css'), all.filter(r => r.kind === 'font-face').map(r => `/* ${r.file}:${r.line} */\n${r.text.replace(/url\(@asset\(([^)]+)\)\)/g, 'url(assets/$1)')}`).join('\n\n') + '\n');

// ---------- color + gradient parsing ----------
const NAMED = { white: '#ffffff', black: '#000000', transparent: '#00000000', red: '#ff0000' };
function toHexA(c) {
  c = c.trim(); if (NAMED[c]) return NAMED[c];
  let m = /^#([0-9a-f]{3,8})$/i.exec(c); if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(x => x + x).join(''); return '#' + h.toLowerCase(); }
  m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\s*\)$/.exec(c);
  if (m) { const a = m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])); const h = n => Math.round(+n).toString(16).padStart(2, '0'); return '#' + h(m[1]) + h(m[2]) + h(m[3]) + (a < 1 ? h(a * 255) : ''); }
  return null;
}
function splitTop(s) { const out = []; let d = 0, cur = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
function findFuncs(v, re) { const out = []; let m; const rx = new RegExp(re.source, 'g'); while ((m = rx.exec(v))) { let d = 0, j = m.index + m[0].length - 1; const s = m.index; for (; j < v.length; j++) { if (v[j] === '(') d++; else if (v[j] === ')') { d--; if (!d) break; } } out.push(v.slice(s, j + 1)); rx.lastIndex = j; } return out; }
function parseGradient(g) {
  const m = /^((?:repeating-)?(?:linear|radial|conic)-gradient)\((.*)\)$/s.exec(g); if (!m) return null;
  const parts = splitTop(m[2]); let head = null;
  const first = parts[0];
  if (!/^(#|rgb|hsl|var\(|[a-z]+\s+[\d.]|white|black|transparent)/i.test(first) || /^(to |\d+(\.\d+)?deg|from |circle|ellipse|closest|farthest|at )/.test(first)) head = parts.shift();
  const stops = parts.map(p => { const mm = /^(.*?)(?:\s+(-?[\d.]+(?:%|px|deg)?)(?:\s+(-?[\d.]+(?:%|px|deg)?))?)?$/.exec(p); const col = mm[1].trim(); const hex = toHexA(col); const o = { color: col, hex: hex || null }; if (mm[2]) o.pos = mm[2]; if (mm[3]) o.pos2 = mm[3]; return o; });
  // fill missing positions (percent gradients) the way CSS does
  const pct = stops.every(s => !s.pos || s.pos.endsWith('%'));
  if (pct && stops.length > 1) { if (!stops[0].pos) stops[0].pos = '0%'; if (!stops[stops.length - 1].pos) stops[stops.length - 1].pos = '100%'; let a = 0; while (a < stops.length - 1) { let b = a + 1; while (!stops[b].pos) b++; for (let k = a + 1; k < b; k++) stops[k].pos = (parseFloat(stops[a].pos) + (parseFloat(stops[b].pos) - parseFloat(stops[a].pos)) * (k - a) / (b - a)).toFixed(2).replace(/\.?0+$/, '') + '%'; a = b; } }
  return { type: m[1], head, stops };
}

// ---------- tokens ----------
const tokens = { rootVars: {}, skins: {}, gradients: {}, shadows: {}, radii: {}, borders: {}, fonts: {}, zIndex: [], letterSpacing: {}, colors: {}, gaps: {}, paddings: {}, textOutline: [], easings: {}, durations: {} };
const bump = (map, key, sel, file) => { (map[key] = map[key] || { count: 0, examples: [] }).count++; if (map[key].examples.length < 4) map[key].examples.push(`${file}: ${sel}`); };
for (const r of styles) {
  const sel = r.selector;
  if (sel === ':root') for (const [k, v] of r.decls) if (k.startsWith('--')) tokens.rootVars[k] = v;
  if (r.decls.some(d => d[0] === '--c1')) tokens.skins[sel] = Object.fromEntries(r.decls.filter(d => d[0].startsWith('--') || d[0] === 'background'));
  for (const [k, v] of r.decls) {
    if (/gradient\(/.test(v)) for (const g of findFuncs(v, /(?:repeating-)?(?:linear|radial|conic)-gradient\(/)) { const pg = parseGradient(g); const key = g.replace(/\s+/g, ' '); if (!tokens.gradients[key]) tokens.gradients[key] = { parsed: pg, count: 0, examples: [] }; tokens.gradients[key].count++; if (tokens.gradients[key].examples.length < 3) tokens.gradients[key].examples.push(`${r.file}: ${sel} { ${k} }`); }
    if (k === 'box-shadow' || k === 'text-shadow' || k === 'filter') bump(tokens.shadows, `${k}: ${v}`, sel, r.file);
    if (k === 'border-radius') bump(tokens.radii, v, sel, r.file);
    if (/^border(-top|-bottom|-left|-right)?$/.test(k) || k === 'outline') bump(tokens.borders, `${k}: ${v}`, sel, r.file);
    if (k === 'font' || k === 'font-family' || k === 'font-weight' || k === 'font-size' || k === 'line-height' || k === 'text-transform') bump(tokens.fonts, `${k}: ${v}`, sel, r.file);
    if (k === 'letter-spacing') bump(tokens.letterSpacing, v, sel, r.file);
    if (k === 'z-index') tokens.zIndex.push({ selector: sel, z: v, file: r.file, line: r.line });
    if (k === 'gap') bump(tokens.gaps, v, sel, r.file);
    if (k === 'padding') bump(tokens.paddings, v, sel, r.file);
    if (/text-stroke|paint-order/.test(k) && !tokens.textOutline.some(t => t.selector === sel)) tokens.textOutline.push({ selector: sel, decls: r.decls.filter(d => /stroke|shadow|paint-order|font|color|background/.test(d[0])), file: r.file, line: r.line });
    for (const m of v.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)) { const hx = toHexA(m[0]); const key = hx || m[0]; (tokens.colors[key] = tokens.colors[key] || { count: 0, authored: new Set() }).count++; tokens.colors[key].authored.add(m[0]); }
    if (/^(transition|animation)/.test(k)) for (const m of v.matchAll(/cubic-bezier\([^)]*\)|steps\([^)]*\)|\b(ease-in-out|ease-in|ease-out|ease|linear)\b/g)) bump(tokens.easings, m[0], sel, r.file);
  }
}
for (const k in tokens.colors) tokens.colors[k].authored = [...tokens.colors[k].authored].slice(0, 4);
tokens.zIndex.sort((a, b) => (parseInt(a.z) || 0) - (parseInt(b.z) || 0));
fs.writeFileSync(path.join(OUT, 'tokens.json'), JSON.stringify(tokens, null, 1));

// ---------- states (hover / active / disabled / selected / open ...) ----------
const STATE_RE = /:hover|:active|:focus(?:-visible)?|:disabled|\.disabled|\.off-state|\.sel\b|\.on\b|\.open\b|\.in\b|\.out\b|\.show\b|\.ready\b|\.locked\b|\.claimed\b|\.shut\b|\.opening\b|\.gone\b|\.bought\b|\.sent\b|\.down\b|\.live\b|\.rv-in\b|\.rv-up\b|\.dim\b|\.bn\b|\.none\b|\.maxed\b|\.pop\b|\.shake\b|\.slap\b|\.hid\b|\.found\b|\.has-ready\b|\.hold\b|\.sold\b|\.empty\b|\.xmas\b|\.no-starter\b/;
const baseOf = sel => sel.replace(new RegExp(STATE_RE.source, 'g'), '').replace(/\s+/g, ' ').trim();
const states = {};
for (const r of styles) {
  const m = r.selector.split(',').map(s => s.trim()); for (const s of m) {
    const st = s.match(new RegExp(STATE_RE.source, 'g')); const base = baseOf(s);
    const key = base; const e = states[key] = states[key] || { default: [], states: [] };
    if (!st) e.default.push({ file: r.file, line: r.line, selector: s, media: r.media, decls: Object.fromEntries(r.decls) });
    else e.states.push({ file: r.file, line: r.line, selector: s, states: [...new Set(st)], media: r.media, decls: Object.fromEntries(r.decls) });
  }
}
const withStates = Object.fromEntries(Object.entries(states).filter(([k, v]) => v.states.length && k));
fs.writeFileSync(path.join(OUT, 'states.json'), JSON.stringify(withStates, null, 1));

// ---------- effects that do not map 1:1 ----------
const FX = { filter: /^(-webkit-)?filter$/, 'backdrop-filter': /^(-webkit-)?backdrop-filter$/, 'mix-blend-mode': /^mix-blend-mode$/, mask: /^(-webkit-)?mask(-image|-size|-position|-repeat|-composite)?$/, 'clip-path': /^clip-path$/, 'conic/repeating gradient': null, 'text clip': null, '3d': /^(transform-style|perspective|perspective-origin|backface-visibility)$/, 'border-image': /^border-image(-slice|-width)?$/, 'text-stroke': /^(-webkit-)?text-stroke|paint-order$/, 'text-shadow': /^text-shadow$/, 'box-shadow inset': null, 'blur': null, svg: null, canvas: null };
const effects = {}; const add = (k, o) => (effects[k] = effects[k] || []).push(o);
for (const r of styles) for (const [k, v] of r.decls) {
  const o = { file: r.file, line: r.line, selector: r.selector, prop: k, value: v };
  for (const [name, re] of Object.entries(FX)) if (re && re.test(k)) add(name, o);
  if (/conic-gradient|repeating-(linear|radial)-gradient/.test(v)) add('conic/repeating gradient', o);
  if (/background-clip\s*:\s*text/.test(`${k}: ${v}`) || (k.endsWith('background-clip') && v === 'text')) add('text clip', o);
  if (k === 'box-shadow' && /inset/.test(v)) add('box-shadow inset', o);
  if (/blur\(/.test(v)) add('blur', o);
  if (/url\("?data:image\/svg/.test(v)) add('svg', o);
}
fs.writeFileSync(path.join(OUT, 'effects.json'), JSON.stringify(effects, null, 1));

// ---------- css animation + transition usage ----------
const usage = []; for (const r of styles) { const d = Object.fromEntries(r.decls); const a = {}; for (const k of Object.keys(d)) if (/^(animation|transition|will-change)/.test(k)) a[k] = d[k]; if (Object.keys(a).length) usage.push({ file: r.file, line: r.line, selector: r.selector, media: r.media, ...a }); }
fs.writeFileSync(path.join(OUT, 'animations_css.json'), JSON.stringify(usage, null, 1));

// ---------- JS call sites ----------
function balanced(src, openIdx) { let d = 0, q = null; for (let j = openIdx; j < src.length; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; continue; } if (c === '(' || c === '[' || c === '{') d++; else if (c === ')' || c === ']' || c === '}') { d--; if (!d) return j; } } return Math.min(src.length - 1, openIdx + 800); }
const sites = { anim: [], snd: [], toast: [], loop: [], raf: [], timers: [], countTo: [], particles: [] };
for (const f of jsFiles) {
  const src = fs.readFileSync(path.join(jsDir, f), 'utf8'); const lineAt = p => src.slice(0, p).split('\n').length;
  const grab = (re, bucket, cap) => { let m; const rx = new RegExp(re.source, 'g'); while ((m = rx.exec(src))) { const open = m.index + m[0].length - 1; const end = balanced(src, open); sites[bucket].push({ file: f, line: lineAt(m.index), text: src.slice(m.index, Math.min(end + 1, m.index + (cap || 900))).replace(/\s+/g, ' ') }); } };
  grab(/\banim\(/, 'anim'); grab(/\bcountTo\(/, 'countTo'); grab(/\bLoop\.add\(/, 'loop', 300); grab(/requestAnimationFrame\(/, 'raf', 200);
  grab(/Notify\.(toast|banner|event|eggFlight)\(/, 'toast', 400); grab(/\.burst\(|setAmbient\(|FX\.(sparkle|confetti|ring|leaves|stars|coins)\(/, 'particles', 500);
  let m; const rs = /\bSnd\.(\w+)\(/g; while ((m = rs.exec(src))) { const ls = src.lastIndexOf('\n', m.index) + 1, le = src.indexOf('\n', m.index); sites.snd.push({ cue: m[1], file: f, line: lineAt(m.index), context: src.slice(ls, le < 0 ? undefined : le).trim().slice(0, 220) }); }
}
fs.writeFileSync(path.join(OUT, 'js_sites.json'), JSON.stringify(sites, null, 1));

// ---------- strings written in JS (T('...') / titles / toasts) ----------
const strings = {}; for (const f of jsFiles) { const src = fs.readFileSync(path.join(jsDir, f), 'utf8'); const set = new Set(); for (const m of src.matchAll(/\bT\(\s*(['"`])((?:\\.|(?!\1).)*?)\1/g)) set.add(m[2].replace(/\\n/g, '\n').replace(/\\'/g, "'")); for (const m of src.matchAll(/\b(?:title|sub|desc|name|label|text|tag|hint|prompt|note)\s*:\s*(['"])((?:\\.|(?!\1).)*?)\1/g)) set.add(m[2].replace(/\\'/g, "'")); strings[f] = [...set]; }
fs.writeFileSync(path.join(OUT, 'js_strings.json'), JSON.stringify(strings, null, 1));
console.log('css rules', styles.length, '| keyframes', all.filter(r => r.kind === 'keyframes').length, '| state groups', Object.keys(withStates).length, '| gradients', Object.keys(tokens.gradients).length, '| anim sites', sites.anim.length, '| snd sites', sites.snd.length);
