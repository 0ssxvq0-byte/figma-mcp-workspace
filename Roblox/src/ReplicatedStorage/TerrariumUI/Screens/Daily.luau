-- ====================================================================================================
-- DAILY REWARDS + ADVENT CALENDAR (web: src/js/13_daily.js, src/js/22_advent.js). One window, two faces:
--   State.xmas == false -> Daily Rewards: 6 day cards + the tall Day 7 card, CLAIM ALL, streak.
--   State.xmas == true  -> Advent Calendar: 24 wrapped doors in a 4-column scrolling grid (ScrollGrid pop-in);
--                          Day 7 is 2 wide, Day 24 a whole row (Content.AdventSpecial). Rewards stay hidden until opened.
-- Data: State.daily = { day, claimed = { [day] = true }, streak }   State.advent = { today, claimed }
-- Net: "ClaimDaily" { day } / "ClaimAllDaily" / "OpenAdvent" { day } / "OpenAllAdvent"
--
-- The Advent door swing (web: CSS 3D rotateY on a left hinge). Roblox: the door Frame is anchored on its LEFT edge;
-- every frame its width = |cos(angle)| of the full width (what a door turning on a hinge looks like head-on), a
-- dark gradient deepens as it turns, and past 90 deg the plain card-stock back shows (web: backface). Angle path:
-- 0 -> +7 deg (a little push) -> -118 deg, then the door fades and is removed. No idle jiggle.
-- ====================================================================================================
local RunService = game:GetService("RunService")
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
local ScrollGrid = require(Root.Components.ScrollGrid)
local Overlay = require(Root.Components.Overlay)
local Particles = require(Root.Components.Particles)
local Stage = require(Root.Components.Stage)

local Daily = {}

local DAY_SKINS = { blue = "blue", purple = "purple", gold = "gold", rainbow = "purple" }

