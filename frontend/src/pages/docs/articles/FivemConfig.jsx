import { H2, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function FivemConfig() {
  return (
    <>
      <P>La nouvelle structure de config utilise un namespace <Code>Config.BStudio</Code> pour éviter les collisions et faciliter la mise à jour.</P>

      <H2 id="structure">Structure complète</H2>
      <CodeBlock language="lua" filename="resources/bstudio_api/config.lua">
{`Config.BStudio = {
    panelUrl     = 'https://your-real-domain.com',
    apiUrl       = 'https://your-real-domain.com/api',
    websocketUrl = 'https://your-real-domain.com',
    serverUuid   = 'srv_xxxxxxxxxxxx',
    licenseKey   = 'BStudio-XXXXXXXX',
    apiToken     = 'bst_xxxxxxxxxxxxxxxx',
    secretKey    = 'bsk_xxxxxxxxxxxxxxxx',
}

-- Aliases legacy (rétro-compat)
Config.ApiUrl    = Config.BStudio.apiUrl
Config.ServerId  = Config.BStudio.serverUuid
Config.ApiToken  = Config.BStudio.apiToken
Config.SecretKey = Config.BStudio.secretKey

Config.HeartbeatInterval = 30  -- secondes
Config.Debug = true

Config.AllowedCategories = {
    connection = true, disconnection = true, death = true, staff = true,
    shop = true, inventory = true, vehicle = true, money = true,
    company = true, ban = true, kick = true, warn = true,
    console = true, script = true, api = true, security = true,
    anticheat = true, transaction = true, system = true,
}`}
      </CodeBlock>

      <Callout variant="gold" title="Toujours télécharger depuis le panel">
        Le panel génère automatiquement la config avec les bonnes URLs. Ne tape jamais ces valeurs à la main —
        re-télécharge à chaque changement de domaine.
      </Callout>

      <H2 id="endpoint">Endpoint de génération</H2>
      <CodeBlock language="bash">
{`# JSON (pour build automation)
GET /api/servers/{id}/fivem-config
Authorization: Bearer <JWT>

# Lua direct (pour download)
GET /api/servers/{id}/fivem-config.lua
Authorization: Bearer <JWT>`}
      </CodeBlock>
    </>
  );
}
