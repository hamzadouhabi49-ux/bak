import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function DeployRailway() {
  return (
    <>
      <P>Déploiement zero-effort sur <a href="https://railway.app" target="_blank" rel="noreferrer" className="text-yellow-400 underline">Railway</a>.</P>

      <H2 id="steps">Étapes</H2>
      <OL>
        <li>Crée un projet Railway et connecte ton repo GitHub</li>
        <li>Ajoute le plugin MongoDB</li>
        <li>Déploie un service "Backend" pointant sur <Code>backend/</Code> avec Dockerfile</li>
        <li>Déploie un service "Frontend" pointant sur <Code>frontend/</Code> avec Dockerfile</li>
        <li>Configure les variables d'env (voir ci-dessous)</li>
      </OL>

      <H2 id="env">Variables Railway</H2>
      <CodeBlock language="bash">
{`# Backend service
MONGO_URL=\${{ MongoDB.MONGO_URL }}
DB_NAME=bstudio_panel
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
JWT_SECRET=$(openssl rand -hex 32)
SUPER_ADMIN_DISCORD_ID=...
# Railway expose automatiquement la bonne URL via X-Forwarded-*
# Laisse PANEL_URL vide pour auto-détection

# Frontend service
REACT_APP_BACKEND_URL=\${{ Backend.RAILWAY_PUBLIC_DOMAIN }}`}
      </CodeBlock>

      <Callout variant="gold" title="Auto-détection magique">
        Comme <Code>PANEL_URL</Code> est vide, le backend détecte l'URL via les headers Railway. Pas besoin de changer
        ton domaine custom — déploie, et ça marche.
      </Callout>

      <H2 id="domain">Custom domain</H2>
      <P>Settings → Domains → Custom Domain → ajoute ton CNAME → Railway gère le SSL automatiquement.</P>

      <H2 id="bot">Bot Discord</H2>
      <P>Crée un 3ème service "Discord Bot" pointant sur <Code>discord-bot/</Code> avec Dockerfile. Configure <Code>PANEL_URL</Code> avec l'URL publique du Backend service.</P>
    </>
  );
}
