-- ====================================================================================================
-- WIDGETS: the small pieces. All return a Frame you parent yourself.
--   Widgets.bar({ size, fill = "green"|"gold"|..., value = 0..1, left = "Bioactivity", right = "0 / 100", textSize })
--       Widgets.setBar(bar, 0.5, "50 / 100")
--   Widgets.chip({ icon = "coin", text = "1.2K", textSize = 22, fill = "gold" })     dark rounded tag with icon + text
--   Widgets.pill({ text = "LEGENDARY", rarity = "legendary" })                       rarity pill
--   Widgets.panel({ size, color = "#000000", transparency = .78, corner = 12 })       inset dark box (rows, cards)
--   Widgets.badge("!")                                                               red round alert badge
--   Widgets.toggle({ on = true, onChange = fn })                                     switch
--   Widgets.slider({ value = 70, min = 0, max = 100, width = 260, onChange = fn })   slider with knob
--   Widgets.input({ placeholder = "Enter code", width = 400 })                       text box
-- ====================================================================================================
local UserInputService = game:GetService("UserInputService")
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)
local Sound = require(script.Parent.Parent.Core.Sound)
local Text = require(script.Parent.Text)

local Widgets = {}

local BAR_FILLS = {
	green = { "#c8ff6a", "#6ada12", "#3f9a0e" },
	gold = { "#fff3a0", "#ffc10a", "#e08a00" },
	blue = { "#a8e8ff", "#16a0f7", "#0d6fdd" },
	purple = { "#f1d0ff", "#b133fa", "#7818e2" },
	red = { "#ffb3a6", "#f5173f", "#c40b2c" },
}

function Widgets.bar(o: { [string]: any }): Frame
	local h = o.height or 40
	local bar = Util.new("Frame", {
		Name = o.name or "Bar",
		Size = o.size or UDim2.fromOffset(400, h),
		BackgroundColor3 = Color3.fromHex(o.track or "#d8dcd2"),
		ClipsDescendants = false,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 9) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#ffffff", "#c8ccc0" }) }),
	})
	Util.new("Frame", { Name = "Drop", BackgroundColor3 = Theme.Ink, Size = UDim2.fromScale(1, 1), Position = UDim2.fromOffset(0, 3), ZIndex = 0, Parent = bar }, { Util.new("UICorner", { CornerRadius = UDim.new(0, 9) }) })
	local f = BAR_FILLS[o.fill or "green"] or BAR_FILLS.green
	local fill = Util.new("Frame", {
		Name = "Fill",
		BackgroundColor3 = Color3.new(1, 1, 1),
		Size = UDim2.fromScale(Util.clamp(o.value or 0, 0, 1), 1),
		ZIndex = 2,
		Parent = bar,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 7) }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ f[1], f[2], f[3] }) }),
	})
	Util.new("Frame", { Name = "Gloss", BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.6, Size = UDim2.new(1, -8, 0.28, 0), Position = UDim2.fromOffset(4, 3), ZIndex = 3, Parent = fill }, { Util.new("UICorner", { CornerRadius = UDim.new(0, 4) }) })
	local ts = o.textSize or math.floor(h * 0.62)
	if o.left then
		local l = Text.new({ text = o.left, size = ts, name = "Left", zindex = 5 })
		l.AnchorPoint = Vector2.new(0, 0.5)
		l.Position = UDim2.new(0, 12, 0.5, 0)
		l.Parent = bar
	end
	if o.right then
		local r = Text.new({ text = o.right, size = ts, name = "Right", zindex = 5 })
		r.AnchorPoint = Vector2.new(1, 0.5)
		r.Position = UDim2.new(1, -12, 0.5, 0)
		r.Parent = bar
	end
	return bar
end

function Widgets.setBar(bar: Instance, value: number, right: string?, left: string?)
	local fill = bar:FindFirstChild("Fill") :: Frame?
	if fill then
		Anim.to(fill, 0.42, { Size = UDim2.fromScale(Util.clamp(value, 0, 1), 1) }, "out")
	end
	if right and bar:FindFirstChild("Right") then
		Text.set((bar :: any).Right, right)
	end
	if left and bar:FindFirstChild("Left") then
		Text.set((bar :: any).Left, left)
	end
