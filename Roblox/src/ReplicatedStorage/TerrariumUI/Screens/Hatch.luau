-- ====================================================================================================
-- HATCH (web: src/js/10_hatch.js). Called when the server fires UI_Hatched with the results.
--   Rule (same as the concept): only a BRAND-NEW Legendary or Mythic gets the full-screen card reveal (max 5,
--   stacked). Everything else is a coloured toast "You got a X!".
-- Full reveal, back to front: dim, rarity glow, god rays, rising motes (Particles), title "NEW DISCOVERY",
-- the Card3D, the action button ("Add to Terrarium", or "Send to Holding" when the tank is full).
-- The card ENTRANCE (web: perspective translateZ(-1500) + rotateY(-540) spin): each frame
--   scale 0.25 -> 1, drop 180 -> 0 px, roll -8 -> 0 deg, and the spin is a horizontal squash: Size.X = |cos(spin)|,
--   showing the egg back while cos < 0 and the face while cos > 0. At 55% a flash, particles and screen shake fire.
-- Multi-card hype: every card closer to the end shakes harder; the last lands with a bigger flash.
-- ====================================================================================================
local RunService = game:GetService("RunService")
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Stage = require(Root.Components.Stage)
local Text = require(Root.Components.Text)
local Button = require(Root.Components.Button)
local Card3D = require(Root.Components.Card3D)
local Overlay = require(Root.Components.Overlay)
local Particles = require(Root.Components.Particles)

local Hatch = {}

local function speciesById(id: number)
	for _, s in Content.Species do
		if s.id == id then
			return s
		end
	end
	return nil
end

local function rarityIndex(r: string): number
	return table.find(Theme.RarityOrder, r) or 1
end

function Hatch.init(UI)
	Hatch.UI = UI
	Net.hatched:Connect(function(results)
		Hatch.show(results)
	end)
end

-- results = { { species = id, rarity = "legendary", first = true, egg = "dusk" }, ... }
function Hatch.show(results: { any })
	local UI = Hatch.UI
	local big, small = {}, {}
	for _, r in results do
		local sp = speciesById(r.species)
		if sp then
			local rar = r.rarity or sp.rarity
			if r.first and rarityIndex(rar) >= 5 and #big < 5 then
				table.insert(big, { sp = sp, rar = rar, first = true, egg = r.egg })
			else
				table.insert(small, { sp = sp, rar = rar, first = r.first })
			end
		end
	end
	for k, it in small do
		task.delay((0.12 + (k - 1) * 0.38) / Anim.Speed, function()
			UI.notify({ kind = "hatch", title = "You got a " .. it.sp.name .. "!", sub = Theme.Rarity[it.rar].name .. (it.first and "  \u{2022}  New species!" or ""), icon = it.sp.icon, color = it.rar, key = "hatch" .. it.sp.id .. tostring(math.random()) })
			Sound.play(rarityIndex(it.rar) >= 3 and "shimmer" or "pop")
		end)
	end
	if #big > 0 then
		Hatch.full(big)
	end
end

