# BStudio Panel — Architecture

## Multi-tenancy SaaS

Chaque utilisateur Discord se connecte via OAuth2 et obtient un JWT. Le panel applique RBAC :
- `super_admin` accède à tout
- `admin_panel` accède à `/admin/*`
- `owner` accède à ses propres serveurs uniquement (`owner_discord_id` match)
- Les autres rôles passent par `server_permissions` (table `server_permissions` à créer en V2 — actuellement stubée par `_user_has_server_access`)

## Collections MongoDB

| Collection | Rôle |
|------------|------|
| `users` | Comptes Discord (id, discord_id, role, avatar_url, …) |
| `servers` | Serveurs FiveM (api_token, secret_key, whitelisted_ip, stats, …) |
| `server_permissions` | (V2) Association user ↔ server avec sous-rôle |
| `ip_reset_requests` | Demandes pending/approved/rejected |
| `logs` | Logs catégorisés temps réel (indexé sur server_id + timestamp) |
| `players` | Joueurs vus (online + historique) |
| `bans` | Bans actifs/révoqués |
| `shop_categories` / `shop_products` / `shop_transactions` / `coins` | Boutique |
| `settings` | Configuration live par serveur (sections JSON) |
| `scripts` | État des ressources FiveM |
| `audit_logs` | Trace de toutes les actions admin |
| `webhooks` | (V2) Webhooks Discord personnalisés par serveur |
| `api_tokens` | (V2) Tokens utilisateur pour intégrations externes |
| `subscriptions` | (V2) Plans / Stripe |

## Realtime

Socket.IO côté serveur (python-socketio) monté à `/api/socket.io`.

Rooms : `server:<server_id>`. Chaque client front rejoint la room du serveur affiché.

Émissions clés :
- `log` quand une entrée est insérée dans `logs`
- `shop_update` quand un produit/catégorie est créé/modifié/supprimé
- `config_update` quand une section de `settings` est mise à jour
- `console_input` du client → backend → echo dans la room comme `log` catégorie `console`

## Sécurité IP whitelist

```python
@api.post("/fivem/log")
async def fivem_log(payload, server = Depends(get_server_by_token)):
    # get_server_by_token vérifie:
    # 1. X-API-Token existe et matche un serveur
    # 2. request.client.host (ou X-Forwarded-For) == server.whitelisted_ip
    # Sinon: log dans la catégorie 'security' + 403
```

## Frontend

- `AuthProvider` (`/lib/auth.jsx`) gère le JWT en localStorage et hydrate `user`
- `AppLayout` impose la connexion. Sinon redirige vers `/login`
- `Sidebar` se ré-adapte selon `useParams().id` (affiche les sous-liens du serveur)
- `Socket.IO` partage une seule instance via `getSocket()`
- Charts via Recharts, animations via Framer Motion
- Style : Tailwind + CSS custom (`index.css`) — police Outfit / Manrope / JetBrains Mono
