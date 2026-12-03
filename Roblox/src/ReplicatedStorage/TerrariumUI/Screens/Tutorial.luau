-- ====================================================================================================
-- TUTORIAL (web: src/js/20_tutorial.js). Steps are data: Content.Tutorial. Kinds:
--   card   a themed card in the middle (welcome / finish) with buttons { label, action = next|skip|finish, skin }
--   world  the say-card at the top; the step finishes when YOUR world code calls UI.tutorialWorldDone()
--          (e.g. the player picks up the first egg)
--   ui     spotlight a real UI element (target = "<Layer>/<path>", e.g. "HUD/Tile_Eggs"): 4 dark Frames around it,
--          a ring, a bobbing pointer and a speech card on `side`. Finishes when the player clicks the target.
-- Opening any window that is not in the step's `allow` list quietly ends the tour (toast "Tour closed").
-- Tour bar (bottom centre): medal with the step icon, "TOUR · STEP x OF y", title, checkpoint rail, red Skip.
-- Start: UI.startTutorial()  (the client starts it automatically when State.tutorialDone is false)
-- Done:  Net "TutorialDone" when finished or skipped.
-- ====================================================================================================
local RunService = game:GetService("RunService")
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Stage = require(Root.Components.Stage)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Window = require(Root.Components.Window)

local Tutorial = {}
Tutorial.on = false

local layer: Frame
local i = 0
local conns = {}
local stage: Instance? = nil
local dims = {}
local ring, pointer, bar
local watch: RBXScriptConnection? = nil

local function steps()
	return Content.Tutorial
end

local function resolve(path: string): GuiObject?
	local parts = string.split(path, "/")
	local node: Instance? = Stage.layer(parts[1])
	for k = 2, #parts do
		node = node and node:FindFirstChild(parts[k], k == #parts)
	end
	return node :: GuiObject?
end

local function clearStage()
	if stage then
		stage:Destroy()
		stage = nil
	end
	if watch then
		watch:Disconnect()
		watch = nil
	end
	for _, d in dims do
		d.Visible = false
	end
	ring.Visible = false
	pointer.Visible = false
end

-- the speech / step card (Welcome Back style: header strip + icon medal + text)
local function stepCard(s, withButtons: boolean): Frame
	local card = Util.new("Frame", { Name = "StepCard_" .. s.id, BackgroundTransparency = 1, Size = UDim2.fromOffset(560, withButtons and 300 or 220), ZIndex = 20, Parent = layer })
	local head = Skin.new({ skin = s.color or "green", name = "Header", size = UDim2.new(1, 0, 0, 70), corner = 12, zindex = 21 })
	head.Parent = card
	local ht = Text.new({ text = s.title, size = 36, name = "Title", zindex = 30 })
	ht.AnchorPoint = Vector2.new(0, 0.5)
	ht.Position = UDim2.new(0, 120, 0.5, 0)
	ht.Parent = Skin.content(head)
	local body = Util.new("Frame", { Name = "Body", BackgroundColor3 = Color3.fromHex("#1a3022"), Position = UDim2.fromOffset(0, 66), Size = UDim2.new(1, 0, 1, -66), ZIndex = 20, Parent = card }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 12) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5 }),
	})
	local medal = Util.new("Frame", { Name = "Medal", BackgroundColor3 = Color3.new(1, 1, 1), Position = UDim2.fromOffset(10, -26), Size = UDim2.fromOffset(96, 96), ZIndex = 32, Parent = card }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 4 }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#ffffff", "#dfe9f2", "#aebccc" }) }),
	})
	Assets.image(s.icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(66, 66), ZIndex = 33, Parent = medal })
	local spin = Assets.image("Ring_Dashed", { Name = "Ring", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(112, 112), ImageTransparency = 0.35, ZIndex = 31, Parent = medal })
	Anim.loop(spin, 9, { Rotation = 360 }, "linear")
	local tx = Text.new({ text = s.text, size = 25, fill = "cream", wrap = true, align = "left", w = 520, h = 110, name = "Text", zindex = 21 })
	tx.Position = UDim2.fromOffset(20, 26)
	tx.Parent = body
	if withButtons and s.buttons then
		local row = Util.new("Frame", { Name = "Buttons", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -16), Size = UDim2.new(1, -40, 0, 66), ZIndex = 21, Parent = body }, {
			Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 14) }),
		})
		for k, b in s.buttons do
			local btn = Button.new({ name = b.action, skin = b.skin, size = UDim2.fromOffset(220, 62), text = b.label, textSize = 30, zindex = 22, onClick = function()
				if b.action == "next" then
					Tutorial.go(i + 1)
				elseif b.action == "skip" then
					Tutorial.finish(true)
				else
					Tutorial.finish(false)
				end
			end })
			btn.LayoutOrder = k
			btn.Parent = row
		end
	end
	Anim.popIn(card, 0, 0.8)
	Sound.play("whoosh")
	return card
end

