import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function FivemInstall() {
  return (
    <>
      <P>La ressource <Code>bstudio_api</Code> est le pont officiel entre ton serveur FiveM et le panel.</P>

      <H2 id="download">1. Télécharger</H2>
      <OL>
        <li>Récupère le dossier <Code>bstudio_api/</Code> depuis le repo (<Code>/app/fivem-resource/bstudio_api/</Code>)</li>
        <li>Copie-le dans <Code>resources/</Code> de ton serveur FiveM</li>
      </OL>
      <CodeBlock language="bash">
{`cd /path/to/fivem/server-data/resources
git clone <repo>
cp -r bstudio/fivem-resource/bstudio_api/ .`}
      </CodeBlock>

      <H2 id="config">2. Configurer</H2>
      <OL>
        <li>Sur le panel, va dans <Code>/server/[id]/overview</Code></li>
        <li>Clique sur <strong>config.lua</strong> (bouton or en haut à droite)</li>
        <li>Remplace le <Code>config.lua</Code> par celui téléchargé</li>
      </OL>
      <CodeBlock language="bash">
{`cp ~/Downloads/config_srv_xxxx.lua /path/to/fivem/server-data/resources/bstudio_api/config.lua`}
      </CodeBlock>

      <H2 id="enable">3. Activer</H2>
      <CodeBlock language="text" filename="server.cfg">
{`ensure bstudio_api`}
      </CodeBlock>

      <H2 id="verify">4. Vérifier</H2>
      <CodeBlock language="text">
{`[bstudio_api] BStudio API resource started · server_id=srv_xxxxxxxxxxxx
[bstudio_api] Shop refreshed: 5 categories, 6 products
[bstudio_api] Config loaded from panel`}
      </CodeBlock>

      <Callout variant="success">
        Côté panel, le badge <strong>API ONLINE</strong> + <strong>WS ONLINE</strong> doit passer au vert dans l'Overview.
      </Callout>

      <H2 id="test">Commande de test</H2>
      <P>Depuis la console FiveM :</P>
      <CodeBlock language="text">{`bstudio_test`}</CodeBlock>
      <P>Envoie un log "system" au panel et force un refresh de la boutique.</P>
    </>
  );
}
