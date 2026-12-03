-- ====================================================================================================
-- THEME: every colour, gradient, font, size and timing the UI uses. Change the look HERE, not in screens.
-- Values are copied from the signed-off web concept (src/css/00_base.css, src/js/04_data.js).
-- ====================================================================================================
local Theme = {}

-- Outline / ink colour used for every border and text outline
Theme.Ink = Color3.fromHex("#0b0f1d")

-- Font. The concept used "Comic Neue Angular Bold"; FredokaOne is the closest built-in Roblox font.
-- Swap here for a custom font (Font.new("rbxassetid://...")) and every label follows.
Theme.Font = Font.new("rbxasset://fonts/families/FredokaOne.json", Enum.FontWeight.Regular)

-- SKINS: the faceted candy surface used by buttons, tiles, headers. c1 = top-left, c2 = middle, c3 = bottom-right.
-- rim = the thin inner highlight line (transparency 0..1).
Theme.Skins = {
	red = { c1 = "#ff4a6c", c2 = "#f5173f", c3 = "#c40b2c", rim = 0.62 },
	blue = { c1 = "#47d2ff", c2 = "#16a0f7", c3 = "#0d6fdd", rim = 0.62 },
	green = { c1 = "#b8f82e", c2 = "#6ada12", c3 = "#2ea60c", rim = 0.62 },
	lime = { c1 = "#cdfd34", c2 = "#8ae712", c3 = "#47b90b", rim = 0.62 },
	gold = { c1 = "#ffec30", c2 = "#ffc10a", c3 = "#ff9000", rim = 0.62 },
	orange = { c1 = "#ffb347", c2 = "#ff8a1a", c3 = "#e0600a", rim = 0.62 },
	purple = { c1 = "#e865ff", c2 = "#b133fa", c3 = "#7818e2", rim = 0.62 },
	emerald = { c1 = "#6fe3a0", c2 = "#2fb872", c3 = "#16864c", rim = 0.62 },
	gray = { c1 = "#b9bdb0", c2 = "#878c7e", c3 = "#5c6055", rim = 0.74 },
	metal = { c1 = "#f4f7fa", c2 = "#c9d2da", c3 = "#8e9aa6", rim = 0.4 },
	earth = { c1 = "#2f6b4a", c2 = "#235539", c3 = "#173f2a", rim = 0.84 },
	dark = { c1 = "#3b4a6a", c2 = "#28344f", c3 = "#1a2338", rim = 0.84 },
	off = { c1 = "#3f5a44", c2 = "#2f4633", c3 = "#233626", rim = 0.88 },
	unknown = { c1 = "#3e4a3a", c2 = "#2d372b", c3 = "#1f271e", rim = 0.9 },
	-- rarity skins
	["r-common"] = { c1 = "#fbf9f2", c2 = "#e2ded1", c3 = "#bdb6a0", rim = 0.45 },
	["r-uncommon"] = { c1 = "#b6dfa6", c2 = "#8bbe7a", c3 = "#5f9a4e", rim = 0.62 },
	["r-rare"] = { c1 = "#95c6f2", c2 = "#609dd6", c3 = "#3f76b0", rim = 0.62 },
	["r-epic"] = { c1 = "#cba0f2", c2 = "#a36ed6", c3 = "#7a48b0", rim = 0.62 },
	["r-legendary"] = { c1 = "#f7cf72", c2 = "#e2a83e", c3 = "#b87a1e", rim = 0.62 },
	["r-mythic"] = { c1 = "#f59090", c2 = "#e05454", c3 = "#b03434", rim = 0.62 },
}
-- the CSS gradient angle was 172deg (top -> bottom, leaning right). UIGradient.Rotation 82 is the same direction.
Theme.SkinRotation = 82
Theme.SkinCorner = 8 -- px corner radius on buttons / tiles
Theme.SkinStroke = 3 -- px ink border
Theme.SkinDrop = 3 -- px hard ink shadow under every skin

