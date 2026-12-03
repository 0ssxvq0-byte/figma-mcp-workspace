-- ====================================================================================================
-- RELEASE dialog (web: src/js/11_release.js). Confirm card with a HOLD-TO-RELEASE button: hold for 1.2s,
-- the button shakes harder as it fills (white fill rising inside the border); let go early and it drains.
--   UI.release({ { uid = "...", species = 12 } }, onDone)      -- one or many creatures (bulk release)
--   Net "ReleaseCreatures" { uids } -> result.shillings (shown in the toast)
-- Roblox: the fill is a Frame inside the button body (ClipsDescendants) whose Size.Y grows; the hold is tracked
-- with MouseButton1Down / InputEnded (works for touch too).
-- ====================================================================================================
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local Root = script.Parent.Parent
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Overlay = require(Root.Components.Overlay)

local Release = {}
local HOLD = 1.2

function Release.init(UI)
	Release.UI = UI
end

function Release.show(list: { { uid: string, species: number } }, onDone: (() -> ())?)
	local UI = Release.UI
	if #list == 0 then
		return
	end
	local sp = Content.Species[list[1].species]
	local dlg = Util.new("Frame", { Name = "ReleaseDialog", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(620, 470), ZIndex = 5 })
	Overlay.show(dlg, { closable = true, dim = 0.45, name = "Release" })
	local head = Skin.new({ skin = "red", name = "Header", size = UDim2.new(1, 0, 0, 84), corner = 12, zindex = 6 })
	head.Parent = dlg
	local ht = Text.new({ text = #list > 1 and ("Release " .. #list .. " creatures?") or ("Release " .. (sp and sp.name or "") .. "?"), size = 40, name = "Title", zindex = 12 })
	ht.AnchorPoint = Vector2.new(0.5, 0.5)
	ht.Position = UDim2.fromScale(0.5, 0.5)
	ht.Parent = Skin.content(head)
	local body = Util.new("Frame", { Name = "Body", BackgroundColor3 = Color3.fromHex("#14261a"), Position = UDim2.fromOffset(0, 80), Size = UDim2.new(1, 0, 1, -80), ZIndex = 5, Parent = dlg }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 12) }),
		Util.new("UIStroke", { Color = Color3.fromHex("#0b0f1d"), Thickness = 3.5 }),
	})
	if sp then
		Assets.image(sp.icon, { Name = "Creature", AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 18), Size = UDim2.fromOffset(150, 150), ZIndex = 6, Parent = body })
	end
	local note = Text.new({ text = "It goes back to the wild. You keep its Field Guide entry.", size = 22, fill = "cream", wrap = true, w = 540, h = 60, name = "Note", zindex = 6 })
	note.AnchorPoint = Vector2.new(0.5, 0)
	note.Position = UDim2.new(0.5, 0, 0, 178)
	note.Parent = body
	-- hold button
	local hold = Skin.new({ skin = "red", name = "Btn_HoldToRelease", size = UDim2.fromOffset(420, 78), anchor = Vector2.new(0.5, 1), position = UDim2.new(0.5, 0, 1, -24), zindex = 6 })
	hold.Parent = body
	local hb = (hold :: any).Body
	local fill = Util.new("Frame", { Name = "Fill", BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 0.35, AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromScale(0, 1), Size = UDim2.fromScale(1, 0), ZIndex = 12, Parent = hb })
	local label = Text.new({ text = "Hold to release", size = 34, name = "Label", zindex = 14 })
	label.AnchorPoint = Vector2.new(0.5, 0.5)
	label.Position = UDim2.fromScale(0.5, 0.5)
	label.Parent = Skin.content(hold)
	local hit = Util.new("TextButton", { Name = "Hit", Text = "", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 20, Parent = hold })
	local p, holding, done = 0, false, false
	local base = hold.Position
	hit.MouseButton1Down:Connect(function()
		holding = true
		Sound.play("hold")
	end)
	local endConn = UserInputService.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			holding = false
		end
	end)
	local conn
	conn = RunService.RenderStepped:Connect(function(dt)
		if not dlg.Parent then
			conn:Disconnect()
			endConn:Disconnect()
			return
		end
		if done then
			return
		end
		p = Util.clamp(p + (holding and dt * Anim.Speed / HOLD or -dt * 2.5), 0, 1)
		fill.Size = UDim2.fromScale(1, p)
		local amp = p * 6
		hold.Position = base + UDim2.fromOffset((math.random() - 0.5) * amp, (math.random() - 0.5) * amp * 0.5)
		if p >= 1 then
			done = true
			hold.Position = base
			Text.set(label, "Released!")
			local uids = {}
			for _, c in list do
				table.insert(uids, c.uid)
			end
			local ok, res = Net.action("ReleaseCreatures", { uids = uids })
			Sound.play("release")
			UI.fx("leaves", hold)
			if ok then
				UI.notify({ kind = "ok", title = (#list > 1 and (#list .. " creatures") or (sp and sp.name or "Creature")) .. " released", sub = res and res.shillings and ("+" .. Util.fmt(res.shillings) .. " Shillings \u{2022} Field Guide entry kept") or nil, icon = sp and sp.icon })
			end
			task.delay(0.5 / Anim.Speed, function()
				Overlay.hide()
				if onDone then
					onDone()
				end
			end)
		end
	end)
	Button.new({ name = "Cancel", skin = "gray", size = UDim2.fromOffset(60, 54), position = UDim2.new(1, -72, 0, 14), text = "X", textSize = 34, zindex = 12, onClick = function()
		Overlay.hide()
	end }).Parent = dlg
	Anim.popIn(dlg, 0, 0.85)
end

return Release
