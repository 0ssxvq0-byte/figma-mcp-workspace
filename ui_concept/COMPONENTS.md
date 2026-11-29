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
| Icon (`PK(name)`) | 2.5D shaded vector icons built to the rules of the reference pack (Free Icon Pack 3.0.1): no outline, flat cel-shaded fills from the pack's own 5-tone palettes (hi, face, mid, side, deep), each part extruded straight down in its darker side tone (no tilt), short tapered white glints. Most objects use the LOW-POLY BEVEL: every edge of the shape gets its own facet, shaded by which way it faces (light from the top-left), around a flat face; recesses get inward facets. In-world items are voxels instead: money (`coin`/`shilling` resolve to `voxel/Shilling`), eggs, server events, Daily Rewards items and Store game-pass items | `node tools/icons/export.js` renders every icon to a transparent 256px PNG plus `sheet.png`; upload once, reference by asset id. Add an icon by listing its parts in `ICON_DEFS` (`poly` + palette for bevelled parts) |
| Admin Panel (`Admin.def`) | Broadcast bar (Global / This Server switch, message, Send) + collapsible sections (Events, Give, Moderation, Teleport, Other) + player list that sets the target | Section = header `ImageButton` + body `Frame` with `ClipsDescendants`, Size Y tweened 0 to content height; only one open. Kick/Ban need a second click ("Sure?"). Check admin rights on the server |
| Gift pane (`Store.gift`) | Store window slides left, a red pane expands from the gap with the item + every player in the server | Tween the Store frame Position X, then the pane's Size X from 0; rows fade in one by one |
| Purchase lock | The buy that empties stock (or buys a backdrop) disables the button on that same click, before any animation | Set a `Debounce`/`Locked` attribute before the RemoteFunction call and check stock/ownership on the server too |
| Hatch card (`HatchCard.build`) | Layered 3D card | `ViewportFrame` for the creature + stacked `ImageLabel`s offset by tilt (parallax), see the porting brief |
| Hold button (`Release`) | Red skin; white fill grows left→right inside the border; label colour wipes red→white | Skin with `ClipsDescendants`; fill `Frame` Size X tweened by hold time; label uses `UIGradient` with a hard stop at the same X (Offset driven every frame) |

## Rules that keep things aligned
- Everything is laid out on a **1920×1080** reference; use `Scale` sizes + `UIAspectRatioConstraint` per panel.
- Centre text with `TextXAlignment Center` **and** let the label fill its parent: never offset text by hand.
- Icons are drawn by the one renderer in `src/js/05_icons.js` (2.5D, no tilt, no outlines). Upload each exported PNG once and reference its asset id from one Icons module.
  Collectibles (creatures, eggs, decor, currency) keep the voxel art.
- Outlines: panels/buttons 3px ink, text stroke about 7.5% of the size (max 3px).
- Motion: entrances 220–600 ms `Quint`/`Back` Out; exits 160–260 ms `Quad` In. All durations divide by the speed setting.
