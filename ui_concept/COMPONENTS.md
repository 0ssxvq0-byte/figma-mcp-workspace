# UI Components → Roblox templates

Every screen in the concept is assembled from these pieces. Each one should become **one template** in
`ReplicatedStorage.UITemplates` (or a ModuleScript factory) so screens are cloned and snapped together, never hand-built.
Open **Component Library** in the test sidebar to see all of them live.

| Web component | What it is | Roblox build |
|---|---|---|
| `T(text, {fs, tf})` | Gradient-filled text with a thin ink outline (≈7.5% of size, max 3px) | `TextLabel` + `UIGradient` (fill) + `UIStroke` (Thickness 1.5–2, Color #0b0f1d, LineJoinMode Round) |
| `skin(color, inner)` | The faceted, outlined surface used by buttons, headers and tabs | `ImageLabel` (9-slice, SliceCenter) per colour **or** `Frame` + `UICorner` + `UIStroke` + `UIGradient`; inner `Frame` for the top highlight |
| `UI.Button({label, color, size, w, icon})` | Skin + centred label (+ optional icon). Sizes S 44 / M 56 / L 72 / XL 84 px | `ImageButton` template with `UIListLayout` (Horizontal, Center, Padding 6) holding optional icon `ImageLabel` + text label. One template, colour swapped by attribute |
| `UI.Header(title, color)` | Coloured title bar on every panel/dialog, with close X | `Frame` template: skin + title `TextLabel` + red close `UI.Button` anchored right (AnchorPoint 1,0.5) |
| `UI.Frame` | Panel body: dark green, ink border, faint studs | `Frame` + `UICorner` + `UIStroke` + tiled studs `ImageLabel` (ScaleType Tile, ImageTransparency .9) |
| `UI.Pill(text, rarity)` | Rarity tag | `TextLabel` + `UICorner` + `UIStroke` + `UIPadding`, AutomaticSize X |
| `UI.Section` | Small cream section label | `TextLabel`, left aligned |
| `UI.Bar` | Progress bar with centred label | `Frame` (track) + fill `Frame` (Size X = progress) + `TextLabel` |
| `UI.Toggle` / `MiniSlider` / `Steps` | Settings controls | `ImageButton` toggle with knob tween; slider = track + knob dragged with `UserInputService` |
| Top notice (`Notify.plaque`) | No box: a soft dark band that fades out at both ends (64px), 2.5D icon that pops in, small accent label over a white title, sub/timer inline after a thin divider, one accent hairline under it that shrinks to the centre while shown. Band opens from the centre. Toasts (`.toast.tns`) are the same band at 50px with no label. Used for restocks, zones, events, PvP, hatches, admin broadcasts | `Frame` with a horizontal `UIGradient` on BackgroundTransparency (1 -> 0.2 -> 0.2 -> 1), `UIListLayout` Horizontal; hairline = `Frame` 2px with `UIGradient`, Size X tweened 1 -> 0 from AnchorPoint 0.5; enter: band Size X 0 -> full (Quad Out 420ms), icon scale 0 -> 1.12 -> 1 |
| `Notify.strip` (`.strip`) | Horizontal moss-green band that fades out on both ends, a leafy vine instead of hairlines, leaf sprigs by the label, text centred (zones, restock, events, toasts, hatch popups) | `Frame` with `UIGradient` Transparency `0→1, .2→0.1, .8→0.1, 1→1`; top/bottom vine = tiled `ImageLabel` (ScaleType Tile) with its own fading `UIGradient`; centred `UIListLayout` of labels |
| Toast `replace` | A toggle notification (PvP Enabled / Disabled) updates the same toast instead of stacking "x20" | Keep one toast per key; on repeat, swap text + colour and restart its timer |
| Keeper tile (`Shop.rowHTML`) | Name, one "Rarity · N left" line, art on a rarity glow, full-width buy bar inset 14px from the bottom. Sold out = tile dims, bar turns grey "Sold Out" | `Frame` in a 3-column `UIGridLayout` (row 262px); sold out = `TweenService` on ImageTransparency/colour, no stamp |
| Store wide card + tile (`Store.wide` / `Store.tile`) | Bright two-tone card with diagonal stripes; wide: title, desc, art, tag + strike price + buy row; tile: title, desc, art, buy row | `Frame` + `UIGradient` + striped `ImageLabel`; buy row = green price `ImageButton` + blue gift `ImageButton` in a `UIListLayout` |
| Store divider (`.sdiv`) | Wooden band with fading ends and a centred section label | `Frame` with a brown `UIGradient` (Transparency fading at both ends) + `TextLabel` |
| Incubator badge (`Incubators.card`) | Equal-size floating badge with a tail: egg in a circular progress ring, name, status/timer, one button | `BillboardGui` above each incubator; ring = two half-circle `ImageLabel`s rotated by progress (or a radial-progress sprite sheet) |
| Layer stack (`Edit` > YOUR TANK) | Rows slide apart to open a gap under the pointer; a dashed preview shows where the dragged layer lands | `UIListLayout` rows; on drag, insert an empty `Frame` spacer at the hovered index and tween its Size Y 0→38 |
| Icon (`PK(name)`) | Hybrid set. Pack icons live in `assets/pk` (built by `tools/import_flat_pack.py`): the standard upright flat `2nd` variants by default; currencies (Robux in white, Shilling coin with a leaf emblem, coin piles) and the event clovers use the tilted `1st` art mirrored so every tilted icon leans LEFT; potions are the pack's `1st` potions traced 1-to-1 into editable SVG (`tools/trace_svg.py`). Our own drawn icons (`src/js/05_icons.js`) fill every other name: settings (see-through centre hole), calendar, book (bookmark under the pages), gift, check, pin, rotate, admin, globe, trash | Upload each PNG/SVG once; `node tools/icons/final_sheet.js out.png` shows exactly what the UI uses and where each icon comes from |
| Admin Panel (`Admin.def`) | Broadcast bar (Global / This Server switch, message, Send) + collapsible sections (Events, Give, Moderation, Teleport, Other) + player list that sets the target | Section = header `ImageButton` + body `Frame` with `ClipsDescendants`, Size Y tweened 0 to content height; only one open. Kick/Ban need a second click ("Sure?"). Check admin rights on the server |
| Gift pane (`Store.gift`) | Store window slides left, a red pane expands from the gap with the item + every player in the server | Tween the Store frame Position X, then the pane's Size X from 0; rows fade in one by one |
| Purchase lock | The buy that empties stock (or buys a backdrop) disables the button on that same click, before any animation | Set a `Debounce`/`Locked` attribute before the RemoteFunction call and check stock/ownership on the server too |
| Hatch card (`HatchCard.build`) | Layered 3D card | `ViewportFrame` for the creature + stacked `ImageLabel`s offset by tilt (parallax), see the porting brief |
| Hold button (`Release`) | Red skin; white fill grows left→right inside the border; label colour wipes red→white | Skin with `ClipsDescendants`; fill `Frame` Size X tweened by hold time; label uses `UIGradient` with a hard stop at the same X (Offset driven every frame) |

## Rules that keep things aligned
- Everything is laid out on a **1920×1080** reference; use `Scale` sizes + `UIAspectRatioConstraint` per panel.
- Centre text with `TextXAlignment Center` **and** let the label fill its parent: never offset text by hand.
- Icons are the pack's TRUE FLAT "2nd" variants (assets/pk, imported by `tools/import_flat_pack.py`); only icons with no flat equivalent fall back to the drawn versions in `src/js/05_icons.js`.
  Collectibles (creatures, eggs, decor, currency) keep the voxel art.
- Outlines: panels/buttons 3px ink, text stroke about 7.5% of the size (max 3px).
- Motion: entrances 220–600 ms `Quint`/`Back` Out; exits 160–260 ms `Quad` In. All durations divide by the speed setting.

| Tactile feel (`src/css/99_polish.css`) | One motion language: hover = springy lift (`--e-spring`), press = fast snap down + slight darken (`--e-snap`, 70ms), release springs back; icons inside buttons spring separately; toggles squash their knob; slider thumbs grow; white focus ring; reduced-motion respected | TweenService: hover Back Out 0.28s to Y -3 / scale 1.04, press Quad Out 0.07s to Y +2 / scale 0.95, release Back Out 0.28s |
| Chat banner (`Notify.chat`) | Admin global / server message across the top: a dark rounded bar with a coloured edge (purple global, blue server), a small tag, the sender's name in gold, a verified badge (tilted rounded blue square with a white tick) and the message in white | `Frame` (UICorner 8, left edge Frame 6px) with a horizontal `UIListLayout`; badge = `ImageLabel` rotated 10 degrees |
| Tutorial (`Tutorial.start`) | Welcome card with Yes and a corner Skip; a world step (glowing egg with an E key); spotlight steps: four dim Frames around the target so only the lit button is clickable, a pulsing ring, a bobbing pointer and one line of text | One ScreenGui, high `DisplayOrder`; dim = 4 Frames sized from the target's `AbsolutePosition/AbsoluteSize` (tween 0.46s Back Out), ring = `UIStroke`, pointer = `ImageLabel` looped |
| Settings reaction | A toggled row flashes green for ~0.5s (neutral dip when turned off); Cute Creatures pops low-poly hearts, Environment Animation pops leaves, PvP pops red sparks | Tween the row `UIStroke` transparency + a short `ParticleEmitter:Emit` |
| Starter timer | Plain tilted text, no pill: top-right of the HUD pack and of the Store card | `TextLabel` Rotation 8 to 10 |

| Chat banner (round 16) | Wide dark band fading out at both ends, no tag: sender name (yellow, bold, thick black stroke), sharp-cornered tilted blue verified badge, message in pure white (thin stroke) | `Frame` with horizontal `UIGradient` on transparency; badge `ImageLabel` Rotation 9 |
| Server Luck tiers | One card that levels up: buying starts the event for everyone, then the card swaps to the next tier (x1>x2 green, x2>x4 gold, x4>x8 rainbow). Prices 49 / 149 / 440 Robux. No gift button | `STORE.luck` table; server increments the shared luck value and replicates it |
| Tutorial steps | `TUTORIAL.steps` in `src/js/20_tutorial.js`: kinds card / world / ui, each with title, text, target selector, side. Add a step by adding one object | ModuleScript table of steps read by one TutorialController |
| Bulk release lock | Release locks on the first click (flag + button disabled + rows frozen) so one batch pays once | Set a per-batch debounce flag before awarding |
| Card viewer (`CardView.show(sp)`) | Field Guide "View Card" opens the creature's 3D collectible card: dim + slow rays, card springs in and tilts with the mouse, Close / Esc / click outside | Same ViewportFrame card as the hatch reveal |
| Card art | Per-species seeded dioramas: gradient sky + sun glow, rolling hills, rounded canopy trees and bushes, foreground of curved tapered grass blades in three tones, fern fronds, pebbles and small flowers | Pre-rendered per species into the card background images |
| Starter Pack | 15-minute, one-time offer. Buying it removes it everywhere; it can be gifted once per player and never to someone who has it; when the timer ends nobody can buy or receive it | Server-side flags per player + a server clock |
| Sound | Switched off for now: `Snd.*` are no-ops (02_audio.js last line) | - |
