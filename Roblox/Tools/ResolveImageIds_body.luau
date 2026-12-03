-- (body appended by upload_assets.py after the `decals` table)
-- For each uploaded decal: InsertService:LoadAsset gives a Model with the Decal; its Texture is the IMAGE id.
-- Then every "rbxassetid://0" in Config/AssetIds whose key we resolved is replaced, and the module is rewritten.
local InsertService = game:GetService("InsertService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local module = ReplicatedStorage:WaitForChild("TerrariumUI"):WaitForChild("Config"):WaitForChild("AssetIds")
local src = module.Source
local okCount, failed = 0, {}
for key, decalId in decals do
	local ok, model = pcall(function()
		return InsertService:LoadAsset(decalId)
	end)
	local tex = ok and model and model:FindFirstChildWhichIsA("Decal", true)
	if tex then
		local image = tex.Texture -- "http://www.roblox.com/asset/?id=123" or "rbxassetid://123"
		local id = string.match(image, "(%d+)$")
		local pattern = '%["' .. key:gsub("%p", "%%%0") .. '"%] = "rbxassetid://%d+"'
		local new, n = string.gsub(src, pattern, '["' .. key .. '"] = "rbxassetid://' .. id .. '"')
		if n > 0 then
			src = new
			okCount += 1
		end
		model:Destroy()
	else
		table.insert(failed, key)
	end
	task.wait()
end
module.Source = src
print(("[TerrariumUI] %d image ids written to Config/AssetIds. Failed: %d %s"):format(okCount, #failed, table.concat(failed, ", ")))
-- If some failed (still in moderation, or not owned by this game's creator), run this again in a few minutes.
