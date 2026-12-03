-- ====================================================================================================
-- EGG INVENTORY (web: src/js/15_screens.js "EGGS"). Left: a grid of egg slots with counts; right: the selected egg
-- with hatch time, what it can hatch and the Incubate button (named "Btn_Incubate": the tutorial points at it).
--   Counts: State.eggs[eggId]   Incubate: Net "StartIncubator" { slot, egg } (first free slot), then the
--   incubators pop-up opens.
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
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

local Eggs = {}

function Eggs.init(UI)
	local L = Layout.Windows.eggs
	local sel = Content.Eggs[1].id
	local grid: Frame
	local detail = {}
	local banked

	local function eggById(id: string)
		for _, e in Content.Eggs do
			if e.id == id then
				return e
			end
		end
		return Content.Eggs[1]
	end

	local function renderDetail()
		local e = eggById(sel)
		local have = (State.get("eggs") or {})[e.id] or 0
		Assets.set(detail.icon, e.icon)
		Text.set(detail.name, e.name)
		Text.set((detail.pill :: any).Label, string.upper(Theme.Rarity[e.rarity].name))
		Text.set(detail.time, e.time)
		Text.set(detail.hatches, e.hatches)
		Button.setSkin(detail.button, have > 0 and "green" or "gray")
		Button.setDisabled(detail.button, have <= 0)
		Anim.pop(detail.icon, 0.9)
	end

	local function render()
		Util.clear(grid)
		local counts = State.get("eggs") or {}
		for i, e in Content.Eggs do
			local n = counts[e.id] or 0
			local slot = Util.new("Frame", { Name = "Egg_" .. e.id, BackgroundTransparency = 1, LayoutOrder = i, Parent = grid })
			local s = Skin.new({ skin = "r-" .. e.rarity, name = "Slot", size = UDim2.fromOffset(110, 110), zindex = 2 })
			s.Parent = slot
			local c = Skin.content(s)
			Assets.image(e.icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.52), Size = UDim2.fromOffset(84, 84), ImageTransparency = n > 0 and 0 or 0.35, ZIndex = 8, Parent = c })
			local cnt = Text.new({ text = "x" .. n, size = 22, name = "Count", zindex = 9 })
			cnt.AnchorPoint = Vector2.new(1, 0)
			cnt.Position = UDim2.new(1, -6, 0, 2)
			cnt.Parent = c
			local nm = Text.new({ text = e.name, size = 18, fill = "cream", name = "Name", zindex = 3 })
			nm.AnchorPoint = Vector2.new(0.5, 0)
			nm.Position = UDim2.new(0.5, 0, 0, 116)
			nm.Parent = slot
			if e.id == sel then
				Util.new("UIStroke", { Name = "Selected", Color = Color3.new(1, 1, 1), Thickness = 3, Parent = (s :: any).Body })
			end
			Button.hit(s, function()
				sel = e.id
				render()
				renderDetail()
			end, 20)
		end
		Text.set(banked, "Banked " .. State.eggCount() .. " / " .. (State.get("eggCap") or 30))
	end

	Window.define({
		id = "eggs",
		title = L.title,
		color = L.color,
		icon = "Egg_Moss",
		rect = L,
		vines = "daily",
		hudButton = "Tile_Eggs",
		build = function(w)
			-- "Banked x / 30" box in the header
			local box = Widgets.panel({ name = "Banked", size = UDim2.fromOffset(310, 46), position = UDim2.fromOffset(500, 24), color = "#f4f7fa", transparency = 0.05, corner = 10 })
			box.ZIndex = 28
			box.Parent = w.HeaderContent
			banked = Text.new({ text = "Banked 0 / 30", size = 22, fill = "ink", name = "Label", zindex = 29 })
			banked.AnchorPoint = Vector2.new(0.5, 0.5)
			banked.Position = UDim2.fromScale(0.5, 0.5)
			banked.Parent = box
			grid = Util.new("Frame", { Name = "Grid", BackgroundTransparency = 1, Position = UDim2.fromOffset(24, 20), Size = UDim2.fromOffset(640, 560), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(110, 140), CellPadding = UDim2.fromOffset(18, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			local panel = Widgets.panel({ name = "Detail", size = UDim2.fromOffset(440, 560), position = UDim2.new(1, -464, 0, 20), transparency = 0.7 })
			panel.ZIndex = 20
			panel.Parent = w.Body
			local well = Skin.new({ skin = "r-common", name = "Well", size = UDim2.fromOffset(290, 220), anchor = Vector2.new(0.5, 0), position = UDim2.new(0.5, 0, 0, 16), zindex = 21 })
			well.Parent = panel
			detail.icon = Assets.image(Content.Eggs[1].icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(180, 180), ZIndex = 30, Parent = Skin.content(well) })
			detail.name = Text.new({ text = "", size = 40, name = "EggName", zindex = 22 })
			detail.name.AnchorPoint = Vector2.new(0.5, 0)
			detail.name.Position = UDim2.new(0.5, 0, 0, 246)
			detail.name.Parent = panel
			detail.pill = Widgets.pill({ text = "COMMON", rarity = "common", name = "Rarity" })
			detail.pill.AnchorPoint = Vector2.new(0.5, 0)
			detail.pill.Position = UDim2.new(0.5, 0, 0, 296)
			detail.pill.ZIndex = 22
			detail.pill.Parent = panel
			local function statRow(y: number, label: string, key: string, fill: string)
				local r = Widgets.panel({ name = "Row_" .. key, size = UDim2.new(1, -24, 0, 40), position = UDim2.fromOffset(12, y), transparency = 0.6, stroke = 0 })
				r.ZIndex = 22
				r.Parent = panel
				local l = Text.new({ text = label, size = 20, name = "Label", zindex = 23 })
				l.AnchorPoint = Vector2.new(0, 0.5)
				l.Position = UDim2.new(0, 12, 0.5, 0)
				l.Parent = r
				local v = Text.new({ text = "", size = 22, fill = fill, name = "Value", zindex = 23 })
				v.AnchorPoint = Vector2.new(1, 0.5)
				v.Position = UDim2.new(1, -12, 0.5, 0)
				v.Parent = r
				detail[key] = v
			end
			statRow(340, "Hatch time", "time", "gold")
			statRow(386, "Can hatch", "hatches", "white")
			detail.button = Button.new({ name = "Incubate", skin = "gray", size = UDim2.new(1, -24, 0, 64), position = UDim2.new(0, 12, 1, -80), text = "Incubate", textSize = 34, zindex = 22, onClick = function()
				local free
				for _, inc in State.get("incubators") or {} do
					if not inc.egg then
						free = inc.slot
						break
					end
				end
				if not free then
					UI.notify({ kind = "inv", title = "All incubators are busy", sub = "Hatch one or buy another slot in Upgrades", key = "incfull" })
					return
				end
				local ok, res = Net.action("StartIncubator", { slot = free, egg = sel })
				if ok then
					Window.close()
					UI.showIncubators()
				elseif res then
					UI.notify({ kind = "info", title = res, key = "incfail" })
				end
			end })
			detail.button.Name = "Btn_Incubate"
			detail.button.Parent = panel
			State.changed("eggs"):Connect(function()
				if Window.current == "eggs" then
					render()
					renderDetail()
				end
			end)
		end,
		onOpen = function()
			render()
			renderDetail()
		end,
	})
end

return Eggs
