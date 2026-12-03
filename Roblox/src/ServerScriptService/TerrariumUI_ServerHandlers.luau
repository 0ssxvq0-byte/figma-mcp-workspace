-- ====================================================================================================
-- SERVER HANDLERS: one function per UI action (the list + payloads are in ReplicatedStorage/TerrariumUI/Core/Net).
-- Each returns (ok: boolean, result or error text). After changing data, call P.set(player, key, value) so the
-- player's UI updates (it pushes UI_State).
--
-- THIS IS WHERE YOUR GAME PLUGS IN. The handlers below already work on an in-memory profile that starts as a
-- fresh player, so you can playtest the UI immediately; replace the bodies marked "-- GAME:" with calls into your
-- real systems (DataStore profile, inventory, hatching odds, terrarium placement, MarketplaceService receipts).
-- ====================================================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")

local UIRoot = ReplicatedStorage:WaitForChild("TerrariumUI")
local State = require(UIRoot.Core.State) -- only for State.DEFAULTS (the fresh-player shape)
local Content = require(UIRoot.Config.Content)

local H = {}
H.actions = {}
local R -- remotes
local profiles: { [Player]: { [string]: any } } = {}
local currentStock, restockAt = {}, 0 -- Keeper's Shop stock shared by the server (see restock below)

-- ADMINS: user ids allowed to use the Admin panel. GAME: put your team here (or check a group rank).
local ADMINS = { [game.CreatorId] = true }
local IN_STUDIO = game:GetService("RunService"):IsStudio() -- while testing in Studio every player is an admin (so you can give yourself Shillings and eggs)
-- codes for Settings > Codes. GAME: move these into your own config / DataStore.
local CODES = {} -- e.g. CODES["RELEASE"] = { shillings = 5000 }

local function copy(v)
	if typeof(v) ~= "table" then
		return v
	end
	local t = {}
	for k, x in v do
		t[k] = copy(x)
	end
	return t
end

-- ---------------------------------------------------------------- profile helpers (GAME: back these with a DataStore)
local P = {}
H.P = P
function P.get(player: Player)
	return profiles[player]
end
function P.set(player: Player, key: string, value: any)
	local prof = profiles[player]
	if not prof then
		return
	end
	prof[key] = value
	R.State:FireClient(player, key, value)
end
function P.add(player: Player, key: string, delta: number)
	P.set(player, key, (profiles[player][key] or 0) + delta)
end
function P.notify(player: Player, payload)
	R.Notify:FireClient(player, payload)
end

local function adventToday(): number
	local t = os.date("!*t")
	if t.month ~= 12 then
		return 1
	end
	return math.clamp(t.day + (H.adventOffset or 0), 1, 24)
end

local function pushPlayers()
	local list = {}
	for _, p in Players:GetPlayers() do
		table.insert(list, { userId = p.UserId, name = p.Name, displayName = p.DisplayName })
	end
	for _, p in Players:GetPlayers() do
		if profiles[p] then
			P.set(p, "playersInServer", list)
		end
	end
end

function H.setup(remotes)
	R = remotes
end

function H.playerAdded(player: Player)
	local prof = copy(State.DEFAULTS)
	-- GAME: load the saved profile here and merge it over the defaults
	prof.isAdmin = IN_STUDIO or ADMINS[player.UserId] == true
	prof.incubators = { { slot = 1 } }
	prof.starter = { endsAt = os.time() + 15 * 60, owned = false }
	prof.advent = { today = adventToday(), claimed = {} }
	prof.xmas = H.xmas or false
	prof.keeperStock = copy(currentStock)
	prof.keeperRestockAt = restockAt
	profiles[player] = prof
	pushPlayers()
end

function H.playerRemoving(player: Player)
	-- GAME: save the profile here
	profiles[player] = nil
	task.defer(pushPlayers)
end

function H.snapshot(player: Player)
	for _ = 1, 50 do
		if profiles[player] then
			break
		end
		task.wait(0.1)
	end
	return profiles[player] or copy(State.DEFAULTS)
end

local function isAdmin(player: Player): boolean
	return IN_STUDIO or ADMINS[player.UserId] == true
end

local function eggById(id: string)
	for _, e in Content.Eggs do
		if e.id == id then
			return e
		end
	end
	return nil
end

local function seconds(t: string): number
	local n, u = string.match(t or "1m", "(%d+)(%a)")
	n = tonumber(n) or 1
	return u == "h" and n * 3600 or u == "s" and n or n * 60
