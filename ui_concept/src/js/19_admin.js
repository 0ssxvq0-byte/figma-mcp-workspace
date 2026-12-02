'use strict';
// ====================================================================================================
// ADMIN PANEL (in-game, opened from the shield button in the top-right corner).
//   left:  one Broadcast bar (Global / This Server switch + message + Send), then collapsible sections
//          (Events, Give, Moderation, Teleport, Other). One section open at a time; height animates smoothly.
//   right: the players in this server. Click one to make them the target of Give / Moderation / Teleport.
// Roblox: AdminPanel ScreenGui, visible only to admins (check on the server, never trust the client).
//   Sections = Frame with a header ImageButton + a body Frame whose Size Y tweens 0 -> content height.
// ====================================================================================================
const PLAYERS = [
  { id: 'me', name: 'TerraKeeper', you: true, admin: true, c: '#5fd0f2' },
  { id: 'p2', name: 'MossyMaya', c: '#8ae712' }, { id: 'p3', name: 'BeetleBoss99', c: '#ffb020' },
  { id: 'p4', name: 'FernFriend', c: '#6ff0c0' }, { id: 'p5', name: 'xXSpringtailXx', c: '#c070ff' },
  { id: 'p6', name: 'IsopodQueen', c: '#ff7a9a' }, { id: 'p7', name: 'LeafLitterLuke', c: '#ffd54a' },
  { id: 'p8', name: 'DuskHatcher', c: '#7f9bff' },
];
const avatar = (p, px = 44) => `<span class="avt" style="--ac:${p.c};width:${px}px;height:${px}px">${T(p.name[0].toUpperCase(), { fs: Math.round(px * .55) })}</span>`;

