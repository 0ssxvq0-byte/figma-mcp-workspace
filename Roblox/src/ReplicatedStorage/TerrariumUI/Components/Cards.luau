-- ====================================================================================================
-- CARDS: shared layouts used by several windows.
--   Cards.item({ name, sub, icon, price, currency = "coin"|"robux", affordable, onBuy, size, image = "Backdrop_x" })
--       Keeper's Shop / Store style card: title, sub line, art, price button (green if you can afford it, gray if not)
--   Cards.row({ icon, title, desc, level, max, price, affordable, onBuy, buttonText })
--       Upgrades style row: icon well, title + desc, level pips, price, Upgrade button
--   Cards.tabs({ { id, label }, ... }, onSelect, skinOn, skinOff) -> Frame with small tab buttons
--   Cards.divider(label) -> wooden-style section divider for long lists
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local Text = require(Root.Components.Text)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)

local Cards = {}

local CARD_BG = { "#2a4a34", "#1b3224" }

local function cardBox(name: string, size: UDim2): Frame
	local f = Util.new("Frame", { Name = name, Size = size, BackgroundColor3 = Color3.new(1, 1, 1) }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 12) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq(CARD_BG) }),
	})
	Util.new("Frame", { Name = "Rim", BackgroundTransparency = 1, Size = UDim2.new(1, -6, 1, -6), Position = UDim2.fromOffset(3, 3), Parent = f }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 9) }),
		Util.new("UIStroke", { Color = Color3.fromHex("#a0f080"), Transparency = 0.85, Thickness = 2 }),
	})
	return f
end
Cards.box = cardBox

function Cards.item(o: { [string]: any }): Frame
	local size = o.size or UDim2.fromOffset(354, 248)
	local f = cardBox("Item_" .. (o.id or o.name or "x"), size)
	local title = Text.new({ text = o.name or "", size = o.titleSize or 30, name = "Title", zindex = 3 })
	title.AnchorPoint = Vector2.new(0.5, 0)
	title.Position = UDim2.new(0.5, 0, 0, 8)
	title.Parent = f
	if o.sub then
		local sub = Text.new({ text = o.sub, size = 18, fill = o.subFill or "cream", name = "Sub", zindex = 3 })
		sub.AnchorPoint = Vector2.new(0.5, 0)
		sub.Position = UDim2.new(0.5, 0, 0, 44)
		sub.Parent = f
	end
	local art
	if o.image then
		art = Assets.image(o.image, { Name = "Art", ScaleType = Enum.ScaleType.Crop, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 4), Size = UDim2.fromOffset(110, 78), ZIndex = 3, Parent = f })
		Util.new("UICorner", { CornerRadius = UDim.new(0, 6), Parent = art })
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3, Parent = art })
	else
		art = Assets.image(o.icon, { Name = "Art", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0.5, 2), Size = UDim2.fromOffset(o.iconSize or 100, o.iconSize or 100), ZIndex = 3, Parent = f })
	end
	-- gentle idle float on the art
	Anim.loop(art, 1.6, { Position = art.Position + UDim2.fromOffset(0, -4) }, "inout")
	local buy = Button.new({
		name = "Buy",
		skin = o.affordable and "green" or "gray",
		size = UDim2.new(1, -28, 0, 46),
		position = UDim2.new(0, 14, 1, -60),
		icon = o.currency == "robux" and "robux_flat" or "coin",
		iconSize = 30,
		text = o.price or "",
		textSize = 28,
		disabled = o.soldOut,
		onClick = o.onBuy,
		zindex = 3,
	})
	buy.Parent = f
	return f
end

function Cards.row(o: { [string]: any }): Frame
	local f = cardBox("Row_" .. (o.id or o.title or "x"), o.size or UDim2.fromOffset(548, 172))
	local well = Util.new("Frame", { Name = "IconWell", Position = UDim2.fromOffset(16, 20), Size = UDim2.fromOffset(120, 120), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 2, Parent = f }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 10) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#3b4a6a", "#1a2338" }) }),
	})
	Assets.image(o.icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(92, 92), ZIndex = 3, Parent = well })
	local title = Text.new({ text = o.title or "", size = 34, align = "left", name = "Title", zindex = 3 })
	title.Position = UDim2.fromOffset(152, 14)
	title.Parent = f
	local desc = Text.new({ text = o.desc or "", size = 21, fill = "cream", name = "Desc", zindex = 3 })
	desc.Position = UDim2.fromOffset(152, 56)
	desc.Parent = f
	-- level pips
	local pips = Util.new("Frame", { Name = "Level", BackgroundTransparency = 1, Position = UDim2.fromOffset(152, 88), Size = UDim2.fromOffset(300, 14), ZIndex = 3, Parent = f }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 4) }),
	})
	for i = 1, o.max or 1 do
		Util.new("Frame", { Name = "Pip" .. i, Size = UDim2.fromOffset(20, 12), BackgroundColor3 = i <= (o.level or 0) and Color3.fromHex("#8ae712") or Color3.fromHex("#0d1712"), ZIndex = 3, Parent = pips }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 3) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2 }),
		})
	end
	local maxed = (o.level or 0) >= (o.max or 1)
	if not maxed then
		local price = Widgets.chip({ icon = "coin", text = o.price or "", textSize = 32, fill = "gold", name = "Price", bgTransparency = 1 })
		price.Position = UDim2.fromOffset(144, 112)
		price.ZIndex = 3
		price.Parent = f
		local st = price:FindFirstChildOfClass("UIStroke")
		if st then
			st.Enabled = false
		end
	end
	local btn = Button.new({ name = "Upgrade", skin = (not maxed and o.affordable) and "green" or "gray", size = UDim2.fromOffset(150, 52), position = UDim2.new(1, -166, 1, -66), text = maxed and "Maxed" or (o.buttonText or "Upgrade"), textSize = 28, disabled = maxed, onClick = o.onBuy, zindex = 3 })
	btn.Parent = f
	return f
end

function Cards.tabs(list: { { id: string, label: string } }, onSelect: (string) -> (), current: string?): Frame
	local bar = Util.new("Frame", { Name = "Tabs", BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 46) }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local buttons = {}
	local function paint(sel: string)
		for id, b in buttons do
			Button.setSkin(b, id == sel and "green" or "off")
		end
	end
	for i, t in list do
		local b = Button.new({ name = "Tab_" .. t.id, skin = "off", size = UDim2.fromOffset(t.width or 190, 44), text = t.label, textSize = 24, onClick = function()
			paint(t.id)
			onSelect(t.id)
		end })
		b.LayoutOrder = i
		b.Parent = bar
		buttons[t.id] = b
	end
	paint(current or list[1].id)
	return bar
end

function Cards.divider(label: string, width: number?): Frame
	local f = Util.new("Frame", { Name = "Divider_" .. label, BackgroundTransparency = 1, Size = UDim2.fromOffset(width or 1080, 40) }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	for i, side in { 1, 3 } do
		Util.new("Frame", { Name = "Line" .. i, Size = UDim2.fromOffset(260, 4), BackgroundColor3 = Color3.fromHex("#f6e7c2"), BorderSizePixel = 0, LayoutOrder = side, Parent = f }, {
			Util.new("UIGradient", { Transparency = Util.nseq(side == 1 and { { 0, 1 }, { 1, 0.3 } } or { { 0, 0.3 }, { 1, 1 } }) }),
		})
	end
	local t = Text.new({ text = label, size = 30, fill = "cream", name = "Label" })
	t.LayoutOrder = 2
	t.Parent = f
	return f
end

return Cards
