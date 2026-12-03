-- Util: tiny helpers used everywhere.
--   Util.new("Frame", { Name = "X", Size = ..., Parent = p }, { childA, childB })  -> creates an Instance
--   Util.fmt(1234567) -> "1.2M"          (the game's K / M / B rule)
--   Util.commas(1234567) -> "1,234,567"
--   Util.time(125) -> "2m 5s"
local Util = {}

-- Create an Instance, set its properties, parent children. Parent is set LAST (faster, and no half-built flashes).
function Util.new(className: string, props: { [string]: any }?, children: { Instance }?): any
	local inst = Instance.new(className)
	local parent = nil
	if props then
		for k, v in props do
			if k == "Parent" then
				parent = v
			else
				(inst :: any)[k] = v
			end
		end
	end
	if children then
		for _, c in children do
			c.Parent = inst
		end
	end
	if parent then
		inst.Parent = parent
	end
	return inst
end

function Util.clear(parent: Instance, keep: { [string]: boolean }?)
	for _, c in parent:GetChildren() do
		if not (keep and keep[c.Name]) and not c:IsA("UIBase") then
			c:Destroy()
		end
	end
end

local function trim(s: string): string
	return (string.gsub(s, "%.0$", ""))
end

function Util.fmt(n: number): string
	n = math.floor(n)
	if n >= 1e9 then
		return trim(string.format(n >= 1e10 and "%.0f" or "%.1f", n / 1e9)) .. "B"
	elseif n >= 1e6 then
		return trim(string.format(n >= 1e7 and "%.0f" or "%.1f", n / 1e6)) .. "M"
	elseif n >= 1e3 then
		return trim(string.format(n >= 1e5 and "%.0f" or "%.1f", n / 1e3)) .. "K"
	end
	return tostring(n)
end

function Util.commas(n: number): string
	local s = tostring(math.floor(n))
	local out = s:reverse():gsub("(%d%d%d)", "%1,"):reverse()
	return (out:gsub("^,", ""))
end

function Util.time(sec: number): string
	sec = math.max(0, math.floor(sec))
	local h, m, s = math.floor(sec / 3600), math.floor(sec % 3600 / 60), sec % 60
	if h > 0 then
		return string.format("%dh %dm", h, m)
	elseif m > 0 then
		return string.format("%dm %ds", m, s)
	end
	return string.format("%ds", s)
end

function Util.clamp(x: number, a: number, b: number): number
	return math.max(a, math.min(b, x))
end

function Util.lerp(a: number, b: number, t: number): number
	return a + (b - a) * t
end

-- hex "#ff4a6c" -> Color3
function Util.hex(h: string): Color3
	return Color3.fromHex(h)
end

-- ColorSequence from a list of hex colours spread evenly (or { {t, hex}, ... })
function Util.seq(list: { any }): ColorSequence
	local keys = {}
	for i, v in list do
		if typeof(v) == "table" then
			table.insert(keys, ColorSequenceKeypoint.new(v[1], Color3.fromHex(v[2])))
		else
			table.insert(keys, ColorSequenceKeypoint.new((i - 1) / math.max(1, #list - 1), Color3.fromHex(v)))
		end
	end
	return ColorSequence.new(keys)
end

-- NumberSequence for transparency, from { {t, value}, ... }
function Util.nseq(list: { { number } }): NumberSequence
	local keys = {}
	for _, v in list do
		table.insert(keys, NumberSequenceKeypoint.new(v[1], v[2]))
	end
	return NumberSequence.new(keys)
end

-- seeded random (so decorations are stable between opens)
function Util.rng(seed: number): () -> number
	local r = Random.new(seed)
	return function()
		return r:NextNumber()
	end
end

return Util