const Admin = {
  scope: 'global', target: 'me', openSec: null, players: PLAYERS.slice(),
  sec(id, icon, label, hint, body) {
    return `<div class="asec stg" data-sec="${id}"><button class="asec-h">${PK(icon, 40)}${T(label, { fs: 28, cls: 'l' })}<span class="asec-hint">${T(hint, { fs: 18, tf: 'muted' })}</span><span class="chev"></span></button>
      <div class="asec-b"><div class="asec-in">${body}</div></div></div>`;
  },
  b: (color, label, act, fs = 24, extra = '') => skin(color, `${extra}${T(label, { fs })}`, { btn: 1, cls: 'abtn', attrs: `data-a="${act}"` }),
  tgt: () => `<div class="atgt">${T('Target', { fs: 18, tf: 'muted' })}<span class="atgt-p"></span></div>`,
  def: {
    id: 'admin', color: 'purple', title: 'Admin Panel', iconHTML: PK('admin', 146), w: 1140, h: 720, left: 390, top: 190, cls: 'admp',
    build() {
      const A2 = Admin, ev = [['luck2', 'voxel/Clover_Tier1', 'Server Luck x2'], ['luck3', 'voxel/Clover_Tier2', 'Server Luck x3'], ['snow', 'voxel/Event_Snowfall', 'Snowfall'],
        ['blossom', 'voxel/Event_Blossom', 'Blossom Bloom'], ['night', 'voxel/Event_NightTime', 'Night Time'], ['day', 'voxel/Event_ClearDay', 'Clear Day']];
      const events = `<div class="aev-h glob" id="adm-evh">${PK('globe', 28)}${T('Triggers on', { fs: 20, tf: 'muted' })}${T('every server', { fs: 22, cls: 'l', tf: 'purple' })}${T('Switch Global / This Server at the top', { fs: 16, tf: 'muted' })}</div>
        <div class="agrid">${ev.map(([id, ic, nm]) => `<div class="achip">${IMG(ic, 'width:52px;height:52px', 'icon')}${T(nm, { fs: 22, cls: 'l' })}${A2.b('green', 'Start', 'ev:' + id, 22)}</div>`).join('')}</div>`;
      const give = `${A2.tgt()}<div class="arow">${IMG('voxel/Shilling', 'width:40px;height:40px', 'icon')}${T('Shillings', { fs: 24, cls: 'l arl' })}
          <div class="aseg" id="adm-amt">${[1e3, 1e4, 1e5, 1e6].map((a, i) => `<button class="${i === 1 ? 'on' : ''}" data-amt="${a}">${T(fmt(a), { fs: 19 })}</button>`).join('')}</div></div>
        <div class="arow"><input class="ainput" id="adm-custom" inputmode="numeric" placeholder="Custom amount" spellcheck="false" autocomplete="off">${A2.b('green', 'Give', 'give:cash')}</div>
        <div class="arow">${IMG('voxel/Egg_Moss', 'width:40px;height:40px', 'icon')}${T('Egg', { fs: 24, cls: 'l arl' })}
          <div class="aseg" id="adm-egg">${EGGS.map((e, i) => `<button class="${i === 0 ? 'on' : ''}" data-egg="${e.id}" title="${e.name}">${IMG(e.icon, 'width:34px;height:34px', 'icon')}</button>`).join('')}</div>${A2.b('green', 'Give', 'give:egg')}</div>`;
      const mod = `${A2.tgt()}<input class="ainput" id="adm-reason" maxlength="60" placeholder="Reason (optional)" spellcheck="false" autocomplete="off">
        <div class="arow even">${A2.b('gold', 'Mute 5m', 'mod:mute')}${A2.b('orange', 'Kick', 'mod:kick')}${A2.b('red', 'Ban', 'mod:ban')}</div>`;
      const tp = `${A2.tgt()}<div class="arow even">${A2.b('blue', 'Go to player', 'tp:to')}${A2.b('blue', 'Bring player', 'tp:bring')}</div>
        <div class="arow wrap">${['plot', 'shop', 'upgrades', 'hatchery', 'wilds'].map(a => `<button class="aarea" data-a="area:${a}">${IMG(AREAS[a].icon, 'width:34px;height:34px', 'icon')}${T(AREAS[a].name.replace("The Keeper's Shop", 'Keeper').replace('My Terrarium Plot', 'My Plot'), { fs: 19 })}</button>`).join('')}</div>`;
      const other = `<div class="arow even">${A2.b('gold', 'Restock Keeper', 'o:restock', 22)}${A2.b('green', 'Next Daily Day', 'o:day', 22)}</div><div class="arow even">${A2.b('blue', 'Open Incubators', 'o:inc', 22)}${A2.b('dark', 'Clear Notifications', 'o:clear', 22)}</div>`;
      return `<div class="adm">
        <div class="adm-l">
          <div class="abc stg"><div class="abc-top">${PK('megaphone', 42)}${T('Broadcast', { fs: 28, cls: 'l' })}<div class="abc-st" id="adm-st"></div>
              <div class="aswitch" id="adm-scope"><i></i><button class="on" data-scope="global">${PK('globe', 26)}${T('Global', { fs: 20 })}</button><button data-scope="server">${PK('home', 26)}${T('This Server', { fs: 20 })}</button></div></div>
            <div class="abc-row"><input class="ainput" id="adm-msg" maxlength="120" placeholder="Message to every server..." spellcheck="false" autocomplete="off">${skin('green', `${PK('send', 30)}${T('Send', { fs: 26 })}`, { btn: 1, cls: 'asend', attrs: 'data-a="send"' })}</div></div>
          <div class="asecs scroll" id="adm-secs">
            ${A2.sec('events', 'lightning', 'Events', 'Follows the switch above', events)}${A2.sec('give', 'gift', 'Give', 'Shillings, eggs', give)}
            ${A2.sec('mod', 'shield', 'Moderation', 'Mute, kick, ban', mod)}${A2.sec('tp', 'pin', 'Teleport', 'Players, areas', tp)}${A2.sec('other', 'settings', 'Other', 'Shop, daily, debug', other)}
            ${A2.sec('season', 'star', 'Seasonal', 'Christmas theme', `<div class="arow">${IMG('misc/cal31', 'width:44px;height:44px', 'icon')}${T('Christmas theme', { fs: 24, cls: 'l arl' })}${A2.b('green', G.xmas ? 'Turn off' : 'Turn on', 'xmas', 22)}</div>`)}
            ${A2.sec('tester', 'rotate', '3D Tester (temp)', 'Field Guide book angle', BookTest.html())}
          </div>
        </div>
        <div class="adm-r stg"><div class="apl-h">${PK('person', 36)}${T('Players', { fs: 28, cls: 'l' })}<span class="apl-n" id="adm-n"></span></div>
          <input class="ainput sm" id="adm-find" placeholder="Search players" spellcheck="false" autocomplete="off"><div class="apl scroll" id="adm-pl"></div></div>
      </div>`;
    },
    init(n) {
      const A2 = Admin;
      n.addEventListener('input', e => { const r = e.target.closest('[data-bt]'); if (r) BookTest.set(r.dataset.bt, r.value); });
      n.addEventListener('click', e => {
        const h = e.target.closest('.asec-h'); if (h) return A2.toggle(h.parentElement.dataset.sec);
        const sc = e.target.closest('[data-scope]'); if (sc) return A2.setScope(sc.dataset.scope);
        const pr = e.target.closest('.apr'); if (pr) return A2.select(pr.dataset.p);
        const seg = e.target.closest('.aseg button'); if (seg) { Snd.tick(.5); seg.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === seg)); if (seg.dataset.amt) { const c = n.querySelector('#adm-custom'); c.value = ''; } return; }
        const a = e.target.closest('[data-a]'); if (a) A2.act(a.dataset.a, a);
      });
      n.querySelector('#adm-msg').addEventListener('keydown', e => { if (e.key === 'Enter') A2.act('send', n.querySelector('.asend')); });
      n.querySelector('#adm-find').addEventListener('input', () => A2.renderPlayers());
      n.querySelector('#adm-custom').addEventListener('input', e => { const v = e.target.value.replace(/[^\d]/g, ''); e.target.value = v ? Number(v).toLocaleString('en-US') : ''; n.querySelectorAll('#adm-amt button').forEach(b => b.classList.toggle('on', !v && b.dataset.amt === '10000')); });
    },
    onOpen(n) { Admin.renderPlayers(); Admin.setTarget(); $('#btn-admin')?.classList.add('sel'); },
    onClose() { $('#btn-admin')?.classList.remove('sel'); },
  },
  toggle(id) {
    Snd.click(); const was = this.openSec; this.openSec = was === id ? null : id;
    $$('#adm-secs .asec').forEach(s => s.classList.toggle('open', s.dataset.sec === this.openSec));
    if (this.openSec) { const s = $(`#adm-secs .asec[data-sec="${id}"]`); setTimeout(() => s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 260 / S.speed); }
  },
  setScope(s) {
    if (s === this.scope) return; this.scope = s; Snd.tick(.6);
    const w = $('#adm-scope'); w.classList.toggle('srv', s === 'server'); w.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.scope === s));
    $('#adm-msg').placeholder = s === 'global' ? 'Message to every server...' : 'Message to this server...';
    const eh = $('#adm-evh'); if (eh) { eh.querySelector('.t:nth-of-type(2)') && (eh.innerHTML = `${PK(s === 'global' ? 'globe' : 'home', 28)}${T('Triggers on', { fs: 20, tf: 'muted' })}${T(s === 'global' ? 'every server' : 'this server only', { fs: 22, cls: 'l', tf: s === 'global' ? 'purple' : 'blue' })}${T('Switch Global / This Server at the top', { fs: 16, tf: 'muted' })}`); eh.classList.toggle('glob', s === 'global'); }
  },
  renderPlayers() {
    const q = ($('#adm-find')?.value || '').toLowerCase(), list = this.players.filter(p => p.name.toLowerCase().includes(q));
    $('#adm-n').innerHTML = T(`${this.players.length} / 12`, { fs: 18, tf: 'cream' });
    $('#adm-pl').innerHTML = list.map(p => `<button class="apr ${p.id === this.target ? 'on' : ''}" data-p="${p.id}">${avatar(p)}<span class="apr-n">${T(p.name, { fs: 22, cls: 'l' })}${p.you ? T('you', { fs: 16, tf: 'green', cls: 'l' }) : ''}</span>${p.admin ? PK('crown', 28) : ''}<span class="apr-ck"></span></button>`).join('')
      || `<div class="apl-empty">${T('No players found', { fs: 20, tf: 'muted' })}</div>`;
  },
  select(id) { this.target = id; Snd.tick(.7); $$('#adm-pl .apr').forEach(r => r.classList.toggle('on', r.dataset.p === id)); this.setTarget(); },
  setTarget() { const p = this.players.find(x => x.id === this.target) || this.players[0]; this.target = p.id; $$('#p-admin .atgt-p').forEach(t => t.innerHTML = `${avatar(p, 30)}${T(p.name + (p.you ? ' (you)' : ''), { fs: 22 })}`); },
  status(msg, ok = true) { const s = $('#adm-st'); s.innerHTML = `${PK(ok ? 'check' : 'warn', 22)}${T(msg, { fs: 18, tf: ok ? 'green' : 'red' })}`; s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); clearTimeout(this._st); this._st = setTimeout(() => s.classList.remove('in'), 2600 / S.speed); },
  // destructive actions need a second click within 2.5s (the button asks "Sure?")
  confirm(btn, run) {
    if (btn.classList.contains('arm')) { btn.classList.remove('arm'); clearTimeout(btn._t); setT(btn.querySelector('.t'), btn.dataset.lbl); return run(); }
    btn.dataset.lbl = btn.querySelector('.t .f').textContent; btn.classList.add('arm'); setT(btn.querySelector('.t'), 'Sure?'); Snd.error();
    btn._t = setTimeout(() => { btn.classList.remove('arm'); setT(btn.querySelector('.t'), btn.dataset.lbl); }, 2500 / S.speed);
  },
  act(a, btn) {
    const p = this.players.find(x => x.id === this.target), [k, v] = a.split(':');
    const pop = () => { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); };
    if (k === 'send') {
      const inp = $('#adm-msg'), msg = inp.value.trim();
      if (!msg) { Snd.error(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); inp.focus(); return; }
      pop(); Snd.buy(); inp.value = ''; const g = this.scope === 'global';
      this.status(g ? 'Sent to every server' : 'Sent to this server');
      Notify.chat({ name: '0ssxvq0YT', msg, scope: g ? 'global' : 'server' });
      return;
    }
    if (k === 'ev') { pop(); Snd.click(); const gl = this.scope === 'global', meta = { luck2: ['voxel/Clover_Tier1', 'Server Luck x2!'], luck3: ['voxel/Clover_Tier2', 'Server Luck x3!'], snow: ['voxel/Event_Snowfall', 'Snowfall'], blossom: ['voxel/Event_Blossom', 'Blossom Bloom'], night: ['voxel/Event_NightTime', 'Night Time'], day: ['voxel/Event_ClearDay', 'Clear Day'] }[v];
      this.status(gl ? 'Started on every server' : 'Started on this server');
      Notify.event({ label: gl ? 'Global event' : 'Server event', icon: meta[0], title: meta[1], sub: gl ? 'Every server · started by an admin' : 'This server · started by an admin', c: gl ? 'purple' : (v.startsWith('luck') ? 'gold' : 'green') });
      if (!v.startsWith('luck')) Theme.set(v); return;
    }
    if (k === 'give') { pop(); Snd.buy();
      if (v === 'cash') { const cu = Number(($('#adm-custom').value || '').replace(/\D/g, '')), n = cu || Number($('#adm-amt .on')?.dataset.amt || 0);
        if (!n) { Snd.error(); const c = $('#adm-custom'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); c.focus(); return; }
        if (p.you) Cash.add(n); return Notify.toast({ kind: 'ok', title: `Gave ${fmt(n)} Shillings`, sub: 'to ' + p.name, icon: 'voxel/Shilling', key: 'give' + p.id + n }); }
      const eg = EGGS.find(e => e.id === $('#adm-egg .on').dataset.egg); if (p.you) { G.eggs[eg.id] = (G.eggs[eg.id] || 0) + 1; HUD.setEggs(eggCount()); }
      return Notify.toast({ kind: 'egg', title: 'Gave a ' + eg.name, sub: 'to ' + p.name, icon: eg.icon, key: 'giveegg' + p.id + eg.id });
    }
    if (k === 'mod') {
      if (p.you) { Snd.error(); return this.status("You can't do that to yourself", false); }
      if (v === 'mute') { pop(); Snd.click(); return Notify.toast({ kind: 'info', title: p.name + ' muted', sub: '5 minutes', key: 'mute' + p.id }); }
      return this.confirm(btn, () => {
        pop(); const row = $(`#adm-pl .apr[data-p="${p.id}"]`); if (row) row.classList.add('gone'); Snd.close();
        Notify.toast({ kind: 'tank', title: `${p.name} was ${v === 'kick' ? 'kicked' : 'banned'}`, sub: $('#adm-reason').value.trim() || 'No reason given' });
        setTimeout(() => { this.players = this.players.filter(x => x !== p); this.target = 'me'; this.renderPlayers(); this.setTarget(); }, 260 / S.speed);
      });
    }
    if (k === 'tp') { if (p.you) { Snd.error(); return this.status('Pick another player first', false); } pop(); Snd.whoosh(); return Notify.toast({ kind: 'info', title: v === 'to' ? 'Teleported to ' + p.name : p.name + ' was brought to you', icon: 'pk/pin' }); }
    if (k === 'area') { Panels.close(true); return Teleport.go(v); }
    if (k === 'xmas') { pop(); Xmas.set(!Xmas.on); return; }
    if (k === 'bt') { pop(); if (v === 'show') BookTest.show(!(BookTest.el && BookTest.el.classList.contains('on'))); if (v === 'reset') BookTest.reset(); if (v === 'copy') BookTest.copy(); if (v === 'save') BookTest.save(); return; }
    if (k === 'o') { pop(); Snd.click();
      if (v === 'restock') G.keeperEnds = Date.now() + 600;
      if (v === 'day') Daily.nextDay();
      if (v === 'inc') { Panels.close(true); Incubators.show(); }
      if (v === 'clear') Notify.live.slice().forEach(r => r.close());
    }
  },
};
Panels.register(Admin.def);
