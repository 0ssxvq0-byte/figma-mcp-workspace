import { THREE, C, ball, ell, rbox, disc, tor, tube, ext, rext, cyl, cone } from './lib.js';
import { P } from './parts.js';
const G = () => new THREE.Group(), PI = Math.PI;
export const ICONS = [];
const I = (key, name, group, fn, view) => ICONS.push({ key, name, group, fn, view });
const B = (g, col, sym, x = .72, y = -.62, s = 1) => { const b = P.badge(P.BC[col] || col, sym); b.position.set(x, y, .5); b.scale.setScalar(s); g.add(b); return g; };
const WB = (main, col, sym, o = {}) => { const g = G(); main.position.x -= .12; main.position.y += .1; g.add(main); B(g, col, sym); return g; };
const S = (o, s) => { o.scale.setScalar(s); return o; };
const eggs = (c) => S(P.egg(c), 1);

// --- Store / events ---
I('egg_radar', 'Egg Radar (pass)', 'Store', () => { const g = G(); g.add(P.egg().at(-.15, -.05, 0)); const r = P.ringArcs(); r.position.set(.28, .12, .4); r.scale.setScalar(.9); r.rotation.z = .1; g.add(r); g.add(P.sparkle(.2).at(-.75, .85, .3)); return g; });
I('auto_collect', 'Auto Collect (pass)', 'Store', () => { const g = G(); g.add(S(P.magnet(), 1.05).at(0, .15, 0)); g.add(S(P.coin(), .62).at(.55, -.72, .5)); g.add(P.sparkle(.2).at(.8, .85, .3)); g.add(P.sparkle(.14).at(-.9, .4, .3)); return g; });
I('potion_pack', 'Potion Pack', 'Store', () => { const g = G(); g.add(S(P.flask('#8a55f0'), .8).at(-.8, -.25, 0)); g.add(S(P.flask('#2f8cff'), .8).at(.8, -.25, 0)); g.add(S(P.flask('#35e06a'), 1.0).at(0, .0, .5)); return g; });
I('double_luck', 'Event: Double Luck', 'Events', () => { const g = G(); g.add(S(P.clover(), 1.2).at(-.12, .12, 0)); const t = G(); const two = ext([[-.3, .32], [.3, .32], [.3, .02], [-.1, -.22], [.3, -.22], [.3, -.42], [-.3, -.42], [-.3, -.1], [.1, .12], [-.3, .12]].map(p => [p[0], p[1]]), .16, '#ffd94a', { bevel: .05, cc: .9 }); g.add(S(two, 1.0).at(.72, -.55, .5)); return g; });
const x2 = (col) => { const g = G(); g.add(rbox(.34, .1, .1, .04, col).rot(0, 0, PI / 4).at(-.36, -.08, 0)); g.add(rbox(.34, .1, .1, .04, col).rot(0, 0, -PI / 4).at(-.36, -.08, 0)); g.add(tube([[-.2, .2, 0], [-.02, .36, 0], [.2, .22, 0], [.12, .0, 0], [-.22, -.3, 0], [.28, -.3, 0]].map(p => [p[0] + .28, p[1], p[2]]), .09, col, { cc: .9 })); return g; };
I('double_luck', 'Event: Double Luck', 'Events', () => { const g = G(); g.add(S(P.clover(), 1.2).at(-.1, .15, 0)); const t = x2('#ffd94a'); t.scale.setScalar(1.35); t.position.set(.5, -.64, .55); g.add(t); return g; });
ICONS.splice(ICONS.findIndex((x, i, a) => x.key === 'double_luck'), 1); // drop first duplicate def
I('double_income', 'Event: Double Income', 'Events', () => { const g = G(); g.add(S(P.coin(), 1.15).at(-.1, .15, 0)); const t = x2('#6be86f'); t.scale.setScalar(1.35); t.position.set(.5, -.64, .55); g.add(t); return g; });
I('fast_hatch', 'Event: Fast Hatch', 'Events', () => { const g = G(); g.add(P.egg().at(-.18, 0, 0)); g.add(S(P.bolt(), .95).at(.6, -.2, .5)); return g; });
I('bloom_hour', 'Event: Bloom Hour', 'Events', () => { const g = G(); g.add(S(P.blossom(), 1.15).at(-.1, .1, 0)); const c = P.clock(.4); c.position.set(.68, -.62, .55); g.add(c); return g; });
I('lost_hatchling', 'Event: Lost Hatchling', 'Events', () => B(WB(P.beetle(), 'gold', 'q'), 'gold', 'q'));
ICONS.pop();
I('lost_hatchling', 'Event: Lost Hatchling', 'Events', () => { const g = G(); g.add(P.beetle().at(-.12, .05, 0)); B(g, 'gold', 'q'); return g; });
I('guardian_slumber', 'Event: Guardian Slumber', 'Events', () => { const g = G(); g.add(S(P.shield(), 1.0).at(-.1, -.1, 0)); const z = P.badge('#6b3fd1', 'z'); z.position.set(.7, .7, .5); z.scale.setScalar(.75); g.add(z); return g; });
I('keepers_clearance', "Event: Keeper's Clearance", 'Events', () => S(P.tag(), 1.1));
I('terrarium_fair', 'Event: Terrarium Fair (weekly)', 'Events', () => P.tent());
I('backdrop_rainforest', 'Backdrop: Rainforest', 'Events', () => { const g = G(); g.add(P.panel('#27b46a')); g.add(S(P.palm(), .6).at(-.35, -.1, .2)); g.add(S(P.sprout(), .5).at(.35, -.15, .2)); return g; });
I('backdrop_underwater', 'Backdrop: Underwater', 'Events', () => { const g = G(); g.add(P.panel('#2f9cff')); g.add(rbox(1.3, .24, .14, .06, '#f1d38a', { noOutline: true }).at(0, -.4, .18)); g.add(S(P.fish(), .6).at(.05, .1, .25)); return g; });
I('backdrop_preview', 'Backdrop Demo/Preview', 'Events', () => { const g = G(); g.add(P.panel('#7fd0ff')); g.add(S(P.mountain(), .75).at(0, -.2, .2)); g.add(ball(.14, '#ffd21a', { noOutline: false }).at(.42, .28, .22)); const e = P.badge('#2f8cff', 'eye'); e.position.set(.72, -.58, .5); e.scale.setScalar(.8); g.add(e); return g; });
I('badge_global', 'Global-event badge', 'Badges', () => { const g = G(); g.add(P.globe(.8)); g.add(P.sparkle(.22).at(.85, .85, .4)); return g; });
I('badge_server', 'Server-only badge', 'Badges', () => { const g = G(); g.add(P.server().at(0, -.05, 0)); g.add(P.sparkle(.22).at(.85, .8, .4)); return g; });

