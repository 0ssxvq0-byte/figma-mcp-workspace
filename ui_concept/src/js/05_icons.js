'use strict';
// ====================================================================================================
// UI ICONS: all from gvesster's "Free Icon Pack 3.0.1 (Basic)" (free for commercial use, see ICON_PACK_LICENSE.txt).
// Imported by tools/import_pack.py into assets/pk/<name>.png. In Roblox each one is a single ImageLabel.
// Voxel (3D) art is kept for collectibles only: creatures, eggs, decor, Shillings, ferns.
// The Rebirth logo keeps its original art (misc/rebirth), as requested.
// ====================================================================================================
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
// Robux symbol: the pack's green Robux coin (the colour argument is kept for old call sites and ignored)
const rbxIcon = (px, _col) => PK('robux', px, 'vertical-align:middle;flex:none');
