import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function DiscordBot() {
  return (
    <>
      <P>Le bot Discord BStudio (<Code>discord.js v14</Code>) stream les logs serveur vers Discord en temps réel et expose des slash commands.</P>

      <H2 id="install">Installation</H2>
      <CodeBlock language="bash">
{`cd discord-bot
cp .env.example .env
nano .env  # remplis les valeurs
yarn install
yarn start`}
      </CodeBlock>

      <H2 id="bot-create">Créer le bot Discord</H2>
      <OL>
        <li>Discord Dev Portal → ton app → onglet <strong>Bot</strong></li>
        <li>Add Bot → <strong>Reset Token</strong> → copie</li>
        <li>Active <strong>MESSAGE CONTENT INTENT</strong> (optionnel)</li>
        <li><strong>OAuth2 → URL Generator</strong> : scopes <Code>bot</Code> + <Code>applications.commands</Code></li>
        <li>Permissions : <em>Send Messages, Embed Links, Read Message History</em></li>
        <li>Invite le bot sur ton serveur Discord</li>
        <li>Active "Developer Mode" et copie l'ID du channel logs</li>
      </OL>

      <H2 id="env">Variables d'env</H2>
      <CodeBlock language="bash" filename="discord-bot/.env">
{`DISCORD_BOT_TOKEN=
DISCORD_CLIENT_ID=
DISCORD_GUILD_ID=          # optionnel : commandes en dev sur ce guild
DISCORD_LOG_CHANNEL_ID=

# PANEL_URL est utilisé en fallback si BSTUDIO_API_URL est vide
PANEL_URL=https://your-domain.com
BSTUDIO_API_TOKEN=
BSTUDIO_SERVER_ID=`}
      </CodeBlock>

      <H2 id="commands">Slash commands</H2>
      <CodeBlock language="text">
{`/serverstatus  → check API health
/shop          → list top 10 produits
/logs          → renvoie vers le panel
/ipreset       → stub (V2 avec JWT bot)
/ban           → stub (V2)`}
      </CodeBlock>

      <H2 id="prod">Déploiement</H2>
      <CodeBlock language="bash">
{`# avec pm2
pm2 start src/index.js --name bstudio-bot
pm2 save && pm2 startup

# avec docker
docker compose up -d discord-bot`}
      </CodeBlock>

      <Callout variant="info">
        Le bot se reconnecte automatiquement au WebSocket en cas de coupure. Logs en <Code>pm2 logs bstudio-bot</Code>.
      </Callout>
    </>
  );
}