function Daily.init(UI)
	local L = Layout.Windows.daily
	local w -- window record
	local dailyFrame: Frame
	local adventGrid: ScrollingFrame
	local streak
	local calDay
	local titleText

	local function dState(day: number): string
		local d = State.get("daily")
		if d.claimed and d.claimed[day] then
			return "claimed"
		end
		return day <= (d.day or 1) and "ready" or "locked"
	end

	-- ---------------------------------------------------------------- DAY 7 finale
	local function finale(reward)
		local root = Util.new("Frame", { Name = "Day7", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 2 })
		Overlay.show(root, { closable = true, dim = 0.3, name = "Day7" })
		local rays = Assets.image("Rays_God", { Name = "Rays", ImageTransparency = 0.45, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(1500, 1500), ZIndex = 2, Parent = root })
		Anim.loop(rays, 24, { Rotation = 360 }, "linear")
		local fxl = Util.new("Frame", { Name = "FX", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 3, Parent = root })
		local fx = Particles.new(fxl)
		local egg = Assets.image(reward.icon, { Name = "Reward", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(340, 340), ZIndex = 5, Parent = root })
		local t1 = Text.new({ text = "STREAK COMPLETE!", size = 40, fill = "gold", name = "Sub", zindex = 6 })
		t1.AnchorPoint = Vector2.new(0.5, 0)
		t1.Position = UDim2.new(0.5, 0, 0.12, 0)
		t1.Parent = root
		local t2 = Text.new({ text = "DAY 7", size = 110, name = "Title", zindex = 6 })
		t2.AnchorPoint = Vector2.new(0.5, 0)
		t2.Position = UDim2.new(0.5, 0, 0.12, 46)
		t2.Parent = root
		local t3 = Text.new({ text = reward.name, size = 44, name = "Reward", zindex = 6 })
		t3.AnchorPoint = Vector2.new(0.5, 0)
		t3.Position = UDim2.new(0.5, 0, 0.72, 0)
		t3.Parent = root
		Anim.popIn(egg, 0, 0.2)
		Anim.popIn(t2, 0.1, 0.4)
		Sound.play("fanfare")
		UI.flash(0.8)
		if (State.get("settings") or {}).shake ~= false then
			UI.shakeScreen(10, 0.6)
		end
		local c = root.AbsoluteSize / 2 / Stage.Scale
		fx:preset("confetti", c.X, c.Y, { n = 90 })
		fx:preset("sparkle", c.X, c.Y, { n = 30 })
		Anim.loop(egg, 0.9, { Rotation = 6 }, "inout")
		task.delay(4 / Anim.Speed, function()
			if root.Parent then
				Overlay.hide()
			end
			fx:destroy()
		end)
	end

	local function claim(day: number, card: GuiObject?)
		local ok, res = Net.action("ClaimDaily", { day = day })
		if not ok then
			if res then
				UI.notify({ kind = "info", title = res, key = "dailyfail" })
			end
			return
		end
		Sound.play("claim")
		if card then
			UI.fx("sparkle", card)
		end
		local r = Content.Daily[day]
		if day == 7 then
			finale(r)
		else
			UI.notify({ kind = "gift", title = r.name, sub = "Daily Rewards \u{2022} Day " .. day, icon = r.icon, key = "daily" .. day })
		end
	end

	-- ---------------------------------------------------------------- DAILY cards
	local function dayCard(r, big: boolean)
		local st = dState(r.day)
		local skinName = DAY_SKINS[r.skin] or "blue"
		local card = Skin.new({ skin = skinName, name = "Day_" .. r.day, size = big and UDim2.fromOffset(196, 418) or UDim2.fromOffset(198, 200), corner = 10 })
		local c = Skin.content(card)
		if r.skin == "rainbow" then
			;(card :: any).Body.SkinGradient.Color = Util.seq({ "#ff1fcf", "#ff8a1a", "#ffd70f", "#2ee06a", "#13c9ff", "#5a6cff" })
			local rays = Assets.image("Rays_God", { Name = "Rays", ImageTransparency = 0.55, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.fromOffset(420, 420), ZIndex = 6, Parent = c })
			Anim.loop(rays, 20, { Rotation = 360 }, "linear")
			local op = Widgets.pill({ text = "OP", rarity = "legendary", name = "OP" })
			op.AnchorPoint = Vector2.new(1, 0)
			op.Position = UDim2.new(1, 12, 0, -14)
			op.Rotation = 10
			op.ZIndex = 12
			op.Parent = card
		end
		local dt = Text.new({ text = "DAY " .. r.day, size = big and 52 or 34, fill = big and "gold" or "white", name = "DayLabel", zindex = 9 })
		dt.AnchorPoint = Vector2.new(0.5, 0)
		dt.Position = UDim2.new(0.5, 0, 0, big and 70 or 6)
		dt.Parent = c
		local icon = Assets.image(r.icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, big and 0.5 or 0.42, 0), Size = big and UDim2.fromOffset(170, 170) or UDim2.fromOffset(80, 80), ZIndex = 9, Parent = c })
		if st == "claimed" then
			icon.ImageTransparency = 0.5
		end
		local nm = Text.new({ text = r.name, size = big and 26 or 20, name = "Name", zindex = 9 })
		nm.AnchorPoint = Vector2.new(0.5, 1)
		nm.Position = UDim2.new(0.5, 0, 1, big and -100 or -64)
		nm.Parent = c
		local foot = UDim2.new(0, 12, 1, -56)
		if st == "ready" then
			local b = Button.new({ name = "Claim", skin = "green", size = UDim2.new(1, -24, 0, 46), position = foot, text = "CLAIM", textSize = 30, zindex = 9, onClick = function()
				claim(r.day, card)
			end })
			b.Parent = c
			Util.new("UIStroke", { Name = "ReadyGlow", Color = Color3.fromHex("#fff3a0"), Thickness = 4, Parent = (card :: any).Body })
		else
			local bar = Widgets.panel({ name = st == "claimed" and "Claimed" or "Locked", size = UDim2.new(1, -24, 0, 46), position = foot, color = "#10151f", transparency = 0.4, corner = 8 })
			bar.ZIndex = 9
			bar.Parent = c
			local row = Util.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10, Parent = bar }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6) }),
			})
			Assets.image(st == "claimed" and "check" or "lock", { Size = UDim2.fromOffset(26, 26), ZIndex = 10, Parent = row })
			local d = State.get("daily").day or 1
			local label = st == "claimed" and "Claimed" or (r.day == d + 1 and "Tomorrow" or ("Day " .. r.day))
			local t = Text.new({ text = label, size = 22, name = "Label", zindex = 10 })
			t.LayoutOrder = 2
			t.Parent = row
		end
		return card
	end

	local function renderDaily()
		Util.clear(dailyFrame)
		for i, r in Content.Daily do
			local big = r.day == 7
			local card = dayCard(r, big)
			if big then
				card.Position = UDim2.new(1, -212, 0, 18)
			else
				local col, row = (i - 1) % 3, math.floor((i - 1) / 3)
				card.Position = UDim2.fromOffset(18 + col * 214, 18 + row * 218)
			end
			card.Parent = dailyFrame
			Anim.popIn(card, (i - 1) * Theme.Motion.staggerStep, 0.85)
		end
		Text.set(streak, (State.get("daily").streak or 0) .. " day streak")
	end

	-- ---------------------------------------------------------------- ADVENT doors
	local function presentFor(n: number): number
		local fixed = Content.AdventPresentFor[n]
		if fixed then
			return fixed
		end
		local cycle = { 5, 1, 4, 2, 8, 3, 7, 6 }
		return cycle[(n * 3) % 8 + 1]
	end

	local function aState(n: number): string
		local a = State.get("advent")
		if a.claimed and a.claimed[n] then
			return "open"
		end
		return n <= (a.today or 1) and "ready" or "shut"
	end

	local render -- defined below (doors call it after their swing)

	local TEASER = { egg = "Something round\u{2026}", cash = "Jingles a bit", potion = "Sloshes when shaken", luck = "Feels lucky", gift = "A mystery!" }

	local function inside(parent: GuiObject, r)
		local box = Util.new("Frame", { Name = "Inside", BackgroundColor3 = Color3.new(1, 1, 1), Size = UDim2.fromScale(1, 1), ZIndex = 2, Parent = parent }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 16) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5 }),
			Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#fffbe8", "#f3dea6", "#dcb870" }) }),
		})
		Assets.image(r.icon, { Name = "Reward", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.4), Size = UDim2.fromOffset(110, 110), ZIndex = 3, Parent = box })
		local nm = Text.new({ text = r.name, size = 20, name = "Name", zindex = 3 })
		nm.AnchorPoint = Vector2.new(0.5, 1)
		nm.Position = UDim2.new(0.5, 0, 1, -40)
		nm.Parent = box
		local got = Widgets.chip({ icon = "check", text = "Opened", textSize = 15, fill = "green", name = "Opened" })
		got.AnchorPoint = Vector2.new(0.5, 1)
		got.Position = UDim2.new(0.5, 0, 1, -8)
		got.ZIndex = 3
		got.Parent = box
		return box
	end

	local swinging = 0 -- while a door swings, State pushes do not rebuild the grid (it would cut the animation)
	local pendingRender = false
	local function swing(door: Frame, done: () -> ())
		swinging += 1
		local face = door:FindFirstChild("Face") :: GuiObject
		local back = door:FindFirstChild("Back") :: GuiObject
		local shade = face:FindFirstChild("Shade") :: Frame
		local D = 1.05 / Anim.Speed
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = math.min(1, (os.clock() - t0) / D)
			local a
			if t < 0.14 then
				a = 7 * (t / 0.14)
			else
				local k = (t - 0.14) / 0.56
				local e = k >= 1 and 1 or 1 - (1 - k) ^ 3
				a = 7 + (-118 - 7) * e
			end
			local c = math.cos(math.rad(a))
			door.Size = UDim2.fromScale(math.max(0.02, math.abs(c)), 1)
			face.Visible = c >= 0
			back.Visible = c < 0
			shade.BackgroundTransparency = 1 - math.clamp(-a / 90, 0, 1) * 0.55
			if t > 0.7 then
				local f = (t - 0.7) / 0.3
				back.BackgroundTransparency = f
			end
			if t >= 1 then
				conn:Disconnect()
				door:Destroy()
				done()
				swinging -= 1
				if swinging == 0 and pendingRender then
					pendingRender = false
					render()
				end
			end
		end)
	end

	local function door(inner: Frame, r)
		local n = r.day
		local st = aState(n)
		local sp = Content.AdventSpecial[n]
		inner:SetAttribute("Day", n)
		if st == "open" then
			inside(inner, r)
			return
		end
		inside(inner, r).Visible = false
		-- the door: anchored on its left edge (the hinge)
		local d = Util.new("Frame", { Name = "Door", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.fromScale(0, 0.5), Size = UDim2.fromScale(1, 1), ZIndex = 4, Parent = inner })
		local face = Util.new("Frame", { Name = "Face", BackgroundColor3 = Color3.fromHex("#f3e2b8"), Size = UDim2.fromScale(1, 1), ClipsDescendants = true, ZIndex = 4, Parent = d }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 16) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5 }),
		})
		local k = presentFor(n)
		local presentKey = Content.AdventPresents[k]
		-- wide / big tiles: the edge strip stretched behind, the full present in the middle
		if sp then
			Assets.image("strip_" .. k, { Name = "Strip", ScaleType = Enum.ScaleType.Stretch, Size = UDim2.fromScale(1, 1), ZIndex = 4, Parent = face })
			Assets.image(presentKey, { Name = "Present", ScaleType = Enum.ScaleType.Fit, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), ZIndex = 5, Parent = face })
		else
			Assets.image(presentKey, { Name = "Present", ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1), ZIndex = 5, Parent = face })
		end
		Util.new("UICorner", { CornerRadius = UDim.new(0, 14), Parent = face:FindFirstChild("Present") })
		Util.new("Frame", { Name = "Shade", BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 9, Parent = face }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 16) }),
			Util.new("UIGradient", { Transparency = Util.nseq({ { 0, 0.6 }, { 1, 0 } }) }),
		})
		-- card-stock back of the door (seen once it turns past 90 degrees)
		Util.new("Frame", { Name = "Back", BackgroundColor3 = Color3.fromHex("#ecd3a0"), Size = UDim2.fromScale(1, 1), Visible = false, ZIndex = 4, Parent = d }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 16) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5 }),
			Util.new("UIGradient", { Color = Util.seq({ "#c9a46a", "#ecd3a0", "#f6e4bd" }) }),
		})
		-- gift tag "DEC n"
		local tag = Util.new("Frame", { Name = "Tag", BackgroundColor3 = Color3.new(1, 1, 1), Position = UDim2.fromOffset(12, 12), Size = UDim2.fromOffset(sp and sp.size == "big" and 84 or 74, sp and sp.size == "big" and 72 or 64), Rotation = -6, ZIndex = 8, Parent = face }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 8) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 2.5 }),
			Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#fffaf0", "#eadfc6" }) }),
			Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, -4) }),
		})
		Text.new({ text = "DEC", size = 14, fill = "ink", name = "Month", zindex = 9 }).Parent = tag
		local num = Text.new({ text = tostring(n), size = sp and sp.size == "big" and 40 or 34, fill = "ink", name = "Day", zindex = 9 })
		num.LayoutOrder = 2
		num.Parent = tag
		if sp then
			local ban = Skin.new({ skin = sp.size == "big" and "green" or "red", name = "Banner", size = UDim2.fromOffset(sp.size == "big" and 320 or 230, sp.size == "big" and 52 or 44), anchor = Vector2.new(0.5, 0.5), position = UDim2.fromScale(0.5, sp.size == "big" and 0.64 or 0.7), corner = 12, zindex = 8 })
			ban.Parent = face
			local bt = Text.new({ text = sp.label, size = sp.size == "big" and 26 or 20, name = "Label", zindex = 14 })
			bt.AnchorPoint = Vector2.new(0.5, 0.5)
			bt.Position = UDim2.fromScale(0.5, 0.5)
			bt.Parent = Skin.content(ban)
		else
			local hint = Text.new({ text = TEASER[r.kind] or "A mystery!", size = 18, fill = "cream", name = "Hint", zindex = 8 })
			hint.AnchorPoint = Vector2.new(0.5, 1)
			hint.Position = UDim2.new(0.5, 0, 1, -56)
			hint.Parent = face
		end
		local foot = UDim2.new(0, 10, 1, -44)
		if st == "ready" then
			local b = Button.new({ name = "Open", skin = "green", size = UDim2.new(1, -20, 0, 34), position = foot, text = "Tap to open!", textSize = 19, fill = "yellow", zindex = 8 })
			b.Parent = face
			Anim.loop(b, 0.55, { Position = foot + UDim2.fromOffset(0, -3) }, "inout")
			Util.new("UIStroke", { Name = "ReadyGlow", Color = Color3.fromHex("#fff3a0"), Thickness = 4, Parent = face })
			local busy = false
			Button.hit(inner, function()
				if busy then
					return
				end
				busy = true
				local ok, res = Net.action("OpenAdvent", { day = n })
				if not ok then
					busy = false
					if res then
						UI.notify({ kind = "info", title = res, key = "advfail" })
					end
					return
				end
				Sound.play("claim")
				inner:FindFirstChild("Inside").Visible = true
				b:Destroy()
				swing(d, function()
					UI.fx("sparkle", inner)
					if n == 24 then
						UI.fx("confetti", inner)
						UI.shakeScreen(6, 0.36)
					end
					UI.notify({ kind = "gift", title = r.name, sub = "Advent Calendar \u{2022} Day " .. n, icon = r.icon, key = "adv" .. n })
				end)
			end, 30)
		else
			local bar = Widgets.panel({ name = "Locked", size = UDim2.new(1, -20, 0, 32), position = foot, color = "#10151f", transparency = 0.38, corner = 10, stroke = 0 })
			bar.ZIndex = 8
			bar.Parent = face
			local row = Util.new("Frame", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 9, Parent = bar }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6) }),
			})
			Assets.image("lock", { Size = UDim2.fromOffset(20, 20), ZIndex = 9, Parent = row })
			local t = Text.new({ text = "Opens Dec " .. n, size = 17, fill = "cream", name = "Label", zindex = 9 })
			t.LayoutOrder = 2
			t.Parent = row
		end
	end

	local function renderAdvent()
		ScrollGrid.clear(adventGrid)
		local firstReady
		for _, r in Content.Advent do
			local sp = Content.AdventSpecial[r.day]
			local slot = ScrollGrid.add(adventGrid, function(inner)
				door(inner, r)
			end, { span = sp and (sp.size == "big" and 4 or 2) or 1, name = "Door_" .. string.format("%02d", r.day) })
			if not firstReady and aState(r.day) == "ready" then
				firstReady = slot
			end
		end
		if firstReady then
			task.defer(function()
				ScrollGrid.scrollTo(adventGrid, firstReady)
			end)
		end
		Text.set(streak, "Day " .. (State.get("advent").today or 1) .. " of 24")
	end

	function render()
		if swinging > 0 then
			pendingRender = true
			return
		end
		local xmas = State.get("xmas") == true
		dailyFrame.Visible = not xmas
		adventGrid.Visible = xmas
		Text.set(titleText, xmas and "Advent Calendar" or "Daily Rewards")
		Text.set(calDay, tostring(xmas and (State.get("advent").today or 1) or (State.get("daily").day or 1)))
		if xmas then
			renderAdvent()
			ScrollGrid.refresh(adventGrid)
		else
			renderDaily()
		end
	end

	Window.define({
		id = "daily",
		title = L.title,
		color = L.color,
		rect = L,
		vines = "daily",
		hudButton = "Btn_Daily",
		build = function(win)
			w = win
			titleText = win.HeaderContent:FindFirstChild("Title")
			-- header icon: the bent calendar with the live day number
			local cal = Assets.image("calendar", { Name = "HeaderCalendar", Position = UDim2.fromOffset(110 - 26, 110 - 38), Size = UDim2.fromOffset(146, 143), ZIndex = 50, Parent = win.Root })
			calDay = Text.new({ text = "1", size = 62, fill = "ink", name = "Day", zindex = 51 })
			calDay.AnchorPoint = Vector2.new(0.5, 0.5)
			calDay.Position = UDim2.fromScale(0.567, 0.577)
			calDay.Rotation = -11
			calDay.Parent = cal
			titleText.Position = UDim2.new(0, 142, 0.5, -4)
			-- streak + claim all in the header
			local st = Util.new("Frame", { Name = "Streak", BackgroundTransparency = 1, Position = UDim2.new(0, 560, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5), AutomaticSize = Enum.AutomaticSize.XY, ZIndex = 28, Parent = win.HeaderContent }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 6) }),
			})
			Assets.image("Decor_Fern", { Size = UDim2.fromOffset(46, 46), ZIndex = 28, Parent = st })
			streak = Text.new({ text = "0 day streak", size = 28, name = "Label", zindex = 28 })
			streak.LayoutOrder = 2
			streak.Parent = st
			Button.new({ name = "ClaimAll", skin = "gold", size = UDim2.fromOffset(240, 64), position = UDim2.new(1, -350, 0, 14), text = "CLAIM ALL", textSize = 32, zindex = 28, onClick = function()
				local xmas = State.get("xmas") == true
				local ok, res = Net.action(xmas and "OpenAllAdvent" or "ClaimAllDaily", {})
				if not ok then
					UI.notify({ kind = "info", title = res or "Nothing to claim", sub = "Come back tomorrow", key = "noclaim" })
				else
					Sound.play("claim")
				end
			end }).Parent = win.Panel
			dailyFrame = Util.new("Frame", { Name = "DailyRewards", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 20, Parent = win.Body })
			adventGrid = ScrollGrid.new({ name = "AdventCalendar", size = UDim2.new(1, -28, 1, -24), position = UDim2.fromOffset(14, 12), cell = Vector2.new(260, 232), gap = Vector2.new(16, 18), columns = 4 })
			adventGrid.ZIndex = 20
			adventGrid.Visible = false
			adventGrid.Parent = win.Body
			for _, key in { "daily", "advent", "xmas" } do
				State.changed(key):Connect(function()
					if Window.current == "daily" then
						render()
					end
				end)
			end
		end,
		onOpen = function()
			render()
		end,
	})
	local _ = w
end

return Daily