// --- Moderation ---
I('freeze', 'Freeze', 'Moderation', () => S(P.snowflake(), 1.1));
I('jail', 'Jail', 'Moderation', () => P.jail());
I('kick', 'Kick', 'Moderation', () => { const g = G(); g.add(P.door().at(-.35, 0, 0)); g.add(S(P.arrow('#ef3f55'), .75).at(.62, 0, .45)); return g; });
I('ban', 'Ban', 'Moderation', () => { const g = G(); g.add(disc(.85, .32, '#ef3f55', { cc: .9 })); g.add(tor(.52, .1, '#fff', { noOutline: true }).at(0, 0, .17)); g.add(rbox(1.0, .18, .14, .07, '#fff', { noOutline: true }).rot(0, 0, -PI / 4).at(0, 0, .2)); return g; });
I('respawn', 'Respawn', 'Moderation', () => { const g = G(); g.add(S(P.person(), .7).at(0, -.05, 0)); g.add(S(P.arrowRing('#35c95a'), 1.05).rot(0, 0, 1.0).at(0, 0, -.1)); return g; });
I('heal', 'Heal', 'Moderation', () => { const g = G(); g.add(P.heart().at(-.1, .1, 0)); B(g, 'green', 'plus'); return g; });
I('walk_speed', 'Walk Speed', 'Moderation', () => { const g = G(); g.add(P.boot().at(.15, 0, 0)); g.add(P.speedLines().at(.1, .1, 0)); return g; });
I('jump_power', 'Jump Power', 'Moderation', () => { const g = G(); g.add(S(P.bigArrow('#3fd45e'), .72).at(0, .35, 0)); g.add(P.spring().at(0, -.25, 0)); return g; });
I('reset_player', 'Reset Player', 'Moderation', () => { const g = G(); g.add(S(P.person(), .7).at(0, -.05, 0)); g.add(S(P.arrowRing('#ff9322'), 1.05).rot(0, 0, 1.0).at(0, 0, -.1)); return g; });

