import { H2, P, UL, CodeBlock, Callout, Code, Table } from "../../../components/docs/Primitives";

export default function ApiTokens() {
  return (
    <>
      <P>Chaque serveur FiveM possède un trio de credentials générés à la création.</P>

      <Table
        head={["Credential", "Format", "Usage"]}
        rows={[
          [<Code>api_token</Code>, "bst_xxxxxxxxxxxxxxxx (URL-safe 24 bytes)", "Header X-API-Token pour /api/fivem/*"],
          [<Code>secret_key</Code>, "bsk_xxxxxxxxxxxxxxxx (URL-safe 32 bytes)", "Réservé HMAC signature (V2)"],
          [<Code>license_key</Code>, "BStudio-XXXXXXXX", "Identifiant lisible affiché en UI"],
          [<Code>server_id</Code>, "srv_xxxxxxxxxxxx", "UUID utilisé partout (Socket.IO rooms, logs)"],
        ]}
      />

      <H2 id="generate">Génération automatique</H2>
      <CodeBlock language="python">
{`# server.py
"api_token":   f"bst_{secrets.token_urlsafe(24)}",
"secret_key":  f"bsk_{secrets.token_urlsafe(32)}",
"license_key": f"BStudio-{secrets.token_hex(8).upper()}",`}
      </CodeBlock>

      <H2 id="usage">Utilisation côté FiveM</H2>
      <CodeBlock language="lua">
{`PerformHttpRequest(Config.BStudio.apiUrl .. '/fivem/log',
  function(status, body) end, 'POST',
  json.encode({ server_id = Config.BStudio.serverUuid, category = 'shop', ... }),
  { ['X-API-Token'] = Config.BStudio.apiToken, ['Content-Type'] = 'application/json' })`}
      </CodeBlock>

      <Callout variant="warn" title="Ne jamais exposer côté client">
        L'<Code>api_token</Code> doit uniquement vivre côté serveur FiveM. Ne l'inclus jamais dans un script client.lua
        ou tu permets à n'importe quel joueur de forger des logs.
      </Callout>

      <H2 id="rotate">Rotation</H2>
      <P>Pour révoquer un token compromis : supprime le serveur dans <Code>/admin/servers</Code> et recrée-le, ou (V2) utilise la route <Code>POST /api/servers/{`{id}`}/rotate-token</Code>.</P>
    </>
  );
}
