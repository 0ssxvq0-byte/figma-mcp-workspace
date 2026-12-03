-- ====================================================================================================
-- STAGE: the ScreenGuis and the 1920x1080 coordinate system.
-- Everything in this UI is laid out in "reference pixels" of a 1920x1080 screen (the concept's numbers).
-- Each layer is a ScreenGui with a root Frame "Stage" whose UIScale = min(screenW/1920, screenH/1080).
-- The Stage frame always covers the WHOLE screen (in reference pixels), so on wider/taller screens there is
-- extra room, and HUD items stay glued to their nearest edge (Stage.place picks the anchor for you).
--
-- Layers (DisplayOrder): HUD 10, Windows 20, Overlays 30 (hatch, card view, dialogs), Toasts 40, Tutorial 50, FX 60
--   local hud = Stage.layer("HUD")              -> the Stage Frame of that layer
--   Stage.place(obj, { x = 20, y = 20, w = 74, h = 74 })        -- rect measured on the 1920x1080 concept
--   Stage.place(obj, rect, "center")                            -- force an anchor: "tl","t","tr","l","center","r","bl","b","br"
-- ====================================================================================================
local Players = game:GetService("Players")
local Util = require(script.Parent.Parent.Core.Util)

local Stage = {}
Stage.W, Stage.H = 1920, 1080
Stage.Scale = 1
Stage.layers = {} :: { [string]: Frame }

local ORDER = { HUD = 10, Windows = 20, Overlays = 30, Toasts = 40, Tutorial = 50, FX = 60 }

local function playerGui(): PlayerGui
	return Players.LocalPlayer:WaitForChild("PlayerGui") :: PlayerGui
end

function Stage.init()
	local pg = playerGui()
	for name, order in ORDER do
		local gui = Util.new("ScreenGui", {
			Name = "TerrariumUI_" .. name,
			DisplayOrder = order,
			IgnoreGuiInset = true,
			ResetOnSpawn = false,
			ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
			ScreenInsets = Enum.ScreenInsets.None,
			Parent = pg,
		})
		local root = Util.new("Frame", { Name = "Stage", BackgroundTransparency = 1, Parent = gui })
		Util.new("UIScale", { Name = "StageScale", Parent = root })
		Stage.layers[name] = root
	end
	local function fit()
		local cam = workspace.CurrentCamera
		local v = cam and cam.ViewportSize or Vector2.new(1920, 1080)
		local s = math.min(v.X / Stage.W, v.Y / Stage.H)
		Stage.Scale = s
		for _, root in Stage.layers do
			(root:FindFirstChild("StageScale") :: UIScale).Scale = s
			root.Size = UDim2.fromOffset(v.X / s, v.Y / s)
		end
	end
	fit()
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(fit)
end

function Stage.layer(name: string): Frame
	return Stage.layers[name]
end

-- anchor from where the rect sits on the 1920x1080 reference
local function autoAnchor(r): (number, number)
	local cx, cy = r.x + r.w / 2, r.y + r.h / 2
	local ax = cx < Stage.W * 0.34 and 0 or (cx > Stage.W * 0.66 and 1 or 0.5)
	local ay = cy < Stage.H * 0.34 and 0 or (cy > Stage.H * 0.66 and 1 or 0.5)
	return ax, ay
end

local NAMED = { tl = { 0, 0 }, t = { 0.5, 0 }, tr = { 1, 0 }, l = { 0, 0.5 }, center = { 0.5, 0.5 }, r = { 1, 0.5 }, bl = { 0, 1 }, b = { 0.5, 1 }, br = { 1, 1 } }

-- position + size a GuiObject from a reference rect, glued to the nearest screen edge(s)
function Stage.place(obj: GuiObject, r: { x: number, y: number, w: number, h: number }, anchor: string?)
	local ax, ay
	if anchor then
		ax, ay = NAMED[anchor][1], NAMED[anchor][2]
	else
		ax, ay = autoAnchor(r)
	end
	-- the point of the rect that matches the anchor, expressed relative to that screen edge
	local px = r.x + r.w * ax - Stage.W * ax
	local py = r.y + r.h * ay - Stage.H * ay
	obj.AnchorPoint = Vector2.new(ax, ay)
	obj.Position = UDim2.new(ax, px, ay, py)
	obj.Size = UDim2.fromOffset(r.w, r.h)
end

-- screen point (pixels) -> stage reference point
function Stage.toRef(p: Vector2): Vector2
	return p / Stage.Scale
end

-- the reference-space centre of any GuiObject (handy for particles / fly-to effects)
function Stage.centerOf(obj: GuiObject, layer: string?): Vector2
	local root = Stage.layers[layer or "FX"]
	local c = obj.AbsolutePosition + obj.AbsoluteSize / 2 - root.AbsolutePosition
	return c / Stage.Scale
end

return Stage
