# BStudio Panel — Ultimate FiveM SaaS Admin Panel

Panel de contrôle premium pour serveurs FiveM, avec architecture SaaS multi-clients, IP whitelist, console live, boutique synchronisée, bot Discord et ressource Lua dédiée.

> Branding & couleurs inspirés du logo **BAAKIII Studio** — palette or / argent / noir.

## Sommaire

- [Architecture](#architecture)
- [Stack technique](#stack-technique)
- [Démarrage rapide](#démarrage-rapide)
- [Comptes & rôles](#comptes--rôles)
- [Bot Discord](#bot-discord)
- [Ressource FiveM](#ressource-fivem-bstudio_api)
- [Sécurité](#sécurité)
- [Roadmap](#roadmap)

## Architecture

```
React (CRA + UI)
  └── REST + Socket.IO (/api/socket.io)
        └── FastAPI + Motor + python-socketio
              └── MongoDB (users, servers, logs, bans, shop_*, settings,
                            audit_logs, ip_reset_requests)
        ↑ X-API-Token (per-server, IP whitelisted)
   bstudio_api (Lua FiveM)   Discord Bot (discord.js v14)
```

## Stack technique

| Couche | Choix |
|--------|-------|
| Frontend | React 19 (CRA), TailwindCSS, shadcn/ui, Framer Motion, Recharts, Socket.IO client |
| Backend | FastAPI, Motor, python-socketio, PyJWT, httpx |
| Realtime | Socket.IO (rooms par serveur) |
| Database | MongoDB |
| Auth | Discord OAuth2 + JWT 7j (dev-login pour tests) |
| Bot | Node.js 18+, discord.js v14 |
| Ressource FiveM | Lua 54, PerformHttpRequest |

## Démarrage rapide

### Sur Emergent (déjà déployé)

URL : `https://premium-fivem-ops.preview.emergentagent.com`

Connectez-vous via Discord ou via le bouton **Super Admin** (mode dev) pour explorer en local.

### Local

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env  # remplis les valeurs
uvicorn server:app --reload --port 8001

# Frontend
cd frontend
yarn install
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
yarn start
```

### Docker

```bash
docker compose up -d
# panel sur http://localhost:3000, api sur http://localhost:8001
```

## Comptes & rôles

| Rôle | Capacités |
|------|-----------|
| `super_admin` | Tout. Discord ID `1182446175169822803` promu auto au 1er login. |
| `admin_panel` | Gérer clients, serveurs, IP resets, audit, analytics globales. |
| `owner` | Gérer ses propres serveurs (config, shop, bans). |
| `manager` | Bans, kicks, modération sur serveurs autorisés. |
| `moderator` | Modération de base. |
| `support` | Lecture seule + lookup. |
| `viewer` | Lecture seule. |

### Variables d'env critiques (backend/.env)

| Variable | Description |
|----------|-------------|
| `MONGO_URL` | URI MongoDB |
| `DB_NAME` | Nom de la DB |
| `DISCORD_CLIENT_ID` | ID app Discord |
| `DISCORD_CLIENT_SECRET` | Secret OAuth2 (Dev Portal → OAuth2 → Reset Secret) |
| `DISCORD_REDIRECT_URI` | Doit matcher exactement un Redirect URI déclaré dans Discord |
| `JWT_SECRET` | À générer (32+ chars random) |
| `SUPER_ADMIN_DISCORD_ID` | Discord ID promu auto |

## Bot Discord

Voir [`discord-bot/README.md`](./discord-bot/README.md). Stream les logs serveur (security, ban, staff, anticheat, shop, warn, kick) vers un channel Discord en temps réel + slash commands.

## Ressource FiveM (bstudio_api)

Voir [`fivem-resource/README.md`](./fivem-resource/README.md). Exports Lua : `SendLog`, `GetShop`, `RefreshShop`, `UpdatePlayerCoins`, `RequestIpReset`, `GetConfig`.

## Sécurité

- JWT HS256, expiration 7 jours
- X-API-Token propre à chaque serveur (généré via `secrets.token_urlsafe`)
- Whitelist IP source : toute requête `/api/fivem/*` avec une IP différente est loggée (catégorie `security`) et refusée
- Reset IP : demande → approbation Super Admin
- Audit logs sur toutes les actions admin
- CORS configurable via `CORS_ORIGINS`
- Rate limiting recommandé via reverse proxy (Cloudflare, Nginx)

## Roadmap (V2)

- Pagination virtual scrolling pour logs > 10k entrées
- Refresh tokens Discord persistants
- Webhooks Discord configurables par serveur (UI dans `/admin`)
- Heatmap temps réel WS
- Multi-stream layout custom (grille 1x2 / 2x2 / 3x3)
- Vraie carte 2D Los Santos pour `/server/[id]/map`
- Export PDF des rapports admin
- Stripe pour abonnements clients

---

© 2026 BStudio · Made with ✨ for the FiveM community.
