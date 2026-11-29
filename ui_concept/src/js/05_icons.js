'use strict';
// ====================================================================================================
// UI ICONS: ONE style template for every icon (no imported packs, no generating each icon from scratch).
//   * front-facing and flat: no tilt, no perspective
//   * fill = a 3-stop vertical gradient like the gold Robux reference (light top -> deep at 62% -> light bottom)
//   * a thin ink outline (3.5 of 100 units: about 1.7px at 48px) and a short straight-down "depth" in the palette's
//     dark colour, plus a soft highlight along the top edges
// Each icon is just a few shapes + a palette name, so every new icon matches automatically.
// Roblox: run `node tools/icons/export.js` to get 256px PNGs of every icon, upload once, reference from one Icons module.
// ====================================================================================================
const ICON_PAL = {
  //        top        mid        bottom     depth
  gold:   ['#fff4bf', '#e3b04a', '#f6d589', '#8f6418'],
  grey:   ['#f4f6f8', '#a5afba', '#d6dce2', '#5b6672'],
  red:    ['#ffb7aa', '#e2443a', '#ff8d78', '#8a1d19'],
  green:  ['#e0ff8c', '#5bbf1f', '#a8ec5c', '#2d6c10'],
  leaf:   ['#a8ea7c', '#2f8f2c', '#62bf4c', '#164c16'],
  blue:   ['#d0efff', '#3a98e6', '#88cefa', '#1c4d8a'],
  purple: ['#f1d2ff', '#9849de', '#c992f8', '#4c1f7e'],
  yellow: ['#fff8b4', '#ffbf17', '#ffe072', '#a06600'],
  white:  ['#ffffff', '#dfe5ec', '#f6f8fa', '#86929f'],
  brown:  ['#e8b880', '#9a6232', '#c58c52', '#56320f'],
  cream:  ['#fffaea', '#ecd6a4', '#fbecc8', '#9c8048'],
  glass:  ['#f4fcff', '#bde2f1', '#e4f6fc', '#6890a4'],
  ink:    ['#4a5370', '#1a2036', '#2c3450', '#05070d'],
};
const IP = {   // tiny path helpers (100 x 100 box)
  rr: (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${w - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${h - 2 * r}a${r},${r} 0 0 1 ${r},-${r}Z`,
  c: (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 -${2 * r},0Z`,
  poly: pts => 'M' + pts.map(p => p.map(v => +v.toFixed(2)).join(',')).join('L') + 'Z',
  star(cx, cy, ro, ri, n = 5) { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? ri : ro; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return this.poly(p); },
  hex(cx, cy, R) { const p = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return this.poly(p); },
  gear(cx, cy, n, ro, ri) { const p = [], s = Math.PI / n; for (let i = 0; i < n; i++) { const a = i * 2 * s - Math.PI / 2; [[ri, -s * .62], [ro, -s * .4], [ro, s * .4], [ri, s * .62]].forEach(([r, o]) => p.push([cx + r * Math.cos(a + o), cy + r * Math.sin(a + o)])); } return this.poly(p); },
  band(cx, cy, r1, r2, a0, a1) { const R = d => d * Math.PI / 180, P = (r, a) => `${(cx + r * Math.cos(R(a))).toFixed(2)},${(cy + r * Math.sin(R(a))).toFixed(2)}`, lg = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return `M${P(r2, a0)}A${r2},${r2} 0 ${lg} 1 ${P(r2, a1)}L${P(r1, a1)}A${r1},${r1} 0 ${lg} 0 ${P(r1, a0)}Z`; },
};
// icon = list of [path, palette, {flat}] parts (drawn back to front) + optional detail SVG on top
const ICON_DEFS = {
  settings: { p: [[IP.gear(50, 48, 8, 45, 35) + IP.c(50, 48, 14), 'grey']] },
  calendar: { p: [[IP.rr(10, 16, 80, 76, 5), 'white'], ['M10,21a5,5 0 0 1 5,-5h70a5,5 0 0 1 5,5v17h-80Z', 'red'], [IP.rr(27, 6, 9, 18, 2.5), 'grey'], [IP.rr(64, 6, 9, 18, 2.5), 'grey']],
    // "31" drawn as square blocks: no rounded font
    d: `<path fill="#1a2036" d="M27,46h21v40h-21v-7h13v-9h-11v-7h11v-10h-13Z M55,46h9v33h7v7h-20v-7h6v-23h-4v-6l2,-4Z"/>` },
  book: { p: [[IP.rr(22, 72, 62, 18, 3), 'cream'], [IP.rr(16, 8, 70, 72, 5), 'leaf'], ['M16,13a5,5 0 0 1 5,-5h9v72h-9a5,5 0 0 1 -5,-5Z', 'green']],
    d: `<path d="M58,20C76,26 78,50 58,64C42,54 42,30 58,20Z" fill="#c9f78a" stroke="#0b0f1d" stroke-width="3" stroke-linejoin="round"/><path d="M58,28V60" stroke="#2f8f2c" stroke-width="3" stroke-linecap="round"/><path fill="#e2443a" stroke="#0b0f1d" stroke-width="2.5" stroke-linejoin="round" d="M70,78v18l5,-5l5,5v-18Z"/>` },
  robux: { p: [[IP.hex(50, 50, 46) + IP.hex(50, 50, 36), 'gold'], [IP.hex(50, 50, 28) + 'M40,40h20v20h-20Z', 'gold']] },
  gift: { p: [['M50,30C38,6 16,10 24,30Z', 'yellow'], ['M50,30C62,6 84,10 76,30Z', 'yellow'], [IP.rr(15, 44, 70, 46, 4), 'purple'], [IP.rr(9, 28, 82, 20, 4), 'purple'], ['M42,28h16v62h-16Z', 'yellow', { flat: 1 }]] },
  cart: { p: [['M32,40V26a18,18 0 0 1 36,0V40h-8V26a10,10 0 0 0 -20,0V40Z', 'grey'], ['M16,36h68l-5,54h-58Z', 'red']], d: `<path d="M30,52h40" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>` },
  lock: { p: [['M28,46V30a22,22 0 0 1 44,0V46h-10V30a12,12 0 0 0 -24,0V46Z', 'grey'], [IP.rr(16, 42, 68, 48, 7), 'gold']], d: `<path fill="#3a2a10" d="${IP.c(50, 61, 7)}M46,63h8v16h-8Z"/>` },
  unlock: { p: [['M28,46V24a22,22 0 0 1 44,0v4h-10v-4a12,12 0 0 0 -24,0V46Z', 'grey'], [IP.rr(16, 42, 68, 48, 7), 'green']] },
  trash: { p: [[IP.rr(38, 6, 24, 12, 3), 'grey'], ['M20,30h60l-6,60h-48Z', 'grey'], [IP.rr(12, 18, 76, 13, 4), 'grey']], d: `<path d="M38,42v38M50,42v38M62,42v38" stroke="#5b6672" stroke-width="5" stroke-linecap="round"/>` },
  rotate: { p: [[IP.band(50, 50, 25, 39, -60, 210) , 'green'], [IP.poly([[64, 4], [90, 30], [58, 38]]), 'green']] },
  check: { p: [[IP.poly([[10, 52], [26, 36], [42, 52], [74, 18], [90, 34], [42, 84]]), 'green']] },
  close: { p: [[IP.poly([[20, 30], [32, 18], [50, 36], [68, 18], [80, 30], [62, 48], [80, 66], [68, 78], [50, 60], [32, 78], [20, 66], [38, 48]]), 'red']] },
  plus: { p: [[IP.poly([[40, 10], [60, 10], [60, 38], [88, 38], [88, 58], [60, 58], [60, 86], [40, 86], [40, 58], [12, 58], [12, 38], [40, 38]]), 'green']] },
  info: { p: [[IP.c(50, 48, 42), 'blue']], d: `<path fill="#fff" stroke="#0b0f1d" stroke-width="3" d="${IP.c(50, 27, 7)}${IP.rr(43, 40, 14, 34, 3)}"/>` },
  warn: { p: [['M50,8L93,86H7Z', 'yellow']], d: `<path fill="#1a2036" d="${IP.rr(45, 34, 10, 30, 3)}${IP.c(50, 74, 6)}"/>` },
  excl: { p: [[IP.c(50, 48, 42), 'red']], d: `<path fill="#fff" stroke="#0b0f1d" stroke-width="3" d="${IP.rr(43, 18, 14, 38, 4)}${IP.c(50, 70, 8)}"/>` },
  music: { p: [[IP.c(28, 76, 13) + IP.c(70, 68, 13) + 'M33,74V22l49,-12V66h-8V26l-33,8V74Z', 'purple']] },
  sound: { p: [['M10,34h18l26,-22v76l-26,-22h-18Z', 'grey'], [IP.band(56, 50, 14, 22, -50, 50), 'blue'], [IP.band(56, 50, 28, 36, -55, 55), 'blue']] },
  leaf: { p: [['M50,6C84,22 88,62 52,92C16,64 16,24 50,6Z', 'green']], d: `<path d="M50,16C52,40 52,64 51,86M51,40l14,-10M51,58l16,-10M50,48l-14,-10M50,66l-14,-10" fill="none" stroke="#2d6c10" stroke-width="3.5" stroke-linecap="round"/>` },
  clover: { p: [['M46,58h8v34h-8Z', 'leaf'], [IP.c(36, 33, 17) + IP.c(64, 33, 17) + IP.c(36, 61, 17) + IP.c(64, 61, 17), 'green']] },
  star: { p: [[IP.star(50, 53, 47, 21), 'gold']] },
  sword: { p: [['M43,62V12l7,-8l7,8V62Z', 'glass'], [IP.rr(45, 68, 10, 18, 2), 'brown'], [IP.rr(26, 60, 48, 11, 4), 'gold'], [IP.c(50, 90, 6), 'gold']] },
  shield: { p: [['M50,6L86,18V46C86,70 70,84 50,94C30,84 14,70 14,46V18Z', 'blue']], d: `<path d="M50,16V84" stroke="#fff" stroke-opacity=".5" stroke-width="8"/>` },
  clock: { p: [[IP.c(50, 50, 43), 'red'], [IP.c(50, 50, 32), 'white', { flat: 1 }]], d: `<path d="M50,50V30M50,50L64,58" stroke="#1a2036" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#e2443a"/>` },
  skull: { p: [['M14,44a36,36 0 0 1 72,0c0,14 -6,22 -14,26v18h-44v-18c-8,-4 -14,-12 -14,-26Z', 'white']], d: `<path fill="#1a2036" d="${IP.c(34, 48, 10)}${IP.c(66, 48, 10)}M50,58l6,10h-12Z"/>` },
  heart: { p: [['M50,88C10,60 6,36 22,22C34,12 46,18 50,28C54,18 66,12 78,22C94,36 90,60 50,88Z', 'red']] },
  potion: { p: [[IP.rr(38, 4, 24, 11, 3), 'brown'], [IP.rr(40, 14, 20, 22, 3), 'glass'], [IP.c(50, 62, 31), 'green']], d: `<path d="M34,52a18,18 0 0 1 10,-12" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>` },
  potion_blue: { p: [[IP.rr(38, 4, 24, 11, 3), 'brown'], [IP.rr(40, 14, 20, 22, 3), 'glass'], [IP.c(50, 62, 31), 'blue']], d: `<path d="M34,52a18,18 0 0 1 10,-12" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>` },
  potion_purple: { p: [[IP.rr(38, 4, 24, 11, 3), 'brown'], [IP.rr(40, 14, 20, 22, 3), 'glass'], [IP.c(50, 62, 31), 'purple']], d: `<path d="M34,52a18,18 0 0 1 10,-12" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>` },
  codes: { p: [['M8,26h84v15a8,8 0 0 0 0,16v15h-84v-15a8,8 0 0 0 0,-16Z', 'gold']], d: `<path d="M64,30v38" stroke="#8f6418" stroke-width="4" stroke-dasharray="6 5"/><path d="M22,49h30" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/>` },
  crown: { p: [[IP.poly([[10, 26], [30, 48], [50, 16], [70, 48], [90, 26], [82, 82], [18, 82]]), 'gold']], d: `<circle cx="50" cy="62" r="7" fill="#e2443a" stroke="#0b0f1d" stroke-width="3"/>` },
  megaphone: { p: [[IP.rr(26, 56, 14, 28, 4), 'grey'], ['M14,36L70,12V84L14,60Z', 'red'], [IP.rr(68, 8, 16, 80, 6), 'grey'], [IP.rr(8, 34, 12, 28, 4), 'grey']] },
  globe: { p: [[IP.c(50, 50, 43), 'blue']], d: `<g fill="none" stroke="#0b0f1d" stroke-width="3" stroke-opacity=".75"><ellipse cx="50" cy="50" rx="18" ry="43"/><path d="M7,50h86M14,28h72M14,72h72M50,7v86"/></g>` },
  home: { p: [['M12,48L50,12L88,48H78V90H22V48Z', 'green'], [IP.rr(40, 60, 20, 30, 3), 'brown']] },
  lightning: { p: [[IP.poly([[60, 4], [18, 56], [46, 56], [36, 96], [82, 40], [54, 40], [66, 4]]), 'yellow']] },
  pin: { p: [['M50,94C30,66 16,54 16,38a34,34 0 0 1 68,0C84,54 70,66 50,94Z', 'red']], d: `<circle cx="50" cy="38" r="13" fill="#fff" stroke="#0b0f1d" stroke-width="3"/>` },
  person: { p: [[IP.c(50, 28, 19), 'blue'], ['M16,90C16,64 30,54 50,54C70,54 84,64 84,90Z', 'blue']] },
  admin: { p: [['M50,6L86,18V46C86,70 70,84 50,94C30,84 14,70 14,46V18Z', 'purple']], d: `<path d="${IP.star(50, 48, 24, 10)}" fill="#ffd54a" stroke="#0b0f1d" stroke-width="3" stroke-linejoin="round"/>` },
  ban: { p: [[IP.c(50, 50, 43) + IP.c(50, 50, 29), 'red'], [IP.poly([[24, 34], [34, 24], [76, 66], [66, 76]]), 'red', { flat: 1 }]] },
  egg: { p: [['M50,6C74,6 86,44 86,62a36,32 0 0 1 -72,0C14,44 26,6 50,6Z', 'white']], d: `<path d="M24,58l10,-8l10,8l12,-8l10,8l10,-8" fill="none" stroke="#5bbf1f" stroke-width="5" stroke-linejoin="round"/>` },
  coin: { p: [[IP.c(50, 50, 43), 'gold'], [IP.c(50, 50, 30), 'gold', { flat: 1 }]] },
  send: { p: [[IP.poly([[8, 46], [92, 10], [64, 90], [50, 58]]), 'white']] },
};
const ICON_SVG = {};
function iconSVG(name) {
  if (ICON_SVG[name]) return ICON_SVG[name];
  const def = ICON_DEFS[name]; if (!def) return '';
  const INK = '#0b0f1d', SW = 3.5; let defs = '', dep = '', body = '';
  def.p.forEach(([d, pal, o = {}], i) => {
    const P = ICON_PAL[pal];
    defs += `<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset=".62" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient><clipPath id="c${i}"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
    if (!o.flat) dep += `<path d="${d}" fill="${P[3]}" fill-rule="evenodd"/>`;
    body += `<path d="${d}" fill="url(#g${i})" fill-rule="evenodd"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" clip-path="url(#c${i})" transform="translate(0,3)"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 112"><defs>${defs}</defs><g transform="translate(0,5)" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round">${dep}</g>${body}${def.d || ''}</svg>`;
  return (ICON_SVG[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// every icon is also available as an asset key "pk/<name>", so IMG('pk/lock') and PK('lock') both work
for (const k in ICON_DEFS) ASSETS['pk/' + k] = iconSVG(k);
const PK = (name, px = 48, st = '') => `<img class="pk" src="${A('pk/' + name)}" style="width:${px}px;height:${px}px;${st}" draggable="false">`;
const FI = {
  gear: (px = 56) => PK('settings', px), calendar: (px = 56) => PK('calendar', px),
  rebirth: (px = 56) => IMG('misc/rebirth', `width:${px}px;height:${px}px`),
  trash: (px = 44) => PK('trash', px), rotate: (px = 44) => PK('rotate', px), drop: (px = 44) => PK('potion_blue', px),
  check: (px = 40) => PK('check', px), info: (px = 40) => PK('info', px), warn: (px = 40) => PK('warn', px), lock: (px = 36) => PK('lock', px),
  music: (px = 40) => PK('music', px), speaker: (px = 40) => PK('sound', px), leaf: (px = 40) => PK('leaf', px),
  spider: (px = 40) => PK('skull', px), bug: (px = 40) => PK('heart', px), tree: (px = 40) => PK('clover', px),
  swords: (px = 40) => PK('sword', px), sparkle: (px = 40) => PK('star', px), shield: (px = 40) => PK('shield', px),
  clock: (px = 40) => PK('clock', px), gift: (px = 40) => PK('gift', px), book: (px = 40) => PK('book', px),
};
// Robux symbol: the gold hexagon from the reference, in the shared icon style
const rbxIcon = (px, _col) => PK('robux', px, 'vertical-align:middle;flex:none');