local function updateBar()
	local list = steps()
	local tasks = #list - 2
	local at = math.clamp(i - 1, 1, tasks)
	local s = list[i]
	bar.Frame.Visible = i > 1 and i < #list
	Text.set(bar.Chip, "TOUR \u{2022} STEP " .. at .. " OF " .. tasks)
	Text.set(bar.Title, s and s.title or "")
	Assets.set(bar.MedalIcon, s and s.icon or "star")
	Anim.pop(bar.MedalIcon, 0.3)
	local fill = (at - 1 + 0.5) / tasks
	Anim.to(bar.Fill, 0.7, { Size = UDim2.fromScale(fill, 1) }, "out")
	for k, node in bar.Nodes do
		local done = k < at
		local now = k == at
		node.BackgroundColor3 = done and Color3.fromHex("#8ae712") or now and Color3.fromHex("#fff3a8") or Color3.fromHex("#33403a")
		Anim.scale(node).Scale = now and 1.18 or 1
	end
end

local function spot(s)
	local target = resolve(s.target)
	if not target then
		warn("[TerrariumUI] tutorial target not found: " .. tostring(s.target))
		return
	end
	local card = stepCard(s, false)
	stage = card
	local root = layer
	-- every frame: size the 4 dim frames around the target, place the ring, pointer and card
	watch = RunService.RenderStepped:Connect(function()
		if not target.Parent then
			return
		end
		local sc = Stage.Scale
		local p = (target.AbsolutePosition - root.AbsolutePosition) / sc
		local sz = target.AbsoluteSize / sc
		local pad = 12
		local x, y, w, h = p.X - pad, p.Y - pad, sz.X + pad * 2, sz.Y + pad * 2
		local W, H = root.AbsoluteSize.X / sc, root.AbsoluteSize.Y / sc
		local function set(d: Frame, l: number, t: number, ww: number, hh: number)
			d.Visible = true
			d.Position = UDim2.fromOffset(l, t)
			d.Size = UDim2.fromOffset(math.max(0, ww), math.max(0, hh))
		end
		set(dims[1], 0, 0, W, y)
		set(dims[2], 0, y + h, W, H - y - h)
		set(dims[3], 0, y, x, h)
		set(dims[4], x + w, y, W - x - w, h)
		ring.Visible = true
		ring.Position = UDim2.fromOffset(x, y)
		ring.Size = UDim2.fromOffset(w, h)
		pointer.Visible = true
		pointer.Position = UDim2.fromOffset(x + w * 0.62, y + h * 0.66 + math.sin(os.clock() * 5) * 8)
		local cw, ch = card.AbsoluteSize.X / sc, card.AbsoluteSize.Y / sc
		local cx, cy
		if s.side == "left" then
			cx, cy = x - cw - 40, y + h / 2 - ch / 2
		elseif s.side == "right" then
			cx, cy = x + w + 40, y + h / 2 - ch / 2
		elseif s.side == "top" then
			cx, cy = x + w / 2 - cw / 2, y - ch - 40
		else
			cx, cy = x + w / 2 - cw / 2, y + h + 40
		end
		card.Position = UDim2.fromOffset(math.clamp(cx, 20, W - cw - 20), math.clamp(cy, 20, H - ch - 20))
	end)
	-- the click on the real target advances the tour (a transparent catcher over it, passes the click through)
	local hit = target:FindFirstChild("Hit", true) :: TextButton?
	if hit then
		table.insert(conns, hit.Activated:Connect(function()
			if Tutorial.on and steps()[i] == s then
				Tutorial.go(i + 1, 0.5)
			end
		end))
	end
end

