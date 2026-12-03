-- ====================================================================================================
-- TERRARIUM UI SERVER: creates the remotes the UI uses and routes every UI action to a handler.
--   Remotes (ReplicatedStorage/TerrariumRemotes): UI_GetState, UI_State, UI_Action, UI_Notify, UI_Hatched, UI_Broadcast
--   Handlers: ServerScriptService/TerrariumUI_ServerHandlers (one function per action; WIRE YOUR GAME IN THERE)
--
-- Player data: the handlers keep a profile table per player that starts as a FRESH player (State.DEFAULTS).
-- Replace Profiles.load / Profiles.save with your DataStore / ProfileService code; everything else keeps working
-- because the UI only ever sees what Profiles.set pushes.
-- ====================================================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")

local Handlers = require(ServerScriptService:WaitForChild("TerrariumUI_ServerHandlers"))

local folder = Instance.new("Folder")
folder.Name = "TerrariumRemotes"
local function remote(class: string, name: string)
	local r = Instance.new(class)
	r.Name = name
	r.Parent = folder
	return r
end
local GetState = remote("RemoteFunction", "UI_GetState") :: RemoteFunction
local StateEvent = remote("RemoteEvent", "UI_State") :: RemoteEvent
local Action = remote("RemoteFunction", "UI_Action") :: RemoteFunction
local NotifyEvent = remote("RemoteEvent", "UI_Notify") :: RemoteEvent
local HatchedEvent = remote("RemoteEvent", "UI_Hatched") :: RemoteEvent
local BroadcastEvent = remote("RemoteEvent", "UI_Broadcast") :: RemoteEvent
folder.Parent = ReplicatedStorage

Handlers.setup({ State = StateEvent, Notify = NotifyEvent, Hatched = HatchedEvent, Broadcast = BroadcastEvent })

GetState.OnServerInvoke = function(player)
	return Handlers.snapshot(player)
end

-- simple per-player rate limit: 20 actions per second
local budget: { [Player]: { t: number, n: number } } = {}
Action.OnServerInvoke = function(player, name, payload)
	if typeof(name) ~= "string" or (payload ~= nil and typeof(payload) ~= "table") then
		return false, "Bad request"
	end
	local b = budget[player] or { t = os.clock(), n = 0 }
	if os.clock() - b.t > 1 then
		b.t, b.n = os.clock(), 0
	end
	b.n += 1
	budget[player] = b
	if b.n > 20 then
		return false, "Slow down"
	end
	local fn = Handlers.actions[name]
	if not fn then
		return false, "Unknown action"
	end
	local ok, a, r = pcall(fn, player, payload or {})
	if not ok then
		warn("[TerrariumUI] action " .. name .. " failed: " .. tostring(a))
		return false, "Server error"
	end
	return a, r
end

Players.PlayerAdded:Connect(function(p)
	Handlers.playerAdded(p)
end)
Players.PlayerRemoving:Connect(function(p)
	Handlers.playerRemoving(p)
	budget[p] = nil
end)
for _, p in Players:GetPlayers() do
	task.spawn(Handlers.playerAdded, p)
end
