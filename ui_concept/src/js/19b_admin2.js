'use strict';
// ====================================================================================================
// BETA ADMIN PANEL (admin2): one window, a full left sidebar of tabs, every tool inside the window (no side panel).
//   Home / Players / Events / Weather / Give / Economy / Effects / Moderation / Teleport / Announce / Polls / Codes / Server / Logs / CMDR / Dev Tools
// Universal ITEM PICKER (one window, category tabs + rarity filters + search) is used by every Give / reward / upgrade field.
// Confirmation of an action = the game's top-of-screen toast (Notify.toast), never an inline label.
// Roblox: AdminPanel2 ScreenGui (admins only, checked on the SERVER). Every action = one RemoteEvent request the server validates + logs.
// ====================================================================================================
const A2TABS = [
  ['home', 'Home', 'home', 'blue'], ['players', 'Players', 'person', 'green'], ['events', 'Events', 'lightning', 'orange'], ['weather', 'Weather', 'ev_snow', 'blue'],
  ['give', 'Give', 'gift', 'red'], ['economy', 'Economy', 'coin', 'gold'], ['effects', 'Effects', 'star', 'purple'], ['mod', 'Moderation', 'shield', 'red'],
  ['tp', 'Teleport', 'pin', 'emerald'], ['announce', 'Announce', 'megaphone', 'orange'], ['polls', 'Polls', 'check', 'blue'], ['codes', 'Codes', 'codes', 'purple'],
  ['server', 'Server', 'globe', 'green'], ['logs', 'Logs', 'clock', 'gray'], ['cmdr', 'CMDR', 'send', 'dark'], ['dev', 'Dev Tools', 'settings', 'blue'],
];
// [id, icon, title, blurb, colour, multipliers (null = fixed effect), effect text]
const A2EV = [
  ['money', 'pk/coin', 'x MONEY', 'Everyone earns more Shillings.', 'orange', ['x1.5', 'x2', 'x3', 'x5']], ['luck', 'voxel/Clover_Tier1', 'x LUCK', 'Better odds on every egg.', 'green', ['x2', 'x3', 'x5']],
  ['hatch', 'pk/skip', 'x HATCH SPEED', 'Incubators finish faster.', 'blue', ['x1.5', 'x2', 'x4']], ['bio', 'pk/leaf', 'x GROWTH', 'Bioactivity fills faster.', 'emerald', ['x2', 'x3', 'x5']],
  ['clearance', 'pk/cart', "KEEPER'S CLEARANCE", 'Every Keeper item is cheaper.', 'purple', ['-20%', '-35%', '-50%']], ['bloom', 'voxel/Event_Blossom', 'BLOOM HOUR', 'Plants bloom and rare creatures wander in.', 'red', null, 'Rare spawns +50%'],
  ['snowsprint', 'voxel/Event_Snowfall', 'SNOWSTORM SPRINT', 'Snow falls and everyone runs faster.', 'blue', null, 'Walk speed +40%'], ['fair', 'pk/star', 'TERRARIUM FAIR', 'The weekly fair with bonus rewards.', 'gold', null, 'Bonus rewards x2'],
];
const A2EFX = [['speed', 'pk/lightning', 'Speed Boost'], ['jump', 'pk/skip', 'Jump Boost'], ['giant', 'pk/person', 'Giant'], ['tiny', 'pk/person', 'Tiny'], ['invis', 'pk/question', 'Invisible'], ['glow', 'pk/star', 'Glow'],
  ['fly', 'pk/send', 'Fly'], ['freeze', 'pk/ev_snow', 'Freeze'], ['luck', 'voxel/Clover_Tier1', 'Luck Aura'], ['income', 'pk/coin', 'Income Aura'], ['sparkle', 'pk/star', 'Sparkles'], ['confetti', 'pk/gift', 'Confetti Trail']];
// ---- item catalogue for the universal picker ----
const A2CATS = (() => {
  const sp = s => Array.isArray(s) ? { name: s[0], rar: s[1], icon: s[2] } : { name: s.name, rar: s.rar, icon: s.icon };
  const rarOf = id => (SHOP_POOL.find(x => x.id === id) || {}).rar || 'common';
  const mk = (cat, arr) => arr.map((x, i) => ({ id: cat + i, cat, ...x }));
  return [
    { id: 'creature', name: 'Creatures', icon: 'voxel/Creature_StagBeetle', items: mk('creature', SPECIES.map(sp)) },
    { id: 'egg', name: 'Eggs', icon: 'voxel/Egg_Moss', items: mk('egg', EGGS.map(e => ({ name: e.name, rar: e.rar, icon: e.icon }))) },
    { id: 'plant', name: 'Plants', icon: 'voxel/Seedling', items: mk('plant', TANK_ITEMS.plants.map(p => ({ name: p[1], rar: rarOf(p[0]), icon: p[2] }))) },
    { id: 'decor', name: 'Decor', icon: 'voxel/Decor_Branch', items: mk('decor', [...TANK_ITEMS.decor.map(p => ({ name: p[1], rar: rarOf(p[0]), icon: p[2] })), { name: 'Toadstool', rar: 'uncommon', icon: 'voxel/Decor_Mushroom' }]) },
    { id: 'layer', name: 'Substrate', icon: 'voxel/Layer_Soil', items: mk('layer', TANK_ITEMS.layers.map(p => ({ name: p[1], rar: rarOf(p[0]), icon: p[2] }))) },
    { id: 'backdrop', name: 'Backdrops', icon: 'fluent/framed_picture', items: mk('backdrop', BACKDROPS.map(b => ({ name: b.name, rar: b.rar, icon: 'fluent/framed_picture' }))) },
    { id: 'potion', name: 'Potions', icon: 'pk/potion', items: mk('potion', [{ name: 'Luck Potion', rar: 'rare', icon: 'pk/potion' }, { name: 'Cash Potion', rar: 'rare', icon: 'pk/potion_blue' }, { name: 'Hatch Potion', rar: 'epic', icon: 'pk/potion_purple' }]) },
    { id: 'boost', name: 'Boosts', icon: 'voxel/Clover_Tier1', items: mk('boost', [{ name: 'Server Luck x2', rar: 'rare', icon: 'voxel/Clover_Tier1' }, { name: 'Server Luck x3', rar: 'epic', icon: 'voxel/Clover_Tier2' }, { name: 'Server Luck x8', rar: 'legendary', icon: 'voxel/Clover_Tier3' }, { name: 'Income Rush x2', rar: 'rare', icon: 'pk/lightning' }, { name: 'Hatch Speed x2', rar: 'rare', icon: 'pk/skip' }]) },
    { id: 'shillings', name: 'Shillings', icon: 'voxel/Shilling', items: mk('shillings', [{ name: 'Shillings', rar: 'common', icon: 'voxel/Shilling' }]) },
    { id: 'upgrade', name: 'Upgrades', icon: 'misc/upgrade', items: mk('upgrade', ['Tank Tier', 'Incubator Slot', 'Satchel Size', 'Faster Hatching', 'Keeper Discount', 'Compost Bin'].map(n => ({ name: n, rar: 'common', icon: 'misc/upgrade' }))) },
  ];
})();
const a2cat = id => A2CATS.find(c => c.id === id);
const a2Items = cats => cats.flatMap(c => a2cat(c).items);
const A2UPG = ['Tank Tier', 'Incubator Slot', 'Satchel Size', 'Faster Hatching', 'Keeper Discount', 'Compost Bin'];
const A2CMDS = [   // [name, args, description, icon, category, colour, custom?]  (custom = game commands, false = Cmdr built-ins)
  ['help', '[command]', 'List commands or explain one', 'pk/question', 'Built-in', 'blue', false], ['clear', '', 'Clear the console', 'pk/trash', 'Built-in', 'gray', false], ['echo', '<text>', 'Print text', 'pk/megaphone', 'Built-in', 'blue', false], ['history', '', 'Show command history', 'pk/clock', 'Built-in', 'blue', false],
  ['hide', '', 'Hide the console', 'pk/close', 'Built-in', 'gray', false], ['alias', '<name> <command>', 'Create a shortcut', 'pk/star', 'Built-in', 'purple', false], ['bind', '<key> <command>', 'Run a command on a key', 'pk/send', 'Built-in', 'purple', false], ['unbind', '<key>', 'Remove a key binding', 'pk/minus', 'Built-in', 'gray', false],
  ['run', '<command>', 'Run a command string', 'pk/send', 'Built-in', 'green', false], ['runlines', '<text>', 'Run many commands', 'pk/send', 'Built-in', 'green', false], ['replace', '<a> <b>', 'Replace text in a string', 'pk/rotate', 'Built-in', 'gray', false], ['math', '<a> <op> <b>', 'Calculate', 'pk/plus', 'Built-in', 'blue', false],
  ['kill', '<player>', 'Kill a player', 'pk/skull', 'Built-in', 'red', false], ['teleport', '<from> <to>', 'Teleport a player to another', 'pk/pin', 'Built-in', 'emerald', false], ['to', '<player>', 'Teleport yourself to a player', 'pk/pin', 'Built-in', 'emerald', false], ['bring', '<player>', 'Bring a player to you', 'pk/home', 'Built-in', 'emerald', false],
  ['event', '<id> [mult] [mins]', 'Start a server event', 'pk/lightning', 'Admin Events', 'orange', true], ['stopevents', '', 'Stop every running event', 'pk/close', 'Admin Events', 'red', true], ['luck', '<x2|x3|x5> [mins]', 'Start Server Luck', 'voxel/Clover_Tier1', 'Admin Events', 'green', true], ['income', '<x> [mins]', 'Start an income boost', 'pk/coin', 'Admin Events', 'gold', true],
  ['hatchspeed', '<x> [mins]', 'Start a hatch speed boost', 'pk/skip', 'Admin Events', 'blue', true], ['bloom', '[mins]', 'Start Bloom Hour', 'voxel/Event_Blossom', 'Admin Events', 'red', true], ['fair', '[mins]', 'Start the Terrarium Fair', 'pk/star', 'Admin Events', 'gold', true], ['clearance', '<-20|-35|-50> [mins]', 'Keeper clearance sale', 'pk/cart', 'Admin Events', 'purple', true],
  ['give cash', '<amount> [player]', 'Give Shillings (K M B T inf)', 'voxel/Shilling', 'Economy', 'gold', true], ['take cash', '<amount> [player]', 'Take Shillings', 'pk/minus', 'Economy', 'red', true], ['setcash', '<amount> [player]', 'Set a Shilling balance', 'pk/coin', 'Economy', 'gold', true], ['rebirth', '<n> [player]', 'Set rebirths', 'misc/rebirth', 'Economy', 'purple', true], ['upgrade', '<name> <level|max> [player]', 'Set an upgrade level', 'misc/upgrade', 'Economy', 'blue', true],
  ['give egg', '<name> [amount] [player]', 'Give eggs', 'voxel/Egg_Moss', 'Players', 'green', true], ['give creature', '<name> [amount] [player]', 'Give a creature', 'voxel/Creature_StagBeetle', 'Players', 'blue', true], ['give plant', '<name> [player]', 'Give a plant or decor', 'voxel/Seedling', 'Players', 'emerald', true], ['give potion', '<name> [amount] [player]', 'Give potions', 'pk/potion', 'Players', 'red', true], ['give backdrop', '<name> [player]', 'Give a backdrop', 'fluent/framed_picture', 'Players', 'purple', true],
  ['heal', '[player]', 'Heal a player', 'pk/heart', 'Players', 'red', true], ['respawn', '[player]', 'Respawn a player', 'pk/rotate', 'Players', 'purple', true], ['players', '', 'List players in the server', 'pk/person', 'Players', 'blue', true], ['speed', '<n> [player]', 'Set WalkSpeed', 'pk/lightning', 'Players', 'gold', true],
  ['warn', '<player> <reason>', 'Send a warning', 'pk/warn', 'Moderation', 'gold', true], ['mute', '<player> <mins>', 'Mute a player', 'pk/sound', 'Moderation', 'blue', true], ['kick', '<player> [reason]', 'Kick from this server', 'pk/close', 'Moderation', 'orange', true], ['ban', '<player> <duration>', 'Ban a player', 'pk/skull', 'Moderation', 'red', true], ['jail', '<player>', 'Jail a player', 'pk/lock', 'Moderation', 'purple', true],
  ['announce', '<message>', 'Send a server banner', 'pk/megaphone', 'Server', 'orange', true], ['weather', '<name>', 'Change the weather', 'pk/ev_snow', 'Server', 'blue', true], ['time', '<hour 0-24>', 'Set the time of day', 'pk/ev_day', 'Server', 'gold', true], ['restock', '', 'Restock the Keeper', 'pk/cart', 'Server', 'gold', true], ['uptime', '', 'Show server uptime', 'pk/clock', 'Server', 'blue', true], ['poll', '<question>', 'Open the Polls tab', 'pk/check', 'Server', 'blue', true], ['confetti', '', 'Shoot confetti', 'pk/gift', 'Custom', 'purple', true],
];
const A2CMDCATS = ['All', 'Built-in', 'Admin Events', 'Economy', 'Players', 'Moderation', 'Server', 'Custom'];
const rcol = r => RCOL[r] || '#888';
const rIcon = (it, px) => IMG(it.icon, `width:${px}px;height:${px}px;object-fit:contain`, 'icon');

