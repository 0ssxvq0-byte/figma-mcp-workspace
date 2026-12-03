'use strict';
// ====================================================================================================
// DATA: all placeholder content (species, eggs, items, areas, weather themes) plus the game state.
// Creature art is placeholder (Fluent icons / the voxel stag beetle) until the real renders arrive.
// ====================================================================================================
const RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
const RNAME = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
const RCOL = { common: '#e2ded1', uncommon: '#8bbe7a', rare: '#609dd6', epic: '#a36ed6', legendary: '#e2a83e', mythic: '#e05454' };
const RLIGHT = { common: '#fbf9f2', uncommon: '#b6dfa6', rare: '#95c6f2', epic: '#cba0f2', legendary: '#f7cf72', mythic: '#f59090' };
const RDARK = { common: '#8c8672', uncommon: '#4a7c3c', rare: '#2f5f94', epic: '#5d3790', legendary: '#94601a', mythic: '#8a2a2a' };
const RSTARS = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, mythic: 5 };
const JOBS = {
  cleaner: { label: 'CLEANER', icon: 'fluent/broom', fx: 'Eats waste' }, forager: { label: 'FORAGER', icon: 'fluent/herb', fx: 'Finds extra Shillings' },
  hunter: { label: 'HUNTER', icon: 'fluent/bullseye', fx: 'Eats excess insects' }, pollinator: { label: 'POLLINATOR', icon: 'voxel/Event_Blossom', fx: 'Boosts plant growth' },
  keystone: { label: 'KEYSTONE', icon: 'fluent/gem_stone', fx: 'Boosts Bioactivity' },
};
// name, rarity, icon, found, job
const SPECIES = [
  ['Springtail', 'common', 'fluent/bug', 0, 'cleaner'], ['Isopod', 'common', 'fluent/cockroach', 1, 'cleaner'], ['Earthworm', 'common', 'fluent/worm', 1, 'cleaner'],
  ['Garden Snail', 'common', 'fluent/snail', 1, 'cleaner'], ['Common Ant', 'common', 'fluent/ant', 1, 'forager'], ['Woodlouse Spider', 'common', 'fluent/spider', 0, 'hunter'],
  ['Ground Beetle', 'common', 'fluent/beetle', 1, 'hunter'], ['Centipede', 'common', 'fluent/bug', 1, 'hunter'], ['Honey Bee', 'uncommon', 'fluent/honeybee', 1, 'pollinator'],
  ['Cricket', 'uncommon', 'fluent/cricket', 1, 'forager'], ['Green Shield Bug', 'uncommon', 'fluent/beetle', 0, 'forager'], ['Millipede', 'uncommon', 'fluent/worm', 1, 'cleaner'],
  ["Devil's Coach Horse", 'uncommon', 'fluent/cockroach', 0, 'hunter'], ['Garden Spider', 'uncommon', 'fluent/spider', 1, 'hunter'], ['Common Frog', 'uncommon', 'fluent/frog', 1, 'hunter'],
  ['Leopard Gecko', 'rare', 'fluent/lizard', 1, 'hunter'], ['Fire Salamander', 'rare', 'fluent/lizard', 0, 'hunter'], ['Praying Mantis', 'rare', 'fluent/cricket', 1, 'hunter'],
  ['Dragonfly', 'rare', 'fluent/butterfly', 0, 'hunter'], ['Emperor Moth', 'rare', 'fluent/butterfly', 0, 'pollinator'], ['Stag Beetle', 'rare', 'voxel/Creature_StagBeetle', 1, 'hunter'],
  ['Crested Gecko', 'epic', 'fluent/lizard', 0, 'forager'], ['Poison Dart Frog', 'epic', 'fluent/frog', 0, 'hunter'], ['Glow Worm', 'epic', 'fluent/worm', 0, 'keystone'],
  ['Goliath Beetle', 'epic', 'fluent/beetle', 0, 'cleaner'], ['Chameleon', 'legendary', 'fluent/lizard', 0, 'hunter'], ['Atlas Moth', 'legendary', 'fluent/butterfly', 0, 'pollinator'],
  ['Goliath Birdeater', 'mythic', 'fluent/spider', 0, 'keystone'], ['Bigfoot', 'mythic', 'fluent/bug', 0, 'keystone'], ['Yeti', 'mythic', 'fluent/bug', 0, 'keystone'],
].map(([name, rar, icon, found, job], i) => ({ id: i, name, rar, icon, found: false, job, no: i + 1 }));   // round 24: nothing discovered yet
const NOTES = {
  'Stag Beetle': 'Male stag beetles use their huge jaws to wrestle rivals, not to bite.', 'Garden Snail': 'Carries its own home and leaves a shimmering trail wherever it goes.',
  'Crested Gecko': 'Thought extinct until 1994. Sticky toes let it walk up glass.', 'Goliath Birdeater': 'Heavier than a mouse and rarely eats birds. Mostly beetles and worms.',
  'Poison Dart Frog': 'Its bright colours say "do not eat me" to every hunter in the tank.', 'Chameleon': 'Each eye moves on its own, so it can look two ways at once.',
  'Honey Bee': 'Dances to tell friends exactly where the best flowers are.', 'Earthworm': 'Tunnels through soil and keeps your substrate fluffy and fed.',
  'Atlas Moth': 'Wings as wide as a dinner plate. It never eats as an adult.', 'Leopard Gecko': 'Stores fat in its tail. A fat tail means a happy gecko.',
};
const noteFor = s => NOTES[s.name] || `A ${JOBS[s.job].label.toLowerCase()} that settles into damp, mossy corners and gets to work.`;
const rolePool = rar => SPECIES.filter(s => s.rar === rar);

