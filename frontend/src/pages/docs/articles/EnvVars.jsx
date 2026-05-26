import { H2, P, Table, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";
import { UrlsCard } from "../../../components/docs/UrlsCard";

export default function EnvVars() {
  return (
    <>
      <P>BStudio Panel utilise un système ENV propre, sans aucun hardcoding d'URL.</P>

      <UrlsCard />

      <H2 id="backend">backend/.env</H2>
      <Table
        head={["Variable", "Défaut", "Description"]}
        rows={[
          [<Code>MONGO_URL</Code>, "—", "URI MongoDB (obligatoire)"],
          [<Code>DB_NAME</Code>, "bstudio_panel", "Nom de la database"],
          [<Code>CORS_ORIGINS</Code>, "*", "Liste séparée par virgule"],
          [<Code>DISCORD_CLIENT_ID</Code>, "—", "App ID Discord"],
          [<Code>DISCORD_CLIENT_SECRET</Code>, "—", "OAuth2 secret"],
          [<Code>DISCORD_REDIRECT_URI</Code>, "(auto)", "Laisser vide → auto-détecté"],
          [<Code>JWT_SECRET</Code>, "change_me", "32+ chars random obligatoire en prod"],
          [<Code>JWT_EXPIRES_HOURS</Code>, "168", "Durée de vie JWT (7 jours)"],
          [<Code>SUPER_ADMIN_DISCORD_ID</Code>, "—", "Discord ID promu auto"],
          [<Code>PANEL_URL</Code>, "(auto)", "URL publique du panel"],
          [<Code>FRONTEND_URL</Code>, "(auto)", "URL du front (= PANEL_URL si vide)"],
          [<Code>API_URL</Code>, "(auto)", "URL de l'API (= PANEL_URL/api si vide)"],
          [<Code>WEBSOCKET_URL</Code>, "(auto)", "URL du WS (= PANEL_URL si vide)"],
        ]}
      />

      <Callout variant="gold" title="Auto-détection magique">
        Si tu laisses <Code>PANEL_URL</Code> vide, le backend lit <Code>X-Forwarded-Host</Code> + <Code>X-Forwarded-Proto</Code>
        des headers et résout les URLs à chaque requête. Compatible Vercel / Railway / Cloudflare / Nginx <strong>sans aucun changement de code</strong>.
      </Callout>

      <H2 id="frontend">frontend/.env</H2>
      <CodeBlock language="bash" filename="frontend/.env">
{`# Laisse vide pour utiliser window.location.origin (auto)
# Remplis seulement si front et back sont sur des domaines différents
REACT_APP_BACKEND_URL=`}
      </CodeBlock>

      <H2 id="bot">discord-bot/.env</H2>
      <CodeBlock language="bash" filename="discord-bot/.env">
{`DISCORD_BOT_TOKEN=
DISCORD_CLIENT_ID=
DISCORD_LOG_CHANNEL_ID=

# Si BSTUDIO_API_URL est vide → dérivé automatiquement de PANEL_URL
PANEL_URL=
BSTUDIO_API_TOKEN=
BSTUDIO_SERVER_ID=`}
      </CodeBlock>

      <H2 id="examples">Exemples par hébergeur</H2>
      <Table
        head={["Setup", "PANEL_URL", "Notes"]}
        rows={[
          ["Single Railway", "https://app.up.railway.app", "API_URL/WS auto-dérivés"],
          ["Vercel + VPS", "https://panel.your-domain.com", "API_URL=https://api.your-domain.com/api"],
          ["VPS Nginx", "https://panel.your-domain.com", "Vide (auto-détecté via X-Forwarded-*)"],
          ["Local dev", "(vide)", "Backend utilise localhost:8001"],
        ]}
      />
    </>
  );
}
