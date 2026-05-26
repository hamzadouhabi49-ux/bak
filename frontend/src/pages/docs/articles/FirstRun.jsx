import { H2, P, OL, CodeBlock, Callout } from "../../../components/docs/Primitives";

export default function FirstRun() {
  return (
    <>
      <P>Première utilisation du panel. Tu seras opérationnel en moins de 5 minutes.</P>
      <H2 id="start">1. Démarrage</H2>
      <CodeBlock language="bash">
{`docker compose up -d
# ou en manuel :
cd backend && uvicorn server:app --host 0.0.0.0 --port 8001 &
cd ../frontend && yarn start`}
      </CodeBlock>

      <H2 id="seed">2. Seed automatique</H2>
      <P>Au premier boot, le backend seed automatiquement :</P>
      <OL>
        <li>Le compte Super Admin (Discord ID configuré dans <code>SUPER_ADMIN_DISCORD_ID</code>)</li>
        <li>Un serveur de démo <code>srv_demo_001</code> avec 60 logs, 20 joueurs, 5 catégories shop, 6 produits</li>
        <li>6 scripts FiveM fictifs</li>
      </OL>

      <H2 id="login">3. Connexion</H2>
      <OL>
        <li>Visite <code>/login</code></li>
        <li>Clique sur <strong>Se connecter avec Discord</strong> ou utilise le bouton <strong>Super Admin</strong> du mode dev</li>
        <li>Tu es redirigé vers <code>/servers</code></li>
      </OL>

      <Callout variant="success" title="Tu es prêt">
        Le serveur démo est là pour explorer toutes les fonctionnalités. Quand tu es prêt, supprime-le et crée tes vrais
        serveurs depuis <strong>Ajouter un serveur</strong>.
      </Callout>
    </>
  );
}