-- TEXT FILLS: vertical gradients for text (top, middle, bottom)
Theme.TextFills = {
	white = { "#ffffff", "#ffffff", "#e4eadf" },
	green = { "#e2ff6a", "#97f02a", "#45c214" },
	red = { "#ffb3a6", "#ff6a4f", "#d9372a" },
	gold = { "#fff3a0", "#ffd54a", "#f59a14" },
	blue = { "#c9f3ff", "#5fd0f2", "#2a8fd0" },
	purple = { "#f1d0ff", "#c78af0", "#8f4fd0" },
	cream = { "#fff8e6", "#f6e7c2", "#e2c98f" },
	yellow = { "#ffec7a", "#f6cf2a", "#f6cf2a" },
	pure = { "#ffffff", "#ffffff", "#ffffff" },
	muted = { "#d9d5c8", "#c8c3b5", "#b8b2a2" },
	ink = { "#2a3350", "#1a2238", "#0b0f1d" },
}
-- outline = 7.5% of the font size, never more than 3px; the drop copy sits 6% lower (max 2.5px)
Theme.TextStrokeRatio = 0.075
Theme.TextStrokeMax = 3
Theme.TextDropRatio = 0.06
Theme.TextDropMax = 2.5

-- RARITIES (order matters: index 1 = lowest)
Theme.RarityOrder = { "common", "uncommon", "rare", "epic", "legendary", "mythic" }
Theme.Rarity = {
	common = { name = "Common", col = "#e2ded1", light = "#fbf9f2", dark = "#8c8672", stars = 1, foil = 0 },
	uncommon = { name = "Uncommon", col = "#8bbe7a", light = "#b6dfa6", dark = "#4a7c3c", stars = 2, foil = 0.35 },
	rare = { name = "Rare", col = "#609dd6", light = "#95c6f2", dark = "#2f5f94", stars = 3, foil = 0.6 },
	epic = { name = "Epic", col = "#a36ed6", light = "#cba0f2", dark = "#5d3790", stars = 4, foil = 0.78 },
	legendary = { name = "Legendary", col = "#e2a83e", light = "#f7cf72", dark = "#94601a", stars = 5, foil = 0.85 },
	mythic = { name = "Mythic", col = "#e05454", light = "#f59090", dark = "#8a2a2a", stars = 5, foil = 0.9 },
}

-- WINDOW BODY colours (dark green studded panel) and the dim behind windows
Theme.WindowBody = { "#14261a", "#0d1b12" } -- top, bottom (CSS: rgba(20,38,26,.96) -> rgba(13,27,18,.97))
Theme.WindowBodyTransparency = 0.04
Theme.WindowCorner = 12
Theme.WindowBodyStroke = 3.5
Theme.WindowHeaderHeight = 93
Theme.Dim = { color = "#020a06", transparency = 0.55 } -- the dark veil behind an open window

-- MOTION. Every duration is divided by Anim.Speed (Settings / admin can change it).
-- Easing names map 1:1 to the CSS curves: back = cubic-bezier(.3,1.55,.5,1), out = (.2,.9,.25,1), in = (.55,0,.9,.5)
Theme.Motion = {
	windowOpen = 0.19, -- seconds, Back Out
	windowClose = 0.105, -- Quad In
	hover = 0.08,
	press = 0.04,
	pop = 0.22,
	staggerStep = 0.045, -- delay between items popping in
	scrollPopStep = 0.07, -- delay between tiles popping in while scrolling
}

-- Christmas tuning (lights colour cycle etc.)
Theme.Xmas = {
	cycle = { "#ffd54a", "#ff5a5f", "#5ee070", "#5cb8ff" }, -- yellow -> red -> green -> blue
	cycleSeconds = 6,
	bulbGap = 66,
	bulbSize = 42,
}

-- Snowfall / Christmas ice border: 9-slice centre of the snowframe image (743 x 506 source)
Theme.SnowFrameSlice = Rect.new(60, 60, 683, 446)

return Theme
