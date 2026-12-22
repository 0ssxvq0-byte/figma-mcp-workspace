// ONLY subjects the game has no icon for. Anything that already exists (coin, clovers, potions, backdrops, eggs, beetle, terrarium,
// seedling, calendar, gift, box, book, globe, heart, player, rebirth, upgrade, ...) must use the game's own art: never redraw it here.
import * as P from './parts.js'; import { C, at, spark } from './engine.js';
export const ICONS = []; const I = (group, key, name, fn) => ICONS.push({ key, name, group, fn });
const on = (subj, sym, s = .5, x = 194, y = 192, m = .92) => at(112, 114, m, subj) + at(x, y, s, sym);
I('Passes', 'egg_radar', 'Egg Radar', () => P.radar());
I('Passes', 'auto_collect', 'Auto Collect', () => P.magnet(C.red, -38) + spark(34, 214, 20) + spark(226, 212, 14, '#ffc41d') + spark(214, 36, 18, '#ffc41d'));
I('Passes', 'incubator', 'Incubator', () => P.incubator());
I('Events', 'keepers_clearance', "Keeper's Clearance", () => P.tag());
I('Events', 'terrarium_fair', 'Terrarium Fair', () => P.tent());
I('Events', 'start_event', 'Start Event', () => P.btn(C.green, 'play'));
I('Events', 'stop_event', 'Stop Event', () => P.btn(C.red, 'stop'));
I('Moderation', 'freeze', 'Freeze', () => P.snowflake());
I('Moderation', 'jail', 'Jail', () => P.jailbars());
I('Moderation', 'kick', 'Kick', () => at(100, 124, 1, P.door()) + at(186, 158, .6, P.arrow(C.red, 90)));
I('Moderation', 'ban', 'Ban', () => P.prohibit());
I('Moderation', 'ban_list', 'Ban List', () => on(P.doc(), P.prohibit(), .54, 180, 192, 1));
I('Player', 'walk_speed', 'Walk Speed', () => at(150, 128, 1, P.shoe(C.blue)) + at(114, 128, 1, P.lines()));
I('Player', 'jump_power', 'Jump Power', () => at(128, 176, .88, P.spring()) + at(128, 74, .62, P.arrow(C.green)));
I('Player', 'teleport', 'Teleport', () => P.portal());
I('Server', 'server', 'Server (info / server-only)', () => P.server());
I('Server', 'data', 'Player Data / Erase Data', () => P.db());
I('Server', 'income', 'Income', () => P.bars());
I('Server', 'notifications', 'Notifications', () => P.bell());
I('Server', 'build_tools', 'Build Tools', () => P.wrench() + P.hammer());
