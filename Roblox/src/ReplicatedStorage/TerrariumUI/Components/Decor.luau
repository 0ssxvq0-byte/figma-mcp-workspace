-- ====================================================================================================
-- DECOR: the decorations that sit around windows and HUD buttons.
--   Decor.vines(backFrame, frontFrame, key)  leafy vines (pre-rendered images from the concept), back + front layers
--   Decor.lights(windowFrame, w)            Christmas light string along the top edge + holly in both corners
--   Decor.snowFrame(windowFrame)            the user's ice border, 9-sliced over the frame (Snowfall + Christmas)
--   Decor.snowCap(button, variant)          snow cap on a HUD button: the TOP strip of the same ice border
--   Decor.buttonVines(button, "tab-shop")     the vines wrapped around one HUD button
--
-- Christmas lights in Roblox: each bulb = 3 ImageLabels (Glow halo, Glass tinted with ImageColor3, Detail = socket +
-- outline + highlight, untinted). One RenderStepped loop recolours every bulb along Theme.Xmas.cycle, each bulb a
-- quarter cycle behind its neighbour, so colour chases along the wire (web: animated SVG stop-colors).
-- ====================================================================================================
local RunService = game:GetService("RunService")
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)

local Decor = {}

-- ---- vines ----
-- key = which pre-rendered vine set (one per window size: "daily", "keeper", "hub", "edit", "settings", "admin")
function Decor.vines(backParent: GuiObject, frontParent: GuiObject, key: string)
	for _, layer in { { backParent, "Back" }, { frontParent, "Front" } } do
		local holder = Util.new("Frame", { Name = "Vines" .. layer[2], BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = layer[1].ZIndex, Parent = layer[1] })
		for _, t in Assets.tiles("Vines_" .. key .. "_" .. layer[2]) do
			Assets.image(t.key, {
				Name = t.key,
				ScaleType = Enum.ScaleType.Stretch,
				Position = UDim2.fromOffset(t.x, t.y),
				Size = UDim2.fromOffset(t.w, t.h),
				ZIndex = layer[1].ZIndex,
				Parent = holder,
			})
		end
		-- the web vines sway very slightly
		Anim.loop(holder, 2.5, { Position = UDim2.fromOffset(0, 1.5) }, "inout")
	end
end

-- ---- Christmas lights ----
local bulbs: { { glass: ImageLabel, glow: ImageLabel, phase: number } } = {}
local cycleConn: RBXScriptConnection? = nil

