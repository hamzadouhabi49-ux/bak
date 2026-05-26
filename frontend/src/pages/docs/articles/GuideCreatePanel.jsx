import { H2, P, OL, UL, CodeBlock, Callout, Code, Endpoint } from "../../../components/docs/Primitives";
import { UrlsCard } from "../../../components/docs/UrlsCard";

export default function GuideCreatePanel() {
  return (
    <>
      <P><strong>Guide complet</strong> pour brancher ton serveur FiveM au panel BStudio et streamer tes logs en live vers Discord.</P>

      <UrlsCard />

      <H2 id="step-1">1. Créer une application Discord</H2>
      <OL>
        <li>Va sur <a href="https://discord.com/developers/applications" className="text-yellow-400 underline" target="_blank" rel="noreferrer">discord.com/developers/applications</a></li>
        <li>Clique sur <strong>New Application</strong> et nomme-la (ex: "BStudio Panel")</li>
        <li>Dans <strong>OAuth2 → General</strong>, copie le <Code>CLIENT ID</Code> et <Code>CLIENT SECRET</Code> (Reset Secret si besoin)</li>
        <li>Dans <strong>OAuth2 → General → Redirects</strong>, ajoute exactement l'URL <Code>/auth/discord/callback</Code> de TON panel (visible dans le bloc URLs ci-dessus)</li>
        <li>Sauvegarde</li>
      </OL>

      <H2 id="step-2">2. Configurer le backend</H2>
      <CodeBlock language="bash" filename="backend/.env">
{`DISCORD_CLIENT_ID=tonClientId
DISCORD_CLIENT_SECRET=tonClientSecret
SUPER_ADMIN_DISCORD_ID=tonDiscordId
JWT_SECRET=change_me_to_a_long_random_string`}
      </CodeBlock>

      <H2 id="step-3">3. Se connecter au panel</H2>
      <OL>
        <li>Restart le backend : <Code>docker compose restart backend</Code></li>
        <li>Ouvre <Code>/login</Code> et clique <strong>Se connecter avec Discord</strong></li>
        <li>Tu arrives sur <Code>/servers</Code></li>
      </OL>

      <H2 id="step-4">4. Créer un serveur dans le panel</H2>
      <OL>
        <li>Clique sur <strong>+ Ajouter un serveur</strong> (visible si Super Admin)</li>
        <li>Remplis : nom, Discord ID du propriétaire, IP whitelist du serveur FiveM, slots, expiration</li>
        <li>Le panel génère automatiquement : <Code>server_id</Code>, <Code>api_token</Code>, <Code>secret_key</Code>, <Code>license_key</Code></li>
      </OL>

      <H2 id="step-5">5. Télécharger la config FiveM</H2>
      <OL>
        <li>Va sur <Code>/server/[id]/overview</Code></li>
        <li>Clique sur <strong>config.lua</strong> en haut à droite</li>
        <li>Le fichier généré contient toutes les bonnes URLs (auto-détectées)</li>
      </OL>
      <CodeBlock language="lua" filename="config_srv_xxxx.lua">
{`Config.BStudio = {
    panelUrl     = 'https://your-real-domain.com',
    apiUrl       = 'https://your-real-domain.com/api',
    websocketUrl = 'https://your-real-domain.com',
    serverUuid   = 'srv_xxxxxxxxxxxx',
    licenseKey   = 'BStudio-XXXXXXXX',
    apiToken     = 'bst_xxxxxxxxxxxxxxxx',
    secretKey    = 'bsk_xxxxxxxxxxxxxxxx',
}`}
      </CodeBlock>

      <H2 id="step-6">6. Installer la ressource FiveM</H2>
      <CodeBlock language="bash">
{`cp -r /path/to/bstudio_api /path/to/fivem/resources/
# remplace config.lua par celui téléchargé
cp config_srv_xxxx.lua /path/to/fivem/resources/bstudio_api/config.lua`}
      </CodeBlock>
      <CodeBlock language="text" filename="server.cfg">
{`ensure bstudio_api`}
      </CodeBlock>
      <CodeBlock language="bash">
{`# Restart le serveur FiveM. Dans la console tu dois voir :
[bstudio_api] BStudio API resource started · server_id=srv_xxxxxxxxxxxx`}
      </CodeBlock>

      <H2 id="step-7">7. Vérifier les logs live</H2>
      <UL>
        <li>Dans le panel → <strong>Logs</strong>, le badge <span className="badge badge-online"><span className="pulse-dot" /> Live WS</span> doit être vert</li>
        <li>Connecte-toi sur ton serveur FiveM → un log <Code>connection</Code> apparaît instantanément</li>
        <li>Catégories activées par défaut : connection, disconnection, death, shop, ban, kick, anticheat, etc.</li>
      </UL>

      <H2 id="step-8">8. (Bonus) Streamer vers Discord</H2>
      <OL>
        <li>Crée un bot dans Discord Dev Portal → onglet <strong>Bot</strong> → <strong>Reset Token</strong></li>
        <li>Invite le bot sur ton serveur Discord et copie l'ID du channel logs</li>
        <li>Remplis <Code>discord-bot/.env</Code> et lance : <Code>yarn start</Code></li>
      </OL>
      <CodeBlock language="bash" filename="discord-bot/.env">
{`DISCORD_BOT_TOKEN=ton_bot_token
DISCORD_CLIENT_ID=ton_client_id
DISCORD_LOG_CHANNEL_ID=channel_id
PANEL_URL=https://your-real-domain.com
BSTUDIO_API_TOKEN=bst_xxxxxxxxxxxxxxxx
BSTUDIO_SERVER_ID=srv_xxxxxxxxxxxx`}
      </CodeBlock>

      <Callout variant="success" title="Tout est branché !">
        Tu as maintenant un panel premium opérationnel avec logs en temps réel, console live, shop sync, et bot Discord.
        Continue avec la <a href="/docs/api-routes" className="text-yellow-400 underline">documentation API</a> pour étendre le panel.
      </Callout>
    </>
  );
}
