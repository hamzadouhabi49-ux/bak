# BStudio Panel — Deployment Guide

## Option 1 : Emergent (hosted)

Le pod Emergent est déjà configuré. Push your changes; supervisor reload backend & frontend automatically.

## Option 2 : Docker Compose (VPS)

```bash
git clone <repo>
cd bstudio
cp .env.example .env
# remplis .env (Discord secret, JWT_SECRET, etc.)
docker compose up -d
```

## Option 3 : Manuel (VPS)

### Backend
```bash
cd backend
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# .env complet
pm2 start --name bstudio-api --interpreter $(pwd)/.venv/bin/python \
    --interpreter-args "-m uvicorn server:app --host 0.0.0.0 --port 8001"
```

### Frontend (production)
```bash
cd frontend
yarn install
yarn build
# serve build/ avec nginx ou:
pm2 serve build 3000 --name bstudio-web --spa
```

### MongoDB
- `apt install mongodb-org` ou container `mongo:7`
- Active l'auth en production : `mongod --auth`
- `mongodump` pour les backups

### Reverse proxy (Nginx)
```nginx
server {
  listen 443 ssl;
  server_name panel.exemple.com;
  ssl_certificate /etc/letsencrypt/live/panel.exemple.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/panel.exemple.com/privkey.pem;

  # Frontend
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header X-Real-IP $remote_addr;
  }

  # API + WebSocket
  location /api {
    proxy_pass http://127.0.0.1:8001;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

### Bot
```bash
cd discord-bot
cp ../.env.example .env  # remplis token, channel
yarn install
pm2 start src/index.js --name bstudio-bot
```

## Checklist production

- [ ] `JWT_SECRET` long et aléatoire
- [ ] MongoDB protégé par auth + firewall
- [ ] HTTPS partout (Let's Encrypt)
- [ ] Discord Redirect URI à jour dans le Dev Portal
- [ ] Rate limiting Nginx ou Cloudflare
- [ ] Backups quotidiens MongoDB
- [ ] Sentry / observabilité (optionnel)