// --- Economy ---
const cb = (col, sym) => () => { const g = G(); g.add(S(P.coin(), 1.15).at(-.12, .12, 0)); B(g, col, sym); return g; };
I('give_shillings', 'Give Shillings', 'Economy', cb('green', 'plus'));
I('take_shillings', 'Take Shillings', 'Economy', cb('red', 'minus'));
I('set_shillings', 'Set Shillings', 'Economy', cb('blue', 'eq'));
I('set_rebirths', 'Set Rebirths', 'Economy', () => { const g = G(); g.add(S(P.arrowRing('#8a55f0'), 1.2).rot(0, 0, .9).at(-.1, .1, 0)); B(g, 'blue', 'eq'); return g; });
I('rebirth_now', 'Rebirth Now', 'Economy', () => { const g = G(); g.add(S(P.arrowRing('#8a55f0'), 1.25).rot(0, 0, .9)); g.add(S(P.bolt('#ffd21a'), .55).at(0, 0, .25)); return g; });
I('set_income', 'Set Income', 'Economy', () => { const g = G(); g.add(P.bars().at(-.1, .05, 0)); B(g, 'blue', 'eq'); return g; });
I('set_upgrade', 'Set Upgrade', 'Economy', () => { const g = G(); g.add(S(P.bigArrow('#ff9322'), .95).at(-.1, .1, 0)); g.add(rbox(.8, .16, .3, .06, '#ffc61a').at(-.1, -.68, 0)); B(g, 'blue', 'eq'); return g; });

// --- Eggs ---
const eb = (col, sym) => () => { const g = G(); g.add(P.egg().at(-.12, .08, 0)); B(g, col, sym); return g; };
I('give_egg', 'Give Egg', 'Eggs', eb('green', 'plus'));
I('spawn_egg', 'Spawn Egg', 'Eggs', () => { const g = G(); g.add(P.egg().at(0, 0, 0)); g.add(P.sparks([.8, .85, .3, .22], [-.85, .5, .3, .14], [.9, -.2, .3, .12], [-.7, -.8, .3, .1])); return g; });
I('global_spawn_egg', 'Global Spawn Egg', 'Eggs', () => { const g = G(); g.add(P.egg().at(-.15, .08, 0)); const gl = P.globe(.42); gl.position.set(.62, -.55, .5); g.add(gl); return g; });
I('drop_egg', 'Drop Egg', 'Eggs', () => { const g = G(); g.add(P.egg().at(0, -.25, 0)); [-.6, .6].forEach(x => g.add(S(P.bigArrow('#2f9cff'), .38).rot(0, 0, PI).at(x, .72, .2))); return g; });
I('clear_eggs', 'Clear Eggs', 'Eggs', eb('red', 'x'));
I('hatch_now', 'Hatch Now', 'Eggs', () => { const g = G(); g.add(P.eggHalf().at(0, -.1, 0)); const b = P.beetle(); b.scale.setScalar(.62); b.position.set(0, .22, .02); g.add(b); g.add(P.sparks([.8, .8, .3, .2], [-.8, .7, .3, .12])); return g; });
I('eggs_menu', 'Eggs menu', 'Eggs', () => { const g = G(); g.add(S(P.egg('#ffb6d6', { spotCol: '#d0558f' }), .78).at(-.95, -.2, 0)); g.add(S(P.egg('#9fd6ff', { spotCol: '#3f86cc' }), .78).at(.95, -.2, 0)); g.add(S(P.egg('#ffe05a', { spotCol: '#d99a10' }), .95).at(0, .05, .5)); return g; });
I('hatch_skip', 'Hatch Skip', 'Eggs', eb('blue', 'ff'));
I('incubator', 'Incubator', 'Eggs', () => P.dome());

