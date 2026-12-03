-- ====================================================================================================
-- STORE (Robux) (web: src/js/18_store.js). One scrolling column: Starter Pack (while the offer is live), Boosts
-- (Server Luck that levels up + 3 potions), Shilling packs. Every item ends in the same buy row:
-- green Robux price + blue Gift button. Tiles pop in as you scroll (ScrollGrid).
--   Buy  -> Net "StorePurchase" { product }       (server prompts MarketplaceService)
--   Gift -> the Gift pane slides in with State.playersInServer -> Net "GiftProduct" { product, userId }
-- Open at a section: UI.open("store", { section = "cash" | "starter" | "luck" })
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
local Sound = require(Root.Core.Sound)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)
local Cards = require(Root.Components.Cards)
local ScrollGrid = require(Root.Components.ScrollGrid)

local Store = {}
local S = Content.Store

function Store.init(UI)
	local L = Layout.Windows.store
	local grid: ScrollingFrame
	local giftPane: Frame
	local sections = {}

	local function purchase(product: string)
		local ok, res = Net.action("StorePurchase", { product = product })
		if not ok and res then
			UI.notify({ kind = "info", title = res, key = "storebuy" })
		end
	end

	-- gift pane ----------------------------------------------------------------------------------------
	local giftProduct: string? = nil
	local function closeGift()
		giftProduct = nil
		Anim.to(giftPane, 0.25, { Position = UDim2.new(1, 20, 0, 12) }, "in")
		Anim.to(grid, 0.3, { Size = UDim2.new(1, -24, 1, -24) }, "out")
	end
	local function openGift(product: string, title: string)
		giftProduct = product
		local list = giftPane:FindFirstChild("List") :: ScrollingFrame
		Util.clear(list)
		Text.set((giftPane :: any).Title, "Gift " .. title)
		local me = Players.LocalPlayer
		local count = 0
		for i, p in State.get("playersInServer") or {} do
			if p.userId ~= me.UserId then
				count += 1
				local row = Widgets.panel({ name = "Player_" .. p.name, size = UDim2.new(1, -8, 0, 62), transparency = 0.6 })
				row.LayoutOrder = i
				local av = Util.new("ImageLabel", { Name = "Avatar", BackgroundColor3 = Color3.fromHex("#2a3a50"), Size = UDim2.fromOffset(44, 44), Position = UDim2.fromOffset(9, 9), Image = "rbxthumb://type=AvatarHeadShot&id=" .. p.userId .. "&w=48&h=48", Parent = row }, {
					Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
					Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5 }),
				})
				local _ = av
				local n = Text.new({ text = p.displayName or p.name, size = 22, name = "Name" })
				n.Position = UDim2.fromOffset(62, 18)
				n.Parent = row
				local g = Button.new({ name = "Gift", skin = "green", size = UDim2.fromOffset(110, 44), position = UDim2.new(1, -120, 0, 9), icon = "gift", iconSize = 26, text = "Gift", textSize = 22, onClick = function(btn)
					local ok, res = Net.action("GiftProduct", { product = giftProduct, userId = p.userId })
					if ok then
						Button.setText(btn, "Sent!")
						Button.setDisabled(btn, true)
						UI.fx("sparkle", btn)
					else
						UI.notify({ kind = "info", title = res or "Could not gift", key = "gift" })
					end
				end })
				g.Parent = row
				row.Parent = list
			end
		end
		local empty = giftPane:FindFirstChild("Empty")
		if empty then
			empty.Visible = count == 0
		end
		Anim.to(grid, 0.3, { Size = UDim2.new(1, -404, 1, -24) }, "out")
		Anim.to(giftPane, 0.35, { Position = UDim2.new(1, -384, 0, 12) }, "back")
	end

	-- one Robux buy row (+ gift button) -------------------------------------------------------------------
	local function buyRow(parent: Instance, product: string, robux: number, title: string, noGift: boolean?, big: boolean?)
		local row = Util.new("Frame", { Name = "BuyRow", BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, big and 64 or 54), Parent = parent }, {
			Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		local price = Button.new({ name = "Price", skin = "green", size = UDim2.new(noGift and 1 or 0.78, noGift and 0 or -8, 1, 0), icon = "robux_flat", iconSize = big and 36 or 30, text = Util.fmt(robux), textSize = big and 34 or 30, onClick = function()
			purchase(product)
		end })
		price.LayoutOrder = 1
		price.Parent = row
		if not noGift then
			local gift = Button.new({ name = "Gift", skin = "blue", size = UDim2.new(0.22, 0, 1, 0), icon = "gift", iconSize = 32, onClick = function()
				openGift(product, title)
			end })
			gift.LayoutOrder = 2
			gift.Parent = row
		end
		return row
	end

	local function colorsOf(it): { [string]: string }
		return { c1 = it.c1, c2 = it.c2, c3 = it.c2, rim = 0.55 }
	end

	local function wide(inner: Frame, it: { [string]: any })
		local card = Skin.new({ skin = colorsOf(it), name = "Card", size = UDim2.fromScale(1, 1), corner = 14 })
		card.Parent = inner
		local c = Skin.content(card)
		local t = Text.new({ text = it.title, size = 44, align = "left", name = "Title", zindex = 12 })
		t.Position = UDim2.fromOffset(18, 10)
		t.Parent = c
		Assets.image(it.icon, { Name = "Art", Position = UDim2.fromOffset(18, 52), Size = UDim2.fromOffset(110, 110), ZIndex = 12, Parent = c })
		if it.big then
			local b = Text.new({ text = it.big, size = 46, fill = "gold", name = "BigText", zindex = 12 })
			b.Position = UDim2.fromOffset(150, 66)
			b.Parent = c
		end
		if it.desc then
			local d = Text.new({ text = it.desc, size = 22, fill = "cream", name = "Desc", zindex = 12 })
			d.Position = UDim2.fromOffset(150, it.big and 118 or 70)
			d.Parent = c
		end
		local perks = Util.new("Frame", { Name = "Perks", BackgroundTransparency = 1, Position = UDim2.new(0, 470, 0, 30), Size = UDim2.fromOffset(250, 120), ZIndex = 12, Parent = c }, {
			Util.new("UIListLayout", { Padding = UDim.new(0, 6) }),
		})
		for i, p in it.perks or {} do
			local chip = Widgets.chip({ icon = p[1], text = p[2], textSize = 19, name = "Perk" .. i })
			chip.LayoutOrder = i
			chip.Parent = perks
		end
		local right = Util.new("Frame", { Name = "Right", BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -18, 0.5, 14), Size = UDim2.fromOffset(240, 120), ZIndex = 12, Parent = c }, {
			Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Bottom, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }),
		})
		if it.tag then
			Text.new({ text = it.tag, size = 26, fill = "gold", name = "Tag", zindex = 13 }).Parent = right
		end
		if it.old then
			local old = Widgets.chip({ icon = "robux_flat", text = Util.fmt(it.old), textSize = 24, fill = "cream", name = "OldPrice", bgTransparency = 1 })
			old.LayoutOrder = 1
			old.Parent = right
			Util.new("Frame", { Name = "Strike", BackgroundColor3 = Color3.fromHex("#ff3b4e"), Size = UDim2.new(1, 0, 0, 3), Position = UDim2.fromScale(0, 0.5), Rotation = -8, ZIndex = 20, Parent = old })
		end
		local br = buyRow(right, it.product, it.robux, it.title, it.noGift, true)
		br.LayoutOrder = 3
		if it.maxed then
			Button.setText(br:FindFirstChild("Btn_Price"), "Maxed out")
			Button.setDisabled(br:FindFirstChild("Btn_Price"), true)
		end
		return card
	end

	local function tile(inner: Frame, it: { [string]: any })
		local card = Skin.new({ skin = colorsOf(it), name = "Card", size = UDim2.fromScale(1, 1), corner = 14 })
		card.Parent = inner
		local c = Skin.content(card)
		local t = Text.new({ text = it.title, size = 32, name = "Title", zindex = 12 })
		t.AnchorPoint = Vector2.new(0.5, 0)
		t.Position = UDim2.new(0.5, 0, 0, 8)
		t.Parent = c
		if it.desc then
			local d = Text.new({ text = it.desc, size = 17, fill = "cream", name = "Desc", zindex = 12 })
			d.AnchorPoint = Vector2.new(0.5, 0)
			d.Position = UDim2.new(0.5, 0, 0, 44)
			d.Parent = c
		end
		Assets.image("Glow_Soft", { Name = "ArtGlow", ImageTransparency = 0.6, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 6), Size = UDim2.fromOffset(170, 170), ZIndex = 11, Parent = c })
		local art = Assets.image(it.icon, { Name = "Art", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 6), Size = UDim2.fromOffset(110, 110), ZIndex = 12, Parent = c })
		Anim.loop(art, 1.4, { Rotation = 4 }, "inout")
		if it.bonus then
			local b = Widgets.pill({ text = it.bonus, rarity = "legendary", name = "Bonus" })
			b.Position = UDim2.fromOffset(10, 10)
			b.Rotation = -8
			b.ZIndex = 14
			b.Parent = c
		end
		local holder = Util.new("Frame", { Name = "Buy", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -10), Size = UDim2.new(1, -20, 0, 54), ZIndex = 12, Parent = c })
		buyRow(holder, it.product, it.robux, it.title, it.noGift)
		return card
	end

	local function render(section: string?)
		ScrollGrid.clear(grid)
		local luck = State.get("luck") or 1
		local starter = State.get("starter") or {}
		local function divider(label: string, id: string)
			sections[id] = ScrollGrid.add(grid, function(inner)
				local d = Cards.divider(label)
				d.Size = UDim2.fromScale(1, 1)
				d.Parent = inner
			end, { span = 3, height = 40, name = "Section_" .. id })
		end
		if not starter.owned and (starter.endsAt or 0) > os.time() then
			divider("Limited Offer", "starter")
			local st = S.starter
			ScrollGrid.add(grid, function(inner)
				wide(inner, { title = st.title, desc = st.desc, icon = "gift_starter", perks = st.perks, tag = "BEST DEAL!", old = st.oldRobux, robux = st.robux, product = "starter", c1 = st.c1, c2 = st.c2 })
			end, { span = 3, height = 190, name = "Item_starter" })
		end
		divider("Boosts", "luck")
		local tier
		for _, t in S.luck do
			if t.from == luck then
				tier = t
			end
		end
		local top = S.luck[#S.luck]
		ScrollGrid.add(grid, function(inner)
			wide(inner, {
				title = tier and "Server Luck!" or ("Server Luck x" .. luck .. "!"),
				desc = "Lasts 15 minutes",
				big = tier and (tier.from .. "x > " .. tier.to .. "x") or ("x" .. luck),
				icon = (tier or top).icon,
				perks = { { "person", "Every player on the server" }, { "potion", "Stacks with Luck Potions" }, { "star", "Rarer hatches for everyone" } },
				robux = tier and tier.robux or 0,
				maxed = tier == nil,
				noGift = true,
				product = tier and ("luck_" .. tier.from) or "luck_max",
				c1 = (tier or top).c1,
				c2 = (tier or top).c2,
			})
		end, { span = 3, height = 170, name = "Item_luck" })
		for _, p in S.potions do
			ScrollGrid.add(grid, function(inner)
				tile(inner, { title = p.title, desc = p.desc, icon = p.icon, robux = p.robux, product = p.id, c1 = p.c1, c2 = p.c2 })
			end, { height = 250, name = "Item_" .. p.id })
		end
		divider("Shillings", "cash")
		for _, p in S.cash do
			ScrollGrid.add(grid, function(inner)
				tile(inner, { title = p.label .. " Shillings", icon = p.icon, robux = p.robux, product = p.id, bonus = p.bonus, c1 = "#ffe36a", c2 = "#e09a10" })
			end, { height = 250, name = "Item_" .. p.id })
		end
		if section and sections[section] then
			task.defer(function()
				ScrollGrid.scrollTo(grid, sections[section])
			end)
		end
	end

	Window.define({
		id = "store",
		title = L.title,
		color = L.color,
		icon = "basket3d",
		rect = L,
		vines = "daily",
		hudButton = "Tile_Store",
		build = function(w)
			grid = ScrollGrid.new({ name = "Items", size = UDim2.new(1, -24, 1, -24), position = UDim2.fromOffset(12, 12), cell = Vector2.new(344, 250), gap = Vector2.new(16, 16), columns = 3 })
			grid.ZIndex = 20
			grid.Parent = w.Body
			giftPane = Widgets.panel({ name = "GiftPane", size = UDim2.new(0, 372, 1, -24), position = UDim2.new(1, 20, 0, 12), color = "#14261a", transparency = 0.02 })
			giftPane.ZIndex = 30
			giftPane.Parent = w.Body
			local gt = Text.new({ text = "Gift", size = 30, name = "Title", zindex = 31 })
			gt.Position = UDim2.fromOffset(16, 12)
			gt.Parent = giftPane
			Button.new({ name = "CloseGift", skin = "red", size = UDim2.fromOffset(48, 44), position = UDim2.new(1, -60, 0, 10), text = "X", textSize = 30, zindex = 31, onClick = closeGift }).Parent = giftPane
			Util.new("ScrollingFrame", { Name = "List", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(10, 66), Size = UDim2.new(1, -20, 1, -76), AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(), ScrollBarThickness = 6, ZIndex = 31, Parent = giftPane }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local empty = Text.new({ text = "No other players here yet", size = 22, fill = "muted", name = "Empty", zindex = 31 })
			empty.AnchorPoint = Vector2.new(0.5, 0.5)
			empty.Position = UDim2.fromScale(0.5, 0.5)
			empty.Parent = giftPane
			State.changed("luck"):Connect(function()
				if Window.current == "store" then
					render()
				end
			end)
			State.changed("starter"):Connect(function()
				if Window.current == "store" then
					render()
				end
			end)
		end,
		onOpen = function(_, opts)
			closeGift()
			render(opts.section)
			ScrollGrid.refresh(grid)
		end,
	})
	local _ = Sound
end

return Store
