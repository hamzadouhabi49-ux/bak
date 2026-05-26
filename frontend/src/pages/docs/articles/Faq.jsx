import { H2, H3, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function Faq() {
  return (
    <>
      <P>Réponses aux erreurs et questions les plus fréquentes.</P>

      <H2 id="discord-error">"Discord token exchange failed"</H2>
      <P>L'erreur survient au callback OAuth2. Causes probables :</P>
      <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-300">
        <li><Code>DISCORD_CLIENT_SECRET</Code> incorrect ou expiré (Reset Secret dans Dev Portal et re-déploie)</li>
        <li>Le <Code>redirect_uri</Code> envoyé ne match pas exactement celui déclaré dans Discord (attention aux trailing slashes)</li>
        <li>Le code a déjà été utilisé (refresh la page)</li>
      </ul>

      <H2 id="ip-mismatch">"IP not whitelisted"</H2>
      <P>La ressource FiveM envoie une requête depuis une IP différente de <Code>whitelisted_ip</Code>. Solutions :</P>
      <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-300">
        <li>Mets à jour l'IP via <Code>/admin/ip-resets</Code> (request + approve)</li>
        <li>Si tu es derrière un reverse proxy, vérifie que <Code>X-Forwarded-For</Code> est bien transmis</li>
        <li>En dev, mets <Code>whitelisted_ip = "0.0.0.0"</Code> pour bypass</li>
      </ul>

      <H2 id="ws-offline">Badge "WS hors-ligne" rouge</H2>
      <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-300">
        <li>Vérifie que <Code>/api/socket.io</Code> est bien proxifié (voir <a href="/docs/deploy-nginx" className="text-yellow-400 underline">Nginx config</a>)</li>
        <li>Headers requis pour Socket.IO : <Code>Upgrade</Code> + <Code>Connection: upgrade</Code></li>
        <li>Cloudflare : active "WebSockets" dans Network</li>
      </ul>

      <H2 id="logs-not-received">Logs non reçus</H2>
      <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-300">
        <li>Vérifie le badge API + WS dans Overview</li>
        <li>Côté FiveM, lance <Code>bstudio_test</Code> : le log "system" doit apparaître dans le panel</li>
        <li>La catégorie doit être dans <Code>Config.AllowedCategories</Code></li>
        <li>Si 403 : IP whitelist (voir ci-dessus)</li>
      </ul>

      <H2 id="500-dev-login">Erreur 500 sur /api/auth/dev-login</H2>
      <P>Si le <Code>discord_id</Code> contient des caractères non-numériques, vérifie que tu utilises la dernière version du backend (correctif appliqué).</P>

      <H2 id="cors">CORS error</H2>
      <CodeBlock language="bash" filename="backend/.env">
{`CORS_ORIGINS=https://panel.your-domain.com,https://app.your-domain.com`}
      </CodeBlock>
      <P>Redémarre le backend. Ne laisse pas <Code>*</Code> en prod.</P>

      <Callout variant="info" title="Besoin d'aide ?">
        Ouvre une issue avec : logs backend, requête curl reproduisant le problème, version du panel, environment (Railway/VPS/Vercel).
      </Callout>
    </>
  );
}
