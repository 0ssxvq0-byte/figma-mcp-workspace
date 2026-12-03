# Writes Config/Content.luau and Config/Layout.luau from the JSON exported from the concept.
# Usage: python3 -I tools/roblox/gen_config.py <content.json> <layout.json> <Roblox/src/ReplicatedStorage/TerrariumUI/Config>
import json, sys, os

content = json.load(open(sys.argv[1])); layout = json.load(open(sys.argv[2])); out = sys.argv[3]

def lua(v, ind=1):
    pad = '\t' * ind
    if v is None: return 'nil'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return repr(v) if isinstance(v, float) and not v.is_integer() else str(int(v))
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        if not v: return '{}'
        inner = [lua(x, ind + 1) for x in v]
        if all(not isinstance(x, (dict, list)) for x in v) and sum(len(s) for s in inner) < 100: return '{ ' + ', '.join(inner) + ' }'
        return '{\n' + ''.join(f'{pad}{x},\n' for x in inner) + '\t' * (ind - 1) + '}'
    if isinstance(v, dict):
        if not v: return '{}'
        items = []
        for k, x in v.items():
            key = k if (isinstance(k, str) and k.isidentifier()) else f'[{json.dumps(k) if isinstance(k, str) else k}]'
            if isinstance(k, str) and k.isdigit(): key = f'[{k}]'
            items.append(f'{key} = {lua(x, ind + 1)}')
        if sum(len(s) for s in items) < 140 and not any('\n' in s for s in items): return '{ ' + ', '.join(items) + ' }'
        return '{\n' + ''.join(f'{pad}{x},\n' for x in items) + '\t' * (ind - 1) + '}'
    raise TypeError(v)

# tutorial targets: web CSS selectors -> Roblox instance paths (Layer/Name...), resolved by Screens/Tutorial
TARGETS = {'#tile-eggs': 'HUD/Tile_Eggs', '#p-eggs .incub': 'Windows/Window_eggs/Panel/Body/Btn_Incubate', '#btn-daily': 'HUD/Btn_Daily'}
ICON_RENAME = {'cal31': 'calendar_31', 'cal': 'calendar'}
for s in content['tutorial']:
    s['icon'] = ICON_RENAME.get(s.get('icon'), s.get('icon'))
    if s.get('target'): s['target'] = TARGETS.get(s['target'], s['target'])
    if s.get('buttons'): s['buttons'] = [{'label': b[0], 'action': b[1], 'skin': b[2]} for b in s['buttons']]

C = content
species = [{k: s[k] for k in ('id', 'name', 'rarity', 'icon', 'job', 'note')} for s in C['species']]
parts = []
parts.append('''-- ====================================================================================================
-- CONTENT: the game's data as the UI shows it. GENERATED from the concept by tools/roblox/gen_config.py,
-- then yours to edit. Replace these tables with your real game data (or require your own data modules here and
-- map them to these shapes). Icons are Assets keys (see Config/AssetIds).
-- Prices / rewards here are DISPLAY ONLY: the server decides what things really cost and give.
-- ====================================================================================================
local Content = {}
''')
def block(name, comment, value):
    parts.append(f'\n-- {comment}\nContent.{name} = {lua(value)}\n')
