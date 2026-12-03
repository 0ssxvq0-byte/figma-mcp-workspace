-- ====================================================================================================
-- CARD3D: the collectible creature card (hatch reveal + Field Guide "View Card").
--
-- HOW THE WEB 3D CARD WAS TRANSLATED (read this before changing it)
--   Web: CSS preserve-3d. The card rotates in real 3D (rotateX/rotateY up to 15 deg) and 13 layers sit at different
--        Z depths, so they slide against each other (parallax). A rainbow foil under a star mask and a soft glare follow
--        the tilt. CSS 3D does not exist in Roblox GUIs.
--   Roblox (this file): "2.5D parallax card". The card stays flat on screen and we fake the depth:
--     1. PARALLAX  every layer has a depth factor k (same numbers as the web). Tilt (nx, ny in -1..1) moves layer
--                  by (nx * k, ny * k) px. Sky barely moves, the creature and foreground grass move most, so the
--                  diorama reads as deep. (web: translate3d(--px * --k, --py * --k, --z))
--     2. TILT      the whole card rotates slightly (Rotation = nx * 2.5 deg) and its ground shadow slides the other way.
--     3. GLARE     a white radial ImageLabel ("Glow_Soft") slides across the face with the pointer (web: .glare).
--     4. FOIL      a tiled star ImageLabel with a rainbow UIGradient whose Offset follows the tilt; its transparency
--                  rises with tilt * Theme.Rarity[r].foil, so the holo only shows when the card is turned (web: .foil).
--     5. FLIP      the reveal flip squashes the card's Size.X to 0 and back (all layers use Scale units, so they squash
--                  together); the egg back is swapped for the face at the midpoint.
--   Why not real 3D? A SurfaceGui on a Part in front of the camera WOULD give true perspective, but 3D always renders
--   UNDER every ScreenGui (so the dim, rays and toasts of the hatch screen would cover the card), it is affected by
--   the world's lighting / depth of field / FOV, and it is fiddly on phones. If you ever want it: put this same card
--   tree in a SurfaceGui (Adornee = a 5.2 x 7.4 stud Part, LightInfluence 0, AlwaysOnTop) and CFrame the Part toward
--   the camera each frame from the same nx/ny values. Everything else here can stay.
--
-- Layers come from Config/Assets ("Card_<rarity>_sky|land|far|mid|fg", rendered from the concept's dioramas).
-- Per-species backgrounds: put images named "Card_<SpeciesName>_sky" etc. and set Content.CardBackgrounds[species].
--
--   local card = Card3D.new({ name = "Chameleon", icon = "...", rarity = "legendary", job = "hunter", no = 26,
--                             note = "...", first = true, discovered = 4 })
--   card.Root.Parent = someFrame;  card:setTilt(nx, ny);  card:followPointer(true);  card:flipIn();  card:destroy()
-- ====================================================================================================
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Content = require(script.Parent.Parent.Config.Content)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)
local Text = require(script.Parent.Text)
local Skin = require(script.Parent.Skin)
local Widgets = require(script.Parent.Widgets)

local Card3D = {}
Card3D.__index = Card3D

local W, H = 520, 740
local MAX_TILT = 15

-- px rect on the 520 x 740 card -> Scale UDim2 (so the flip squash scales every layer together)
local function SP(x: number, y: number): UDim2
	return UDim2.fromScale(x / W, y / H)
end
local function SS(w: number, h: number): UDim2
	return UDim2.fromScale(w / W, h / H)
end

local function bgKey(species: string, rarity: string, layer: string): string
	local custom = Content.CardBackgrounds and Content.CardBackgrounds[species]
	if custom and custom[layer] ~= nil then
		return custom[layer]
	end
	return "Card_" .. rarity .. "_" .. layer
end

