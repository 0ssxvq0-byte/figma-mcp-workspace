# How the web concept was translated to Roblox

The concept was built with HTML/CSS/JS. Roblox GUIs have no CSS, no 3D transforms, no blend modes, no masks and no
canvas. Every effect below was rebuilt with native Roblox instances. **Nothing here needs a plugin or custom renderer.**

## The building blocks

| Web (concept) | Roblox (this package) | Where |
|---|---|---|
| 1920x1080 stage scaled to fit | One ScreenGui per layer, root Frame `Stage` with a `UIScale` = min(w/1920, h/1080); items glued to their nearest screen edge | `Components/Stage` |
| `linear-gradient` backgrounds | `UIGradient` (Color + Transparency sequences, Rotation) | everywhere |
| Gradient-filled text + ink outline + ink drop | Two TextLabels: `Drop` (ink, offset down) under `Fill` (white text + `UIGradient` + `UIStroke` Contextual) | `Components/Text` |
| `.skin` faceted candy surface | `Body` Frame (UIGradient c1>c2>c3, UICorner, UIStroke 3px) + `Facets` ImageLabel (pre-rendered diagonal bands) + `Gloss`/`Shade` transparency gradients + inner `Rim` stroke + `Drop` frame 3px lower | `Components/Skin` |
| `box-shadow` hard drop | a duplicate ink Frame offset 3px down, behind | `Skin`, `Widgets.bar` |
| Soft shadows / glows (`blur`, `filter: drop-shadow`) | `Glow_Soft` ImageLabel (white radial PNG) tinted with `ImageColor3` and faded with `ImageTransparency` | Window shadow, card glow, bulbs |
| `:hover` lift + shine sweep, `:active` squash | `MouseEnter/Leave/Button1Down/Up` tween a `UIScale` (1.055 / 0.93) and the Body position; `Shine_Strip` image swept across | `Components/Button` |
| CSS transitions / keyframes | `TweenService` through `Core/Anim` (same durations; Back Out = the springy overshoot; one global speed multiplier) | `Core/Anim` |
| `display:grid` | `UIGridLayout` / `UIListLayout`, or manual placement where tiles have different spans | screens |
| `overflow:auto` lists | `ScrollingFrame`, `ElasticBehavior = Never` (stops exactly at the end, the old "infinite scroll" bug can't happen) | `ScrollGrid` |
| IntersectionObserver scroll pop-in | on every `CanvasPosition` change each tile's `AbsolutePosition` is compared with the view; entering tiles tween in (rise 46px, scale .9 > 1, 70 ms stagger), leaving tiles reset | `Components/ScrollGrid` |
| SVG vines around windows / HUD | rendered from the concept to transparent PNGs (`Vines_<window>_Back/Front`, `HudVines_<button>_*`), placed as ImageLabels at the exact offsets; split into <=1024 px tiles | `Components/Decor` |
| `<canvas>` particles (snow, sparkles, confetti, leaves, rain, petals) | pooled ImageLabels moved on `RenderStepped` (ParticleEmitters only render in 3D) | `Components/Particles` |
| CSS mask / clip-path | `ClipsDescendants` frames + `UICorner` | card window, door, grids |
| SVG diorama scenes | rendered per rarity to PNG layers (`Card_<rarity>_sky/land/far/mid/fg`) | card, Field Guide |
| Snow border (9-slice `border-image`) | `ImageLabel` ScaleType `Slice`, SliceCenter (60,60,683,446) | `Decor.snowFrame` |
| Snow caps on HUD buttons (top strip of the border) | 3 ImageLabels showing parts of the same snowframe image via `ImageRectOffset/Size`; each button uses a different stretch so caps differ | `Decor.snowCap` |
| Christmas lights (SVG bulbs with animated stop-colors) | per bulb: `Glow` + `Glass` (white image tinted by `ImageColor3`) + `Detail` (socket/outline); one RenderStepped loop cycles colours yellow > red > green > blue, each bulb a quarter-cycle behind | `Decor.lights` |
| Radial ring timer (conic gradient) | 48 small tick Frames around a circle, lit as progress grows | `Screens/Incubators` |
| Synthesised Web Audio sounds | named `Sound` ids (fill `Core/Sound.IDS` from the Creator Store) | `Core/Sound` |

## The 3D collectible card (hatch reveal + View Card)
**Web:** CSS `preserve-3d`. The card tilts in real 3D (rotateX/Y up to 15 deg) and 13 layers sit at different Z depths,
so they slide against each other. A rainbow holo foil under a star mask and a glare follow the tilt.

**Roblox:** a "2.5D parallax card" (`Components/Card3D`). The card stays flat and depth is faked by:
1. **Parallax.** Every layer has the same depth factor `k` as the web (sky 5, land 9, far 12, mid 20, creature 30,
   grass 30). Tilt (nx, ny in -1..1) moves each layer by `(nx*k, ny*k)` px, so near layers move more than far ones.
2. **Tilt.** The card rotates slightly (`Rotation = nx * 2.5`) and its ground shadow slides the other way.
3. **Glare.** A `Glow_Soft` image slides over the face toward the pointer.
4. **Foil.** A tiled `Foil_Star` image with a rainbow `UIGradient` whose `Offset` follows the tilt. Its transparency
   rises with tilt x rarity foil strength, so the holo only appears when the card is turned (common = none).
5. **Pointer follow / idle sway.** Follows the mouse; after 2.2 s still it sways on its own.

**Hatch entrance** (web: translateZ(-1500) + rotateY(-540) spin). Each frame: scale 0.25 > 1, drop 180 > 0 px,
roll -8 > 0 deg. The spin is a horizontal squash, `Card.Size.X = |cos(spin)|`, showing the egg back while
cos < 0 and the face while cos > 0. That is exactly what a card spinning on its vertical axis looks like head-on.
At 55% of the entrance: flash, confetti, screen shake (stronger for each later card in a stack).

**Why not real 3D?** A `SurfaceGui` on a Part in front of the camera would give true perspective, but 3D always renders
*under* every ScreenGui (the dim, rays and toasts would cover the card), it picks up world lighting, depth of field and
FOV changes, and it is fiddly on phones. The parallax card avoids all that. To try real 3D later, put the same card tree
in a SurfaceGui (Adornee = a 5.2 x 7.4 stud Part, LightInfluence 0, AlwaysOnTop) and CFrame the Part from the same
nx/ny values each frame. Nothing else has to change.

## The Advent Calendar door swing
**Web:** CSS `rotateY` on a left hinge with perspective, plus a backface.

**Roblox (`Screens/Daily`):** the door Frame is anchored on its **left** edge (the hinge). Each frame its width is
`|cos(angle)|` of the full width, which is what a door turning on a hinge looks like head-on. A dark gradient deepens as it
turns, and past 90 deg the plain card-stock *back* of the door shows. Angle path: 0 > +7 deg (a little push) > -118 deg,
then it fades and is removed; the reward behind lights up. No idle jiggle. Wide/big tiles (Day 7, Day 24) draw the
present at full height in the middle and stretch its left edge strip behind it.

## Window open / close
**Web:** translateY 54px + scale .9 > 1 with the back ease in 190 ms, fade; close 105 ms ease-in.

**Roblox:** each window is a `CanvasGroup` (110 px bigger than the panel so vines, lights and the snow frame fit
inside it). `GroupTransparency` fades the whole window as one image (no per-label fading); a `UIScale` + Position tween
gives the pop. Side windows (My Terrarium, Edit Tank) slide 150 px from the right instead. Only one window is open at a
time (`Window.open` closes the previous one).

## Tutorial spotlight
**Web:** four dark divs around the target + a ring + a bobbing pointer + a speech card.

**Roblox:** the same. Four `Active` Frames (they swallow clicks, so only the lit target can be pressed) sized every frame
from the target's `AbsolutePosition/AbsoluteSize`, a stroke ring, the `Tutorial_Pointer` image, and the step card.
Targets are instance paths (`"HUD/Tile_Eggs"`), so they keep working if things move.

## Hold-to-release
A `Fill` Frame inside the button body (`ClipsDescendants`) grows with `Size.Y` while the button is held
(`MouseButton1Down` until `InputEnded`, so touch works too). The button shakes harder as it fills; let go early and it drains.

## Things that are intentionally different
- Font: the concept's "Comic Neue Angular Bold" is a web font; `Config/Theme.Font` uses FredokaOne (closest built-in).
  Swap it there for a custom font and every label follows.
- Sounds: none shipped (the concept synthesised them). Fill `Core/Sound.IDS`.
- The concept's test sidebar and fake data are gone: everything starts as a fresh player and fills from the server.
- The concept's tab buttons teleported you and showed an "[E] Tend your terrarium" bar. That bar is removed: the real
  game uses ProximityPrompts, which call `UI.open(...)`.
