-- Signal: a minimal event. local s = Signal.new(); local c = s:Connect(fn); s:Fire(...); c:Disconnect()
local Signal = {}
Signal.__index = Signal

export type Connection = { Disconnect: (self: Connection) -> () }

function Signal.new()
	return setmetatable({ _handlers = {} :: { [number]: (...any) -> () }, _id = 0 }, Signal)
end

function Signal:Connect(fn: (...any) -> ()): Connection
	self._id += 1
	local id = self._id
	self._handlers[id] = fn
	local handlers = self._handlers
	return {
		Disconnect = function()
			handlers[id] = nil
		end,
	} :: any
end

function Signal:Once(fn: (...any) -> ()): Connection
	local c
	c = self:Connect(function(...)
		c:Disconnect()
		fn(...)
	end)
	return c
end

function Signal:Fire(...: any)
	for _, fn in self._handlers do
		task.spawn(fn, ...)
	end
end

return Signal