// --- Terrarium / world ---
I('fill_terrarium', 'Fill Terrarium', 'Terrarium', () => { const g = G(); g.add(P.jar().at(-.1, .08, 0)); B(g, 'green', 'plus'); return g; });
I('reset_terrarium', 'Reset Terrarium', 'Terrarium', () => { const g = G(); g.add(P.jar().at(-.1, .08, 0)); g.add(S(P.arrowRing('#ff9322'), .55).rot(0, 0, 1).at(.62, -.5, .6)); return g; });
I('set_bio', 'Set Bio Activity', 'Terrarium', () => { const g = G(); g.add(P.leaf().at(-.1, .1, 0).sc(1.1)); B(g, 'blue', 'eq'); return g; });
I('timelapse', 'Time-lapse', 'Terrarium', () => { const g = G(); g.add(P.clock(.78).at(-.1, .1, 0)); B(g, 'orange', 'ff'); return g; });
I('skip_growth', 'Skip Growth', 'Terrarium', () => { const g = G(); g.add(P.sprout(1.25).at(-.12, .05, 0)); B(g, 'blue', 'ff'); return g; });
const cr = (col, sym) => () => { const g = G(); g.add(P.beetle().at(-.12, .05, 0)); B(g, col, sym); return g; };
I('give_creature', 'Give Creature', 'Creatures', cr('green', 'plus'));
I('spawn_creature', 'Spawn Creature', 'Creatures', () => { const g = G(); g.add(P.beetle()); g.add(P.sparks([.85, .85, .3, .22], [-.9, .5, .3, .14], [.9, -.1, .3, .12])); return g; });
I('clear_creatures', 'Clear Creatures', 'Creatures', cr('red', 'x'));
I('give_plant', 'Give Plant', 'Creatures', () => { const g = G(); g.add(P.sprout(1.25).at(-.12, .05, 0)); B(g, 'green', 'plus'); return g; });
I('discover', 'Discover (Field Guide)', 'Guide', () => { const g = G(); g.add(P.book().at(-.15, .05, 0)); g.add(S(P.mag(), .85).at(.42, -.42, .5)); return g; });