function Card3D.new(o: { [string]: any })
	local self = setmetatable({}, Card3D)
	local rar = o.rarity or "common"
	local R = Theme.Rarity[rar]
	self.rarity = rar
	self.layers = {} -- { { obj, k, base } }
	self.tilt = Vector2.zero
	self.target = Vector2.zero

	local root = Util.new("Frame", { Name = "Card_" .. (o.name or "Creature"), BackgroundTransparency = 1, Size = UDim2.fromOffset(W, H), AnchorPoint = Vector2.new(0.5, 0.5), ClipsDescendants = false })
	self.Root = root
	-- ground shadow + rarity glow behind the card
	Assets.image("Glow_Soft", { Name = "RarityGlow", ImageColor3 = Color3.fromHex(R.col), ImageTransparency = 0.45, ScaleType = Enum.ScaleType.Stretch, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1.5, 1.35), ZIndex = 1, Parent = root })
	self.shadow = Assets.image("Glow_Soft", { Name = "GroundShadow", ImageColor3 = Color3.new(0, 0, 0), ImageTransparency = 0.35, ScaleType = Enum.ScaleType.Stretch, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 1, 40), Size = UDim2.new(0.85, 0, 0, 60), ZIndex = 1, Parent = root })

	-- the card body that flips (everything inside uses Scale units)
	local card = Util.new("Frame", { Name = "Card", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1, 1), ZIndex = 2, Parent = root })
	self.Card = card

	-- FACE ------------------------------------------------------------------------------------------
	local face = Util.new("Frame", { Name = "Face", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 2, Parent = card })
	self.Face = face
	local base = Skin.new({ skin = "r-" .. rar, name = "Base", size = UDim2.fromScale(1, 1), corner = 28, stroke = 6, zindex = 2 })
	base.Parent = face
	-- the diorama window: a clipping frame; layers inside are 122% of the window so they can slide
	local win = Util.new("Frame", { Name = "Window", BackgroundColor3 = Color3.fromHex("#0a121a"), Position = SP(28, 96), Size = SS(464, 374), ClipsDescendants = true, ZIndex = 10, Parent = face }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 14) }),
	})
	local function layer(name: string, key: string?, k: number, z: number)
		if not key or key == "" then
			return nil
		end
		local img = Assets.image(key, { Name = name, ScaleType = Enum.ScaleType.Stretch, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(1.22, 1.22), ZIndex = z, Parent = win })
		table.insert(self.layers, { obj = img, k = k, base = img.Position })
		return img
	end
	layer("Sky", bgKey(o.name or "", rar, "sky"), 5, 11)
	if rar ~= "common" then
		local rays = Assets.image("Rays_Card", { Name = "Rays", ImageColor3 = Color3.fromHex(R.light), ImageTransparency = 0.35, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.62), Size = UDim2.fromScale(1.65, 2.05), ZIndex = 12, Parent = win })
		table.insert(self.layers, { obj = rays, k = 8, base = rays.Position })
		Anim.loop(rays, 18, { Rotation = 180 }, "linear")
	end
	layer("Land", bgKey(o.name or "", rar, "land"), 9, 13)
	layer("Far", bgKey(o.name or "", rar, "far"), 12, 14)
	layer("Mid", bgKey(o.name or "", rar, "mid"), 20, 15)
	-- window border (web: .wb, inner rarity line)
	Util.new("Frame", { Name = "WindowBorder", BackgroundTransparency = 1, Position = SP(20, 88), Size = SS(480, 390), ZIndex = 20, Parent = face }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 18) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 4 }),
	})
	Util.new("Frame", { Name = "WindowRim", BackgroundTransparency = 1, Position = SP(25, 93), Size = SS(470, 380), ZIndex = 20, Parent = face }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 15) }),
		Util.new("UIStroke", { Color = Color3.fromHex(R.light), Thickness = 3 }),
	})
	-- info plate under the window
	Util.new("Frame", { Name = "InfoPlate", BackgroundColor3 = Color3.fromHex("#0a121a"), BackgroundTransparency = 0.08, Position = SP(28, 478), Size = SS(464, 232), ZIndex = 9, Parent = face }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, 14) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3.5 }),
	})
	-- creature (bobs), its contact shadow, foreground grass
	local big = rar == "legendary" or rar == "mythic"
	local crShadow = Assets.image("Glow_Soft", { Name = "CreatureShadow", ImageColor3 = Color3.new(0, 0, 0), ImageTransparency = 0.5, ScaleType = Enum.ScaleType.Stretch, Position = SP(130, 430), Size = SS(260, 40), ZIndex = 21, Parent = face })
	table.insert(self.layers, { obj = crShadow, k = 14, base = crShadow.Position })
	-- holder moves with parallax; the image inside bobs (two different properties, so the tweens never fight)
	local crHolder = Util.new("Frame", { Name = "Creature", BackgroundTransparency = 1, Position = big and SP(50, 90) or SP(70, 112), Size = big and SS(420, 420) or SS(380, 380), ZIndex = 22, Parent = face })
	table.insert(self.layers, { obj = crHolder, k = 30, base = crHolder.Position })
	local cr = Assets.image(o.icon, { Name = "Image", Size = UDim2.fromScale(1, 1), ZIndex = 22, Parent = crHolder })
	self.creature = cr
	local fgKey = bgKey(o.name or "", rar, "fg")
	if fgKey ~= "" then
		local fgClip = Util.new("Frame", { Name = "ForegroundClip", BackgroundTransparency = 1, Position = SP(28, 380), Size = SS(464, 92), ClipsDescendants = true, ZIndex = 23, Parent = face })
		local fg = Assets.image(fgKey, { Name = "Foreground", ScaleType = Enum.ScaleType.Stretch, Size = UDim2.fromScale(1.04, 1), Position = UDim2.fromScale(-0.02, 0), ZIndex = 23, Parent = fgClip })
		table.insert(self.layers, { obj = fg, k = 30, base = fg.Position })
	end
	-- header strip with name + stars
	local hdr = Skin.new({ skin = "r-" .. rar, name = "NameStrip", size = SS(476, 74), position = SP(22, 14), corner = 14, stroke = 5, zindex = 30 })
	hdr.Parent = face
	local nm = Text.new({ text = o.name or "???", size = (o.name and #o.name > 14) and 32 or 36, name = "Name", zindex = 40 })
	nm.AnchorPoint = Vector2.new(0.5, 0)
	nm.Position = UDim2.new(0.5, 0, 0, 2)
	nm.Parent = Skin.content(hdr)
	local stars = Util.new("Frame", { Name = "Stars", BackgroundTransparency = 1, AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -6), Size = UDim2.fromOffset(170, 28), ZIndex = 40, Parent = Skin.content(hdr) }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 5) }),
	})
	self.stars = {}
	for i = 1, 5 do
		local st = Text.new({ text = "\u{2605}", size = 26, fill = i <= R.stars and "gold" or "ink", name = "Star" .. i, zindex = 41 })
		st.Parent = stars
		if i <= R.stars then
			table.insert(self.stars, st)
		end
	end
	-- pills: rarity + job
	local pills = Util.new("Frame", { Name = "Pills", BackgroundTransparency = 1, Position = SP(30, 494), Size = SS(460, 40), ZIndex = 30, Parent = face }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center, Padding = UDim.new(0, 8) }),
	})
	Widgets.pill({ text = string.upper(R.name), rarity = rar, name = "RarityPill" }).Parent = pills
	local job = Content.Jobs[o.job or ""]
	if job then
		Widgets.pill({ text = job.label, icon = job.icon, name = "JobPill" }).Parent = pills
	end
	-- field note
	local note = Util.new("Frame", { Name = "FieldNote", BackgroundTransparency = 1, Position = SP(38, 546), Size = SS(444, 150), ZIndex = 30, Parent = face }, {
		Util.new("UIListLayout", { Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local h = Text.new({ text = "FIELD NOTE", size = 17, fill = "gold", name = "Heading", zindex = 31 })
	h.LayoutOrder = 1
	h.Parent = note
	local body = Text.new({ text = o.note or "", size = 21, wrap = true, align = "left", w = 444, h = 74, name = "Note", zindex = 31 })
	body.LayoutOrder = 2
	body.Parent = note
	local foot = Util.new("Frame", { Name = "Footer", BackgroundTransparency = 1, Size = UDim2.fromOffset(444, 22), LayoutOrder = 3, Parent = note }, {
		Util.new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 18) }),
	})
	for i, s in { "Field Guide #" .. tostring(o.no or "?"), o.first and "First hatched today" or "Already discovered", tostring(o.discovered or 0) .. " / " .. tostring(#Content.Species) .. " discovered" } do
		local t = Text.new({ text = s, size = 16, fill = "cream", name = "Foot" .. i, zindex = 31 })
		t.Parent = foot
	end
	-- NEW SPECIES sticker
	if o.first then
		local stk = Util.new("Frame", { Name = "NewSticker", BackgroundColor3 = Color3.new(1, 1, 1), AutomaticSize = Enum.AutomaticSize.XY, Size = UDim2.fromOffset(0, 0), Position = SP(-30, 106), Rotation = -12, ZIndex = 60, Parent = face }, {
			Util.new("UICorner", { CornerRadius = UDim.new(0, 8) }),
			Util.new("UIStroke", { Color = Theme.Ink, Thickness = 3 }),
			Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ "#ffd84a", "#ff9a14" }) }),
			Util.new("UIPadding", { PaddingLeft = UDim.new(0, 18), PaddingRight = UDim.new(0, 18), PaddingTop = UDim.new(0, 4), PaddingBottom = UDim.new(0, 6) }),
		})
		Text.new({ text = "NEW SPECIES!", size = 27, name = "Label", zindex = 61 }).Parent = stk
		stk.Visible = false
		self.sticker = stk
	end
	-- FOIL (holo): star tile + rainbow gradient, only inside the window, fades in with tilt
	if R.foil > 0 then
		local foil = Assets.image("Foil_Star", { Name = "Foil", ScaleType = Enum.ScaleType.Tile, TileSize = UDim2.fromOffset(34, 34), ImageTransparency = 1, Position = SP(22, 90), Size = SS(476, 386), ZIndex = 50, Parent = face })
		self.foilGrad = Util.new("UIGradient", {
			Rotation = 115,
			Color = Util.seq({ { 0, "#ffffff" }, { 0.38, "#ff5ab4" }, { 0.46, "#ffd84a" }, { 0.5, "#5affb0" }, { 0.54, "#4ac8ff" }, { 0.6, "#9a6bff" }, { 1, "#ffffff" } }),
			Transparency = Util.nseq({ { 0, 1 }, { 0.36, 1 }, { 0.42, 0 }, { 0.58, 0 }, { 0.64, 1 }, { 1, 1 } }),
			Parent = foil,
		})
		self.foil = foil
	end
	-- GLARE: soft white light that slides over the face with the pointer
	local glareClip = Util.new("Frame", { Name = "GlareClip", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ClipsDescendants = true, ZIndex = 70, Parent = face })
	self.glare = Assets.image("Glow_Soft", { Name = "Glare", ImageTransparency = 0.8, ScaleType = Enum.ScaleType.Stretch, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(0.9, 0.65), ZIndex = 70, Parent = glareClip })

	-- BACK (egg side, shown before the flip) ----------------------------------------------------------
	local back = Util.new("Frame", { Name = "Back", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Visible = false, ZIndex = 2, Parent = card })
	local bk = Skin.new({ skin = "r-" .. rar, name = "BackSkin", size = UDim2.fromScale(1, 1), corner = 28, stroke = 6, zindex = 2 })
	bk.Parent = back
	Assets.image(o.eggIcon or "Egg_Moss", { Name = "Egg", AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(240 / W, 240 / H), ZIndex = 20, Parent = back })
	self.Back = back

	-- idle bob of the creature (web: crbob 2.6s)
	Anim.loop(cr, 1.3, { Position = UDim2.fromScale(0, -12 / 380), Rotation = 1.2 }, "inout")

	self.conn = RunService.RenderStepped:Connect(function(dt)
		self:_step(dt)
	end)
	return self
