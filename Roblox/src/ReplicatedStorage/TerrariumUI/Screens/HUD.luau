-- ====================================================================================================
-- HUD: the always-on buttons and counters (web: src/js/08_hud.js, src/css/10_hud.css).
--
-- Instance names (in PlayerGui.TerrariumUI_HUD.Stage) - hook game logic to these if you need to:
--   Btn_Settings, Btn_Admin (only for admins), Tab_Shop, Tab_MyTerrarium, Tab_Upgrades,
--   Btn_Daily (+ Badge_Daily), Tile_Store, Tile_FieldGuide, Btn_Rebirth, Offer_StarterPack,
--   Tile_Eggs (+ Label_EggCount), Label_Rebirths, Money (+ Btn_AddMoney), Icon_Bioactivity, Bar_Bioactivity,
--   Label_Income, List_Events, AreaTitle
-- Every value comes from State (server pushes). Clicks open windows or send Net actions.
-- The three top tabs TELEPORT the player (Net "Teleport"); the windows themselves open from ProximityPrompts in
-- the world (your game calls UI.open("keeper") etc.), exactly like the concept's tabs.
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
local Sound = require(Root.Core.Sound)
local Stage = require(Root.Components.Stage)
local Text = require(Root.Components.Text)
local Button = require(Root.Components.Button)
local Skin = require(Root.Components.Skin)
local Widgets = require(Root.Components.Widgets)
local Window = require(Root.Components.Window)
local Decor = require(Root.Components.Decor)

local HUD = {}
HUD.items = {} :: { [string]: GuiObject }

local function place(obj: GuiObject, name: string, anchor: string?)
	obj.Name = name
	Stage.place(obj, Layout.HUD[name], anchor)
	obj.Parent = Stage.layer("HUD")
	HUD.items[name] = obj
	return obj
end

-- a skin button with a big icon over a label (Store / Field Guide / Eggs tiles)
local function tile(name: string, skin: string, icon: string, iconSize: number, label: string, labelSize: number, onClick: () -> ())
	local b = Button.new({ name = name, skin = skin, size = UDim2.fromOffset(158, 158), onClick = onClick })
	local c = Skin.content(b)
	Assets.image(icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 158 / 2 - iconSize / 2 - 22), Size = UDim2.fromOffset(iconSize, iconSize), ZIndex = 8, Parent = c })
	local t = Text.new({ text = label, size = labelSize, name = "Label", zindex = 9, lineHeight = 0.95 })
	t.AnchorPoint = Vector2.new(0.5, 1)
	t.Position = UDim2.new(0.5, 0, 1, -10)
	t.Parent = c
	return b
end

local function selectedLook(b: GuiObject)
	-- the "selected" ring when its window is open (web: .sel)
	local ring = Util.new("Frame", { Name = "SelectedRing", BackgroundTransparency = 1, Size = UDim2.new(1, 10, 1, 10), Position = UDim2.fromOffset(-5, -5), Visible = false, ZIndex = 20, Parent = b }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 12) }),
		Util.new("UIStroke", { Color = Color3.new(1, 1, 1), Thickness = 4, Transparency = 0.1 }),
	})
	b:GetAttributeChangedSignal("Selected"):Connect(function()
		ring.Visible = b:GetAttribute("Selected") == true
	end)
end

