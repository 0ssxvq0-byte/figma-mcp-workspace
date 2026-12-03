-- ====================================================================================================
-- ADMIN PANEL (web: src/js/19_admin.js). Only visible when State.isAdmin (the SERVER decides from its allowlist
-- and must re-check every Admin* action).
-- Left: Broadcast (Global / This Server switch, message, Send) and collapsible sections:
--   Events (start Server Luck / weather, follows the switch), Give (Shillings amounts / eggs to the target),
--   Moderation (mute / kick / ban the target), Teleport (go to / bring / send to an area), Other (restock, next
--   daily day), Seasonal (Christmas theme on/off).
-- Right: the players in THIS server (State.playersInServer, live from the server), search, click to target.
-- No fake players: an empty server shows "Players in this server appear here".
-- ====================================================================================================
local Players = game:GetService("Players")
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)

local Admin = {}

local EVENTS = {
	{ id = "luck2", icon = "Clover_Tier1", name = "Server Luck x2" },
	{ id = "luck3", icon = "Clover_Tier2", name = "Server Luck x3" },
	{ id = "snow", icon = "Event_Snowfall", name = "Snowfall" },
	{ id = "blossom", icon = "Event_Blossom", name = "Blossom Bloom" },
	{ id = "night", icon = "Event_NightTime", name = "Night Time" },
	{ id = "day", icon = "Event_ClearDay", name = "Clear Day" },
}
local AMOUNTS = { 1e3, 1e4, 1e5, 1e6 }

