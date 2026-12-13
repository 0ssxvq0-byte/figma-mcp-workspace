'use strict';
// ====================================================================================================
// TEST SIDEBAR (not part of the game UI): open any screen, trigger any state or animation.
// ====================================================================================================
const Theme = {
  set(name) {
    G.theme = name; $('#stage').dataset.theme = name;
    World.set(G.area, name); HUD.events();
    if ((typeof Shop !== 'undefined' && Shop)) Shop.setTheme(name);
    Notify.toast({ kind: 'info', title: THEMES[name].name, sub: name === 'day' ? 'Clear skies' : 'Weather changed', icon: THEMES[name].icon, dur: 1800 });
    $$('#sidebar [data-theme]').forEach(b => b.classList.toggle('on', b.dataset.theme === name));
  },
};
const Sidebar = {
  build() {
    const sb = $('#sidebar');
    const btn = (label, act, cls = '') => `<button class="sb ${cls}" data-act="${act}">${label}</button>`;
    sb.innerHTML = `
      <h1>UI CONCEPT · TEST PANEL</h1><div class="sub">Click anything in the game, or use this panel to open screens and trigger states. <kbd>Esc</kbd> closes a panel, <kbd>E</kbd> uses the prompt.</div>
      <h2>Screens</h2><div class="grid" id="sb-screens">
        ${[['daily', 'Daily Rewards'], ['keeper', "Keeper's Shop"], ['store', 'Store (Robux)'], ['guide', 'Field Guide'], ['upgrades', 'Upgrades'], ['eggs', 'Egg Inventory'], ['hub', 'My Terrarium'], ['edit', 'Edit Terrarium'], ['settings', 'Settings + Codes'], ['rebirth', 'Rebirth'], ['admin', 'Admin Panel'], ['admin2', 'Beta Admin Panel']].map(([id, l]) => `<button class="sb" data-screen="${id}">${l}</button>`).join('')}
        <button class="sb" data-act="welcome">Welcome Back</button><button class="sb accent" data-act="tutorial">First-time Tutorial</button><button class="sb accent" data-screen="library">Component Library</button></div>
      <h2>Hatch reveal (3D card)</h2>
      <div class="grid three">${RAR.map(r => `<button class="sb" data-hatch="${r}" style="border-left:4px solid ${RCOL[r]}">${RNAME[r]}</button>`).join('')}</div>
      <label class="row"><span>Brand-new species</span><input type="checkbox" id="sb-first" checked></label>
      <div class="sub" style="margin:2px 0 6px">Full 3D card = Legendary / Mythic only. Everything else is a short text popup.</div>
      <div class="grid">${btn('Stack: 3 new cards', 'h3', 'accent')}${btn('Stack: 5 new cards', 'h5', 'accent')}</div>
      <label class="row"><span>Terrarium full (Holding)</span><input type="checkbox" id="sb-full"></label>
      <div class="grid one">${btn('Show incubator pop-ups', 'incubators', 'accent')}</div>
      <h2>Release</h2><div class="grid">${btn('Common (confirm)', 'rel-common')}${btn('Epic (hold)', 'rel-epic')}${btn('Legendary (hold, longer)', 'rel-leg')}${btn('Bulk Commons', 'rel-bulk')}</div>
      <h2>Notifications</h2><div class="grid">
        ${btn('Egg ready', 'n-egg')}${btn('New species', 'n-species')}${btn('Not enough Shillings', 'n-money')}${btn('Terrarium full', 'n-tank')}${btn('Egg inventory full', 'n-inv')}${btn('Code redeemed', 'n-code')}
        ${btn('Enter the Wilds', 'n-wilds', 'warn')}${btn('Safe again', 'n-safe', 'accent')}${btn('Event card', 'n-event')}${btn('Egg banked flight', 'n-flight')}
        ${btn('+ Shillings', 'n-plus')}${btn('- Shillings', 'n-minus')}${btn('+ Bioactivity', 'n-bio')}${btn('Toast spam (merge)', 'n-spam')}${btn('Daily: unlock next day', 'n-day')}</div>
      <h2>Area (section indicator)</h2><div class="grid">${Object.keys(AREAS).map(a => `<button class="sb" data-area="${a}">${AREAS[a].name.replace('The ', '')}</button>`).join('')}</div>
      <h2>Weather theme (shop + world)</h2><div class="grid">${Object.keys(THEMES).map(t => `<button class="sb ${t === 'day' ? 'on' : ''}" data-theme="${t}">${THEMES[t].name}</button>`).join('')}</div>
      <div class="grid one" style="margin-top:5px">${btn('Force Keeper restock', 'restock')}${btn('Beta Admin: toggle sample players', 'a2players')}</div>
      <h2>Feel</h2>
      <label class="row"><span>Animation speed <b id="sb-spd">1.0x</b></span><input type="range" id="sb-speed" min="50" max="250" value="100"></label>
      <label class="row"><span>Sound</span><input type="checkbox" id="sb-sound" checked></label>
      <label class="row"><span>Volume</span><input type="range" id="sb-vol" min="0" max="100" value="50"></label>
      <label class="row"><span>Particles</span><select id="sb-q"><option value="1">High</option><option value=".6">Medium</option><option value=".3" selected>Low</option><option value=".001">Off</option></select></label>
      <label class="row"><span>Vines</span><input type="checkbox" id="sb-vines" checked></label>
      <label class="row"><span>Screen shake</span><input type="checkbox" id="sb-shake" checked></label>
      <div class="grid one" style="margin-top:10px">${btn('Reset everything (reload)', 'reset', 'warn')}</div>`;
    sb.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; Snd.unlock();
      if (b.dataset.screen) return this.screen(b.dataset.screen);
      if (b.dataset.hatch) return Hatch.start({ rar: b.dataset.hatch, first: $('#sb-first').checked });
      if (b.dataset.area) return Teleport.go(b.dataset.area);
      if (b.dataset.theme) return Theme.set(b.dataset.theme);
      if (b.dataset.act) this.act(b.dataset.act);
    });
    $('#sb-full').onchange = e => G.tankFull = e.target.checked;
    $('#sb-speed').oninput = e => { S.speed = e.target.value / 100; document.documentElement.style.setProperty('--spd', S.speed); $('#sb-spd').textContent = S.speed.toFixed(2).replace(/0$/, '') + 'x'; };
    $('#sb-sound').onchange = e => S.sound = e.target.checked; $('#sb-vol').oninput = e => S.volume = e.target.value / 100;
    $('#sb-q').onchange = e => S.quality = +e.target.value; $('#sb-vines').onchange = e => { G.settings.vines = e.target.checked; HUD.vines(); };
    $('#sb-shake').onchange = e => G.settings.shake = e.target.checked;
    $('#sbToggle').onclick = () => { document.body.classList.toggle('sb-hidden'); setTimeout(fitStage, 230); };
    Bus.on('panel', id => $$('#sb-screens [data-screen]').forEach(x => x.classList.toggle('on', x.dataset.screen === id)));
  },
  screen(id) {
    if (!Panels.defs[id]) return Notify.toast({ kind: 'info', title: 'Not built yet', sub: id });
    if (G.area !== 'plot' && (id === 'hub' || id === 'edit')) Teleport.go('plot');
    Panels.toggle(id);
  },
  act(a) {
    ({
      incubators: () => { if (Panels.cur) Panels.close(true); Incubators.show(); },
      welcome: () => (typeof Welcome !== 'undefined' && Welcome) && Welcome.show(),
      tutorial: () => Tutorial.start(),
      'rel-common': () => Release.show('common'), 'rel-epic': () => Release.show('epic'), 'rel-leg': () => Release.show('legendary'), 'rel-bulk': () => Release.show('bulk'),
      h3: () => Hatch.start({ count: 3, rars: ['legendary', 'mythic'], first: true }), h5: () => Hatch.start({ count: 5, rars: ['mythic', 'legendary'], first: true }),
      'n-egg': () => Notify.toast({ kind: 'egg', title: 'Your Moss Egg is ready!', sub: 'Head to your incubator to hatch it', icon: 'voxel/Egg_Moss' }),
      'n-species': () => Notify.toast({ kind: 'species', title: 'New species: Stag Beetle', sub: 'Added to your Field Guide' }),
      'n-money': () => Notify.toast({ kind: 'money', title: 'Not enough Shillings', sub: 'You need 12K more' }),
      'n-tank': () => Notify.toast({ kind: 'tank', title: 'Your Terrarium is full', sub: 'Release a creature or upgrade your tank' }),
      'n-inv': () => Notify.toast({ kind: 'inv', title: 'Egg inventory is full', sub: '30 / 30 eggs banked' }),
      'n-code': () => Notify.toast({ kind: 'code', title: 'Code redeemed!', sub: '+5,000 Shillings' }),
      'n-wilds': () => Teleport.go('wilds'), 'n-safe': () => Teleport.go('plot'),
      'n-event': () => Notify.event({ icon: 'voxel/Clover_Tier2', title: 'Server Luck x3!', sub: 'Lasts 10 minutes', c: 'gold' }),
      'n-flight': () => Notify.eggFlight(960, 640, pick(EGGS).icon),
      'n-plus': () => Cash.add(rndi(2, 90) * 100), 'n-minus': () => Cash.add(-rndi(2, 40) * 100), 'n-bio': () => HUD.setBio(G.bio + 6 > 100 ? 20 : G.bio + 6),
      'n-day': () => Daily.nextDay(),
      'n-spam': () => { for (let i = 0; i < 4; i++) setTimeout(() => Notify.toast({ kind: 'egg', title: 'Your Moss Egg is ready!', sub: 'Head to your incubator to hatch it', icon: 'voxel/Egg_Moss', key: 'egg-spam' }), i * 240); },
      restock: () => { G.keeperEnds = Date.now() + 1200; },
      a2players: () => Admin2.sample(),
      reset: () => location.reload(),
    }[a] || (() => { }))();
  },
};
