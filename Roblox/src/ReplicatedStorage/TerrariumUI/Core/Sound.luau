-- ====================================================================================================
-- SOUND: every UI sound by name. The concept synthesised its sounds in the browser, so there are no files:
-- pick sounds from the Creator Store (Toolbox > Audio) and paste the ids below. Empty ids are skipped silently.
--   Sound.play("click")      Sound.play("claim", { pitch = 1.2 })
-- Volume follows State.settings.sfx (0..100).
-- ====================================================================================================
local SoundService = game:GetService("SoundService")
local State = require(script.Parent.State)

local Sound = {}

Sound.IDS = {
	click = "", -- every button press
	hover = "", -- (optional) pointer enters a button
	open = "", -- window opens
	close = "", -- window closes
	pop = "", -- small pops (toasts, items appearing)
	whoosh = "", -- cards / tutorial cards sliding in
	claim = "", -- daily reward / advent door claimed
	coin = "", -- shillings arriving
	buy = "", -- purchase ok
	error = "", -- not enough money / not allowed
	shimmer = "", -- rare hatch sparkle
	fanfare = "", -- legendary / mythic / Day 7
	crack = "", -- egg cracking
	hold = "", -- hold-to-release loop
	release = "", -- creature released
	tick = "", -- sliders / steppers
	unlock = "", -- something unlocked
}

local cache: { [string]: Sound } = {}

function Sound.play(name: string, o: { pitch: number?, volume: number? }?)
	local id = Sound.IDS[name]
	if not id or id == "" then
		return
	end
	local s = cache[name]
	if not s then
		s = Instance.new("Sound")
		s.Name = "UI_" .. name
		s.SoundId = id
		s.Parent = SoundService
		cache[name] = s
	end
	local settings = State.get("settings") or {}
	local vol = (settings.sfx or 80) / 100
	s.Volume = vol * ((o and o.volume) or 0.6)
	s.PlaybackSpeed = (o and o.pitch) or 1
	SoundService:PlayLocalSound(s)
end

return Sound
