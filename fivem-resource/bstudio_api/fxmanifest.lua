fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'BStudio'
description 'BStudio Panel API bridge — logs, shop, config, IP whitelist, heartbeat'
version '1.0.0'

server_scripts {
    'config.lua',
    'server.lua',
}

client_scripts {
    'config.lua',
    'client.lua',
}

server_exports {
    'SendLog',
    'GetShop',
    'RefreshShop',
    'UpdatePlayerCoins',
    'RequestIpReset',
    'GetConfig',
}
