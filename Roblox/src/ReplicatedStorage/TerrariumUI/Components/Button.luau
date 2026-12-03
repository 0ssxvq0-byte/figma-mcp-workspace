-- ====================================================================================================
-- BUTTON: a Skin you can press. Hover lifts + grows 5.5% + shine sweep, press squashes to 93%, release springs back.
--
--   local b = Button.new({
--     name = "Buy", skin = "green", size = UDim2.fromOffset(200, 64), position = ...,
--     text = "Buy", textSize = 30, fill = "white",        -- optional label
--     icon = "coin", iconSize = 36, iconAfter = false,     -- optional icon (Assets key)
--     onClick = function() ... end,
--   })
--   Button.setText(b, "Owned");  Button.setDisabled(b, true);  Button.setSkin(b, "gray")
-- The click area is a transparent TextButton named "Hit" on top (so the visuals can scale freely).
-- ====================================================================================================
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)
local Sound = require(script.Parent.Parent.Core.Sound)
local Skin = require(script.Parent.Skin)
local Text = require(script.Parent.Text)

local Button = {}

function Button.new(o: { [string]: any }): Frame
	local root = Skin.new(o)
	root.Name = o.name and ("Btn_" .. o.name) or "Btn"
	local content = Skin.content(root)
	local z = (o.zindex or 1) + 6
	if o.text or o.icon then
		Util.new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, o.gap or 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
			Parent = content,
		})
	end
	if o.icon then
		local px = o.iconSize or 36
		Assets.image(o.icon, { Name = "Icon", Size = UDim2.fromOffset(px, px), LayoutOrder = o.iconAfter and 2 or 0, ZIndex = z, Parent = content })
	end
	if o.text then
		local t = Text.new({ text = o.text, size = o.textSize or 30, fill = o.fill or "white", name = "Label", zindex = z })
		t.LayoutOrder = 1
		t.Parent = content
	end
	local hit = Util.new("TextButton", {
		Name = "Hit",
		Text = "",
		BackgroundTransparency = 1,
		AutoButtonColor = false,
		Size = UDim2.fromScale(1, 1),
		ZIndex = z + 5,
		Parent = root,
	})
	local scale = Anim.scale(root)
	local body = (root :: any).Body
	local hovered = false
	local function disabled()
		return root:GetAttribute("Disabled") == true
	end
	hit.MouseEnter:Connect(function()
		hovered = true
		if disabled() then
			return
		end
		Anim.to(scale, Theme.Motion.hover, { Scale = o.hoverScale or 1.055 }, "out")
		Anim.to(body, Theme.Motion.hover, { Position = UDim2.fromOffset(0, -2) }, "out")
		Anim.shine(body:FindFirstChild("Shine"))
	end)
	hit.MouseLeave:Connect(function()
		hovered = false
		Anim.to(scale, Theme.Motion.hover, { Scale = 1 }, "out")
		Anim.to(body, Theme.Motion.hover, { Position = UDim2.fromOffset(0, 0) }, "out")
	end)
	hit.MouseButton1Down:Connect(function()
		if disabled() then
			return
		end
		Anim.to(scale, Theme.Motion.press, { Scale = 0.93 }, "quad")
		Anim.to(body, Theme.Motion.press, { Position = UDim2.fromOffset(0, 2) }, "quad")
	end)
	local function release()
		Anim.to(scale, 0.2, { Scale = hovered and (o.hoverScale or 1.055) or 1 }, "back")
		Anim.to(body, 0.2, { Position = UDim2.fromOffset(0, hovered and -2 or 0) }, "back")
	end
	hit.MouseButton1Up:Connect(release)
	hit.Activated:Connect(function()
		if disabled() then
			Sound.play("error")
			Anim.shake(root, 5, 0.3)
			if o.onDisabledClick then
				o.onDisabledClick()
			end
			return
		end
		if not o.silent then
			Sound.play("click")
		end
		release()
		if o.onClick then
			task.spawn(o.onClick, root)
		end
	end)
	if o.disabled then
		Skin.disabled(root, true)
	end
	return root
end

function Button.setText(b: Instance, text: string)
	local lbl = Skin.content(b):FindFirstChild("Label")
	if lbl then
		Text.set(lbl, text)
	end
end

function Button.setIcon(b: Instance, key: string)
	local ic = Skin.content(b):FindFirstChild("Icon") :: ImageLabel?
	if ic then
		Assets.set(ic, key)
	end
end

function Button.setDisabled(b: Instance, on: boolean)
	Skin.disabled(b, on)
end

function Button.setSkin(b: Instance, skin: string)
	Skin.recolor(b, skin)
end

-- a plain invisible hit area (for tiles that are not skins)
function Button.hit(parent: GuiObject, onClick: () -> (), zindex: number?): TextButton
	local hit = Util.new("TextButton", { Name = "Hit", Text = "", BackgroundTransparency = 1, AutoButtonColor = false, Size = UDim2.fromScale(1, 1), ZIndex = zindex or 50, Parent = parent })
	local scale = Anim.scale(parent)
	hit.MouseEnter:Connect(function()
		Anim.to(scale, Theme.Motion.hover, { Scale = 1.04 }, "out")
	end)
	hit.MouseLeave:Connect(function()
		Anim.to(scale, Theme.Motion.hover, { Scale = 1 }, "out")
	end)
	hit.MouseButton1Down:Connect(function()
		Anim.to(scale, Theme.Motion.press, { Scale = 0.95 }, "quad")
	end)
	hit.Activated:Connect(function()
		Sound.play("click")
		Anim.to(scale, 0.2, { Scale = 1 }, "back")
		task.spawn(onClick)
	end)
	return hit
end

return Button
