import { H2, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function Webhooks() {
  return (
    <>
      <P>Le bot Discord BStudio écoute le WebSocket du panel et pousse automatiquement les logs importants vers un channel Discord.</P>

      <H2 id="setup">Configurer le webhook</H2>
      <CodeBlock language="bash" filename="discord-bot/.env">
{`DISCORD_BOT_TOKEN=ton_bot_token
DISCORD_LOG_CHANNEL_ID=1234567890

# Lit depuis PANEL_URL si BSTUDIO_API_URL est vide
PANEL_URL=https://your-domain.com
BSTUDIO_API_TOKEN=bst_xxx
BSTUDIO_SERVER_ID=srv_xxx`}
      </CodeBlock>

      <H2 id="filter">Filtrage</H2>
      <P>Par défaut, seuls les events <Code>security</Code>, <Code>staff</Code>, <Code>ban</Code>, <Code>anticheat</Code>, <Code>shop</Code>, <Code>warn</Code>, <Code>kick</Code> sont poussés. Modifie le tableau <Code>important</Code> dans <Code>src/index.js</Code> du bot pour ajuster.</P>

      <H2 id="custom">Webhooks personnalisés (V2)</H2>
      <Callout variant="info">
        L'UI <Code>/admin/webhooks</Code> arrivera en V2 pour permettre à chaque server-owner de configurer plusieurs
        webhooks Discord (logs / boutique / sécurité séparés).
      </Callout>
    </>
  );
}