end

function Widgets.chip(o: { [string]: any }): Frame
	local chip = Util.new("Frame", {
		Name = o.name or "Chip",
		BackgroundColor3 = Color3.fromHex(o.bg or "#0a0f1e"),
		BackgroundTransparency = o.bgTransparency or 0.6,
		AutomaticSize = Enum.AutomaticSize.XY,
		Size = UDim2.fromOffset(0, o.height or 34),
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 8) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIPadding", { PaddingLeft = UDim.new(0, o.icon and 6 or 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 2), PaddingBottom = UDim.new(0, 3) }),
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	if o.icon then
		Assets.image(o.icon, { Name = "Icon", Size = UDim2.fromOffset(o.iconSize or 26, o.iconSize or 26), LayoutOrder = 0, Parent = chip })
	end
	local t = Text.new({ text = o.text or "", size = o.textSize or 22, fill = o.fill or "white", name = "Label" })
	t.LayoutOrder = 1
	t.Parent = chip
	return chip
end

local PILL = {
	common = { "#fbf9f2", "#cfc9b6" },
	uncommon = { "#b6dfa6", "#6fa85d" },
	rare = { "#95c6f2", "#4a86c0" },
	epic = { "#cba0f2", "#8957c0" },
	legendary = { "#f7cf72", "#c98a24" },
	mythic = { "#f59090", "#c04040" },
	dark = { "#3b4a6a", "#1a2338" },
}

function Widgets.pill(o: { [string]: any }): Frame
	local c = PILL[o.rarity or "dark"] or PILL.dark
	local pill = Util.new("Frame", {
		Name = o.name or "Pill",
		BackgroundColor3 = Color3.new(1, 1, 1),
		AutomaticSize = Enum.AutomaticSize.XY,
		Size = UDim2.fromOffset(0, 0),
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 6) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ c[1], c[2] }) }),
		Util.new("UIPadding", { PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 1), PaddingBottom = UDim.new(0, 3) }),
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	if o.icon then
		Assets.image(o.icon, { Name = "Icon", Size = UDim2.fromOffset(24, 24), Parent = pill })
	end
	local t = Text.new({ text = o.text or "", size = o.textSize or 22, name = "Label" })
	t.LayoutOrder = 1
	t.Parent = pill
	return pill
end

function Widgets.panel(o: { [string]: any }): Frame
	return Util.new("Frame", {
		Name = o.name or "Box",
		Size = o.size or UDim2.fromScale(1, 1),
		Position = o.position or UDim2.new(),
		BackgroundColor3 = Color3.fromHex(o.color or "#000000"),
		BackgroundTransparency = o.transparency or 0.78,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, o.corner or 12) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = o.stroke or 3, Transparency = o.strokeTransparency or 0, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
	})
end

function Widgets.badge(text: string?, size: number?): Frame
	local px = size or 48
	local b = Util.new("Frame", {
		Name = "Badge",
		Size = UDim2.fromOffset(px, px),
		BackgroundColor3 = Color3.new(1, 1, 1),
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#ff6a78", "#e0202f", "#a8101c" }) }),
	})
	local t = Text.new({ text = text or "!", size = math.floor(px * 0.7), name = "Label", zindex = 3 })
	t.AnchorPoint = Vector2.new(0.5, 0.5)
	t.Position = UDim2.fromScale(0.5, 0.5)
	t.Parent = b
	-- gentle bounce, like the web badge
	Anim.loop(Anim.scale(b), 0.7, { Scale = 1.1 }, "inout")
	return b
end

