# Part 8: Behaviour

(8.1-8.6 hand-written from the code; 8.7-8.9 are machine-extracted verbatim handlers, sounds and notification calls.)

## 8.1 Global rules
- One window at a time: opening a window closes the current one instantly (no close animation) and then plays the open animation. Overlays (hatch reveal, card viewer, incubators, release, welcome) sit above windows; opening a window hides the incubator pop-up.
- Close a window: X button, click on the dim (only windows with dim), Esc (ignored while an overlay is active), or click its HUD button again. Esc also closes the top overlay.
- Teleporting (HUD tabs) closes any window and overlay first, flashes the screen white (`#flash.tp`) and switches the area after 150 ms.
- \`S.speed\` (default 1) divides every duration. \`S.quality\` (particle multiplier) default Low .3 in the concept, High 1 in the real game.
- The concept is a fresh player: Shillings 0, Bioactivity 0 / 100, Income 1.00x, Rebirths 0, eggs 0 / 30 banked, no species discovered, no upgrades, empty tank and Holding, one empty incubator, Daily day 1, nothing claimed, Starter Pack timer 15:00 (one-time, expires or is bought/gifted).

## 8.2 HUD
| element | does | shows |
|---|---|---|
| Settings gear | toggle Settings | |
| Admin shield | toggle Admin (admins only in the real game) | |
| Shop / My Terrarium / Upgrades tabs | teleport to the shop / plot / upgrade hall (section indicator + zone banner); they do NOT open windows (the real game opens windows from ProximityPrompts: Keeper = "keeper", Upgrade Hall = "upgrades", My Plot = "hub", Hatchery = incubators) | selected ring when their area is current |
| Daily button | toggle Daily Rewards (Advent Calendar in Christmas mode) | label "Daily Rewards" / "Advent Calendar"; background calendar shows today's number (Advent: the day, 1-24); red "!" badge while something can be claimed |
| Store tile | toggle Store | |
| Field Guide tile | toggle Field Guide | |
| Rebirth button | toggle Rebirth | |
| Starter Pack offer | open Store scrolled to the Starter section | "Starter Pack", MM:SS timer, Robux 19; disappears when bought / gifted / expired and the Eggs tile then slides to y = 461 (and its count tag to y = 447) over 500 ms spring |
| Eggs tile | toggle Egg Inventory | count tag "banked/30" |
| + beside money | open Store at Shillings | |
| Money | counts up/down over 520 ms; floater +N/-N; coin spins | K/M/B format |
| Rebirth count | | purple number next to the rebirth icon |
| Bioactivity bar | | fill = bio/bioMax; text "57 / 100"; plant icon bounces when it rises |
| Income | | "1.07x" (2 decimals + x) |
| Active Events | rows appear when an event/weather is active; the "ACTIVE EVENTS" heading hides (opacity 0) when there are none | icon + name + time left |

## 8.3 Windows: what each control does
- **Keeper's Shop**: header timer "New stock in Xm YYs" (restock every 300000 ms; the 6 items re-roll with a restock animation). Tabs: Rotating (6 items from the pool, each with rarity, "N left", price) and Backdrops/upgrades tab. Buy: if Shillings < price: error sound, row + button shake (380 ms), toast "Not enough Shillings / You need {fmt(price - money)} more" (kind money, key "poor"); else money counts down, coin burst (8), row gets class \`bought\` for 1300 ms (nod + sparkle), stock-1; stock text is "N left" ("1 left" at one, "Restocks soon" at 0); at 0 the button becomes a gray "Sold Out" and is dead (hard lock, rapid clicks cannot double-buy). Permanent upgrades: level+1, price x1.5 rounded to the nearest 1000, toast ok; at max the button is "Maxed" (disabled).
- **Store (Robux)**: one scrolling column with section dividers (Limited Offer if the Starter Pack is live, Boosts, Shillings). Cards pop in as they scroll into view (IntersectionObserver, threshold .08, 70 ms stagger per batch; below the view they rise 46 px, above the view they drop 40 px; leaving the view resets them). Every item has a green price button (Robux icon + price) and a blue gift button. Gift: the Store window translates 206 px to the left (`#p-store.gifting { translate: -206px 0 }`) and a Gift pane (400 x 684 at x 1352, y 204; revealed with clip-path inset(0 100% 0 0) > inset(0) over 420 ms, delay 120 ms, plus translate -30px > 0) appears on the right listing the other players in the server (the Starter Pack: players who already own it show "Has it" gray); the pane stays open so several players can be gifted in a row; a sent gift turns the button "Sent!" then back after 1400 ms. Server Luck is one card that levels (x1>x2 for 49, x2>x4 for 149, x4>x8 for 440) and cannot be gifted. Purchases are prompts in the real game.
- **Upgrades**: 6 rows (Tank Tier, Incubator Slot, Satchel Size, Faster Hatching, Keeper Discount, Compost Bin) each with icon, name, description, level pips (max levels 6, 4, 8, 10, 6, 8), price, button. Button is GREEN only when affordable, gray when not (re-checked on every money change), "Maxed" at max. Buy: price check as in the shop (toast + shake), else money down, level+1, price x1.6 rounded to 1000, sparkle + confetti, toast "{name} upgraded! / Level n / max".
- **Egg Inventory**: 7 egg slots (Moss, Pebble, Fern, Amber, Dusk, Canopy, Primordial) with x count; click selects (white ring); detail shows art, name, rarity pill, hatch time (2m, 3m, 8m, 20m, 1h, 3h, 12h) and what it can hatch; Incubate (green only when the selected egg count > 0) starts it in a free incubator and opens the incubator pop-up. Header: "Banked n / 30".
- **Field Guide**: filter tabs All + 6 rarities with found/total; 30 species tiles (silhouette + "???" until found); click selects; detail: mini diorama (the rarity's card layers), #number, name, rarity pill, job chip, field note, "Field Guide #n", View Card (found only) / "Not found yet" (locked); milestones row per rarity (reward 5K / 15K / Title / Backdrop / 250K / Backdrop) ready when all species of that rarity are found.
- **Daily Rewards** (7 days): states locked / ready / claimed. Ready card pulses a yellow ring and has CLAIM; claim: card flips (scale .92 > 1.06 rotateY 180 > 1 rotateY 360 over 560 ms), after 260 ms stamped CLAIMED, confetti + ring + sparkle, the reward icon flies to money / Eggs tile / events. CLAIM ALL claims every ready day. Day 7 plays the finale (full-screen: STREAK COMPLETE!, DAY 7, rays, big egg, flash, screen shake 10, confetti). Streak "N day streak". Day 1 = 500 Shillings, 2 Moss Egg, 3 Server Luck x2, 4 5K, 5 Fern Egg, 6 25K, 7 Primordial Egg.
- **Advent Calendar** (Christmas): 24 doors, 4 columns, scroll clamps at the last row; "Tap to open!" on doors up to today's date, "Opens Dec N" locked doors; reward stays hidden ("?" behind the door, teaser text) until opened; open = hinged 3D swing then the reward tile ("Opened" chip), reward flies to the HUD, toast; Day 24 adds confetti + shake. CLAIM ALL opens every ready door 260 ms apart. Admin "Next Daily Day" advances the current day by one (max 24) with one toast per day.
- **Settings**: Music/Ambience/UI Sounds sliders 0-100 (tick sound every 5), Environment Animation toggle, Graphics 4-step (Low/Medium/High/Ultra), Arachnophobia 4-step (Off/Mild/Moderate/Full Safe), Cute Creatures toggle, PvP toggle, Screen Shake toggle, Codes: input forces UPPERCASE, max 20 chars; Redeem (or Enter): empty > shake + "Type a code first"; used > "You already used that code"; TERRARIUM +5000, MOSSY +2500, HELLO +1000 > confetti, "Redeemed! +N Shillings", money +N after 300 ms; else "That code is not valid".
- **Rebirth**: NEXT REBIRTH plate (current > next), 3 requirements with progress bars (1M Shillings, Bioactivity 80, discover 12 species), check or clock status; rewards (Shilling Bonus x1.2 > x1.4, Egg Luck +10%, New Section unlock); REBIRTH button locked (gray + lock) until all requirements are met.
- **Admin**: Broadcast (Global / This Server switch, message, Send), sections that expand/collapse: Events (6 starters), Give (Shillings amounts 1K/10K/100K/1M or custom, eggs), Moderation (Mute 5m / Kick / Ban + reason), Teleport (go to / bring / area buttons), Other (Restock Keeper, Next Daily Day, Open Incubators, Clear Notifications), Seasonal (Christmas theme). Right: Players in this server (search, click to target; "0 / 12"; empty list text). In the concept the list is empty.
- **My Terrarium** (side window): tabs Creatures / Holding / Decor (a shortcut that opens Edit Tank) / Stats; capacity bar "n / 8"; per-creature Move (tank <-> Holding) and Release; footer Upgrade Tank (opens Upgrades) and Release Commons (bulk release dialog). **Edit Tank** (side window): tabs Layers (drag to reorder substrate), Plants, Decor, Backdrops, Fine-Tune (height / scale / rotation sliders, Flip, Reset), footer rotate-45 button, trash (remove), DONE (returns to My Terrarium).
- **Incubators**: 3 landscape cards (concept's example states): ready (green ring + "Ready to hatch!" + Hatch!), incubating (ring fills by timer, time left, Skip Robux 49), empty (dashed circle +, "Ready for an egg", Add Egg).
- **Release**: common = confirm button; epic / legendary = HOLD to release (fill rises while held, button shakes harder as it fills, hold duration 1400 ms (Epic) / 2300 ms (Legendary), divided by speed; progress p += dt*1000/(dur/speed) while held and drains at dt/.32 (about 320 ms from full) when released; let go early (p > .08) and a hint reappears); bulk = one confirm for all Commons; completion: creature leaves, toast "{name} released / +{value} Shillings / Field Guide entry kept".
- **Tutorial**: steps welcome (card) > egg (world task: click the egg or press E) > eggs (spotlight Eggs tile; click it) > incubate (spotlight Incubate, window Eggs allowed) > daily (spotlight Daily button) > done (card). Opening any window not in the step's allow list ends the tour with toast "Tour closed / Have fun exploring!". Skip ends it. Tour bar only shows during task steps (not welcome / done).

## 8.4 Empty / loading / error states
- Empty Holding / Decor / tank lists: the list area is just empty (the capacity bar shows 0 / 8). Field Guide: all silhouettes. Admin players: empty list.
- Errors are toasts (kinds: money, tank, inv = red, with shake and error sound) and shaking controls; there are no loading states (everything is local).
- Toast kinds: egg (green), species (blue), money / tank / inv (red, error), ok (green check), info (blue), shop (orange), pvp (red sword), safe (green shield), gift (gold), code (purple), hatch (rarity coloured).

## 8.5 Order of open / close for overlapping UI
1. Window opens (dim on windows with dim).
2. Incubator pop-up / card viewer / release / welcome appear above windows (own dim).
3. The hatch reveal sits above everything but flash/fx; toasts are moved INTO the reveal below the card stack so they never cover a card, and restored when it closes.
4. The tutorial sits above everything (z-index in 98_tutorial.css).
5. Esc closes the top-most overlay first, otherwise the window.

## 8.6 Data formats
See Part 9.3 (fmt, timers, plurals, rarity). Plurals: "1 day streak" is NOT singularised ("N day streak" always); stock uses "1 left" / "N left" / "Restocks soon"; the button reads "Sold Out".
