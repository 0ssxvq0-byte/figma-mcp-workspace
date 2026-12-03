-- ====================================================================================================
-- FIELD GUIDE (web: src/js/15_screens.js "GUIDE"). Header: discovered progress bar. Filter tabs by rarity.
-- Grid of species tiles (silhouette + ??? until discovered). Right: detail with a mini diorama (the same card
-- background layers), name, rarity, job, field note and View Card (opens the 3D card: Screens/CardView).
-- Bottom: milestone per rarity (ready when every species of that rarity is found).
--   Discovered: State.discovered[speciesId] = true
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Window = require(Root.Components.Window)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)
local Button = require(Root.Components.Button)
local Widgets = require(Root.Components.Widgets)

local FieldGuide = {}

function FieldGuide.init(UI)
	local L = Layout.Windows.guide
	local filter = "all"
	local sel = 1
	local grid: ScrollingFrame
	local tabsBar: Frame
	local msBar: Frame
	local progress
	local d = {} -- detail parts

	local function found(id: number): boolean
		return (State.get("discovered") or {})[id] == true
	end

	local function renderDetail()
		local sp = Content.Species[sel]
		if not sp then
			return
		end
		local f = found(sp.id)
		for _, layer in { "sky", "land", "far", "mid" } do
			Assets.set(d[layer], "Card_" .. sp.rarity .. "_" .. layer)
			d[layer].ImageColor3 = f and Color3.new(1, 1, 1) or Color3.fromHex("#5a5f5a")
		end
		Assets.set(d.creature, sp.icon)
		d.creature.ImageColor3 = f and Color3.new(1, 1, 1) or Color3.new(0, 0, 0)
		d.creature.ImageTransparency = f and 0 or 0.35
		d.question.Visible = not f
		Text.set(d.no, "#" .. sp.id)
		Text.set(d.name, f and sp.name or "Undiscovered")
		Text.set((d.pill :: any).Label, string.upper(Theme.Rarity[sp.rarity].name))
		local job = Content.Jobs[sp.job]
		d.job.Visible = f and job ~= nil
		if job then
			Text.set((d.job :: any).Label, job.label)
		end
		Text.set(d.note, f and sp.note or "Hatch this species to fill in its Field Guide entry.")
		Text.set(d.footer, "Field Guide #" .. sp.id)
		d.view.Visible = f
		d.locked.Visible = not f
		Anim.pop(d.scene, 0.95)
	end

	local function renderGrid()
		for _, c in grid:GetChildren() do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local n = 0
		for _, sp in Content.Species do
			if filter == "all" or sp.rarity == filter then
				n += 1
				local f = found(sp.id)
				local t = Skin.new({ skin = f and ("r-" .. sp.rarity) or "unknown", name = "Species_" .. sp.id, size = UDim2.fromOffset(120, 110) })
				t.LayoutOrder = sp.id
				t.Parent = grid
				local c = Skin.content(t)
				local ic = Assets.image(sp.icon, { Name = "Icon", AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 8), Size = UDim2.fromOffset(66, 66), ZIndex = 8, Parent = c })
				if not f then
					ic.ImageColor3 = Color3.new(0, 0, 0)
					ic.ImageTransparency = 0.45
				end
				local nm = Text.new({ text = f and sp.name or "???", size = 15, name = "Name", zindex = 9 })
				nm.AnchorPoint = Vector2.new(0.5, 1)
				nm.Position = UDim2.new(0.5, 0, 1, -6)
				nm.Parent = c
				if sp.id == sel then
					Util.new("UIStroke", { Name = "Selected", Color = Color3.new(1, 1, 1), Thickness = 3, Parent = (t :: any).Body })
				end
				Button.hit(t, function()
					sel = sp.id
					renderGrid()
					renderDetail()
				end, 20)
			end
		end
		grid.CanvasPosition = Vector2.zero
	end

	local function renderCounts()
		local total, got = #Content.Species, 0
		local per = {}
		for _, sp in Content.Species do
			per[sp.rarity] = per[sp.rarity] or { n = 0, f = 0 }
			per[sp.rarity].n += 1
			if found(sp.id) then
				got += 1
				per[sp.rarity].f += 1
			end
		end
		Widgets.setBar(progress, got / total, nil, got .. " / " .. total .. " discovered")
		for _, b in tabsBar:GetChildren() do
			local r = b:GetAttribute("Rarity")
			if r then
				Button.setText(b, (r == "all" and "All " .. got .. "/" .. total) or (Theme.Rarity[r].name .. " " .. per[r].f .. "/" .. per[r].n))
			end
		end
		for _, m in msBar:GetChildren() do
			local r = m:GetAttribute("Rarity")
			if r then
				local p = per[r] or { n = 0, f = 0 }
				Text.set(m:FindFirstChild("Count", true), string.upper(r) .. " " .. p.f .. "/" .. p.n)
				Skin.disabled(m, p.f < p.n)
			end
		end
	end

	Window.define({
		id = "guide",
		title = L.title,
		color = L.color,
		icon = "book",
		rect = L,
		vines = "daily",
		hudButton = "Tile_FieldGuide",
		build = function(w)
			progress = Widgets.bar({ name = "Progress", size = UDim2.fromOffset(330, 46), fill = "green", value = 0, left = "0 / 30 discovered", textSize = 24 })
			progress.Position = UDim2.fromOffset(560, 24)
			progress.ZIndex = 28
			progress.Parent = w.HeaderContent
			;(progress :: any).Left.AnchorPoint = Vector2.new(0.5, 0.5)
			;(progress :: any).Left.Position = UDim2.fromScale(0.5, 0.5)
			-- filter tabs
			tabsBar = Util.new("Frame", { Name = "Filters", BackgroundTransparency = 1, Position = UDim2.fromOffset(18, 14), Size = UDim2.new(1, -36, 0, 42), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 10) }),
			})
			local list = { "all" }
			for _, r in Theme.RarityOrder do
				table.insert(list, r)
			end
			for i, r in list do
				local b = Button.new({ name = "Filter_" .. r, skin = r == "all" and "blue" or ("r-" .. r), size = UDim2.fromOffset(148, 40), text = r, textSize = 18, onClick = function()
					filter = r
					renderGrid()
				end })
				b:SetAttribute("Rarity", r)
				b.LayoutOrder = i
				b.Parent = tabsBar
			end
			grid = Util.new("ScrollingFrame", { Name = "Species", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(18, 70), Size = UDim2.fromOffset(740, 410), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 8, ElasticBehavior = Enum.ElasticBehavior.Never, ZIndex = 20, Parent = w.Body }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(130, 120), CellPadding = UDim2.fromOffset(16, 14), SortOrder = Enum.SortOrder.LayoutOrder }),
				Util.new("UIPadding", { PaddingTop = UDim.new(0, 6), PaddingLeft = UDim.new(0, 6) }),
			})
			-- detail
			local det = Widgets.panel({ name = "Detail", size = UDim2.fromOffset(360, 410), position = UDim2.new(1, -378, 0, 70), transparency = 0.6 })
			det.ZIndex = 20
			det.Parent = w.Body
			d.scene = Util.new("Frame", { Name = "Scene", BackgroundColor3 = Color3.fromHex("#0a121a"), Position = UDim2.fromOffset(12, 12), Size = UDim2.fromOffset(336, 150), ClipsDescendants = true, ZIndex = 21, Parent = det }, {
				Util.new("UICorner", { CornerRadius = UDim.new(0, 12) }),
				Util.new("UIStroke", { Color = Color3.fromHex("#95c6f2"), Thickness = 3 }),
			})
			for i, layer in { "sky", "land", "far", "mid" } do
				d[layer] = Assets.image(nil, { Name = layer, ScaleType = Enum.ScaleType.Crop, Size = UDim2.fromScale(1, 1), ZIndex = 21 + i, Parent = d.scene })
			end
			d.creature = Assets.image(nil, { Name = "Creature", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -6), Size = UDim2.fromOffset(120, 120), ZIndex = 27, Parent = d.scene })
			d.question = Text.new({ text = "?", size = 90, name = "Question", zindex = 28 })
			d.question.AnchorPoint = Vector2.new(0.5, 0.5)
			d.question.Position = UDim2.fromScale(0.5, 0.45)
			d.question.Parent = d.scene
			d.no = Text.new({ text = "#1", size = 20, name = "Number", zindex = 28 })
			d.no.AnchorPoint = Vector2.new(1, 0)
			d.no.Position = UDim2.new(1, -10, 0, 6)
			d.no.Parent = d.scene
			d.name = Text.new({ text = "", size = 30, name = "SpeciesName", zindex = 22 })
			d.name.AnchorPoint = Vector2.new(0.5, 0)
			d.name.Position = UDim2.new(0.5, 0, 0, 168)
			d.name.Parent = det
			local chips = Util.new("Frame", { Name = "Chips", BackgroundTransparency = 1, Position = UDim2.fromOffset(12, 206), Size = UDim2.new(1, -24, 0, 34), ZIndex = 22, Parent = det }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 8) }),
			})
			d.pill = Widgets.pill({ text = "COMMON", rarity = "rare", name = "Rarity" })
			d.pill.Parent = chips
			d.job = Widgets.chip({ text = "", textSize = 18, name = "Job" })
			d.job.Parent = chips
			local noteBox = Widgets.panel({ name = "Note", size = UDim2.new(1, -24, 0, 70), position = UDim2.fromOffset(12, 248), transparency = 0.55, stroke = 0 })
			noteBox.ZIndex = 22
			noteBox.Parent = det
			d.note = Text.new({ text = "", size = 19, wrap = true, w = 312, h = 64, name = "Text", zindex = 23 })
			d.note.Position = UDim2.fromOffset(12, 3)
			d.note.Parent = noteBox
			d.footer = Text.new({ text = "", size = 16, fill = "cream", name = "Footer", zindex = 22 })
			d.footer.Position = UDim2.fromOffset(14, 324)
			d.footer.Parent = det
			d.view = Button.new({ name = "ViewCard", skin = "gold", size = UDim2.new(1, -24, 0, 54), position = UDim2.new(0, 12, 1, -66), icon = "star", iconSize = 30, text = "View Card", textSize = 28, zindex = 22, onClick = function()
				UI.viewCard(Content.Species[sel])
			end })
			d.view.Parent = det
			d.locked = Button.new({ name = "NotFound", skin = "gray", size = UDim2.new(1, -24, 0, 54), position = UDim2.new(0, 12, 1, -66), icon = "lock", iconSize = 28, text = "Not found yet", textSize = 26, disabled = true, zindex = 22 })
			d.locked.Parent = det
			-- milestones
			msBar = Util.new("Frame", { Name = "Milestones", BackgroundTransparency = 1, Position = UDim2.new(0, 18, 1, -88), Size = UDim2.new(1, -36, 0, 72), ZIndex = 20, Parent = w.Body }, {
				Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 12) }),
			})
			for i, m in Content.GuideMilestones do
				local s = Skin.new({ skin = "r-" .. m.rarity, name = "Milestone_" .. m.rarity, size = UDim2.fromOffset(176, 70) })
				s:SetAttribute("Rarity", m.rarity)
				s.LayoutOrder = i
				s.Parent = msBar
				local c = Skin.content(s)
				Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Parent = c })
				Text.new({ text = "", size = 15, name = "Count", zindex = 9 }).Parent = c
				local rw = Text.new({ text = m.reward, size = 24, fill = "gold", name = "Reward", zindex = 9 })
				rw.LayoutOrder = 2
				rw.Parent = c
			end
			State.changed("discovered"):Connect(function()
				if Window.current == "guide" then
					renderCounts()
					renderGrid()
					renderDetail()
				end
			end)
		end,
		onOpen = function()
			renderCounts()
			renderGrid()
			renderDetail()
		end,
	})
end

return FieldGuide
