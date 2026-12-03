# Images: what they are and how to upload them

Every image the UI uses is in `Images/` (128 PNGs, all <= 1024 px, Roblox's upload limit). The file name IS the asset
key the code uses (`Assets.set(label, "Glow_Soft")`). Ids go in `ReplicatedStorage/TerrariumUI/Config/AssetIds`.

## What is in there
| Files | Used for |
|---|---|
| `Sheet_Icons_Flat_*`, `Sheet_Icons_3D_*`, `Sheet_Voxel_*`, `Sheet_Creatures_*` | sprite sheets (4x4 cells of 256 px). Every small icon is a cell: `Assets.set` sets `ImageRectOffset/ImageRectSize` from `AssetIds.Atlas`. Creature icons are placeholders until your renders exist |
| `Vines_<window>_Back/Front_N` | leafy vines around each window size (pre-rendered from the concept, cut into tiles) |
| `HudVines_<button>_Back/Front_N` | vines around HUD buttons, one set per button so they move with it |
| `Card_<rarity>_sky/land/far/mid/fg` | the 3D card's diorama depth layers (also the Field Guide mini scene) |
| `KeeperBg_<weather>` | Keeper's Shop window background per weather |
| `Backdrop_<id>` | tank backdrop thumbnails (Keeper's Shop, Edit Tank) |
| `present_N_*`, `strip_N` | the Advent presents (your sprite sheet) and their edge strips for wide tiles |
| `calendar`, `calendar_flip`, `calendar_31` | the bent calendar (the day number is live text on top) |
| `snowframe` | the ice border (9-slice over windows, its top strip = HUD snow caps) |
| `Skin_Facets`, `Shine_Strip`, `Pattern_Studs`, `Pattern_Dots`, `Glow_Soft`, `Rays_God`, `Rays_Card`, `Ring_Dashed`, `Foil_Star` | building blocks of the surfaces and effects (tinted with ImageColor3) |
| `Particle_*` | particle sprites (white, tinted per effect) |
| `Xmas_BulbGlass/Detail`, `Xmas_Holly`, `Xmas_WireSegment` | Christmas lights + holly |
| `Tutorial_Pointer` | tutorial hand |
| `rebirth` | rebirth icon |

## Upload, automatic (recommended)
1. Create an Open Cloud API key: https://create.roblox.com/dashboard/credentials > *Create API Key* > add **Assets API**
   (Read + Write), allow your IP, copy it.
2. On your computer: `python3 Tools/upload_assets.py --key <KEY> --user <your user id>` (or `--group <id>` for a group
   game). It uploads every PNG as a Decal, retries on rate limits, remembers what is done (`uploaded_decals.json`).
3. Open the place in Studio, paste `Tools/ResolveImageIds_GENERATED.luau` into the command bar (View > Command Bar).
   It looks up each decal's IMAGE id (`InsertService:LoadAsset`) and writes them into `Config/AssetIds`.
   (Open Cloud only creates decals; ImageLabels need the image id inside, hence this step.)
   Freshly uploaded images can sit in moderation for a few minutes; re-run the command bar script for any that failed.

## Upload, manual
Studio > View > Asset Manager > Bulk Import > select everything in `Images/`. Then copy each image's id into
`AssetIds.Images["<file name>"] = "rbxassetid://<id>"`.

## Changing art later
Replace the PNG (same name, same size if it is a sheet), upload it, update its id. For a new icon: add it to a sheet with
`tools/roblox/package.py` in the concept repo, or upload it alone and add `AssetIds.Images["MyIcon"] = ...`; then use
`Assets.set(label, "MyIcon")` anywhere.
