-- ====================================================================================================
-- OVERLAY: one modal at a time above the windows (hatch reveal, card view, dialogs, incubators).
--   local o = Overlay.show(frame, { closable = true, dim = 0.45, onHide = fn, name = "Hatch" })
--   Overlay.hide()   Overlay.active  (the current one or nil)
-- Clicking the dim closes it when closable. Lives in the "Overlays" ScreenGui layer.
-- ====================================================================================================
local Theme = require(script.Parent.Parent.Config.Theme)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)
local Sound = require(script.Parent.Parent.Core.Sound)
local Stage = require(script.Parent.Stage)

local Overlay = {}
Overlay.active = nil :: any

function Overlay.show(content: GuiObject, o: { [string]: any }?)
	o = o or {}
	Overlay.hide(true)
	local layer = Stage.layer("Overlays")
	local wrap = Util.new("Frame", { Name = "Overlay_" .. (o.name or content.Name), BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Parent = layer })
	local dim = Util.new("TextButton", {
		Name = "Dim",
		Text = "",
		AutoButtonColor = false,
		BackgroundColor3 = Color3.fromHex(Theme.Dim.color),
		BackgroundTransparency = 1,
		Size = UDim2.fromScale(1, 1),
		ZIndex = 1,
		Parent = wrap,
	})
	Anim.to(dim, 0.18, { BackgroundTransparency = o.dim or 0.45 }, "linear")
	content.Parent = wrap
	local rec = { wrap = wrap, content = content, o = o }
	Overlay.active = rec
	dim.Activated:Connect(function()
		if o.closable ~= false and Overlay.active == rec then
			Sound.play("close")
			Overlay.hide()
		end
	end)
	return rec
end

function Overlay.hide(instant: boolean?)
	local a = Overlay.active
	if not a then
		return
	end
	Overlay.active = nil
	if a.o.onHide then
		task.spawn(a.o.onHide)
	end
	if instant then
		a.wrap:Destroy()
		return
	end
	Anim.to(a.wrap.Dim, 0.16, { BackgroundTransparency = 1 }, "linear")
	if a.content:IsA("GuiObject") then
		Anim.to(Anim.scale(a.content), 0.16, { Scale = 0.9 }, "in")
	end
	task.delay(0.18 / Anim.Speed, function()
		a.wrap:Destroy()
	end)
end

return Overlay
