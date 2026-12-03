-- Starts the Build a Terrarium UI for this player. Nothing else to do here.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UI = require(ReplicatedStorage:WaitForChild("TerrariumUI"):WaitForChild("UIController"))
UI.start()

-- Example hooks (delete or move into your own client code):
--   workspace.Hatchery.Prompt.Triggered:Connect(function() UI.showIncubators() end)   -- (ProximityPrompt fires on the client too)
--   workspace.KeeperShop.Prompt.Triggered:Connect(function() UI.open("keeper") end)