end

-- nx, ny in -1..1 (right / down positive)
function Card3D:setTilt(nx: number, ny: number)
	self.target = Vector2.new(Util.clamp(nx, -1, 1), Util.clamp(ny, -1, 1))
end

function Card3D:_step(dt: number)
	-- pointer follow, or a slow idle sway when the pointer has been still for 2.2s
	if self.follow then
		local m = UserInputService:GetMouseLocation()
		local c = self.Root.AbsolutePosition + self.Root.AbsoluteSize / 2
		local sz = self.Root.AbsoluteSize * 0.75
		if (m - (self.lastMouse or m)).Magnitude > 1 then
			self.lastMove = os.clock()
		end
		self.lastMouse = m
		if os.clock() - (self.lastMove or 0) < 2.2 then
			self.target = Vector2.new(Util.clamp((m.X - c.X) / math.max(1, sz.X), -1, 1), Util.clamp((m.Y - c.Y) / math.max(1, sz.Y), -1, 1))
		else
			local a = os.clock() * 0.8
			self.target = Vector2.new(math.sin(a) * 0.33, math.cos(a * 1.3) * 0.27)
		end
	end
	local k = 1 - math.pow(0.0009, dt)
	self.tilt = self.tilt:Lerp(self.target, k)
	local nx, ny = self.tilt.X, self.tilt.Y
	for _, L in self.layers do
		if L.obj.Parent then
			-- parallax: deeper layers move less. Offsets are px on the card; convert to scale of the parent.
			local p = L.obj.Parent :: GuiObject
			local ps = p.AbsoluteSize
			local sx = ps.X > 0 and (nx * L.k * self.Root.AbsoluteSize.X / W) / ps.X or 0
			local sy = ps.Y > 0 and (ny * L.k * self.Root.AbsoluteSize.Y / H) / ps.Y or 0
			L.obj.Position = L.base + UDim2.fromScale(sx, sy)
		end
	end
	self.Card.Rotation = nx * 2.5
	self.shadow.Position = UDim2.new(0.5, -nx * 36, 1, 40)
	local mag = math.min(1, self.tilt.Magnitude)
	if self.foil then
		local R = Theme.Rarity[self.rarity]
		local show = math.clamp((mag - 0.12) / 0.43, 0, 1) * R.foil * 0.42
		self.foil.ImageTransparency = 1 - show
		self.foilGrad.Offset = Vector2.new(-nx * 0.52, -ny * 0.52)
	end
	self.glare.Position = UDim2.fromScale(0.5 + nx * 0.5, 0.5 + ny * 0.5)
	self.glare.ImageTransparency = 1 - (0.08 + mag * 0.3)
