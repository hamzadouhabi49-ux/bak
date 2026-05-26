import { H2, H3, P, UL, CodeBlock, Callout } from "../../../components/docs/Primitives";

export default function Architecture() {
  return (
    <>
      <P>BStudio Panel est conçu comme un SaaS multi-tenants scalable horizontalement. Voici le schéma de bout en bout.</P>

      <H2 id="overview">Vue d'ensemble</H2>
      <CodeBlock language="text" copyable={false}>
{`┌──────────────────────────────────────────────────────────────┐
│ React (CRA)                                                   │
│   ↳ /login, /servers, /server/[id]/*, /admin/*, /docs/*       │
└─────────────────┬─────────────────────────────────────────────┘
                  │ REST + Socket.IO (/api/socket.io)
┌─────────────────▼─────────────────────────────────────────────┐
│ FastAPI + Motor + python-socketio                              │
│   • Discord OAuth2 + JWT 7j                                    │
│   • RBAC middleware par route                                  │
│   • Auto-detect PANEL_URL / API_URL / WEBSOCKET_URL            │
└──────┬──────────────────────────────────────────────┬──────────┘
       │                                              │
   ┌───▼──────┐                                  ┌────▼─────────┐
   │ MongoDB  │                                  │ X-API-Token  │
   └──────────┘                                  │ + IP check   │
                                                 └────┬─────────┘
        ┌─────────────────────┬────────────────────┴────────┐
        │                     │                             │
   ┌────▼────────┐    ┌──────▼─────────┐         ┌─────────▼──────┐
   │ Discord Bot │    │ bstudio_api    │         │ Outils tiers   │
   │ discord.js  │    │ FiveM Lua 54   │         │ (anticheat,…)  │
   └─────────────┘    └────────────────┘         └────────────────┘`}
      </CodeBlock>

      <H2 id="data">Modèle de données (MongoDB)</H2>
      <UL>
        <li><code>users</code> — comptes Discord avec role + last_login_at + avatar_url</li>
        <li><code>servers</code> — server_id + owner_discord_id + whitelisted_ip + api_token + secret_key + license_key</li>
        <li><code>logs</code> — server_id + category + level + message + actor + timestamp + meta</li>
        <li><code>bans</code> / <code>players</code> — modération</li>
        <li><code>shop_categories</code> / <code>shop_products</code> / <code>shop_transactions</code> / <code>coins</code> — boutique</li>
        <li><code>settings</code> — configuration live (8 sections JSON)</li>
        <li><code>scripts</code> — état des ressources FiveM</li>
        <li><code>ip_reset_requests</code> + <code>audit_logs</code> + <code>webhooks</code> + <code>api_tokens</code></li>
      </UL>

      <H2 id="realtime">Realtime</H2>
      <P>
        Socket.IO est monté côté backend via <code>socketio.ASGIApp</code> à <code>/api/socket.io</code>. Chaque client front
        rejoint la room <code>server:&lt;server_id&gt;</code> pour ne recevoir que les events qui le concernent.
      </P>
      <CodeBlock language="javascript" copyable={true}>
{`// Frontend
const socket = io(BACKEND_URL, { path: "/api/socket.io" });
socket.emit("join_server", { server_id: "srv_xxx" });
socket.on("log", (entry) => { /* prepend to list */ });
socket.on("shop_update", ({ server_id, kind, op }) => { /* refetch */ });
socket.on("config_update", ({ server_id, section, data }) => { /* apply */ });`}
      </CodeBlock>

      <H2 id="scale">Scalabilité</H2>
      <Callout variant="info" title="Horizontal scaling">
        Le backend est stateless (JWT + DB). Pour scaler, mets plusieurs instances FastAPI derrière un load balancer +
        active le <a href="https://python-socketio.readthedocs.io/en/latest/server.html#using-a-message-queue" target="_blank" rel="noreferrer" className="text-yellow-400 underline">message queue Socket.IO (Redis)</a> pour partager les rooms entre workers.
      </Callout>
    </>
  );
}
