-- BStudio API Resource — Configuration
Config = {}

-- The panel REST API base url (must include /api suffix)
Config.ApiUrl       = 'https://premium-fivem-ops.preview.emergentagent.com/api'

-- Per-server credentials (issued by an admin in the panel)
Config.ServerId     = 'srv_demo_001'
Config.ApiToken     = 'bstudio_demo_token_001'
Config.SecretKey    = 'bstudio_demo_secret_001'

-- Heartbeat interval (seconds)
Config.HeartbeatInterval = 30

-- Whether to print debug logs to server console
Config.Debug = true

-- Categories whitelisted for SendLog (others are dropped)
Config.AllowedCategories = {
    connection = true, disconnection = true, death = true, staff = true,
    shop = true, inventory = true, vehicle = true, money = true,
    company = true, ban = true, kick = true, warn = true,
    console = true, script = true, api = true, security = true,
    anticheat = true, transaction = true, system = true,
}
