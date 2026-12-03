-- ====================================================================================================
-- NOTIFY: toasts (top centre stack, duplicates merge into "x3"), the admin broadcast banner and the event card.
-- (web: src/js/07_notify.js)
--
--   Notify.toast({ kind = "ok", title = "Saved!", sub = "Settings", icon = "check", key = "save", dur = 3.4 })
--     kinds: ok, info, gift, egg, species, shop, code, pvp, safe, money / tank / inv (= errors: red + shake + error sound)
--   Notify.banner({ text = "Double luck for 10 minutes!", from = "Admin" })
--   Notify.event({ icon = "Event_Snowfall", title = "Snowfall!", sub = "Snowy eggs hatch more often", color = "blue" })
-- The server can trigger the same through Net (UI_Notify / UI_Broadcast). Max 5 toasts on screen.
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local Sound = require(Root.Core.Sound)
local Net = require(Root.Core.Net)
local Stage = require(Root.Components.Stage)
local Text = require(Root.Components.Text)
local Skin = require(Root.Components.Skin)

local Notify = {}

local KINDS = {
	egg = { c = "#6ada12", icon = "Egg_Moss" },
	species = { c = "#16a0f7", icon = "FieldGuide" },
	money = { c = "#f5173f", icon = "warn", bad = true },
	tank = { c = "#f5173f", icon = "warn", bad = true },
	inv = { c = "#f5173f", icon = "warn", bad = true },
	ok = { c = "#6ada12", icon = "check" },
	info = { c = "#16a0f7", icon = "info" },
	shop = { c = "#ff8a1a", icon = "Decor_Fern" },
	pvp = { c = "#f5173f", icon = "sword" },
	safe = { c = "#6ada12", icon = "shield" },
	gift = { c = "#ffc10a", icon = "gift" },
	code = { c = "#b133fa", icon = "codes" },
	hatch = { c = "#ffc10a", icon = "star" },
}

local holder: Frame
local live = {} -- { key, n, frame, count, closeAt }

