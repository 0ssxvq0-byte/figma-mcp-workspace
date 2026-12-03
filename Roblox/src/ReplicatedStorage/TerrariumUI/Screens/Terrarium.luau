-- ====================================================================================================
-- MY TERRARIUM (hub) + EDIT TANK (web: src/js/14_terrarium.js). Both are side windows (slide in from the right,
-- no dim) so the player still sees their tank in the world.
--
-- HUB tabs: Creatures (State.creatures, capacity State.tankCap) / Holding (State.holding) / Decor (owned items) /
--   Stats. Each creature row: icon, name, rarity, Move (tank <-> holding: Net "MoveCreature"), Release (hold dialog).
--   Footer: Upgrade Tank (opens Upgrades), Release Commons (bulk release dialog).
-- EDIT TANK tabs: Layers (substrate order, State.tankLayers, up/down buttons -> Net "SetLayer"),
--   Plants / Decor (owned items; Place -> Net "PlaceDecor"), Backdrops (Net "SetBackdrop"),
--   Fine-Tune (height / scale / rotation sliders + Flip / Reset for the selected decor -> Net "UpdateDecor").
--   The 3D placement itself is YOUR game code: call UI.selectDecor(uid, { y, scale, rotation, flip }) when the player
--   clicks a decor piece in the world, and listen to Terrarium.onPick (fired with an item id) to start placing.
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Signal = require(Root.Core.Signal)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)
local Cards = require(Root.Components.Cards)

local Terrarium = {}
Terrarium.onPick = Signal.new() -- (itemId)  the player picked an item to place in the tank
Terrarium.selected = nil :: { uid: string, y: number, scale: number, rotation: number, flip: boolean }?

local function kindOf(item): string
	if string.find(item.icon or "", "^Layer_") then
		return "layers"
	elseif item.backdrop then
		return "backdrops"
	elseif item.id == "fern" or item.id == "toadstool" then
		return "plants"
	elseif string.find(item.icon or "", "^Egg_") then
		return "eggs"
	end
	return "decor"
end