local function startCycle()
	if cycleConn then
		return
	end
	local cols = {}
	for i, h in Theme.Xmas.cycle do
		cols[i] = Color3.fromHex(h)
	end
	cycleConn = RunService.RenderStepped:Connect(function()
		local t = os.clock() / Theme.Xmas.cycleSeconds * Anim.Speed
		local n = #cols
		local i = 1
		while i <= #bulbs do
			local b = bulbs[i]
			if not b.glass.Parent then
				bulbs[i] = bulbs[#bulbs]
				bulbs[#bulbs] = nil
			else
				-- hold each colour for 70% of its slot, then blend to the next
				local x = ((t + b.phase) % 1) * n
				local a = math.floor(x)
				local f = x - a
				local k = f < 0.7 and 0 or (f - 0.7) / 0.3
				local c = cols[a + 1]:Lerp(cols[(a + 1) % n + 1], k)
				b.glass.ImageColor3 = c
				b.glow.ImageColor3 = c
				b.glow.ImageTransparency = 0.55 + 0.3 * (0.5 + 0.5 * math.sin(os.clock() * 3.5 + b.phase * 12))
				i += 1
			end
		end
	end)
end

function Decor.lights(win: GuiObject, w: number): Frame
	local layer = Util.new("Frame", { Name = "XmasLights", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 41, Parent = win })
	local x0, x1, y = 70, w - 70, -2
	local gap = Theme.Xmas.bulbGap
	local n = math.max(2, math.floor((x1 - x0) / gap + 0.5))
	local step = (x1 - x0) / n
	-- wire: one tiled image strip of little dips
	Assets.image("Xmas_WireSegment", {
		Name = "Wire",
		ScaleType = Enum.ScaleType.Tile,
		TileSize = UDim2.fromOffset(step, 16),
		Position = UDim2.fromOffset(x0, y - 4),
		Size = UDim2.fromOffset(x1 - x0, 16),
		ZIndex = 41,
		Parent = layer,
	})
	local S = Theme.Xmas.bulbSize
	for i = 0, n do
		local x = x0 + i * step
		local holder = Util.new("Frame", {
			Name = "Bulb_" .. i,
			BackgroundTransparency = 1,
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.fromOffset(x, y + 6),
			Size = UDim2.fromOffset(S, S),
			Rotation = (i % 2 == 0) and -10 or 10, -- bulbs stand up off the frame, leaning left/right in turn
			ZIndex = 42,
			Parent = layer,
		})
		local glow = Assets.image("Glow_Soft", { Name = "Glow", Size = UDim2.fromScale(1.9, 1.9), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.35), ImageTransparency = 0.6, ZIndex = 42, Parent = holder })
		-- the rendered bulb points DOWN (socket at the top), so flip it to stand up
		local glass = Assets.image("Xmas_BulbGlass", { Name = "Glass", Size = UDim2.fromScale(1, 1), Rotation = 180, ZIndex = 43, Parent = holder })
		Assets.image("Xmas_BulbDetail", { Name = "Detail", Size = UDim2.fromScale(1, 1), Rotation = 180, ZIndex = 44, Parent = holder })
		table.insert(bulbs, { glass = glass, glow = glow, phase = (i % 4) / 4 })
	end
	for _, side in { 0, 1 } do
		Assets.image("Xmas_Holly", {
			Name = side == 0 and "HollyLeft" or "HollyRight",
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(side == 0 and 38 or w - 38, -4),
			Size = UDim2.fromOffset(128, 84),
			ZIndex = 45,
			Parent = layer,
		})
	end
	startCycle()
	return layer
end

-- ---- snow frame ----
function Decor.snowFrame(win: GuiObject): ImageLabel
	return Assets.image("snowframe", {
		Name = "SnowFrame",
		ScaleType = Enum.ScaleType.Slice,
		SliceCenter = Theme.SnowFrameSlice,
		SliceScale = 1,
		Position = UDim2.fromOffset(-26, -26),
		Size = UDim2.new(1, 52, 1, 52),
		ZIndex = 38,
		Parent = win,
	})
end

-- snow cap on a HUD button. `variant` picks a different stretch of the border's top edge (so caps differ):
-- the cap is the snowframe's top strip shown through ImageRectOffset/ImageRectSize, mirrored on odd variants.
local CAP_VARIANTS = { { l = 150, r = 70, h = 34 }, { l = 260, r = 120, h = 38 }, { l = 90, r = 230, h = 35 }, { l = 330, r = 80, h = 33 } }
function Decor.snowCap(button: GuiObject, variant: number): Frame
	local v = CAP_VARIANTS[(variant - 1) % #CAP_VARIANTS + 1]
	local cap = Util.new("Frame", { Name = "SnowCap", BackgroundTransparency = 1, Position = UDim2.fromOffset(-12, -16), Size = UDim2.new(1, 24, 0, v.h), ZIndex = 30, Parent = button })
	-- left end, stretched middle, right end (3 ImageLabels = a horizontal 3-slice of the border's top strip)
	local function piece(name: string, x0: number, x1: number, pos: UDim2, size: UDim2)
		local img = Assets.image("snowframe", { Name = name, ScaleType = Enum.ScaleType.Stretch, Position = pos, Size = size, ZIndex = 30, Parent = cap })
		img.ImageRectOffset = Vector2.new(x0, 0)
		img.ImageRectSize = Vector2.new(x1 - x0, 60)
		return img
	end
	local lw, rw = v.l * 0.6, v.r * 0.6
	piece("Left", 0, v.l, UDim2.fromOffset(0, 0), UDim2.new(0, lw, 1, 0))
	piece("Middle", v.l, 743 - v.r, UDim2.fromOffset(lw, 0), UDim2.new(1, -(lw + rw), 1, 0))
	piece("Right", 743 - v.r, 743, UDim2.new(1, -rw, 0, 0), UDim2.new(0, rw, 1, 0))
	if variant % 2 == 0 then
		-- mirror: swap ends (ImageLabels cannot flip, so mirror by swapping which source columns go where)
		local l, r = cap:FindFirstChild("Left") :: ImageLabel, cap:FindFirstChild("Right") :: ImageLabel
		l.Size, r.Size = UDim2.new(0, rw, 1, 0), UDim2.new(0, lw, 1, 0)
		r.Position = UDim2.new(1, -lw, 0, 0)
	end
	return cap
end

-- the vines wrapped around one HUD button. The concept's full-screen HUD vine layer was cut into pieces and each
-- piece was assigned to the nearest HUD button (tools/roblox/package.py), with x/y relative to that button,
-- so the vines move with their button on any screen shape.
function Decor.buttonVines(button: GuiObject, id: string)
	for _, layerName in { "Back", "Front" } do
		local tiles = Assets.tiles("HudVines_" .. id .. "_" .. layerName)
		if tiles[1] and tiles[1].w > 0 then
			local layer = Util.new("Frame", { Name = "Vines" .. layerName, BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = layerName == "Back" and 0 or 30, Parent = button })
			for _, t in tiles do
				Assets.image(t.key, { Name = t.key, ScaleType = Enum.ScaleType.Stretch, Position = UDim2.fromOffset(t.x, t.y), Size = UDim2.fromOffset(t.w, t.h), ZIndex = layer.ZIndex, Parent = layer })
			end
		end
	end
end

return Decor
