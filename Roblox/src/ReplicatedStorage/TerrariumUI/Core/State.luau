-- ====================================================================================================
-- STATE: the client's copy of everything the UI shows. The SERVER owns the real values and pushes them here
-- through Net (RemoteEvent "UI_State"). Screens never change State directly: they call Net.action(...) and wait
-- for the server to push the new value.
--
--   State.get("shillings")                -> 0
--   State.changed("shillings"):Connect(function(new, old) ... end)
--   State.set("shillings", 500)           -> only Net (and offline preview mode) calls this
--
-- Every key, its type and its fresh-player default is listed in DEFAULTS. Add new keys here first.
-- ====================================================================================================
local Signal = require(script.Parent.Signal)

local State = {}

State.DEFAULTS = {
	-- currencies / progress
	shillings = 0, -- number
	bio = 0, -- number   Bioactivity now
	bioMax = 100, -- number   Bioactivity bar maximum
	income = 1, -- number   multiplier shown as "1.00x"
	rebirths = 0, -- number
	luck = 1, -- number   server luck multiplier (1 = none)

	-- eggs + hatching
	eggs = {}, -- { [eggId]: count }            e.g. { moss = 2 }
	eggCap = 30, -- number   satchel size
	incubators = {}, -- { { slot = 1, egg = "moss" | nil, endsAt = unix seconds | nil } }   one entry per unlocked slot

	-- creatures
	creatures = {}, -- { { uid = "abc", species = 12 } }   in the tank
	holding = {}, -- same shape, in Holding
	tankCap = 8, -- number
	tankLayers = {}, -- { itemId, ... }   substrate layers bottom -> top (Edit Tank > Layers)
	backdrop = "meadow", -- backdrop id in the tank
	discovered = {}, -- { [speciesId]: true }

	-- shop / upgrades / store
	upgrades = {}, -- { [upgradeId]: level }
	keeperStock = {}, -- { { id = "fern", left = 3 } }   current rotating stock
	keeperRestockAt = 0, -- unix seconds
	keeperOwned = {}, -- { [itemId]: count }   decor / backdrops the player owns
	storeOwned = {}, -- { [productKey]: true }   gamepasses / one-time products
	starter = { endsAt = 0, owned = false }, -- Starter Pack offer

	-- daily / advent
	daily = { day = 1, claimed = {}, streak = 0, nextAt = 0 }, -- claimed = { [day]: true }
	advent = { today = 1, claimed = {} }, -- claimed = { [day]: true }   today = 1..24 (server decides)
	xmas = false, -- boolean  festive theme on

	-- world
	weather = "day", -- "day" | "night" | "snow" | "toxic" | "blossom"
	events = {}, -- { { id = "snow", name = "Snowfall", icon = "voxel/Event_Snowfall", endsAt = ... } }
	area = "plot", -- area id the player is standing in

	-- player
	settings = { music = 70, ambience = 55, sfx = 80, envAnim = true, shake = true, quality = "High", particles = true, vines = true, arachnophobia = 0, cuteCreatures = false, pvp = false },
	tutorialDone = false,
	isAdmin = false, -- server sets this from its allowlist
	playersInServer = {}, -- { { userId = 1, name = "x", displayName = "x" } }  (admin list + gifting)
}

local values = {}
local signals: { [string]: any } = {}

local function deepCopy(v)
	if typeof(v) ~= "table" then
		return v
	end
	local t = {}
	for k, x in v do
		t[k] = deepCopy(x)
	end
	return t
end

for k, v in State.DEFAULTS do
	values[k] = deepCopy(v)
end

State.anyChanged = Signal.new() -- fires (key, new, old) for every change

function State.get(key: string): any
	return values[key]
end

function State.changed(key: string)
	local s = signals[key]
	if not s then
		s = Signal.new()
		signals[key] = s
	end
	return s
end

function State.set(key: string, value: any)
	local old = values[key]
	values[key] = value
	if signals[key] then
		signals[key]:Fire(value, old)
	end
	State.anyChanged:Fire(key, value, old)
end

-- replace everything at once (the first snapshot from the server)
function State.load(snapshot: { [string]: any })
	for k, v in snapshot do
		State.set(k, v)
	end
end

-- run fn now and every time key changes. Returns the connection.
function State.watch(key: string, fn: (any, any) -> ())
	task.spawn(fn, values[key], nil)
	return State.changed(key):Connect(fn)
end

-- helpers
function State.eggCount(): number
	local n = 0
	for _, c in values.eggs do
		n += c
	end
	return n
end

function State.discoveredCount(): number
	local n = 0
	for _ in values.discovered do
		n += 1
	end
	return n
end

return State