function Tutorial.init(UI)
	Tutorial.UI = UI
	layer = Stage.layer("Tutorial")
	for k = 1, 4 do
		-- Active = true: the dark frames swallow clicks, only the lit target can be pressed
		dims[k] = Util.new("Frame", { Name = "Dim" .. k, Active = true, BackgroundColor3 = Color3.fromHex("#05080f"), BackgroundTransparency = 0.4, BorderSizePixel = 0, Visible = false, ZIndex = 1, Parent = layer })
	end
	ring = Util.new("Frame", { Name = "SpotRing", BackgroundTransparency = 1, Visible = false, ZIndex = 2, Parent = layer }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 16) }),
		Util.new("UIStroke", { Color = Color3.fromHex("#fff3a0"), Thickness = 4 }),
	})
	pointer = Assets.image("Tutorial_Pointer", { Name = "Pointer", Size = UDim2.fromOffset(64, 74), Visible = false, ZIndex = 40, Parent = layer })
	-- tour bar
	local b = Util.new("Frame", { Name = "TourBar", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -104), Size = UDim2.fromOffset(700, 96), BackgroundColor3 = Color3.new(1, 1, 1), Visible = false, ZIndex = 30, Parent = layer }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 22) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 4 }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#2c4a35", "#1a2f22", "#13241a" }) }),
	})
	local medal = Util.new("Frame", { Name = "Medal", AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, -34, 0.5, 0), Size = UDim2.fromOffset(92, 92), Rotation = -6, BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 32, Parent = b }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 4 }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#fff8d0", "#ffd54a", "#d9961a" }) }),
	})
	local mring = Assets.image("Ring_Dashed", { Name = "Ring", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(104, 104), ImageColor3 = Color3.fromHex("#fff0a0"), ImageTransparency = 0.3, ZIndex = 31, Parent = medal })
	Anim.loop(mring, 10, { Rotation = 360 }, "linear")
	local micon = Assets.image("star", { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(58, 58), ZIndex = 33, Parent = medal })
	local chip = Text.new({ text = "TOUR", size = 16, fill = "yellow", name = "Chip", zindex = 31 })
	chip.Position = UDim2.fromOffset(76, 10)
	chip.Parent = b
	local title = Text.new({ text = "", size = 26, name = "Title", zindex = 31 })
	title.Position = UDim2.fromOffset(300, 8)
	title.Parent = b
	local rail = Util.new("Frame", { Name = "Rail", Position = UDim2.fromOffset(78, 56), Size = UDim2.fromOffset(300, 16), BackgroundColor3 = Color3.fromHex("#0a120d"), ZIndex = 31, Parent = b }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
	})
	local fill = Util.new("Frame", { Name = "Fill", Size = UDim2.fromScale(0, 1), BackgroundColor3 = Color3.new(1, 1, 1), ZIndex = 32, Parent = rail }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#d8ff7a", "#8ae712", "#4fae10" }) }),
	})
	local nodes = {}
	local tasks = #Content.Tutorial - 2
	for k = 1, tasks do
		local n = Util.new("Frame", { Name = "Checkpoint" .. k, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(k / tasks, -11, 0.5, 0), Size = UDim2.fromOffset(30, 30), BackgroundColor3 = Color3.fromHex("#33403a"), ZIndex = 34, Parent = rail }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
		})
		local t = Text.new({ text = tostring(k), size = 15, name = "Number", zindex = 35 })
		t.AnchorPoint = Vector2.new(0.5, 0.5)
		t.Position = UDim2.fromScale(0.5, 0.5)
		t.Parent = n
		nodes[k] = n
	end
	Button.new({ name = "Skip", skin = "red", size = UDim2.fromOffset(112, 50), position = UDim2.new(1, -126, 0.5, -25), text = "Skip \u{2715}", textSize = 22, zindex = 32, onClick = function()
		Tutorial.finish(true)
	end }).Parent = b
	bar = { Frame = b, Chip = chip, Title = title, MedalIcon = micon, Fill = fill, Nodes = nodes }
	-- leaving the tour: opening a window the step does not allow
	Window.changed:Connect(function(id)
		if not Tutorial.on or not id then
			return
		end
		local s = steps()[i]
		if s and s.allow and table.find(s.allow, id) then
			return
		end
		if s and s.kind ~= "card" then
			Tutorial.finish(true, true)
			UI.notify({ kind = "info", title = "Tour closed", sub = "Have fun exploring!", key = "tutoff", dur = 1.8 })
		end
	end)
end

function Tutorial.start()
	Tutorial.on = true
	Tutorial.go(1)
end

function Tutorial.go(n: number, delay: number?)
	if delay then
		clearStage()
		task.delay(delay / Anim.Speed, function()
			Tutorial.go(n)
		end)
		return
	end
	if not Tutorial.on then
		return
	end
	clearStage()
	for _, c in conns do
		c:Disconnect()
	end
	table.clear(conns)
	i = n
	local s = steps()[i]
	if not s then
		Tutorial.finish(false)
		return
	end
	updateBar()
	if s.kind == "card" then
		local card = stepCard(s, true)
		card.AnchorPoint = Vector2.new(0.5, 0.5)
		card.Position = UDim2.fromScale(0.5, 0.45)
		stage = card
		if s.id == "done" then
			Sound.play("fanfare")
			Tutorial.UI.fx("confetti", card)
		end
	elseif s.kind == "world" then
		local card = stepCard(s, false)
		card.AnchorPoint = Vector2.new(0.5, 0)
		card.Position = UDim2.new(0.5, 0, 0, 180)
		stage = card
	else
		task.delay((s.wait or 0.5) / Anim.Speed, function()
			if Tutorial.on and steps()[i] == s then
				spot(s)
			end
		end)
	end
end

-- the game calls this when the world task is done (e.g. the first egg was picked up)
function Tutorial.worldDone()
	local s = steps()[i]
	if Tutorial.on and s and s.kind == "world" then
		Tutorial.go(i + 1, 0.6)
	end
end

function Tutorial.finish(skipped: boolean, quiet: boolean?)
	if not Tutorial.on then
		return
	end
	Tutorial.on = false
	clearStage()
	bar.Frame.Visible = false
	if not quiet then
		Sound.play(skipped and "close" or "pop")
	end
	task.spawn(Net.action, "TutorialDone", {})
end

return Tutorial
