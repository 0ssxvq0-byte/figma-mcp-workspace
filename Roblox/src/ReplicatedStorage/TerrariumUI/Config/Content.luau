-- ====================================================================================================
-- CONTENT: the game's data as the UI shows it. GENERATED from the concept by tools/roblox/gen_config.py,
-- then yours to edit. Replace these tables with your real game data (or require your own data modules here and
-- map them to these shapes). Icons are Assets keys (see Config/AssetIds).
-- Prices / rewards here are DISPLAY ONLY: the server decides what things really cost and give.
-- ====================================================================================================
local Content = {}

-- Field Guide species. id = Field Guide number. icon = creature art key (placeholder art until your renders are in).
Content.Species = {
	{
		id = 1,
		name = "Springtail",
		rarity = "common",
		icon = "bug",
		job = "cleaner",
		note = "A cleaner that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 2,
		name = "Isopod",
		rarity = "common",
		icon = "cockroach",
		job = "cleaner",
		note = "A cleaner that settles into damp, mossy corners and gets to work.",
	},
	{ id = 3, name = "Earthworm", rarity = "common", icon = "worm", job = "cleaner", note = "Tunnels through soil and keeps your substrate fluffy and fed." },
	{
		id = 4,
		name = "Garden Snail",
		rarity = "common",
		icon = "snail",
		job = "cleaner",
		note = "Carries its own home and leaves a shimmering trail wherever it goes.",
	},
	{
		id = 5,
		name = "Common Ant",
		rarity = "common",
		icon = "ant",
		job = "forager",
		note = "A forager that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 6,
		name = "Woodlouse Spider",
		rarity = "common",
		icon = "spider",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 7,
		name = "Ground Beetle",
		rarity = "common",
		icon = "beetle",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 8,
		name = "Centipede",
		rarity = "common",
		icon = "bug",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 9,
		name = "Honey Bee",
		rarity = "uncommon",
		icon = "honeybee",
		job = "pollinator",
		note = "Dances to tell friends exactly where the best flowers are.",
	},
	{
		id = 10,
		name = "Cricket",
		rarity = "uncommon",
		icon = "cricket",
		job = "forager",
		note = "A forager that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 11,
		name = "Green Shield Bug",
		rarity = "uncommon",
		icon = "beetle",
		job = "forager",
		note = "A forager that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 12,
		name = "Millipede",
		rarity = "uncommon",
		icon = "worm",
		job = "cleaner",
		note = "A cleaner that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 13,
		name = "Devil's Coach Horse",
		rarity = "uncommon",
		icon = "cockroach",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 14,
		name = "Garden Spider",
		rarity = "uncommon",
		icon = "spider",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 15,
		name = "Common Frog",
		rarity = "uncommon",
		icon = "frog",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{ id = 16, name = "Leopard Gecko", rarity = "rare", icon = "lizard", job = "hunter", note = "Stores fat in its tail. A fat tail means a happy gecko." },
	{
		id = 17,
		name = "Fire Salamander",
		rarity = "rare",
		icon = "lizard",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 18,
		name = "Praying Mantis",
		rarity = "rare",
		icon = "cricket",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 19,
		name = "Dragonfly",
		rarity = "rare",
		icon = "butterfly",
		job = "hunter",
		note = "A hunter that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 20,
		name = "Emperor Moth",
		rarity = "rare",
		icon = "butterfly",
		job = "pollinator",
		note = "A pollinator that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 21,
		name = "Stag Beetle",
		rarity = "rare",
		icon = "Creature_StagBeetle",
		job = "hunter",
		note = "Male stag beetles use their huge jaws to wrestle rivals, not to bite.",
	},
	{
		id = 22,
		name = "Crested Gecko",
		rarity = "epic",
		icon = "lizard",
		job = "forager",
		note = "Thought extinct until 1994. Sticky toes let it walk up glass.",
	},
	{
		id = 23,
		name = "Poison Dart Frog",
		rarity = "epic",
		icon = "frog",
		job = "hunter",
		note = "Its bright colours say \"do not eat me\" to every hunter in the tank.",
	},
	{
		id = 24,
		name = "Glow Worm",
		rarity = "epic",
		icon = "worm",
		job = "keystone",
		note = "A keystone that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 25,
		name = "Goliath Beetle",
		rarity = "epic",
		icon = "beetle",
		job = "cleaner",
		note = "A cleaner that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 26,
		name = "Chameleon",
		rarity = "legendary",
		icon = "lizard",
		job = "hunter",
		note = "Each eye moves on its own, so it can look two ways at once.",
	},
	{
		id = 27,
		name = "Atlas Moth",
		rarity = "legendary",
		icon = "butterfly",
		job = "pollinator",
		note = "Wings as wide as a dinner plate. It never eats as an adult.",
	},
	{
		id = 28,
		name = "Goliath Birdeater",
		rarity = "mythic",
		icon = "spider",
		job = "keystone",
		note = "Heavier than a mouse and rarely eats birds. Mostly beetles and worms.",
	},
	{
		id = 29,
		name = "Bigfoot",
		rarity = "mythic",
		icon = "bug",
		job = "keystone",
		note = "A keystone that settles into damp, mossy corners and gets to work.",
	},
	{
		id = 30,
		name = "Yeti",
		rarity = "mythic",
		icon = "bug",
		job = "keystone",
		note = "A keystone that settles into damp, mossy corners and gets to work.",
	},
}

-- creature jobs (pill on the card + Field Guide chip)
Content.Jobs = {
	cleaner = { label = "CLEANER", icon = "broom", effect = "Eats waste" },
	forager = { label = "FORAGER", icon = "herb", effect = "Finds extra Shillings" },
	hunter = { label = "HUNTER", icon = "bullseye", effect = "Eats excess insects" },
	pollinator = { label = "POLLINATOR", icon = "Event_Blossom", effect = "Boosts plant growth" },
	keystone = { label = "KEYSTONE", icon = "gem_stone", effect = "Boosts Bioactivity" },
}

-- eggs in rarity order. time = hatch time shown in the Egg Inventory
Content.Eggs = {
	{ id = "moss", name = "Moss Egg", rarity = "common", icon = "Egg_Moss", time = "2m", hatches = "Common, Uncommon" },
	{ id = "pebble", name = "Pebble Egg", rarity = "common", icon = "Egg_Pebble", time = "3m", hatches = "Common, Uncommon" },
	{ id = "fern", name = "Fern Egg", rarity = "uncommon", icon = "Egg_Fern", time = "8m", hatches = "Uncommon, Rare" },
	{ id = "amber", name = "Amber Egg", rarity = "rare", icon = "Egg_Amber", time = "20m", hatches = "Rare, Epic" },
	{ id = "dusk", name = "Dusk Egg", rarity = "epic", icon = "Egg_Dusk", time = "1h", hatches = "Epic, Legendary" },
	{ id = "canopy", name = "Canopy Egg", rarity = "legendary", icon = "Egg_Canopy", time = "3h", hatches = "Legendary" },
	{ id = "primordial", name = "Primordial Egg", rarity = "mythic", icon = "Egg_Primordial", time = "12h", hatches = "Mythic" },
}

-- Daily Rewards, days 1-7 (skin = card colour; Day 7 is the finale)
Content.Daily = {
	{ day = 1, kind = "cash", name = "500 Shillings", icon = "Shillings_Tier1", amount = 500, egg = nil, skin = "blue" },
	{ day = 2, kind = "egg", name = "Moss Egg", icon = "Egg_Moss", amount = nil, egg = "moss", skin = "blue" },
	{ day = 3, kind = "luck", name = "Server Luck x2", icon = "Clover_Tier1", amount = nil, egg = nil, skin = "blue" },
	{ day = 4, kind = "cash", name = "5K Shillings", icon = "Shillings_Tier2", amount = 5000, egg = nil, skin = "purple" },
	{ day = 5, kind = "egg", name = "Fern Egg", icon = "Egg_Fern", amount = nil, egg = "fern", skin = "purple" },
	{ day = 6, kind = "cash", name = "25K Shillings", icon = "Shillings_Tier3", amount = 25000, egg = nil, skin = "gold" },
	{ day = 7, kind = "egg", name = "Primordial Egg", icon = "Egg_Primordial", amount = nil, egg = "primordial", skin = "rainbow" },
}

-- Advent Calendar (Christmas): 24 hidden rewards. kind = cash | egg | potion | luck | gift
Content.Advent = {
	{ day = 1, kind = "cash", name = "1K Shillings", icon = "coins1", amount = 1000, egg = nil, mult = nil },
	{ day = 2, kind = "egg", name = "Moss Egg", icon = "Egg_Moss", amount = nil, egg = "moss", mult = nil },
	{ day = 3, kind = "potion", name = "Luck Potion", icon = "potion", amount = nil, egg = nil, mult = nil },
	{ day = 4, kind = "cash", name = "5K Shillings", icon = "coins1", amount = 5000, egg = nil, mult = nil },
	{ day = 5, kind = "egg", name = "Pebble Egg", icon = "Egg_Pebble", amount = nil, egg = "pebble", mult = nil },
	{ day = 6, kind = "potion", name = "Shilling Potion", icon = "potion_blue", amount = nil, egg = nil, mult = nil },
	{ day = 7, kind = "luck", name = "Server Luck x2", icon = "clover", amount = nil, egg = nil, mult = 2 },
	{ day = 8, kind = "cash", name = "10K Shillings", icon = "coins2", amount = 10000, egg = nil, mult = nil },
	{ day = 9, kind = "egg", name = "Fern Egg", icon = "Egg_Fern", amount = nil, egg = "fern", mult = nil },
	{ day = 10, kind = "potion", name = "Hatch Potion", icon = "potion_purple", amount = nil, egg = nil, mult = nil },
	{ day = 11, kind = "cash", name = "25K Shillings", icon = "coins2", amount = 25000, egg = nil, mult = nil },
	{ day = 12, kind = "egg", name = "Amber Egg", icon = "Egg_Amber", amount = nil, egg = "amber", mult = nil },
	{ day = 13, kind = "potion", name = "2x Luck Potion", icon = "potion", amount = nil, egg = nil, mult = nil },
	{ day = 14, kind = "cash", name = "50K Shillings", icon = "coins3", amount = 50000, egg = nil, mult = nil },
	{ day = 15, kind = "egg", name = "Dusk Egg", icon = "Egg_Dusk", amount = nil, egg = "dusk", mult = nil },
	{ day = 16, kind = "luck", name = "Server Luck x3", icon = "clover2", amount = nil, egg = nil, mult = 3 },
	{ day = 17, kind = "cash", name = "75K Shillings", icon = "coins3", amount = 75000, egg = nil, mult = nil },
	{ day = 18, kind = "egg", name = "Canopy Egg", icon = "Egg_Canopy", amount = nil, egg = "canopy", mult = nil },
	{ day = 19, kind = "gift", name = "Mystery Gift", icon = "gift", amount = nil, egg = nil, mult = nil },
	{ day = 20, kind = "cash", name = "100K Shillings", icon = "coins3", amount = 100000, egg = nil, mult = nil },
	{ day = 21, kind = "potion", name = "2x Shilling Potion", icon = "potion_blue", amount = nil, egg = nil, mult = nil },
	{ day = 22, kind = "cash", name = "250K Shillings", icon = "coins3", amount = 250000, egg = nil, mult = nil },
	{ day = 23, kind = "luck", name = "Rainbow Luck x4", icon = "clover3", amount = nil, egg = nil, mult = 4 },
	{ day = 24, kind = "egg", name = "Primordial Egg", icon = "Egg_Primordial", amount = nil, egg = "primordial", mult = nil },
}

-- special Advent tiles: wide = 2 columns, big = whole row. Keep (normal + 2*wide + 4*big) a multiple of 4
Content.AdventSpecial = { [7] = { size = "wide", label = "Week one bonus!" }, [24] = { size = "big", label = "Christmas Eve!" } }

-- present art (the user's sprite sheet), and which present a day uses (others cycle)
Content.AdventPresents = {
	"present_1_gold_dots",
	"present_2_purple_zigzag",
	"present_3_cream_confetti",
	"present_4_blue_stripes",
	"present_5_red_snowflakes",
	"present_6_green_holly",
	"present_7_plaid",
	"present_8_teal_candycane",
	"present_9_gold_grand",
}

-- fixed present per day (index into AdventPresents)
Content.AdventPresentFor = { [7] = 6, [24] = 9 }

-- Upgrades window (levels come from State.upgrades[id])
Content.Upgrades = {
	{ id = "tank", name = "Tank Tier", desc = "Room for 2 more creatures", icon = "Terrarium", max = 6, price = 150000 },
	{ id = "incubator", name = "Incubator Slot", desc = "Hatch another egg at once", icon = "Egg_Moss", max = 4, price = 400000 },
	{ id = "satchel", name = "Satchel Size", desc = "+5 egg slots", icon = "Satchel", max = 8, price = 90000 },
	{ id = "hatchspeed", name = "Faster Hatching", desc = "Eggs hatch 5% faster", icon = "PocketWatch", max = 10, price = 60000 },
	{ id = "discount", name = "Keeper Discount", desc = "3% off in the shop", icon = "Keeper", max = 6, price = 250000 },
	{ id = "compost", name = "Compost Bin", desc = "+8% Bioactivity gain", icon = "Seedling", max = 8, price = 120000 },
}

-- Keeper's Shop permanent upgrades tab
Content.KeeperUpgrades = {
	{ id = "satchel", name = "Bigger Satchel", desc = "+5 egg slots", icon = "Satchel", max = 5, price = 50000 },
	{ id = "hands", name = "Quick Hands", desc = "Hatch 5% faster", icon = "PocketWatch", max = 10, price = 25000 },
	{ id = "luck", name = "Lucky Charm", desc = "+1% rare chance", icon = "Clover_Tier1", max = 8, price = 120000 },
	{ id = "thumb", name = "Green Thumb", desc = "+5% Bioactivity", icon = "Seedling", max = 10, price = 80000 },
}

-- Keeper's Shop item catalogue (the server picks the rotating stock and sends State.keeperStock)
Content.KeeperItems = {
	{ id = "mossrock", name = "Mossy Rock", rarity = "common", icon = "Decor_MossyRock", backdrop = nil, price = 2500 },
	{ id = "fern", name = "Fern", rarity = "uncommon", icon = "Decor_Fern", backdrop = nil, price = 6000 },
	{ id = "toadstool", name = "Toadstool", rarity = "uncommon", icon = "Decor_Mushroom", backdrop = nil, price = 8000 },
	{ id = "driftwood", name = "Driftwood", rarity = "common", icon = "Decor_Branch", backdrop = nil, price = 1800 },
	{ id = "pebbles", name = "Pebbles", rarity = "common", icon = "Layer_Pebbles", backdrop = nil, price = 900 },
	{ id = "leaflitter", name = "Leaf Litter", rarity = "common", icon = "Layer_LeafLitter", backdrop = nil, price = 1200 },
	{ id = "charcoal", name = "Charcoal", rarity = "uncommon", icon = "Layer_Charcoal", backdrop = nil, price = 4500 },
	{ id = "claybeads", name = "Clay Balls", rarity = "common", icon = "Layer_ClayBalls", backdrop = nil, price = 1500 },
	{ id = "bd_bog", name = "Bog Backdrop", rarity = "rare", icon = "Backdrop_bog", backdrop = "bog", price = 25000 },
	{ id = "bd_canyon", name = "Canyon Backdrop", rarity = "epic", icon = "Backdrop_canyon", backdrop = "canyon", price = 750000 },
	{ id = "bd_dunes", name = "Dune Backdrop", rarity = "uncommon", icon = "Backdrop_dunes", backdrop = "dunes", price = 12000 },
	{ id = "bd_pines", name = "Misty Pines", rarity = "uncommon", icon = "Backdrop_pines", backdrop = "pines", price = 15000 },
	{ id = "egg_moss", name = "Moss Egg", rarity = "common", icon = "Egg_Moss", backdrop = nil, price = 3000 },
	{ id = "egg_fern", name = "Fern Egg", rarity = "uncommon", icon = "Egg_Fern", backdrop = nil, price = 14000 },
}

-- tank backdrops (image key = "Backdrop_<id>")
Content.Backdrops = {
	{ id = "bog", name = "Bog Backdrop", rarity = "rare", price = 25000, how = "Keeper's Shop" },
	{ id = "canyon", name = "Canyon Backdrop", rarity = "epic", price = 750000, how = "Keeper's Shop" },
	{ id = "meadow", name = "Meadow Backdrop", rarity = "common", price = 0, how = "Starter" },
	{ id = "moonlit", name = "Moonlit Backdrop", rarity = "rare", price = 60000, how = "Field Guide milestone" },
	{ id = "cavern", name = "Crystal Cavern", rarity = "epic", price = 0, how = "VIP" },
	{ id = "dunes", name = "Dune Backdrop", rarity = "uncommon", price = 12000, how = "Keeper's Shop" },
	{ id = "pines", name = "Misty Pines", rarity = "uncommon", price = 15000, how = "Keeper's Shop" },
	{ id = "sunset", name = "Sunset Backdrop", rarity = "legendary", price = 0, how = "Store" },
	{ id = "aurora", name = "Aurora Backdrop", rarity = "legendary", price = 0, how = "Field Guide milestone" },
	{ id = "lagoon", name = "Lagoon Backdrop", rarity = "rare", price = 40000, how = "Keeper's Shop" },
}

-- Robux Store. robux = price shown. Put your DeveloperProduct / GamePass ids in StoreProducts below.
Content.Store = {
	potions = {
		{ id = "luckpot", title = "Luck Potion", desc = "x2 Luck for 30 min", icon = "UI_PotionGreen", c1 = "#b8f04a", c2 = "#3fae16", robux = 39 },
		{ id = "cashpot", title = "Shilling Potion", desc = "x2 Shillings for 30 min", icon = "UI_PotionBlue", c1 = "#7fd8ff", c2 = "#2a7ee8", robux = 39 },
		{ id = "hatchpot", title = "Hatch Potion", desc = "Faster hatching for 30 min", icon = "UI_PotionPurple", c1 = "#d08cff", c2 = "#7a34e0", robux = 29 },
	},
	luck = {
		{ from = 1, to = 2, robux = 49, icon = "Clover_Tier1", c1 = "#b8f04a", c2 = "#2e9a12" },
		{ from = 2, to = 4, robux = 149, icon = "Clover_Tier2", c1 = "#ffd84a", c2 = "#e08a10" },
		{ from = 4, to = 8, robux = 440, icon = "Clover_Tier3", c1 = "#ff9ad0", c2 = "#6a5af0" },
	},
	cash = {
		{ id = "cash_100K", label = "100K", amount = 100000, icon = "Shillings_Tier1", robux = 49, bonus = nil },
		{ id = "cash_250K", label = "250K", amount = 250000, icon = "Shillings_Tier1", robux = 99, bonus = "+5%" },
		{ id = "cash_500K", label = "500K", amount = 500000, icon = "Shillings_Tier2", robux = 149, bonus = "+10%" },
		{ id = "cash_1M", label = "1M", amount = 1000000, icon = "Shillings_Tier2", robux = 249, bonus = "+15%" },
		{ id = "cash_2M", label = "2M", amount = 2000000, icon = "Shillings_Tier3", robux = 399, bonus = "+25%" },
		{ id = "cash_5M", label = "5M", amount = 5000000, icon = "Shillings_Tier4", robux = 699, bonus = "+30%" },
	},
	starter = {
		title = "Starter Pack!",
		desc = "5 Fern Eggs, 50K Shillings and x2 Server Luck.",
		perks = {
			{ "Egg_Fern", "x5 Fern Eggs" },
			{ "coin", "50K Shillings" },
			{ "clover", "x2 Server Luck, 30 min" },
		},
		robux = 19,
		oldRobux = 99,
		minutes = 15,
		c1 = "#c070ff",
		c2 = "#5a22c8",
	},
}

-- Robux product ids, by store item id. The SERVER uses these (MarketplaceService); the UI only sends the key.
Content.StoreProducts = {
	luckpot = 0, cashpot = 0, hatchpot = 0, -- DeveloperProduct ids
	luck_1 = 0, luck_2 = 0, luck_4 = 0, -- Server Luck tiers (from x1, x2, x4)
	cash_100K = 0, cash_250K = 0, cash_500K = 0, cash_1M = 0, cash_2M = 0, cash_5M = 0,
	starter = 0,
}

-- first-time tutorial steps. kind = card | world | ui. target = "<Layer>/<Instance path>" to spotlight
Content.Tutorial = {
	{
		id = "welcome",
		kind = "card",
		icon = "leaf",
		title = "Welcome, Keeper!",
		text = "This little terrarium is all yours. Let’s hatch your very first critter. It only takes a minute!",
		color = "green",
		target = nil,
		side = nil,
		allow = nil,
		buttons = {
			{ label = "Let’s go!", action = "next", skin = "green" },
			{ label = "Skip tour", action = "skip", skin = "gray" },
		},
	},
	{
		id = "egg",
		kind = "world",
		icon = "Egg_Moss",
		title = "Ooh, what’s that?",
		text = "A wild egg just rolled in! Walk up to it and press E before it wobbles away.",
		color = "green",
		target = nil,
		side = nil,
		allow = nil,
		buttons = nil,
	},
	{
		id = "eggs",
		kind = "ui",
		icon = "Egg_Moss",
		title = "Into the satchel!",
		text = "Every egg you collect waits in here. Tap Eggs to peek inside.",
		color = "green",
		target = "HUD/Tile_Eggs",
		side = "left",
		allow = { "eggs" },
		buttons = nil,
	},
	{
		id = "incubate",
		kind = "ui",
		icon = "clock",
		title = "Warm it up!",
		text = "Pick your Moss Egg and hit Incubate. Something in there is already wiggling…",
		color = "gold",
		target = "Windows/Window_eggs/Panel/Body/Btn_Incubate",
		side = "top",
		allow = { "eggs" },
		buttons = nil,
	},
	{
		id = "daily",
		kind = "ui",
		icon = "calendar_31",
		title = "Free stuff, every day!",
		text = "Come back daily for a new reward, and Day 7 is something special. Your first gift is ready now!",
		color = "blue",
		target = "HUD/Btn_Daily",
		side = "right",
		allow = { "daily" },
		buttons = nil,
	},
	{
		id = "done",
		kind = "card",
		icon = "star",
		title = "You’re a natural!",
		text = "Your terrarium is up and running. Hatch, collect and fill that Field Guide. The rarest critters are still out there!",
		color = "gold",
		target = nil,
		side = nil,
		allow = nil,
		buttons = {
			{ label = "Let’s grow!", action = "finish", skin = "green" },
		},
	},
}

-- areas of the map (section indicator at the top)
Content.Areas = {
	plot = { name = "My Terrarium Plot", tag = "HOME", icon = "Terrarium", color = "blue", pvp = false },
	shop = { name = "The Keeper's Shop", tag = "MARKET", icon = "Keeper", color = "red", pvp = false },
	upgrades = { name = "Upgrade Hall", tag = "WORKSHOP", icon = "Satchel", color = "green", pvp = false },
	hatchery = { name = "The Hatchery", tag = "INCUBATORS", icon = "Egg_Moss", color = "gold", pvp = false },
	wilds = { name = "The Wilds", tag = "PvP ON", icon = "PvP_Swords", color = "red", pvp = true },
}

-- weather / daily themes (HUD events list, Keeper's Shop background "KeeperBg_<id>")
Content.Weather = {
	day = { name = "Clear Day", icon = "Event_ClearDay", accent = "#ffe27a" },
	night = { name = "Night Time", icon = "Event_NightTime", accent = "#9fb8ff" },
	snow = { name = "Snowfall", icon = "Event_Snowfall", accent = "#d8f0ff" },
	toxic = { name = "Toxic Rain", icon = "Event_ToxicRain", accent = "#a6ff4a" },
	blossom = { name = "Blossom Bloom", icon = "Event_Blossom", accent = "#ff9fc9" },
}

-- optional per-species card backgrounds: Content.CardBackgrounds["Chameleon"] = { sky = "MyJungleSky", fg = "" }
-- ("" hides a layer, a missing layer falls back to the rarity default "Card_<rarity>_<layer>")
Content.CardBackgrounds = {}

-- Rebirth screen: requirements and rewards for the NEXT rebirth (the server should send real values; these are labels)
Content.Rebirth = {
	requirements = {
		{ icon = "coins2", label = "Earn 1M Shillings", stat = "shillings", goal = 1000000 },
		{ icon = "leaf", label = "Reach Bioactivity 80", stat = "bio", goal = 80 },
		{ icon = "book", label = "Discover 12 species", stat = "discovered", goal = 12 },
	},
	rewards = {
		{ skin = "gold", icon = "coin", title = "Shilling Bonus", desc = "Your terrarium earns more", value = "x1.2 > x1.4", fill = "gold" },
		{ skin = "emerald", icon = "clover", title = "Egg Luck", desc = "Rarer eggs on the Runway", value = "+10%", fill = "green" },
		{ skin = "blue", icon = "home", title = "New Section", desc = "The Bog opens on the Runway", value = "UNLOCK", fill = "gold" },
	},
}

-- Field Guide milestones per rarity (reward label when every species of that rarity is found)
Content.GuideMilestones = {
	{ rarity = "common", reward = "5K" }, { rarity = "uncommon", reward = "15K" }, { rarity = "rare", reward = "Title" },
	{ rarity = "epic", reward = "Backdrop" }, { rarity = "legendary", reward = "250K" }, { rarity = "mythic", reward = "Backdrop" },
}

return Content
