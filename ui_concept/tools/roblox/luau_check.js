// A small structural checker for the Luau sources (no Luau toolchain is available here).
// Checks: balanced blocks (function/if/for/while/do/repeat ... end/until), balanced () {} [], unterminated strings,
// JavaScript-isms (!=, &&, ||, ===, //, let/const), requires that point at modules that do not exist, and
// Assets keys used in code that are missing from the asset manifest.
// Usage: node tools/roblox/luau_check.js <Roblox/src> [assetKeys.json]
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2]); const keysFile = process.argv[3];
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.luau') && files.push(p); } })(root);
let problems = 0; const report = (f, line, msg) => { problems++; console.log(`${path.relative(root, f)}:${line}: ${msg}`); };

function tokenize(src, f) {
  const toks = []; let i = 0, line = 1;
  const push = (t, v) => toks.push({ t, v, line });
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('--', i)) {
      const m = /^--\[(=*)\[/.exec(src.slice(i));
      if (m) { const close = ']' + m[1] + ']'; const e = src.indexOf(close, i); if (e < 0) { report(f, line, 'unterminated block comment'); return toks; } line += (src.slice(i, e).match(/\n/g) || []).length; i = e + close.length; continue; }
      while (i < src.length && src[i] !== '\n') i++; continue;
    }
    const lb = /^\[(=*)\[/.exec(src.slice(i, i + 20));
    if (lb) { const close = ']' + lb[1] + ']'; const e = src.indexOf(close, i); if (e < 0) { report(f, line, 'unterminated long string'); return toks; } line += (src.slice(i, e).match(/\n/g) || []).length; push('str', ''); i = e + close.length; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; if (src[j] === '\n' && c !== '`') { report(f, line, 'newline inside string'); break; } j++; }
      if (j >= src.length) { report(f, line, 'unterminated string'); return toks; }
      push('str', src.slice(i + 1, j)); i = j + 1; continue;
    }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i, i + 64));
    if (id) { push('id', id[0]); i += id[0].length; continue; }
    const num = /^(0x[0-9a-fA-F_]+|[0-9][0-9_]*(\.[0-9_]*)?([eE][-+]?[0-9]+)?)/.exec(src.slice(i, i + 40));
    if (num) { push('num', num[0]); i += num[0].length; continue; }
    const op = /^(\.\.\.|\.\.=|\.\.|==|~=|<=|>=|\+=|-=|\*=|\/=|%=|\^=|::|->|!=|&&|\|\||===|\/\/)/.exec(src.slice(i, i + 3));
    if (op) { push('op', op[0]); i += op[0].length; continue; }
    push('op', c); i++;
  }
  return toks;
}

const modules = new Set(files.map(f => path.basename(f).replace(/(\.client|\.server)?\.luau$/, '')));
const usedKeys = new Map();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'); const toks = tokenize(src, f);
  const stack = []; const br = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k], prev = toks[k - 1];
    if (t.t === 'op') {
      if (['!=', '&&', '||', '===', '//'].includes(t.v)) report(f, t.line, `JavaScript operator "${t.v}"`);
      if ('({['.includes(t.v)) br.push(t);
      if (')}]'.includes(t.v)) { const o = br.pop(); if (!o || '({['.indexOf(o.v) !== ')}]'.indexOf(t.v)) report(f, t.line, `unbalanced "${t.v}"` + (o ? ` (opened "${o.v}" on line ${o.line})` : '')); }
      continue;
    }
    if (t.t !== 'id') continue;
    if (prev && prev.t === 'op' && (prev.v === '.' || prev.v === ':')) continue; // field names like x.end / obj:repeat are not keywords
    switch (t.v) {
      case 'function': case 'if': case 'repeat': stack.push(t); break;
      case 'for': case 'while': stack.push(t); t.wantDo = true; break;
      case 'do': { const top = stack[stack.length - 1]; if (top && top.wantDo) top.wantDo = false; else stack.push(t); break; }
      case 'end': { const o = stack.pop(); if (!o) report(f, t.line, 'extra "end"'); else if (o.v === 'repeat') report(f, t.line, `"end" closes a repeat (line ${o.line})`); break; }
      case 'until': { const o = stack.pop(); if (!o || o.v !== 'repeat') report(f, t.line, '"until" without repeat'); break; }
      case 'let': case 'const': case 'var': case 'null': case 'undefined': report(f, t.line, `JavaScript keyword "${t.v}"`); break;
      case 'require': { // require(Root.X.Y) / script.Parent.Y : check the final module name exists
        let j = k + 2, last = null, dyn = false; while (j < toks.length && !(toks[j].t === 'op' && toks[j].v === ')')) { if (toks[j].t === 'id') { last = toks[j].v; if (last === 'WaitForChild') dyn = true; } if (toks[j].t === 'str') last = toks[j].v; if (toks[j].t === 'op' && toks[j].v === '[') dyn = true; j++; }
        if (dyn) break;
        if (last && !modules.has(last) && !['Parent', 'script'].includes(last)) report(f, t.line, `require of unknown module "${last}"`);
        break; }
    }
  }
  for (const o of stack) report(f, o.line, `"${o.v}" never closed`);
  for (const o of br) report(f, o.line, `"${o.v}" never closed`);
  // asset keys: Assets.image("Key" / Assets.set(x, "Key" / icon = "Key" / image = "Key"
  const re = /(?:Assets\.image\(\s*|Assets\.set\([^,]+,\s*|\bicon\s*=\s*|\bimage\s*=\s*|Assets\.id\(\s*)"([A-Za-z0-9_\/]+)"/g; let m;
  while ((m = re.exec(src))) { if (/_$/.test(m[1]) || src.slice(src.lastIndexOf('\n', m.index) + 1, m.index).trimStart().startsWith('--')) continue; const line = src.slice(0, m.index).split('\n').length; if (!usedKeys.has(m[1])) usedKeys.set(m[1], []); usedKeys.get(m[1]).push(path.relative(root, f) + ':' + line); }
}
if (keysFile) {
  const keys = new Set(JSON.parse(fs.readFileSync(keysFile, 'utf8')));
  for (const [k, where] of usedKeys) { const n = k.replace(/^[a-z]+\//, ''); if (!keys.has(k) && !keys.has(n)) report(path.join(root, where[0].split(':')[0]), +where[0].split(':')[1], `asset key "${k}" is not in the manifest`); }
}
console.log(`${files.length} files, ${problems} problem(s), ${usedKeys.size} asset keys referenced`);
process.exit(problems ? 1 : 0);
