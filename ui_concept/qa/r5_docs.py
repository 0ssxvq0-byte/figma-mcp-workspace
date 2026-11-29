def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert a in s, (p, a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
patch('COMPONENTS.md', [
  ("| Hatch card (`HatchCard.build`)",
   "| Icon (`PK(name)`, `ICON_DEFS`) | Every UI icon goes through ONE template: front-facing, 3-stop vertical gradient (light top, deep at 62%, light bottom, like the gold Robux reference), thin ink outline, short straight-down depth, top-edge highlight | Export with `node tools/icons/export.js` (256px PNGs + sheet.png), upload once, one `Icons` ModuleScript of asset ids. A new icon = a few shapes + a palette name |\n"
   "| Admin Panel (`Admin.def`) | Broadcast bar (Global / This Server switch, message, Send) + collapsible sections (Events, Give, Moderation, Teleport, Other) + player list that sets the target | Section = header `ImageButton` + body `Frame` with `ClipsDescendants`, Size Y tweened 0 to content height; only one open. Kick/Ban need a second click (\"Sure?\"). Check admin rights on the server |\n"
   "| Gift pane (`Store.gift`) | Store window slides left, a red pane expands from the gap with the item + every player in the server | Tween the Store frame Position X, then the pane's Size X from 0; rows fade in one by one |\n"
   "| Purchase lock | The buy that empties stock (or buys a backdrop) disables the button on that same click, before any animation | Set a `Debounce`/`Locked` attribute before the RemoteFunction call and check stock/ownership on the server too |\n"
   "| Hatch card (`HatchCard.build`)"),
  ("- Icons come from gvesster's **Free Icon Pack 3.0.1 (Basic)** (`assets/pk/`, see `ICON_PACK_LICENSE.txt`). Upload each PNG once and reference its asset id from one Icons module.\n  Collectibles (creatures, eggs, decor, currency) keep the voxel art.",
   "- Icons are drawn by the one icon template in `src/js/05_icons.js` (no tilt, thin outlines). Upload each exported PNG once and reference its asset id from one Icons module.\n  Collectibles (creatures, eggs, decor, currency) keep the voxel art.\n- Outlines: panels/buttons 3px ink, text stroke about 7.5% of the size (max 3px)."),
  ("| `T(text, {fs, tf})` | Gradient-filled text with a thin ink outline (≈5% of size, max 2px)", "| `T(text, {fs, tf})` | Gradient-filled text with a thin ink outline (≈7.5% of size, max 3px)"),
])
print('ok')
