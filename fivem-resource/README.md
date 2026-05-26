# bstudio_api — Ressource FiveM

Bridge officiel entre votre serveur FiveM et le panel BStudio.
Permet : heartbeat, logs temps réel, synchronisation boutique, configuration live, reset IP.

## Installation

1. Copiez le dossier `bstudio_api/` dans `resources/` de votre serveur FiveM
2. Récupérez les credentials du serveur dans le panel BStudio → Admin → Serveurs :
   - `server_id` (ex: `srv_xxxxxxxxxx`)
   - `api_token` (ex: `bst_...`)
   - `secret_key` (ex: `bsk_...`)
3. Ouvrez `config.lua` et remplissez :

```lua
Config.ApiUrl   = 'https://votre-panel.exemple.com/api'
Config.ServerId = 'srv_xxxxxxxxxx'
Config.ApiToken = 'bst_xxxxxxxxxx'
Config.SecretKey = 'bsk_xxxxxxxxxx'
```

4. Dans `server.cfg`, ajoutez :

```
ensure bstudio_api
```

5. Démarrez votre serveur. Vérifiez les logs : `[bstudio_api] BStudio API resource started`

## ⚠ IP Whitelist

Le panel vérifie l'IP source de chaque requête. Si vous changez d'hébergeur ou d'IP :
- Demandez un reset IP via le panel ou la commande Lua : `exports['bstudio_api']:RequestIpReset('NOUVELLE_IP', 'raison')`
- Un Super Admin doit approuver dans `/admin/ip-resets`

## Exports disponibles

```lua
-- Envoyer un log au panel (apparaît live dans /server/<id>/logs)
exports['bstudio_api']:SendLog('shop', 'Achat: pack VIP par PlayerX', 'success', 'PlayerX', { product_id = 'prd_xxx' })

-- Catégories valides : connection, disconnection, death, staff, shop,
-- inventory, vehicle, money, company, ban, kick, warn, console, script,
-- api, security, anticheat, transaction, system

-- Récupérer la boutique (déjà mise en cache, refresh auto toutes les 5min)
local shop = exports['bstudio_api']:GetShop()
-- shop.categories[i] = { id, name, icon, order }
-- shop.products[i]   = { id, name, price, badge, category_id, image_url, ... }

-- Forcer un refresh de la boutique (suite à un achat par ex.)
exports['bstudio_api']:RefreshShop()

-- Ajouter ou retirer des coins à un joueur
exports['bstudio_api']:UpdatePlayerCoins('license:abcdef', 250, 'reward')

-- Demander un changement d'IP whitelist (pour migration)
exports['bstudio_api']:RequestIpReset('203.0.113.5', 'Migration nouveau VPS')

-- Récupérer la configuration live
local cfg = exports['bstudio_api']:GetConfig()
-- cfg.sections.general.server_name, cfg.sections.modules.economy, ...
```

## Commande console de test

Depuis la console serveur FiveM :
```
bstudio_test
```
Envoie un log "système" au panel et force un refresh de la boutique.

## Codex / Intégrations

- Reliez vos scripts économie : utilisez `SendLog('money', ...)`
- Reliez votre anticheat : utilisez `SendLog('anticheat', ..., 'danger')`
- La boutique externe peut écouter `bstudio_api:shopUpdated` (event server-side) pour rafraîchir son UI.
- La configuration live peut écouter `bstudio_api:configUpdated` pour réagir aux changements sans reboot.

## Sécurité

- L'`X-API-Token` ne doit JAMAIS apparaître côté client.
- Tous les exports sensibles sont déclarés en `server_exports` dans `fxmanifest.lua`.
- Le panel logge chaque tentative d'accès avec une IP non whitelistée.
