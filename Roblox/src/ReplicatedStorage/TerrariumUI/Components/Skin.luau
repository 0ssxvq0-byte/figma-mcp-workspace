-- ====================================================================================================
-- SKIN: the faceted candy surface under every button, tile, header and card (web: .skin).
-- Roblox build, back to front, inside a transparent "Skin_<name>" Frame:
--   Drop     ink Frame 3px lower                      (web: box-shadow 0 3px 0 ink)
--   Body     Frame + UIGradient c1>c2>c3 + UICorner + UIStroke ink 3px (Border)
--     Facets   ImageLabel "Skin_Facets" stretched     (web: the two diagonal ::before band gradients, pre-rendered)
--     Gloss    white top highlight (transparency gradient)
--     Shade    dark bottom band (transparency gradient)   (web: inset 0 -6px 0 rgba(0,0,0,.24))
--     Rim      inner 2.5px light line (UIStroke)          (web: inset 0 0 0 2.5px rgba(255,255,255,.38))
--     Shine    ImageLabel "Shine_Strip" swept across on hover (Anim.shine)
--     Content  put your text / icons here
--
--   local s = Skin.new({ skin = "green", size = UDim2.fromOffset(240, 72), name = "Buy" })
--   s.Body.Content  -> add children;   Skin.recolor(s, "gray");   Skin.disabled(s, true)
-- ====================================================================================================
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)

local Skin = {}

-- skin = a Theme.Skins name, or a table { c1 = "#hex", c2 = "#hex", c3 = "#hex" } for one-off colours (Store cards)
local function colors(skin: any, desat: boolean?): ColorSequence
	local s = typeof(skin) == "table" and skin or Theme.Skins[skin] or Theme.Skins.green
	local function c(h: string): Color3
		local col = Color3.fromHex(h)
		if desat then
			local l = col.R * 0.299 + col.G * 0.587 + col.B * 0.114
			col = col:Lerp(Color3.new(l, l, l), 0.75)
			col = Color3.new(col.R * 0.85, col.G * 0.85, col.B * 0.85)
		end
		return col
	end
	return ColorSequence.new({
		ColorSequenceKeypoint.new(0, c(s.c1)),
		ColorSequenceKeypoint.new(0.48, c(s.c2)),
		ColorSequenceKeypoint.new(1, c(s.c3)),
	})
end
Skin.colors = colors

function Skin.new(o: { [string]: any }): Frame
	local r = o.corner or Theme.SkinCorner
	local root = Util.new("Frame", {
		Name = o.name or ("Skin_" .. (typeof(o.skin) == "string" and o.skin or "custom")),
		BackgroundTransparency = 1,
		Size = o.size or UDim2.fromOffset(200, 64),
		Position = o.position or UDim2.new(),
		AnchorPoint = o.anchor or Vector2.zero,
		ZIndex = o.zindex or 1,
	})
	if typeof(o.skin) ~= "table" then
		root:SetAttribute("Skin", o.skin or "green")
	end
	local z = o.zindex or 1
	if not o.noDrop then
		Util.new("Frame", {
			Name = "Drop",
			BackgroundColor3 = Theme.Ink,
			Size = UDim2.fromScale(1, 1),
			Position = UDim2.fromOffset(0, o.drop or Theme.SkinDrop),
			ZIndex = z,
			Parent = root,
		}, { Util.new("UICorner", { CornerRadius = UDim.new(0, r) }) })
	end
	local body = Util.new("Frame", {
		Name = "Body",
		BackgroundColor3 = Color3.new(1, 1, 1),
		Size = UDim2.fromScale(1, 1),
		ClipsDescendants = true,
		ZIndex = z + 1,
		Parent = root,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, r) }),
		Util.new("UIGradient", { Name = "SkinGradient", Color = colors(o.skin or "green"), Rotation = Theme.SkinRotation }),
		Util.new("UIStroke", { Name = "Outline", Color = Theme.Ink, Thickness = o.stroke or Theme.SkinStroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
	})
	local facets = Assets.image("Skin_Facets", { Name = "Facets", Size = UDim2.fromScale(1, 1), ScaleType = Enum.ScaleType.Stretch, ZIndex = z + 2, Parent = body })
	Util.new("UICorner", { CornerRadius = UDim.new(0, r), Parent = facets })
	Util.new("Frame", {
		Name = "Gloss",
		BackgroundColor3 = Color3.new(1, 1, 1),
		Size = UDim2.fromScale(1, 1),
		ZIndex = z + 3,
		Parent = body,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, r) }),
		Util.new("UIGradient", { Rotation = 90, Transparency = Util.nseq({ { 0, 0.8 }, { 0.38, 0.96 }, { 0.52, 1 }, { 1, 1 } }) }),
	})
	Util.new("Frame", {
		Name = "Shade",
		BackgroundColor3 = Color3.new(0, 0, 0),
		Size = UDim2.fromScale(1, 1),
		ZIndex = z + 3,
		Parent = body,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, r) }),
		Util.new("UIGradient", { Rotation = 90, Transparency = Util.nseq({ { 0, 1 }, { 0.82, 1 }, { 0.83, 0.78 }, { 1, 0.74 } }) }),
	})
	local s = typeof(o.skin) == "table" and o.skin or Theme.Skins[o.skin or "green"] or Theme.Skins.green
	Util.new("Frame", {
		Name = "Rim",
		BackgroundTransparency = 1,
		Size = UDim2.new(1, -5, 1, -5),
		Position = UDim2.fromOffset(2.5, 2.5),
		ZIndex = z + 4,
		Parent = body,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, math.max(2, r - 3)) }),
		Util.new("UIStroke", { Color = Color3.new(1, 1, 1), Transparency = o.rim or s.rim or 0.62, Thickness = 2 }),
	})
	local shine = Assets.image("Shine_Strip", { Name = "Shine", Size = UDim2.new(0.3, 0, 1.4, 0), Position = UDim2.fromScale(-0.4, -0.2), ScaleType = Enum.ScaleType.Stretch, ImageTransparency = 1, Rotation = 18, ZIndex = z + 6, Parent = body })
	local _ = shine
	Util.new("Frame", { Name = "Content", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = z + 5, Parent = body })
	return root
end

function Skin.recolor(root: Instance, skin: string)
	root:SetAttribute("Skin", skin)
	local g = root:FindFirstChild("Body") and (root :: any).Body:FindFirstChild("SkinGradient")
	if g then
		g.Color = colors(skin, root:GetAttribute("Disabled") == true)
	end
end

function Skin.disabled(root: Instance, on: boolean)
	root:SetAttribute("Disabled", on)
	local g = root:FindFirstChild("Body") and (root :: any).Body:FindFirstChild("SkinGradient")
	if g then
		g.Color = colors(root:GetAttribute("Skin") or "green", on)
	end
end

function Skin.content(root: Instance): Frame
	return (root :: any).Body.Content
end

return Skin
