-- BStudio API Resource — Configuration
-- ⚠ DO NOT EDIT URLs by hand.
-- Use the "Télécharger config FiveM" button in your BStudio Panel
-- (Server → Overview) to fetch a ready-to-use config.lua with the
-- correct URLs for your environment (localhost / Railway / VPS / Vercel…).

Config = Config or {}

-- ─── New-style namespaced config (preferred) ───────────────────────────────
-- Filled automatically by the panel when you download the config from the UI.
Config.BStudio = {
    panelUrl     = '',  -- e.g. https://panel.your-domain.com
    apiUrl       = '',  -- e.g. https://panel.your-domain.com/api
    websocketUrl = '',  -- usually same as panelUrl
    serverUuid   = '',  -- srv_xxxxxxxxxx
    licenseKey   = '',  -- BStudio-XXXXXXXX
    apiToken     = '',  -- bst_xxxxxxxxxxxxxxxx
    secretKey    = '',  -- bsk_xxxxxxxxxxxxxxxx
}

-- ─── Legacy aliases (kept for backwards compat) ────────────────────────────
Config.ApiUrl    = Config.BStudio.apiUrl
Config.ServerId  = Config.BStudio.serverUuid
Config.ApiToken  = Config.BStudio.apiToken
Config.SecretKey = Config.BStudio.secretKey

-- ─── Tuning ────────────────────────────────────────────────────────────────
Config.HeartbeatInterval = 30
Config.Debug = true

Config.AllowedCategories = {
    connection = true, disconnection = true, death = true, staff = true,
    shop = true, inventory = true, vehicle = true, money = true,
    company = true, ban = true, kick = true, warn = true,
    console = true, script = true, api = true, security = true,
    anticheat = true, transaction = true, system = true,
}