function HUD.init(UI)
	local layer = Stage.layer("HUD")

	-- settings / admin ------------------------------------------------------------------------------
	local settings = Button.new({ name = "Settings", skin = "earth", size = UDim2.fromOffset(74, 74), icon = "settings", iconSize = 54, onClick = function()
		Window.toggle("settings")
	end })
	place(settings, "Btn_Settings")
	local admin = Button.new({ name = "Admin", skin = "purple", size = UDim2.fromOffset(74, 74), icon = "admin", iconSize = 54, onClick = function()
		Window.toggle("admin")
	end })
	place(admin, "Btn_Admin")
	State.watch("isAdmin", function(v)
		admin.Visible = v == true
	end)

	-- teleport tabs -------------------------------------------------------------------------------------
	local function tab(name: string, skin: string, label: string, size: number, area: string)
		local r = Layout.HUD[name]
		local b = Button.new({ name = name, skin = skin, size = UDim2.fromOffset(r.w, r.h), text = label, textSize = size, onClick = function()
			Net.action("Teleport", { area = area })
		end })
		place(b, name)
		Decor.buttonVines(b, name)
		selectedLook(b)
		return b
	end
	tab("Tab_Shop", "red", "Shop", 56, "shop")
	local base = tab("Tab_MyTerrarium", "blue", "My Terrarium", 50, "plot")
	Assets.image("home", { Name = "HouseWatermark", ImageTransparency = 0.82, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(110, 110), ZIndex = 6, Parent = Skin.content(base) })
	tab("Tab_Upgrades", "green", "Upgrades", 52, "upgrades")
	Window.hudButtons.Tab_Shop = HUD.items.Tab_Shop
	Window.hudButtons.Tab_MyTerrarium = HUD.items.Tab_MyTerrarium
	Window.hudButtons.Tab_Upgrades = HUD.items.Tab_Upgrades

	-- daily rewards (background calendar with the live day number, tilted, faded) -------------------------
	local daily = Button.new({ name = "Daily", skin = "green", size = UDim2.fromOffset(326, 96), onClick = function()
		Window.toggle("daily")
	end })
	place(daily, "Btn_Daily")
	local dc = Skin.content(daily)
	local cal = Assets.image("calendar", { Name = "CalendarWatermark", ImageTransparency = 0.45, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -60, 0.5, 6), Size = UDim2.fromOffset(200, 196), Rotation = 8, ZIndex = 6, Parent = dc })
	local calNum = Text.new({ text = "1", size = 84, fill = "ink", name = "Day", zindex = 7 })
	calNum.AnchorPoint = Vector2.new(0.5, 0.5)
	calNum.Position = UDim2.fromScale(0.567, 0.577)
	calNum.Rotation = -11
	calNum.Parent = cal
	Text.transparency(calNum, 0.35)
	local dailyLabel = Text.new({ text = "Daily Rewards", size = 37, name = "Label", zindex = 9 })
	dailyLabel.AnchorPoint = Vector2.new(0.5, 0.5)
	dailyLabel.Position = UDim2.fromScale(0.5, 0.5)
	dailyLabel.Parent = dc
	Decor.buttonVines(daily, "Btn_Daily")
	selectedLook(daily)
	Window.hudButtons.Btn_Daily = daily
	local badge = Widgets.badge("!", 48)
	place(badge, "Badge_Daily")
	HUD.dailyBadge = badge
	local function dailyRefresh()
		local xmas = State.get("xmas") == true
		Text.set(dailyLabel, xmas and "Advent Calendar" or "Daily Rewards")
		Skin.recolor(daily, xmas and "red" or "green")
		local d = xmas and (State.get("advent").today or 1) or (State.get("daily").day or 1)
		Text.set(calNum, tostring(d))
		-- badge: something to claim?
		local any = false
		if xmas then
			local a = State.get("advent")
			for day = 1, math.min(24, a.today or 1) do
				if not (a.claimed and a.claimed[day]) then
					any = true
				end
			end
		else
			local dd = State.get("daily")
			for day = 1, math.min(7, dd.day or 1) do
				if not (dd.claimed and dd.claimed[day]) then
					any = true
				end
			end
		end
		badge.Visible = any
	end
	State.watch("daily", dailyRefresh)
	State.watch("advent", dailyRefresh)
	State.watch("xmas", dailyRefresh)

	-- store / field guide / rebirth ------------------------------------------------------------------------
	place(tile("Store", "red", "basket3d", 128, "Store", 40, function()
		Window.toggle("store")
	end), "Tile_Store")
	place(tile("FieldGuide", "blue", "book_guide", 150, "Field\nGuide", 30, function()
		Window.toggle("guide")
	end), "Tile_FieldGuide")
	local reb = Button.new({ name = "Rebirth", skin = "purple", size = UDim2.fromOffset(326, 92), icon = "rebirth", iconSize = 64, text = "Rebirth", textSize = 42, onClick = function()
		Window.toggle("rebirth")
	end })
	place(reb, "Btn_Rebirth")
	for _, n in { "Tile_Store", "Tile_FieldGuide", "Btn_Rebirth" } do
		selectedLook(HUD.items[n])
		Window.hudButtons[n] = HUD.items[n]
		Decor.buttonVines(HUD.items[n], n)
	end

	-- starter pack offer (right side) ------------------------------------------------------------------------
	local offer = Util.new("Frame", { BackgroundTransparency = 1 })
	place(offer, "Offer_StarterPack")
	local rays = Assets.image("Rays_God", { Name = "Rays", ImageTransparency = 0.25, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.fromOffset(240, 240), ZIndex = 1, Parent = offer })
	Anim.loop(rays, 9, { Rotation = 180 }, "linear")
	local gift = Assets.image("gift_starter", { Name = "Gift", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.fromOffset(120, 120), ZIndex = 3, Parent = offer })
	Anim.loop(gift, 1.2, { Rotation = 4 }, "inout")
	local otitle = Text.new({ text = "Starter Pack", size = 30, name = "Title", zindex = 4 })
	otitle.AnchorPoint = Vector2.new(0.5, 0)
	otitle.Position = UDim2.fromScale(0.5, 0)
	otitle.Parent = offer
	local otime = Text.new({ text = "15:00", size = 20, fill = "cream", name = "Timer", zindex = 4 })
	otime.AnchorPoint = Vector2.new(1, 0)
	otime.Position = UDim2.new(1, 0, 0, 40)
	otime.Rotation = 8
	otime.Parent = offer
	local price = Widgets.chip({ icon = "robux_flat", text = tostring(Content.Store.starter.robux), textSize = 34, fill = "green", name = "Price", bgTransparency = 1 })
	price.AnchorPoint = Vector2.new(0.5, 1)
	price.Position = UDim2.fromScale(0.5, 1)
	price.ZIndex = 4
	price.Parent = offer
	Button.hit(offer, function()
		Window.open("store", { section = "starter" })
	end)

	-- eggs tile + count ---------------------------------------------------------------------------------
	local eggs = tile("Eggs", "emerald", "Egg_Moss", 112, "Eggs", 36, function()
		Window.toggle("eggs")
	end)
	place(eggs, "Tile_Eggs")
	selectedLook(eggs)
	Window.hudButtons.Tile_Eggs = eggs
	local cnt = Util.new("Frame", { BackgroundColor3 = Color3.fromHex("#1e2a24"), Rotation = -6, ZIndex = 5 }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 10) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
	})
	place(cnt, "Label_EggCount")
	local cntText = Text.new({ text = "0/30", size = 24, name = "Count", zindex = 6 })
	cntText.AnchorPoint = Vector2.new(0.5, 0.5)
	cntText.Position = UDim2.fromScale(0.5, 0.5)
	cntText.Parent = cnt
	local function eggsRefresh()
		Text.set(cntText, State.eggCount() .. "/" .. State.get("eggCap"))
	end
	State.watch("eggs", eggsRefresh)
	State.watch("eggCap", eggsRefresh)
	-- the offer clock; when the offer is gone the Eggs tile slides to the vertical centre
	local function starterRefresh()
		local st = State.get("starter") or {}
		local live = (not st.owned) and (st.endsAt or 0) > os.time()
		if offer.Visible ~= live then
			offer.Visible = live
			local er, cr = live and Layout.HUD.Tile_Eggs or Layout.HUD_EggsNoStarter, live and Layout.HUD.Label_EggCount or Layout.HUD_EggCountNoStarter
			local e2, c2 = eggs:Clone(), cnt:Clone()
			Stage.place(e2, er)
			Stage.place(c2, cr)
			Anim.to(eggs, 0.5, { Position = e2.Position }, "back")
			Anim.to(cnt, 0.5, { Position = c2.Position }, "back")
			e2:Destroy()
			c2:Destroy()
		end
		if live then
			local s = (st.endsAt or 0) - os.time()
			Text.set(otime, string.format("%02d:%02d", math.floor(s / 60), s % 60))
		end
	end
	State.watch("starter", starterRefresh)
	task.spawn(function()
		while true do
			task.wait(1)
			starterRefresh()
		end
	end)

	-- rebirth count + money ---------------------------------------------------------------------------------
	local rbl = Util.new("Frame", { BackgroundTransparency = 1 }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6) }),
	})
	place(rbl, "Label_Rebirths")
	Assets.image("rebirth", { Name = "Icon", Size = UDim2.fromOffset(50, 50), Parent = rbl })
	local rbt = Text.new({ text = "0", size = 46, fill = "purple", name = "Value" })
	rbt.LayoutOrder = 2
	rbt.Parent = rbl
	State.watch("rebirths", function(v)
		Text.set(rbt, tostring(v or 0))
	end)

	local money = Util.new("Frame", { BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.X }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	place(money, "Money")
	local coin = Assets.image("Shilling", { Name = "Coin", Size = UDim2.fromOffset(74, 74), LayoutOrder = 1, Parent = money })
	local mt = Text.new({ text = "0", size = 60, fill = "gold", name = "Value" })
	mt.LayoutOrder = 2
	mt.Parent = money
	local add = Button.new({ name = "AddMoney", skin = "green", size = UDim2.fromOffset(58, 58), text = "+", textSize = 54, onClick = function()
		Window.open("store", { section = "cash" })
	end })
	add.LayoutOrder = 3
	add.Parent = money
	local shown = State.get("shillings") or 0
	local counting: RBXScriptConnection? = nil
	State.changed("shillings"):Connect(function(v, old)
		if counting then
			counting:Disconnect()
		end
		local from = shown
		counting = Anim.count(from, v, 0.6, function(x)
			shown = x
			Text.set(mt, Util.fmt(x))
		end)
		if v > (old or 0) then
			Anim.pop(coin, 0.85)
			Sound.play("coin", { volume = 0.35 })
		end
	end)
	Text.set(mt, Util.fmt(shown))

	-- bioactivity + income ---------------------------------------------------------------------------------
	local bioIcon = Assets.image("Seedling", {})
	place(bioIcon, "Icon_Bioactivity")
	bioIcon.ZIndex = 5
	local bar = Widgets.bar({ name = "Bar", size = UDim2.fromScale(1, 1), height = 54, fill = "green", value = 0, left = "Bioactivity", right = "0 / 100", textSize = 34 })
	local barHolder = Util.new("Frame", { BackgroundTransparency = 1 })
	place(barHolder, "Bar_Bioactivity")
	bar.Parent = barHolder
	Decor.buttonVines(barHolder, "Bar_Bioactivity")
	;(bar :: any).Left.Position = UDim2.new(0, 60, 0.5, 0)
	local function bioRefresh()
		local b, m = State.get("bio") or 0, State.get("bioMax") or 100
		Widgets.setBar(bar, b / math.max(1, m), Util.fmt(b) .. " / " .. Util.fmt(m))
	end
	State.watch("bio", function(v, old)
		bioRefresh()
		if old and v > old then
			Anim.pop(bioIcon, 0.85)
		end
	end)
	State.watch("bioMax", bioRefresh)
	local inc = Util.new("Frame", { BackgroundTransparency = 1 }, {
		Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, -2) }),
	})
	place(inc, "Label_Income")
	Text.new({ text = "INCOME", size = 15, fill = "cream", name = "Caption" }).Parent = inc
	local incV = Text.new({ text = "1.00x", size = 36, fill = "gold", name = "Value" })
	incV.LayoutOrder = 2
	incV.Parent = inc
	State.watch("income", function(v)
		Text.set(incV, string.format("%.2fx", v or 1))
	end)

	-- active events (heading only shows when there is at least one) ------------------------------------------
	local ev = Util.new("Frame", { BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.Y }, {
		Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Right, VerticalAlignment = Enum.VerticalAlignment.Bottom, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	place(ev, "List_Events", "br")
	ev.AnchorPoint = Vector2.new(1, 1)
	local evHead = Text.new({ text = "ACTIVE EVENTS", size = 22, fill = "cream", name = "Heading" })
	evHead.LayoutOrder = 0
	evHead.Parent = ev
	State.watch("events", function(list)
		for _, c in ev:GetChildren() do
			if c.Name == "Event" then
				c:Destroy()
			end
		end
		evHead.Visible = list ~= nil and #list > 0
		for i, e in list or {} do
			local row = Widgets.chip({ icon = e.icon, text = e.name .. (e.endsAt and ("  " .. Util.time(e.endsAt - os.time())) or ""), textSize = 22, name = "Event" })
			row.LayoutOrder = i
			row.Parent = ev
		end
	end)

	-- area title card (top centre, when the player walks into a new section) ----------------------------------
	local area = Util.new("Frame", { Name = "AreaTitle", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 150), Size = UDim2.fromOffset(600, 90), Visible = false, Parent = layer }, {
		Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 0) }),
	})
	local areaTag = Text.new({ text = "", size = 22, fill = "cream", name = "Tag" })
	areaTag.Parent = area
	local areaName = Text.new({ text = "", size = 52, name = "Name" })
	areaName.LayoutOrder = 2
	areaName.Parent = area
	local first = true
	State.watch("area", function(id)
		local a = Content.Areas[id or ""]
		if not a or first then
			first = false
			return
		end
		Text.set(areaTag, a.tag)
		Text.set(areaName, a.name)
		Text.fill(areaTag, a.pvp and "red" or "cream")
		area.Visible = true
		Anim.popIn(area, 0, 0.7)
		task.delay(2.4 / Anim.Speed, function()
			area.Visible = false
		end)
	end)

	-- Christmas: snow caps on the top buttons (each a different stretch of the snow border)
	local caps = {}
	State.watch("xmas", function(on)
		for _, c in caps do
			c:Destroy()
		end
		table.clear(caps)
		if on then
			for i, n in { "Tab_Shop", "Tab_MyTerrarium", "Tab_Upgrades", "Btn_Daily" } do
				table.insert(caps, Decor.snowCap(HUD.items[n], i))
			end
		end
	end)

	local _ = UI
end

return HUD
