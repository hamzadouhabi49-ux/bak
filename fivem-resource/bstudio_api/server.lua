-- BStudio API Resource - server-side
-- Bridges the FiveM server with the BStudio Panel:
--  * heartbeat
--  * realtime logs
--  * shop cache + live sync
--  * config cache
--  * IP reset request

local json = json
local ShopCache = { categories = {}, products = {} }
local ConfigCache = { sections = {} }
local lastShopFetch = 0

local function dbg(msg)
    if Config.Debug then print(('[bstudio_api] %s'):format(msg)) end
end

local function headers()
    return {
        ['Content-Type']  = 'application/json',
        ['X-API-Token']   = Config.ApiToken,
    }
end

local function apiCall(method, path, body, cb)
    PerformHttpRequest(Config.ApiUrl .. path, function(status, respText, _)
        local ok, parsed = pcall(json.decode, respText or '{}')
        if cb then cb(status, ok and parsed or { error = respText }) end
    end, method, body and json.encode(body) or '', headers())
end

-- ─── PUBLIC EXPORTS ────────────────────────────────────────────────────────

---@param category string e.g. "shop", "money", "security"
---@param message string
---@param level string|nil  "info"|"success"|"warning"|"danger"
---@param actor string|nil
---@param meta table|nil
exports('SendLog', function(category, message, level, actor, meta)
    if not Config.AllowedCategories[category] then
        dbg('SendLog rejected: unknown category ' .. tostring(category))
        return false
    end
    local payload = {
        server_id = Config.ServerId,
        category  = category,
        level     = level or 'info',
        message   = message,
        actor     = actor or 'fivem',
        meta      = meta or {},
    }
    apiCall('POST', '/fivem/log', payload, function(status)
        if status ~= 200 then dbg(('SendLog HTTP %s'):format(status)) end
    end)
    return true
end)

---@return table { categories, products }
exports('GetShop', function()
    return ShopCache
end)

exports('RefreshShop', function()
    apiCall('GET', '/fivem/shop', nil, function(status, data)
        if status == 200 and data then
            ShopCache.categories = data.categories or {}
            ShopCache.products   = data.products or {}
            lastShopFetch = os.time()
            TriggerEvent('bstudio_api:shopUpdated', ShopCache)
            dbg(('Shop refreshed: %d categories, %d products'):format(#ShopCache.categories, #ShopCache.products))
        else
            dbg('RefreshShop failed status=' .. tostring(status))
        end
    end)
end)

exports('GetConfig', function()
    return ConfigCache
end)

---@param playerIdentifier string  e.g. license:abc, discord:123
---@param delta number  positive or negative
---@param reason string|nil
exports('UpdatePlayerCoins', function(playerIdentifier, delta, reason)
    apiCall('POST', '/shop/coins', {
        server_id = Config.ServerId,
        player_identifier = playerIdentifier,
        delta = delta,
        reason = reason or '',
    }, function(status, data)
        dbg(('UpdatePlayerCoins %s status=%s balance=%s'):format(playerIdentifier, tostring(status), tostring(data and data.balance)))
    end)
end)

---@param requestedIp string
---@param reason string|nil
exports('RequestIpReset', function(requestedIp, reason)
    apiCall('POST', '/ip-resets', {
        server_id = Config.ServerId,
        requested_ip = requestedIp,
        reason = reason or '',
    }, function(status, data)
        dbg(('RequestIpReset status=%s id=%s'):format(tostring(status), tostring(data and data.request and data.request.id)))
    end)
end)

-- ─── HEARTBEAT ─────────────────────────────────────────────────────────────
CreateThread(function()
    while true do
        local players = GetNumPlayerIndices()
        apiCall('POST', '/fivem/heartbeat', { players_online = players }, function(status)
            if status ~= 200 then dbg('Heartbeat HTTP ' .. tostring(status)) end
        end)
        Wait(Config.HeartbeatInterval * 1000)
    end
end)

-- ─── PERIODIC SYNC ─────────────────────────────────────────────────────────
CreateThread(function()
    -- Initial pull
    Wait(2000)
    exports['bstudio_api']:RefreshShop()
    apiCall('GET', '/fivem/config', nil, function(status, data)
        if status == 200 and data and data.config then
            ConfigCache = data.config
            TriggerEvent('bstudio_api:configUpdated', ConfigCache)
            dbg('Config loaded from panel')
        end
    end)

    -- Background refresh every 5 minutes
    while true do
        Wait(300 * 1000)
        exports['bstudio_api']:RefreshShop()
    end
end)

-- ─── EVENT HANDLERS ────────────────────────────────────────────────────────
AddEventHandler('playerConnecting', function(name, _, deferrals)
    exports['bstudio_api']:SendLog('connection', ('Player connecting: %s'):format(name), 'info', name)
end)

AddEventHandler('playerDropped', function(reason)
    local src = source
    local name = GetPlayerName(src) or 'unknown'
    exports['bstudio_api']:SendLog('disconnection', ('Player left: %s (%s)'):format(name, reason), 'info', name)
end)

-- ─── CONSOLE COMMAND TO TEST ───────────────────────────────────────────────
RegisterCommand('bstudio_test', function()
    exports['bstudio_api']:SendLog('system', 'Test log from bstudio_test command', 'success', 'console')
    exports['bstudio_api']:RefreshShop()
    print('[bstudio_api] test triggered')
end, true)

dbg('BStudio API resource started · server_id=' .. Config.ServerId)