function Widgets.toggle(o: { [string]: any }): Frame
	local on = o.on and true or false
	local w, h = o.width or 92, o.height or 44
	local root = Util.new("Frame", { Name = o.name or "Toggle", Size = UDim2.fromOffset(w, h), BackgroundColor3 = Color3.new(1, 1, 1) }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
		Util.new("UIGradient", { Name = "Track", Rotation = 90, Color = Util.seq(on and { "#b8f82e", "#2ea60c" } or { "#5a6158", "#3a4038" }) }),
	})
	local knob = Util.new("Frame", {
		Name = "Knob",
		Size = UDim2.fromOffset(h - 10, h - 10),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = on and UDim2.new(1, -(h - 5), 0.5, 0) or UDim2.new(0, 5, 0.5, 0),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 2,
		Parent = root,
	}, { Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }), Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5 }) })
	local hit = Util.new("TextButton", { Name = "Hit", Text = "", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 5, Parent = root })
	local function draw()
		Anim.to(knob, 0.22, { Position = on and UDim2.new(1, -(h - 5), 0.5, 0) or UDim2.new(0, 5, 0.5, 0) }, "back")
		;(root :: any).Track.Color = Util.seq(on and { "#b8f82e", "#2ea60c" } or { "#5a6158", "#3a4038" })
	end
	hit.Activated:Connect(function()
		on = not on
		Sound.play("tick")
		draw()
		if o.onChange then
			task.spawn(o.onChange, on)
		end
	end)
	root:SetAttribute("On", on)
	return root
end

function Widgets.slider(o: { [string]: any }): Frame
	local min, max = o.min or 0, o.max or 100
	local value = o.value or min
	local w = o.width or 260
	local root = Util.new("Frame", { Name = o.name or "Slider", Size = UDim2.fromOffset(w, 34), BackgroundTransparency = 1 })
	local track = Util.new("Frame", { Name = "Track", Size = UDim2.new(1, 0, 0, 14), AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromScale(0, 0.5), BackgroundColor3 = Color3.fromHex("#0a1410"), BackgroundTransparency = 0.3, Parent = root }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5 }),
	})
	local fill = Util.new("Frame", { Name = "Fill", Size = UDim2.fromScale((value - min) / (max - min), 1), BackgroundColor3 = Color3.new(1, 1, 1), Parent = track }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#c8ff6a", "#4fae10" }) }),
	})
	local knob = Util.new("Frame", { Name = "Knob", Size = UDim2.fromOffset(30, 30), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale((value - min) / (max - min), 0.5), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 3, Parent = track }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
	})
	local hit = Util.new("TextButton", { Name = "Hit", Text = "", BackgroundTransparency = 1, Size = UDim2.new(1, 20, 1, 10), Position = UDim2.fromOffset(-10, -5), ZIndex = 6, Parent = root })
	local dragging = false
	local function setFromX(x: number)
		local k = Util.clamp((x - track.AbsolutePosition.X) / math.max(1, track.AbsoluteSize.X), 0, 1)
		local v = math.floor(min + k * (max - min) + 0.5)
		if v ~= value then
			value = v
			Sound.play("tick", { volume = 0.25 })
			if o.onChange then
				task.spawn(o.onChange, v)
			end
		end
		local kk = (value - min) / (max - min)
		fill.Size = UDim2.fromScale(kk, 1)
		knob.Position = UDim2.fromScale(kk, 0.5)
	end
	hit.MouseButton1Down:Connect(function(x)
		dragging = true
		setFromX(x)
	end)
	UserInputService.InputChanged:Connect(function(input)
		if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
			setFromX(input.Position.X)
		end
	end)
	UserInputService.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = false
		end
	end)
	return root
end

function Widgets.input(o: { [string]: any }): TextBox
	return Util.new("TextBox", {
		Name = o.name or "Input",
		Size = UDim2.fromOffset(o.width or 400, o.height or 50),
		BackgroundColor3 = Color3.fromHex("#f4f7fa"),
		PlaceholderText = o.placeholder or "",
		PlaceholderColor3 = Color3.fromHex("#8a9488"),
		Text = "",
		TextColor3 = Theme.Ink,
		FontFace = Theme.Font,
		TextSize = o.textSize or 24,
		ClearTextOnFocus = false,
		TextXAlignment = Enum.TextXAlignment.Left,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 8) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIPadding", { PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14) }),
	})
end

return Widgets
