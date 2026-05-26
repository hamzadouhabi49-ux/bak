import { H2, H3, P, Endpoint, CodeBlock, Callout } from "../../../components/docs/Primitives";

export default function ApiRoutes() {
  return (
    <>
      <P>Toutes les routes sont préfixées par <code className="text-yellow-400">/api</code>. Les routes auth utilisent <code className="text-yellow-400">Authorization: Bearer &lt;JWT&gt;</code>, les routes <code className="text-yellow-400">/fivem/*</code> utilisent <code className="text-yellow-400">X-API-Token</code>.</P>

      <H2 id="public">Public</H2>
      <Endpoint method="GET" path="/api/" />
      <Endpoint method="GET" path="/api/health" />
      <Endpoint method="GET" path="/api/env" />

      <H2 id="auth">Auth</H2>
      <Endpoint method="GET" path="/api/auth/discord/url" />
      <Endpoint method="POST" path="/api/auth/discord/callback" />
      <Endpoint method="POST" path="/api/auth/dev-login" />
      <Endpoint method="GET" path="/api/auth/me" auth="Bearer" />

      <H2 id="servers">Servers</H2>
      <Endpoint method="GET" path="/api/servers" auth="Bearer" />
      <Endpoint method="POST" path="/api/servers" auth="admin" />
      <Endpoint method="GET" path="/api/servers/{id}" auth="Bearer" />
      <Endpoint method="PATCH" path="/api/servers/{id}" auth="admin/owner" />
      <Endpoint method="DELETE" path="/api/servers/{id}" auth="super_admin" />
      <Endpoint method="GET" path="/api/servers/{id}/overview" auth="Bearer" />
      <Endpoint method="GET" path="/api/servers/{id}/fivem-config" auth="Bearer" />
      <Endpoint method="GET" path="/api/servers/{id}/fivem-config.lua" auth="Bearer" />
      <Endpoint method="GET" path="/api/servers/{id}/setup-guide" auth="Bearer" />

      <H2 id="logs">Logs</H2>
      <Endpoint method="GET" path="/api/servers/{id}/logs" auth="Bearer" />
      <Endpoint method="POST" path="/api/servers/{id}/logs" auth="Bearer" />

      <H2 id="players">Joueurs / Bans</H2>
      <Endpoint method="GET" path="/api/servers/{id}/players" auth="Bearer" />
      <Endpoint method="POST" path="/api/servers/{id}/players/action" auth="Bearer" />
      <Endpoint method="GET" path="/api/servers/{id}/bans" auth="Bearer" />
      <Endpoint method="POST" path="/api/bans" auth="Bearer" />
      <Endpoint method="DELETE" path="/api/bans/{id}" auth="manager+" />

      <H2 id="shop">Shop</H2>
      <Endpoint method="GET" path="/api/servers/{id}/shop/categories" auth="Bearer" />
      <Endpoint method="POST" path="/api/shop/categories" auth="Bearer" />
      <Endpoint method="GET" path="/api/servers/{id}/shop/products" auth="Bearer" />
      <Endpoint method="POST" path="/api/shop/products" auth="Bearer" />
      <Endpoint method="PATCH" path="/api/shop/products/{id}" auth="Bearer" />
      <Endpoint method="DELETE" path="/api/shop/products/{id}" auth="Bearer" />
      <Endpoint method="POST" path="/api/shop/coins" auth="Bearer" />

      <H2 id="admin">Admin</H2>
      <Endpoint method="GET" path="/api/admin/clients" auth="admin" />
      <Endpoint method="GET" path="/api/admin/audit-logs" auth="admin" />
      <Endpoint method="GET" path="/api/admin/analytics" auth="admin" />
      <Endpoint method="POST" path="/api/admin/role/{user_id}" auth="super_admin" />

      <H2 id="fivem">FiveM resource API</H2>
      <Endpoint method="POST" path="/api/fivem/heartbeat" auth="X-API-Token" />
      <Endpoint method="POST" path="/api/fivem/log" auth="X-API-Token" />
      <Endpoint method="GET" path="/api/fivem/shop" auth="X-API-Token" />
      <Endpoint method="GET" path="/api/fivem/config" auth="X-API-Token" />

      <Callout variant="info">
        Voir <a href="/docs/api-auth" className="text-yellow-400 underline">Auth Bearer + X-API-Token</a> pour les détails de chaque header.
      </Callout>
    </>
  );
}
