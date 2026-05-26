import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";
import { UrlsCard } from "../../../components/docs/UrlsCard";

export default function DiscordOAuth() {
  return (
    <>
      <P>Toute l'authentification du panel passe par Discord OAuth2. Voici la configuration complète.</P>

      <H2 id="setup">Configurer ton app Discord</H2>
      <OL>
        <li>Ouvre <a href="https://discord.com/developers/applications" className="text-yellow-400 underline" target="_blank" rel="noreferrer">Discord Developer Portal</a></li>
        <li>Create Application → onglet <strong>OAuth2 → General</strong></li>
        <li>Copie le <Code>CLIENT ID</Code> et <Code>CLIENT SECRET</Code></li>
        <li>Ajoute le Redirect URI exact (visible ci-dessous)</li>
      </OL>

      <UrlsCard />

      <H2 id="scopes">Scopes utilisés</H2>
      <CodeBlock language="text">{`identify  email  guilds`}</CodeBlock>

      <H2 id="flow">Flow OAuth2</H2>
      <CodeBlock language="text" copyable={false}>
{`1. Frontend → GET /api/auth/discord/url → renvoie l'URL d'autorisation
2. Browser redirigé sur Discord → utilisateur valide
3. Discord redirige sur /auth/discord/callback?code=xxx
4. Frontend → POST /api/auth/discord/callback { code }
5. Backend échange le code → access_token → profil Discord
6. Backend upsert le user, génère un JWT 7j, le renvoie au front
7. Front stocke le JWT en localStorage`}
      </CodeBlock>

      <H2 id="superadmin">Promotion automatique en Super Admin</H2>
      <P>Si <Code>SUPER_ADMIN_DISCORD_ID</Code> matche le Discord ID au login, le user est promu en <Code>super_admin</Code> automatiquement.</P>

      <Callout variant="warn" title="Production">
        Mets un <Code>JWT_SECRET</Code> de minimum 32 caractères aléatoires en prod, et configure CORS proprement
        avec <Code>CORS_ORIGINS=https://panel.your-domain.com</Code> (pas de wildcard).
      </Callout>

      <H2 id="dev">Mode dev (mock login)</H2>
      <P>Pour bypass Discord en local/dev :</P>
      <CodeBlock language="bash">
{`curl -X POST $API_URL/api/auth/dev-login \\
  -H "Content-Type: application/json" \\
  -d '{"discord_id":"1182446175169822803","username":"Founder","role":"super_admin"}'
# → { "token": "...", "user": { ... } }`}
      </CodeBlock>
      <Callout variant="danger" title="Désactive dev-login en prod">
        Retire la route <Code>/api/auth/dev-login</Code> ou exige un secret partagé pour t'authentifier. Sinon n'importe qui peut se promouvoir super admin.
      </Callout>
    </>
  );
}
