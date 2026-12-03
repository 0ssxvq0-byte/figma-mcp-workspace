// Dumps the concept's game content (species, eggs, rewards, prices, tutorial...) to JSON for Config/Content.luau.
// Usage: node tools/roblox/export_content.js <out.json>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file://' + require('path').resolve(__dirname, '../../dist/Build_a_Terrarium_UI_Concept.html')); await p.waitForFunction(() => window.__ready);
  const data = await p.evaluate(() => {
    const k = s => s ? String(s).replace(/^[a-z]+\//, '') : s;
    return {
      species: SPECIES.map(s => ({ id: s.id + 1, name: s.name, rarity: s.rar, icon: k(s.icon), job: s.job, note: noteFor(s) })),
      jobs: Object.fromEntries(Object.entries(JOBS).map(([id, j]) => [id, { label: j.label, icon: k(j.icon), effect: j.fx }])),
      eggs: EGGS.map(e => ({ id: e.id, name: e.name, rarity: e.rar, icon: k(e.icon), time: e.time, hatches: e.hatches })),
      daily: DAYS.map(d => ({ day: d.n, kind: d.kind, name: d.name, icon: k(d.icon), amount: d.amt || null, egg: d.egg || null, skin: d.skin })),
      advent: ADVENT.map(d => ({ day: d.n, kind: d.kind, name: d.name, icon: k(d.icon), amount: d.amt || null, egg: d.egg || null, mult: d.mult || null })),
      adventSpecial: ADVENT_SPECIAL,
      adventPresents: Advent.PRESENTS, adventPresentFor: Advent.PRESENT_FOR,
      upgrades: Upg.list.map((u, i) => ({ id: ['tank', 'incubator', 'satchel', 'hatchspeed', 'discount', 'compost'][i] || ('u' + i), name: u.n, desc: u.d, icon: k(u.ic), max: u.max, price: u.p })),
      keeperUpgrades: Shop.perm.map(u => ({ id: u.id, name: u.name, desc: u.desc, icon: k(u.icon), max: u.max, price: u.price })),
      keeperPool: SHOP_POOL.map(i => ({ id: i.id, name: i.name, rarity: i.rar, icon: i.icon ? k(i.icon) : ('Backdrop_' + i.bd), backdrop: i.bd || null, price: i.price })),
      backdrops: BACKDROPS.map(bd => ({ id: bd.id, name: bd.name, rarity: bd.rar, price: bd.price, how: bd.how })),
      store: {
        potions: STORE.potions.map(x => ({ id: x.id, title: x.title, desc: x.desc, icon: k(POTV[x.pk]), c1: x.c1, c2: x.c2, robux: x.price })),
        luck: STORE.luck.map(x => ({ from: x.from, to: x.to, robux: x.price, icon: k(x.icon), c1: x.c1, c2: x.c2 })),
        cash: STORE.cash.map(x => ({ id: 'cash_' + x.amt, label: x.amt, amount: x.v, icon: k(x.art), robux: x.price, bonus: x.bonus || null })),
        starter: { title: 'Starter Pack!', desc: '5 Fern Eggs, 50K Shillings and x2 Server Luck.', perks: [['Egg_Fern', 'x5 Fern Eggs'], ['coin', '50K Shillings'], ['clover', 'x2 Server Luck, 30 min']], robux: 19, oldRobux: 99, minutes: 15, c1: '#c070ff', c2: '#5a22c8' },
      },
      tutorial: TUTORIAL.steps.map(s => ({ id: s.id, kind: s.kind, icon: k(s.icon), title: s.title, text: s.text, color: s.color || 'green', target: s.target || null, side: s.side || null, allow: s.allow || null, buttons: s.buttons || null })),
      areas: Object.fromEntries(Object.entries(AREAS).map(([id, a]) => [id, { name: a.name, tag: a.tag, icon: k(a.icon), color: a.color, pvp: !!a.pvp }])),
      weather: Object.fromEntries(Object.entries(THEMES).map(([id, t]) => [id, { name: t.name, icon: k(t.icon), accent: t.accent }])),
    };
  });
  require('fs').writeFileSync(process.argv[2], JSON.stringify(data, null, 1)); console.log(Object.keys(data).join(' ')); await b.close();
})();
