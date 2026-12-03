-- ====================================================================================================
-- KEEPER'S SHOP (web: src/js/12_shop.js). A living window: the background + falling particles follow the weather.
--   Tab "Rotating": State.keeperStock (6 items the server picks; restocks at State.keeperRestockAt)
--   Tab "Upgrades": Content.KeeperUpgrades with levels from State.upgrades
-- Buying sends Net "BuyKeeperItem" / "BuyKeeperUpgrade"; the server answers by pushing new State.
-- Background image per weather: "KeeperBg_<weather>" (rendered from the concept).
-- ====================================================================================================
local Root = script.Parent.Parent
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Cards = require(Root.Components.Cards)
local Particles = require(Root.Components.Particles)

local KeeperShop = {}

local ITEMS = {}
for _, it in Content.KeeperItems do
	ITEMS[it.id] = it
end

local AMBIENT = {
	day = { rate = 3.5, preset = "leaves", n = 1 },
	snow = { rate = 9, preset = "snow" },
	toxic = { rate = 40, preset = "rain" },
	blossom = { rate = 4, preset = "petal" },
}

function KeeperShop.init(UI)
	local L = Layout.Windows.keeper
	local tab = "rotating"
	local grid: Frame
	local fx
	local bg: ImageLabel
	local timer

	local function buy(kind: string, id: string, card: Instance)
		local ok, res = Net.action(kind, { id = id })
		if ok then
			Sound.play("buy")
			UI.fx("sparkle", card)
		else
			UI.notify({ kind = "money", title = res or "Can't buy that", key = "keeperbuy" })
		end
	end

	local function render()
		Util.clear(grid)
		local money = State.get("shillings") or 0
		if tab == "rotating" then
			for i, s in State.get("keeperStock") or {} do
				local it = ITEMS[s.id]
				if it then
					local card = Cards.item({
						id = it.id,
						name = it.name,
						sub = string.upper(string.sub(it.rarity, 1, 1)) .. string.sub(it.rarity, 2) .. "  \u{2022}  " .. (s.left > 0 and (s.left .. " left") or "Sold out"),
						icon = not it.backdrop and it.icon or nil,
						image = it.backdrop and ("Backdrop_" .. it.backdrop) or nil,
						price = Util.fmt(it.price),
						affordable = money >= it.price and s.left > 0,
						soldOut = s.left <= 0,
						onBuy = function(btn)
							buy("BuyKeeperItem", it.id, btn)
						end,
					})
					card.LayoutOrder = i
					card.Parent = grid
					Anim.popIn(card, (i - 1) * 0.045, 0.85)
				end
			end
		else
			for i, u in Content.KeeperUpgrades do
				local lv = (State.get("upgrades") or {})[u.id] or 0
				local card = Cards.item({ id = u.id, name = u.name, sub = u.desc .. "  \u{2022}  Lv " .. lv .. "/" .. u.max, icon = u.icon, price = lv >= u.max and "Maxed" or Util.fmt(u.price), affordable = lv < u.max and money >= u.price, soldOut = lv >= u.max, onBuy = function(btn)
					buy("BuyKeeperUpgrade", u.id, btn)
				end })
				card.LayoutOrder = i
				card.Parent = grid
				Anim.popIn(card, (i - 1) * 0.045, 0.85)
			end
		end
	end

	local function setWeather(w: string?)
		local key = "KeeperBg_" .. (w or "day")
		Assets.set(bg, Assets.has(key) and key or "KeeperBg_day")
		if fx then
			local a = AMBIENT[w or "day"]
			if a then
				fx:ambient({ rate = a.rate, prefill = math.floor(a.rate * 3), spawn = function(sys, pre)
					local p = Particles.PRESETS[a.preset]
					local o = table.clone(p)
					o.n = 1
					sys:burst(math.random() * L.w, pre and math.random() * (L.h - 93) or -20, o)
				end })
			else
				fx:ambient(nil)
			end
		end
	end

	Window.define({
		id = "keeper",
		title = L.title,
		color = L.color,
		icon = "Decor_Fern",
		rect = L,
		vines = "keeper",
		hudButton = "Tab_Shop",
		build = function(w)
			bg = Assets.image("KeeperBg_day", { Name = "Background", ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1), ZIndex = 12, Parent = w.Body })
			local fxLayer = Util.new("Frame", { Name = "Weather", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ClipsDescendants = true, ZIndex = 13, Parent = w.Body })
			fx = Particles.new(fxLayer)
			-- restock timer in the header
			local tl = Util.new("Frame", { Name = "Restock", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 520, 0.5, 0), AutomaticSize = Enum.AutomaticSize.XY, ZIndex = 28, Parent = w.HeaderContent }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8) }),
			})
			Text.new({ text = "New stock in", size = 26, name = "Label", zindex = 28 }).Parent = tl
			timer = Text.new({ text = "--", size = 30, fill = "gold", name = "Time", zindex = 28 })
			timer.LayoutOrder = 2
			timer.Parent = tl
			local tabs = Cards.tabs({ { id = "rotating", label = "Rotating" }, { id = "upgrades", label = "Upgrades" } }, function(id)
				tab = id
				render()
			end)
			tabs.Position = UDim2.fromOffset(18, 14)
			tabs.ZIndex = 20
			tabs.Parent = w.Body
			grid = Util.new("Frame", { Name = "Items", BackgroundTransparency = 1, Position = UDim2.fromOffset(18, 74), Size = UDim2.new(1, -36, 1, -90), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(354, 248), CellPadding = UDim2.fromOffset(14, 14), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			State.changed("keeperStock"):Connect(function()
				if Window.current == "keeper" then
					render()
				end
			end)
			State.changed("shillings"):Connect(function()
				if Window.current == "keeper" then
					render()
				end
			end)
			State.watch("weather", setWeather)
			task.spawn(function()
				while true do
					task.wait(1)
					local left = (State.get("keeperRestockAt") or 0) - os.time()
					Text.set(timer, left > 0 and Util.time(left) or "soon")
				end
			end)
		end,
		onOpen = function()
			render()
		end,
	})
end

return KeeperShop
