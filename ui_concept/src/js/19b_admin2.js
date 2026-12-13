'use strict';
// ====================================================================================================
// BETA ADMIN PANEL (admin2): one window, a full left sidebar of tabs, every tool inside the window (no side panel).
//   Home      welcome + live status cards + quick actions + recent activity
//   Players   the server's players INSIDE the window, with everything you can do to the selected one
//   Events / Weather / Give / Economy / Effects / Moderation / Teleport / Announce / Polls / Codes / Server / Logs / CMDR / Dev Tools
// Values that would be dropdowns are steppers (< value >) so they translate 1:1 to Roblox buttons.
// Roblox: AdminPanel2 ScreenGui (admins only, checked on the SERVER). Every action = one RemoteEvent request that the
//   server validates (rank, target, limits) and then logs. Tab = TextButton; page = ScrollingFrame; stepper = two buttons + label.
// ====================================================================================================
const A2TABS = [
  ['home', 'Home', 'home', 'blue', 'Server overview'], ['players', 'Players', 'person', 'green', 'Everything you can do to a player'], ['events', 'Events', 'lightning', 'orange', 'Timed boosts and seasonal events'],
  ['weather', 'Weather', 'ev_snow', 'blue', 'Sky, weather and time of day'], ['give', 'Give', 'gift', 'red', 'Shillings, eggs, creatures, items'], ['economy', 'Economy', 'coin', 'gold', 'Money, income and rebirths'],
  ['effects', 'Effects', 'star', 'purple', 'Fun player effects'], ['mod', 'Moderation', 'shield', 'red', 'Warn, mute, kick, ban'], ['tp', 'Teleport', 'pin', 'emerald', 'Move players around'],
  ['announce', 'Announce', 'megaphone', 'orange', 'Chat banners and popups'], ['polls', 'Polls', 'check', 'blue', 'Ask the server a question'], ['codes', 'Codes', 'codes', 'purple', 'Redeem codes'],
  ['server', 'Server', 'globe', 'green', 'Status, lock and shutdown'], ['logs', 'Logs', 'clock', 'gray', 'Everything that happened'], ['cmdr', 'CMDR', 'send', 'dark', 'Command console'], ['dev', 'Dev Tools', 'settings', 'blue', 'Test and debug'],
];
const A2EV = [   // [id, icon, title, blurb, colour, steppers]
  ['money', 'pk/coin', 'x MONEY', 'All earnings on the server.', 'orange', ['x1.5', 'x2', 'x3', 'x5']], ['luck', 'voxel/Clover_Tier1', 'x LUCK', 'Egg luck for everyone.', 'green', ['x2', 'x3', 'x5']],
  ['hatch', 'pk/skip', 'x HATCH SPEED', 'Incubators finish faster.', 'blue', ['x1.5', 'x2', 'x4']], ['bio', 'pk/leaf', 'x GROWTH', 'Bioactivity fills faster.', 'emerald', ['x2', 'x3']],
  ['bloom', 'voxel/Event_Blossom', 'BLOOM HOUR', 'Plants bloom, rare creatures wander in.', 'red', ['Normal']], ['snowsprint', 'voxel/Event_Snowfall', 'SNOWSTORM SPRINT', 'Snow falls and everyone runs faster.', 'blue', ['Normal']],
  ['clearance', 'pk/cart', "KEEPER'S CLEARANCE", 'Every Keeper item is cheaper.', 'purple', ['-20%', '-35%', '-50%']], ['fair', 'pk/star', 'TERRARIUM FAIR', 'The weekly fair: bonus rewards.', 'gold', ['Normal']],
];
const A2EFX = [['speed', 'pk/lightning', 'Speed Boost'], ['jump', 'pk/skip', 'Jump Boost'], ['giant', 'pk/person', 'Giant'], ['tiny', 'pk/person', 'Tiny'], ['invis', 'pk/question', 'Invisible'], ['glow', 'pk/star', 'Glow'],
  ['fly', 'pk/send', 'Fly'], ['freeze', 'pk/ev_snow', 'Freeze'], ['luck', 'voxel/Clover_Tier1', 'Luck Aura'], ['income', 'pk/coin', 'Income Aura'], ['sparkle', 'pk/star', 'Sparkles'], ['confetti', 'pk/gift', 'Confetti Trail']];