function Terrarium.init(UI)
	-- ======================================================== HUB
	local H = Layout.Windows.hub
	local hubTab = "creatures"
	local hubList: ScrollingFrame
	local capBar

	local function creatureRow(c, inTank: boolean, order: number)
		local sp = Content.Species[c.species]
		if not sp then
			return
		end
		local row = Widgets.panel({ name = "Creature_" .. c.uid, size = UDim2.new(1, -10, 0, 74), transparency = 0.6 })
		row.LayoutOrder = order
		row.Parent = hubList
		Assets.image(sp.icon, { Name = "Icon", Position = UDim2.fromOffset(8, 5), Size = UDim2.fromOffset(64, 64), Parent = row })
		local n = Text.new({ text = sp.name, size = 24, name = "Name" })
		n.Position = UDim2.fromOffset(82, 8)
		n.Parent = row
		local p = Widgets.pill({ text = string.upper(Theme.Rarity[sp.rarity].name), rarity = sp.rarity, name = "Rarity", textSize = 15 })
		p.Position = UDim2.fromOffset(82, 40)
		p.Parent = row
		Button.new({ name = "Move", skin = "blue", size = UDim2.fromOffset(130, 44), position = UDim2.new(1, -262, 0, 15), text = inTank and "To Holding" or "To Tank", textSize = 19, onClick = function()
			local ok, res = Net.action("MoveCreature", { uid = c.uid, to = inTank and "holding" or "tank" })
			if not ok and res then
				UI.notify({ kind = "tank", title = res, key = "move" })
			end
		end }).Parent = row
		Button.new({ name = "Release", skin = "red", size = UDim2.fromOffset(116, 44), position = UDim2.new(1, -126, 0, 15), text = "Release", textSize = 19, onClick = function()
			UI.release({ c })
		end }).Parent = row
	end

	local function renderHub()
		for _, c in hubList:GetChildren() do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local tank, hold = State.get("creatures") or {}, State.get("holding") or {}
		Widgets.setBar(capBar, #tank / math.max(1, State.get("tankCap") or 8), #tank .. " / " .. (State.get("tankCap") or 8))
		if hubTab == "creatures" then
			for i, c in tank do
				creatureRow(c, true, i)
			end
		elseif hubTab == "holding" then
			for i, c in hold do
				creatureRow(c, false, i)
			end
		elseif hubTab == "decor" then
			local owned = State.get("keeperOwned") or {}
			local i = 0
			for _, it in Content.KeeperItems do
				if (owned[it.id] or 0) > 0 then
					i += 1
					local chip = Widgets.chip({ icon = it.icon, iconSize = 44, text = it.name .. "  x" .. owned[it.id], textSize = 22, name = "Owned_" .. it.id })
					chip.LayoutOrder = i
					chip.Parent = hubList
				end
			end
		else
			local stats = {
				{ "Creatures in tank", #tank .. " / " .. (State.get("tankCap") or 8) },
				{ "In Holding", tostring(#hold) },
				{ "Species discovered", State.discoveredCount() .. " / " .. #Content.Species },
				{ "Bioactivity", Util.fmt(State.get("bio") or 0) .. " / " .. Util.fmt(State.get("bioMax") or 100) },
				{ "Income", string.format("%.2fx", State.get("income") or 1) },
				{ "Rebirths", tostring(State.get("rebirths") or 0) },
			}
			for i, s in stats do
				local r = Widgets.panel({ name = "Stat" .. i, size = UDim2.new(1, -10, 0, 52), transparency = 0.6 })
				r.LayoutOrder = i
				r.Parent = hubList
				local a = Text.new({ text = s[1], size = 22, name = "Label" })
				a.AnchorPoint = Vector2.new(0, 0.5)
				a.Position = UDim2.new(0, 14, 0.5, 0)
				a.Parent = r
				local b = Text.new({ text = s[2], size = 24, fill = "gold", name = "Value" })
				b.AnchorPoint = Vector2.new(1, 0.5)
				b.Position = UDim2.new(1, -14, 0.5, 0)
				b.Parent = r
			end
		end
		local empty = hubList.Parent:FindFirstChild("Empty")
		if empty then
			local n = 0
			for _, c in hubList:GetChildren() do
				if c:IsA("GuiObject") then
					n += 1
				end
			end
			empty.Visible = n == 0
		end
	end

	Window.define({
		id = "hub",
		title = H.title,
		color = H.color,
		icon = "Terrarium",
		rect = H,
		titleSize = H.titleSize,
		vines = "hub",
		dim = false,
		dock = "side",
		hudButton = "Tab_MyTerrarium",
		build = function(w)
			local tabs = Cards.tabs({ { id = "creatures", label = "Creatures", width = 150 }, { id = "holding", label = "Holding", width = 150 }, { id = "decor", label = "Decor", width = 150 }, { id = "stats", label = "Stats", width = 150 } }, function(id)
				hubTab = id
				renderHub()
			end)
			tabs.Position = UDim2.fromOffset(18, 14)
			tabs.ZIndex = 20
			tabs.Parent = w.Body
			capBar = Widgets.bar({ name = "Capacity", size = UDim2.fromOffset(216, 30), height = 30, value = 0, right = "0 / 8", textSize = 18 })
			capBar.Position = UDim2.new(1, -234, 0, 70)
			capBar.ZIndex = 20
			capBar.Parent = w.Body
			local lt = Text.new({ text = "Creatures", size = 26, fill = "cream", name = "ListTitle", zindex = 20 })
			lt.Position = UDim2.fromOffset(18, 68)
			lt.Parent = w.Body
			hubList = Util.new("ScrollingFrame", { Name = "List", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(18, 110), Size = UDim2.new(1, -30, 1, -200), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 6, ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local empty = Text.new({ text = "Nothing here yet", size = 22, fill = "muted", name = "Empty", zindex = 20 })
			empty.AnchorPoint = Vector2.new(0.5, 0.5)
			empty.Position = UDim2.fromScale(0.5, 0.45)
			empty.Parent = w.Body
			Button.new({ name = "UpgradeTank", skin = "green", size = UDim2.new(0.5, -26, 0, 62), position = UDim2.new(0, 18, 1, -78), text = "Upgrade Tank", textSize = 28, zindex = 20, onClick = function()
				Window.open("upgrades")
			end }).Parent = w.Body
			Button.new({ name = "ReleaseCommons", skin = "red", size = UDim2.new(0.5, -26, 0, 62), position = UDim2.new(0.5, 8, 1, -78), text = "Release Commons", textSize = 28, zindex = 20, onClick = function()
				local list = {}
				for _, c in State.get("creatures") or {} do
					local sp = Content.Species[c.species]
					if sp and sp.rarity == "common" then
						table.insert(list, c)
					end
				end
				if #list == 0 then
					UI.notify({ kind = "info", title = "No common creatures in your tank", key = "nocommons" })
				else
					UI.release(list)
				end
			end }).Parent = w.Body
			Button.new({ name = "EditTank", skin = "gold", size = UDim2.fromOffset(150, 40), position = UDim2.new(1, -168, 0, 66), text = "Edit Tank", textSize = 20, zindex = 21, onClick = function()
				Window.open("edit")
			end }).Parent = w.Body
			capBar.Position = UDim2.new(1, -400, 0, 72)
			for _, k in { "creatures", "holding", "tankCap", "keeperOwned" } do
				State.changed(k):Connect(function()
					if Window.current == "hub" then
						renderHub()
					end
				end)
			end
		end,
		onOpen = function()
			renderHub()
		end,
	})

	-- ======================================================== EDIT TANK
	local E = Layout.Windows.edit
	local editTab = "layers"
	local grid: ScrollingFrame
	local layerBox: Frame
	local tune: Frame
	local tuneParts = {}

	local function renderLayers()
		Util.clear(layerBox)
		local layers = State.get("tankLayers") or {}
		local byId = {}
		for _, it in Content.KeeperItems do
			byId[it.id] = it
		end
		for i = #layers, 1, -1 do -- top layer first
			local it = byId[layers[i]]
			local row = Widgets.panel({ name = "Layer_" .. i, size = UDim2.new(1, 0, 0, 34), transparency = 0.3, corner = 6, stroke = 2 })
			row.LayoutOrder = #layers - i + 1
			row.Parent = layerBox
			local t = Text.new({ text = it and it.name or layers[i], size = 20, name = "Name" })
			t.Position = UDim2.fromOffset(10, 4)
			t.Parent = row
			for k, dir in { { "\u{25B2}", 1 }, { "\u{25BC}", -1 } } do
				Button.new({ name = dir[2] > 0 and "Up" or "Down", skin = "dark", size = UDim2.fromOffset(30, 26), position = UDim2.new(1, -72 + (k - 1) * 34, 0, 4), text = dir[1], textSize = 14, onClick = function()
					local j = i + dir[2]
					if j < 1 or j > #layers then
						return
					end
					local l2 = table.clone(layers)
					l2[i], l2[j] = l2[j], l2[i]
					State.set("tankLayers", l2)
					for idx, id in l2 do
						task.spawn(Net.action, "SetLayer", { index = idx, item = id })
					end
				end }).Parent = row
			end
		end
	end

	local function renderGrid()
		for _, c in grid:GetChildren() do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		tune.Visible = editTab == "tune"
		grid.Visible = editTab ~= "tune"
		layerBox.Parent.Visible = editTab == "layers"
		grid.Position = UDim2.fromOffset(14, editTab == "layers" and 230 or 64)
		grid.Size = UDim2.new(1, -24, 1, editTab == "layers" and -320 or -154)
		if editTab == "tune" then
			return
		end
		if editTab == "layers" then
			renderLayers()
		end
		local owned = State.get("keeperOwned") or {}
		local layers = State.get("tankLayers") or {}
		local i = 0
		local list = {}
		if editTab == "backdrops" then
			for _, b in Content.Backdrops do
				table.insert(list, { id = b.id, name = b.name, image = "Backdrop_" .. b.id, owned = (owned["bd_" .. b.id] or 0) > 0 or b.price == 0 })
			end
		else
			for _, it in Content.KeeperItems do
				if kindOf(it) == editTab then
					table.insert(list, { id = it.id, name = it.name, icon = it.icon, owned = (owned[it.id] or 0) > 0, inTank = table.find(layers, it.id) ~= nil })
				end
			end
		end
		for _, it in list do
			i += 1
			local cell = Util.new("Frame", { Name = "Item_" .. it.id, BackgroundTransparency = 1, LayoutOrder = i, Parent = grid })
			local s = Skin.new({ skin = it.owned and "emerald" or "unknown", name = "Tile", size = UDim2.new(1, 0, 0, 118), corner = 10 })
			s.Parent = cell
			local c = Skin.content(s)
			if it.image then
				local img = Assets.image(it.image, { Name = "Art", ScaleType = Enum.ScaleType.Crop, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(150, 96), ZIndex = 8, Parent = c })
				Util.new("UICorner", { CornerRadius = UDim.new(0, 6), Parent = img })
			else
				Assets.image(it.icon, { Name = "Art", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.55), Size = UDim2.fromOffset(86, 86), ImageTransparency = it.owned and 0 or 0.5, ZIndex = 8, Parent = c })
			end
			if it.inTank then
				local tag = Widgets.pill({ text = "IN TANK", rarity = "uncommon", name = "InTank", textSize = 14 })
				tag.Position = UDim2.fromOffset(6, 6)
				tag.ZIndex = 9
				tag.Parent = c
			end
			local n = Text.new({ text = it.name, size = 20, name = "Name" })
			n.AnchorPoint = Vector2.new(0.5, 0)
			n.Position = UDim2.new(0.5, 0, 0, 122)
			n.Parent = cell
			Button.hit(s, function()
				if not it.owned then
					UI.notify({ kind = "inv", title = "You don't own " .. it.name .. " yet", sub = "Find it in the Keeper's Shop", key = "notowned" })
					return
				end
				if editTab == "backdrops" then
					Net.action("SetBackdrop", { id = it.id })
				elseif editTab == "layers" then
					if not it.inTank then
						local l2 = table.clone(layers)
						table.insert(l2, it.id)
						State.set("tankLayers", l2)
						Net.action("SetLayer", { index = #l2, item = it.id })
					end
				else
					Terrarium.onPick:Fire(it.id)
				end
			end, 20)
		end
	end

	local function tuneSlider(order: number, label: string, key: string, min: number, max: number)
		local row = Widgets.panel({ name = "Tune_" .. key, size = UDim2.new(1, 0, 0, 70), transparency = 0.6 })
		row.LayoutOrder = order
		row.Parent = tune
		local t = Text.new({ text = label, size = 22, name = "Label" })
		t.Position = UDim2.fromOffset(12, 6)
		t.Parent = row
		local v = Text.new({ text = "", size = 20, fill = "gold", name = "Value" })
		v.AnchorPoint = Vector2.new(1, 0)
		v.Position = UDim2.new(1, -12, 0, 6)
		v.Parent = row
		local s = Widgets.slider({ min = min, max = max, value = math.floor((min + max) / 2), width = 400, onChange = function(x)
			local sel = Terrarium.selected
			if not sel then
				return
			end
			local val = key == "scale" and x / 100 or x
			sel[key] = val
			Text.set(v, key == "scale" and string.format("%.2fx", val) or (key == "rotation" and (x .. "\u{00B0}") or tostring(x)))
			Net.action("UpdateDecor", { uid = sel.uid, x = sel.x, y = sel.y, scale = sel.scale, rotation = sel.rotation, flip = sel.flip })
		end })
		s.Position = UDim2.fromOffset(12, 36)
		s.Parent = row
		tuneParts[key] = v
	end

	Window.define({
		id = "edit",
		title = E.title,
		color = E.color,
		icon = "Terrarium",
		rect = E,
		titleSize = E.titleSize,
		vines = "edit",
		dim = false,
		dock = "side",
		hudButton = "Tab_MyTerrarium",
		build = function(w)
			local tabs = Util.new("Frame", { Name = "Tabs", BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 12), Size = UDim2.new(1, -24, 0, 42), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 6) }),
			})
			for i, t in { { "layers", "Layers" }, { "plants", "Plants" }, { "decor", "Decor" }, { "backdrops", "Backdrops" }, { "tune", "Fine-Tune" } } do
				local b = Button.new({ name = "Tab_" .. t[1], skin = "green", size = UDim2.fromOffset(84, 40), text = t[2], textSize = 16, onClick = function()
					editTab = t[1]
					renderGrid()
				end })
				b.LayoutOrder = i
				b.Parent = tabs
			end
			local yt = Widgets.panel({ name = "YourTank", size = UDim2.new(1, -24, 0, 156), position = UDim2.fromOffset(12, 64), transparency = 0.6 })
			yt.ZIndex = 20
			yt.Parent = w.Body
			local yh = Text.new({ text = "YOUR TANK", size = 20, fill = "cream", name = "Heading" })
			yh.Position = UDim2.fromOffset(12, 6)
			yh.Parent = yt
			layerBox = Util.new("Frame", { Name = "Layers", BackgroundTransparency = 1, Position = UDim2.fromOffset(10, 36), Size = UDim2.new(1, -20, 1, -44), Parent = yt }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			grid = Util.new("ScrollingFrame", { Name = "Items", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(14, 230), Size = UDim2.new(1, -24, 1, -320), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 6, ZIndex = 20, Parent = w.Body }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(206, 150), CellPadding = UDim2.fromOffset(12, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			tune = Util.new("Frame", { Name = "FineTune", BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 64), Size = UDim2.new(1, -24, 1, -160), Visible = false, ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local hint = Text.new({ text = "Click a decoration in your tank to fine-tune it", size = 18, fill = "cream", wrap = true, w = 430, h = 44, name = "Hint" })
			hint.Parent = tune
			tuneSlider(1, "Height", "y", -20, 20)
			tuneSlider(2, "Scale", "scale", 40, 220)
			tuneSlider(3, "Rotation", "rotation", -180, 180)
			local fr = Util.new("Frame", { Name = "FlipReset", BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 56), LayoutOrder = 4, Parent = tune }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10) }),
			})
			Button.new({ name = "Flip", skin = "green", size = UDim2.fromOffset(210, 52), text = "Flip", textSize = 26, onClick = function()
				local sel = Terrarium.selected
				if sel then
					sel.flip = not sel.flip
					Net.action("UpdateDecor", { uid = sel.uid, x = sel.x, y = sel.y, scale = sel.scale, rotation = sel.rotation, flip = sel.flip })
				end
			end }).Parent = fr
			Button.new({ name = "Reset", skin = "green", size = UDim2.fromOffset(210, 52), text = "Reset", textSize = 26, onClick = function()
				local sel = Terrarium.selected
				if sel then
					sel.y, sel.scale, sel.rotation, sel.flip = 0, 1, 0, false
					Net.action("UpdateDecor", { uid = sel.uid, x = sel.x, y = 0, scale = 1, rotation = 0, flip = false })
				end
			end }).Parent = fr
			-- footer: rotate (white icon on green), remove (trash), DONE
			Button.new({ name = "Rotate", skin = "green", size = UDim2.fromOffset(62, 62), position = UDim2.new(0, 14, 1, -78), icon = "rotate", iconSize = 40, zindex = 20, onClick = function()
				local sel = Terrarium.selected
				if sel then
					sel.rotation = ((sel.rotation or 0) + 45 + 180) % 360 - 180
					Net.action("UpdateDecor", { uid = sel.uid, x = sel.x, y = sel.y, scale = sel.scale, rotation = sel.rotation, flip = sel.flip })
				end
			end }).Parent = w.Body
			Button.new({ name = "Remove", skin = "red", size = UDim2.fromOffset(62, 62), position = UDim2.new(0, 86, 1, -78), icon = "trash", iconSize = 38, zindex = 20, onClick = function()
				local sel = Terrarium.selected
				if sel then
					Net.action("RemoveDecor", { uid = sel.uid })
					Terrarium.selected = nil
				end
			end }).Parent = w.Body
			Button.new({ name = "Done", skin = "green", size = UDim2.new(1, -172, 0, 62), position = UDim2.new(0, 158, 1, -78), text = "DONE", textSize = 34, zindex = 20, onClick = function()
				Window.open("hub")
			end }).Parent = w.Body
			for _, k in { "tankLayers", "keeperOwned" } do
				State.changed(k):Connect(function()
					if Window.current == "edit" then
						renderGrid()
					end
				end)
			end
		end,
		onOpen = function()
			renderGrid()
		end,
	})
end

-- your world code calls this when the player clicks a decor piece in their tank
function Terrarium.selectDecor(uid: string?, values: { [string]: any }?)
	if not uid then
		Terrarium.selected = nil
		return
	end
	local v = values or {}
	Terrarium.selected = { uid = uid, x = v.x or 0, y = v.y or 0, scale = v.scale or 1, rotation = v.rotation or 0, flip = v.flip or false }
end

return Terrarium
