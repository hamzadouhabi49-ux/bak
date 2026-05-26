import { H2, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function ApiAuth() {
  return (
    <>
      <P>BStudio expose deux schémas d'authentification distincts selon l'usage.</P>

      <H2 id="bearer">Authorization: Bearer (utilisateurs)</H2>
      <P>JWT HS256, valide 7 jours. Obtenu via Discord OAuth2 ou dev-login.</P>
      <CodeBlock language="bash">
{`# Obtenir un JWT
curl -X POST $API_URL/api/auth/dev-login \\
  -H "Content-Type: application/json" \\
  -d '{"discord_id":"...","username":"...","role":"super_admin"}'

# Utiliser
curl $API_URL/api/servers \\
  -H "Authorization: Bearer eyJhbGciOiJIUzI1..."`}
      </CodeBlock>

      <H2 id="x-api-token">X-API-Token (serveurs FiveM)</H2>
      <P>Header dédié aux routes <Code>/api/fivem/*</Code>. Inclut un check d'IP whitelist.</P>
      <CodeBlock language="bash">
{`curl -X POST $API_URL/api/fivem/log \\
  -H "X-API-Token: bst_xxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"server_id":"srv_xxx","category":"shop","message":"..."}'`}
      </CodeBlock>

      <Callout variant="warn" title="IP whitelist actif">
        Si l'IP source ne match pas <Code>whitelisted_ip</Code> du serveur, la requête est refusée (403) et loggée
        en catégorie <Code>security</Code>. Voir <a href="/docs/ip-whitelist" className="text-yellow-400 underline">IP Whitelist</a>.
      </Callout>

      <H2 id="errors">Erreurs courantes</H2>
      <CodeBlock language="json">
{`401 { "detail": "Missing bearer token" }
401 { "detail": "Token expired" }
401 { "detail": "Invalid token" }
403 { "detail": "Forbidden: insufficient role" }
403 { "detail": "IP not whitelisted" }
401 { "detail": "Missing X-API-Token" }
401 { "detail": "Invalid token" }`}
      </CodeBlock>
    </>
  );
}
