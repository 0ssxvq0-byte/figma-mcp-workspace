-- ====================================================================================================
-- NET: the ONLY place the UI talks to the server. This file is the full contract between the UI and the game.
--
-- Remotes (created by ServerScriptService/TerrariumUI_Server in ReplicatedStorage/TerrariumRemotes):
--   UI_GetState   RemoteFunction  client -> server   returns the full State snapshot (see State.DEFAULTS for keys)
--   UI_State      RemoteEvent     server -> client   (key, value)   push one changed State key
--   UI_Action     RemoteFunction  client -> server   (actionName, payload) -> (ok: boolean, result: any | errorText)
--   UI_Notify     RemoteEvent     server -> client   ({ kind, title, sub, icon })   show a toast
--   UI_Hatched    RemoteEvent     server -> client   ({ { species = id, rarity = "epic", first = true }, ... })   play the hatch reveal
--   UI_Broadcast  RemoteEvent     server -> client   ({ text, from, scope })   admin banner
--
-- Every action the UI can send is listed in Net.ACTIONS with its payload. The server MUST validate every one
-- (never trust the client): prices, ownership, cooldowns, admin rights.
-- ====================================================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local State = require(script.Parent.State)
local Signal = require(script.Parent.Signal)

local Net = {}

Net.ACTIONS = {
	-- daily rewards / advent
	ClaimDaily = "{ day: number }",
	ClaimAllDaily = "{}",
	OpenAdvent = "{ day: number }   -> result = { kind, id?, amount? } (the reward behind the door)",
	OpenAllAdvent = "{}",
	-- shops
	BuyKeeperItem = "{ id: string }   rotating Keeper's Shop stock",
	BuyKeeperUpgrade = "{ id: string }   permanent Keeper upgrades",
	BuyUpgrade = "{ id: string }   Upgrades window",
	StorePurchase = "{ product: string }   Robux. Server calls MarketplaceService:PromptProductPurchase / PromptGamePassPurchase",
	GiftProduct = "{ product: string, userId: number }",
	-- eggs / hatching
	StartIncubator = "{ slot: number, egg: string }",
	CollectIncubator = "{ slot: number }   server rolls the creature(s) then fires UI_Hatched",
	SkipIncubator = "{ slot: number }   Robux skip",
	-- creatures
	ReleaseCreatures = "{ uids: { string } }   -> result = { shillings: number }",
	MoveCreature = "{ uid: string, to: 'tank' | 'holding' }",
	-- terrarium editing
	PlaceDecor = "{ item: string, x: number, y: number, scale: number, rotation: number, flip: boolean }",
	UpdateDecor = "{ uid: string, x, y, scale, rotation, flip }",
	RemoveDecor = "{ uid: string }",
	SetBackdrop = "{ id: string }",
	SetLayer = "{ index: number, item: string }   substrate layers",
	-- progression
	Rebirth = "{}",
	RedeemCode = "{ code: string }",
	-- player
	SetSetting = "{ key: string, value: any }",
	TutorialDone = "{}",
	Teleport = "{ area: string }",
	-- admin (server checks the allowlist!)
	AdminBroadcast = "{ text: string, scope: 'server' | 'global' }",
	AdminGive = "{ userId: number, kind: 'shillings' | 'egg' | 'luck', id: string?, amount: number }",
	AdminEvent = "{ id: string, on: boolean, scope: 'server' | 'global' }",
	AdminModerate = "{ userId: number, op: 'mute' | 'kick' | 'ban', minutes: number? }",
	AdminTeleport = "{ userId: number, area: string }",
	AdminSetXmas = "{ on: boolean }",
	AdminNextDay = "{}",
	AdminRestock = "{}",
}

Net.notified = Signal.new() -- (payload)
Net.hatched = Signal.new() -- (results)
Net.broadcast = Signal.new() -- (payload)
Net.online = false

local remotes: Folder? = nil

function Net.init()
	remotes = ReplicatedStorage:WaitForChild("TerrariumRemotes", 10) :: Folder?
	if not remotes then
		warn("[TerrariumUI] ReplicatedStorage.TerrariumRemotes not found. Is ServerScriptService.TerrariumUI_Server enabled? UI runs with fresh-player defaults.")
		return
	end
	Net.online = true
	local r = remotes :: Folder
	;(r:WaitForChild("UI_State") :: RemoteEvent).OnClientEvent:Connect(function(key, value)
		State.set(key, value)
	end)
	;(r:WaitForChild("UI_Notify") :: RemoteEvent).OnClientEvent:Connect(function(p)
		Net.notified:Fire(p)
	end)
	;(r:WaitForChild("UI_Hatched") :: RemoteEvent).OnClientEvent:Connect(function(results)
		Net.hatched:Fire(results)
	end)
	;(r:WaitForChild("UI_Broadcast") :: RemoteEvent).OnClientEvent:Connect(function(p)
		Net.broadcast:Fire(p)
	end)
	local ok, snap = pcall(function()
		return (r:WaitForChild("UI_GetState") :: RemoteFunction):InvokeServer()
	end)
	if ok and typeof(snap) == "table" then
		State.load(snap)
	end
end

-- Call an action. Yields. Returns ok, result. Never errors (failures come back as ok = false, "reason").
function Net.action(name: string, payload: { [string]: any }?): (boolean, any)
	if not Net.ACTIONS[name] then
		warn("[TerrariumUI] unknown action " .. name)
		return false, "Unknown action"
	end
	if not remotes then
		return false, "Server not connected"
	end
	local fn = (remotes :: Folder):FindFirstChild("UI_Action") :: RemoteFunction?
	if not fn then
		return false, "Server not connected"
	end
	local ok, a, b = pcall(function()
		return fn:InvokeServer(name, payload or {})
	end)
	if not ok then
		return false, "Network error"
	end
	return a == true, b
end

return Net
