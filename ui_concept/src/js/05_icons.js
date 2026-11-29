'use strict';
// ====================================================================================================
// FLAT UI ICONS (2D, white with an ink outline, one accent colour). Used for menu / system icons.
// Voxel (3D) art is kept for in-world and collectible things only: eggs, Field Guide, ferns, creatures.
// ====================================================================================================
const FI = (() => {
  const INK = '#0b0f1d', S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const wrap = (body, px) => `<svg class="fi" viewBox="0 0 64 64" width="${px}" height="${px}" style="display:block;overflow:visible;flex:none;filter:drop-shadow(0 3px 0 rgba(0,0,0,.35))">${body}</svg>`;
  const arrow = (d, tip, c = '#fff') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="${tip}" fill="${c}" ${S}/>`;
  return {
    gear(px = 56, fill = '#fff') {
      let p = ''; const n = 8;
      for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; [[-.3, 21], [-.17, 28.5], [.17, 28.5], [.3, 21]].forEach(([t, r]) => p += `${p ? 'L' : 'M'}${(32 + Math.cos(a + t) * r).toFixed(1)} ${(32 + Math.sin(a + t) * r).toFixed(1)}`); }
      return wrap(`<path fill-rule="evenodd" d="${p}ZM32 23.5a8.5 8.5 0 1 0 .01 0Z" fill="${fill}" ${S}/><circle cx="32" cy="32" r="14" fill="none" stroke="#c7d2e0" stroke-width="3"/>`, px);
    },
    // everything below comes from the Phosphor icon pack (no hand-drawn icons)
    calendar: (px = 56) => PI('calendar-check', px),
    rebirth: (px = 56) => IMG('misc/rebirth', `width:${px}px;height:${px}px`),
    trash: (px = 44) => PI('trash', px), rotate: (px = 44) => PI('arrow-clockwise', px), drop: (px = 44) => PI('drop', px, '#5fd0f2'),
    check: (px = 40) => PI('check-circle', px, '#8ae712'), info: (px = 40) => PI('info', px, '#5fd0f2'), warn: (px = 40) => PI('warning-circle', px, '#ff5a6c'),
    lock: (px = 36) => PI('lock-simple', px, '#ffd54a'), music: (px = 40) => PI('music-notes', px), leaf: (px = 40) => PI('leaf', px, '#8ae712'),
    speaker: (px = 40) => PI('speaker-high', px), spider: (px = 40) => PI('bug', px, '#c9b8ff'), bug: (px = 40) => PI('bug-beetle', px, '#ff6a7a'),
    tree: (px = 40) => PI('tree', px, '#6ada12'), swords: (px = 40) => PI('sword', px, '#e8eef6'), sparkle: (px = 40) => PI('sparkle', px, '#ffd54a'),
  };
})();
