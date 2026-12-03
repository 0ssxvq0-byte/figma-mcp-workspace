-- ====================================================================================================
-- WINDOW: the game's windows (Shop, Store, Daily Rewards...) and the manager that opens ONE at a time.
--
-- Define a window once (each Screens/<Name> module does this):
--   Window.define({
--     id = "store", title = "Store", color = "red", icon = "basket3d",      -- header skin colour + header icon key
--     rect = { x = 376, y = 204, w = 1168, h = 684 },                       -- from Config/Layout (1920x1080 reference)
--     vines = "daily",                                                      -- pre-rendered vine set (nil = none)
--     dim = true, dock = "center" | "side",                                 -- side = slides in from the right
--     titleSize = 58, hudButton = "Tile_Store",                             -- HUD button that gets the "selected" look
--     build = function(win) ... end,      -- once, first open. win.Body = the area under the header (w x h-93)
--     onOpen = function(win, opts) end, onClose = function(win) end,
--   })
--   Window.open("store", { section = "luck" });  Window.close();  Window.toggle("store");  Window.current
--   Window.changed:Connect(function(id) end)      -- id or nil
--
-- Instance tree (per window, in the "Windows" layer):
--   Window_<id> (CanvasGroup: fades the whole window as one image; 110px bigger than the panel so vines fit)
--     Panel (Frame: body gradient + studs + rim + ink border)
--       Body   <- your content goes here (Window.body(win) / win.Body)
--       Header (Skin of `color`) > Title, Dots, Sweep
--     DecorBack (vines behind), HeaderIcon, DecorFront (vines in front, Christmas lights, snow frame)
-- Web -> Roblox: the CSS open animation (translateY 54px + scale .9 -> 1, back ease, 190ms) is a UIScale + Position
-- tween on the CanvasGroup; the fade is GroupTransparency.
-- ====================================================================================================
local Theme = require(script.Parent.Parent.Config.Theme)
local Assets = require(script.Parent.Parent.Config.Assets)
local Util = require(script.Parent.Parent.Core.Util)
local Anim = require(script.Parent.Parent.Core.Anim)
local Sound = require(script.Parent.Parent.Core.Sound)
local Signal = require(script.Parent.Parent.Core.Signal)
local State = require(script.Parent.Parent.Core.State)
local Stage = require(script.Parent.Stage)
local Skin = require(script.Parent.Skin)
local Button = require(script.Parent.Button)
local Text = require(script.Parent.Text)
local Decor = require(script.Parent.Decor)

local Window = {}
Window.defs = {} :: { [string]: any }
Window.built = {} :: { [string]: any }
Window.current = nil :: string?
Window.changed = Signal.new()
Window.hudButtons = {} :: { [string]: GuiObject } -- filled by the HUD so windows can mark their button "selected"

local PAD = 110 -- room around the panel for vines / lights / snow frame
local dim: Frame? = nil

function Window.define(def: { [string]: any })
	def.rect = def.rect or { x = 376, y = 204, w = 1168, h = 684 }
	def.color = def.color or "blue"
	if def.dim == nil then
		def.dim = true
	end
	Window.defs[def.id] = def
end

local function ensureDim()
	if dim then
		return dim
	end
	local layer = Stage.layer("Windows")
	dim = Util.new("TextButton", {
		Name = "Dim",
		Text = "",
		AutoButtonColor = false,
		BackgroundColor3 = Color3.fromHex(Theme.Dim.color),
		BackgroundTransparency = 1,
		Size = UDim2.fromScale(1, 1),
		Visible = false,
		ZIndex = 1,
		Parent = layer,
	})
	;(dim :: TextButton).Activated:Connect(function()
		Window.close()
	end)
	return dim
end

