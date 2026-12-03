-- ====================================================================================================
-- SETTINGS (web: src/js/15_screens.js "SETTINGS"). Two columns of rows + a Codes bar.
--   AUDIO: Music, Ambience, UI Sounds (sliders 0..100)        WORLD: Environment Animation (toggle), Graphics (4 steps)
--   CREATURES: Arachnophobia (4 steps), Cute Creatures         GAMEPLAY: PvP, Screen Shake
--   CODES: text box + Redeem -> Net "RedeemCode" { code }
-- Every change -> Net "SetSetting" { key, value } (the server saves it and pushes State.settings back).
-- Local-only effects are applied immediately here (volume, particles, animation speed live in the client).
-- ====================================================================================================
local Root = script.Parent.Parent
local Layout = require(Root.Config.Layout)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)
local Particles = require(Root.Components.Particles)

local Settings = {}

local QUALITY = { "Low", "Medium", "High", "Ultra" }
local ARACH = { "Off", "Mild", "Moderate", "Full Safe" }

local function set(key: string, value: any)
	local s = table.clone(State.get("settings") or {})
	s[key] = value
	State.set("settings", s) -- instant local feedback; the server confirms
	task.spawn(Net.action, "SetSetting", { key = key, value = value })
	if key == "particles" then
		Particles.Enabled = value ~= false
	end
end

