-- ====================================================================================================
-- TEXT: the game's chunky outlined text (web: gradient fill + thin ink outline + ink drop).
-- Roblox build: a transparent Frame holding two TextLabels:
--   "Drop" (ink, offset down)  +  "Fill" (UIGradient fill + UIStroke ink outline, Contextual mode)
--
--   local t = Text.new({ text = "Shop", size = 56, fill = "gold", name = "Title" })
--   t.Parent = someFrame;  Text.set(t, "New text");  Text.fill(t, "green")
-- Options: text, size (px), fill (Theme.TextFills key or {top, mid, bottom} hex), align ("center"|"left"|"right"),
--          wrap (bool), w / h (fixed box; otherwise the label sizes itself), name, zindex, rich (RichText)
-- ====================================================================================================
local Theme = require(script.Parent.Parent.Config.Theme)
local Util = require(script.Parent.Parent.Core.Util)

local Text = {}

local ALIGN = { center = Enum.TextXAlignment.Center, left = Enum.TextXAlignment.Left, right = Enum.TextXAlignment.Right }

local function gradientFor(fill: any): ColorSequence
	local f = typeof(fill) == "table" and fill or Theme.TextFills[fill or "white"] or Theme.TextFills.white
	return ColorSequence.new({
		ColorSequenceKeypoint.new(0, Color3.fromHex(f[1])),
		ColorSequenceKeypoint.new(0.5, Color3.fromHex(f[2])),
		ColorSequenceKeypoint.new(1, Color3.fromHex(f[3])),
	})
end

local function makeLabel(o, name: string, isDrop: boolean): TextLabel
	local size = o.size or 32
	local fixed = o.w ~= nil
	local lbl = Util.new("TextLabel", {
		Name = name,
		BackgroundTransparency = 1,
		FontFace = o.font or Theme.Font,
		Text = o.text or "",
		TextSize = size,
		RichText = o.rich or false,
		TextWrapped = o.wrap or false,
		TextXAlignment = ALIGN[o.align or "center"],
		TextYAlignment = Enum.TextYAlignment.Center,
		TextColor3 = isDrop and Theme.Ink or Color3.new(1, 1, 1),
		Size = fixed and UDim2.fromScale(1, 1) or UDim2.fromOffset(0, 0),
		AutomaticSize = fixed and Enum.AutomaticSize.None or Enum.AutomaticSize.XY,
		LineHeight = o.lineHeight or 1,
		ZIndex = (o.zindex or 1) + (isDrop and 0 or 1),
	})
	local stroke = math.min(Theme.TextStrokeMax, size * Theme.TextStrokeRatio)
	Util.new("UIStroke", { Color = Theme.Ink, Thickness = stroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual, LineJoinMode = Enum.LineJoinMode.Round, Parent = lbl })
	if isDrop then
		local drop = math.min(Theme.TextDropMax, size * Theme.TextDropRatio)
		lbl.Position = UDim2.fromOffset(0, drop)
	else
		Util.new("UIGradient", { Name = "FillGradient", Color = gradientFor(o.fill), Rotation = 90, Parent = lbl })
	end
	return lbl
end

function Text.new(o: { [string]: any }): Frame
	local fixed = o.w ~= nil
	local box = Util.new("Frame", {
		Name = o.name or "Text",
		BackgroundTransparency = 1,
		Size = fixed and UDim2.fromOffset(o.w, o.h or (o.size or 32) * 1.25) or UDim2.fromOffset(0, 0),
		AutomaticSize = fixed and Enum.AutomaticSize.None or Enum.AutomaticSize.XY,
		ZIndex = o.zindex or 1,
	})
	local drop = makeLabel(o, "Drop", true)
	local fill = makeLabel(o, "Fill", false)
	if not fixed then
		-- the box sizes itself from Fill; Drop copies Fill's size each time the text changes
		drop.AutomaticSize = Enum.AutomaticSize.None
		drop.Size = UDim2.fromScale(1, 1)
	end
	drop.Parent = box
	fill.Parent = box
	return box
end

function Text.set(box: Instance, text: string)
	for _, n in { "Fill", "Drop" } do
		local l = box:FindFirstChild(n) :: TextLabel?
		if l and l.Text ~= text then
			l.Text = text
		end
	end
end

function Text.get(box: Instance): string
	local l = box:FindFirstChild("Fill") :: TextLabel?
	return l and l.Text or ""
end

function Text.fill(box: Instance, fill: any)
	local l = box:FindFirstChild("Fill")
	local g = l and l:FindFirstChild("FillGradient") :: UIGradient?
	if g then
		g.Color = gradientFor(fill)
	end
end

-- fade the whole text (0 = visible, 1 = hidden)
function Text.transparency(box: Instance, t: number)
	for _, n in { "Fill", "Drop" } do
		local l = box:FindFirstChild(n) :: TextLabel?
		if l then
			l.TextTransparency = t
			local s = l:FindFirstChildOfClass("UIStroke")
			if s then
				s.Transparency = t
			end
		end
	end
end

return Text