-- the decorations depend on the weather / Christmas, so they are rebuilt on every open
local function decorate(w)
	local root, def = w.Root, w.def
	local settings = State.get("settings") or {}
	local xmas = State.get("xmas") == true
	-- two layers: DecorBack renders under the panel, DecorFront over it (a Frame's whole subtree draws at its own depth)
	for _, n in { "DecorBack", "DecorFront" } do
		local old = root:FindFirstChild(n)
		if old then
			old:Destroy()
		end
	end
	local back = Util.new("Frame", { Name = "DecorBack", BackgroundTransparency = 1, Position = UDim2.fromOffset(PAD, PAD), Size = UDim2.fromOffset(def.rect.w, def.rect.h), ZIndex = 3, Parent = root })
	local front = Util.new("Frame", { Name = "DecorFront", BackgroundTransparency = 1, Position = UDim2.fromOffset(PAD, PAD), Size = UDim2.fromOffset(def.rect.w, def.rect.h), ZIndex = 45, Parent = root })
	if xmas then
		Decor.lights(front, def.rect.w)
	elseif def.vines and settings.vines ~= false then
		Decor.vines(back, front, def.vines)
	end
	if xmas or State.get("weather") == "snow" then
		Decor.snowFrame(front)
	end
end

local function build(id: string)
	local def = Window.defs[id]
	local r = def.rect
	local layer = Stage.layer("Windows")
	local root = Util.new("CanvasGroup", {
		Name = "Window_" .. id,
		BackgroundTransparency = 1,
		GroupTransparency = 1,
		Visible = false,
		ZIndex = 5,
		Parent = layer,
	})
	Stage.place(root, { x = r.x - PAD, y = r.y - PAD, w = r.w + PAD * 2, h = r.h + PAD * 2 }, def.dock == "side" and "r" or "center")
	local panel = Util.new("Frame", {
		Name = "Panel",
		Position = UDim2.fromOffset(PAD, PAD),
		Size = UDim2.fromOffset(r.w, r.h),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = Theme.WindowBodyTransparency,
		ZIndex = 10,
		Parent = root,
	}, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, Theme.WindowCorner) }),
		Util.new("UIStroke", { Color = Theme.Ink, Thickness = Theme.WindowBodyStroke, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }),
		Util.new("UIGradient", { Rotation = 90, Color = Util.seq({ Theme.WindowBody[1], Theme.WindowBody[2] }) }),
	})
	-- a soft drop shadow under the window
	Assets.image("Glow_Soft", { Name = "Shadow", ImageColor3 = Color3.new(0, 0, 0), ImageTransparency = 0.55, ScaleType = Enum.ScaleType.Stretch, Position = UDim2.fromOffset(PAD - 40, PAD - 10), Size = UDim2.fromOffset(r.w + 80, r.h + 60), ZIndex = 2, Parent = root })
	local headH = def.noHead and 0 or Theme.WindowHeaderHeight
	-- studded body texture
	Assets.image("Pattern_Studs", {
		Name = "Studs",
		ScaleType = Enum.ScaleType.Tile,
		TileSize = UDim2.fromOffset(24, 24),
		ImageTransparency = 0.55,
		Position = UDim2.fromOffset(0, headH),
		Size = UDim2.new(1, 0, 1, -headH),
		ZIndex = 11,
		Parent = panel,
	})
	Util.new("Frame", { Name = "Rim", BackgroundTransparency = 1, Size = UDim2.new(1, -6, 1, -6), Position = UDim2.fromOffset(3, 3), ZIndex = 30, Parent = panel }, {
		Util.new("UICorner", { CornerRadius = UDim.new(0, Theme.WindowCorner - 4) }),
		Util.new("UIStroke", { Color = Color3.fromHex("#96e66e"), Transparency = 0.87, Thickness = 2 }),
	})
	local body = Util.new("Frame", { Name = "Body", BackgroundTransparency = 1, Position = UDim2.fromOffset(0, headH), Size = UDim2.new(1, 0, 1, -headH), ZIndex = 12, ClipsDescendants = true, Parent = panel })
	local w = { id = id, def = def, Root = root, Panel = panel, Body = body }
	if not def.noHead then
		local head = Skin.new({ skin = def.color, name = "Header", size = UDim2.new(1, 0, 0, headH), corner = Theme.WindowCorner - 2, noDrop = true, zindex = 20 })
		head.Parent = panel
		local hb = (head :: any).Body
		-- the web header is square at the bottom: cover the lower rounded corners with a strip of the same colours
		Util.new("Frame", { Name = "Dots", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 24, Parent = hb }, {
			Assets.image("Pattern_Dots", { Name = "Pattern", ScaleType = Enum.ScaleType.Tile, TileSize = UDim2.fromOffset(16, 16), ImageTransparency = 0.76, Size = UDim2.fromScale(1, 1), ZIndex = 24 }),
		})
		local pat = (hb :: any).Dots.Pattern
		Util.new("UIGradient", { Transparency = Util.nseq({ { 0, 1 }, { 0.2, 1 }, { 0.55, 0 }, { 0.8, 0.4 }, { 1, 1 } }), Rotation = 10, Parent = pat })
		Util.new("Frame", { Name = "BottomLine", BackgroundColor3 = Theme.Ink, Size = UDim2.new(1, 0, 0, 3.5), Position = UDim2.new(0, 0, 1, -3.5), ZIndex = 26, Parent = hb })
		local title = Text.new({ text = def.title, size = def.titleSize or 58, name = "Title", zindex = 27 })
		title.AnchorPoint = Vector2.new(0, 0.5)
		title.Position = UDim2.new(0, def.icon and 142 or 28, 0.5, -4)
		title.Parent = Skin.content(head)
		w.Header = head
		w.HeaderContent = Skin.content(head)
		-- periodic shine sweep across the header (web: .hsweep every 5.5s)
		task.spawn(function()
			while root.Parent do
				task.wait(5.5 / Anim.Speed)
				if root.Visible then
					Anim.shine(hb:FindFirstChild("Shine"))
				end
			end
		end)
		if not def.noClose then
			local x = Button.new({ name = "Close", skin = "red", size = UDim2.fromOffset(78, 68), position = UDim2.new(1, -92, 0, 11), text = "X", textSize = 50, zindex = 30, onClick = function()
				Window.close()
			end })
			x.Parent = panel
		end
	end
	if def.icon then
		local ic = Assets.image(def.icon, { Name = "HeaderIcon", Position = UDim2.fromOffset(PAD - 26, PAD - 38), Size = UDim2.fromOffset(146, 146), ZIndex = 50, Parent = root })
		w.HeaderIcon = ic
	end
	if def.build then
		def.build(w)
	end
	Window.built[id] = w
	return w