function Admin.init(UI)
	local L = Layout.Windows.admin
	local scope = "global"
	local target: number? = nil
	local amount = 1e4
	local egg = Content.Eggs[1].id
	local playerList: ScrollingFrame
	local search: TextBox
	local countLabel
	local targetLabels = {}

	local function run(action: string, payload)
		local ok, res = Net.action(action, payload)
		UI.notify({ kind = ok and "ok" or "info", title = ok and (res and tostring(res) or "Done") or (res or "Failed"), key = "admin" .. action })
		return ok
	end
	local function needTarget(): boolean
		if not target then
			UI.notify({ kind = "info", title = "Pick a player on the right first", key = "admintarget" })
			return false
		end
		return true
	end
	local function targetName(): string
		for _, p in State.get("playersInServer") or {} do
			if p.userId == target then
				return p.displayName or p.name
			end
		end
		return "No player selected"
	end
	local function refreshTargets()
		for _, t in targetLabels do
			Text.set(t, "Target: " .. targetName())
		end
	end

	local function renderPlayers()
		for _, c in playerList:GetChildren() do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local q = string.lower(search.Text or "")
		local list = State.get("playersInServer") or {}
		Text.set(countLabel, #list .. " / " .. Players.MaxPlayers)
		local shown = 0
		for i, p in list do
			if q == "" or string.find(string.lower(p.name), q, 1, true) or string.find(string.lower(p.displayName or ""), q, 1, true) then
				shown += 1
				local sel = p.userId == target
				local row = Skin.new({ skin = sel and "green" or "dark", name = "Player_" .. p.name, size = UDim2.new(1, -10, 0, 62), corner = 10 })
				row.LayoutOrder = i
				row.Parent = playerList
				local c = Skin.content(row)
				Util.new("ImageLabel", { Name = "Avatar", BackgroundColor3 = Color3.fromHex("#2a3a50"), Size = UDim2.fromOffset(44, 44), Position = UDim2.fromOffset(8, 9), Image = "rbxthumb://type=AvatarHeadShot&id=" .. p.userId .. "&w=48&h=48", ZIndex = 9, Parent = c }, {
					Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
					Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5 }),
				})
				local n = Text.new({ text = (p.displayName or p.name) .. (p.userId == Players.LocalPlayer.UserId and " (you)" or ""), size = 22, name = "Name", zindex = 9 })
				n.Position = UDim2.fromOffset(62, 16)
				n.Parent = c
				Button.hit(row, function()
					target = p.userId
					renderPlayers()
					refreshTargets()
				end, 20)
			end
		end
		local empty = playerList.Parent:FindFirstChild("Empty")
		if empty then
			empty.Visible = shown == 0
			Text.set(empty, #list == 0 and "Players in this server appear here" or "No players found")
		end
	end

	-- a collapsible section: header row + body that opens below it
	local function section(parent: Instance, order: number, id: string, icon: string, title: string, sub: string, height: number, fill: (Frame) -> ())
		local sec = Util.new("Frame", { Name = "Section_" .. id, BackgroundTransparency = 1, Size = UDim2.new(1, -10, 0, 58), ClipsDescendants = true, LayoutOrder = order, Parent = parent })
		local head = Widgets.panel({ name = "Header", size = UDim2.new(1, 0, 0, 56), transparency = 0.55 })
		head.Parent = sec
		Assets.image(icon, { Name = "Icon", Position = UDim2.fromOffset(12, 8), Size = UDim2.fromOffset(40, 40), Parent = head })
		local t = Text.new({ text = title, size = 28, name = "Title" })
		t.Position = UDim2.fromOffset(64, 10)
		t.Parent = head
		local s = Text.new({ text = sub, size = 17, fill = "muted", name = "Sub" })
		s.AnchorPoint = Vector2.new(1, 0.5)
		s.Position = UDim2.new(1, -54, 0.5, 0)
		s.Parent = head
		local chev = Text.new({ text = "v", size = 24, name = "Chevron" })
		chev.AnchorPoint = Vector2.new(1, 0.5)
		chev.Position = UDim2.new(1, -18, 0.5, 0)
		chev.Parent = head
		local body = Util.new("Frame", { Name = "Body", BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 64), Size = UDim2.new(1, 0, 0, height), Parent = sec })
		fill(body)
		local open = false
		Button.hit(head, function()
			open = not open
			Anim.to(sec, 0.25, { Size = UDim2.new(1, -10, 0, open and (64 + height + 8) or 58) }, "out")
			Anim.to(chev, 0.2, { Rotation = open and 180 or 0 }, "out")
		end, 10)
	end
	local function hrow(parent: Instance, y: number, h: number?): Frame
		return Util.new("Frame", { Name = "Row", BackgroundTransparency = 1, Position = UDim2.fromOffset(6, y), Size = UDim2.new(1, -12, 0, h or 50), Parent = parent }, {
			Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
	end
	local function btn(parent: Instance, order: number, skin: string, label: string, w: number, onClick: () -> ())
		local b = Button.new({ name = label:gsub("%s", ""), skin = skin, size = UDim2.fromOffset(w, 46), text = label, textSize = 22, onClick = onClick })
		b.LayoutOrder = order
		b.Parent = parent
		return b
	end
	local function targetLine(parent: Instance)
		local t = Text.new({ text = "Target: No player selected", size = 20, fill = "purple", name = "Target" })
		t.Position = UDim2.fromOffset(8, 0)
		t.Parent = parent
		table.insert(targetLabels, t)
	end

	local function build(w)
		local left = Util.new("Frame", { Name = "Left", BackgroundTransparency = 1, Position = UDim2.fromOffset(18, 14), Size = UDim2.fromOffset(740, 600), ZIndex = 20, Parent = w.Body })
		-- broadcast
		local bc = Widgets.panel({ name = "Broadcast", size = UDim2.new(1, 0, 0, 130), color = "#2a1844", transparency = 0.2 })
		bc.Parent = left
		Assets.image("megaphone", { Name = "Icon", Position = UDim2.fromOffset(12, 10), Size = UDim2.fromOffset(42, 42), Parent = bc })
		local bt = Text.new({ text = "Broadcast", size = 28, name = "Title" })
		bt.Position = UDim2.fromOffset(64, 14)
		bt.Parent = bc
		local scopeBtns = {}
		local function setScope(s: string)
			scope = s
			Button.setSkin(scopeBtns.global, s == "global" and "purple" or "dark")
			Button.setSkin(scopeBtns.server, s == "server" and "purple" or "dark")
		end
		scopeBtns.global = Button.new({ name = "ScopeGlobal", skin = "purple", size = UDim2.fromOffset(140, 42), position = UDim2.new(1, -300, 0, 10), icon = "globe", iconSize = 24, text = "Global", textSize = 20, onClick = function()
			setScope("global")
		end })
		scopeBtns.global.Parent = bc
		scopeBtns.server = Button.new({ name = "ScopeServer", skin = "dark", size = UDim2.fromOffset(150, 42), position = UDim2.new(1, -156, 0, 10), icon = "home", iconSize = 24, text = "This Server", textSize = 20, onClick = function()
			setScope("server")
		end })
		scopeBtns.server.Parent = bc
		local msg = Widgets.input({ placeholder = "Message to every server...", width = 560, height = 48 })
		msg.Position = UDim2.fromOffset(12, 68)
		msg.Parent = bc
		Button.new({ name = "Send", skin = "green", size = UDim2.fromOffset(140, 48), position = UDim2.new(1, -152, 0, 68), icon = "send", iconSize = 28, text = "Send", textSize = 24, onClick = function()
			if msg.Text ~= "" and run("AdminBroadcast", { text = msg.Text, scope = scope == "global" and "global" or "server" }) then
				msg.Text = ""
			end
		end }).Parent = bc
		-- sections
		local secs = Util.new("ScrollingFrame", { Name = "Sections", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(0, 142), Size = UDim2.new(1, 0, 1, -142), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 6, Parent = left }, {
			Util.new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		section(secs, 1, "events", "lightning", "Events", "Follows the switch above", 190, function(b)
			local g = Util.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Parent = b }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(354, 56), CellPadding = UDim2.fromOffset(10, 8) }),
			})
			for _, e in EVENTS do
				local chip = Widgets.panel({ name = "Event_" .. e.id, size = UDim2.fromOffset(354, 56), transparency = 0.6 })
				chip.Parent = g
				Assets.image(e.icon, { Position = UDim2.fromOffset(6, 4), Size = UDim2.fromOffset(48, 48), Parent = chip })
				local t = Text.new({ text = e.name, size = 21, name = "Name" })
				t.Position = UDim2.fromOffset(62, 14)
				t.Parent = chip
				Button.new({ name = "Start", skin = "green", size = UDim2.fromOffset(96, 40), position = UDim2.new(1, -104, 0, 8), text = "Start", textSize = 21, onClick = function()
					run("AdminEvent", { id = e.id, on = true, scope = scope })
				end }).Parent = chip
			end
		end)
		section(secs, 2, "give", "gift", "Give", "Shillings, eggs", 200, function(b)
			targetLine(b)
			local r1 = hrow(b, 30)
			Assets.image("Shilling", { Size = UDim2.fromOffset(40, 40), LayoutOrder = 0, Parent = r1 })
			local amtBtns = {}
			for i, a in AMOUNTS do
				amtBtns[i] = btn(r1, i, a == amount and "gold" or "dark", Util.fmt(a), 96, function()
					amount = a
					for k, x in amtBtns do
						Button.setSkin(x, AMOUNTS[k] == amount and "gold" or "dark")
					end
				end)
			end
			btn(r1, 10, "green", "Give", 110, function()
				if needTarget() then
					run("AdminGive", { userId = target, kind = "shillings", amount = amount })
				end
			end)
			local r2 = hrow(b, 92, 56)
			Assets.image("Egg_Moss", { Size = UDim2.fromOffset(40, 40), LayoutOrder = 0, Parent = r2 })
			local eggBtns = {}
			for i, e in Content.Eggs do
				local eb = Button.new({ name = "Egg_" .. e.id, skin = e.id == egg and "gold" or "dark", size = UDim2.fromOffset(52, 52), icon = e.icon, iconSize = 38, onClick = function()
					egg = e.id
					for id, x in eggBtns do
						Button.setSkin(x, id == egg and "gold" or "dark")
					end
				end })
				eb.LayoutOrder = i
				eb.Parent = r2
				eggBtns[e.id] = eb
			end
			btn(r2, 20, "green", "Give", 110, function()
				if needTarget() then
					run("AdminGive", { userId = target, kind = "egg", id = egg, amount = 1 })
				end
			end)
		end)
		section(secs, 3, "mod", "shield", "Moderation", "Mute, kick, ban", 100, function(b)
			targetLine(b)
			local r = hrow(b, 32)
			btn(r, 1, "gold", "Mute 5m", 200, function()
				if needTarget() then
					run("AdminModerate", { userId = target, op = "mute", minutes = 5 })
				end
			end)
			btn(r, 2, "orange", "Kick", 200, function()
				if needTarget() then
					run("AdminModerate", { userId = target, op = "kick" })
				end
			end)
			btn(r, 3, "red", "Ban", 200, function()
				if needTarget() then
					run("AdminModerate", { userId = target, op = "ban" })
				end
			end)
		end)
		section(secs, 4, "tp", "pin", "Teleport", "Players, areas", 150, function(b)
			targetLine(b)
			local r = hrow(b, 32)
			btn(r, 1, "blue", "Go to player", 250, function()
				if needTarget() then
					run("AdminTeleport", { userId = target, area = "player" })
				end
			end)
			local r2 = hrow(b, 92)
			local i = 0
			for id, a in Content.Areas do
				i += 1
				btn(r2, i, "dark", a.name:gsub("The Keeper's Shop", "Keeper"):gsub("My Terrarium Plot", "My Plot"), 132, function()
					run("AdminTeleport", { userId = target or Players.LocalPlayer.UserId, area = id })
				end)
			end
		end)
		section(secs, 5, "other", "settings", "Other", "Shop, daily, debug", 60, function(b)
			local r = hrow(b, 0)
			btn(r, 1, "gold", "Restock Keeper", 240, function()
				run("AdminRestock", {})
			end)
			btn(r, 2, "green", "Next Daily Day", 240, function()
				run("AdminNextDay", {})
			end)
		end)
		section(secs, 6, "season", "star", "Seasonal", "Christmas theme", 60, function(b)
			local r = hrow(b, 0)
			Assets.image("calendar_31", { Size = UDim2.fromOffset(44, 44), LayoutOrder = 0, Parent = r })
			local t = Text.new({ text = "Christmas theme", size = 24, name = "Label" })
			t.LayoutOrder = 1
			t.Parent = r
			local xb = btn(r, 2, "green", "Turn on", 160, function()
				run("AdminSetXmas", { on = not State.get("xmas") })
			end)
			State.watch("xmas", function(on)
				Button.setText(xb, on and "Turn off" or "Turn on")
			end)
		end)
		-- players
		local right = Widgets.panel({ name = "Players", size = UDim2.fromOffset(340, 590), position = UDim2.new(1, -358, 0, 14), transparency = 0.6 })
		right.ZIndex = 20
		right.Parent = w.Body
		Assets.image("person", { Name = "Icon", Position = UDim2.fromOffset(12, 10), Size = UDim2.fromOffset(36, 36), Parent = right })
		local pt = Text.new({ text = "Players", size = 28, name = "Title" })
		pt.Position = UDim2.fromOffset(56, 10)
		pt.Parent = right
		countLabel = Text.new({ text = "0 / 0", size = 18, fill = "cream", name = "Count" })
		countLabel.AnchorPoint = Vector2.new(1, 0)
		countLabel.Position = UDim2.new(1, -14, 0, 18)
		countLabel.Parent = right
		search = Widgets.input({ placeholder = "Search players", width = 316, height = 42, textSize = 20 })
		search.Position = UDim2.fromOffset(12, 56)
		search.Parent = right
		search:GetPropertyChangedSignal("Text"):Connect(renderPlayers)
		playerList = Util.new("ScrollingFrame", { Name = "List", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(12, 108), Size = UDim2.new(1, -20, 1, -118), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 6, Parent = right }, {
			Util.new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		local empty = Text.new({ text = "Players in this server appear here", size = 20, fill = "muted", name = "Empty" })
		empty.AnchorPoint = Vector2.new(0.5, 0.5)
		empty.Position = UDim2.fromScale(0.5, 0.5)
		empty.Parent = right
		State.changed("playersInServer"):Connect(function()
			if Window.current == "admin" then
				renderPlayers()
				refreshTargets()
			end
		end)
	end

	Window.define({
		id = "admin",
		title = L.title,
		color = L.color,
		icon = "admin",
		rect = L,
		vines = "admin",
		hudButton = "Btn_Admin",
		build = build,
		onOpen = function()
			renderPlayers()
			refreshTargets()
		end,
	})
end

return Admin