end

function Card3D:followPointer(on: boolean)
	self.follow = on
end

-- squash the card closed, swap sides, open again (seconds = whole flip)
function Card3D:flip(toFace: boolean, seconds: number?)
	local d = (seconds or 0.36) / 2
	Anim.to(self.Card, d, { Size = UDim2.fromScale(0, 1) }, "in")
	Anim.delay(d, function()
		self.Back.Visible = not toFace
		self.Face.Visible = toFace
		Anim.to(self.Card, d, { Size = UDim2.fromScale(1, 1) }, "out")
	end)
end

function Card3D:showBack()
	self.Back.Visible = true
	self.Face.Visible = false
end

-- the face appears with the stars popping in one by one and the NEW sticker slapped on
function Card3D:celebrate()
	for i, st in self.stars do
		local s = Anim.scale(st)
		s.Scale = 0
		Anim.to(s, 0.38, { Scale = 1 }, "back", 0.9 + (i - 1) * 0.09)
	end
	if self.sticker then
		local stk = self.sticker
		Anim.delay(0.7, function()
			stk.Visible = true
			local s = Anim.scale(stk)
			s.Scale = 2.4
			stk.Rotation = -30
			Anim.to(s, 0.36, { Scale = 1 }, "out")
			Anim.to(stk, 0.36, { Rotation = -12 }, "out")
		end)
	end
end

function Card3D:destroy()
	if self.conn then
		self.conn:Disconnect()
	end
	self.Root:Destroy()
end

return Card3D