// eggs, in rarity order
const EGGS = [
  { id: 'moss', name: 'Moss Egg', rar: 'common', icon: 'voxel/Egg_Moss', time: '2m', hatches: 'Common, Uncommon' },
  { id: 'pebble', name: 'Pebble Egg', rar: 'common', icon: 'voxel/Egg_Pebble', time: '3m', hatches: 'Common, Uncommon' },
  { id: 'fern', name: 'Fern Egg', rar: 'uncommon', icon: 'voxel/Egg_Fern', time: '8m', hatches: 'Uncommon, Rare' },
  { id: 'amber', name: 'Amber Egg', rar: 'rare', icon: 'voxel/Egg_Amber', time: '20m', hatches: 'Rare, Epic' },
  { id: 'dusk', name: 'Dusk Egg', rar: 'epic', icon: 'voxel/Egg_Dusk', time: '1h', hatches: 'Epic, Legendary' },
  { id: 'canopy', name: 'Canopy Egg', rar: 'legendary', icon: 'voxel/Egg_Canopy', time: '3h', hatches: 'Legendary' },
  { id: 'primordial', name: 'Primordial Egg', rar: 'mythic', icon: 'voxel/Egg_Primordial', time: '12h', hatches: 'Mythic' },
];

// ---------------------------------------------------------------------------------------------
// Backdrops: tiny blocky landscapes painted as SVG. Used by the tank, shop thumbnails, Edit Tank and the hatch card.
// ---------------------------------------------------------------------------------------------
let svgUid = 0;
function sceneSVG(pal, o = {}) {
  const W = 200, H = 140, id = 'sc' + (svgUid++), r = rngSeed(pal.seed || 3);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${o.fit || 'xMidYMid slice'}" style="display:block;width:100%;height:100%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky[0]}"/><stop offset="1" stop-color="${pal.sky[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  if (pal.stars) for (let i = 0; i < 26; i++) s += `<rect x="${(r() * W) | 0}" y="${(r() * H * .55) | 0}" width="${r() < .2 ? 2 : 1}" height="${r() < .2 ? 2 : 1}" fill="#fff" opacity="${(.5 + r() * .5).toFixed(2)}"/>`;
  if (pal.aurora) pal.aurora.forEach((c, k) => { s += `<path d="M0 ${30 + k * 14} Q50 ${6 + k * 10} 100 ${30 + k * 6} T200 ${22 + k * 12} V${50 + k * 14} Q150 ${62 + k * 8} 100 ${48 + k * 8} T0 ${58 + k * 10}Z" fill="${c}" opacity=".45"/>`; });
  if (pal.sun) s += `<rect x="${pal.sun.x - pal.sun.r}" y="${pal.sun.y - pal.sun.r}" width="${pal.sun.r * 2}" height="${pal.sun.r * 2}" rx="${pal.sun.round ?? pal.sun.r}" fill="${pal.sun.c}"/><rect x="${pal.sun.x - pal.sun.r - 5}" y="${pal.sun.y - pal.sun.r - 5}" width="${pal.sun.r * 2 + 10}" height="${pal.sun.r * 2 + 10}" rx="${pal.sun.r + 5}" fill="${pal.sun.c}" opacity=".25"/>`;
  pal.layers.forEach((L, k) => {
    const step = pal.step || 8, base = L.y, amp = L.amp;
    let d = '';
    for (let x = 0; x < W; x += step) { const h = Math.round((base + Math.sin(x * .05 + k * 2 + (pal.seed || 0)) * amp + r() * amp * .6) / (pal.step ? 1.5 : 4)) * (pal.step ? 1.5 : 4); d += `<rect x="${x}" y="${H - h}" width="${step + .5}" height="${h}"/>`; }
    s += `<g fill="${L.c}">${d}</g>`;
    if (L.trees) for (let i = 0; i < L.trees; i++) { const x = ((i + .3 + r() * .4) * W / L.trees) | 0, hh = 10 + r() * 14, bw = 6 + r() * 4; s += `<g fill="${L.tc || L.c}"><rect x="${x}" y="${H - base - amp - hh + 4}" width="${bw}" height="${hh}"/><rect x="${x + bw / 2 - 1}" y="${H - base - amp - hh + 4}" width="2" height="${hh + 8}" fill="${L.trunk || '#4a3220'}" opacity=".0"/></g>`; }
  });
  if (pal.crystals) for (let i = 0; i < 7; i++) { const x = (r() * W) | 0, h = 8 + r() * 14; s += `<path d="M${x} ${H - 30} l4 -${h} l4 ${h}z" fill="${pal.crystals}" opacity=".85"/>`; }
  return s + '</svg>';
}
const BACKDROPS = [
  { id: 'bog', name: 'Bog Backdrop', rar: 'rare', price: 25000, how: "Keeper's Shop", pal: { seed: 1, sky: ['#8fb59a', '#d6e8c4'], layers: [{ c: '#6e9a78', y: 34, amp: 8 }, { c: '#4f7d5a', y: 26, amp: 7 }, { c: '#34603f', y: 14, amp: 5 }] } },
  { id: 'canyon', name: 'Canyon Backdrop', rar: 'epic', price: 750000, how: "Keeper's Shop", pal: { seed: 4, sky: ['#ffb27a', '#ffe3b0'], sun: { x: 150, y: 34, r: 12, c: '#fff2c0' }, layers: [{ c: '#e08a58', y: 40, amp: 10 }, { c: '#b8562f', y: 30, amp: 9 }, { c: '#8c3d22', y: 16, amp: 6 }] } },
  { id: 'meadow', name: 'Meadow Backdrop', rar: 'common', price: 0, how: 'Starter', pal: { seed: 7, sky: ['#7fd0ff', '#eafaff'], sun: { x: 40, y: 30, r: 11, c: '#fff6b0' }, layers: [{ c: '#8fd36a', y: 32, amp: 7 }, { c: '#5fb84a', y: 22, amp: 6 }, { c: '#3f9a38', y: 12, amp: 4 }] } },
  { id: 'moonlit', name: 'Moonlit Backdrop', rar: 'rare', price: 60000, how: 'Field Guide milestone', pal: { seed: 9, sky: ['#0f1b3d', '#34508a'], stars: 1, sun: { x: 150, y: 30, r: 11, c: '#eef4ff', round: 11 }, layers: [{ c: '#27406b', y: 34, amp: 8 }, { c: '#1b2f52', y: 24, amp: 7 }, { c: '#122140', y: 13, amp: 4 }] } },
  { id: 'cavern', name: 'Crystal Cavern', rar: 'epic', price: 0, how: 'VIP', pal: { seed: 11, sky: ['#241a3a', '#4a3a6e'], crystals: '#9fe6ff', layers: [{ c: '#3a2d5c', y: 40, amp: 12 }, { c: '#2a2044', y: 28, amp: 9 }, { c: '#1a1330', y: 14, amp: 5 }] } },
  { id: 'dunes', name: 'Dune Backdrop', rar: 'uncommon', price: 12000, how: "Keeper's Shop", pal: { seed: 13, sky: ['#ffd98a', '#fff1c9'], sun: { x: 60, y: 30, r: 10, c: '#fffbe0' }, layers: [{ c: '#f2c36b', y: 36, amp: 9 }, { c: '#e0a84a', y: 24, amp: 8 }, { c: '#c98a32', y: 12, amp: 5 }] } },
  { id: 'pines', name: 'Misty Pines', rar: 'uncommon', price: 15000, how: "Keeper's Shop", pal: { seed: 15, sky: ['#a9c4cf', '#e3eef0'], layers: [{ c: '#7fa3a1', y: 36, amp: 6, trees: 12, tc: '#6f9391' }, { c: '#5c8582', y: 26, amp: 5, trees: 9, tc: '#4f7774' }, { c: '#3e6a67', y: 14, amp: 4, trees: 6, tc: '#325c59' }] } },
  { id: 'sunset', name: 'Sunset Backdrop', rar: 'legendary', price: 0, how: 'Store', pal: { seed: 17, sky: ['#ff7a5a', '#ffd07a'], sun: { x: 100, y: 62, r: 16, c: '#fff3c0' }, layers: [{ c: '#a8463f', y: 34, amp: 8 }, { c: '#7c2f42', y: 22, amp: 6 }, { c: '#4b1f3f', y: 12, amp: 4 }] } },
  { id: 'aurora', name: 'Aurora Backdrop', rar: 'legendary', price: 0, how: 'Field Guide milestone', pal: { seed: 19, sky: ['#0a1330', '#1b4a5a'], stars: 1, aurora: ['#5dffb0', '#b06bff', '#5de0ff'], layers: [{ c: '#12303a', y: 30, amp: 7 }, { c: '#0c212b', y: 18, amp: 5 }] } },
  { id: 'lagoon', name: 'Lagoon Backdrop', rar: 'rare', price: 40000, how: "Keeper's Shop", pal: { seed: 21, sky: ['#6fe0ff', '#d9fbff'], sun: { x: 150, y: 28, r: 10, c: '#fffbe0' }, layers: [{ c: '#35b8d8', y: 30, amp: 6 }, { c: '#1f8fbf', y: 20, amp: 5 }, { c: '#16688f', y: 10, amp: 4 }] } },
];
const bdById = id => BACKDROPS.find(b => b.id === id);

// shop pool (Keeper's Shop rotates 6 of these every 5 minutes)
const SHOP_POOL = [
  { id: 'mossrock', name: 'Mossy Rock', rar: 'common', icon: 'voxel/Decor_MossyRock', price: 2500 }, { id: 'fern', name: 'Fern', rar: 'uncommon', icon: 'voxel/Decor_Fern', price: 6000 },
  { id: 'toadstool', name: 'Toadstool', rar: 'uncommon', icon: 'voxel/Decor_Mushroom', price: 8000 }, { id: 'driftwood', name: 'Driftwood', rar: 'common', icon: 'voxel/Decor_Branch', price: 1800 },
  { id: 'pebbles', name: 'Pebbles', rar: 'common', icon: 'voxel/Layer_Pebbles', price: 900 }, { id: 'leaflitter', name: 'Leaf Litter', rar: 'common', icon: 'voxel/Layer_LeafLitter', price: 1200 },
  { id: 'charcoal', name: 'Charcoal', rar: 'uncommon', icon: 'voxel/Layer_Charcoal', price: 4500 }, { id: 'claybeads', name: 'Clay Balls', rar: 'common', icon: 'voxel/Layer_ClayBalls', price: 1500 },
  { id: 'bd_bog', name: 'Bog Backdrop', rar: 'rare', bd: 'bog', price: 25000 }, { id: 'bd_canyon', name: 'Canyon Backdrop', rar: 'epic', bd: 'canyon', price: 750000 },
  { id: 'bd_dunes', name: 'Dune Backdrop', rar: 'uncommon', bd: 'dunes', price: 12000 }, { id: 'bd_pines', name: 'Misty Pines', rar: 'uncommon', bd: 'pines', price: 15000 },
  { id: 'egg_moss', name: 'Moss Egg', rar: 'common', icon: 'voxel/Egg_Moss', price: 3000 }, { id: 'egg_fern', name: 'Fern Egg', rar: 'uncommon', icon: 'voxel/Egg_Fern', price: 14000 },
];

// where the player can be, and how the world looks there
const AREAS = {
  plot: { name: 'My Terrarium Plot', tag: 'HOME', icon: 'voxel/Terrarium', color: 'blue', prompt: 'Tend your terrarium', open: 'hub', world: { sky: ['#6cc4ff', '#cfeeff'], hill: ['#78c86a', '#54a850', '#3a8a40'] } },
  shop: { name: "The Keeper's Shop", tag: 'MARKET', icon: 'voxel/Keeper', color: 'red', prompt: 'Talk to the Keeper', open: 'keeper', world: { sky: ['#ffa56a', '#ffe0a8'], hill: ['#c98a5a', '#a86a42', '#7c4a2e'] } },
  upgrades: { name: 'Upgrade Hall', tag: 'WORKSHOP', icon: 'voxel/Satchel', color: 'green', prompt: 'Browse upgrades', open: 'upgrades', world: { sky: ['#7ee0b0', '#d8ffe8'], hill: ['#58b88a', '#3f9a72', '#2c7a58'] } },
  hatchery: { name: 'The Hatchery', tag: 'INCUBATORS', icon: 'voxel/Egg_Moss', color: 'gold', prompt: 'Check the incubators', open: 'incubators', world: { sky: ['#ffd77a', '#fff0c0'], hill: ['#d8b25a', '#b88f3e', '#8c6a28'] } },
  wilds: { name: 'The Wilds', tag: 'PvP ON', icon: 'voxel/PvP_Swords', color: 'red', pvp: true, prompt: null, world: { sky: ['#6a2a3a', '#c4604a'], hill: ['#4a1e2e', '#35182a', '#22101e'] } },
};

// weather / daily themes. They drive the shop background, the world sky and the HUD event list.
const THEMES = {
  day: { name: 'Clear Day', icon: 'voxel/Event_ClearDay', sky: ['#6cc4ff', '#cfeeff'], tint: 'rgba(255,230,160,.0)', body: ['#173324', '#102a1c'], accent: '#ffe27a' },
  night: { name: 'Night Time', icon: 'voxel/Event_NightTime', sky: ['#0b1432', '#2a3f78'], tint: 'rgba(20,40,110,.30)', body: ['#0f1c30', '#0a1424'], accent: '#9fb8ff' },
  snow: { name: 'Snowfall', icon: 'voxel/Event_Snowfall', sky: ['#a8c4e0', '#eaf4ff'], tint: 'rgba(190,225,255,.20)', body: ['#1b3140', '#14273a'], accent: '#d8f0ff' },
  toxic: { name: 'Toxic Rain', icon: 'voxel/Event_ToxicRain', sky: ['#35502a', '#8aa84a'], tint: 'rgba(120,230,60,.16)', body: ['#16301a', '#0f2410'], accent: '#a6ff4a' },
  blossom: { name: 'Blossom Bloom', icon: 'voxel/Event_Blossom', sky: ['#ffc2dc', '#fff0f6'], tint: 'rgba(255,170,210,.16)', body: ['#33202e', '#261622'], accent: '#ff9fc9' },
};

// ---------------------------------------------------------------------------------------------
// Game state (all fake, all in memory)
// ---------------------------------------------------------------------------------------------
const G = {
  // round 24: a brand-new player. Everything starts empty; the test sidebar / Admin panel can give things.
  shillings: 0, bio: 0, bioMax: 100, income: 1, rebirths: 0,
  eggs: { moss: 0, pebble: 0, fern: 0, amber: 0, dusk: 0, canopy: 0, primordial: 0 }, eggCap: 30,
  luck: 1, area: 'plot', theme: 'day', pvp: false, firstHatch: true,
  keeperEnds: 0,
  daily: { day: 1, claimed: [], streak: 0 },
  shop: { items: [], tab: 'rotating' },
  creatures: [], holding: [],
  settings: { music: 70, ambience: 55, envAnim: true, shake: true, quality: 'High', particles: true, vines: true },
};
const eggCount = () => Object.values(G.eggs).reduce((a, b) => a + b, 0);
