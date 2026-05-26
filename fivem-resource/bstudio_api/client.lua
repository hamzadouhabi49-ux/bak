-- BStudio API Resource - client-side
-- Receives shop/config updates pushed from the server via events and exposes them
-- to other resources running on the client (UI, menus...).

local ShopCache = {}
local ConfigCache = {}

RegisterNetEvent('bstudio_api:client:shopUpdated', function(payload)
    ShopCache = payload or {}
end)

RegisterNetEvent('bstudio_api:client:configUpdated', function(payload)
    ConfigCache = payload or {}
end)

exports('GetShop', function() return ShopCache end)
exports('GetConfig', function() return ConfigCache end)