const Admin2 = {
  tab: 'home', scope: 'global', target: 'you', t0: Date.now(), ev: {}, log: [], serverOpen: true, locked: false, st: {}, sel: {}, rewards: [{ key: 'rw0', amt: '10,000' }], rwN: 1, pg: null, pollAns: ['', ''], pollQ: '', cmdHist: [], cmdI: 0, customOnly: false, cmdCat: 'All', codes: [['TERRARIUM', [['shillings', 0, '5K']], 'Never'], ['MOSSY', [['shillings', 0, '2.5K']], 'Never'], ['HELLO', [['shillings', 0, '1K']], 'Never']], pk: null,
  players: [{ id: 'you', name: '0ssxvq0YT', rank: 'Owner', c: '#7c4dff', you: true, ping: 38 }],
  me() { return this.players[0]; },
  sample() {   // test sidebar only: preview the layout with a few other players (in Roblox this is Players:GetPlayers())
    const demo = ['Mossy_Mia', 'BugCatcher77', 'FernFan', 'Dusk_Rider'];
    if (this.players.length > 1) this.players = this.players.slice(0, 1);
    else demo.forEach((n, i) => this.players.push({ id: 'd' + i, name: n, rank: ['Player', 'VIP', 'Player', 'Moderator'][i], c: ['#e5287c', '#33a8ff', '#39b742', '#ff8a1a'][i], ping: [52, 71, 33, 90][i] }));
    if (!this.players.find(p => p.id === this.target)) this.target = 'you';
    this.go(this.tab, true);
  },
  // ---------- view helpers ----------
  btn: (c, label, act, o = {}) => skin(c, `${o.icon ? PK(o.icon, o.is || 32) : ''}${T(label, { fs: o.fs || 24 })}`, { btn: 1, cls: 'a2btn ' + (o.cls || ''), attrs: `data-a2="${act}"${o.id ? ` id="${o.id}"` : ''}` }),
  step: (id, opts, i = 0) => `<div class="a2step" data-step="${id}" data-i="${i}" data-o='${JSON.stringify(opts).replace(/'/g, '&#39;')}'><button class="pv" aria-label="previous"></button><div class="v">${esc(opts[i])}</div><button class="nx" aria-label="next"></button></div>`,
  chips: (id, opts, i = 0, col = ['#6be0ff', '#1c8cf0']) => `<div class="a2chips" data-chips="${id}" style="--cc1:${col[0]};--cc2:${col[1]}">${opts.map((o, k) => `<button class="a2cp ${k === i ? 'on' : ''}" data-lb="${esc(o)}">${T(o, { fs: 21 })}</button>`).join('')}</div>`,
  seg: (id, opts, i = 0, cls = '') => `<div class="a2seg ${cls}" data-seg="${id}">${opts.map((o, k) => `<button class="${k === i ? 'on' : ''}" data-v="${k}">${typeof o === 'string' ? T(o, { fs: 20 }) : o[0]}</button>`).join('')}</div>`,
  sw: (id, on) => `<button class="a2sw ${on ? 'on' : ''}" data-tg="${id}" aria-label="switch"><span class="l on">ON</span><span class="l off">OFF</span><i class="k"></i></button>`,
  swr(icon, title, desc, id, on) { return `<div class="a2swr">${icon.includes('/') ? IMG(icon, 'width:40px;height:40px', 'icon') : PK(icon, 40)}<div class="tx">${T(title, { fs: 24 })}${desc ? T(desc, { fs: 17, tf: 'muted' }) : ''}</div>${this.sw(id, on)}</div>`; },
  inp: (id, ph, cls = '', v = '') => `<input class="ainput ${cls}" id="a2-${id}" placeholder="${ph}" value="${v}" spellcheck="false" autocomplete="off" maxlength="120">`,
  lbl: (t, fs = 20) => `<div class="lbl">${T(t, { fs, tf: 'muted' })}</div>`,
  fld: (label, hint, ctl) => `<div class="a2fld">${T(label, { fs: 21, tf: 'cream' })}${hint ? T(hint, { fs: 16, tf: 'muted' }) : ''}${ctl}</div>`,
  row: (label, ctl, cls = '') => `<div class="a2r ${cls}">${label ? `<div class="lbl">${T(label, { fs: 22, tf: 'cream' })}</div>` : ''}${ctl}</div>`,
  card(o) { return `<div class="a2c ${o.cls || ''} ${o.c || 'blue'}" ${o.id ? `id="${o.id}"` : ''} ${o.span ? `style="grid-column:span ${o.span}"` : ''}><div class="a2c-h">${o.icon ? (o.icon.includes('/') ? IMG(o.icon, 'width:40px;height:40px', 'icon') : PK(o.icon, 40)) : ''}${T(o.t, { fs: o.fs || 28 })}${o.st ? `<span class="st">${o.st}</span>` : ''}</div><div class="a2c-b">${o.body}</div></div>`; },
  chip: (t, c = '') => `<span class="a2chip ${c}">${T(t, { fs: 17 })}</span>`,
  rchip: r => `<span class="a2chip rar" style="background:linear-gradient(180deg,${RLIGHT[r]},${rcol(r)});">${T(RNAME[r].toUpperCase(), { fs: 15, tf: 'ink' })}</span>`,
  heading: (t, c = '#ffc10a', right = '') => `<div class="a2-h" style="--hc:${c}">${T(t, { fs: 26, tf: 'cream' })}<span class="sp">${right}</span></div>`,
  intro: h => `<div class="a2-intro">${h}</div>`,
  cur() { return this.players.find(p => p.id === this.target) || this.players[0]; },
  tgt() { const p = this.cur(); return `<div class="a2tgt"><span class="t k">${T('Pick a target', { fs: 22, tf: 'muted' })}</span><div class="step"><button class="ar pv" data-tgt="-1" aria-label="previous player"></button><div class="nm">${p ? avatar(p, 38) : ''}${T(p ? p.name : 'Nobody', { fs: 28 })}${p ? this.chip(p.rank, p.you ? 'p' : 'o') : ''}</div><button class="ar nx" data-tgt="1" aria-label="next player"></button></div></div>`; },
  // ---------- item picker ----------
  item(key, cats) { return this.sel[key] || a2Items(cats)[0]; },
  pickBtn(key, cats) { const it = this.item(key, cats); return `<button class="a2pkb" data-pick="${key}" data-cats="${cats.join(',')}" style="--rc:${rcol(it.rar)}"><span class="ic">${rIcon(it, 46)}</span><span class="nm">${T(it.name, { fs: 25 })}<span class="a2r" style="gap:6px">${this.rchip(it.rar)}${cats.length > 1 ? T(a2cat(it.cat).name, { fs: 16, tf: 'muted' }) : ''}</span></span>${T('Change', { fs: 18, tf: 'muted' })}<i class="chev"></i></button>`; },
  itemCard(o) {   // o: title, c, icon, key, cats, give (act), qty (opts) ; icon+rarity picker, quantity chips, Give
    return this.card({ t: o.title, c: o.c, icon: o.icon, fs: 24, span: o.span, body: `${this.pickBtn(o.key, o.cats)}<div class="a2r">${this.chips('q-' + o.key, o.qty || ['x1', 'x5', 'x10', 'x25'], 0, ['#8af02a', '#3aa80f'])}${this.btn('green', 'Give', o.give || 'give:item:' + o.key, { cls: 'sm' })}</div>` });
  },
  // ---- ITEM PICKER (B1): replaces the PAGE content (no second window). Modes: pick (choose + return), give (amount + Give / Give All), reward (amount + Add reward) ----
  parseAmt(str, it) {   // K M B T suffixes, "inf", negatives (Shilling takes only). Upgrades: level, blank = max.
    const raw = String(str || '').trim().toLowerCase().replace(/,/g, '');
    if (it && it.cat === 'upgrade') { if (raw === '' || raw === 'max') return { max: true, label: 'Max' }; const n = parseInt(raw); return n >= 1 ? { n, label: 'Lv ' + n } : { err: 'Type a level (1 or more) or leave it blank for max' }; }
    if (raw === '') return { err: 'Type an amount' };
    if (raw === 'inf' || raw === 'infinite') return { inf: true, n: Infinity, label: '∞' };
    const m = raw.match(/^(-?)(\d+(?:\.\d+)?)([kmbt]?)$/); if (!m) return { err: 'Use numbers with K, M, B or T (for example 2.5M)' };
    const n = Math.round(parseFloat(m[2]) * ({ k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[3]] || 1)); if (!n) return { err: 'Amount must be above zero' };
    if (m[1] && !(it && it.cat === 'shillings')) return { err: 'Only Shillings can be negative (a take)' };
    return { n: m[1] ? -n : n, label: (m[1] ? '-' : '') + fmt(n) };
  },
  openPicker(key, cats, mode = 'pick', cat) {
    if (this.pg) return; const pg = $('#a2-pg');
    this.pg = { key, cats, mode, cat: cat || (cats.length > 1 ? 'all' : cats[0]), rar: 'all', q: '', sel: mode === 'pick' ? this.item(key, cats) : null, scroll: pg.scrollTop, tab: this.tab };
    Snd.click(); this.renderPicker(true);
  },
  renderPicker(first) {
    const P = this.pg; if (!P) return; const pg = $('#a2-pg'), multi = P.cats.length > 1, catId = P.cat === 'all' ? P.cats[0] : P.cat, cat = a2cat(catId);
    const items = (P.cat === 'all' ? a2Items(P.cats) : cat.items).filter(i => (P.rar === 'all' || i.rar === P.rar) && i.name.toLowerCase().includes(P.q.toLowerCase()));
    const title = P.mode === 'reward' ? 'Add a reward' : P.mode === 'give' ? 'Give an item' : multi ? 'Pick an item' : 'Pick ' + cat.name.toLowerCase().replace(/s$/, '');
    pg.innerHTML = `<div class="a2pgp"><div class="a2pgp-top">${skin('blue', `<i class="a2back"></i>${T('Back', { fs: 24 })}`, { btn: 1, cls: 'a2btn sm a2backbtn', attrs: 'data-pkx="1"' })}${T(title, { fs: 38 })}<span style="flex:1"></span>${this.inp('pksearch', 'Search items', '', esc(P.q))}${T(`${items.length} item${items.length === 1 ? '' : 's'}`, { fs: 19, tf: 'muted' })}</div>
      ${multi ? `<div class="a2pk-cats">${['all', ...P.cats].map(c => `<button class="a2rp ${P.cat === c ? 'on' : ''}" data-pkcat="${c}">${c === 'all' ? '' : IMG(a2cat(c).icon, 'width:26px;height:26px', 'icon')}${T(c === 'all' ? 'All' : a2cat(c).name, { fs: 19 })}</button>`).join('')}</div>` : ''}
      <div class="a2pk-rar">${['all', ...RAR].map(r => `<button class="a2rp ${P.rar === r ? 'on' : ''}" data-pkrar="${r}" style="--rc:${r === 'all' ? '#5fd0f2' : rcol(r)}">${r === 'all' ? '' : '<i></i>'}${T(r === 'all' ? 'All rarities' : RNAME[r], { fs: 18 })}</button>`).join('')}</div>
      <div class="a2pk-grid">${items.map(i => `<button class="a2it ${P.sel && P.sel.id === i.id ? 'on' : ''}" data-pkit="${i.id}" style="--rc:${rcol(i.rar)}">${rIcon(i, 68)}${T(i.name, { fs: 19 })}${this.rchip(i.rar)}</button>`).join('') || `<div class="a2empty" style="grid-column:1/-1">${PK('search', 56)}${T('No items match', { fs: 24, tf: 'muted' })}</div>`}</div>
      <div class="a2pgp-bar" id="a2-pgbar"></div></div>`;
    this.renderPickBar(); const inp = $('#a2-pksearch'); if (inp && this._pkfocus) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    if (first) { const w = $('.a2pgp', pg); w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; }
  },
  renderPickBar() {
    const P = this.pg, bar = $('#a2-pgbar'); if (!bar) return;
    if (P.mode === 'pick' || !P.sel) { bar.classList.remove('on'); bar.innerHTML = `<div class="a2pgp-hint">${T(P.mode === 'pick' ? 'Click an item to choose it.' : 'Click an item, then set the amount.', { fs: 22, tf: 'muted' })}</div>`; return; }
    const it = P.sel, up = it.cat === 'upgrade', hint = up ? 'Level (blank = max)' : it.cat === 'shillings' ? 'Amount: 5M, 2.5B, inf, -1M to take' : 'Amount: 5, 2K, 1M, inf';
    bar.classList.add('on'); bar.innerHTML = `<span class="a2pkb static" style="--rc:${rcol(it.rar)};width:340px;flex:none"><span class="ic">${rIcon(it, 46)}</span><span class="nm">${T(it.name, { fs: 25 })}${this.rchip(it.rar)}</span></span>
      <div class="a2fld" style="flex:1;max-width:380px"><input class="ainput" id="a2-pgamt" placeholder="${hint}" value="${esc(P.amt || '')}" spellcheck="false" autocomplete="off">${T(up ? 'Level 1 or more. Leave blank for the maximum.' : 'K M B T suffixes. "inf" for unlimited.', { fs: 15, tf: 'muted' })}</div>
      ${P.mode === 'reward' ? this.btn('green', 'Add reward', 'pg:reward', { icon: 'plus' }) : `${this.btn('green', 'Give', 'pg:give', { icon: 'gift' })}${this.btn('gold', 'Give All', 'pg:giveall', { icon: 'person' })}`}`;
  },
  pickSet(id) {
    const P = this.pg, it = a2Items(P.cats).find(i => i.id === id); if (!it) return; Snd.tick(.7);
    if (P.mode === 'pick') { this.sel[P.key] = it; Snd.buy(); return this.closePicker(); }
    P.sel = it; $$('#a2-pg .a2it').forEach(b => b.classList.toggle('on', b.dataset.pkit === id)); this.renderPickBar(); const i = $('#a2-pgamt'); if (i) i.focus();
  },
  closePicker(silent) { const P = this.pg; if (!P) return; this.pg = null; this._pkfocus = false; if (!silent) Snd.close(); this.go(P.tab, true); $('#a2-pg').scrollTop = P.scroll || 0; },
  // ---------- pages ----------
  pages: {
    home() {
      const A = Admin2, me = A.me(), act = Object.keys(A.ev).length;
      const stat = (ic, lbl, id, val, col) => `<div class="a2stat" style="--sc:${col}">${PK(ic, 64)}<div>${T(lbl, { fs: 17, tf: 'muted' })}<span class="v" id="${id}">${T(val, { fs: 44 })}</span></div></div>`;
      const qa = (c, ic, l, a) => skin(c, `${PK(ic, 48)}${T(l, { fs: 28 })}`, { btn: 1, attrs: `data-a2="${a}"` });
      return `<div class="a2wel"><div class="a2med">${PK('person', 66)}</div><div>${T('Welcome back,', { fs: 22, tf: 'muted' })}<div style="margin-top:-4px">${T(me.name, { fs: 54 })}</div></div><div class="rt">${T('Press F2 to open / close', { fs: 18, tf: 'muted' })}${T('Beta Admin Panel v0.9', { fs: 18, tf: 'purple' })}</div></div>
        <div class="a2stats">${stat('person', 'PLAYERS', 'a2s-pl', `${A.players.length}/60`, '#7ae83a')}${stat('clock', 'UPTIME', 'a2s-up', A.uptime(), '#47d2ff')}${stat('lightning', 'ACTIVE EVENTS', 'a2s-ev', `${act} active`, '#ffc10a')}${stat('globe', 'SERVER', 'a2s-sv', A.serverOpen ? 'OPEN' : 'CLOSED', '#c26bff')}</div>
        ${A.heading('Quick Actions', '#ff8a1a')}<div class="a2qa">${qa('orange', 'megaphone', 'Announce', 'go:announce')}${qa('blue', 'check', 'New Poll', 'go:polls')}${qa('green', 'heart', 'Heal All', 'q:healall')}${qa('gold', 'cart', 'Restock Keeper', 'q:restock')}${qa('purple', 'lightning', 'Start Luck x2', 'q:luck')}${qa('red', 'warn', 'Stop All Events', 'q:stopall')}</div>
        ${A.heading('Recent Activity', '#47d2ff')}<div class="a2log" id="a2-act">${A.logRows(8)}</div>`;
    },
    players() {
      const A = Admin2;
      return `<div class="a2pl"><div class="a2pl-l"><div class="a2r">${PK('person', 38)}${T('In this server', { fs: 26 })}<span style="margin-left:auto" id="a2-pn">${A.chip(`${A.players.length} / 60`, 'b')}</span></div>${A.inp('pfind', 'Search players', 'sm')}<div class="list" id="a2-plist">${A.playerRows()}</div></div><div class="a2pl-r" id="a2-pdet">${A.playerDetail()}</div></div>`;
    },
    events() {
      const A = Admin2;
      const scope = `<div class="a2scope ${A.scope === 'server' ? 'srv' : ''}" id="a2-scope"><i class="knob"></i><button class="${A.scope === 'global' ? 'on' : ''}" data-scope="global">${PK('globe', 38)}<span>${T('Global', { fs: 27 })}${T('Every server', { fs: 16, tf: 'cream' })}</span></button><button class="${A.scope === 'server' ? 'on' : ''}" data-scope="server">${PK('home', 38)}<span>${T('This Server', { fs: 27 })}${T('Only this one', { fs: 16, tf: 'cream' })}</span></button></div>`;
      return `<div class="a2r">${scope}<div style="flex:1;min-width:0">${T(A.scope === 'global' ? 'Events start on ALL servers at once.' : 'Events start on THIS server only.', { fs: 22, tf: 'cream' })}<br>${T('New servers join running global events automatically.', { fs: 18, tf: 'muted' })}</div>${A.btn('red', 'Stop all events', 'q:stopall', { cls: 'sm', fs: 21 })}</div>
        <div class="a2evg">${A2EV.map(([id, ic, t, d, c, o, fxt]) => `<div class="a2ev ${c}" id="a2ev-${id}"><div class="top"><div class="big">${IMG(ic, '', 'icon')}</div><div class="tt">${T(t.replace(/^x /, 'x '), { fs: 34 })}${T(d, { fs: 19, tf: 'cream' })}</div><div class="state"><i class="dot"></i><span id="a2evs-${id}">${T('INACTIVE', { fs: 19 })}</span></div></div>
          <div class="bd">${o ? `<div class="of"><span class="lb">${T('MULTIPLIER', { fs: 19, tf: 'muted' })}</span>${A.chips('evm-' + id, o, 1 < o.length ? 1 : 0, ['#ffd54a', '#ff9000'])}</div>` : `<div class="of"><span class="lb">${T('EFFECT', { fs: 19, tf: 'muted' })}</span><span class="fx">${PK('star', 26)}${T(fxt, { fs: 21 })}</span></div>`}
            <div class="of"><span class="lb">${T('DURATION', { fs: 19, tf: 'muted' })}</span>${A.chips('evd-' + id, ['5 min', '15 min', '30 min', '1 hour'], 1, ['#6be0ff', '#1c8cf0'])}</div>
            <div class="prog"><i id="a2evp-${id}"></i></div><div class="act-row">${A.btn('green', 'START', 'evstart:' + id, { icon: 'check', fs: 28 })}${A.btn('red', 'STOP', 'evstop:' + id, { fs: 28 })}</div></div></div>`).join('')}</div>`;
    },
    weather() {
      const A = Admin2;
      return `${A.heading('Weather', '#47d2ff')}<div class="a2tiles5">${Object.entries(THEMES).map(([k, t]) => skin(k === 'day' ? 'gold' : k === 'night' ? 'purple' : k === 'snow' ? 'blue' : k === 'toxic' ? 'green' : 'red', `<img src="${A_(t.icon)}">${T(t.name, { fs: 22 })}`, { btn: 1, cls: `a2wt ${G.theme === k ? 'on' : ''}`, attrs: `data-a2="wx:${k}" data-wx="${k}"` })).join('')}</div>
        ${A.card({ t: 'Time of day', c: 'blue', icon: 'ev_day', body: `<div class="a2r">${PK('ev_day', 38)}<input class="a2range" id="a2-tod" type="range" min="0" max="24" step="1" value="12">${PK('ev_night', 38)}<div style="width:110px;text-align:right" id="a2-todv">${T('12:00', { fs: 30 })}</div></div>
          <div class="a2r even">${A.btn('gold', 'Sunrise', 'tod:6')}${A.btn('orange', 'Noon', 'tod:12')}${A.btn('purple', 'Sunset', 'tod:19')}${A.btn('dark', 'Midnight', 'tod:0')}${A.btn('green', 'Normal', 'tod:normal')}</div>${T('Normal = Clear Day at the default time. It undoes any weather or time you changed.', { fs: 18, tf: 'muted' })}` })}
        ${A.card({ t: 'Seasonal', c: 'red', icon: 'gift', body: A.swr('calendar', 'Christmas theme', 'Snow caps, light strings and the Advent Calendar.', 'xmas', Xmas.on) })}`;
    },
    give() {
      const A = Admin2, all = A2CATS.map(c => c.id), ic = (t, c, icon, key, cats, o = {}) => A.itemCard({ title: t, c, icon, key, cats, ...o });
      return `${A.tgt()}${A.card({ t: 'Give anything', c: 'red', icon: 'gift', body: `${T('Pick any item from any category, set how many, give it.', { fs: 19, tf: 'muted' })}${A.pickBtn('g-all', all)}<div class="a2r">${A.chips('q-g-all', ['x1', 'x5', 'x10', 'x25'], 0, ['#8af02a', '#3aa80f'])}${A.btn('green', 'Give', 'give:item:g-all', { cls: 'sm' })}</div>` })}
        ${A.heading('By category', '#ff5a78')}<div class="a2g">
        ${A.card({ t: 'Shillings', c: 'gold', icon: 'voxel/Shilling', fs: 24, body: `${A.chips('amt', ['1K', '10K', '100K', '1M', '10M'], 1, ['#ffd54a', '#ff9000'])}<div class="a2r">${A.inp('amt', 'Custom amount')}${A.btn('green', 'Give', 'give:cash', { cls: 'sm' })}</div>` })}
        ${ic('Eggs', 'green', 'voxel/Egg_Moss', 'g-egg', ['egg'])}${ic('Creatures', 'blue', 'voxel/Creature_StagBeetle', 'g-creature', ['creature'])}${ic('Plants', 'emerald', 'voxel/Seedling', 'g-plant', ['plant'])}${ic('Decor', 'orange', 'voxel/Decor_Branch', 'g-decor', ['decor'])}${ic('Substrate layers', 'gray', 'voxel/Layer_Soil', 'g-layer', ['layer'])}
        ${ic('Backdrops', 'purple', 'fluent/framed_picture', 'g-bd', ['backdrop'])}${ic('Potions', 'red', 'pk/potion', 'g-pot', ['potion'], { qty: ['x1', 'x3', 'x5', 'x10'] })}${ic('Boosts', 'green', 'voxel/Clover_Tier1', 'g-boost', ['boost'], { qty: ['x1', 'x2', 'x5'] })}${ic('Passes and VIP', 'gold', 'voxel/VIP_Crown', 'g-pass', ['pass'], { qty: ['x1'] })}${ic('Currency and tokens', 'blue', 'misc/rebirth', 'g-cur', ['currency'])}</div>`;
    },
    economy() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2tiles" style="grid-template-columns:repeat(3,1fr)">${[['coin', 'In circulation', '—'], ['lightning', 'Average income', '—'], ['misc/rebirth', 'Rebirths this server', '0']].map(([ic, l, v]) => `<div class="a2tile">${ic.includes('/') ? IMG(ic, 'width:52px;height:52px', 'icon') : PK(ic, 52)}<div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 34 })}</div></div></div>`).join('')}</div>
        <div class="a2g">${A.card({ t: 'Shillings', c: 'gold', icon: 'voxel/Shilling', body: `${T('Add, remove or set an exact balance.', { fs: 19, tf: 'muted' })}${A.chips('eamt', ['1K', '10K', '100K', '1M', '10M'], 1, ['#ffd54a', '#ff9000'])}${A.inp('eco-amt', 'Or type an amount')}<div class="a2r even">${A.btn('green', 'Give', 'eco:give')}${A.btn('red', 'Take', 'eco:take')}${A.btn('blue', 'Set', 'eco:set')}</div>` })}
        ${A.card({ t: 'Income multiplier', c: 'green', icon: 'pk/lightning', body: `${T('Multiplies every Shilling the player earns.', { fs: 19, tf: 'muted' })}${A.chips('inc', ['x1', 'x1.5', 'x2', 'x3', 'x5', 'x10'], 0, ['#b8f82e', '#2ea60c'])}<div class="a2r even">${A.btn('green', 'Set income', 'eco:income')}${A.btn('dark', 'Reset to x1', 'eco:increset')}</div>` })}
        ${A.card({ t: 'Rebirths', c: 'purple', icon: 'misc/rebirth', body: `${T('Set the rebirth count or rebirth them right now.', { fs: 19, tf: 'muted' })}${A.chips('reb', ['0', '1', '3', '5', '10', '25'], 1, ['#e865ff', '#7818e2'])}${A.inp('eco-reb', 'Or type a number')}<div class="a2r even">${A.btn('purple', 'Set rebirths', 'eco:setreb', { fs: 21 })}${A.btn('gold', 'Rebirth now', 'eco:rebirth', { fs: 21 })}</div>` })}
        ${A.card({ t: 'Upgrades', c: 'blue', icon: 'misc/upgrade', body: `${T('Set any upgrade to a level.', { fs: 19, tf: 'muted' })}${A.step('upg', A2UPG)}${A.chips('upl', ['Lv 1', 'Lv 3', 'Lv 5', 'Max'], 0, ['#6be0ff', '#1c8cf0'])}${A.btn('green', 'Set level', 'eco:upg')}` })}
        ${A.card({ t: "Keeper's Shop", c: 'red', icon: 'voxel/Keeper', body: `${T('Restock the six Keeper items or add extra stock.', { fs: 19, tf: 'muted' })}<div class="a2r even">${A.btn('gold', 'Restock now', 'q:restock', { fs: 21 })}${A.btn('orange', 'Add stock', 'eco:stock', { fs: 21 })}</div>` })}
        ${A.card({ t: 'Daily rewards', c: 'emerald', icon: 'calendar', body: `${T('Move the streak and the Advent day.', { fs: 19, tf: 'muted' })}<div class="a2r even">${A.btn('green', 'Next day', 'dev:day', { fs: 21 })}${A.btn('dark', 'Reset streak', 'eco:streak', { fs: 21 })}</div>` })}</div>`;
    },
    effects() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2r">${A.lbl('Duration')}${A.chips('efd', ['30 sec', '2 min', '10 min', 'Until leave'], 1)}${A.btn('red', 'Clear all', 'fx:clear', { cls: 'sm' })}</div>
        <div class="a2g" style="--cols:3">${A2EFX.map(([id, ic, n]) => A.card({ t: n, c: 'purple', fs: 24, icon: ic, body: `<div class="a2r even">${A.btn('green', 'Apply', 'fx:' + id, { cls: 'sm' })}${A.btn('dark', 'Remove', 'fxoff:' + id, { cls: 'sm' })}</div>` })).join('')}</div>`;
    },
    mod() { const A = Admin2; return `${A.tgt()}${A.modPanel()}`; },
    tp() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2g">${A.card({ t: 'Move players', c: 'emerald', icon: 'person', body: A.tpBtns() })}${A.card({ t: 'Send to an area', c: 'blue', icon: 'pin', body: A.areaBtns() })}</div>`;
    },
    announce() {
      const A = Admin2;
      return `${A.card({ t: 'Broadcast', c: 'orange', icon: 'megaphone', body: `<div class="a2r"><div class="a2scope ${A.scope === 'server' ? 'srv' : ''}" id="a2-scope"><i class="knob"></i><button class="${A.scope === 'global' ? 'on' : ''}" data-scope="global">${PK('globe', 38)}<span>${T('Global', { fs: 27 })}${T('Every server', { fs: 16, tf: 'cream' })}</span></button><button class="${A.scope === 'server' ? 'on' : ''}" data-scope="server">${PK('home', 38)}<span>${T('This Server', { fs: 27 })}${T('Only this one', { fs: 16, tf: 'cream' })}</span></button></div></div>${A.inp('msg', 'Message to every server...')}<div class="a2r">${A.lbl('Style')}${A.chips('bstyle', ['Chat banner', 'Top banner', 'Popup'], 0)}${A.btn('green', 'Send', 'send', { icon: 'send' })}</div>` })}
        ${A.heading('Recent broadcasts', '#ff8a1a')}<div class="a2log" id="a2-bc"><div class="empty">${PK('megaphone', 64)}${T('Nothing sent yet', { fs: 24, tf: 'muted' })}</div></div>`;
    },
    polls() { return `<div id="a2-pollbody">${Admin2.pollBody()}</div>`; },
    codes() {
      const A = Admin2;
      return `${A.card({ t: 'Create a code', c: 'purple', icon: 'codes', body: `${A.fld('Code name', 'Letters and numbers only. Players type this into Settings > Codes.', A.inp('cname', 'e.g. SPRING2026'))}
        <div class="a2fld">${T('Rewards', { fs: 21, tf: 'cream' })}${T('A code can give several rewards at once. Pick the item, then type the amount.', { fs: 16, tf: 'muted' })}<div id="a2-rw" style="display:flex;flex-direction:column;gap:8px">${A.rwRows()}</div>${A.btn('blue', 'Add another reward', 'code:addrw', { icon: 'plus', cls: 'sm', fs: 21 })}</div>
        <div class="a2r" style="align-items:flex-start">${A.fld('Max uses', 'How many players can redeem it in total.', `<div class="a2r">${A.inp('cuses', 'Unlimited', '', '')}${A.chips('cusesp', ['Unlimited', '100', '1,000'], 0)}</div>`)}</div>
        <div class="a2r" style="align-items:flex-start">${A.fld('Expiration', 'When the code stops working.', `<div class="a2r">${A.chips('cexp', ['1 day', '7 days', '30 days', 'Never'], 3)}${A.inp('cdays', 'or days', '')}</div>`)}</div>${A.btn('green', 'Create code', 'code:new', { icon: 'check' })}` })}
        ${A.heading('Active codes', '#c26bff')}<div id="a2-codes" class="a2pbody" style="padding:0">${A.codes.map(c => A.codeRow(...c)).join('')}</div>`;
    },
    server() {
      const A = Admin2;
      return `<div class="a2hero ${A.serverOpen ? '' : 'closed'}" id="a2-hero"><div class="orb"></div><div>${T('SERVER STATUS', { fs: 20, tf: 'muted' })}<div id="a2-svt">${T(A.serverOpen ? 'OPEN' : 'CLOSED', { fs: 60 })}</div>${T(`${A.players.length} / 60 players · up ${A.uptime()}`, { fs: 20, tf: 'cream' })}</div>
          <div class="sws">${A.swr('globe', 'Open to players', 'Turn off to stop new joins.', 'open', A.serverOpen)}${A.swr('lock', 'Admins only', 'Only admins can join.', 'lock', A.locked)}</div></div>
        <div class="a2g">${A.card({ t: 'Info', c: 'blue', icon: 'info', body: `<div class="a2tiles" style="grid-template-columns:1fr 1fr">${[['Players', `${A.players.length} / 60`], ['Uptime', A.uptime()], ['Version', 'v0.9 beta'], ['Region', '—']].map(([l, v]) => `<div class="a2tile"><div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 30 })}</div></div></div>`).join('')}</div>` })}
        ${A.card({ t: 'Restart the server', c: 'orange', icon: 'rotate', body: `${T('Warn players first with a countdown banner.', { fs: 19, tf: 'muted' })}${A.chips('rst', ['1 min', '5 min', '15 min', '30 min'], 1, ['#ffb347', '#e0600a'])}<div class="a2r even">${A.btn('orange', 'Start countdown', 'srv:restart', { fs: 21 })}${A.btn('dark', 'Cancel', 'srv:cancel')}</div>` })}</div>
        <div class="a2haz"><div class="bd">${PK('skull', 56)}<div style="flex:1">${T('Danger zone', { fs: 30, tf: 'red' })}${T('These cannot be undone. Each asks "Sure?" before it runs.', { fs: 18, tf: 'muted' })}</div>${A.btn('red', 'Kick everyone', 'srv:kickall', { cls: 'sure', fs: 22 })}${A.btn('red', 'Shut down', 'srv:shutdown', { cls: 'sure', fs: 22 })}</div></div>`;
    },
    logs() { const A = Admin2; return `<div class="a2r">${A.seg('lf', ['All', 'Joins', 'Actions', 'Moderation', 'Economy'], 0)}${A.btn('dark', 'Clear', 'log:clear', { cls: 'sm' })}</div><div class="a2log" id="a2-logs" style="min-height:420px">${A.logRows(60)}</div>`; },
    cmdr() {
      const A = Admin2;
      return `<div class="a2cm"><div class="a2cmd-wrap"><div class="a2cmd-bar">${T('>', { fs: 38, tf: 'green' })}<input id="a2-cmd" placeholder="Type a command (Tab completes, arrows = history)" spellcheck="false" autocomplete="off">${A.btn('green', 'Run', 'cmd:run', { cls: 'sm' })}</div><div class="a2sug" id="a2-sug"></div></div>
        <div class="a2r"><div class="a2r wrap" id="a2-cmdcats" style="flex:1">${A2CMDCATS.map(c => `<button class="a2rp ${c === A.cmdCat ? 'on' : ''}" data-cmdcat="${c}">${T(c, { fs: 19 })}</button>`).join('')}</div><div class="a2swr" style="min-height:48px;padding:0 10px">${T('Custom only', { fs: 21 })}${A.sw('customonly', A.customOnly)}</div></div>
        <div class="a2cm-body"><div class="a2term" id="a2-term"><div class="dim">CMDR · ${A2CMDS.length} commands (${A2CMDS.filter(c => !c[6]).length} built-in, ${A2CMDS.filter(c => c[6]).length} custom). Type "help".</div>${A.termHist || ''}</div><div class="a2cmd-list" id="a2-cmdlist">${A.cmdRows('', A.cmdCat)}</div></div></div>`;
    },
    dev() {
      const A = Admin2, tool = (c, ic, t, d, act, bl) => `<div class="a2dev ${c}"><div class="hd"><div class="ico">${ic.includes('/') ? IMG(ic, '', 'icon') : PK(ic, 44)}</div><div style="min-width:0">${T(t, { fs: 26 })}${T(d, { fs: 17, tf: 'muted' })}</div></div>${A.btn(c, bl, act, { cls: 'sm', fs: 21 })}</div>`;
      return `${A.heading('Live tools', '#47d2ff')}<div class="a2g" style="--cols:3">${tool('gold', 'cart', 'Keeper', 'Force a restock now.', 'q:restock', 'Restock')}${tool('green', 'calendar', 'Daily', 'Advance to the next day.', 'dev:day', 'Next day')}${tool('blue', 'clock', 'Incubators', 'Open the incubator pop-ups.', 'dev:inc', 'Open')}
        ${tool('orange', 'info', 'Notifications', 'Send a test toast.', 'dev:toast', 'Test toast')}${tool('purple', 'gift', 'Welcome Back', 'Show the offline-rewards dialog.', 'dev:welcome', 'Show')}${tool('red', 'star', 'Hatch card', 'Play a Legendary reveal.', 'dev:card', 'Test')}</div>
        ${A.heading('Overlays and debug', '#c26bff')}<div class="a2g">${A.swr('clock', 'Show FPS', 'Frame rate in the top-left corner.', 'fps', false)}${A.swr('globe', 'Show ping', 'Network latency next to the FPS.', 'ping', false)}${A.swr('search', 'Show hitboxes', 'Outline clickable UI areas.', 'hit', false)}${A.swr('lightning', 'Slow motion UI', 'Animations at half speed.', 'slow', false)}</div>
        ${A.heading('Reset', '#ff5a78')}<div class="a2g">${tool('red', 'trash', 'Reset my data', 'Wipes your own save (preview only here).', 'dev:reset', 'Reset my data')}${tool('dark', 'rotate', 'Clear notifications', 'Dismiss every toast on screen.', 'dev:clear', 'Clear all')}</div>`;
    },
  },
  // ---------- fragments ----------
  tpBtns() { const A = this; return `<div class="a2r even">${A.btn('blue', 'Go to player', 'tp:to', { fs: 21 })}${A.btn('blue', 'Bring player', 'tp:bring', { fs: 21 })}</div>${T('Go to: you teleport next to them.  Bring: they teleport next to you.', { fs: 17, tf: 'muted' })}<div class="a2r even">${A.btn('green', 'Bring everyone', 'tp:all', { fs: 21 })}${A.btn('orange', 'Swap places', 'tp:swap', { fs: 21 })}</div>`; },
  areaBtns() { return `${T('Send the selected player to:', { fs: 19, tf: 'muted' })}<div class="a2r wrap">${Object.entries(AREAS).map(([k, a]) => `<button class="aarea" data-a2="area:${k}">${IMG(a.icon, 'width:34px;height:34px', 'icon')}${T(a.name.replace("The Keeper's Shop", 'Keeper').replace('My Terrarium Plot', 'My Plot').replace('The ', ''), { fs: 19 })}</button>`).join('')}</div>`; },
  modPanel() {
    const A = this, mc = (t, c, ic, d, body) => A.card({ t, c, icon: ic, fs: 24, body: `${T(d, { fs: 17, tf: 'muted' })}${body}` });
    return `<div class="a2g" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:start">
      ${A.card({ t: 'Reason', c: 'dark', icon: 'info', body: `<textarea class="a2ta" id="a2-reason" maxlength="200" placeholder="Why? This is shown to the player and saved in the log."></textarea><div class="a2r wrap">${['Exploiting', 'Spamming', 'Harassment', 'Scamming', 'Advertising', 'Other'].map(r => `<button class="a2cp" data-reason="${r}" style="height:38px;min-width:0">${T(r, { fs: 18 })}</button>`).join('')}</div>` })}
      <div class="a2g" style="gap:12px">${mc('Warn', 'gold', 'warn', 'Popup warning.', A.btn('gold', 'Send warning', 'mod:warn', { cls: 'sm', fs: 21 }))}${mc('Mute', 'blue', 'sound', 'Blocks chat.', `${A.chips('mutet', ['5m', '30m', '2h', '1d'], 0)}<div class="a2r even">${A.btn('blue', 'Mute', 'mod:mute', { cls: 'sm', fs: 21 })}${A.btn('dark', 'Unmute', 'mod:unmute', { cls: 'sm', fs: 21 })}</div>`)}
        ${mc('Jail', 'purple', 'lock', 'Safe Zone cage.', `<div class="a2r even">${A.btn('purple', 'Jail', 'mod:jail', { cls: 'sm', fs: 21 })}${A.btn('dark', 'Release', 'mod:unjail', { cls: 'sm', fs: 21 })}</div>`)}${mc('Kick', 'orange', 'close', 'Leaves this server.', A.btn('orange', 'Kick', 'mod:kick', { cls: 'sm sure', fs: 21 }))}
        ${mc('Ban', 'red', 'skull', 'Cannot rejoin.', `${A.chips('bant', ['1h', '1d', '7d', '30d', 'Perm'], 4, ['#ff6a4f', '#c40b2c'])}<div class="a2r even">${A.btn('red', 'Ban', 'mod:ban', { cls: 'sm sure', fs: 21 })}${A.btn('dark', 'Unban…', 'go:logs', { cls: 'sm', fs: 21 })}</div>`)}${mc('Reset data', 'dark', 'trash', 'Wipes their save.', A.btn('red', 'Reset data', 'mod:wipe', { cls: 'sm sure', fs: 21 }))}</div></div>
      ${A.heading('Recent moderation', '#ff5a78')}<div class="a2log" id="a2-modlog" style="min-height:120px;flex:none">${this.logRows(8, 'mod')}</div>`;
  },
  uptime() { const s = Math.floor((Date.now() - this.t0) / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`; },
  now() { const d = new Date(); return [d.getHours(), d.getMinutes()].map(v => String(v).padStart(2, '0')).join(':'); },
  logRows(n, only) {
    const L = this.log.filter(r => !only || r.k === only).slice(0, n); if (!L.length) return `<div class="empty">${PK('clock', 56)}${T('Nothing here yet', { fs: 24, tf: 'muted' })}</div>`;
    const TG = { join: ['JOIN', 'g'], server: ['SERVER', 'w'], event: ['EVENT', 'o'], mod: ['MODERATION', 'r'], eco: ['ECONOMY', 'b'], give: ['GIVE', 'p'], tp: ['TELEPORT', 'b'], msg: ['BROADCAST', 'o'], admin: ['ADMIN', 'p'] };
    return L.map(r => `<div class="a2lr" data-k="${r.k}"><div class="tm">${T(r.t, { fs: 17, tf: 'muted' })}</div><div class="tg">${this.chip(TG[r.k][0], TG[r.k][1])}</div>${T(r.m, { fs: 21, tf: 'cream' })}</div>`).join('');
  },
  rwRows() { return this.rewards.map((r, i) => `<div class="a2rw" data-rw="${r.key}">${this.pickBtn(r.key, A2CATS.map(c => c.id))}<input class="ainput" data-rwamt="${r.key}" placeholder="Amount (5M, inf)" value="${esc(r.amt)}" spellcheck="false">${this.rewards.length > 1 ? skin('red', T('X', { fs: 26 }), { btn: 1, cls: 'a2btn sm', attrs: `data-a2="code:delrw:${r.key}" style="min-width:56px;width:56px"` }) : ''}</div>`).join(''); },
  codeRow(n, rws, exp, uses = '0 / ∞') { return `<div class="a2code" data-code="${n}">${T(n, { fs: 28, cls: 'nm', tf: 'gold' })}<div class="rws">${rws.map(([cat, idx, amt]) => { const it = a2cat(cat).items[idx]; return `<span class="a2rwc" style="--rc:${rcol(it.rar)}">${rIcon(it, 28)}${T(amt + ' ' + it.name, { fs: 17 })}</span>`; }).join('')}</div><div style="text-align:right;flex:none">${T('Used ' + uses, { fs: 17, tf: 'muted' })}<br>${T('Expires: ' + exp, { fs: 17, tf: 'muted' })}</div>${this.btn('red', 'Delete', 'code:del:' + n, { cls: 'sm' })}</div>`; },
  cmdList(q, cat) {
    q = (q || '').toLowerCase().replace(/^\//, '').trim(); const first = q.split(' ')[0];
    return A2CMDS.filter(c => (!this.customOnly || c[6]) && (cat === 'All' || c[4] === cat) && (!q || c[0].startsWith(q) || c[0].split(' ')[0].startsWith(first) || c[2].toLowerCase().includes(first)));
  },
  cmdRows(q, cat) {
    const L = this.cmdList(q, cat);
    return L.map(c => `<button class="a2cmd" data-cmdrow="${c[0]}"><span class="ci skin ${c[5]}" style="border-radius:10px">${IMG(c[3], '', 'icon')}</span><span class="nm">${T('/' + c[0], { fs: 24 })}${c[1] ? T(c[1], { fs: 16, tf: 'muted' }) : ''}</span><span class="ds">${T(c[2], { fs: 19, tf: 'cream' })}</span>${this.chip(c[6] ? 'Custom' : 'Built-in', c[6] ? 'p' : 'w')}</button>`).join('') || `<div class="a2empty">${PK('search', 56)}${T('No command matches', { fs: 24, tf: 'muted' })}</div>`;
  },
  sugRows(q) {   // suggestions under the input while typing (max 6, first one is what Tab completes)
    q = (q || '').trim(); if (!q) return ''; const L = this.cmdList(q, 'All').slice(0, 6); if (!L.length) return `<div class="a2sug-in"><div class="a2sug-none">${PK('warn', 26)}${T(`No command starts with "${q.split(' ')[0]}"`, { fs: 20, tf: 'red' })}</div></div>`;
    return `<div class="a2sug-in">${L.map((c, i) => `<button class="a2sg ${i === 0 ? 'first' : ''}" data-sug="${c[0]}"><span class="ci skin ${c[5]}">${IMG(c[3], '', 'icon')}</span>${T('/' + c[0], { fs: 22 })}${c[1] ? T(c[1], { fs: 16, tf: 'muted' }) : ''}<span style="flex:1"></span>${T(c[2], { fs: 17, tf: 'cream' })}${i === 0 ? `<span class="a2tab-hint">${T('Tab', { fs: 15, tf: 'ink' })}</span>` : ''}</button>`).join('')}<div class="a2sug-ft">${T('Tab completes · ↑ ↓ history · Enter runs', { fs: 15, tf: 'muted' })}</div></div>`;
  },
  cmdKey(e) {
    const i = e.target, A = this;
    if (e.key === 'Enter') { e.preventDefault(); A.run(i.value); }
    else if (e.key === 'Tab') { e.preventDefault(); const L = A.cmdList(i.value, 'All'); if (L.length) { i.value = L[0][0] + ' '; $('#a2-sug').innerHTML = A.sugRows(i.value); $('#a2-cmdlist').innerHTML = A.cmdRows(i.value, A.cmdCat); } }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const h = A.cmdHist; if (!h.length) return; A.cmdI = clamp(A.cmdI + (e.key === 'ArrowUp' ? -1 : 1), 0, h.length); i.value = h[A.cmdI] || ''; $('#a2-sug').innerHTML = A.sugRows(i.value); }
    else if (e.key === 'Escape') { $('#a2-sug').innerHTML = ''; }
  },
  // ---- Polls tab (B2) ----
  pollBody() {
    const A = this, P = Poll.cur;
    if (P) {
      const tot = Math.max(1, Poll.total()), left = Math.max(0, Math.ceil((P.endsAt - Date.now()) / 1000));
      return `${A.card({ t: 'Poll running', c: 'green', icon: 'check', st: `<span id="a2-pst">${A.chip('LIVE', 'g')}</span>`, body: `<div class="a2r">${T(P.q, { fs: 32 })}<span style="margin-left:auto" class="a2chip b">${T('ends in ' + A.fmtT(P.endsAt - Date.now()), { fs: 18 })}</span></div>
        <div class="a2form" id="a2-pollres">${P.answers.map((a, i) => { const v = P.votes[i], pct = Math.round(v / tot * 100); return `<div class="a2vote" style="--c:${POLL_COL[i]};--w:${pct}%"><i class="vbar"></i><i class="ltr" style="background:${POLL_COL[i]}">${T('ABCDEF'[i], { fs: 22 })}</i>${T(a, { fs: 26 })}<span style="margin-left:auto">${T(fmt(v) + ' votes', { fs: 22 })} ${T(pct + '%', { fs: 18, tf: 'muted' })}</span></div>`; }).join('')}</div>
        <div class="a2r">${PK('globe', 30)}${T('Votes are combined across all servers.', { fs: 19, tf: 'cream' })}<span style="margin-left:auto"></span>${A.chip(fmt(Poll.total()) + ' total', 'o')}${A.btn('red', 'End Poll', 'poll:end', { icon: 'close', fs: 24 })}</div>` })}${A.lastPoll()}`;
    }
    const L = POLL_COL;
    return `${A.card({ t: 'New poll', c: 'blue', icon: 'check', body: `${A.fld('Question', 'Shown to every player in every server.', A.inp('pq', 'e.g. Which event should we run next?', '', esc(A.pollQ)))}
      <div class="a2fld">${T('Answers (2 to 6)', { fs: 21, tf: 'cream' })}<div id="a2-pans" style="display:flex;flex-direction:column;gap:8px">${A.pollAnsRows()}</div>${A.btn('blue', 'Add answer', 'poll:addans', { icon: 'plus', cls: 'sm', fs: 21 })}</div>
      <div class="a2fld">${T('Duration', { fs: 21, tf: 'cream' })}<div class="a2r">${A.chips('pdur', ['1 min', '5 min', '15 min', '1 hour'], 1)}<span class="a2or">${T('or', { fs: 18, tf: 'muted' })}</span><input class="ainput" id="a2-pcustom" placeholder="Custom minutes" inputmode="numeric" style="width:190px;flex:none"></div></div>${A.btn('green', 'Start poll', 'poll:start', { icon: 'check', fs: 28 })}` })}${A.lastPoll()}`;
  },
  pollAnsRows() { const L = POLL_COL; return this.pollAns.map((a, i) => `<div class="a2r"><i class="ltr" style="background:${L[i]};width:38px;height:38px;border-radius:50%;border:3px solid var(--ink);display:flex;align-items:center;justify-content:center;flex:none">${T('ABCDEF'[i], { fs: 22 })}</i><input class="ainput" data-pans="${i}" placeholder="${i < 2 ? 'Required' : 'Optional'}" value="${esc(a)}" maxlength="40" spellcheck="false" autocomplete="off">${this.pollAns.length > 2 ? skin('red', T('X', { fs: 24 }), { btn: 1, cls: 'a2btn sm', attrs: `data-a2="poll:delans:${i}" style="min-width:52px;width:52px"` }) : ''}</div>`).join(''); },
  lastPoll() {
    const L = Poll.last; if (!L || Poll.cur) return ''; const tot = Math.max(1, L.votes.reduce((a, b) => a + b, 0)), w = L.votes.indexOf(Math.max(...L.votes));
    return this.heading('Last results', '#c26bff') + this.card({ t: 'Poll ended', c: 'dark', icon: 'info', st: this.chip(fmt(tot) + ' votes', 'o'), body: `${T(L.q, { fs: 28 })}<div class="a2form">${L.answers.map((a, i) => { const v = L.votes[i], pct = Math.round(v / tot * 100); return `<div class="a2vote ${i === w ? 'win' : ''}" style="--c:${POLL_COL[i]};--w:${pct}%"><i class="vbar"></i><i class="ltr" style="background:${POLL_COL[i]}">${T('ABCDEF'[i], { fs: 22 })}</i>${T(a, { fs: 24 })}${i === w ? PK('crown', 30) : ''}<span style="margin-left:auto">${T(fmt(v) + ' · ' + pct + '%', { fs: 21 })}</span></div>`; }).join('')}</div>` });
  },
  refreshPoll() { if (this.tab !== 'polls' || this.pg) return; const b = $('#a2-pollbody'); if (!b) return; const live = !!Poll.cur, was = b.dataset.live === '1'; if (live === was && live) { const P = Poll.cur, tot = Math.max(1, Poll.total()); $$('#a2-pollres .a2vote', b).forEach((n, i) => { const pct = Math.round(P.votes[i] / tot * 100); n.style.setProperty('--w', pct + '%'); const sp = n.querySelector('span:last-child'); if (sp) sp.innerHTML = T(fmt(P.votes[i]) + ' votes', { fs: 22 }) + ' ' + T(pct + '%', { fs: 18, tf: 'muted' }); }); const c = $('.a2chip.b .t', b); if (c) setT(c, 'ends in ' + this.fmtT(P.endsAt - Date.now())); return; } const keep = $('#a2-pg').scrollTop; b.innerHTML = this.pollBody(); b.dataset.live = live ? '1' : '0'; $('#a2-pg').scrollTop = keep; },
  snapshotCode() { return { name: ($('#a2-cname') || {}).value || '', uses: ($('#a2-cuses') || {}).value || '', days: ($('#a2-cdays') || {}).value || '' }; },
  playerRows() {
    const q = ($('#a2-pfind')?.value || '').toLowerCase(), L = this.players.filter(p => p.name.toLowerCase().includes(q));
    return L.map(p => `<button class="a2prow ${p.id === this.target ? 'on' : ''}" data-pid="${p.id}">${avatar(p, 50)}<span class="nm">${T(p.name, { fs: 24 })}${T(p.rank + (p.you ? ' · you' : ''), { fs: 17, tf: p.id === this.target ? 'white' : 'muted' })}</span>${this.chip(p.ping + ' ms', 'g')}</button>`).join('') || `<div class="a2empty">${PK('search', 56)}${T('No players found', { fs: 24, tf: 'muted' })}</div>`;
  },
  playerDetail() {
    const A = this, p = A.cur(); if (!p) return `<div class="a2empty" style="margin:auto">${PK('person', 80)}${T('Select a player', { fs: 30, tf: 'muted' })}</div>`;
    const sub = A.st.psub || 0, tiles = [['coin', 'Shillings', fmt(G.cash || 0)], ['voxel/Egg_Moss', 'Eggs banked', `${eggCount()}/30`], ['voxel/Creature_StagBeetle', 'Creatures', '0'], ['misc/rebirth', 'Rebirths', String(G.rebirths || 0)], ['clock', 'Playtime', A.uptime()], ['globe', 'Ping', p.ping + ' ms']];
    const ic = (t, c, icon, key, cats, o = {}) => A.itemCard({ title: t, c, icon, key, cats, ...o });
    const body = [
      `<div class="a2tiles">${tiles.map(([i, l, v]) => `<div class="a2tile">${i.includes('/') ? IMG(i, 'width:52px;height:52px', 'icon') : PK(i, 52)}<div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 32 })}</div></div></div>`).join('')}</div><div class="a2r even">${A.btn('blue', 'Go to', 'tp:to', { icon: 'pin' })}${A.btn('blue', 'Bring', 'tp:bring', { icon: 'home' })}${A.btn('green', 'Heal', 'pl:heal', { icon: 'heart' })}${A.btn('purple', 'Respawn', 'pl:respawn', { icon: 'rotate' })}</div>`,
      `${A.card({ t: 'Give an item', c: 'red', icon: 'gift', fs: 26, body: `${T('Opens the item chooser: creatures, eggs, plants, decor, substrate, backdrops, potions, boosts, Shillings and upgrades.', { fs: 18, tf: 'muted' })}${A.btn('red', 'Choose an item', 'pg:open:all', { icon: 'search', fs: 26 })}` })}${A.heading('Or jump straight to a category', '#ff5a78')}<div class="a2cl">${A2CATS.map(c => `<button class="a2cat" data-a2="pg:open:${c.id}">${IMG(c.icon, 'width:64px;height:64px', 'icon')}${T(c.name, { fs: 22 })}${T(c.items.length + (c.items.length === 1 ? ' item' : ' items'), { fs: 15, tf: 'muted' })}</button>`).join('')}</div>`,
      `<div class="a2r">${A.lbl('Duration')}${A.chips('efd', ['30 sec', '2 min', '10 min', 'Until leave'], 1)}${A.btn('red', 'Clear all', 'fx:clear', { cls: 'sm' })}</div><div class="a2g" style="--cols:3">${A2EFX.slice(0, 9).map(([id, i, n]) => skin('purple', `${IMG(i, 'width:36px;height:36px', 'icon')}${T(n, { fs: 21 })}`, { btn: 1, cls: 'a2btn', attrs: `data-a2="fx:${id}" style="min-width:0"` })).join('')}</div>`,
      A.modPanel(),
      `<div class="a2g">${A.card({ t: 'Move', c: 'emerald', icon: 'person', fs: 24, body: A.tpBtns() })}${A.card({ t: 'Send to an area', c: 'blue', icon: 'pin', fs: 24, body: A.areaBtns() })}</div>`,
    ][sub];
    return `<div class="a2pcard">${avatar(p, 84)}<div style="flex:1;min-width:0">${T(p.name, { fs: 44 })}<div class="a2r" style="margin-top:4px">${A.chip(p.rank.toUpperCase(), 'o')}${p.you ? A.chip('YOU', 'p') : ''}${A.chip('ONLINE', 'g')}</div></div></div>${A.seg('psub', ['Overview', 'Give', 'Effects', 'Moderate', 'Teleport'], sub)}<div class="a2pbody">${body}</div>`;
  },
  // ---------- shell ----------
  def: {
    id: 'admin2', color: 'blue', title: 'ADMIN PANEL - HOME', titleSize: 52, iconHTML: PK('admin', 146), w: 1560, h: 868, left: 180, top: 116, cls: 'a2p',
    head: `<div class="a2hd"><div class="a2pill rank">${PK('shield', 40)}${T('OWNER', { fs: 30, tf: 'white' })}</div><div class="a2pill cnt">${PK('person', 40)}${T('1/60', { fs: 28 })}</div></div>`,
    build() { return `<div class="a2"><div class="a2-side">${A2TABS.map(([id, l, ic, c]) => skin(id === 'home' ? c : 'dark', `${PK(ic, 38)}${T(l, { fs: 26 })}<i class="arr"></i>`, { btn: 1, cls: 'a2tab' + (id === 'home' ? ' on' : ''), attrs: `data-tab="${id}" data-ac="${c}"` })).join('')}</div><div class="a2-main"><div class="a2-page" id="a2-pg"></div></div></div>`; },
    init(n) {
      const A = Admin2;
      n.addEventListener('click', e => {
        if (e.target.closest('[data-pkx]')) return A.closePicker();
        const pi = e.target.closest('[data-pkit]'); if (pi) return A.pickSet(pi.dataset.pkit);
        const pc = e.target.closest('[data-pkcat]'); if (pc) { A.pg.cat = pc.dataset.pkcat; Snd.tick(.6); return A.renderPicker(); }
        const pr = e.target.closest('[data-pkrar]'); if (pr) { A.pg.rar = pr.dataset.pkrar; Snd.tick(.6); return A.renderPicker(); }
        const pb = e.target.closest('[data-pick]'); if (pb) return A.openPicker(pb.dataset.pick, pb.dataset.cats.split(','));
        const tab = e.target.closest('[data-tab]'); if (tab) return A.go(tab.dataset.tab);
        const st = e.target.closest('.a2step button'); if (st) return A.stepClick(st);
        const tg = e.target.closest('[data-tgt]'); if (tg) { const i = A.players.findIndex(p => p.id === A.target), j = (i + +tg.dataset.tgt + A.players.length) % A.players.length; A.target = A.players[j].id; Snd.tick(.6); const h = $('#a2-pg .a2tgt'); if (h) h.outerHTML = A.tgt(); if (A.tab === 'players') { $$('#a2-plist .a2prow').forEach(r => r.classList.toggle('on', r.dataset.pid === A.target)); } return; }
        const cp = e.target.closest('.a2chips .a2cp'); if (cp) { Snd.tick(.6); cp.parentElement.querySelectorAll('.a2cp').forEach(b => b.classList.toggle('on', b === cp)); const id = cp.parentElement.dataset.chips; if (id === 'amt' || id === 'eamt') { const i = $('#a2-' + (id === 'amt' ? 'amt' : 'eco-amt')); if (i) i.value = ''; } if (id === 'cusesp') $('#a2-cuses').value = cp.dataset.lb === 'Unlimited' ? '' : cp.dataset.lb; if (id === 'cexp') $('#a2-cdays').value = ''; return; }
        const rs = e.target.closest('[data-reason]'); if (rs) { const t = $('#a2-reason'); t.value = (t.value ? t.value.replace(/[.\s]+$/, '') + '. ' : '') + rs.dataset.reason; Snd.tick(.7); return; }
        const sg = e.target.closest('.a2seg button'); if (sg) { Snd.tick(.6); const s = sg.parentElement; s.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === sg)); if (s.dataset.seg === 'psub') { A.st.psub = +sg.dataset.v; $('#a2-pdet').innerHTML = A.playerDetail(); } if (s.dataset.seg === 'lf') A.refreshLogs(); return; }
        const sw = e.target.closest('[data-tg]'); if (sw) { sw.classList.toggle('on'); Snd.tick(.7); A.toggle(sw.dataset.tg, sw.classList.contains('on')); return; }
        const sc = e.target.closest('[data-scope]'); if (sc) return A.setScope(sc.dataset.scope);
        const pr2 = e.target.closest('[data-pid]'); if (pr2) { A.target = pr2.dataset.pid; Snd.tick(.7); $$('#a2-plist .a2prow').forEach(r => r.classList.toggle('on', r.dataset.pid === A.target)); $('#a2-pdet').innerHTML = A.playerDetail(); return; }
        const sgn = e.target.closest('[data-sug]'); if (sgn) { const i = $('#a2-cmd'); i.value = sgn.dataset.sug + ' '; i.focus(); $('#a2-sug').innerHTML = A.sugRows(i.value); $('#a2-cmdlist').innerHTML = A.cmdRows(i.value, A.cmdCat); Snd.tick(.7); return; }
        const cc = e.target.closest('[data-cmdcat]'); if (cc) { Snd.tick(.6); $$('#a2-cmdcats .a2rp').forEach(b => b.classList.toggle('on', b === cc)); A.cmdCat = cc.dataset.cmdcat; $('#a2-cmdlist').innerHTML = A.cmdRows($('#a2-cmd').value, A.cmdCat); return; }
        const cr = e.target.closest('[data-cmdrow]'); if (cr) { const i = $('#a2-cmd'); i.value = cr.dataset.cmdrow + ' '; i.focus(); Snd.tick(.7); $('#a2-cmdlist').innerHTML = A.cmdRows(i.value, A.cmdCat || 'All'); return; }
        const a = e.target.closest('[data-a2]'); if (a) A.act(a.dataset.a2, a);
      });
      n.addEventListener('input', e => {
        const id = e.target.id;
        if (id === 'a2-pfind') $('#a2-plist').innerHTML = A.playerRows();
        if (id === 'a2-pksearch') { A.pg.q = e.target.value; A._pkfocus = true; A.renderPicker(); } if (id === 'a2-pgamt') A.pg.amt = e.target.value; if (e.target.dataset.pans !== undefined) A.pollAns[+e.target.dataset.pans] = e.target.value; if (id === 'a2-pq') A.pollQ = e.target.value; if (id === 'a2-pcustom') { const v = e.target.value.replace(/[^\d]/g, ''); e.target.value = v; if (v) $$('#a2-pg [data-chips="pdur"] .a2cp').forEach(b => b.classList.remove('on')); }
        if (e.target.dataset.rwamt) A.rewards.find(r => r.key === e.target.dataset.rwamt).amt = e.target.value; if (['a2-amt', 'a2-eco-amt', 'a2-cuses', 'a2-eco-reb', 'a2-cdays'].includes(id)) { const v = e.target.value.replace(/[^\d]/g, ''); e.target.value = v ? Number(v).toLocaleString('en-US') : ''; if (id === 'a2-amt') $$('#a2-pg [data-chips="amt"] .a2cp').forEach(b => b.classList.remove('on')); if (id === 'a2-eco-amt') $$('#a2-pg [data-chips="eamt"] .a2cp').forEach(b => b.classList.remove('on')); if (id === 'a2-cuses') $$('#a2-pg [data-chips="cusesp"] .a2cp').forEach(b => b.classList.toggle('on', b.dataset.lb === e.target.value || (!e.target.value && b.dataset.lb === 'Unlimited'))); if (id === 'a2-cdays' && v) $$('#a2-pg [data-chips="cexp"] .a2cp').forEach(b => b.classList.remove('on')); }
        if (id === 'a2-cname') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (id === 'a2-tod') { const h = +e.target.value; setT($('#a2-todv .t'), String(h % 24).padStart(2, '0') + ':00'); }
        if (id === 'a2-cmd') { A.cmdI = A.cmdHist.length; $('#a2-sug').innerHTML = A.sugRows(e.target.value); $('#a2-cmdlist').innerHTML = A.cmdRows(e.target.value, A.cmdCat || 'All'); }
      });
      n.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'a2-msg') A.act('send', n.querySelector('[data-a2="send"]')); if (e.key === 'Escape' && A.pg) { e.stopPropagation(); A.closePicker(); } if (e.target.id === 'a2-cmd') A.cmdKey(e); if (e.key === 'Enter' && e.target.id === 'a2-pgamt') A.act('pg:' + (A.pg.mode === 'reward' ? 'reward' : 'give'), $('#a2-pgbar .a2btn')); }, true);
    },
    onOpen() { Admin2.go(Admin2.tab, true); Admin2.tick = setInterval(() => Admin2.live(), 1000); $('#btn-admin')?.classList.add('sel'); },
    onClose() { clearInterval(Admin2.tick); Admin2.pg = null; $('#btn-admin')?.classList.remove('sel'); },
  },
  go(id, force) {
    if (id === this.tab && !force) return; this.tab = id; Snd.click(); this.pg = null;
    $$('#p-admin2 .a2tab').forEach(t => { const on = t.dataset.tab === id; t.classList.toggle('on', on); t.classList.toggle('dark', !on); if (on) t.classList.add(t.dataset.ac); else t.classList.remove(t.dataset.ac); });
    const def = A2TABS.find(t => t[0] === id), pg = $('#a2-pg'); pg.innerHTML = this.pages[id](); pg.scrollTop = 0; pg.style.animation = 'none'; void pg.offsetWidth; pg.style.animation = '';
    const tt = $('#p-admin2 .ttl .t'); if (tt) setT(tt, 'ADMIN PANEL - ' + def[1].toUpperCase());
    this.count(); this.syncEv();
  },
  count() { const n = `${this.players.length}/60`, h = $('#p-admin2 .a2pill.cnt .t'); if (h) setT(h, n); const m = $('#a2s-pl .t'); if (m) setT(m, n); const c = $('#a2-pn'); if (c) c.innerHTML = this.chip(`${this.players.length} / 60`, 'b'); },
  remove(p) { this.players = this.players.filter(x => x !== p); if (this.target === p.id) this.target = 'you'; this.count(); const l = $('#a2-plist'); if (l) l.innerHTML = this.playerRows(); const d = $('#a2-pdet'); if (d) d.innerHTML = this.playerDetail(); },
  stepClick(btn) {
    const s = btn.parentElement, o = JSON.parse(s.dataset.o), d = btn.classList.contains('nx') ? 1 : -1; let i = (+s.dataset.i + d + o.length) % o.length;
    s.dataset.i = i; const v = s.querySelector('.v'); v.textContent = o[i]; v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); Snd.tick(.5 + .1 * d);
  },
  val(id) { const s = $(`#p-admin2 [data-step="${id}"]`); if (s) return JSON.parse(s.dataset.o)[+s.dataset.i]; const c = $(`#p-admin2 [data-chips="${id}"] .on`); return c ? c.dataset.lb : ''; },
  setScope(s) { if (s === this.scope) return; this.scope = s; Snd.tick(.6); if (this.tab === 'events' || this.tab === 'announce') { const keep = $('#a2-pg').scrollTop; this.go(this.tab, true); $('#a2-pg').scrollTop = keep; } },
  syncEv() { Object.keys(this.ev).forEach(id => this.paintEv(id)); },
  paintEv(id) { const c = $('#a2ev-' + id), s = $('#a2evs-' + id); if (!c || !s) return; const e = this.ev[id]; c.classList.toggle('act', !!e); setT(s.querySelector('.t'), e ? this.fmtT(e.end - Date.now()) : 'INACTIVE'); const pr = $('#a2evp-' + id); if (pr && e) pr.style.transform = `scaleX(${Math.max(0, (e.end - Date.now()) / e.len)})`; },
  fmtT(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  live() {
    const set = (id, v) => { const n = $('#' + id + ' .t'); if (n) setT(n, v); }; set('a2s-up', this.uptime()); const now = Date.now();
    for (const id of Object.keys(this.ev)) { if (this.ev[id].end <= now) { delete this.ev[id]; this.addLog('event', 'Event ended: ' + (A2EV.find(e => e[0] === id) || [])[2]); } this.paintEv(id); }
    set('a2s-ev', `${Object.keys(this.ev).length} active`);
  },
  addLog(k, m) { this.log.unshift({ k, m, t: this.now() }); const a = $('#a2-act'); if (a) a.innerHTML = this.logRows(8); if (this.tab === 'logs') this.refreshLogs(); const ml = $('#a2-modlog'); if (ml) ml.innerHTML = this.logRows(8, 'mod'); },
  refreshLogs() { const f = $('#p-admin2 [data-seg="lf"] .on')?.dataset.v | 0, key = [null, 'join', ['event', 'give', 'admin', 'tp', 'msg', 'server'], 'mod', 'eco'][f], l = $('#a2-logs'); if (!l) return; const keep = this.log; if (key) this.log = keep.filter(r => [].concat(key).includes(r.k)); l.innerHTML = this.logRows(80); this.log = keep; },
  say(msg, icon, kind = 'ok', sub = 'Admin Panel') { Notify.toast({ kind, title: msg, sub, icon, key: 'a2' + msg, dur: 2600 }); },
  toggle(id, on) {
    if (id === 'xmas') return Xmas.set(on);
    if (id === 'open') { this.serverOpen = on; this.addLog('server', on ? 'Server opened' : 'Server closed'); const h = $('#a2-hero'); if (h) { h.classList.toggle('closed', !on); setT($('#a2-svt .t'), on ? 'OPEN' : 'CLOSED'); } this.say(on ? 'Server opened' : 'Server closed', 'pk/globe'); }
    if (id === 'lock') { this.locked = on; this.addLog('server', on ? 'Server locked (admins only)' : 'Server unlocked'); this.say(on ? 'Admins only' : 'Server unlocked', 'pk/lock'); }
    if (id === 'slow') S.speed = on ? .5 : 1;
    if (id === 'customonly') { this.customOnly = on; const i = $('#a2-cmd'); $('#a2-cmdlist').innerHTML = this.cmdRows(i ? i.value : '', this.cmdCat); if (i) $('#a2-sug').innerHTML = this.sugRows(i.value); }
  },
  confirm(btn, run) {
    if (!btn.classList.contains('sure')) return run();
    if (btn.classList.contains('arm')) { btn.classList.remove('arm'); clearTimeout(btn._t); setT(btn.querySelector('.t'), btn.dataset.lbl); return run(); }
    btn.dataset.lbl = btn.querySelector('.t .f').textContent; btn.classList.add('arm'); setT(btn.querySelector('.t'), 'Sure?'); Snd.error();
    btn._t = setTimeout(() => { btn.classList.remove('arm'); setT(btn.querySelector('.t'), btn.dataset.lbl); }, 2500 / S.speed);
  },
  need(id) { const i = $('#a2-' + id); if (i && !i.value.trim()) { Snd.error(); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); i.focus(); this.say('Fill in the highlighted field', 'pk/warn', 'tank'); return false; } return true; },
  qty(key) { return parseInt((this.val('q-' + key) || 'x1').slice(1)) || 1; },
  act(a, btn) {
    const [k, v, w] = a.split(':'), p = this.cur(), pn = p ? p.name : 'nobody', pop = () => { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); };
    const done = (msg, tag = 'admin', icon) => { pop(); Snd.buy(); this.addLog(tag, msg); this.say(msg, icon); };
    const err = m => { Snd.error(); this.say(m, 'pk/warn', 'tank'); };
    if (k === 'go') { Snd.click(); return this.go(v, true); }
    if (k === 'wx') { pop(); Theme.set(v); $$('#p-admin2 [data-wx]').forEach(b => b.classList.toggle('on', b.dataset.wx === v)); return this.addLog('admin', 'Weather: ' + THEMES[v].name); }
    if (k === 'tod') { if (v === 'normal') { Theme.set('day'); $$('#p-admin2 [data-wx]').forEach(b => b.classList.toggle('on', b.dataset.wx === 'day')); $('#a2-tod').value = 12; setT($('#a2-todv .t'), '12:00'); return done('Weather and time reset to normal', 'admin', 'pk/ev_day'); } const h = +v; $('#a2-tod').value = h; setT($('#a2-todv .t'), String(h).padStart(2, '0') + ':00'); Snd.tick(.7); return this.addLog('admin', `Time of day set to ${String(h).padStart(2, '0')}:00`); }
    if (k === 'q') {
      if (v === 'restock') { G.keeperEnds = Date.now() + 600; return done('Keeper restocked', 'admin', 'pk/cart'); }
      if (v === 'healall') return done('Healed all players', 'admin', 'pk/heart');
      if (v === 'luck') return this.act('evstart:luck', btn);
      if (v === 'stopall') { Object.keys(this.ev).forEach(id => { delete this.ev[id]; this.paintEv(id); }); this.live(); return done('Stopped all events', 'event', 'pk/close'); }
    }
    if (k === 'evstart') { const e = A2EV.find(x => x[0] === v), m = e[5] ? this.val('evm-' + v) : '', d = this.val('evd-' + v) || '15 min', mins = d.startsWith('1 hour') ? 60 : parseInt(d) || 15;
      this.ev[v] = { end: Date.now() + mins * 60000, len: mins * 60000 }; this.paintEv(v); this.live(); pop(); Snd.buy(); const title = e[2].replace(/^x /, '') + (m ? ' ' + m : '');
      this.addLog('event', `Started ${title} · ${d}` + (this.scope === 'global' ? ' (global)' : ' (this server)'));
      Notify.event({ label: this.scope === 'global' ? 'Global event' : 'Server event', icon: e[1], title, sub: d + (this.scope === 'global' ? ' · every server' : ' · this server'), c: this.scope === 'global' ? 'purple' : 'green' }); return; }
    if (k === 'evstop') { if (!this.ev[v]) return err('That event is not running'); delete this.ev[v]; this.paintEv(v); this.live(); return done('Stopped ' + A2EV.find(x => x[0] === v)[2].replace(/^x /, ''), 'event', 'pk/close'); }
    if (k === 'give') {
      if (v === 'cash') { const raw = $('#a2-amt')?.value.replace(/\D/g, ''), pre = this.val('amt'), mult = { K: 1e3, M: 1e6 }, n = Number(raw) || (pre ? parseFloat(pre) * mult[pre.slice(-1)] : 0); if (!n) return err('Type or pick an amount'); if (p?.you) Cash.add(n); return done(`Gave ${fmt(n)} Shillings to ${pn}`, 'give', 'voxel/Shilling'); }
      if (v === 'item') { const key = w, cats = $(`#p-admin2 [data-pick="${key}"]`)?.dataset.cats.split(',') || A2CATS.map(c => c.id), it = this.item(key, cats), q = this.qty(key); if (it.cat === 'egg' && p?.you) { const eg = EGGS.find(e => e.name === it.name); if (eg) { G.eggs[eg.id] = (G.eggs[eg.id] || 0) + q; HUD.setEggs(eggCount()); } }
        pop(); Snd.buy(); const msg = `Gave ${q > 1 ? q + ' ' : ''}${it.name} to ${pn}`; this.addLog('give', msg); return Notify.toast({ kind: 'gift', title: msg, sub: RNAME[it.rar] + ' · Admin Panel', icon: it.icon, key: 'a2g' + msg }); }
    }
    if (k === 'eco') {
      const raw = Number(($('#a2-eco-amt')?.value || '').replace(/\D/g, '')), pre = this.val('eamt'), n = raw || (pre ? parseFloat(pre) * ({ K: 1e3, M: 1e6 }[pre.slice(-1)]) : 0);
      if (['give', 'take', 'set'].includes(v)) { if (!n) return err('Type or pick an amount'); if (p?.you && v === 'give') Cash.add(n); return done(`${{ give: 'Gave', take: 'Took', set: 'Set' }[v]} ${fmt(n)} Shillings ${v === 'give' ? 'to' : v === 'take' ? 'from' : 'for'} ${pn}`, 'eco', 'voxel/Shilling'); }
      if (v === 'income') return done(`Income ${this.val('inc')} for ${pn}`, 'eco', 'pk/lightning'); if (v === 'incres') return done(`Income reset to x1 for ${pn}`, 'eco', 'pk/lightning'); if (v === 'increset') return done(`Income reset to x1 for ${pn}`, 'eco', 'pk/lightning');
      if (v === 'setreb') return done(`Rebirths set to ${$('#a2-eco-reb').value || this.val('reb')} for ${pn}`, 'eco', 'misc/rebirth'); if (v === 'rebirth') return done(`Rebirthed ${pn}`, 'eco', 'misc/rebirth');
      if (v === 'upg') return done(`${this.val('upg')} set to ${this.val('upl')} for ${pn}`, 'eco', 'misc/upgrade'); if (v === 'stock') return done('Added Keeper stock', 'eco', 'pk/cart'); if (v === 'streak') return done('Daily streak reset', 'eco', 'pk/calendar');
    }
    if (k === 'fx') { if (v === 'clear') return done(`Cleared effects on ${pn}`, 'admin', 'pk/close'); const f = A2EFX.find(x => x[0] === v); return done(`${f[2]} on ${pn} · ${this.val('efd')}`, 'admin', f[1]); }
    if (k === 'fxoff') return done(`Removed ${(A2EFX.find(x => x[0] === v) || [])[2]} from ${pn}`, 'admin', 'pk/close');
    if (k === 'pl') return done(`${v === 'heal' ? 'Healed' : 'Respawned'} ${pn}`, 'admin', v === 'heal' ? 'pk/heart' : 'pk/rotate');
    if (k === 'mod') {
      if (p?.you && v !== 'unmute' && v !== 'unjail') return err("You can't do that to yourself");
      return this.confirm(btn, () => { const why = $('#a2-reason')?.value.trim(); const dur = v === 'mute' ? ' ' + this.val('mutet') : v === 'ban' ? ' (' + this.val('bant') + ')' : '';
        if (['kick', 'ban'].includes(v) && p && !p.you) this.remove(p);
        done(`${{ warn: 'Warned', mute: 'Muted', unmute: 'Unmuted', jail: 'Jailed', unjail: 'Released', kick: 'Kicked', ban: 'Banned', wipe: 'Wiped data of' }[v]} ${pn}${dur}${why ? ' · ' + why : ''}`, 'mod', 'pk/shield'); });
    }
    if (k === 'tp') { if (p?.you && v !== 'all') return err('Pick another player first'); return done(v === 'to' ? 'Teleported to ' + pn : v === 'bring' ? `Brought ${pn} to you` : v === 'all' ? 'Brought everyone to you' : `Swapped places with ${pn}`, 'tp', 'pk/pin'); }
    if (k === 'area') { pop(); this.addLog('tp', `Sent ${pn} to ${AREAS[v].name}`); if (p?.you) { Panels.close(true); return Teleport.go(v); } return this.say(`Sent ${pn} to ${AREAS[v].name}`, AREAS[v].icon); }
    if (k === 'send') { if (!this.need('msg')) return; const i = $('#a2-msg'), msg = i.value.trim(); i.value = ''; const g = this.scope === 'global'; pop(); Snd.buy(); this.addLog('msg', msg);
      Notify.chat({ name: this.me().name, msg, scope: g ? 'global' : 'server' }); const b = $('#a2-bc'); if (b) { if (b.querySelector('.empty')) b.innerHTML = ''; b.insertAdjacentHTML('afterbegin', `<div class="a2lr"><div class="tm">${T(this.now(), { fs: 17, tf: 'muted' })}</div><div class="tg">${this.chip(g ? 'GLOBAL' : 'SERVER', g ? 'p' : 'g')}</div>${T(msg, { fs: 21, tf: 'cream' })}</div>`); } return; }
    if (k === 'poll') {
      if (v === 'addans') { if (this.pollAns.length >= 6) return err('Six answers is the maximum'); this.pollAns.push(''); $('#a2-pans').innerHTML = this.pollAnsRows(); return Snd.tick(.7); }
      if (v === 'delans') { this.pollAns.splice(+w, 1); $('#a2-pans').innerHTML = this.pollAnsRows(); return Snd.close(); }
      if (v === 'end') { if (!Poll.cur) return; Poll.end(); this.refreshPoll(); return done('Poll ended', 'admin', 'pk/check'); }
      if (v === 'start') {
        if (!this.need('pq')) return; const q = $('#a2-pq').value.trim(), ans = this.pollAns.map(x => x.trim()).filter(Boolean);
        if (ans.length < 2) { Snd.error(); $$('#a2-pans .ainput').slice(0, 2).forEach(i => { if (!i.value.trim()) { i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); } }); return err('Type at least two answers'); }
        const cu = parseInt(($('#a2-pcustom') || {}).value || ''), pre = this.val('pdur'), mins = cu || (pre === '1 hour' ? 60 : parseInt(pre) || 5); if (!mins || mins > 1440) return err('Duration must be 1 to 1440 minutes');
        Poll.start({ q, answers: ans, minutes: mins }); this.pollAns = ['', '']; this.pollQ = ''; this.refreshPoll(); return done(`Poll started: ${q} (${mins} min)`, 'admin', 'pk/check');
      }
    }
    if (k === 'pg') {
      if (v === 'open') return this.openPicker('pgive', A2CATS.map(c => c.id), 'give', w === 'all' ? undefined : w);
      const P = this.pg; if (!P || !P.sel) return err('Pick an item first');
      const r = this.parseAmt($('#a2-pgamt') ? $('#a2-pgamt').value : P.amt, P.sel); if (r.err) { const i = $('#a2-pgamt'); if (i) { i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); i.focus(); } return err(r.err); }
      const it = P.sel, what = r.max ? `${it.name} (max)` : it.cat === 'upgrade' ? `${it.name} Lv ${r.n}` : `${r.label} ${it.name}`;
      if (v === 'reward') { const key = 'rw' + this.rwN++; this.sel[key] = it; this.rewards.push({ key, amt: String($('#a2-pgamt').value || '').trim() }); Snd.buy(); const d = this.codeDraft; this.closePicker(true); if (d) { $('#a2-cname').value = d.name; $('#a2-cuses').value = d.uses; $('#a2-cdays').value = d.days; this.codeDraft = null; } return this.say('Reward added: ' + what, it.icon); }
      const all = v === 'giveall', who = all ? `everyone (${this.players.length})` : pn;
      if (!all && it.cat === 'egg' && p && p.you) { const eg = EGGS.find(e => e.name === it.name); if (eg && r.n > 0 && isFinite(r.n)) { G.eggs[eg.id] = (G.eggs[eg.id] || 0) + Math.min(r.n, 30); HUD.setEggs(eggCount()); } }
      if (it.cat === 'shillings' && (all || (p && p.you)) && isFinite(r.n) && r.n > 0) Cash.add(r.n);
      Snd.buy(); const msg = `${r.n < 0 ? 'Took' : 'Gave'} ${what.replace('-', '')} ${r.n < 0 ? 'from' : 'to'} ${who}`; this.addLog(it.cat === 'shillings' ? 'eco' : 'give', msg); return Notify.toast({ kind: r.n < 0 ? 'tank' : 'gift', title: msg, sub: RNAME[it.rar] + ' · Admin Panel', icon: it.icon, key: 'a2g' + msg });
    }
    if (k === 'code') {
      if (v === 'addrw') { this.codeDraft = this.snapshotCode(); return this.openPicker('rwnew', A2CATS.map(c => c.id), 'reward'); }
      if (v === 'delrw') { this.rewards = this.rewards.filter(r => r.key !== w); $('#a2-rw').innerHTML = this.rwRows(); return Snd.close(); }
      if (v === 'new') { if (!this.need('cname')) return; const rws = []; for (const r of this.rewards) { const it = this.item(r.key, A2CATS.map(c => c.id)), pa = this.parseAmt(r.amt, it); if (pa.err) return err(pa.err); rws.push({ it, label: pa.label }); }
        const n = $('#a2-cname').value, days = $('#a2-cdays').value, exp = days ? days + ' days' : this.val('cexp'), mx = $('#a2-cuses').value || 'Unlimited'; this.codes.unshift([n, rws.map(r => [r.it.cat, a2cat(r.it.cat).items.findIndex(x => x.id === r.it.id), r.label]), exp, '0 / ' + (mx === 'Unlimited' ? '∞' : mx)]);
        $('#a2-codes').insertAdjacentHTML('afterbegin', this.codeRow(...this.codes[0])); $('#a2-cname').value = ''; return done(`Created code ${n} (${rws.length} reward${rws.length > 1 ? 's' : ''})`, 'admin', 'pk/codes'); }
      if (v === 'del') { const row = $(`#a2-codes [data-code="${w}"]`); if (row) row.remove(); this.codes = this.codes.filter(c => c[0] !== w); return done('Deleted code ' + w, 'admin', 'pk/trash'); }
    }
    if (k === 'srv') {
      if (v === 'restart') return done(`Restart announced (${this.val('rst')})`, 'server', 'pk/rotate'); if (v === 'cancel') return done('Restart cancelled', 'server', 'pk/close');
      return this.confirm(btn, () => done(v === 'kickall' ? 'Kicked everyone else' : 'Shutting down server', 'server', 'pk/skull'));
    }
    if (k === 'log') { this.log = []; this.refreshLogs(); return Snd.close(); }
    if (k === 'dev') { Snd.click();
      if (v === 'day') Daily.nextDay(); if (v === 'inc') { Panels.close(true); Incubators.show(); } if (v === 'clear') Notify.live.slice().forEach(r => r.close()); if (v === 'toast') Notify.toast({ kind: 'info', title: 'Test notification', sub: 'Admin dev tools' });
      if (v === 'welcome' && typeof Welcome !== 'undefined') Welcome.show && Welcome.show(); if (v === 'reset') this.say('Your data was reset (preview)', 'pk/trash', 'info'); return; }
    if (k === 'cmd') return this.run($('#a2-cmd').value);
  },
  // ---------- CMDR ----------
  run(line) {
    line = (line || '').trim().replace(/^\//, ''); const out = $('#a2-term'); if (!out || !line) return;
    if (this.cmdHist[this.cmdHist.length - 1] !== line) this.cmdHist.push(line); this.cmdI = this.cmdHist.length;
    const w = line.split(/\s+/), two = (w[0] + ' ' + (w[1] || '')).toLowerCase(), def = A2CMDS.find(c => c[0] === two) || A2CMDS.find(c => c[0] === w[0].toLowerCase());
    const P = (t, cls = '') => `<div class="${cls}">${esc(t)}</div>`, tg = n => this.players.find(p => p.name.toLowerCase() === (n || '').toLowerCase()) || null;
    const args = w.slice(def ? def[0].split(' ').length : 1), need = def ? (def[1].match(/<[^>]+>/g) || []).length : 0, num = s => parseFloat(String(s || '').replace(/[^\d.]/g, '')) || 0;
    let res = '', er = false, clear = false;
    if (!def) { const sub = (a, b) => { let i = 0; for (const ch of b) if (ch === a[i]) i++; return i === a.length; }, q0 = w[0].toLowerCase(), guess = A2CMDS.filter(c => c[0].includes(q0) || q0.includes(c[0].split(' ')[0]) || sub(q0, c[0])).slice(0, 3).map(c => '/' + c[0]); res = `Unknown command "${w[0]}".` + (guess.length ? ` Did you mean ${guess.join(', ')}?` : ' Type help for the list.'); er = true; }
    else if (args.length < need) { res = `Missing argument. Usage: /${def[0]} ${def[1]}`; er = true; }
    else {
      const c = def[0];
      if (c === 'give cash' || c === 'take cash' || c === 'setcash') { const r = this.parseAmt(args[0], { cat: 'shillings' }); if (r.err) { res = r.err; er = true; } else { if (c === 'give cash' && isFinite(r.n)) Cash.add(Math.abs(r.n)); res = `${c === 'give cash' ? 'Gave' : c === 'take cash' ? 'Took' : 'Set'} ${r.label} Shillings`; } }
      else if (c === 'give egg') { const eg = EGGS.find(e => e.name.toLowerCase().startsWith(args.join(' ').toLowerCase().split(' ')[0])); if (eg) { G.eggs[eg.id] = (G.eggs[eg.id] || 0) + 1; HUD.setEggs(eggCount()); res = `Gave a ${eg.name}`; } else { res = 'Unknown egg. Try: ' + EGGS.map(e => e.id).join(', '); er = true; } }
      else if (c === 'event' || c === 'luck') { const id = c === 'luck' ? 'luck' : (A2EV.find(e => e[0].startsWith(args[0].toLowerCase())) || [])[0]; if (!id) { res = 'Unknown event. Try: ' + A2EV.map(e => e[0]).join(', '); er = true; } else { this.ev[id] = { end: Date.now() + 15 * 60000, len: 15 * 60000 }; this.live(); res = 'Started ' + id + ' for 15 minutes'; } }
      else if (c === 'stopevents') { this.ev = {}; this.live(); res = 'Stopped all events'; }
      else if (c === 'weather') { if (THEMES[args[0]]) { Theme.set(args[0]); res = 'Weather: ' + THEMES[args[0]].name; } else { res = 'Unknown weather. Try: ' + Object.keys(THEMES).join(', '); er = true; } }
      else if (c === 'tp' || c === 'to') { if (AREAS[args[0]]) { Panels.close(true); Teleport.go(args[0]); res = 'Teleporting to ' + AREAS[args[0]].name; } else if (c === 'to' && tg(args[0])) res = 'Teleported to ' + tg(args[0]).name; else { res = 'Unknown target. Areas: ' + Object.keys(AREAS).join(', '); er = true; } }
      else if (c === 'announce') { Notify.chat({ name: this.me().name, msg: args.join(' '), scope: 'server' }); res = 'Sent'; }
      else if (c === 'restock') { G.keeperEnds = Date.now() + 600; res = 'Keeper restocked'; }
      else if (c === 'players') res = this.players.map(p => `${p.name} (${p.rank}, ${p.ping} ms)`).join('\n');
      else if (c === 'uptime') res = 'Server uptime: ' + this.uptime();
      else if (c === 'speed') { const n = num(args[0]); if (n < 0 || n > 2000) { res = 'Speed must be 0 to 2000'; er = true; } else { WS.set(n); res = `WalkSpeed set to ${n}`; } }
      else if (c === 'poll') { this.go('polls'); res = 'Opened the Polls tab'; }
      else if (c === 'confetti') { FX.confetti(960, 400, ['#ff3b4e', '#3fbf5a', '#ffd54a', '#47d2ff'], 50, 260, .9); res = 'Pop!'; }
      else if (c === 'echo') res = args.join(' ');
      else if (c === 'math') { const [a2, op, b2] = [num(args[0]), args[1], num(args[2])], v = { '+': a2 + b2, '-': a2 - b2, '*': a2 * b2, '/': b2 ? a2 / b2 : NaN }[op]; res = v === undefined || isNaN(v) ? 'Use: /math <a> <+ - * /> <b>' : String(v); er = v === undefined || isNaN(v); }
      else if (c === 'history') res = this.cmdHist.map((h, i) => `${i + 1}  ${h}`).join('\n');
      else if (c === 'hide') { this.go('home'); res = null; }
      else if (c === 'clear') { clear = true; }
      else if (c === 'help') { const d = args[0] && A2CMDS.find(x => x[0] === args[0].toLowerCase().replace(/^\//, '')); res = d ? `/${d[0]} ${d[1]}  -  ${d[2]}` : `${A2CMDS.length} commands. Type a name to see it, or /help <command>.`; }
      else if (['heal', 'respawn', 'kill', 'warn', 'mute', 'kick', 'ban', 'jail', 'bring', 'teleport'].includes(c)) { const t = ['heal', 'respawn'].includes(c) && !args[0] ? this.me() : tg(args[0]); if (!t) { res = `No player named "${args[0] || ''}". Try /players`; er = true; } else if (t.you && ['warn', 'mute', 'kick', 'ban', 'jail', 'kill'].includes(c)) { res = "You can't do that to yourself"; er = true; } else res = `${c} ${t.name}: done`; }
      else res = `/${c} ${args.join(' ')}: done (preview)`;
    }
    out.insertAdjacentHTML('beforeend', P('> ' + line, 'in')); this.addLog('admin', 'CMDR: ' + line);
    if (clear) { out.innerHTML = ''; this.termHist = ''; } else if (res) out.insertAdjacentHTML('beforeend', res.split('\n').map(l => P(l, er ? 'er' : '')).join(''));
    if (er) Snd.error(); if (!clear) this.termHist = out.innerHTML.replace(/^<div class="dim">[^<]*<\/div>/, ''); out.scrollTop = out.scrollHeight;
    const i = $('#a2-cmd'); if (i) { i.value = ''; i.focus(); $('#a2-sug').innerHTML = ''; $('#a2-cmdlist').innerHTML = this.cmdRows('', this.cmdCat); }
  },
};
const A_ = k => A(k);
Panels.register(Admin2.def);
Admin2.sel.rw0 = a2cat('shillings').items[0];
Bus.on('poll', () => Admin2.refreshPoll());
Admin2.log.unshift({ k: 'join', m: Admin2.me().name + ' joined [Owner]', t: Admin2.now() }, { k: 'server', m: 'Server started', t: Admin2.now() });
