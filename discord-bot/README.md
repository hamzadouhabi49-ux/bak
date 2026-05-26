# BStudio Discord Bot

Bot Discord officiel pour BStudio Panel. Stream les logs serveur en temps réel vers Discord et expose des slash commands.

## Installation rapide

```bash
cd discord-bot
cp .env.example .env
# Édite .env avec tes valeurs (voir ci-dessous)
yarn install   # ou: npm install
yarn start     # ou: npm start
```

## Variables `.env`

| Variable | Description | Obligatoire |
|----------|-------------|-------------|
| `DISCORD_BOT_TOKEN` | Token du bot (Discord Dev Portal → Bot → Reset Token) | ✅ |
| `DISCORD_CLIENT_ID` | Application ID (1508627960612130816) | ✅ |
| `DISCORD_GUILD_ID` | Guild ID où enregistrer les commandes en dev (sinon global) | ❌ |
| `DISCORD_LOG_CHANNEL_ID` | Channel où poster les logs serveur | ✅ |
| `BSTUDIO_API_URL` | URL de l'API panel (ex: `https://panel.../api`) | ✅ |
| `BSTUDIO_API_TOKEN` | API token du serveur (X-API-Token) | ✅ |
| `BSTUDIO_SERVER_ID` | ID du serveur à monitorer (`srv_xxxx`) | ✅ |

## Création du bot Discord

1. https://discord.com/developers/applications → ton app
2. Onglet **Bot** → "Add Bot" → **Reset Token** → copie → `DISCORD_BOT_TOKEN`
3. Active **MESSAGE CONTENT INTENT** si tu utilises des commandes prefixées
4. Onglet **OAuth2 → URL Generator** : scopes `bot` + `applications.commands`, permissions: `Send Messages`, `Embed Links`, `Read Message History`
5. Invite le bot sur ton serveur Discord
6. Copie l'ID du channel logs (clic droit → Copier l'ID)

## Slash Commands

- `/serverstatus` — Health check du panel
- `/shop` — Affiche les 10 premiers produits
- `/logs` — Renvoie vers le panel
- `/ipreset <ip> <reason?>` — Stub (à compléter avec JWT bot)
- `/ban <target> <reason> <hours?>` — Stub

## Realtime

Le bot se connecte au WebSocket du panel (`/api/socket.io`) et stream automatiquement les événements importants (security, staff, ban, anticheat, shop, warn, kick) vers `DISCORD_LOG_CHANNEL_ID`.

## Déploiement production

- **VPS** : `pm2 start src/index.js --name bstudio-bot`
- **Docker** : Voir `docker-compose.yml` à la racine du repo.

## Codex / Extension

Tu peux ajouter des slash commands en éditant `src/index.js` → tableau `commands`. Chaque commande doit fournir un handler dans le bloc `client.on(Events.InteractionCreate)`.