end

function Window.get(id: string)
	return Window.built[id] or build(id)
end

function Window.body(id: string): Frame
	return Window.get(id).Body
end

function Window.open(id: string, opts: { [string]: any }?)
	if Window.current == id then
		return
	end
	if Window.current then
		Window.close(true)
	end
	local def = Window.defs[id]
	if not def then
		warn("[TerrariumUI] unknown window " .. id)
		return
	end
	local w = Window.get(id)
	Window.current = id
	decorate(w)
	local root = w.Root
	local s = Anim.scale(root)
	local home = root.Position
	w.home = w.home or home
	root.Visible = true
	root.GroupTransparency = 1
	if def.dock == "side" then
		s.Scale = 1
		root.Position = w.home + UDim2.fromOffset(150, 0)
	else
		s.Scale = 0.9
		root.Position = w.home + UDim2.fromOffset(0, 54)
	end
	Anim.to(root, Theme.Motion.windowOpen, { Position = w.home }, "back")
	Anim.to(s, Theme.Motion.windowOpen, { Scale = 1 }, "back")
	Anim.to(root, Theme.Motion.windowOpen * 0.55, { GroupTransparency = 0 }, "linear")
	if w.HeaderIcon then
		local is = Anim.scale(w.HeaderIcon)
		is.Scale = 0
		Anim.to(is, 0.3, { Scale = 1 }, "back", 0.07)
	end
	if def.dim then
		local d = ensureDim()
		d.Visible = true
		Anim.to(d, 0.15, { BackgroundTransparency = Theme.Dim.transparency }, "linear")
	end
	local hb = def.hudButton and Window.hudButtons[def.hudButton]
	if hb then
		hb:SetAttribute("Selected", true)
	end
	Sound.play("open")
	if def.onOpen then
		task.spawn(def.onOpen, w, opts or {})
	end
	Window.changed:Fire(id)
end

function Window.close(instant: boolean?)
	local id = Window.current
	if not id then
		return
	end
	local w, def = Window.built[id], Window.defs[id]
	Window.current = nil
	local root = w.Root
	local s = Anim.scale(root)
	if instant then
		root.Visible = false
		root.Position = w.home
	else
		Sound.play("close")
		Anim.to(s, Theme.Motion.windowClose, { Scale = def.dock == "side" and 1 or 0.92 }, "in")
		Anim.to(root, Theme.Motion.windowClose, { GroupTransparency = 1, Position = w.home + (def.dock == "side" and UDim2.fromOffset(150, 0) or UDim2.fromOffset(0, 30)) }, "in")
		Anim.delay(Theme.Motion.windowClose + 0.02, function()
			if Window.current ~= id then
				root.Visible = false
				root.Position = w.home
			end
		end)
	end
	if dim then
		local d = dim
		Anim.to(d, 0.12, { BackgroundTransparency = 1 }, "linear")
		Anim.delay(0.13, function()
			if not Window.current or not Window.defs[Window.current].dim then
				d.Visible = false
			end
		end)
	end
	local hb = def.hudButton and Window.hudButtons[def.hudButton]
	if hb then
		hb:SetAttribute("Selected", false)
	end
	if def.onClose then
		task.spawn(def.onClose, w)
	end
	Window.changed:Fire(nil)
end

function Window.toggle(id: string, opts: { [string]: any }?)
	if Window.current == id then
		Window.close()
	else
		Window.open(id, opts)
	end
end

-- rebuild decorations of the open window (weather / Christmas / vines setting changed)
function Window.redecorate()
	if Window.current then
		decorate(Window.built[Window.current])
	end
end

return Window
