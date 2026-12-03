-- ====================================================================================================
-- REBIRTH (web: src/js/15_screens.js "REBIRTH"). Left: NEXT REBIRTH plate (current > next), requirement rows with
-- progress bars and a check/clock. Right: reward rows, then the REBIRTH button (locked until every requirement is
-- met) with the "Resets / Keeps" note. Values come from State (shillings, bio, discovered count, rebirths).
--   Requirements / rewards: Content.Rebirth (send real numbers from your server if they change per rebirth)
--   Rebirth -> Net "Rebirth"
-- ====================================================================================================
local Root = script.Parent.Parent
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)

local Rebirth = {}

local function statValue(stat: string): number
	if stat == "discovered" then
		return State.discoveredCount()
	end
	return State.get(stat) or 0
end

function Rebirth.init(UI)
	local L = Layout.Windows.rebirth
	local parts = {}
	local function refresh()
		local r = State.get("rebirths") or 0
		Text.set(parts.cur, tostring(r))
		Text.set(parts.nxt, tostring(r + 1))
		local all = true
		for i, q in Content.Rebirth.requirements do
			local v = statValue(q.stat)
			local p = math.min(1, v / q.goal)
			if p < 1 then
				all = false
			end
			local row = parts.req[i]
			Widgets.setBar(row.bar, p, math.floor(p * 100) .. "%", Util.fmt(v) .. " / " .. Util.fmt(q.goal))
			Assets.set(row.status, p >= 1 and "check" or "clock")
			row.status.ImageTransparency = p >= 1 and 0 or 0.3
		end
		Button.setSkin(parts.button, all and "purple" or "gray")
		Button.setDisabled(parts.button, not all)
		Button.setIcon(parts.button, all and "rebirth" or "lock")
	end
	Window.define({
		id = "rebirth",
		title = L.title,
		color = L.color,
		icon = "rebirth",
		rect = L,
		vines = "daily",
		hudButton = "Btn_Rebirth",
		build = function(w)
			local left = Util.new("Frame", { Name = "Left", BackgroundTransparency = 1, Position = UDim2.fromOffset(22, 16), Size = UDim2.fromOffset(540, 560), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local plate = Skin.new({ skin = "purple", name = "NextRebirth", size = UDim2.fromOffset(540, 180), corner = 12 })
			plate.LayoutOrder = 1
			plate.Parent = left
			local pc = Skin.content(plate)
			local rays = Assets.image("Rays_God", { Name = "Rays", ImageTransparency = 0.7, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.6), Size = UDim2.fromOffset(460, 460), ZIndex = 6, Parent = pc })
			local _ = rays
			local h = Text.new({ text = "NEXT REBIRTH", size = 24, name = "Heading", zindex = 9 })
			h.AnchorPoint = Vector2.new(0.5, 0)
			h.Position = UDim2.new(0.5, 0, 0, 8)
			h.Parent = pc
			local nums = Util.new("Frame", { Name = "Numbers", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.6), AutomaticSize = Enum.AutomaticSize.XY, ZIndex = 9, Parent = pc }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			Assets.image("rebirth", { Name = "Icon", Size = UDim2.fromOffset(96, 96), LayoutOrder = 1, ZIndex = 9, Parent = nums })
			parts.cur = Text.new({ text = "0", size = 100, name = "Current", zindex = 9 })
			parts.cur.LayoutOrder = 2
			parts.cur.Parent = nums
			local arrow = Text.new({ text = ">", size = 70, fill = "gold", name = "Arrow", zindex = 9 })
			arrow.LayoutOrder = 3
			arrow.Parent = nums
			parts.nxt = Text.new({ text = "1", size = 100, fill = "green", name = "Next", zindex = 9 })
			parts.nxt.LayoutOrder = 4
			parts.nxt.Parent = nums
			local rh = Text.new({ text = "REQUIREMENTS", size = 26, fill = "cream", name = "RequirementsHeading" })
			rh.LayoutOrder = 2
			rh.Parent = left
			parts.req = {}
			for i, q in Content.Rebirth.requirements do
				local row = Widgets.panel({ name = "Requirement_" .. q.stat, size = UDim2.fromOffset(540, 96), transparency = 0.7 })
				row.LayoutOrder = 2 + i
				row.Parent = left
				Assets.image(q.icon, { Name = "Icon", Position = UDim2.fromOffset(12, 16), Size = UDim2.fromOffset(64, 64), Parent = row })
				local t = Text.new({ text = q.label, size = 28, name = "Label" })
				t.Position = UDim2.fromOffset(88, 8)
				t.Parent = row
				local bar = Widgets.bar({ name = "Progress", size = UDim2.fromOffset(370, 30), height = 30, fill = i == 1 and "gold" or "green", left = "", right = "", textSize = 19 })
				bar.Position = UDim2.fromOffset(88, 52)
				bar.Parent = row
				local status = Assets.image("clock", { Name = "Status", AnchorPoint = Vector2.new(1, 0.5), Position = UDim2.new(1, -12, 0.5, 0), Size = UDim2.fromOffset(44, 44), Parent = row })
				parts.req[i] = { bar = bar, status = status }
			end
			local right = Util.new("Frame", { Name = "Right", BackgroundTransparency = 1, Position = UDim2.new(0, 590, 0, 16), Size = UDim2.fromOffset(554, 560), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local rw = Text.new({ text = "REWARDS", size = 26, fill = "cream", name = "RewardsHeading" })
			rw.Parent = right
			for i, r in Content.Rebirth.rewards do
				local s = Skin.new({ skin = r.skin, name = "Reward_" .. r.title:gsub("%s", ""), size = UDim2.fromOffset(554, 104), corner = 10 })
				s.LayoutOrder = i
				s.Parent = right
				local c = Skin.content(s)
				Assets.image(r.icon, { Name = "Icon", Position = UDim2.fromOffset(14, 13), Size = UDim2.fromOffset(78, 78), ZIndex = 9, Parent = c })
				local t = Text.new({ text = r.title, size = 34, name = "Title", zindex = 9 })
				t.Position = UDim2.fromOffset(106, 12)
				t.Parent = c
				local dsc = Text.new({ text = r.desc, size = 19, fill = "cream", name = "Desc", zindex = 9 })
				dsc.Position = UDim2.fromOffset(106, 58)
				dsc.Parent = c
				local v = Text.new({ text = r.value, size = 34, fill = r.fill, name = "Value", zindex = 9 })
				v.AnchorPoint = Vector2.new(1, 0.5)
				v.Position = UDim2.new(1, -20, 0.5, 0)
				v.Parent = c
			end
			local act = Widgets.panel({ name = "Action", size = UDim2.fromOffset(554, 110), transparency = 0.78 })
			act.LayoutOrder = 10
			act.Parent = right
			parts.button = Button.new({ name = "DoRebirth", skin = "gray", size = UDim2.fromOffset(250, 76), position = UDim2.fromOffset(14, 16), icon = "lock", iconSize = 36, text = "REBIRTH", textSize = 36, disabled = true, onClick = function()
				local ok, res = Net.action("Rebirth", {})
				if ok then
					Window.close()
					UI.flash(1)
					UI.notify({ kind = "ok", title = "Rebirth complete!", sub = "Rebirth " .. (State.get("rebirths") or 0), icon = "rebirth" })
				elseif res then
					UI.notify({ kind = "info", title = res, key = "rbfail" })
				end
			end })
			parts.button.Parent = act
			local note = Text.new({ text = "Resets Shillings & upgrades.\nKeeps creatures & Field Guide.", size = 18, fill = "cream", align = "left", name = "Note" })
			note.Position = UDim2.fromOffset(280, 30)
			note.Parent = act
			for _, k in { "rebirths", "shillings", "bio", "discovered" } do
				State.changed(k):Connect(function()
					if Window.current == "rebirth" then
						refresh()
					end
				end)
			end
		end,
		onOpen = function()
			refresh()
		end,
	})
	local _ = Anim
end

return Rebirth
