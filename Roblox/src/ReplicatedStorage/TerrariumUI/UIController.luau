-- ====================================================================================================
-- UICONTROLLER: boots the whole UI and is the ONE public API your game code talks to.
--
--   local UI = require(ReplicatedStorage.TerrariumUI.UIController)
--   UI.start()                         -- called once by StarterPlayerScripts/TerrariumUI_Client
--   UI.open("keeper" | "store" | "daily" | "guide" | "upgrades" | "eggs" | "settings" | "rebirth" | "admin" | "hub" | "edit", opts)
--   UI.close()                         UI.current() -> window id or nil
--   UI.showIncubators()                -- the Hatchery ProximityPrompt calls this
--   UI.notify({ kind, title, sub, icon })                        toast
--   UI.event({ icon, title, sub, color })                        big event card (Server Luck, weather)
--   UI.hatch({ { species = 26, rarity = "legendary", first = true } })   (normally arrives from the server)
--   UI.viewCard(speciesEntry)          UI.release({ creature, ... })
--   UI.startTutorial()                 UI.tutorialWorldDone()   (call when the first egg is picked up)
--   UI.selectDecor(uid, { y, scale, rotation, flip })            (Edit Tank fine-tune target)
--   UI.onPickDecor:Connect(function(itemId) ... end)             (player picked an item to place in the tank)
--   UI.fx("sparkle" | "confetti" | "coins" | "leaves", guiObject) particles at a GUI element
--   UI.flash(strength 0..1)            UI.shakeScreen(pixels, seconds)
--
-- ProximityPrompts in your world just call UI.open(...). Everything else is State + Net (see Core/Net).
-- ====================================================================================================
local Root = script.Parent
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Stage = require(Root.Components.Stage)
local Window = require(Root.Components.Window)
local Particles = require(Root.Components.Particles)

local UI = {}
local started = false
local fx -- Particles on the FX layer
local flashFrame: Frame
local screens = {}

-- screens are required in this order (HUD first so windows can find their HUD buttons)
local SCREEN_ORDER = { "Notify", "HUD", "KeeperShop", "Store", "Upgrades", "Eggs", "FieldGuide", "Daily", "Settings", "Rebirth", "Admin", "Terrarium", "Incubators", "Hatch", "Release", "CardView", "Tutorial" }

function UI.open(id: string, opts: { [string]: any }?)
	Window.open(id, opts)
end
function UI.close()
	Window.close()
end
function UI.current(): string?
	return Window.current
end
function UI.notify(p: { [string]: any })
	return screens.Notify.toast(p)
end
function UI.event(p: { [string]: any })
	screens.Notify.event(p)
end
function UI.hatch(results)
	screens.Hatch.show(results)
end
function UI.showIncubators()
	screens.Incubators.show()
end
function UI.viewCard(sp)
	screens.CardView.show(sp)
end
function UI.release(list, onDone)
	screens.Release.show(list, onDone)
end
function UI.startTutorial()
	screens.Tutorial.start()
end
function UI.tutorialWorldDone()
	screens.Tutorial.worldDone()
end
function UI.selectDecor(uid, values)
	screens.Terrarium.selectDecor(uid, values)
end

function UI.fx(name: string, obj: GuiObject?)
	if not fx or not obj then
		return
	end
	local p = Stage.centerOf(obj, "FX")
	fx:preset(name, p.X, p.Y)
end

function UI.flash(strength: number?)
	flashFrame.BackgroundTransparency = 1 - (strength or 0.6)
	Anim.to(flashFrame, 0.45, { BackgroundTransparency = 1 }, "out")
end

function UI.shakeScreen(px: number?, seconds: number?)
	if (State.get("settings") or {}).shake == false then
		return
	end
	for _, name in { "HUD", "Windows", "Overlays" } do
		Anim.shake(Stage.layer(name), px or 6, seconds or 0.36)
	end
end

function UI.start()
	if started then
		return
	end
	started = true
	Stage.init()
	local fxLayer = Stage.layer("FX")
	fx = Particles.new(fxLayer)
	flashFrame = Util.new("Frame", { Name = "Flash", BackgroundColor3 = Color3.new(1, 1, 1), BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 100, Parent = fxLayer })
	Net.init()
	for _, name in SCREEN_ORDER do
		local m = require(Root.Screens[name])
		screens[name] = m
		if m.init then
			m.init(UI)
		end
	end
	UI.onPickDecor = screens.Terrarium.onPick

	-- decorations follow the weather / Christmas / vines setting
	for _, k in { "weather", "xmas", "settings" } do
		State.changed(k):Connect(function()
			Window.redecorate()
		end)
	end
	State.watch("settings", function(s)
		Particles.Enabled = not s or s.particles ~= false
		Particles.Max = (s and s.quality == "Low") and 120 or 260
	end)

	-- Snowfall: snow drifts over the open window (not the Keeper's Shop, it has its own weather)
	local snow = Particles.new(Stage.layer("Windows"))
	local function snowUpdate()
		local id = Window.current
		if State.get("weather") ~= "snow" or not id or id == "keeper" then
			snow:ambient(nil)
			return
		end
		local r = Window.defs[id].rect
		local L = Stage.layer("Windows").AbsoluteSize / Stage.Scale
		local x0 = r.x + (L.X - 1920) / 2
		local y0 = r.y + (L.Y - 1080) / 2
		snow:ambient({ rate = 11, prefill = 26, spawn = function(sys, pre)
			sys:burst(x0 + math.random() * r.w, pre and (y0 + math.random() * r.h * 0.8) or (y0 - 10), { n = 1, image = math.random() < 0.35 and "Particle_Snowflake" or "Particle_Dot", colors = { "#ffffff", "#e1f2ff" }, speed = { 26, 52 }, angle = { 80, 100 }, size = { 8, 16 }, life = { r.h / 55, r.h / 40 }, gravity = 6, sway = 30, swayF = 1.1, spin = 1.4, fade = "inout" })
		end })
	end
	Window.changed:Connect(snowUpdate)
	State.changed("weather"):Connect(snowUpdate)

	-- first-time players get the tour
	task.delay(2, function()
		if State.get("tutorialDone") ~= true and Net.online then
			UI.startTutorial()
		end
	end)
end

return UI
