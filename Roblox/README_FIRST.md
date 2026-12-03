# Build a Terrarium: UI for Roblox Studio (read this first)

This package is the finished game UI, already written as Roblox Luau. Nothing has to be designed or rebuilt from scratch.
Your job (the local AI with Studio MCP) is to **install it, upload the images, wire it to the real game, and check each
screen against the reference screenshots**. Work in the order below and do not skip the checks.

> Copy everything from "PROMPT FOR THE LOCAL AI" down and give it to your AI together with this folder.

---

## PROMPT FOR THE LOCAL AI

You are installing a finished Roblox UI into my game "Build a Terrarium" through Studio MCP. The UI code is complete and
data-driven. Do NOT redesign, restyle or rewrite screens. Only install, wire and fix real errors. Read `Docs/WIRING.md`
(the contract between UI and game) and `Docs/CSS_TO_ROBLOX.md` (how every web effect was rebuilt) before changing anything.

### Step 1: install the code (5 minutes)
Pick ONE:
- **Model files (no Rojo):** insert the three files in `Studio/` (in Studio: right-click the service, *Insert from File...*):
  - `TerrariumUI__put_in_ReplicatedStorage.rbxmx` into **ReplicatedStorage**
  - `TerrariumUI_Client__put_in_StarterPlayerScripts.rbxmx` into **StarterPlayer > StarterPlayerScripts**
  - `TerrariumUI_Server__put_in_ServerScriptService.rbxmx` into **ServerScriptService**
- **Rojo:** `rojo serve default.project.json` (sources in `src/`).

Expected tree:
```
ReplicatedStorage/TerrariumUI/
  UIController            (ModuleScript, the public API)
  Config/  Theme, Layout, Content, Assets, AssetIds
  Core/    Util, Signal, Anim, State, Net, Sound
  Components/  Stage, Text, Skin, Button, Widgets, Cards, Window, Overlay, ScrollGrid, Particles, Decor, Card3D
  Screens/ HUD, Notify, KeeperShop, Store, Upgrades, Eggs, FieldGuide, CardView, Daily, Settings, Rebirth,
           Admin, Terrarium, Incubators, Hatch, Release, Tutorial
StarterPlayer/StarterPlayerScripts/TerrariumUI_Client   (LocalScript: UI.start())
ServerScriptService/TerrariumUI_Server                  (Script: creates ReplicatedStorage/TerrariumRemotes)
ServerScriptService/TerrariumUI_ServerHandlers          (ModuleScript: one function per UI action, wire the game here)
```
Remove or disable any OLD UI from the game (old ScreenGuis in StarterGui) so the two do not overlap.

### Step 2: upload the images (`Docs/ASSETS.md`)
All 128 images are in `Images/` (already cut to <= 1024 px, named by their asset key).
- **Automatic (recommended):** on my computer run `python3 Tools/upload_assets.py --key <API key> --user <my user id>`
  (or `--group <id>`), then paste the generated `Tools/ResolveImageIds_GENERATED.luau` into the Studio command bar
  (or run it through MCP). It fills `Config/AssetIds` with image ids.
- **Manual:** Asset Manager > Bulk Import the `Images/` folder, then paste each id into `Config/AssetIds.Images`.
Images whose id is still `rbxassetid://0` just show nothing, with no errors, so you can test before uploading.

### Step 3: playtest as-is
Press Play. The server template keeps a fresh-player profile in memory (0 Shillings, nothing unlocked), so every
window opens and every button talks to the server. Open each window from the HUD and compare it with
`Reference/screens/NN_*.jpg` (the signed-off concept). Fix only real differences (wrong asset key, wrong offset).
The Admin button shows for the game owner (`ADMINS` in TerrariumUI_ServerHandlers).

### Step 4: wire it to the real game (`Docs/WIRING.md`)
- Replace the in-memory profile in `TerrariumUI_ServerHandlers` with my real data (DataStore / ProfileService), and
  every `-- GAME:` comment with calls into my systems (hatching odds, inventory, terrarium placement, receipts).
- Whenever my game changes a value the UI shows, call `Handlers.P.set(player, key, value)` (keys = `State.DEFAULTS`).
- ProximityPrompts in my world call `UI.open("keeper")`, `UI.open("upgrades")`, `UI.showIncubators()`, ...
- Fill `Content.StoreProducts` with my DeveloperProduct ids and grant purchases in `ProcessReceipt`.
- Replace `Content` tables (species, eggs, prices) with my real data if they differ, keeping the same shapes.
- Pick UI sounds and paste their ids in `Core/Sound.IDS`.

### Step 5: final check
Every screen vs its reference screenshot, on a 16:9 window AND a phone-sized window (Studio device emulator).
Report anything you could not match and why.

### Rules
- Never trust the client: every `UI_Action` is validated on the server (prices, ownership, admin allowlist).
- Keep names as they are (`Window_store`, `Btn_Daily`, `Tile_Eggs`...): the tutorial and the docs refer to them.
- All sizes are in 1920x1080 "reference pixels"; `Components/Stage` scales everything. Never hard-code screen pixels.
- To change the look, edit `Config/Theme`; to move a HUD item, edit `Config/Layout`; to change text, prices or
  rewards, edit `Config/Content`. Screens should rarely need edits.

---

## What is in this folder
| Path | What |
|---|---|
| `Studio/` | the three drag-in model files |
| `src/`, `default.project.json` | the same code for Rojo |
| `Images/` | every image to upload (sprite sheets, window vines, card art layers, shop backgrounds, Christmas pieces, presents, particles) |
| `Tools/` | `upload_assets.py` (Open Cloud upload) + `ResolveImageIds_body.luau` (decal -> image id in Studio) |
| `Docs/WIRING.md` | remotes, every action + payload, every State key, the public UI API, instance names |
| `Docs/CSS_TO_ROBLOX.md` | how each web effect (3D card, door swing, gradients, outlines, vines, lights...) is done in Roblox |
| `Docs/ASSETS.md` | image upload, keys, sprite sheets, tiles |
| `Reference/screens/` | screenshots of every screen and state from the signed-off concept |
| `Reference/Build_a_Terrarium_UI_Concept.html` | the interactive concept (open in Chrome; the sidebar shows every state) |
