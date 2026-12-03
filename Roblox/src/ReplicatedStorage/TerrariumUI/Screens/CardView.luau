-- ====================================================================================================
-- CARD VIEW: the Field Guide's "View Card". Dim + slow rays + the Card3D following the pointer + Close.
-- Opening animation: the card rises 60px and scales .7 -> 1 with the back ease while the rays fade in;
-- closing reverses it (web: .cv-wrap.in / .out).
--   UI.viewCard(speciesEntry)
-- ====================================================================================================
local Root = script.Parent.Parent
local Theme = require(Root.Config.Theme)
local Assets = require(Root.Config.Assets)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Sound = require(Root.Core.Sound)
local Button = require(Root.Components.Button)
local Card3D = require(Root.Components.Card3D)
local Overlay = require(Root.Components.Overlay)

local CardView = {}

function CardView.show(sp)
	local R = Theme.Rarity[sp.rarity]
	local root = Util.new("Frame", { Name = "CardView", BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), ZIndex = 2 })
	local card
	Overlay.show(root, { closable = true, dim = 0.35, name = "CardView", onHide = function()
		if card then
			card:destroy()
		end
	end })
	local rays = Assets.image("Rays_God", { Name = "Rays", ImageColor3 = Color3.fromHex(R.light), ImageTransparency = 1, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.fromOffset(1200, 1200), ZIndex = 2, Parent = root })
	Anim.to(rays, 0.4, { ImageTransparency = 0.55 }, "linear")
	Anim.loop(rays, 40, { Rotation = 360 }, "linear")
	card = Card3D.new({ name = sp.name, icon = sp.icon, rarity = sp.rarity, job = sp.job, no = sp.id, note = sp.note, first = false, discovered = State.discoveredCount() })
	card.Root.Position = UDim2.new(0.5, 0, 0.47, 60)
	card.Root.ZIndex = 5
	card.Root.Parent = root
	card:followPointer(true)
	local s = Anim.scale(card.Root)
	s.Scale = 0.7
	Anim.to(s, 0.42, { Scale = 0.92 }, "back")
	Anim.to(card.Root, 0.42, { Position = UDim2.fromScale(0.5, 0.47) }, "back")
	Sound.play("whoosh")
	local close = Button.new({ name = "Close", skin = "red", size = UDim2.fromOffset(220, 64), anchor = Vector2.new(0.5, 1), position = UDim2.new(0.5, 0, 1, -24), text = "Close", textSize = 30, zindex = 10, onClick = function()
		Anim.to(s, 0.25, { Scale = 0.75 }, "in")
		Anim.to(card.Root, 0.25, { Position = UDim2.new(0.5, 0, 0.47, 60) }, "in")
		Overlay.hide()
	end })
	close.Parent = root
end

return CardView
