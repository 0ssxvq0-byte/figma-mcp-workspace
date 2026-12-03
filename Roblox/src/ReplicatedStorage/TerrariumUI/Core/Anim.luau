-- ====================================================================================================
-- ANIM: TweenService wrapper with a global speed multiplier, plus the shared UI motions.
--   Anim.to(inst, 0.2, { Size = ... }, "back")          -> Tween (already playing)
--   Anim.pop(guiObject)                                   -> quick 0.88 -> 1.1 -> 1 scale pop (uses a UIScale child)
--   Anim.shake(guiObject, strength, seconds)              -> horizontal shake
--   Anim.scale(guiObject) -> the UIScale child (created on demand)
-- Easing names (same curves as the web concept):
--   "back" = Back Out (the springy overshoot), "out" = Quint Out, "quad" = Quad Out, "in" = Quad In, "inout" = Sine InOut,
--   "linear", "elastic" = Elastic Out, "bounce" = Bounce Out
-- ====================================================================================================
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

local Anim = {}
Anim.Speed = 1 -- 0.5 .. 2.5. Divides every duration. (Settings > Animation speed, admin tools)

local STYLES = {
	back = { Enum.EasingStyle.Back, Enum.EasingDirection.Out },
	out = { Enum.EasingStyle.Quint, Enum.EasingDirection.Out },
	quad = { Enum.EasingStyle.Quad, Enum.EasingDirection.Out },
	["in"] = { Enum.EasingStyle.Quad, Enum.EasingDirection.In },
	inout = { Enum.EasingStyle.Sine, Enum.EasingDirection.InOut },
	linear = { Enum.EasingStyle.Linear, Enum.EasingDirection.InOut },
	elastic = { Enum.EasingStyle.Elastic, Enum.EasingDirection.Out },
	bounce = { Enum.EasingStyle.Bounce, Enum.EasingDirection.Out },
}

function Anim.info(seconds: number, ease: string?, repeatCount: number?, reverses: boolean?, delay: number?): TweenInfo
	local st = STYLES[ease or "out"] or STYLES.out
	return TweenInfo.new(seconds / Anim.Speed, st[1], st[2], repeatCount or 0, reverses or false, (delay or 0) / Anim.Speed)
end

function Anim.to(inst: Instance, seconds: number, goal: { [string]: any }, ease: string?, delay: number?): Tween
	local t = TweenService:Create(inst, Anim.info(seconds, ease, 0, false, delay), goal)
	t:Play()
	return t
end

-- looping tween (yoyo). Returns the Tween so callers can :Cancel() it.
function Anim.loop(inst: Instance, seconds: number, goal: { [string]: any }, ease: string?, delay: number?): Tween
	local t = TweenService:Create(inst, Anim.info(seconds, ease or "inout", -1, true, delay), goal)
	t:Play()
	return t
end

function Anim.wait(seconds: number)
	task.wait(seconds / Anim.Speed)
end

function Anim.delay(seconds: number, fn: () -> ())
	return task.delay(seconds / Anim.Speed, fn)
end

-- every GuiObject that animates scale gets one UIScale child named "AnimScale"
function Anim.scale(obj: GuiObject): UIScale
	local s = obj:FindFirstChild("AnimScale") :: UIScale?
	if not s then
		s = Instance.new("UIScale")
		s.Name = "AnimScale"
		s.Parent = obj
	end
	return s :: UIScale
end

function Anim.pop(obj: GuiObject, from: number?)
	local s = Anim.scale(obj)
	s.Scale = from or 0.88
	Anim.to(s, 0.22, { Scale = 1 }, "back")
end

-- appear: scale up from small with the back overshoot + fade (for things that should "pop in")
function Anim.popIn(obj: GuiObject, delay: number?, from: number?)
	local s = Anim.scale(obj)
	s.Scale = from or 0.6
	obj.Visible = true
	Anim.to(s, 0.3, { Scale = 1 }, "back", delay)
end

function Anim.shake(obj: GuiObject, strength: number?, seconds: number?)
	-- remember the resting position once, so overlapping shakes never drift the object
	local base = obj:GetAttribute("ShakeBase") or obj.Position
	obj:SetAttribute("ShakeBase", base)
	local str = strength or 7
	local dur = (seconds or 0.38) / Anim.Speed
	local t0 = os.clock()
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local k = (os.clock() - t0) / dur
		if k >= 1 or not obj.Parent then
			obj.Position = base
			obj:SetAttribute("ShakeBase", nil)
			conn:Disconnect()
			return
		end
		local amp = str * (1 - k)
		obj.Position = base + UDim2.fromOffset(math.sin(k * 40) * amp, 0)
	end)
end

-- a shine sweep across a button (the "Shine" ImageLabel made by the Skin component)
function Anim.shine(shine: ImageLabel?)
	if not shine then
		return
	end
	shine.Position = UDim2.fromScale(-0.4, -0.2)
	shine.ImageTransparency = 0.1
	Anim.to(shine, 0.52, { Position = UDim2.fromScale(1.2, -0.2), ImageTransparency = 1 }, "out")
end

-- count a TextLabel-ish setter from a to b (used by the money counter)
function Anim.count(from: number, to: number, seconds: number, set: (number) -> ())
	local dur = seconds / Anim.Speed
	local t0 = os.clock()
	local conn
	conn = RunService.RenderStepped:Connect(function()
		local k = math.min(1, (os.clock() - t0) / dur)
		local e = 1 - (1 - k) ^ 3
		set(from + (to - from) * e)
		if k >= 1 then
			conn:Disconnect()
		end
	end)
	return conn
end

return Anim