end

-- GAME: replace with your real hatch odds
local function rollSpecies(egg)
	local pool = {}
	for _, s in Content.Species do
		if string.find(egg.hatches, (s.rarity:gsub("^%l", string.upper))) then
			table.insert(pool, s)
		end
	end
	return pool[math.random(1, #pool)]
end

local A = H.actions

-- ---------------------------------------------------------------- daily / advent
local function giveReward(player: Player, r)
	-- GAME: route rewards into your systems
	if r.kind == "cash" then
		P.add(player, "shillings", r.amount or 0)
	elseif r.kind == "egg" then
		local eggs = copy(P.get(player).eggs)
		eggs[r.egg] = (eggs[r.egg] or 0) + 1
		P.set(player, "eggs", eggs)
	end
end

A.ClaimDaily = function(player, p)
	local d = copy(P.get(player).daily)
	local day = tonumber(p.day)
	if not day or day > d.day or d.claimed[day] then
		return false, "Not ready yet"
	end
	d.claimed[day] = true
	P.set(player, "daily", d)
	giveReward(player, Content.Daily[day])
	return true
end
A.ClaimAllDaily = function(player)
	local d = P.get(player).daily
	local any = false
	for day = 1, d.day do
		if not d.claimed[day] then
			any = A.ClaimDaily(player, { day = day }) or any
		end
	end
	return any, any and nil or "Nothing to claim"
end
A.OpenAdvent = function(player, p)
	local a = copy(P.get(player).advent)
	local day = tonumber(p.day)
	if not day or day > a.today or a.claimed[day] then
		return false, "Not yet!"
	end
	a.claimed[day] = true
	P.set(player, "advent", a)
	giveReward(player, Content.Advent[day])
	return true, Content.Advent[day]
end
A.OpenAllAdvent = function(player)
	local a = P.get(player).advent
	local any = false
	for day = 1, a.today do
		if not a.claimed[day] then
			any = A.OpenAdvent(player, { day = day }) or any
		end
	end
	return any, any and nil or "Nothing to open"
end

-- ---------------------------------------------------------------- shops
A.BuyKeeperItem = function(player, p)
	local prof = P.get(player)
	local stock = copy(prof.keeperStock)
	for _, s in stock do
		if s.id == p.id then
			local item
			for _, it in Content.KeeperItems do
				if it.id == p.id then
					item = it
				end
			end
			if not item or s.left <= 0 then
				return false, "Sold out"
			end
			if prof.shillings < item.price then
				return false, "Not enough Shillings"
			end
			s.left -= 1
			P.add(player, "shillings", -item.price)
			P.set(player, "keeperStock", stock)
			local owned = copy(prof.keeperOwned)
			owned[item.id] = (owned[item.id] or 0) + 1
			P.set(player, "keeperOwned", owned)
			return true
		end
	end
	return false, "Not in stock"
end
local function buyLevel(player, list, id)
	local prof = P.get(player)
	for _, u in list do
		if u.id == id then
			local lv = prof.upgrades[u.id] or 0
			if lv >= u.max then
				return false, "Maxed"
			end
			if prof.shillings < u.price then
				return false, "Not enough Shillings"
			end
			P.add(player, "shillings", -u.price)
			local up = copy(prof.upgrades)
			up[u.id] = lv + 1
			P.set(player, "upgrades", up)
			-- GAME: apply the effect (tank cap, incubator slots, satchel size...)
			if u.id == "incubator" then
				local inc = copy(prof.incubators)
				table.insert(inc, { slot = #inc + 1 })
				P.set(player, "incubators", inc)
			elseif u.id == "tank" then
				P.add(player, "tankCap", 2)
			elseif u.id == "satchel" then
				P.add(player, "eggCap", 5)
			end
			return true
		end
	end
	return false, "Unknown upgrade"
end
A.BuyKeeperUpgrade = function(player, p)
	return buyLevel(player, Content.KeeperUpgrades, p.id)
end
A.BuyUpgrade = function(player, p)
	return buyLevel(player, Content.Upgrades, p.id)
end
A.StorePurchase = function(player, p)
	local id = Content.StoreProducts[p.product]
	if not id or id == 0 then
		return false, "This product is not set up yet"
	end
	-- GAME: grant in your MarketplaceService.ProcessReceipt callback, then P.set(...) to update the UI
	MarketplaceService:PromptProductPurchase(player, id)
	return true
end
A.GiftProduct = function(player, p)
	-- GAME: gifting needs a receipt flow (buy -> grant to p.userId). Not implemented in this template.
	return false, "Gifting is coming soon"
end

-- ---------------------------------------------------------------- eggs / hatching
A.StartIncubator = function(player, p)
	local prof = P.get(player)
	local egg = eggById(p.egg)
	if not egg or (prof.eggs[p.egg] or 0) <= 0 then
		return false, "You have no " .. (egg and egg.name or "egg")
	end
	local inc = copy(prof.incubators)
	local slot = inc[tonumber(p.slot) or 0]
	if not slot or slot.egg then
		return false, "That incubator is busy"
	end
	local eggs = copy(prof.eggs)
	eggs[p.egg] -= 1
	P.set(player, "eggs", eggs)
	slot.egg, slot.startedAt, slot.endsAt = p.egg, os.time(), os.time() + seconds(egg.time)
	P.set(player, "incubators", inc)
	return true
end
A.SkipIncubator = function(player, p)
	return A.StorePurchase(player, { product = "skip" })
end
A.CollectIncubator = function(player, p)
	local prof = P.get(player)
	local inc = copy(prof.incubators)
	local slot = inc[tonumber(p.slot) or 0]
	if not slot or not slot.egg or (slot.endsAt or 0) > os.time() then
		return false, "Not ready yet"
	end
	local egg = eggById(slot.egg)
	slot.egg, slot.startedAt, slot.endsAt = nil, nil, nil
	P.set(player, "incubators", inc)
	local sp = rollSpecies(egg)
	local first = not prof.discovered[sp.id]
	local disc = copy(prof.discovered)
	disc[sp.id] = true
	P.set(player, "discovered", disc)
	local uid = game:GetService("HttpService"):GenerateGUID(false)
	local key = #prof.creatures < prof.tankCap and "creatures" or "holding"
	local list = copy(prof[key])
	table.insert(list, { uid = uid, species = sp.id })
	P.set(player, key, list)
	R.Hatched:FireClient(player, { { species = sp.id, rarity = sp.rarity, first = first, egg = egg.id } })
	return true
end

-- ---------------------------------------------------------------- creatures
A.MoveCreature = function(player, p)
	local prof = P.get(player)
	local from, to = p.to == "tank" and "holding" or "creatures", p.to == "tank" and "creatures" or "holding"
	if to == "creatures" and #prof.creatures >= prof.tankCap then
		return false, "Your tank is full"
	end
	local a, b = copy(prof[from]), copy(prof[to])
	for i, c in a do
		if c.uid == p.uid then
			table.remove(a, i)
			table.insert(b, c)
			P.set(player, from, a)
			P.set(player, to, b)
			return true
		end
	end
	return false, "Not found"
end
A.ReleaseCreatures = function(player, p)
	local prof = P.get(player)
	local gain = 0
	for _, key in { "creatures", "holding" } do
		local list = copy(prof[key])
		for i = #list, 1, -1 do
			if table.find(p.uids or {}, list[i].uid) then
				table.remove(list, i)
				gain += 100 -- GAME: release value per species / rarity
			end
		end
		P.set(player, key, list)
	end
	P.add(player, "shillings", gain)
	return true, { shillings = gain }
end

-- ---------------------------------------------------------------- terrarium editing (GAME: drive your 3D tank)
A.PlaceDecor = function(player, p)
	return true
end
A.UpdateDecor = function(player, p)
	return true
end
A.RemoveDecor = function(player, p)
	return true
end
A.SetBackdrop = function(player, p)
	P.set(player, "backdrop", p.id)
	return true
end
A.SetLayer = function(player, p)
	local l = copy(P.get(player).tankLayers)
	if typeof(p.index) == "number" and typeof(p.item) == "string" then
		l[p.index] = p.item
		P.set(player, "tankLayers", l)
	end
	return true
end

-- ---------------------------------------------------------------- progression / player
A.Rebirth = function(player)
	local prof = P.get(player)
	for _, q in Content.Rebirth.requirements do
		local v = q.stat == "discovered" and (function()
			local n = 0
			for _ in prof.discovered do
				n += 1
			end
			return n
		end)() or (prof[q.stat] or 0)
		if v < q.goal then
			return false, "Requirements not met"
		end
	end
	P.add(player, "rebirths", 1)
	P.set(player, "shillings", 0)
	P.set(player, "upgrades", {})
	return true
end
A.RedeemCode = function(player, p)
	local c = CODES[string.upper(tostring(p.code or ""))]
	if not c then
		return false, "That code doesn't work"
	end
	if c.shillings then
		P.add(player, "shillings", c.shillings)
	end
	return true, c.message
end
A.SetSetting = function(player, p)
	local s = copy(P.get(player).settings)
	if typeof(p.key) == "string" and State.DEFAULTS.settings[p.key] ~= nil then
		s[p.key] = p.value
		P.get(player).settings = s -- no push: the client already shows it
	end
	return true
end
A.TutorialDone = function(player)
	P.set(player, "tutorialDone", true)
	return true
end
A.Teleport = function(player, p)
	-- GAME: move the character to the area and set the area
	P.set(player, "area", p.area)
	return true
end

-- ---------------------------------------------------------------- admin (every one checks the allowlist)
local function admin(fn)
	return function(player, p)
		if not isAdmin(player) then
			return false, "Not allowed"
		end
		return fn(player, p)
	end
end
A.AdminBroadcast = admin(function(player, p)
	-- GAME: "global" should go through MessagingService to every server
	R.Broadcast:FireAllClients({ text = tostring(p.text):sub(1, 120), from = player.DisplayName })
	return true, "Sent"
end)
local function targetOf(p)
	for _, pl in Players:GetPlayers() do
		if pl.UserId == p.userId then
			return pl
		end
	end
	return nil
end
A.AdminGive = admin(function(_, p)
	local t = targetOf(p)
	if not t then
		return false, "Player not found"
	end
	if p.kind == "shillings" then
		P.add(t, "shillings", tonumber(p.amount) or 0)
	elseif p.kind == "egg" then
		giveReward(t, { kind = "egg", egg = p.id })
	end
	return true, "Given"
end)
A.AdminEvent = admin(function(_, p)
	-- GAME: start the real event. Here: weather ids change the weather for everyone in this server
	if p.id == "snow" or p.id == "blossom" or p.id == "night" or p.id == "day" or p.id == "toxic" then
		for _, pl in Players:GetPlayers() do
			P.set(pl, "weather", p.id)
		end
	end
	return true, "Event started"
end)
A.AdminModerate = admin(function(_, p)
	local t = targetOf(p)
	if not t then
		return false, "Player not found"
	end
	if p.op == "kick" then
		t:Kick("Removed by an admin")
	end
	-- GAME: mute / ban (BanAsync) need your own systems
	return true, "Done"
end)
A.AdminTeleport = admin(function()
	return false, "GAME: teleport not wired"
end)
A.AdminSetXmas = admin(function(_, p)
	H.xmas = p.on == true
	for _, pl in Players:GetPlayers() do
		P.set(pl, "xmas", H.xmas)
	end
	return true, H.xmas and "Christmas on" or "Christmas off"
end)
A.AdminNextDay = admin(function(player)
	local prof = P.get(player)
	if prof.xmas then
		H.adventOffset = (H.adventOffset or 0) + 1
		local a = copy(prof.advent)
		a.today = adventToday()
		P.set(player, "advent", a)
		return true, "Advent day " .. a.today
	end
	local d = copy(prof.daily)
	d.day = math.min(7, d.day + 1)
	d.streak += 1
	P.set(player, "daily", d)
	return true, "Daily day " .. d.day
end)
-- the Keeper's Shop rotating stock: every player in the server sees the same 6 items, new stock every 5 minutes.
-- GAME: replace with your own stock rules.
local function restock()
	local pool = table.clone(Content.KeeperItems)
	currentStock = {}
	for _ = 1, math.min(6, #pool) do
		local it = table.remove(pool, math.random(1, #pool))
		table.insert(currentStock, { id = it.id, left = it.backdrop and 1 or math.random(1, 6) })
	end
	restockAt = os.time() + 300
	for _, pl in Players:GetPlayers() do
		if profiles[pl] then
			P.set(pl, "keeperStock", copy(currentStock))
			P.set(pl, "keeperRestockAt", restockAt)
		end
	end
end
H.restock = restock
task.spawn(function()
	while true do
		restock()
		task.wait(300)
	end
end)
A.AdminRestock = admin(function()
	restock()
	return true, "Restocked"
end)

return H