// --- Events control ---
I('start_event', 'Start Event', 'Events', () => { const g = G(); g.add(disc(.82, .34, '#2fc255', { cc: .9 })); g.add(tor(.62, .03, '#bff5c8', { noOutline: true, alpha: .7 }).at(0, 0, .18)); const p = ext([[-.24, -.38], [-.24, .38], [.42, 0]], .16, '#fff', { bevel: .07, noOutline: true }); p.position.set(.04, 0, .2); g.add(p); return g; });
I('stop_event', 'Stop Event', 'Events', () => { const g = G(); g.add(disc(.82, .34, '#ef3f55', { cc: .9 })); g.add(tor(.62, .03, '#ffc4cc', { noOutline: true, alpha: .7 }).at(0, 0, .18)); g.add(rbox(.5, .5, .2, .12, '#fff', { noOutline: true }).at(0, 0, .2)); return g; });
I('restock', 'Restock', 'Shop', () => { const g = G(); g.add(S(P.crate(), .95).at(-.15, -.1, 0)); g.add(S(P.arrowRing('#35c95a'), .7).rot(0, 0, 1).at(.45, .5, .6)); return g; });
I('add_stock', 'Add Stock', 'Shop', () => { const g = G(); g.add(S(P.crate(), 1).at(-.15, .05, 0)); B(g, 'green', 'plus'); return g; });
I('daily_ready', 'Daily Ready', 'Shop', () => { const g = G(); g.add(P.calendar().at(-.1, -.05, 0)); B(g, 'red', 'ex', .62, .62, .85); return g; });
I('server_luck_admin', 'Server Luck (admin)', 'Server', () => { const g = G(); g.add(S(P.server(), .85).at(.3, -.2, -.1)); g.add(S(P.clover(), .95).at(-.35, .35, .35)); return g; });
I('give_backdrop', 'Give Backdrop', 'Give', () => { const g = G(); g.add(P.panel('#7fd0ff').at(-.1, .1, 0)); g.add(S(P.mountain(), .65).at(-.1, -.05, .2)); B(g, 'green', 'plus'); return g; });
I('give_item', 'Give Item', 'Give', () => { const g = G(); g.add(P.gift().at(-.1, .05, 0)); B(g, 'green', 'plus'); return g; });
I('global_message', 'Global Message', 'Server', () => { const g = G(); g.add(P.megaphone().at(-.15, .05, 0)); const gl = P.globe(.36); gl.position.set(.66, -.58, .5); g.add(gl); return g; });
I('world_scale', 'World Scale', 'Players', () => { const g = G(); g.add(P.globe(.72)); g.add(P.cornerArrows()); return g; });
I('player_scale', 'Player Scale', 'Players', () => { const g = G(); g.add(S(P.person(), 1).at(-.2, -.05, 0)); g.add(S(P.vArrow(), .9).at(.72, .0, .2)); return g; });
I('teleport', 'Teleport / Places', 'Players', () => { const g = G(); g.add(S(P.portal(), 1.15)); g.add(P.sparks([.85, .8, .4, .16], [-.9, -.6, .4, .12])); return g; });
I('go_to_player', 'Go To Player', 'Players', () => { const g = G(); g.add(S(P.arrow('#3fd45e'), .8).at(-.55, 0, .1)); g.add(S(P.person(), .85).at(.5, -.05, 0)); return g; });
I('player_data', 'Player Data', 'Players', () => { const g = G(); g.add(S(P.person(), .85).at(-.45, .0, 0)); g.add(S(P.db('#19c3b0'), .62).at(.5, -.1, .2)); return g; });
I('server_info', 'Server Info', 'Server', () => { const g = G(); g.add(P.server().at(-.1, .0, 0)); B(g, 'blue', 'info', .7, .55, .85); return g; });
I('time_of_day', 'Time of Day', 'Server', () => { const g = G(); g.add(S(P.sun(), 1.1).at(-.1, .1, 0)); g.add(S(P.moon(), .8).at(.62, -.52, .5)); return g; });
I('test_notifications', 'Test Notifications', 'Server', () => { const g = G(); g.add(P.bell().at(-.1, .05, 0)); B(g, 'red', 'ex', .68, .6, .85); return g; });
I('build_tools', 'Build Tools', 'Server', () => { const g = G(); g.add(P.hammer().at(-.25, 0, 0)); g.add(P.wrench().at(.45, -.05, .1).sc(.95)); return g; });
I('ban_list', 'Ban List', 'Moderation', () => { const g = G(); g.add(P.doc().at(-.1, .1, 0)); B(g, 'red', 'ban'); return g; });
I('erase_data', 'Erase Data', 'Server', () => { const g = G(); g.add(S(P.db(), .85).at(-.1, .05, 0)); B(g, 'red', 'x'); return g; });
I('fresh_start', 'Fresh Start', 'Server', () => { const g = G(); g.add(S(P.sprout(), 1.25).at(0, .0, 0)); g.add(P.sparks([.75, .8, .3, .22], [-.8, .55, .3, .14], [.8, -.1, .3, .12])); return g; });
I('duel', 'Duel', 'Players', () => P.crossedSwords());
I('encounter', 'Encounter', 'Creatures', () => { const g = G(); g.add(P.beetle().at(-.12, .05, 0)); B(g, 'red', 'ex', .68, .62, .85); return g; });
I('eco_debug', 'Eco Debug', 'Server', () => { const g = G(); g.add(P.leaf().at(-.15, .15, 0)); g.add(S(P.mag(), 1).at(.25, -.3, .5)); return g; });
I('potion_active', 'Potion Active timer', 'Shop', () => { const g = G(); g.add(P.flask('#35e06a').at(-.1, .05, 0)); const c = P.clock(.38); c.position.set(.68, -.62, .55); g.add(c); return g; });
