-- ====================================================================================================
-- PARTICLES: 2D UI particles (web: the <canvas> particle systems: snow, sparkles, confetti, leaves, rain, petals).
-- Roblox build: pooled ImageLabels inside a container Frame, moved every frame on RenderStepped.
-- (ParticleEmitters only render in 3D, so 2D UI effects are done this way.)
--
--   local fx = Particles.new(containerFrame)            -- container defines the coordinate space (0,0 = its top-left)
--   fx:burst(x, y, { n = 10, image = "Particle_Sparkle", colors = { "#ffffff", "#ffd54a" },
--                    speed = { 120, 320 }, angle = { 0, 360 }, size = { 10, 22 }, life = { .5, 1 },
--                    gravity = 300, drag = 1.5, spin = 4, sway = 0, fade = "out" })
--   fx:ambient({ rate = 9, prefill = 26, spawn = function(sys, prefill) sys:burst(...) end })   -- continuous (snow)
--   fx:ambient(nil)   fx:destroy()
-- Presets for the common effects are in Particles.PRESETS (sparkle, confetti, snow, leaf, rain, petal, coins).
-- Quality: Particles.Max caps live particles (Settings > Particles low halves it).
-- ====================================================================================================
local RunService = game:GetService("RunService")
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)

local Particles = {}
Particles.__index = Particles
Particles.Max = 260
Particles.Enabled = true

local function rr(a: { number }?, default: number): number
	if not a then
		return default
	end
	return a[1] + math.random() * ((a[2] or a[1]) - a[1])
end

function Particles.new(container: GuiObject)
	local self = setmetatable({ container = container, live = {}, pool = {}, amb = nil, acc = 0 }, Particles)
	self.conn = RunService.RenderStepped:Connect(function(dt)
		self:_step(math.min(dt, 0.05))
	end)
	return self
end

function Particles:_get(): ImageLabel
	local img = table.remove(self.pool)
	if not img then
		img = Util.new("ImageLabel", { Name = "P", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), ScaleType = Enum.ScaleType.Fit, ZIndex = 60 })
	end
	img.Parent = self.container
	img.Visible = true
	return img
end

