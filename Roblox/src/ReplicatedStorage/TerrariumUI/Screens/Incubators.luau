-- ====================================================================================================
-- INCUBATORS pop-up (web: src/js/10_hatch.js "Incubators"). One landscape card per unlocked slot:
--   ready  -> green ring, "Ready to hatch!", Hatch! button       -> Net "CollectIncubator" { slot } (server fires UI_Hatched)
--   busy   -> ring fills as it warms up, time left, Skip (Robux) -> Net "SkipIncubator" { slot }
--   empty  -> dashed circle + "+", "Ready for an egg", Add Egg   -> opens the Egg Inventory
-- Slots: State.incubators = { { slot = 1, egg = "moss", startedAt = unix, endsAt = unix }, ... }
-- Opened by: the Hatchery ProximityPrompt (UI.showIncubators()), the Eggs window after Incubate.
-- The ring is 48 small ticks around a circle (robust radial progress without masks).
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Button = require(Root.Components.Button)
local Cards = require(Root.Components.Cards)
local Overlay = require(Root.Components.Overlay)

local Incubators = {}
local TICKS = 48

local function ring(parent: GuiObject, size: number): { Frame }
	local ticks = {}
	for i = 1, TICKS do
		local a = (i - 1) / TICKS * 2 * math.pi
		local t = Util.new("Frame", {
			Name = "Tick" .. i,
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, math.sin(a) * size / 2, 0.5, -math.cos(a) * size / 2),
			Size = UDim2.fromOffset(6, 12),
			Rotation = math.deg(a),
			BackgroundColor3 = Color3.fromHex("#e9e4d6"),
			BackgroundTransparency = 0.85,
			BorderSizePixel = 0,
			ZIndex = 6,
			Parent = parent,
		}, { Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }) })
		table.insert(ticks, t)
	end
	return ticks
end

local function eggOf(id: string?)
	for _, e in Content.Eggs do
		if e.id == id then
			return e
		end
	end
	return nil
end

function Incubators.init(UI)
	Incubators.UI = UI
end

function Incubators.show()
	local UI = Incubators.UI
	local root = Util.new("Frame", { Name = "Incubators", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.45), Size = UDim2.fromOffset(1200, 170), ZIndex = 5 }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 22), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	Overlay.show(root, { closable = true, dim = 0.75, name = "Incubators" })
	local live = {}
	local function build()
		Util.clear(root)
		table.clear(live)
		for i, inc in State.get("incubators") or {} do
			local card = Cards.box("Incubator_" .. inc.slot, UDim2.fromOffset(360, 140))
			card.LayoutOrder = i
			card.ZIndex = 5
			card.Parent = root
			local circle = Util.new("Frame", { Name = "Circle", BackgroundColor3 = Color3.fromHex("#0d1712"), BackgroundTransparency = 0.3, Position = UDim2.fromOffset(14, 10), Size = UDim2.fromOffset(120, 120), ZIndex = 5, Parent = card }, {
				Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
			})
			local e = eggOf(inc.egg)
			local nameT = Text.new({ text = e and e.name or "Empty Incubator", size = 24, name = "Name", zindex = 6 })
			nameT.Position = UDim2.fromOffset(150, 14)
			nameT.Parent = card
			local status = Text.new({ text = "", size = 19, fill = "cream", name = "Status", zindex = 6 })
			status.Position = UDim2.fromOffset(150, 48)
			status.Parent = card
			local btnPos = UDim2.fromOffset(148, 76)
			if not e then
				local plus = Text.new({ text = "+", size = 44, name = "Plus", zindex = 6 })
				plus.AnchorPoint = Vector2.new(0.5, 0.5)
				plus.Position = UDim2.fromScale(0.5, 0.5)
				plus.Parent = circle
				Util.new("UIStroke", { Color = Color3.fromHex("#e9e4d6"), Transparency = 0.5, Thickness = 3, Parent = circle })
				Text.set(status, "Ready for an egg")
				Button.new({ name = "AddEgg", skin = "blue", size = UDim2.fromOffset(196, 50), position = btnPos, text = "Add Egg", textSize = 28, zindex = 6, onClick = function()
					Overlay.hide()
					Window.open("eggs")
				end }).Parent = card
			else
				Assets.image(e.icon, { Name = "Egg", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(84, 84), ZIndex = 7, Parent = circle })
				local ticks = ring(circle, 104)
				local readyBtn = Button.new({ name = "Hatch", skin = "green", size = UDim2.fromOffset(196, 50), position = btnPos, text = "Hatch!", textSize = 30, zindex = 6, onClick = function()
					local ok, res = Net.action("CollectIncubator", { slot = inc.slot })
					if ok then
						Overlay.hide()
					elseif res then
						UI.notify({ kind = "info", title = res, key = "hatchfail" })
					end
				end })
				readyBtn.Parent = card
				local skipBtn = Button.new({ name = "Skip", skin = "gold", size = UDim2.fromOffset(196, 50), position = btnPos, icon = "robux_flat", iconSize = 28, text = "Skip 49", textSize = 28, zindex = 6, onClick = function()
					Net.action("SkipIncubator", { slot = inc.slot })
				end })
				skipBtn.Parent = card
				table.insert(live, { inc = inc, ticks = ticks, status = status, ready = readyBtn, skip = skipBtn, card = card })
			end
		end
	end
	local function tick()
		for _, l in live do
			local now = os.time()
			local total = math.max(1, (l.inc.endsAt or now) - (l.inc.startedAt or now))
			local left = math.max(0, (l.inc.endsAt or now) - now)
			local p = 1 - left / total
			local done = left <= 0
			local lit = math.floor(p * TICKS + 0.5)
			for i, t in l.ticks do
				t.BackgroundTransparency = (done or i <= lit) and 0 or 0.85
				t.BackgroundColor3 = done and Color3.fromHex("#8ae712") or Color3.fromHex("#e9e4d6")
			end
			Text.set(l.status, done and "Ready to hatch!" or Util.time(left))
			Text.fill(l.status, done and "green" or "cream")
			l.ready.Visible = done
			l.skip.Visible = not done
		end
	end
	build()
	tick()
	local conn = State.changed("incubators"):Connect(function()
		build()
		tick()
	end)
	task.spawn(function()
		while root.Parent do
			tick()
			task.wait(1)
		end
		conn:Disconnect()
	end)
	Anim.popIn(root, 0, 0.8)
end

return Incubators
