# UI Components → Roblox templates

Every screen in the concept is assembled from these pieces. Each one should become **one template** in
`ReplicatedStorage.UITemplates` (or a ModuleScript factory) so screens are cloned and snapped together, never hand-built.
Open **Component Library** in the test sidebar to see all of them live.

| Web component | What it is | Roblox build |
|---|---|---|
| `T(text, {fs, tf})` | Gradient-filled text with a thin ink outline (≈5% of size, max 2px) | `TextLabel` + `UIGradient` (fill) + `UIStroke` (Thickness 1.5–2, Color #0b0f1d, LineJoinMode Round) |
| `skin(color, inner)` | The faceted, outlined surface used by buttons, headers and tabs | `ImageLabel` (9-slice, SliceCenter) per colour **or** `Frame` + `UICorner` + `UIStroke` + `UIGradient`; inner `Frame` for the top highlight |
| `UI.Button({label, color, size, w, icon})` | Skin + centred label (+ optional icon). Sizes S 44 / M 56 / L 72 / XL 84 px | `ImageButton` template with `UIListLayout` (Horizontal, Center, Padding 6) holding optional icon `ImageLabel` + text label. One template, colour swapped by attribute |
| `UI.Header(title, color)` | Coloured title bar on every panel/dialog, with close X | `Frame` template: skin + title `TextLabel` + red close `UI.Button` anchored right (AnchorPoint 1,0.5) |
| `UI.Frame` | Panel body: dark green, ink border, faint studs | `Frame` + `UICorner` + `UIStroke` + tiled studs `ImageLabel` (ScaleType Tile, ImageTransparency .9) |
| `UI.Pill(text, rarity)` | Rarity tag | `TextLabel` + `UICorner` + `UIStroke` + `UIPadding`, AutomaticSize X |
| `UI.Section` | Small cream section label | `TextLabel`, left aligned |
| `UI.Bar` | Progress bar with centred label | `Frame` (track) + fill `Frame` (Size X = progress) + `TextLabel` |
| `UI.Toggle` / `MiniSlider` / `Steps` | Settings controls | `ImageButton` toggle with knob tween; slider = track + knob dragged with `UserInputService` |
| `Notify.strip` (`.strip`) | Horizontal banner that fades out on both ends, text centred (zones, restock, events, toasts) | `Frame` with `UIGradient` Transparency `0→1, .2→0.15, .8→0.15, 1→1`, two 2px accent hairlines, centred `UIListLayout` of labels |
| Shop item tile (`Shop.rowHTML`) | Rarity + stock row, art with rarity glow, name, full-width price button | `Frame` template in a `UIGridLayout` (3 columns); `SOLD OUT` stamp is a rotated `TextLabel` shown with a scale tween |
| Hatch card (`HatchCard.build`) | Layered 3D card | `ViewportFrame` for the creature + stacked `ImageLabel`s offset by tilt (parallax), see the porting brief |
| Hold button (`Release`) | Red skin; white fill grows left→right inside the border; label colour wipes red→white | Skin with `ClipsDescendants`; fill `Frame` Size X tweened by hold time; label uses `UIGradient` with a hard stop at the same X (Offset driven every frame) |

## Rules that keep things aligned
- Everything is laid out on a **1920×1080** reference; use `Scale` sizes + `UIAspectRatioConstraint` per panel.
- Centre text with `TextXAlignment Center` **and** let the label fill its parent: never offset text by hand.
- Icons come from the **Phosphor** pack (MIT, fill weight, white with an ink outline); see `PHOSPHOR_LICENSE.txt`.
  Collectibles (creatures, eggs, decor, currency) keep the voxel art.
- Motion: entrances 220–600 ms `Quint`/`Back` Out; exits 160–260 ms `Quad` In. All durations divide by the speed setting.
