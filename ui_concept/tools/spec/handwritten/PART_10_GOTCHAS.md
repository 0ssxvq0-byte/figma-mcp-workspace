# Part 10: Priorities and gotchas

## 10.1 Must match exactly (the look people notice first)
1. **The skin recipe** on every button/tile/header: 172deg gradient c1 0% / c2 48% / c3 100%, 3 px #0b0f1d border, radius 8, hard 3 px ink drop + soft `0 7px 9px rgba(0,0,0,.25)`, faceted bands (`::before`), inner rim + bevel (`::after`). Per-skin colours in Part 2.2.
2. **The text recipe**: white-ish vertical gradient fill (`--tf-*`) over an ink outline (`min(3px, fs*.075)`) with an ink drop (`min(2.5px, fs*.06)`), font CNA (Comic Neue Angular Bold). Sizes per node in Part 3.
3. **Window geometry**: header 93 px, X button 78 x 68 at right 14 / top 11, header icon 146 x 146 at -26 / -38 overhanging, 3.5 px ink border, radius 12, dark-green gradient body with a studded texture; vines in front AND behind the frame (or lights).
4. **Springy motion**: back-ease on opens/pops (cubic-bezier(.3,1.55,.5,1)), 190 ms window open, 105 ms close, hover lift -2 px + scale 1.055, press translateY 2 px + scale .93.
5. **Rarity colours**, K/M/B number format, the exact strings (Part 9).
6. **HUD positions** (Part 3 `hud_populated.json`): they are fixed pixels on the 1920x1080 canvas.

## 10.2 Decorative (match the feel, exact values matter less)
Particle counts and speeds, idle bobbing amplitudes, shine sweep timing, the world backdrop (hills / sky / blur), light shafts and fog in the Keeper's Shop, the wooden section divider texture in the Store, twinkle timing of stars, the Christmas bulb swing.

## 10.3 Intentional quirks (do not "fix")
- Window content `.stg` items stagger in on open (`--i` index, capped at 14).
- Only ONE window is open at a time; opening another does not animate the old one out.
- The Eggs tile and its count tag slide to y = 461 / 447 when the Starter Pack offer disappears (the offer owns the space above them).
- "ACTIVE EVENTS" heading is invisible (opacity 0) when no event is active; the list collapses.
- Upgrades buttons: green only when affordable; gray otherwise; re-evaluated on every money change. Maxed = gray "Maxed".
- Store Server Luck: one card that levels; no gift button on it. Starter Pack: 15 minutes, one time, gone for everyone when it expires.
- Only a brand-new Legendary / Mythic gets the full 3D card; everything else is a coloured toast. Multi-hatch: up to 5 cards stacked, each next card shakes the screen harder, the last lands with a bigger flash.
- Hold-to-release fill rises strictly INSIDE the button's border (clip, not overflow).
- Toast duplicates merge into "xN" instead of stacking (key = title unless given).
- The Advent day number on the calendar icon is live text; the HUD Daily button shows the calendar as a faded, tilted background (8 deg, `--dwmh-rot`), not a foreground icon.
- Advent: unopened doors never reveal their reward; "Day 7" door is 2 columns wide and "Day 24" spans the row; there is no idle wiggle; the scroll stops at the last row.
- Snow: the ice frame (`.snowframe`, z-index 8, inset -26 px, 60 px border-image) sits ABOVE the window panel but BELOW the header icon (z 9) and the front vines (z 12), so icons and vines poke over the ice. Only in Snowfall weather or Christmas mode. HUD snow caps exist only in Christmas mode.

## 10.4 Tried and rejected (with the reason)
| idea | why it was rejected |
|---|---|
| HUD garland of bulbs across the tab buttons | covered the tab labels; removed |
| Light strings hanging over the window title | covered titles; lights now stand upright on the top edge |
| Hand-drawn SVG snow caps on HUD buttons | the user said to use only their own ice border image; caps are now slices of it |
| Mistletoe | looked heavy/ugly; holly cluster instead |
| Repeating the left strip of a present sideways for wide Advent tiles | visible banding; the strip is stretched instead |
| A Z-axis tilt on the Field Guide book icon | too much tilt; X 32 / Y -32 only, baked into the icon |
| A portrait incubator card | user wanted landscape (rectangular) with a ring timer and a rich background |
| Idle jingle/rotation on Advent tiles | "looks horrible"; removed, only a shine sweep on openable doors |
| Bubbles / translucent circles behind Store items | looked wrong; removed, decorations are small sparkles |
| A mascot in the tutorial | replaced by an icon medal; header shape made less rounded |
| A `Daily Rewards` header watermark | removed (watermark only on the HUD button) |
| The "[E] Tend your terrarium" bottom prompt | not used in the real game (ProximityPrompts) |
| A temporary 3D rotation tester in Admin | was only for choosing the book angle; removed |
| Sharing SVG gradient ids between windows | made lights/holly lose their fills when another window closed; every instance needs its own fills |

## 10.5 Things that only appear after an interaction (do not miss them)
- Window open: header icon pops (scale 0 > 1, 300 ms, delay 70 ms), content staggers, header shine sweeps every 5.5 s, vines sway 1.5 px / 5 s.
- Hover: shine sweep across buttons, lift; HUD buttons lift 3 px; Advent door peeks open 14 deg.
- Press: squash. Error: shake (380 ms) + red toast.
- Buying: coins burst, row "bought" nod (1300 ms), Cash counter counts, floater.
- Daily claim: card flip 560 ms, CLAIMED stamp, confetti, icon flies to its HUD target; Day 7 finale full-screen.
- Advent door: hinge swing 0 > +7 deg (push) > -118 deg then fade, reward revealed behind.
- Store: gift pane (Store shifts 206 px left); tiles pop in on scroll.
- Admin: sections expand; player click sets the target; the "Seasonal" section toggles Christmas.
- Guide: View Card opens the 3D card with a rise + scale animation; Close reverses it.
- Incubators: ring fills as the timer runs; ready = green pulsing ring.
- Tutorial: dim + spotlight + bobbing pointer + speech card; tour bar slides up from below when a task step starts.
- Teleport: white flash, area banner ("The Wilds / PvP is on" red with boom; "Safe Zone / PvP is off" green) and section indicator slides.
- Weather themes (Snowfall, Night, Toxic Rain, Blossom Bloom, Clear Day): world sky, Keeper's Shop background and particles change; Snowfall adds the ice frame and drifting snow to every window.
- Christmas: window lights + holly, snow caps on 4 HUD buttons, Advent Calendar, red Daily button.
- Welcome Back dialog, event card (Server Luck), egg-banked flight, toast spam merge.

## 10.6 Cascade warning
`99_polish.css` and the other later files contain rules that supersede earlier ones (including a few dead rules from earlier rounds). The per-screen computed styles in Part 3 are the resolved truth; use Part 4/5 rule lists to learn *which property changes on a state or animates*, and the Part 3 / interaction JSON for the *resulting values*.

## 10.7 Environment notes
- The right-hand test sidebar (`#sidebar`, 272 px) and the bundle's `Component Library` window are developer tools, not UI to rebuild.
- Sound is muted in the concept; the cue names (Part 8.8) are the spec.
- Creature art is a placeholder (Fluent-style flat icons + one voxel beetle) until real renders exist; egg / currency / potion / event icons are final voxel renders.
- Roblox mapping (what was built in the earlier Roblox package) is in that package's `Docs/CSS_TO_ROBLOX.md`; it is a suggestion, this spec is the truth.
