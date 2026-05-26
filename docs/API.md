# BStudio Panel — API Reference

Base URL : `https://your-domain/api`
Auth : `Authorization: Bearer <JWT>` (sauf `/auth/*` et `/fivem/*` qui utilisent `X-API-Token`).

## Auth

### `GET /auth/discord/url?redirect_uri=<uri>`
Renvoie `{ url }` — l'URL d'autorisation Discord.

### `POST /auth/discord/callback`
Body : `{ code, redirect_uri }`
Renvoie : `{ token, user }`

### `POST /auth/dev-login` (mode dev uniquement)
Body : `{ discord_id, username, role }`
Renvoie : `{ token, user }`

### `GET /auth/me`
Renvoie : `{ user }`

## Serveurs

### `GET /servers` → `{ servers, total }`
### `POST /servers` (admin) → `{ server }`
### `GET /servers/{id}` → `{ server }`
### `PATCH /servers/{id}` → `{ server }`
### `DELETE /servers/{id}` (super_admin)
### `GET /servers/{id}/overview` → stats + chart data + heatmap + top players

## IP Whitelist

### `GET /ip-resets` (admin) → `{ requests }`
### `POST /ip-resets` Body `{ server_id, requested_ip, reason }` → `{ request }`
### `POST /ip-resets/{request_id}/decision` Body `{ approve, note }` → `{ request }`

## Logs

### `GET /servers/{id}/logs?category=&level=&q=&limit=&skip=`
### `POST /servers/{id}/logs` Body `{ server_id, category, level, message, actor, meta }`

Catégories : `connection, disconnection, death, staff, shop, inventory, vehicle, money, company, ban, kick, warn, console, script, api, security, anticheat, transaction, system`

## Joueurs / Bans

### `GET /servers/{id}/players`
### `POST /servers/{id}/players/action` Body `{ server_id, player_id, action: kick|warn|ban, reason }`
### `GET /servers/{id}/bans`
### `POST /bans` Body `{ server_id, target_identifier, target_name, reason, duration_hours, proof_url }`
### `DELETE /bans/{ban_id}` (manager+)

## Boutique

### `GET/POST/DELETE /servers/{id}/shop/categories` / `/shop/categories/{id}`
### `GET /servers/{id}/shop/products`
### `POST/PATCH/DELETE /shop/products` / `/shop/products/{id}`
### `POST /shop/coins` Body `{ server_id, player_identifier, delta, reason }`
### `GET /servers/{id}/shop/analytics`

## Configuration live

### `GET /servers/{id}/config`
### `POST /servers/{id}/config` Body `{ server_id, section, data }`

Sections : `general, colors, hud, markers, afk, cdn, modules, advanced` (et toute nouvelle clé).

## Scripts

### `GET /servers/{id}/scripts`
### `POST /scripts/action` Body `{ server_id, name, action: start|stop|restart }`

## Lookup

### `GET /lookup?q=...`
Renvoie `{ players, bans, users, logs }`.

## Admin

### `GET /admin/clients` (admin)
### `GET /admin/audit-logs` (admin)
### `GET /admin/analytics` (admin)
### `POST /admin/role/{user_id}?role=...` (super_admin)

## FiveM Resource API (X-API-Token)

Toutes les routes ci-dessous nécessitent l'en-tête `X-API-Token: <api_token>` du serveur. L'IP source doit matcher `whitelisted_ip`.

### `POST /fivem/heartbeat` Body `{ players_online }`
### `POST /fivem/log` Body `{ server_id, category, level, message, actor, meta }`
### `GET /fivem/shop` → `{ categories, products }`
### `GET /fivem/config` → `{ config }`

## WebSocket (Socket.IO)

URL : `<backend>/api/socket.io`

Events client → serveur :
- `join_server` `{ server_id }`
- `leave_server` `{ server_id }`
- `console_input` `{ server_id, command }`

Events serveur → client :
- `log` (entrée log temps réel)
- `shop_update` `{ server_id, kind, op }`
- `config_update` `{ server_id, section, data }`
