import { H2, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function DeployNginx() {
  return (
    <>
      <P>Configuration Nginx reverse proxy + Let's Encrypt pour exposer le panel en HTTPS avec WebSocket fonctionnel.</P>

      <H2 id="config">/etc/nginx/sites-available/bstudio</H2>
      <CodeBlock language="nginx" filename="/etc/nginx/sites-available/bstudio">
{`server {
    listen 80;
    server_name panel.your-domain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name panel.your-domain.com;

    ssl_certificate     /etc/letsencrypt/live/panel.your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/panel.your-domain.com/privkey.pem;

    # Frontend (React build via pm2 serve)
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
    }

    # API + WebSocket (Socket.IO)
    location /api {
        proxy_pass http://127.0.0.1:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_read_timeout 86400;
    }

    client_max_body_size 20M;
}`}
      </CodeBlock>

      <H2 id="enable">Activer + SSL</H2>
      <CodeBlock language="bash">
{`sudo ln -s /etc/nginx/sites-available/bstudio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d panel.your-domain.com`}
      </CodeBlock>

      <Callout variant="gold" title="X-Forwarded-* essentiels">
        Les headers <Code>X-Forwarded-Proto</Code> et <Code>X-Forwarded-Host</Code> permettent à BStudio d'auto-détecter
        son URL publique sans aucun env var à configurer.
      </Callout>

      <H2 id="cloudflare">Derrière Cloudflare</H2>
      <P>Si tu utilises Cloudflare en proxy, le headers <Code>CF-Connecting-IP</Code> et <Code>X-Forwarded-*</Code> sont automatiquement passés. Active "Full SSL (Strict)" et tu es bon.</P>
    </>
  );
}