block('Species', 'Field Guide species. id = Field Guide number. icon = creature art key (placeholder art until your renders are in).', species)
block('Jobs', 'creature jobs (pill on the card + Field Guide chip)', C['jobs'])
block('Eggs', 'eggs in rarity order. time = hatch time shown in the Egg Inventory', C['eggs'])
block('Daily', 'Daily Rewards, days 1-7 (skin = card colour; Day 7 is the finale)', C['daily'])
block('Advent', 'Advent Calendar (Christmas): 24 hidden rewards. kind = cash | egg | potion | luck | gift', C['advent'])
block('AdventSpecial', 'special Advent tiles: wide = 2 columns, big = whole row. Keep (normal + 2*wide + 4*big) a multiple of 4', {int(k): v for k, v in C['adventSpecial'].items()})
block('AdventPresents', "present art (the user's sprite sheet), and which present a day uses (others cycle)", C['adventPresents'])
block('AdventPresentFor', 'fixed present per day (index into AdventPresents)', {int(k): v for k, v in C['adventPresentFor'].items()})
block('Upgrades', 'Upgrades window (levels come from State.upgrades[id])', C['upgrades'])
block('KeeperUpgrades', "Keeper's Shop permanent upgrades tab", C['keeperUpgrades'])
block('KeeperItems', "Keeper's Shop item catalogue (the server picks the rotating stock and sends State.keeperStock)", C['keeperPool'])
block('Backdrops', 'tank backdrops (image key = "Backdrop_<id>")', C['backdrops'])
block('Store', 'Robux Store. robux = price shown. Put your DeveloperProduct / GamePass ids in StoreProducts below.', C['store'])
parts.append('''
-- Robux product ids, by store item id. The SERVER uses these (MarketplaceService); the UI only sends the key.
Content.StoreProducts = {
\tluckpot = 0, cashpot = 0, hatchpot = 0, -- DeveloperProduct ids
\tluck_1 = 0, luck_2 = 0, luck_4 = 0, -- Server Luck tiers (from x1, x2, x4)
\tcash_100K = 0, cash_250K = 0, cash_500K = 0, cash_1M = 0, cash_2M = 0, cash_5M = 0,
\tstarter = 0,
}
''')
block('Tutorial', 'first-time tutorial steps. kind = card | world | ui. target = "<Layer>/<Instance path>" to spotlight', C['tutorial'])
block('Areas', 'areas of the map (section indicator at the top)', C['areas'])
block('Weather', 'weather / daily themes (HUD events list, Keeper\'s Shop background "KeeperBg_<id>")', C['weather'])
parts.append('''
-- optional per-species card backgrounds: Content.CardBackgrounds["Chameleon"] = { sky = "MyJungleSky", fg = "" }
-- ("" hides a layer, a missing layer falls back to the rarity default "Card_<rarity>_<layer>")
Content.CardBackgrounds = {}

-- Rebirth screen: requirements and rewards for the NEXT rebirth (the server should send real values; these are labels)
Content.Rebirth = {
\trequirements = {
\t\t{ icon = "coins2", label = "Earn 1M Shillings", stat = "shillings", goal = 1000000 },
\t\t{ icon = "leaf", label = "Reach Bioactivity 80", stat = "bio", goal = 80 },
\t\t{ icon = "book", label = "Discover 12 species", stat = "discovered", goal = 12 },
\t},
\trewards = {
\t\t{ skin = "gold", icon = "coin", title = "Shilling Bonus", desc = "Your terrarium earns more", value = "x1.2 > x1.4", fill = "gold" },
\t\t{ skin = "emerald", icon = "clover", title = "Egg Luck", desc = "Rarer eggs on the Runway", value = "+10%", fill = "green" },
\t\t{ skin = "blue", icon = "home", title = "New Section", desc = "The Bog opens on the Runway", value = "UNLOCK", fill = "gold" },
\t},
}

-- Field Guide milestones per rarity (reward label when every species of that rarity is found)
Content.GuideMilestones = {
\t{ rarity = "common", reward = "5K" }, { rarity = "uncommon", reward = "15K" }, { rarity = "rare", reward = "Title" },
\t{ rarity = "epic", reward = "Backdrop" }, { rarity = "legendary", reward = "250K" }, { rarity = "mythic", reward = "Backdrop" },
}

return Content
''')
open(os.path.join(out, 'Content.luau'), 'w').write(''.join(parts))

# ---- Layout ----
L = ['''-- ====================================================================================================
-- LAYOUT: where everything sits, measured on the 1920x1080 concept (GENERATED by tools/roblox/extract_layout.js +
-- gen_config.py). x/y/w/h are reference pixels; Stage.place() glues each item to its nearest screen edge.
-- Move a HUD button: change its numbers here.
-- ====================================================================================================
local Layout = {}

Layout.HUD = {''']
NAMES = {'btn-settings': 'Btn_Settings', 'btn-admin': 'Btn_Admin', 'tab-shop': 'Tab_Shop', 'tab-base': 'Tab_MyTerrarium', 'tab-upg': 'Tab_Upgrades', 'btn-daily': 'Btn_Daily', 'badge-daily': 'Badge_Daily',
         'tile-store': 'Tile_Store', 'tile-guide': 'Tile_FieldGuide', 'tile-reb': 'Btn_Rebirth', 'starter': 'Offer_StarterPack', 'eggs-cnt': 'Label_EggCount', 'tile-eggs': 'Tile_Eggs', 'rebirths': 'Label_Rebirths',
         'money-row': 'Money', 'btn-add': 'Btn_AddMoney', 'bio-icon': 'Icon_Bioactivity', 'xpbar': 'Bar_Bioactivity', 'income': 'Label_Income', 'events': 'List_Events'}
for k, v in layout['hud'].items():
    if k in NAMES:
        L.append(f'\t{NAMES[k]} = {{ x = {v["x"]}, y = {v["y"]}, w = {v["w"]}, h = {v["h"]}' + (f', skin = "{v["skin"]}"' if v.get('skin') else '') + f' }}, -- web #{k}')
L.append('}\n')
L.append('-- the Eggs tile moves here when the Starter Pack offer is gone (centred on the right side)\nLayout.HUD_EggsNoStarter = { x = 1735, y = 461, w = 158, h = 158 }\nLayout.HUD_EggCountNoStarter = { x = 1698, y = 447, w = 89, h = 50 }\n')
L.append('\nLayout.Windows = {')
for k, v in layout['panels'].items():
    if k == 'library': continue
    L.append(f'\t{k} = {{ x = {v["left"]}, y = {v["top"]}, w = {v["w"]}, h = {v["h"]}, title = {json.dumps(v["title"])}, color = "{v["color"]}", titleSize = {v["titleSize"]}, dim = {"true" if v["dim"] else "false"} }},')
L.append('}\n\nreturn Layout\n')
open(os.path.join(out, 'Layout.luau'), 'w').write('\n'.join(L))
print('ok', len(species), 'species')
