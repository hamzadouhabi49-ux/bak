# BStudio Panel — PRD & Progress Tracker

## Original Problem Statement
Build a SaaS FULL STACK ultra premium FiveM admin panel "BStudio Panel" with:
- Dark premium gaming SaaS theme inspired by user-provided dashboard screenshots (purple → rebranded gold/silver from BAAKIII logo)
- Discord OAuth2 login, Super Admin auto-promotion for Discord ID `1182446175169822803`
- IP whitelist + reset workflow (1 server = 1 IP)
- Real-time logs (20+ categories) via WebSocket
- Live console, players, bans, scripts manager
- Synced shop (categories/products/coins/badges) with live updates
- Configuration editor with live sync (no reboot)
- Admin pages (clients, servers, ip-resets, audit, analytics)
- Discord bot (logs streaming + slash commands)
- FiveM Lua resource (`bstudio_api`) with exports
- Multi-tenant scalable SaaS architecture

## Architecture Implemented
- **Frontend**: React 19 (CRA) + Tailwind + shadcn/ui + Framer Motion + Recharts + Socket.IO client
- **Backend**: FastAPI + Motor (async MongoDB) + python-socketio + PyJWT + httpx (Discord OAuth)
- **Realtime**: Socket.IO mounted at `/api/socket.io` with per-server rooms
- **Bot**: Node.js + discord.js v14 (source delivered, not deployed)
- **FiveM Resource**: Lua source delivered in `/app/fivem-resource/bstudio_api/`

## User Personas
1. **Super Admin (Founder)** — Discord ID `1182446175169822803`, full access to everything.
2. **Admin Panel** — Manages clients, servers, IP resets, analytics.
3. **Server Owner** — Manages their own server: config, shop, bans, players, logs.
4. **Moderator / Support / Viewer** — Reduced scopes (V2 will refine `server_permissions`).

## Core Requirements (Static)
- Discord OAuth2 obligatoire
- 1 serveur = 1 IP whitelist
- Tous les serveurs créés par admin uniquement
- Logs catégorisés, temps réel, exportables
- Configuration synchronisée sans reboot
- Audit trail complet
- Branding or/argent/noir (logo BAAKIII Studio)

## What's Been Implemented (2026-02-26 — V1 MVP)
- ✅ Discord OAuth2 + dev-login fallback (super admin auto-promoted)
- ✅ JWT auth (7d) + RBAC middleware (super_admin/admin_panel/owner/manager/moderator/support/viewer)
- ✅ Frontend pages: `/login`, `/servers`, `/server/[id]/{overview,logs,console,players,bans,scripts,shop,configuration,multistream,lookup,map}`, `/admin/{analytics,clients,servers,ip-resets,audit-logs}`
- ✅ Real-time logs via Socket.IO (20 categories) + CSV/JSON export
- ✅ Live console with command input (Socket.IO bidirectional)
- ✅ Players list + kick/warn/ban actions (creates audit + log)
- ✅ Bans CRUD (temp/perm/proof/revoke)
- ✅ Shop CRUD (categories, products, badges NEW/VIP/OFF, coins adjust, analytics) with live shop_update socket event
- ✅ Configuration editor (8 sections) with config_update broadcast — no reboot
- ✅ Scripts manager (start/stop/restart) with auto-seed of 6 default scripts
- ✅ Lookup tool (players + bans + users + logs)
- ✅ Multistream embeds (Twitch / YouTube / Kick) grid
- ✅ Server map (stylized SVG overlay)
- ✅ Admin pages: clients (role dropdown), audit logs, IP resets approve/reject, analytics (6 stats + 30d trend)
- ✅ IP whitelist enforcement on `/api/fivem/*` routes (`X-API-Token` header + IP check)
- ✅ Audit logs on every admin action
- ✅ Demo seed: 1 server, 60 logs, 20 players, 5 categories, 6 products
- ✅ Discord bot source: `/app/discord-bot/` with slash commands + realtime log streaming + README
- ✅ FiveM Lua resource source: `/app/fivem-resource/bstudio_api/` with 5 exports + heartbeat + README
- ✅ Docker compose + Dockerfiles + `.env.example` + `docs/{API,DEPLOYMENT,ARCHITECTURE}.md`
- ✅ Testing subagent run: 31/34 backend OK initially, 1 critical bug fixed (non-numeric Discord ID dev-login) — frontend 100%

## Known Limitations (Carried to V2 backlog)
- `server_permissions` collection defined but not exposed via UI (V2: per-server team management)
- No real Stripe / subscription enforcement (V2)
- Refresh tokens not persisted long-term
- Heatmap is generated server-side as fake series (V2: aggregate from logs)
- Pagination of logs is offset-based; should be virtual scrolling for > 10k entries
- Discord bot uses stub `/ban` and `/ipreset` commands (require service-account JWT)

## Prioritized Backlog (V2)
**P0**
- Refresh tokens Discord persistants + auto re-login
- `server_permissions` UI + invite team members par serveur
- Real heatmap from `logs` aggregation

**P1**
- Webhook Discord configurable par serveur (current: hardcoded channel in bot)
- Multi-stream layout custom (grid 1x2/2x2/3x3)
- Vraie carte 2D Los Santos pour `/server/[id]/map`
- Bulk operations sur logs/bans
- Pagination virtual scrolling

**P2**
- Stripe integration (subscriptions par serveur, quotas dynamiques)
- Export PDF des rapports admin
- 2FA pour Super Admin
- Sentry + observabilité

## Test Credentials
See `/app/memory/test_credentials.md`.