const Admin2 = {
  tab: 'home', scope: 'global', target: 'you', t0: Date.now(), open: true, ev: {}, log: [], serverOpen: true, locked: false, st: {},
  players: [{ id: 'you', name: '0ssxvq0YT', rank: 'Owner', c: '#7c4dff', you: true, ping: 38 }],
  me() { return this.players[0]; },
  // test sidebar only: preview the layout with a few other players (in Roblox this list is Players:GetPlayers())
  sample() {
    const demo = ['Mossy_Mia', 'BugCatcher77', 'FernFan', 'Dusk_Rider'];
    if (this.players.length > 1) this.players = this.players.slice(0, 1);
    else demo.forEach((n, i) => this.players.push({ id: 'd' + i, name: n, rank: ['Player', 'VIP', 'Player', 'Moderator'][i], c: ['#e5287c', '#33a8ff', '#39b742', '#ff8a1a'][i], ping: [52, 71, 33, 90][i] }));
    if (!this.players.find(p => p.id === this.target)) this.target = 'you';
    this.go(this.tab, true);
  },
  // ---------- tiny view helpers ----------
  btn: (c, label, act, o = {}) => skin(c, `${o.icon ? PK(o.icon, o.is || 32) : ''}${T(label, { fs: o.fs || 24 })}`, { btn: 1, cls: 'a2btn ' + (o.cls || ''), attrs: `data-a2="${act}"${o.id ? ` id="${o.id}"` : ''}` }),
  step: (id, opts, i = 0) => `<div class="a2step" data-step="${id}" data-i="${i}" data-o='${JSON.stringify(opts).replace(/'/g, '&#39;')}'><button class="pv" aria-label="previous"></button><div class="v">${esc(opts[i])}</div><button class="nx" aria-label="next"></button></div>`,
  seg: (id, opts, i = 0, cls = '') => `<div class="a2seg ${cls}" data-seg="${id}">${opts.map((o, k) => `<button class="${k === i ? 'on' : ''}" data-v="${k}">${typeof o === 'string' ? T(o, { fs: 20 }) : o[0]}</button>`).join('')}</div>`,
  tg: (id, on) => `<button class="a2tg ${on ? 'on' : ''}" data-tg="${id}" aria-label="toggle"></button>`,
  inp: (id, ph, cls = '') => `<input class="ainput ${cls}" id="a2-${id}" placeholder="${ph}" spellcheck="false" autocomplete="off" maxlength="120">`,
  lbl: (t, fs = 20) => `<div class="lbl">${T(t, { fs, tf: 'muted' })}</div>`,
  row: (label, ctl, cls = '') => `<div class="a2r ${cls}">${label ? `<div class="lbl">${T(label, { fs: 22, tf: 'cream' })}</div>` : ''}${ctl}</div>`,
  card(o) { return `<div class="a2c ${o.cls || ''} ${o.c || 'blue'}" ${o.id ? `id="${o.id}"` : ''} ${o.span ? `style="grid-column:span ${o.span}"` : ''}><div class="a2c-h">${o.icon ? (o.icon.includes('/') ? IMG(o.icon, 'width:40px;height:40px', 'icon') : PK(o.icon, 40)) : ''}${T(o.t, { fs: o.fs || 28 })}${o.st ? `<span class="st">${o.st}</span>` : ''}</div><div class="a2c-b">${o.body}</div></div>`; },
  chip: (t, c = '') => `<span class="a2chip ${c}">${T(t, { fs: 17 })}</span>`,
  heading: (t, c = '#ffc10a') => `<div class="a2-h" style="--hc:${c}">${T(t, { fs: 26, tf: 'cream' })}</div>`,
  intro: html2 => `<div class="a2-intro">${html2}</div>`,
  tgt() { const p = this.cur(); return this.row('Target', `<div class="a2step" data-step="target" data-i="${Math.max(0, this.players.findIndex(x => x.id === this.target))}" data-o='${JSON.stringify(this.players.map(x => x.name)).replace(/'/g, '&#39;')}'><button class="pv"></button><div class="v">${esc(p ? p.name : 'Nobody')}</div><button class="nx"></button></div>`); },
  cur() { return this.players.find(p => p.id === this.target) || this.players[0]; },
  // ---------- pages ----------
  pages: {
    home() {
      const A = Admin2, me = A.me(), act = Object.keys(A.ev).length;
      const stat = (ic, lbl, id, val, col) => `<div class="a2stat" style="--sc:${col}">${PK(ic, 64)}<div>${T(lbl, { fs: 17, tf: 'muted' })}<span class="v" id="${id}">${T(val, { fs: 44 })}</span></div></div>`;
      const qa = (c, ic, l, a) => skin(c, `${PK(ic, 48)}${T(l, { fs: 28 })}`, { btn: 1, attrs: `data-a2="${a}"` });
      return `<div class="a2wel"><div class="a2med">${PK('person', 66)}</div><div>${T('Welcome back,', { fs: 22, tf: 'muted' })}<div style="margin-top:-4px">${T(me.name, { fs: 54 })}</div></div>
          <div class="rt">${T('Press F2 to open / close', { fs: 18, tf: 'muted' })}${T('Beta Admin Panel v0.9', { fs: 18, tf: 'purple' })}</div></div>
        <div class="a2stats">${stat('person', 'PLAYERS', 'a2s-pl', `${A.players.length}/60`, '#7ae83a')}${stat('clock', 'UPTIME', 'a2s-up', A.uptime(), '#47d2ff')}${stat('lightning', 'ACTIVE EVENTS', 'a2s-ev', `${act} active`, '#ffc10a')}${stat('globe', 'SERVER', 'a2s-sv', A.serverOpen ? 'OPEN' : 'CLOSED', '#c26bff')}</div>
        ${A.heading('Quick Actions', '#ff8a1a')}
        <div class="a2qa">${qa('orange', 'megaphone', 'Announce', 'go:announce')}${qa('blue', 'check', 'New Poll', 'go:polls')}${qa('green', 'heart', 'Heal All', 'q:healall')}${qa('gold', 'cart', 'Restock Keeper', 'q:restock')}${qa('purple', 'lightning', 'Start Luck x2', 'q:luck')}${qa('red', 'warn', 'Stop All Events', 'q:stopall')}</div>
        ${A.heading('Recent Activity', '#47d2ff')}<div class="a2log" id="a2-act">${A.logRows(8)}</div>`;
    },
    players() {
      const A = Admin2;
      return `<div class="a2pl"><div class="a2pl-l"><div class="a2r">${PK('person', 38)}${T('In this server', { fs: 26 })}<span style="margin-left:auto" id="a2-pn">${A.chip(`${A.players.length} / 60`, 'b')}</span></div>
          ${A.inp('pfind', 'Search players', 'sm')}<div class="list" id="a2-plist">${A.playerRows()}</div></div>
        <div class="a2pl-r" id="a2-pdet">${A.playerDetail()}</div></div>`;
    },
    events() {
      const A = Admin2;
      return `${A.intro(`${PK('globe', 34)}${T('Every event starts on', { fs: 20, tf: 'cream' })}${T(A.scope === 'global' ? 'ALL servers' : 'this server', { fs: 21, tf: 'gold' })}${T('at once (new servers join running events too).', { fs: 20, tf: 'cream' })}
          <div class="aswitch" id="a2-scope" style="margin-left:auto;margin-right:0"><i></i><button class="on" data-scope="global">${PK('globe', 26)}${T('Global', { fs: 20 })}</button><button data-scope="server">${PK('home', 26)}${T('This Server', { fs: 20 })}</button></div>`)}
        <div class="a2g">${A2EV.map(([id, ic, t, d, c, o]) => A.card({ id: 'a2ev-' + id, t, c, icon: ic, st: `<span id="a2evs-${id}">${A.chip('Inactive')}</span>`, body: `${T(d, { fs: 20, tf: 'cream', cls: 'desc' })}
          ${A.row('', `${o.length > 1 ? A.step('evm-' + id, o) : ''}${A.step('evd-' + id, ['5 minutes', '15 minutes', '30 minutes', '1 hour'], 1)}`)}<div class="a2r even">${A.btn('green', 'Start', 'evstart:' + id)}${A.btn('dark', 'Stop', 'evstop:' + id)}</div>` })).join('')}</div>`;
    },
    weather() {
      const A = Admin2;
      return `${A.heading('Weather', '#47d2ff')}<div class="a2tiles5">${Object.entries(THEMES).map(([k, t]) => skin(k === 'day' ? 'gold' : k === 'night' ? 'purple' : k === 'snow' ? 'blue' : k === 'toxic' ? 'green' : 'red', `<img src="${A_(t.icon)}">${T(t.name, { fs: 22 })}`, { btn: 1, cls: `a2wt ${G.theme === k ? 'on' : ''}`, attrs: `data-a2="wx:${k}" data-wx="${k}"` })).join('')}</div>
        ${A.card({ t: 'Time of day', c: 'blue', icon: 'ev_day', body: `<div class="a2r">${PK('ev_day', 38)}<input class="a2range" id="a2-tod" type="range" min="0" max="24" step="1" value="12">${PK('ev_night', 38)}<div style="width:110px;text-align:right" id="a2-todv">${T('12:00', { fs: 30 })}</div></div>
          <div class="a2r even">${A.btn('gold', 'Sunrise', 'tod:6')}${A.btn('orange', 'Noon', 'tod:12')}${A.btn('purple', 'Sunset', 'tod:19')}${A.btn('dark', 'Midnight', 'tod:0')}</div>` })}
        ${A.card({ t: 'Seasonal', c: 'red', icon: 'gift', body: A.row('Christmas theme', `${T('Snow caps, lights and the Advent Calendar.', { fs: 20, tf: 'cream' })}<span style="margin-left:auto"></span>${A.tg('xmas', Xmas.on)}`) })}`;
    },
    give() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2g">
        ${A.card({ t: 'Shillings', c: 'gold', icon: 'voxel/Shilling', body: `${A.seg('amt', [1e3, 1e4, 1e5, 1e6].map(a => fmt(a)), 1)}<div class="a2r">${A.inp('amt', 'Custom amount')}${A.btn('green', 'Give', 'give:cash')}</div>` })}
        ${A.card({ t: 'Eggs', c: 'green', icon: 'voxel/Egg_Moss', body: `${A.seg('egg', EGGS.map(e => [IMG(e.icon, 'width:34px;height:34px', 'icon'), e.id]), 0, 'eggs')}<div class="a2r">${A.step('eggq', ['x1', 'x5', 'x10', 'x25'])}${A.btn('green', 'Give', 'give:egg')}</div>` })}
        ${A.card({ t: 'Creature', c: 'blue', icon: 'voxel/Creature_StagBeetle', body: `${A.step('creature', SPECIES.map(s => Array.isArray(s) ? s[0] : s.name))}<div class="a2r even">${A.btn('green', 'Give', 'give:creature')}${A.btn('blue', 'Discover in Guide', 'give:discover', { fs: 21 })}</div>` })}
        ${A.card({ t: 'Plants and Decor', c: 'emerald', icon: 'voxel/Seedling', body: `${A.step('plant', ['Fern', 'Toadstool', 'Seedling', 'Driftwood', 'Mossy Rock'])}${A.btn('green', 'Give', 'give:plant')}` })}
        ${A.card({ t: 'Potions', c: 'purple', icon: 'pk/potion_purple', body: `${A.seg('pot', [[PK('potion', 40), 'luck'], [PK('potion_blue', 40), 'cash'], [PK('potion_purple', 40), 'hatch']], 0, 'eggs')}<div class="a2r">${A.step('potq', ['x1', 'x3', 'x5'])}${A.btn('green', 'Give', 'give:potion')}</div>` })}
        ${A.card({ t: 'Backdrop and VIP', c: 'orange', icon: 'pk/crown', body: `${A.step('bd', BACKDROPS.map(b => b.name))}<div class="a2r even">${A.btn('green', 'Give Backdrop', 'give:backdrop', { fs: 21 })}${A.btn('gold', 'Give VIP', 'give:vip', { fs: 21 })}</div>` })}</div>`;
    },
    economy() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2g">
        ${A.card({ t: 'Shillings', c: 'gold', icon: 'voxel/Shilling', body: `${A.inp('eco-amt', 'Amount')}<div class="a2r even">${A.btn('green', 'Give', 'eco:give')}${A.btn('red', 'Take', 'eco:take')}${A.btn('blue', 'Set', 'eco:set')}</div>` })}
        ${A.card({ t: 'Income multiplier', c: 'green', icon: 'pk/lightning', body: `${A.step('inc', ['x1', 'x1.5', 'x2', 'x3', 'x5', 'x10'])}${A.btn('green', 'Set Income', 'eco:income')}` })}
        ${A.card({ t: 'Rebirths', c: 'purple', icon: 'misc/rebirth', body: `${A.step('reb', ['0', '1', '2', '3', '5', '10', '25'])}<div class="a2r even">${A.btn('purple', 'Set Rebirths', 'eco:setreb', { fs: 21 })}${A.btn('gold', 'Rebirth Now', 'eco:rebirth', { fs: 21 })}</div>` })}
        ${A.card({ t: 'Upgrades', c: 'blue', icon: 'misc/upgrade', body: `${A.step('upg', ['Tank Tier', 'Incubator Slot', 'Satchel Size', 'Faster Hatching', 'Keeper Discount', 'Compost Bin'])}<div class="a2r">${A.step('upl', ['Level 1', 'Level 2', 'Level 3', 'Max'])}${A.btn('green', 'Set', 'eco:upg')}</div>` })}
        ${A.card({ t: 'Keeper stock', c: 'red', icon: 'voxel/Keeper', body: `<div class="a2r even">${A.btn('gold', 'Restock now', 'q:restock')}${A.btn('orange', 'Add stock', 'eco:stock')}</div>` })}
        ${A.card({ t: 'Server economy', c: 'dark', icon: 'pk/coin', body: `<div class="a2tiles" style="grid-template-columns:1fr 1fr">${[['In circulation', '—'], ['Average income', '—']].map(([l, v]) => `<div class="a2tile"><div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 34 })}</div></div></div>`).join('')}</div>` })}</div>`;
    },
    effects() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2r">${A.lbl('Duration')}${A.step('efd', ['30 seconds', '2 minutes', '10 minutes', 'Until leave'], 1)}${A.btn('red', 'Clear all', 'fx:clear')}</div>
        <div class="a2g" style="--cols:3">${A2EFX.map(([id, ic, n]) => A.card({ t: n, c: 'purple', fs: 24, icon: ic, body: `<div class="a2r even">${A.btn('green', 'Apply', 'fx:' + id, { cls: 'sm' })}${A.btn('dark', 'Remove', 'fxoff:' + id, { cls: 'sm' })}</div>` })).join('')}</div>`;
    },
    mod() {
      const A = Admin2;
      return `${A.tgt()}${A.inp('reason', 'Reason (optional, shown to the player)')}<div class="a2g">
        ${A.card({ t: 'Warn', c: 'gold', icon: 'warn', body: `${T('Shows a warning popup to the player.', { fs: 20, tf: 'cream' })}${A.btn('gold', 'Send warning', 'mod:warn')}` })}
        ${A.card({ t: 'Mute', c: 'blue', icon: 'sound', body: `${A.step('mutet', ['5 minutes', '30 minutes', '2 hours', '1 day'])}<div class="a2r even">${A.btn('blue', 'Mute', 'mod:mute')}${A.btn('dark', 'Unmute', 'mod:unmute')}</div>` })}
        ${A.card({ t: 'Jail', c: 'purple', icon: 'lock', body: `${T('Locks them in the Safe Zone cage.', { fs: 20, tf: 'cream' })}<div class="a2r even">${A.btn('purple', 'Jail', 'mod:jail')}${A.btn('dark', 'Release', 'mod:unjail')}</div>` })}
        ${A.card({ t: 'Kick', c: 'orange', icon: 'close', body: `${T('Removes them from this server.', { fs: 20, tf: 'cream' })}${A.btn('orange', 'Kick', 'mod:kick', { cls: 'sure' })}` })}
        ${A.card({ t: 'Ban', c: 'red', icon: 'skull', body: `${A.step('bant', ['1 hour', '1 day', '7 days', '30 days', 'Permanent'], 4)}<div class="a2r even">${A.btn('red', 'Ban', 'mod:ban', { cls: 'sure' })}${A.btn('dark', 'Unban…', 'go:logs')}</div>` })}
        ${A.card({ t: 'Reset data', c: 'dark', icon: 'trash', body: `${T('Wipes their save. This cannot be undone.', { fs: 20, tf: 'red' })}${A.btn('red', 'Reset data', 'mod:wipe', { cls: 'sure' })}` })}</div>`;
    },
    tp() {
      const A = Admin2;
      return `${A.tgt()}<div class="a2g">${A.card({ t: 'Player', c: 'emerald', icon: 'person', body: `<div class="a2r even">${A.btn('blue', 'Go to player', 'tp:to')}${A.btn('blue', 'Bring player', 'tp:bring')}</div><div class="a2r even">${A.btn('green', 'Bring everyone', 'tp:all')}${A.btn('orange', 'Swap places', 'tp:swap')}</div>` })}
        ${A.card({ t: 'Send to an area', c: 'blue', icon: 'pin', body: `<div class="a2r wrap">${Object.entries(AREAS).map(([k, a]) => `<button class="aarea" data-a2="area:${k}">${IMG(a.icon, 'width:34px;height:34px', 'icon')}${T(a.name.replace("The Keeper's Shop", 'Keeper').replace('My Terrarium Plot', 'My Plot').replace('The ', ''), { fs: 19 })}</button>`).join('')}</div>` })}</div>`;
    },
    announce() {
      const A = Admin2;
      return `${A.card({ t: 'Broadcast', c: 'orange', icon: 'megaphone', st: `<div class="aswitch" id="a2-scope" style="margin:0"><i></i><button class="on" data-scope="global">${PK('globe', 26)}${T('Global', { fs: 20 })}</button><button data-scope="server">${PK('home', 26)}${T('This Server', { fs: 20 })}</button></div>`,
        body: `${A.inp('msg', 'Message to every server...')}<div class="a2r">${A.lbl('Style')}${A.step('bstyle', ['Chat banner', 'Top banner', 'Popup'])}${A.btn('green', 'Send', 'send', { icon: 'send' })}</div>` })}
        ${A.heading('Recent broadcasts', '#ff8a1a')}<div class="a2log" id="a2-bc"><div class="empty">${PK('megaphone', 64)}${T('Nothing sent yet', { fs: 24, tf: 'muted' })}</div></div>`;
    },
    polls() {
      const A = Admin2;
      return `${A.card({ t: 'New poll', c: 'blue', icon: 'check', body: `${A.inp('pq', 'Question, e.g. Which event next?')}${['A', 'B', 'C', 'D'].map((l, i) => `<div class="a2r"><div class="lbl" style="width:100px">${T('Option ' + l, { fs: 20, tf: 'muted' })}</div>${A.inp('po' + i, i < 2 ? 'Required' : 'Optional')}</div>`).join('')}
          <div class="a2r">${A.lbl('Runs for')}${A.step('pdur', ['1 minute', '5 minutes', '15 minutes', '1 hour'], 1)}${A.btn('green', 'Start poll', 'poll:start')}</div>` })}
        ${A.card({ t: 'Active poll', c: 'dark', icon: 'info', st: `<span id="a2-pst">${A.chip('None')}</span>`, body: `<div id="a2-poll"><div class="a2empty">${PK('check', 56)}${T('No poll is running', { fs: 24, tf: 'muted' })}</div></div>` })}`;
    },
    codes() {
      const A = Admin2;
      return `${A.card({ t: 'Create code', c: 'purple', icon: 'codes', body: `<div class="a2r">${A.inp('cname', 'CODE (letters and numbers)')}${A.step('crew', ['Shillings', 'Egg', 'Potion', 'Server Luck'])}</div><div class="a2r">${A.step('camt', ['1K', '5K', '25K', '100K'])}${A.step('cuses', ['10 uses', '100 uses', '1,000 uses', 'Unlimited'], 2)}${A.step('cexp', ['1 day', '7 days', '30 days', 'Never'], 3)}${A.btn('green', 'Create', 'code:new')}</div>` })}
        ${A.heading('Active codes', '#c26bff')}<div id="a2-codes" class="a2pbody" style="padding:0">${[['TERRARIUM', '+5,000 Shillings', 'Never'], ['MOSSY', '+2,500 Shillings', 'Never'], ['HELLO', '+1,000 Shillings', 'Never']].map(([n, r, e]) => A.codeRow(n, r, e)).join('')}</div>`;
    },
    server() {
      const A = Admin2;
      return `<div class="a2g">${A.card({ t: 'Status', c: 'green', icon: 'globe', st: `<span id="a2-svst">${A.chip(A.serverOpen ? 'OPEN' : 'CLOSED', A.serverOpen ? 'g' : 'r')}</span>`, body: `<div class="a2r">${A.row('Server open to players', `<span style="margin-left:auto"></span>${A.tg('open', A.serverOpen)}`)}</div><div class="a2r">${A.row('Lock (admins only)', `<span style="margin-left:auto"></span>${A.tg('lock', A.locked)}`)}</div>` })}
        ${A.card({ t: 'Info', c: 'blue', icon: 'info', body: `<div class="a2tiles" style="grid-template-columns:1fr 1fr">${[['Players', `${A.players.length} / 60`], ['Uptime', A.uptime()], ['Version', 'v0.9 beta'], ['Region', '—']].map(([l, v]) => `<div class="a2tile"><div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 30 })}</div></div></div>`).join('')}</div>` })}
        ${A.card({ t: 'Restart', c: 'orange', icon: 'rotate', body: `${A.step('rst', ['In 1 minute', 'In 5 minutes', 'In 15 minutes'], 1)}<div class="a2r even">${A.btn('orange', 'Announce restart', 'srv:restart', { fs: 21 })}${A.btn('dark', 'Cancel', 'srv:cancel')}</div>` })}
        ${A.card({ t: 'Danger zone', c: 'red', icon: 'skull', body: `<div class="a2r even">${A.btn('red', 'Kick everyone', 'srv:kickall', { cls: 'sure', fs: 21 })}${A.btn('red', 'Shut down', 'srv:shutdown', { cls: 'sure', fs: 21 })}</div>` })}</div>`;
    },
    logs() {
      const A = Admin2;
      return `<div class="a2r">${A.seg('lf', ['All', 'Joins', 'Actions', 'Moderation', 'Economy'], 0)}${A.btn('dark', 'Clear', 'log:clear', { cls: 'sm' })}</div><div class="a2log" id="a2-logs" style="min-height:420px">${A.logRows(60)}</div>`;
    },
    cmdr() {
      const A = Admin2;
      return `<div class="a2term" id="a2-term"><div class="dim">CMDR · Beta Admin Console. Type "help".</div>${A.termHist || ''}</div>
        <div class="a2cmds">${['help', 'players', 'uptime', 'event luck 2x', 'announce Hello!', 'give cash 10000', 'weather snow', 'tp wilds', 'clear'].map(c => `<button data-cmd="${c}">${esc(c)}</button>`).join('')}</div>
        <div class="a2r"><div class="lbl" style="width:40px">${T('>', { fs: 34, tf: 'green' })}</div>${A.inp('cmd', 'Type a command and press Enter')}${A.btn('green', 'Run', 'cmd:run')}</div>`;
    },
    dev() {
      const A = Admin2;
      const t = (c, l, a, ic) => A.btn(c, l, a, { icon: ic, fs: 22 });
      return `<div class="a2g" style="--cols:3">${A.card({ t: 'Keeper', c: 'gold', icon: 'cart', body: `${t('gold', 'Restock Keeper', 'q:restock', 'cart')}` })}${A.card({ t: 'Daily', c: 'green', icon: 'calendar', body: `${t('green', 'Next Daily Day', 'dev:day', 'calendar')}` })}${A.card({ t: 'Incubators', c: 'blue', icon: 'clock', body: `${t('blue', 'Open Incubators', 'dev:inc', 'clock')}` })}
        ${A.card({ t: 'Notifications', c: 'orange', icon: 'info', body: `<div class="a2r even">${t('blue', 'Test toast', 'dev:toast')}${t('dark', 'Clear all', 'dev:clear')}</div>` })}${A.card({ t: 'Welcome Back', c: 'purple', icon: 'gift', body: `${t('purple', 'Show dialog', 'dev:welcome', 'gift')}` })}${A.card({ t: 'Hatch card', c: 'red', icon: 'star', body: `${t('red', 'Test Legendary', 'dev:card', 'star')}` })}
        ${A.card({ t: 'Overlays', c: 'dark', icon: 'settings', body: `${A.row('Show FPS', `<span style="margin-left:auto"></span>${A.tg('fps', false)}`)}${A.row('Show ping', `<span style="margin-left:auto"></span>${A.tg('ping', false)}`)}`, span: 2 })}${A.card({ t: 'My data', c: 'red', icon: 'trash', body: `${t('red', 'Reset my data', 'dev:reset', 'trash')}` })}</div>`;
    },
  },
  // ---------- dynamic fragments ----------
  uptime() { const s = Math.floor((Date.now() - this.t0) / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`; },
  now() { const d = new Date(); return [d.getHours(), d.getMinutes()].map(v => String(v).padStart(2, '0')).join(':'); },
  logRows(n) {
    const L = this.log.slice(0, n); if (!L.length) return `<div class="empty">${PK('clock', 56)}${T('No activity yet', { fs: 24, tf: 'muted' })}</div>`;
    const TG = { join: ['JOIN', 'g'], server: ['SERVER', 'w'], event: ['EVENT', 'o'], mod: ['MODERATION', 'r'], eco: ['ECONOMY', 'b'], give: ['GIVE', 'p'], tp: ['TELEPORT', 'b'], msg: ['BROADCAST', 'o'], admin: ['ADMIN', 'p'] };
    return L.map(r => `<div class="a2lr" data-k="${r.k}"><div class="tm">${T(r.t, { fs: 17, tf: 'muted' })}</div><div class="tg">${this.chip(TG[r.k][0], TG[r.k][1])}</div>${T(r.m, { fs: 21, tf: 'cream' })}</div>`).join('');
  },
  codeRow: (n, r, e) => `<div class="a2code" data-code="${n}">${T(n, { fs: 28, cls: 'nm', tf: 'gold' })}${T(r, { fs: 21, tf: 'cream' })}<span style="margin-left:auto">${T('Expires: ' + e, { fs: 18, tf: 'muted' })}</span>${Admin2.btn('red', 'Delete', 'code:del:' + n, { cls: 'sm' })}</div>`,
  playerRows() {
    const q = ($('#a2-pfind')?.value || '').toLowerCase(), L = this.players.filter(p => p.name.toLowerCase().includes(q));
    return L.map(p => `<button class="a2prow ${p.id === this.target ? 'on' : ''}" data-pid="${p.id}">${avatar(p, 50)}<span class="nm">${T(p.name, { fs: 24 })}${T(p.rank + (p.you ? ' · you' : ''), { fs: 17, tf: p.id === this.target ? 'white' : 'muted' })}</span>${this.chip(p.ping + ' ms', 'g')}</button>`).join('')
      || `<div class="a2empty">${PK('search', 56)}${T('No players found', { fs: 24, tf: 'muted' })}</div>`;
  },
  playerDetail() {
    const A = this, p = A.cur(); if (!p) return `<div class="a2empty" style="margin:auto">${PK('person', 80)}${T('Select a player', { fs: 30, tf: 'muted' })}</div>`;
    const sub = A.st.psub || 0, tiles = [['coin', 'Shillings', fmt(G.cash || 0)], ['voxel/Egg_Moss', 'Eggs banked', `${eggCount()}/30`], ['voxel/Creature_StagBeetle', 'Creatures', '0'], ['misc/rebirth', 'Rebirths', String(G.rebirths || 0)], ['clock', 'Playtime', A.uptime()], ['globe', 'Ping', p.ping + ' ms']];
    const body = [
      `<div class="a2tiles">${tiles.map(([ic, l, v]) => `<div class="a2tile">${ic.includes('/') ? IMG(ic, 'width:52px;height:52px', 'icon') : PK(ic, 52)}<div>${T(l, { fs: 17, tf: 'muted' })}<div>${T(v, { fs: 32 })}</div></div></div>`).join('')}</div>
        <div class="a2r even">${A.btn('blue', 'Go to', 'tp:to', { icon: 'pin' })}${A.btn('blue', 'Bring', 'tp:bring', { icon: 'home' })}${A.btn('green', 'Heal', 'pl:heal', { icon: 'heart' })}${A.btn('purple', 'Respawn', 'pl:respawn', { icon: 'rotate' })}</div>`,
      `<div class="a2g">${A.card({ t: 'Shillings', c: 'gold', fs: 24, icon: 'voxel/Shilling', body: `${A.seg('amt', [1e3, 1e4, 1e5, 1e6].map(a => fmt(a)), 1)}<div class="a2r">${A.inp('amt', 'Custom')}${A.btn('green', 'Give', 'give:cash', { cls: 'sm' })}</div>` })}
        ${A.card({ t: 'Egg', c: 'green', fs: 24, icon: 'voxel/Egg_Moss', body: `${A.seg('egg', EGGS.map(e => [IMG(e.icon, 'width:30px;height:30px', 'icon'), e.id]), 0, 'eggs')}<div class="a2r">${A.step('eggq', ['x1', 'x5', 'x10'])}${A.btn('green', 'Give', 'give:egg', { cls: 'sm' })}</div>` })}
        ${A.card({ t: 'Creature', c: 'blue', fs: 24, icon: 'voxel/Creature_StagBeetle', body: `<div class="a2r">${A.step('creature', SPECIES.map(s => Array.isArray(s) ? s[0] : s.name))}${A.btn('green', 'Give', 'give:creature', { cls: 'sm' })}</div>` })}
        ${A.card({ t: 'Plant / Backdrop', c: 'emerald', fs: 24, icon: 'voxel/Seedling', body: `<div class="a2r">${A.step('plant', ['Fern', 'Toadstool', 'Seedling', 'Driftwood'])}${A.btn('green', 'Give', 'give:plant', { cls: 'sm' })}</div>` })}</div>`,
      `<div class="a2r">${A.lbl('Duration')}${A.step('efd', ['30 seconds', '2 minutes', '10 minutes', 'Until leave'], 1)}${A.btn('red', 'Clear all', 'fx:clear', { cls: 'sm' })}</div><div class="a2g" style="--cols:3">${A2EFX.slice(0, 9).map(([id, ic, n]) => skin('purple', `${ic.includes('/') ? IMG(ic, 'width:36px;height:36px', 'icon') : PK(ic, 36)}${T(n, { fs: 21 })}`, { btn: 1, cls: 'a2btn', attrs: `data-a2="fx:${id}" style="min-width:0"` })).join('')}</div>`,
      `${A.inp('reason', 'Reason (optional)')}<div class="a2g" style="--cols:3">${[['gold', 'Warn', 'warn'], ['blue', 'Mute 5m', 'mute'], ['purple', 'Jail', 'jail'], ['orange', 'Kick', 'kick'], ['red', 'Ban', 'ban'], ['dark', 'Reset data', 'wipe']].map(([c, l, a]) => skin(c, T(l, { fs: 24 }), { btn: 1, cls: 'a2btn' + (['kick', 'ban', 'wipe'].includes(a) ? ' sure' : ''), attrs: `data-a2="mod:${a}"` })).join('')}</div>`,
      `<div class="a2g"><div class="a2c blue"><div class="a2c-b"><div class="a2r even">${A.btn('blue', 'Go to player', 'tp:to')}${A.btn('blue', 'Bring player', 'tp:bring')}</div></div></div><div class="a2c blue"><div class="a2c-b"><div class="a2r even">${A.btn('green', 'Bring everyone', 'tp:all')}${A.btn('orange', 'Swap', 'tp:swap')}</div></div></div></div>
        <div class="a2r wrap">${Object.entries(AREAS).map(([k, a]) => `<button class="aarea" data-a2="area:${k}">${IMG(a.icon, 'width:34px;height:34px', 'icon')}${T(a.name.replace("The Keeper's Shop", 'Keeper').replace('My Terrarium Plot', 'My Plot').replace('The ', ''), { fs: 19 })}</button>`).join('')}</div>`,
    ][sub];
    return `<div class="a2pcard">${avatar(p, 84)}<div style="flex:1;min-width:0">${T(p.name, { fs: 44 })}<div class="a2r" style="margin-top:4px">${A.chip(p.rank.toUpperCase(), 'o')}${p.you ? A.chip('YOU', 'p') : ''}${A.chip('ONLINE', 'g')}</div></div></div>
      ${A.seg('psub', ['Overview', 'Give', 'Effects', 'Moderate', 'Teleport'], sub)}<div class="a2pbody">${body}</div>`;
  },
  // ---------- shell ----------
  def: {
    id: 'admin2', color: 'blue', title: 'ADMIN PANEL - HOME', titleSize: 52, iconHTML: PK('admin', 146), w: 1560, h: 868, left: 180, top: 116, cls: 'a2p',
    head: `<div class="a2hd"><div class="a2pill rank">${PK('shield', 40)}${T('OWNER', { fs: 30, tf: 'white' })}</div><div class="a2pill cnt">${PK('person', 40)}${T('1/60', { fs: 28, id: 'a2-cnt' })}</div></div>`,
    build() {
      const A = Admin2;
      return `<div class="a2"><div class="a2-side">${A2TABS.map(([id, l, ic, c]) => skin(id === 'home' ? c : 'dark', `${PK(ic, 38)}${T(l, { fs: 26 })}<i class="arr"></i>`, { btn: 1, cls: 'a2tab' + (id === 'home' ? ' on' : ''), attrs: `data-tab="${id}" data-ac="${c}"` })).join('')}</div>
        <div class="a2-main"><div class="a2-page" id="a2-pg"></div></div><div class="a2status" id="a2-st"></div></div>`;
    },
    init(n) {
      const A = Admin2;
      n.addEventListener('click', e => {
        const tab = e.target.closest('[data-tab]'); if (tab) return A.go(tab.dataset.tab);
        const st = e.target.closest('.a2step button'); if (st) return A.stepClick(st);
        const sg = e.target.closest('.a2seg button'); if (sg) { Snd.tick(.6); const s = sg.parentElement; s.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === sg)); if (s.dataset.seg === 'psub') { A.st.psub = +sg.dataset.v; $('#a2-pdet').innerHTML = A.playerDetail(); } if (s.dataset.seg === 'lf') A.refreshLogs(); return; }
        const tg = e.target.closest('[data-tg]'); if (tg) { tg.classList.toggle('on'); Snd.tick(.7); A.toggle(tg.dataset.tg, tg.classList.contains('on')); return; }
        const sc = e.target.closest('[data-scope]'); if (sc) return A.setScope(sc.dataset.scope);
        const pr = e.target.closest('[data-pid]'); if (pr) { A.target = pr.dataset.pid; Snd.tick(.7); $$('#a2-plist .a2prow').forEach(r => r.classList.toggle('on', r.dataset.pid === A.target)); $('#a2-pdet').innerHTML = A.playerDetail(); return; }
        const cm = e.target.closest('[data-cmd]'); if (cm) { A.run(cm.dataset.cmd); return; }
        const a = e.target.closest('[data-a2]'); if (a) A.act(a.dataset.a2, a);
      });
      n.addEventListener('input', e => {
        if (e.target.id === 'a2-pfind') $('#a2-plist').innerHTML = A.playerRows();
        if (e.target.id === 'a2-amt' || e.target.id === 'a2-eco-amt') { const v = e.target.value.replace(/[^\d]/g, ''); e.target.value = v ? Number(v).toLocaleString('en-US') : ''; }
        if (e.target.id === 'a2-cname') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (e.target.id === 'a2-tod') { const h = +e.target.value; setT($('#a2-todv .t'), String(h % 24).padStart(2, '0') + ':00'); }
      });
      n.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'a2-cmd') A.run($('#a2-cmd').value); if (e.key === 'Enter' && e.target.id === 'a2-msg') A.act('send', n.querySelector('[data-a2="send"]')); });
    },
    onOpen() { Admin2.go(Admin2.tab, true); Admin2.tick = setInterval(() => Admin2.live(), 1000); $('#btn-admin')?.classList.add('sel'); },
    onClose() { clearInterval(Admin2.tick); $('#btn-admin')?.classList.remove('sel'); },
  },
  count() { const n = `${this.players.length}/60`, h = $('#p-admin2 .a2pill.cnt .t'); if (h) setT(h, n); const m = $('#a2s-pl .t'); if (m) setT(m, n); const c = $('#a2-pn'); if (c) c.innerHTML = this.chip(`${this.players.length} / 60`, 'b'); },
  remove(p) { this.players = this.players.filter(x => x !== p); if (this.target === p.id) this.target = 'you'; this.count(); const l = $('#a2-plist'); if (l) l.innerHTML = this.playerRows(); const d = $('#a2-pdet'); if (d) d.innerHTML = this.playerDetail(); },
  go(id, force) {
    if (id === this.tab && !force) return; this.tab = id; Snd.click();
    $$('#p-admin2 .a2tab').forEach(t => { const on = t.dataset.tab === id; t.classList.toggle('on', on); t.classList.toggle('dark', !on); if (on) t.classList.add(t.dataset.ac); else t.classList.remove(t.dataset.ac); });
    const def = A2TABS.find(t => t[0] === id), pg = $('#a2-pg'); pg.innerHTML = this.pages[id](); pg.scrollTop = 0; pg.style.animation = 'none'; void pg.offsetWidth; pg.style.animation = '';
    const tt = $('#p-admin2 .ttl .t'); if (tt) setT(tt, 'ADMIN PANEL - ' + def[1].toUpperCase());
    this.count(); this.syncEv(); if (id === 'events' || id === 'announce') this.syncScope();
  },
  stepClick(btn) {
    const s = btn.parentElement, o = JSON.parse(s.dataset.o), d = btn.classList.contains('nx') ? 1 : -1; let i = (+s.dataset.i + d + o.length) % o.length;
    s.dataset.i = i; const v = s.querySelector('.v'); v.textContent = o[i]; v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); Snd.tick(.5 + .1 * d);
    if (s.dataset.step === 'target') { this.target = this.players[i].id; }
  },
  val(id) { const s = $(`#p-admin2 [data-step="${id}"]`); return s ? JSON.parse(s.dataset.o)[+s.dataset.i] : ''; },
  setScope(s) { if (s === this.scope) return; this.scope = s; Snd.tick(.6); this.syncScope(); if (this.tab === 'events') this.go('events', true); },
  syncScope() { const w = $('#a2-scope'); if (!w) return; w.classList.toggle('srv', this.scope === 'server'); w.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.scope === this.scope)); const m = $('#a2-msg'); if (m) m.placeholder = this.scope === 'global' ? 'Message to every server...' : 'Message to this server...'; },
  syncEv() { Object.keys(this.ev).forEach(id => this.paintEv(id)); },
  paintEv(id) { const c = $('#a2ev-' + id), s = $('#a2evs-' + id); if (!c || !s) return; const e = this.ev[id]; c.classList.toggle('act', !!e); s.innerHTML = e ? this.chip(this.fmtT(e.end - Date.now()), 'g') : this.chip('Inactive'); },
  fmtT(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
  live() {
    const set = (id, v) => { const n = $('#' + id + ' .t'); if (n) setT(n, v); };
    set('a2s-up', this.uptime()); const now = Date.now();
    for (const id of Object.keys(this.ev)) { if (this.ev[id].end <= now) { delete this.ev[id]; this.addLog('event', 'Event ended: ' + (A2EV.find(e => e[0] === id) || [])[2]); this.paintEv(id); } else this.paintEv(id); }
    set('a2s-ev', `${Object.keys(this.ev).length} active`);
  },
  addLog(k, m) { this.log.unshift({ k, m, t: this.now() }); const a = $('#a2-act'); if (a) a.innerHTML = this.logRows(8); if (this.tab === 'logs') this.refreshLogs(); },
  refreshLogs() { const f = $('#p-admin2 [data-seg="lf"] .on')?.dataset.v | 0, key = [null, 'join', ['event', 'give', 'admin', 'tp', 'msg', 'server'], 'mod', 'eco'][f], l = $('#a2-logs'); if (!l) return; const keep = this.log; if (key) this.log = keep.filter(r => [].concat(key).includes(r.k)); l.innerHTML = this.logRows(80); this.log = keep; },
  status(msg, ok = true) { const s = $('#a2-st'); if (!s) return; s.innerHTML = `${PK(ok ? 'check' : 'warn', 22)}${T(msg, { fs: 18, tf: ok ? 'green' : 'red' })}`; s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); clearTimeout(this._st); this._st = setTimeout(() => s.classList.remove('in'), 2400 / S.speed); },
  toggle(id, on) {
    if (id === 'xmas') return Xmas.set(on);
    if (id === 'open') { this.serverOpen = on; this.addLog('server', on ? 'Server opened' : 'Server closed'); const c = $('#a2-svst'); if (c) c.innerHTML = this.chip(on ? 'OPEN' : 'CLOSED', on ? 'g' : 'r'); }
    if (id === 'lock') { this.locked = on; this.addLog('server', on ? 'Server locked (admins only)' : 'Server unlocked'); }
  },
  confirm(btn, run) {
    if (!btn.classList.contains('sure')) return run();
    if (btn.classList.contains('arm')) { btn.classList.remove('arm'); clearTimeout(btn._t); setT(btn.querySelector('.t'), btn.dataset.lbl); return run(); }
    btn.dataset.lbl = btn.querySelector('.t .f').textContent; btn.classList.add('arm'); setT(btn.querySelector('.t'), 'Sure?'); Snd.error();
    btn._t = setTimeout(() => { btn.classList.remove('arm'); setT(btn.querySelector('.t'), btn.dataset.lbl); }, 2500 / S.speed);
  },
  need(id) { const i = $('#a2-' + id); if (i && !i.value.trim()) { Snd.error(); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); i.focus(); return false; } return true; },
  act(a, btn) {
    const [k, v, w] = a.split(':'), p = this.cur(), pn = p ? p.name : 'nobody', pop = () => { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); };
    const done = (msg, tag = 'admin') => { pop(); Snd.buy(); this.addLog(tag, msg); this.status(msg); };
    if (k === 'go') { Snd.click(); return this.go(v, true); }
    if (k === 'wx') { pop(); Theme.set(v); $$('#p-admin2 [data-wx]').forEach(b => b.classList.toggle('on', b.dataset.wx === v)); return this.addLog('admin', 'Weather: ' + THEMES[v].name); }
    if (k === 'tod') { const h = +v; $('#a2-tod').value = h; setT($('#a2-todv .t'), String(h).padStart(2, '0') + ':00'); Snd.tick(.7); return this.addLog('admin', `Time of day set to ${String(h).padStart(2, '0')}:00`); }
    if (k === 'q') {
      if (v === 'restock') { G.keeperEnds = Date.now() + 600; return done('Keeper restocked', 'admin'); }
      if (v === 'healall') return done('Healed all players', 'admin');
      if (v === 'luck') return this.act('evstart:luck', btn);
      if (v === 'stopall') { Object.keys(this.ev).forEach(id => { delete this.ev[id]; this.paintEv(id); }); this.live(); return done('Stopped all events', 'event'); }
    }
    if (k === 'evstart') { const e = A2EV.find(x => x[0] === v), m = $(`#p-admin2 [data-step="evm-${v}"]`) ? this.val('evm-' + v) : '', d = this.val('evd-' + v) || '15 minutes', mins = d.startsWith('1 hour') ? 60 : parseInt(d) || 15;
      this.ev[v] = { end: Date.now() + mins * 60000 }; this.paintEv(v); this.live(); pop(); Snd.buy(); const msg = `Started ${e[2].replace(/^x /, '')} ${m} · ${d}`.replace('  ', ' ');
      this.addLog('event', msg + (this.scope === 'global' ? ' (global)' : ' (this server)')); this.status(msg);
      Notify.event({ label: this.scope === 'global' ? 'Global event' : 'Server event', icon: e[1].replace('pk/', 'pk/'), title: e[2].replace(/^x /, '') + ' ' + m, sub: d + (this.scope === 'global' ? ' · every server' : ' · this server'), c: this.scope === 'global' ? 'purple' : 'green' }); return; }
    if (k === 'evstop') { if (!this.ev[v]) { Snd.error(); return this.status('That event is not running', false); } delete this.ev[v]; this.paintEv(v); this.live(); return done('Stopped ' + A2EV.find(x => x[0] === v)[2].replace(/^x /, ''), 'event'); }
    if (k === 'give') {
      if (v === 'cash') { const raw = $('#a2-amt')?.value.replace(/\D/g, ''), segs = $('#p-admin2 [data-seg="amt"] .on'); const n = Number(raw) || [1e3, 1e4, 1e5, 1e6][+(segs?.dataset.v || 1)]; if (p?.you) Cash.add(n); return done(`Gave ${fmt(n)} Shillings to ${pn}`, 'give'); }
      if (v === 'egg') { const eg = EGGS[+($('#p-admin2 [data-seg="egg"] .on')?.dataset.v || 0)], q = parseInt(this.val('eggq').slice(1)) || 1; if (p?.you) { G.eggs[eg.id] = (G.eggs[eg.id] || 0) + q; HUD.setEggs(eggCount()); } return done(`Gave ${q} ${eg.name} to ${pn}`, 'give'); }
      if (v === 'creature') return done(`Gave ${this.val('creature')} to ${pn}`, 'give');
      if (v === 'discover') return done(`Discovered ${this.val('creature')} for ${pn}`, 'give');
      if (v === 'plant') return done(`Gave ${this.val('plant')} to ${pn}`, 'give');
      if (v === 'potion') return done(`Gave ${this.val('potq')} potion to ${pn}`, 'give');
      if (v === 'backdrop') return done(`Gave ${this.val('bd')} to ${pn}`, 'give');
      if (v === 'vip') return done(`Gave VIP to ${pn}`, 'give');
    }
    if (k === 'eco') {
      const n = Number(($('#a2-eco-amt')?.value || '').replace(/\D/g, ''));
      if (['give', 'take', 'set'].includes(v)) { if (!this.need('eco-amt')) return; if (p?.you && v === 'give') Cash.add(n); return done(`${{ give: 'Gave', take: 'Took', set: 'Set' }[v]} ${fmt(n)} Shillings ${v === 'give' ? 'to' : v === 'take' ? 'from' : 'for'} ${pn}`, 'eco'); }
      if (v === 'income') return done(`Income ${this.val('inc')} for ${pn}`, 'eco'); if (v === 'setreb') return done(`Rebirths set to ${this.val('reb')} for ${pn}`, 'eco');
      if (v === 'rebirth') return done(`Rebirthed ${pn}`, 'eco'); if (v === 'upg') return done(`${this.val('upg')} set to ${this.val('upl')} for ${pn}`, 'eco'); if (v === 'stock') return done('Added Keeper stock', 'eco');
    }
    if (k === 'fx') { if (v === 'clear') return done(`Cleared effects on ${pn}`, 'admin'); return done(`${(A2EFX.find(x => x[0] === v) || [])[2]} on ${pn} · ${this.val('efd')}`, 'admin'); }
    if (k === 'fxoff') return done(`Removed ${(A2EFX.find(x => x[0] === v) || [])[2]} from ${pn}`, 'admin');
    if (k === 'pl') return done(`${v === 'heal' ? 'Healed' : 'Respawned'} ${pn}`, 'admin');
    if (k === 'mod') {
      if (p?.you && v !== 'unmute' && v !== 'unjail') { Snd.error(); return this.status("You can't do that to yourself", false); }
      return this.confirm(btn, () => { const why = $('#a2-reason')?.value.trim(); (['kick', 'ban'].includes(v) && p && !p.you && this.remove(p), done(`${{ warn: 'Warned', mute: 'Muted', unmute: 'Unmuted', jail: 'Jailed', unjail: 'Released', kick: 'Kicked', ban: 'Banned', wipe: 'Wiped data of' }[v]} ${pn}${why ? ' · ' + why : ''}`, 'mod')); });
    }
    if (k === 'tp') { if (p?.you && v !== 'all') { Snd.error(); return this.status('Pick another player first', false); } return done(v === 'to' ? 'Teleported to ' + pn : v === 'bring' ? `Brought ${pn} to you` : v === 'all' ? 'Brought everyone to you' : `Swapped places with ${pn}`, 'tp', false); }
    if (k === 'area') { pop(); this.addLog('tp', `Sent ${pn} to ${AREAS[v].name}`); if (p?.you) { Panels.close(true); return Teleport.go(v); } return this.status(`Sent ${pn} to ${AREAS[v].name}`); }
    if (k === 'send') { if (!this.need('msg')) return; const i = $('#a2-msg'), msg = i.value.trim(); i.value = ''; const g = this.scope === 'global'; pop(); Snd.buy(); this.status(g ? 'Sent to every server' : 'Sent to this server'); this.addLog('msg', msg);
      Notify.chat({ name: this.me().name, msg, scope: g ? 'global' : 'server' }); const b = $('#a2-bc'); if (b) { if (b.querySelector('.empty')) b.innerHTML = ''; b.insertAdjacentHTML('afterbegin', `<div class="a2lr"><div class="tm">${T(this.now(), { fs: 17, tf: 'muted' })}</div><div class="tg">${this.chip(g ? 'GLOBAL' : 'SERVER', g ? 'p' : 'g')}</div>${T(msg, { fs: 21, tf: 'cream' })}</div>`); } return; }
    if (k === 'poll') { if (!this.need('pq') || !this.need('po0') || !this.need('po1')) return; const q = $('#a2-pq').value, opts = [0, 1, 2, 3].map(i => $('#a2-po' + i).value.trim()).filter(Boolean);
      $('#a2-poll').innerHTML = `${T(q, { fs: 30 })}<div class="a2form" style="margin-top:10px">${opts.map(o => `<div class="a2r">${T(o, { fs: 24, tf: 'cream' })}<span style="margin-left:auto">${T('0 votes', { fs: 20, tf: 'muted' })}</span></div>`).join('')}</div>`; $('#a2-pst').innerHTML = this.chip('LIVE', 'g'); return done('Poll started: ' + q, 'admin'); }
    if (k === 'code') {
      if (v === 'new') { if (!this.need('cname')) return; const n = $('#a2-cname').value; $('#a2-codes').insertAdjacentHTML('afterbegin', this.codeRow(n, `+${this.val('camt')} ${this.val('crew')}`, this.val('cexp'))); $('#a2-cname').value = ''; return done('Created code ' + n, 'admin'); }
      if (v === 'del') { const row = $(`#a2-codes [data-code="${w}"]`); if (row) { row.remove(); } return done('Deleted code ' + w, 'admin'); }
    }
    if (k === 'srv') {
      if (v === 'restart') return done(`Restart announced (${this.val('rst').toLowerCase()})`, 'server'); if (v === 'cancel') return done('Restart cancelled', 'server');
      return this.confirm(btn, () => done(v === 'kickall' ? 'Kicked everyone else' : 'Shutting down server', 'server'));
    }
    if (k === 'log') { this.log = []; this.refreshLogs(); return Snd.close(); }
    if (k === 'dev') { Snd.click();
      if (v === 'day') Daily.nextDay(); if (v === 'inc') { Panels.close(true); Incubators.show(); } if (v === 'clear') Notify.live.slice().forEach(r => r.close()); if (v === 'toast') Notify.toast({ kind: 'info', title: 'Test notification', sub: 'Admin dev tools' });
      if (v === 'welcome' && typeof Welcome !== 'undefined') Welcome.show && Welcome.show(); if (v === 'reset') this.status('Your data was reset (preview)'); return; }
    if (k === 'cmd') return this.run($('#a2-cmd').value);
  },
  // ---------- CMDR ----------
  run(line) {
    line = (line || '').trim(); const out = $('#a2-term'); if (!out) return; if (!line) return;
    const [c, ...r] = line.split(/\s+/), arg = r.join(' '), P = (t, cls = '') => `<div class="${cls}">${esc(t)}</div>`; let res = '';
    const D = { help: () => 'help · players · uptime · event <id> · announce <msg> · give cash <n> · weather <name> · tp <area> · clear', players: () => this.players.map(p => `${p.name} (${p.rank}, ${p.ping} ms)`).join('\n'), uptime: () => 'Server uptime: ' + this.uptime(),
      event: () => { const id = (A2EV.find(e => arg.startsWith(e[0])) || [])[0] || 'luck'; this.ev[id] = { end: Date.now() + 15 * 60000 }; this.live(); return 'Started ' + id + ' for 15 minutes'; }, announce: () => { Notify.chat({ name: this.me().name, msg: arg || 'Hello!', scope: 'server' }); return 'Sent'; },
      give: () => { const n = parseInt(arg.replace(/\D/g, '')) || 1000; Cash.add(n); return `Gave ${fmt(n)} Shillings to you`; }, weather: () => THEMES[arg] ? (Theme.set(arg), 'Weather: ' + THEMES[arg].name) : 'Unknown weather. Try: ' + Object.keys(THEMES).join(', '),
      tp: () => AREAS[arg] ? (Panels.close(true), Teleport.go(arg), 'Teleporting to ' + AREAS[arg].name) : 'Unknown area. Try: ' + Object.keys(AREAS).join(', '), clear: () => { this.termHist = ''; out.innerHTML = ''; return null; } };
    out.insertAdjacentHTML('beforeend', P('> ' + line, 'in')); this.addLog('admin', 'CMDR: ' + line);
    const f = D[c.toLowerCase()]; res = f ? f() : null; if (f === undefined) out.insertAdjacentHTML('beforeend', P(`Unknown command "${c}". Type help.`, 'er')); else if (res) out.insertAdjacentHTML('beforeend', res.split('\n').map(l => P(l)).join(''));
    this.termHist = c.toLowerCase() === 'clear' ? '' : out.innerHTML.replace(/^<div class="dim">[^<]*<\/div>/, ''); out.scrollTop = out.scrollHeight; const i = $('#a2-cmd'); if (i) { i.value = ''; i.focus(); }
  },
};
const A_ = k => A(k);
Panels.register(Admin2.def);
// join log entry
Admin2.log.unshift({ k: 'join', m: Admin2.me().name + ' joined [Owner]', t: Admin2.now() }, { k: 'server', m: 'Server started', t: Admin2.now() });