function Notify.init()
	local layer = Stage.layer("Toasts")
	holder = Util.new("Frame", { Name = "Toasts", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 148), Size = UDim2.fromOffset(760, 500), Parent = layer }, {
		Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	Net.notified:Connect(function(p)
		Notify.toast(p)
	end)
	Net.broadcast:Connect(function(p)
		Notify.banner(p)
	end)
	task.spawn(function()
		while true do
			task.wait(0.2)
			local now = os.clock()
			for _, t in table.clone(live) do
				if now >= t.closeAt then
					Notify.close(t)
				end
			end
		end
	end)
end

local order = 0
function Notify.toast(o: { [string]: any })
	local k = KINDS[o.kind or "info"] or KINDS.info
	local col = o.color and (Theme.Rarity[o.color] and Theme.Rarity[o.color].col or o.color) or k.c
	local key = o.key or o.title
	local dur = (o.dur or 3.4) / Anim.Speed
	for _, t in live do
		if t.key == key then
			t.n += 1
			Text.set(t.count, "x" .. t.n)
			t.count.Visible = true
			t.closeAt = os.clock() + dur
			Anim.shake(t.inner, 5, 0.3)
			Sound.play("tick", { volume = 0.3 })
			return t
		end
	end
	order -= 1
	local slot = Util.new("Frame", { Name = "Toast", BackgroundTransparency = 1, Size = UDim2.fromOffset(720, 66), LayoutOrder = order, Parent = holder })
	local inner = Util.new("Frame", { Name = "Inner", BackgroundColor3 = Color3.fromHex("#0b1220"), BackgroundTransparency = 0.18, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(700, 60), Parent = slot }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 30) }),
		-- dark centre fading out to both sides (web: the banner gradient)
		Util.new("UIGradient", { Transparency = Util.nseq({ { 0, 1 }, { 0.12, 0.15 }, { 0.88, 0.15 }, { 1, 1 } }) }),
	})
	-- coloured underline
	Util.new("Frame", { Name = "Underline", BackgroundColor3 = Color3.fromHex(col), Size = UDim2.new(0.62, 0, 0, 3), AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, 0), BorderSizePixel = 0, Parent = inner }, {
		Util.new("UIGradient", { Transparency = Util.nseq({ { 0, 1 }, { 0.5, 0 }, { 1, 1 } }) }),
	})
	local row = Util.new("Frame", { Name = "Row", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Parent = inner }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	Assets.image(o.icon or k.icon, { Name = "Icon", Size = UDim2.fromOffset(40, 40), LayoutOrder = 1, Parent = row })
	local txt = Util.new("Frame", { Name = "Texts", BackgroundTransparency = 1, AutomaticSize = Enum.AutomaticSize.XY, LayoutOrder = 2, Parent = row }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, VerticalAlignment = Enum.VerticalAlignment.Bottom, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local title = Text.new({ text = o.title or "", size = 26, name = "Title" })
	title.LayoutOrder = 1
	title.Parent = txt
	if o.color and Theme.Rarity[o.color] then
		local r = Theme.Rarity[o.color]
		Text.fill(title, { "#ffffff", r.light, r.col })
	end
	if o.sub then
		local sub = Text.new({ text = o.sub, size = 17, fill = "cream", name = "Sub" })
		sub.LayoutOrder = 2
		sub.Parent = txt
	end
	local count = Text.new({ text = "", size = 22, fill = "gold", name = "Count" })
	count.LayoutOrder = 3
	count.Visible = false
	count.Parent = row
	local hit = Util.new("TextButton", { Name = "Hit", Text = "", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 10, Parent = inner })
	local rec = { key = key, n = 1, slot = slot, inner = inner, count = count, closeAt = os.clock() + dur }
	hit.Activated:Connect(function()
		Notify.close(rec)
	end)
	table.insert(live, 1, rec)
	if #live > 5 then
		Notify.close(live[#live])
	end
	-- appear: grow sideways from 85% + drop in
	local s = Anim.scale(inner)
	s.Scale = 0.85
	inner.Position = UDim2.new(0.5, 0, 0.5, -10)
	Anim.to(s, 0.38, { Scale = 1 }, "out")
	Anim.to(inner, 0.38, { Position = UDim2.fromScale(0.5, 0.5) }, "out")
	if k.bad then
		Sound.play("error")
		Anim.delay(0.22, function()
			Anim.shake(inner, 7, 0.38)
		end)
	else
		Sound.play("pop", { volume = 0.4 })
	end
	return rec
end

function Notify.close(rec)
	local i = table.find(live, rec)
	if not i then
		return
	end
	table.remove(live, i)
	Anim.to(Anim.scale(rec.inner), 0.3, { Scale = 0.9 }, "in")
	Anim.to(rec.slot, 0.24, { Size = UDim2.fromOffset(720, 0) }, "out")
	for _, d in rec.inner:GetDescendants() do
		if d:IsA("TextLabel") then
			Anim.to(d, 0.2, { TextTransparency = 1 }, "linear")
		elseif d:IsA("ImageLabel") then
			Anim.to(d, 0.2, { ImageTransparency = 1 }, "linear")
		elseif d:IsA("UIStroke") then
			Anim.to(d, 0.2, { Transparency = 1 }, "linear")
		end
	end
	Anim.to(rec.inner, 0.2, { BackgroundTransparency = 1 }, "linear")
	Anim.delay(0.34, function()
		rec.slot:Destroy()
	end)
end

-- admin broadcast: a wide purple ribbon under the tabs for a few seconds
local bannerFrame: Frame? = nil
function Notify.banner(p: { [string]: any })
	if bannerFrame then
		bannerFrame:Destroy()
	end
	local layer = Stage.layer("Toasts")
	local b = Skin.new({ skin = "purple", name = "Broadcast", size = UDim2.fromOffset(900, 84), anchor = Vector2.new(0.5, 0), position = UDim2.new(0.5, 0, 0, 140), zindex = 5 })
	b.Parent = layer
	bannerFrame = b
	local c = Skin.content(b)
	Util.new("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, -2), Parent = c })
	Text.new({ text = (p.from or "Announcement"):upper(), size = 18, fill = "gold", name = "From", zindex = 12 }).Parent = c
	local t = Text.new({ text = p.text or "", size = 32, name = "Message", zindex = 12 })
	t.LayoutOrder = 2
	t.Parent = c
	holder.Position = UDim2.new(0.5, 0, 0, 246)
	Anim.popIn(b, 0, 0.6)
	Sound.play("whoosh")
	task.delay((p.seconds or 5) / Anim.Speed, function()
		if bannerFrame == b then
			Anim.to(Anim.scale(b), 0.2, { Scale = 0.6 }, "in")
			task.wait(0.2)
			b:Destroy()
			bannerFrame = nil
			Anim.to(holder, 0.3, { Position = UDim2.new(0.5, 0, 0, 148) }, "out")
		end
	end)
end

-- event card: big icon + title + sub, slides down under the tabs (server luck, weather events)
function Notify.event(p: { [string]: any })
	local layer = Stage.layer("Toasts")
	local card = Skin.new({ skin = p.color or "green", name = "EventCard", size = UDim2.fromOffset(560, 120), anchor = Vector2.new(0.5, 0), position = UDim2.new(0.5, 0, 0, -140), zindex = 5 })
	card.Parent = layer
	local c = Skin.content(card)
	Assets.image(p.icon, { Name = "Icon", Position = UDim2.fromOffset(14, 10), Size = UDim2.fromOffset(100, 100), ZIndex = 12, Parent = c })
	local t = Text.new({ text = p.title or "", size = 40, name = "Title", zindex = 12 })
	t.Position = UDim2.fromOffset(130, 14)
	t.Parent = c
	local s = Text.new({ text = p.sub or "", size = 22, fill = "cream", name = "Sub", zindex = 12 })
	s.Position = UDim2.fromOffset(132, 68)
	s.Parent = c
	Sound.play("fanfare", { volume = 0.4 })
	Anim.to(card, 0.5, { Position = UDim2.new(0.5, 0, 0, 140) }, "back")
	task.delay(4 / Anim.Speed, function()
		Anim.to(card, 0.3, { Position = UDim2.new(0.5, 0, 0, -140) }, "in")
		task.wait(0.35)
		card:Destroy()
	end)
end

return Notify