function Particles:burst(x: number, y: number, o: { [string]: any })
	if not Particles.Enabled then
		return
	end
	for _ = 1, o.n or 1 do
		if #self.live >= Particles.Max then
			return
		end
		local img = self:_get()
		Assets.set(img, o.image or "Particle_Dot")
		local col = o.colors and o.colors[math.random(1, #o.colors)] or "#ffffff"
		img.ImageColor3 = Color3.fromHex(col)
		local s = rr(o.size, 12)
		img.Size = UDim2.fromOffset(s, s)
		local ang = math.rad(rr(o.angle, 0))
		local sp = rr(o.speed, 100)
		table.insert(self.live, {
			img = img,
			x = x + (o.spread and (math.random() - 0.5) * o.spread or 0),
			y = y,
			vx = math.cos(ang) * sp,
			vy = math.sin(ang) * sp,
			g = o.gravity or 0,
			drag = o.drag or 0,
			rot = math.random() * 360,
			vr = (math.random() - 0.5) * 2 * (o.spin or 0) * 57,
			sway = o.sway or 0,
			swayF = o.swayF or 1,
			ph = math.random() * 6.28,
			t = 0,
			life = rr(o.life, 1),
			fade = o.fade or "out",
			prewarm = o.prewarm,
		})
	end
end

function Particles:ambient(o: { [string]: any }?)
	self.amb = o
	self.acc = 0
	if o and o.prefill then
		for _ = 1, o.prefill do
			o.spawn(self, true)
		end
	end
end

function Particles:_step(dt: number)
	if self.amb and self.amb.rate > 0 then
		self.acc += dt * self.amb.rate
		while self.acc >= 1 do
			self.acc -= 1
			self.amb.spawn(self, false)
		end
	end
	local live = self.live
	local i = 1
	while i <= #live do
		local p = live[i]
		p.t += dt
		if p.t >= p.life then
			p.img.Visible = false
			p.img.Parent = nil
			table.insert(self.pool, p.img)
			live[i] = live[#live]
			live[#live] = nil
		else
			local k = math.exp(-p.drag * dt)
			p.vx *= k
			p.vy = p.vy * k + p.g * dt
			p.x += p.vx * dt
			p.y += p.vy * dt
			p.rot += p.vr * dt
			local sx = p.sway ~= 0 and math.sin(p.t * p.swayF * 2 + p.ph) * p.sway or 0
			p.img.Position = UDim2.fromOffset(p.x + sx, p.y)
			p.img.Rotation = p.rot
			local a = p.t / p.life
			local tr
			if p.fade == "inout" then
				tr = 1 - math.min(1, math.min(a / 0.15, (1 - a) / 0.25))
			else
				tr = a < 0.6 and 0 or (a - 0.6) / 0.4
			end
			p.img.ImageTransparency = tr
			i += 1
		end
	end
end

function Particles:clear()
	for _, p in self.live do
		p.img:Destroy()
	end
	table.clear(self.live)
end

function Particles:destroy()
	if self.conn then
		self.conn:Disconnect()
	end
	self:clear()
	for _, img in self.pool do
		img:Destroy()
	end
	table.clear(self.pool)
end

-- the effects used across the UI (same recipes as the web concept's FX module)
Particles.PRESETS = {
	sparkle = { n = 10, image = "Particle_Sparkle", colors = { "#ffffff", "#ffd54a", "#b8f82e" }, speed = { 120, 320 }, angle = { 0, 360 }, size = { 12, 24 }, life = { 0.45, 0.9 }, gravity = 120, drag = 2.2, spin = 3 },
	confetti = { n = 40, image = "Particle_Dot", colors = { "#ff3b4e", "#3fbf5a", "#ffffff", "#ffd54a", "#47d2ff" }, speed = { 300, 700 }, angle = { 200, 340 }, size = { 8, 16 }, life = { 1.2, 2 }, gravity = 900, drag = 1.1, spin = 6, sway = 14, swayF = 3 },
	coins = { n = 6, image = "coin", colors = { "#ffffff" }, speed = { 200, 420 }, angle = { 220, 320 }, size = { 30, 42 }, life = { 0.6, 0.9 }, gravity = 1100, drag = 0.5, spin = 2 },
	leaves = { n = 8, image = "Particle_Leaf", colors = { "#6ada12", "#b8f82e", "#3b9c22" }, speed = { 80, 220 }, angle = { 200, 340 }, size = { 12, 18 }, life = { 0.8, 1.3 }, gravity = 260, drag = 1.2, spin = 3 },
	snow = { n = 1, image = "Particle_Snowflake", colors = { "#ffffff", "#e1f2ff" }, speed = { 26, 52 }, angle = { 80, 100 }, size = { 10, 18 }, life = { 8, 12 }, gravity = 6, sway = 30, swayF = 1.1, spin = 1.4, fade = "inout" },
	rain = { n = 1, image = "Particle_Rain", colors = { "#c8ff6e", "#a0f050" }, speed = { 800, 1000 }, angle = { 72, 76 }, size = { 18, 24 }, life = { 0.7, 1 } },
	petal = { n = 1, image = "Particle_Petal", colors = { "#ffc4dc", "#ffa6c9", "#ffe1ee" }, speed = { 22, 46 }, angle = { 40, 80 }, size = { 14, 22 }, life = { 9, 13 }, gravity = 8, sway = 40, swayF = 0.9, spin = 0.8, fade = "inout" },
}

-- convenience: fx:preset("sparkle", x, y, { n = 20 })
function Particles:preset(name: string, x: number, y: number, override: { [string]: any }?)
	local base = Particles.PRESETS[name]
	if not base then
		return
	end
	local o = table.clone(base)
	if override then
		for k, v in override do
			o[k] = v
		end
	end
	self:burst(x, y, o)
end

return Particles