function Hatch.full(items)
	local UI = Hatch.UI
	local R0 = items[1].rar
	local RC = Theme.Rarity[R0]
	local root = Util.new("Frame", { Name = "HatchReveal", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 2 })
	Overlay.show(root, { closable = false, dim = 0.3, name = "Hatch" })
	local glow = Assets.image("Glow_Soft", { Name = "Glow", ImageColor3 = Color3.fromHex(RC.col), ImageTransparency = 0.35, ScaleType = Enum.ScaleType.Stretch, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.52), Size = UDim2.fromOffset(1300, 1100), ZIndex = 2, Parent = root })
	local rays = Assets.image("Rays_God", { Name = "Rays", ImageColor3 = Color3.fromHex(RC.light), ImageTransparency = 0.45, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.52), Size = UDim2.fromOffset(1400, 1400), ZIndex = 3, Parent = root })
	Anim.loop(rays, 30, { Rotation = 360 }, "linear")
	local fxLayer = Util.new("Frame", { Name = "FX", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 4, Parent = root })
	local fx = Particles.new(fxLayer)
	local ri = rarityIndex(R0)
	fx:ambient({ rate = 6 + ri * 3, spawn = function(sys)
		local w = fxLayer.AbsoluteSize.X / Stage.Scale
		sys:burst(w / 2 + (math.random() - 0.5) * 800, 700 + math.random() * 300, { n = 1, image = "Particle_Sparkle", colors = { RC.light, "#ffffff", RC.col }, speed = { 30, 90 }, angle = { -100, -80 }, size = { 6, 12 }, life = { 1.4, 2.6 }, gravity = -20, sway = 30, swayF = 1.5 })
	end })
	-- title
	local title = Util.new("Frame", { Name = "Title", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 14), Size = UDim2.fromOffset(900, 110), ZIndex = 10, Visible = false, Parent = root }, {
		Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local sub = Text.new({ text = #items > 1 and "NEW DISCOVERIES" or "NEW DISCOVERY", size = 22, fill = "gold", name = "Sub", zindex = 11 })
	sub.Parent = title
	local main = Text.new({ text = "", size = 64, name = "Rarity", zindex = 11 })
	main.LayoutOrder = 2
	main.Parent = title
	-- the stack of cards
	local stack = Util.new("Frame", { Name = "Stack", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.52), Size = UDim2.fromOffset(520, 740), ZIndex = 6, Parent = root })
	local cards = {}
	for i, it in items do
		local c = Card3D.new({ name = it.sp.name, icon = it.sp.icon, rarity = it.rar, job = it.sp.job, no = it.sp.id, note = it.sp.note, first = true, discovered = State.discoveredCount(), eggIcon = it.egg and ("Egg_" .. it.egg:sub(1, 1):upper() .. it.egg:sub(2)) or nil })
		c.Root.Position = UDim2.fromScale(0.5, 0.5)
		c.Root.ZIndex = 20 - i
		c.Root.Parent = stack
		c:followPointer(true)
		if i > 1 then
			-- queued cards peek out to the right, just behind the front card
			c.Root.Position = UDim2.new(0.5, 54 + (i - 2) * 46, 0.5, -4 + (i - 2) * 10)
			c.Root.Rotation = 3 + (i - 2) * 2.5
			Anim.scale(c.Root).Scale = 0.94 - (i - 2) * 0.04
			c.Root.Visible = false
		end
		table.insert(cards, c)
	end
	-- action button
	local acts = Util.new("Frame", { Name = "Actions", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -30), Size = UDim2.fromOffset(520, 84), ZIndex = 10, Visible = false, Parent = root })
	local tankFull = #(State.get("creatures") or {}) >= (State.get("tankCap") or 8)
	local action = Button.new({ name = "AddToTerrarium", skin = tankFull and "gray" or "green", size = UDim2.fromScale(1, 1), text = tankFull and "Send to Holding" or "Add to Terrarium", textSize = 40, zindex = 11 })
	action.Parent = acts

	local cur = 1
	local phase = "enter"
	local function setTitle(c)
		local R = Theme.Rarity[c.rarity]
		Text.set(main, string.upper(R.name) .. "!")
		Text.fill(main, { "#ffffff", R.light, R.col })
	end
	local function enter(c, index: number)
		phase = "enter"
		c.Root.Visible = true
		c:showBack()
		local s = Anim.scale(c.Root)
		local D = 1.25 / Anim.Speed
		local t0 = os.clock()
		local swapped = false
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = math.min(1, (os.clock() - t0) / D)
			local e = 1 - (1 - t) ^ 3.2
			local u = 1 - e
			local spin = math.rad(-540 * u)
			local cs = math.cos(spin)
			c.Card.Size = UDim2.fromScale(math.max(0.02, math.abs(cs)), 1)
			c.Back.Visible = cs < 0
			c.Face.Visible = cs >= 0
			s.Scale = 0.25 + 0.75 * e
			c.Root.Position = UDim2.new(0.5, 0, 0.5, 180 * u)
			c.Root.Rotation = -8 * u
			if not swapped and t > 0.55 then
				swapped = true
				Sound.play("fanfare")
				UI.flash(0.6)
				local shake = 4 + index * 2 + (index == #cards and 6 or 0)
				if (State.get("settings") or {}).shake ~= false then
					UI.shakeScreen(shake, 0.4)
				end
				local p = Stage.centerOf(c.Root, "Overlays")
				fx:preset("confetti", p.X, p.Y, { n = 30 + ri * 6, colors = { RC.light, RC.col, "#ffffff", "#ffd54a" } })
				fx:preset("sparkle", p.X, p.Y, { n = 24 })
			end
			if t >= 1 then
				conn:Disconnect()
				c.Card.Size = UDim2.fromScale(1, 1)
				c.Back.Visible = false
				c.Face.Visible = true
				c:celebrate()
				phase = "ready"
				setTitle(c)
				title.Visible = true
				Anim.popIn(title, 0, 0.7)
				acts.Visible = true
				Anim.popIn(acts, 0.1, 0.8)
				for k = index + 1, #cards do
					task.delay((0.1 + (k - index - 1) * 0.09) / Anim.Speed, function()
						cards[k].Root.Visible = true
						Anim.popIn(cards[k].Root, 0, 0.8)
						Sound.play("pop")
					end)
				end
			end
		end)
	end
	local function finish()
		for _, c in cards do
			c:destroy()
		end
		fx:destroy()
		Overlay.hide()
	end
	local function sendFront()
		if phase ~= "ready" then
			return
		end
		phase = "leaving"
		local c = cards[cur]
		Sound.play("whoosh")
		-- the front card flies down toward the HUD and fades
		Anim.to(c.Root, 0.35, { Position = UDim2.new(0.5, 0, 1.4, 0), Rotation = 12 }, "in")
		Anim.to(Anim.scale(c.Root), 0.35, { Scale = 0.4 }, "in")
		task.delay(0.36 / Anim.Speed, function()
			c.Root.Visible = false
			cur += 1
			if cur > #cards then
				finish()
				return
			end
			local n = cards[cur]
			Anim.to(n.Root, 0.3, { Position = UDim2.fromScale(0.5, 0.5), Rotation = 0 }, "back")
			Anim.to(Anim.scale(n.Root), 0.3, { Scale = 1 }, "back")
			n.Root.ZIndex = 30
			setTitle(n)
			phase = "ready"
			Anim.shake(n.Root, 4 + cur * 2, 0.3)
		end)
	end
	action:FindFirstChild("Hit").Activated:Connect(sendFront)
	enter(cards[1], 1)
	local _ = glow
end

return Hatch
