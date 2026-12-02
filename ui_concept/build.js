// Bundles ui_concept/src + assets into ONE self-contained HTML file (dist/Build_a_Terrarium_UI_Concept.html).
// Usage: node ui_concept/build.js
const fs = require('fs');
const path = require('path');

const root = __dirname;
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const MIME = { otf: 'font/otf', png: 'image/png', svg: 'image/svg+xml', ttf: 'font/ttf', webp: 'image/webp' };
const uri = file => `data:${MIME[path.extname(file).slice(1)]};base64,${fs.readFileSync(file).toString('base64')}`;

// every file under assets/ becomes ASSETS["folder/name"] = data URI
const assets = {};
for (const dir of fs.readdirSync(path.join(root, 'assets'))) {
  const d = path.join(root, 'assets', dir);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) assets[`${dir}/${path.basename(f, path.extname(f))}`] = uri(path.join(d, f));
}

const order = (dir, ext) => {
  const list = fs.readdirSync(path.join(root, 'src', dir)).filter(f => f.endsWith(ext)).sort();
  return list.map(f => `/* ---- ${dir}/${f} ---- */\n` + read('src', dir, f)).join('\n');
};

let css = order('css', '.css').replace(/@asset\(([^)]+)\)/g, (_, k) => {
  const key = k.replace(/\.[a-z]+$/, '');
  if (k.endsWith('.ttf')) return assets[key];
  if (!assets[key]) throw new Error('missing asset in css: ' + k);
  return assets[key];
});
const js = `const ASSETS = ${JSON.stringify(assets)};\n` + order('js', '.js');
const html = read('src', 'index.html').replace('/*{{CSS}}*/', () => css).replace('/*{{JS}}*/', () => js);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'Build_a_Terrarium_UI_Concept.html');
fs.writeFileSync(out, html);
console.log('wrote', path.relative(process.cwd(), out), (html.length / 1048576).toFixed(2) + ' MB');