function Settings.init(UI)
	local L = Layout.Windows.settings

	local function row(parent: Instance, order: number, icon: string, title: string, sub: string): Frame
		local r = Skin.new({ skin = "earth", name = "Row_" .. title:gsub("%s", ""), size = UDim2.new(1, 0, 0, 62), corner = 8, drop = 2 })
		r.LayoutOrder = order
		r.Parent = parent
		local c = Skin.content(r)
		Assets.image(icon, { Name = "Icon", Position = UDim2.fromOffset(8, 9), Size = UDim2.fromOffset(44, 44), ZIndex = 9, Parent = c })
		local t = Text.new({ text = title, size = 26, name = "Title", zindex = 9 })
		t.Position = UDim2.fromOffset(60, 4)
		t.Parent = c
		local s = Text.new({ text = sub, size = 15, fill = "cream", name = "Sub", zindex = 9 })
		s.Position = UDim2.fromOffset(60, 36)
		s.Parent = c
		return c
	end
	local function heading(parent: Instance, order: number, text: string)
		local h = Text.new({ text = text, size = 24, fill = "cream", name = "Heading_" .. text, align = "left" })
		h.LayoutOrder = order
		h.Parent = parent
	end
	local function slider(c: Frame, key: string, value: number)
		local pct = Text.new({ text = value .. "%", size = 20, name = "Value", zindex = 9 })
		pct.AnchorPoint = Vector2.new(1, 0.5)
		pct.Position = UDim2.new(1, -14, 0.5, 0)
		pct.Parent = c
		local s = Widgets.slider({ value = value, width = 160, onChange = function(v)
			Text.set(pct, v .. "%")
			set(key, v)
		end })
		s.AnchorPoint = Vector2.new(1, 0.5)
		s.Position = UDim2.new(1, -86, 0.5, 0)
		s.ZIndex = 9
		s.Parent = c
	end
	local function steps(c: Frame, key: string, labels: { string }, current: number)
		local s = Widgets.slider({ value = current, min = 1, max = #labels, width = 200, onChange = function(v)
			set(key, key == "quality" and labels[v] or (v - 1))
		end })
		s.AnchorPoint = Vector2.new(1, 0.5)
		s.Position = UDim2.new(1, -24, 0.5, -8)
		s.ZIndex = 9
		s.Parent = c
		local lab = Util.new("Frame", { Name = "StepLabels", BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -10, 1, -2), Size = UDim2.fromOffset(230, 18), ZIndex = 9, Parent = c }, {
			Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 12) }),
		})
		for i, l in labels do
			local t = Text.new({ text = l, size = 13, fill = "muted", name = "Step" .. i, zindex = 9 })
			t.LayoutOrder = i
			t.Parent = lab
		end
	end
	local function toggle(c: Frame, key: string, on: boolean)
		local t = Widgets.toggle({ on = on, onChange = function(v)
			set(key, v)
		end })
		t.AnchorPoint = Vector2.new(1, 0.5)
		t.Position = UDim2.new(1, -14, 0.5, 0)
		t.ZIndex = 9
		t.Parent = c
	end

	local function build(w)
		local s = State.get("settings") or {}
		local function column(x: number, name: string): Frame
			return Util.new("Frame", { Name = name, BackgroundTransparency = 1, Position = UDim2.fromOffset(x, 12), Size = UDim2.fromOffset(548, 460), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
		end
		local left, right = column(18, "Left"), column(600, "Right")
		heading(left, 1, "AUDIO")
		slider(row(left, 2, "music", "Music", "Background music"), "music", s.music or 70)
		slider(row(left, 3, "Decor_Fern", "Ambience", "Birds, wind and bugs"), "ambience", s.ambience or 55)
		slider(row(left, 4, "sound", "UI Sounds", "Buttons and menus"), "sfx", s.sfx or 80)
		heading(left, 5, "WORLD")
		toggle(row(left, 6, "Event_ClearDay", "Environment Animation", "Swaying trees and grass"), "envAnim", s.envAnim ~= false)
		steps(row(left, 7, "star", "Graphics", "Quality"), "quality", QUALITY, table.find(QUALITY, s.quality or "High") or 3)
		heading(right, 1, "CREATURES")
		steps(row(right, 2, "skull", "Arachnophobia", "Spider look"), "arachnophobia", ARACH, (s.arachnophobia or 0) + 1)
		toggle(row(right, 3, "heart", "Cute Creatures", "Friendlier-looking creatures"), "cuteCreatures", s.cuteCreatures == true)
		heading(right, 4, "GAMEPLAY")
		toggle(row(right, 5, "sword", "PvP", "Let other players fight you"), "pvp", s.pvp == true)
		toggle(row(right, 6, "star", "Screen Shake", "Shake on big hatches"), "shake", s.shake ~= false)
		-- codes
		local codes = Skin.new({ skin = "earth", name = "Codes", size = UDim2.new(1, -36, 0, 76), position = UDim2.new(0, 18, 1, -92), corner = 10 })
		codes.ZIndex = 20
		codes.Parent = w.Body
		local cc = Skin.content(codes)
		local lbl = Text.new({ text = "CODES", size = 26, name = "Label", zindex = 9 })
		lbl.AnchorPoint = Vector2.new(0, 0.5)
		lbl.Position = UDim2.new(0, 16, 0.5, 0)
		lbl.Parent = cc
		local box = Widgets.input({ placeholder = "Enter code", width = 790, height = 50 })
		box.AnchorPoint = Vector2.new(0, 0.5)
		box.Position = UDim2.new(0, 118, 0.5, 0)
		box.ZIndex = 9
		box.Parent = cc
		Button.new({ name = "Redeem", skin = "green", size = UDim2.fromOffset(170, 54), position = UDim2.new(1, -186, 0, 11), text = "Redeem", textSize = 28, zindex = 9, onClick = function()
			local code = box.Text
			if code == "" then
				return
			end
			local ok, res = Net.action("RedeemCode", { code = code })
			if ok then
				box.Text = ""
				Sound.play("unlock")
				UI.notify({ kind = "code", title = "Code redeemed!", sub = res and tostring(res) or nil, key = "code" })
			else
				UI.notify({ kind = "inv", title = res or "That code doesn't work", key = "code" })
			end
		end }).Parent = cc
	end

	Window.define({
		id = "settings",
		title = L.title,
		color = L.color,
		icon = "settings",
		rect = L,
		vines = "settings",
		hudButton = "Btn_Settings",
		build = build,
	})
end

return Settings
