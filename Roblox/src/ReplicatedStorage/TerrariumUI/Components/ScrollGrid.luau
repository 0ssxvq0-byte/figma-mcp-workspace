-- ====================================================================================================
-- SCROLLGRID: a scrolling grid whose tiles POP IN as they scroll into view and tuck away as they leave
-- (web: IntersectionObserver + .rv / .rv-in classes in the Store and Advent Calendar).
--
--   local g = ScrollGrid.new({ size = UDim2..., cell = Vector2.new(232, 232), gap = Vector2.new(16, 18), columns = 4 })
--   local tile = ScrollGrid.add(g, function(inner) ...build the tile inside `inner`... end, { span = 2 })
--   ScrollGrid.clear(g);  ScrollGrid.scrollTo(g, tile)
--
-- How the pop-in works in Roblox: every cell is an empty slot Frame placed by the grid; the visible tile is a child
-- "Inner" with a UIScale + offset. On every CanvasPosition change each slot's AbsolutePosition is compared with the
-- scrolling frame's window; slots entering get tweened in (rise 46px + scale .9 -> 1 + fade, 70ms stagger per batch),
-- slots leaving get reset so they animate again next time. Wide tiles (span) are placed manually (no UIGridLayout)
-- so a 2-wide tile never leaves a gap.
-- ====================================================================================================
local RunService = game:GetService("RunService")
local Theme = require(script.Parent.Parent.Config.Theme)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)

local ScrollGrid = {}
-- per-grid data lives here (Instances cannot hold Lua fields)
local DATA: { [Instance]: { cursor: { col: number, y: number, rowH: number }, check: () -> () } } = setmetatable({}, { __mode = "k" }) :: any

function ScrollGrid.new(o: { [string]: any }): ScrollingFrame
	local sf = Util.new("ScrollingFrame", {
		Name = o.name or "Grid",
		Size = o.size or UDim2.fromScale(1, 1),
		Position = o.position or UDim2.new(),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ScrollBarThickness = 8,
		ScrollBarImageColor3 = Color3.new(1, 1, 1),
		ScrollBarImageTransparency = 0.7,
		ElasticBehavior = Enum.ElasticBehavior.Never, -- the scroll stops exactly at the last row
		ScrollingDirection = Enum.ScrollingDirection.Y,
		CanvasSize = UDim2.new(),
		VerticalScrollBarInset = Enum.ScrollBarInset.ScrollBar,
	})
	sf:SetAttribute("CellW", o.cell and o.cell.X or 232)
	sf:SetAttribute("CellH", o.cell and o.cell.Y or 232)
	sf:SetAttribute("GapX", o.gap and o.gap.X or 16)
	sf:SetAttribute("GapY", o.gap and o.gap.Y or 18)
	sf:SetAttribute("Columns", o.columns or 4)
	sf:SetAttribute("Pad", o.pad or 8)
	sf:SetAttribute("Count", 0)
	local data = { cursor = { col = 0, y = 0, rowH = 0 }, check = function() end }
	DATA[sf] = data
	local pending = 0
	local function check()
		local top, bottom = sf.AbsolutePosition.Y, sf.AbsolutePosition.Y + sf.AbsoluteSize.Y
		local batch = 0
		for _, slot in sf:GetChildren() do
			if slot:IsA("Frame") and slot:FindFirstChild("Inner") then
				local inner = (slot :: any).Inner
				local y0, y1 = slot.AbsolutePosition.Y, slot.AbsolutePosition.Y + slot.AbsoluteSize.Y
				local visible = y1 > top + 8 and y0 < bottom - 8
				local shown = slot:GetAttribute("Shown") == true
				if visible and not shown then
					slot:SetAttribute("Shown", true)
					local above = y0 < top
					local s = Anim.scale(inner)
					inner.Position = UDim2.fromOffset(0, above and -40 or 46)
					s.Scale = above and 0.92 or 0.9
					inner.Visible = true
					local d = batch * Theme.Motion.scrollPopStep
					batch += 1
					Anim.to(inner, 0.46, { Position = UDim2.fromOffset(0, 0) }, "back", d)
					Anim.to(s, 0.46, { Scale = 1 }, "back", d)
				elseif not visible and shown then
					slot:SetAttribute("Shown", false)
					inner.Visible = false
				end
			end
		end
	end
	sf:GetPropertyChangedSignal("CanvasPosition"):Connect(check)
	sf:GetPropertyChangedSignal("AbsoluteSize"):Connect(check)
	data.check = function()
		pending += 1
		local my = pending
		task.defer(function()
			RunService.Heartbeat:Wait()
			if my == pending then
				check()
			end
		end)
	end
	return sf
end

-- add a tile. build(inner) fills it. o.span = columns wide (1..Columns), o.height = this tile's height (default CellH).
-- A row is as tall as its tallest tile; a span = Columns tile (e.g. a section divider) takes a whole row.
function ScrollGrid.add(sf: ScrollingFrame, build: (Frame) -> (), o: { [string]: any }?): Frame
	local cw, ch = sf:GetAttribute("CellW"), sf:GetAttribute("CellH")
	local gx, gy = sf:GetAttribute("GapX"), sf:GetAttribute("GapY")
	local cols, pad = sf:GetAttribute("Columns"), sf:GetAttribute("Pad")
	local span = math.clamp((o and o.span) or 1, 1, cols)
	local h = (o and o.height) or ch
	local cur = DATA[sf].cursor
	if cur.col + span > cols then
		cur.col = 0
		cur.y += cur.rowH + gy
		cur.rowH = 0
	end
	local n = sf:GetAttribute("Count") + 1
	sf:SetAttribute("Count", n)
	local slot = Util.new("Frame", {
		Name = (o and o.name) or ("Tile_" .. string.format("%02d", n)),
		BackgroundTransparency = 1,
		Size = UDim2.fromOffset(cw * span + gx * (span - 1), h),
		Position = UDim2.fromOffset(pad + cur.col * (cw + gx), pad + cur.y),
		LayoutOrder = n,
		Parent = sf,
	})
	local inner = Util.new("Frame", { Name = "Inner", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Visible = false, Parent = slot })
	build(inner)
	cur.col += span
	cur.rowH = math.max(cur.rowH, h)
	sf.CanvasSize = UDim2.fromOffset(0, pad * 2 + cur.y + cur.rowH + 12)
	DATA[sf].check()
	return slot
end

function ScrollGrid.clear(sf: ScrollingFrame)
	for _, c in sf:GetChildren() do
		if c:IsA("Frame") then
			c:Destroy()
		end
	end
	local cur = DATA[sf].cursor
	cur.col, cur.y, cur.rowH = 0, 0, 0
	sf:SetAttribute("Count", 0)
	sf.CanvasSize = UDim2.new()
	sf.CanvasPosition = Vector2.zero
end

function ScrollGrid.scrollTo(sf: ScrollingFrame, slot: Frame)
	local y = slot.Position.Y.Offset - 20
	local maxY = math.max(0, sf.CanvasSize.Y.Offset - sf.AbsoluteWindowSize.Y)
	sf.CanvasPosition = Vector2.new(0, Util.clamp(y, 0, maxY))
end

-- re-run the visibility check (call after opening the window that holds the grid)
function ScrollGrid.refresh(sf: ScrollingFrame)
	for _, slot in sf:GetChildren() do
		if slot:IsA("Frame") then
			slot:SetAttribute("Shown", false)
		end
	end
	DATA[sf].check()
end

return ScrollGrid
