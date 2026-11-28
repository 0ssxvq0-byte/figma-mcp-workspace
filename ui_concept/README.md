# Build a Terrarium: interactive UI concept

Open `dist/Build_a_Terrarium_UI_Concept.html` in any desktop browser (Chrome / Edge). It is one self-contained file:
no server, no internet needed. The game UI runs in a 1920x1080 stage on the left; the **test sidebar** on the right opens every
screen and triggers every state. Collapse the sidebar with the burger button at the top right.

## What is in it
- **HUD**: new voxel cog (Settings), a live **section indicator** (area name, PvP chip, title card on change), teleport tabs +
  `[E]` interaction prompt, count-up Shillings with floaters, Bioactivity flash and plant bounce, weather-linked event list.
- **Keeper's Shop**: living, weather-themed window (Clear Day, Night, Snow, Toxic Rain, Blossom): haze, particles, frame ornaments;
  buy feedback, sold-out stamp, animated restock, permanent upgrades tab.
- **Hatch**: incubator pop-ups, egg shake and crack, then the **3D collectible card** (13 depth layers, cursor pitch/yaw parallax,
  specular glare, hidden holo foil that only shows when tilted, spin-in entrance, rarity scaling).
- **Release**: confirm, **hold-to-release** (growing shake, white fill rising inside the border) and bulk release.
- **Terrarium**: tank view with draggable props, Edit Tank (drag and drop items, layers, backdrops), the **Fine-Tune slider overlay**
  (position, height, scale, rotation, flip; `T` key), My Terrarium hub (Creatures / Holding / Stats).
- **Daily Rewards**, **Notifications** (stacking and merging toasts, Wilds banners, rare-hatch strip, event card, egg-banked flight),
  Store, Field Guide, Upgrades, Egg Inventory, Settings + Codes, Welcome Back, Rebirth.
- Test sidebar extras: animation speed (0.5x to 2.5x), sound, particle quality, vines, screen shake.

Creature art is placeholder. Numbers, items and prices are fake.

## Rebuilding
`node build.js` bundles `src/` and `assets/` into `dist/`. `qa/` holds the Playwright scripts used to test it
(`clicks.js` clicks every sidebar button and reports runtime errors; `perf.js` measures frame rate).

## Notes for the Roblox port (later)
- Timings and easing names mirror `TweenService` (Quad / Back / Elastic) and live in `src/js/01_core.js` and `src/css/00_base.css`.
- Web-only tricks that need a Roblox equivalent: CSS 3D (use `ViewportFrame`), blend modes on the foil (pre-baked foil images + `UIGradient`),
  canvas particles (2D UI `ParticleEmitter`), rounded-corner clipping (a `UICorner` frame with a `UIGradient` transparency step for the hold fill).
- New voxel icons (gear + six redesigned eggs) are in `tools/hud/assets/voxel/`, models in `tools/voxel/models.js`.
