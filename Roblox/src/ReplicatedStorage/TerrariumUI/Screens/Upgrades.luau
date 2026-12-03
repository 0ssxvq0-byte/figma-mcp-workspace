-- ====================================================================================================
-- UPGRADES (web: src/js/15_screens.js "UPGRADES"). Two columns of rows: icon, name, description, level pips,
-- price, Upgrade button. The button is GREEN only when the player can afford it (gray otherwise, Maxed at max).
--   Levels: State.upgrades[id]   Buy: Net "BuyUpgrade" { id }
-- ====================================================================================================
local Root = script.Parent.Parent
local Layout = require(Root.Config.Layout)
local Content = require(Root.Config.Content)
local Util = require(Root.Core.Util)
local Anim = require(Root.Core.Anim)
local State = require(Root.Core.State)
local Net = require(Root.Core.Net)
local Sound = require(Root.Core.Sound)
local Window = require(Root.Components.Window)
local Cards = require(Root.Components.Cards)

local Upgrades = {}

-- price of the NEXT level. Content price is the base; replace with your game's formula (server is the truth).
function Upgrades.priceOf(u, level: number): number
	return u.price
end

function Upgrades.init(UI)
	local L = Layout.Windows.upgrades
	local grid: Frame
	local function render(animate: boolean?)
		Util.clear(grid)
		local money = State.get("shillings") or 0
		local levels = State.get("upgrades") or {}
		for i, u in Content.Upgrades do
			local lv = levels[u.id] or 0
			local price = Upgrades.priceOf(u, lv)
			local row = Cards.row({
				id = u.id,
				icon = u.icon,
				title = u.name,
				desc = u.desc,
				level = lv,
				max = u.max,
				price = Util.fmt(price),
				affordable = money >= price,
				onBuy = function(btn)
					if money < price then
						Sound.play("error")
						UI.notify({ kind = "money", title = "Not enough Shillings", sub = "You need " .. Util.fmt(price - money) .. " more", key = "upgmoney" })
						return
					end
					local ok, res = Net.action("BuyUpgrade", { id = u.id })
					if ok then
						Sound.play("unlock")
						UI.fx("sparkle", btn)
					elseif res then
						UI.notify({ kind = "money", title = res, key = "upgfail" })
					end
				end,
			})
			row.LayoutOrder = i
			row.Parent = grid
			if animate then
				Anim.popIn(row, (i - 1) * 0.045, 0.9)
			end
		end
	end
	Window.define({
		id = "upgrades",
		title = L.title,
		color = L.color,
		icon = "Satchel",
		rect = L,
		vines = "daily",
		hudButton = "Tab_Upgrades",
		build = function(w)
			grid = Util.new("ScrollingFrame", { Name = "Rows", BackgroundTransparency = 1, BorderSizePixel = 0, Position = UDim2.fromOffset(24, 22), Size = UDim2.new(1, -40, 1, -40), CanvasSize = UDim2.new(), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollBarThickness = 8, ElasticBehavior = Enum.ElasticBehavior.Never, ZIndex = 20, Parent = w.Body }, {
				Util.new("UIGridLayout", { CellSize = UDim2.fromOffset(548, 172), CellPadding = UDim2.fromOffset(18, 20), SortOrder = Enum.SortOrder.LayoutOrder }),
			})
			-- re-render when money or levels change (fixes "green while poor": colour always follows current money)
			State.changed("shillings"):Connect(function()
				if Window.current == "upgrades" then
					render(false)
				end
			end)
			State.changed("upgrades"):Connect(function()
				if Window.current == "upgrades" then
					render(false)
				end
			end)
		end,
		onOpen = function()
			render(true)
		end,
	})
end

return Upgrades
