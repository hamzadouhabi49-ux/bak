import { H2, H3, P, UL, Callout, CodeBlock } from "../../../components/docs/Primitives";

export default function Presentation() {
  return (
    <>
      <P>
        <strong className="text-white">BStudio Panel</strong> est un panel SaaS premium pour serveurs FiveM. Il combine la
        puissance d'un dashboard analytics moderne avec les contrôles dont une équipe de staff a besoin au quotidien :
        logs temps réel, console live, boutique synchronisée, IP whitelist, et gestion multi-clients.
      </P>

      <Callout variant="gold" title="Pourquoi BStudio ?">
        Une UI premium gaming, une stack scalable (FastAPI + MongoDB + Socket.IO), un système SaaS prêt à monétiser, et
        une intégration FiveM via une ressource Lua dédiée — le tout livré clé en main.
      </Callout>

      <H2 id="cible">Pour qui ?</H2>
      <UL>
        <li><strong>Owners de serveurs FiveM</strong> : gestion centralisée des logs, des bans, de la boutique.</li>
        <li><strong>Studios &amp; Hosting providers</strong> : gérez plusieurs clients depuis un panel unique avec RBAC.</li>
        <li><strong>Staff &amp; Modérateurs</strong> : actions rapides (kick / warn / ban) avec audit trail complet.</li>
        <li><strong>Développeurs</strong> : API REST + WebSocket + Lua exports pour étendre le panel à l'infini.</li>
      </UL>

      <H2 id="pile">La pile technique en un coup d'œil</H2>
      <CodeBlock language="text" copyable={false}>
{`Frontend       React 19 + Tailwind + shadcn/ui + Framer Motion + Recharts
Backend        FastAPI + Motor (MongoDB async) + python-socketio + PyJWT
Realtime       Socket.IO (rooms par serveur)
Database       MongoDB (collections: users, servers, logs, bans, shop_*, …)
Auth           Discord OAuth2 + JWT 7j + RBAC 7 rôles
Bot            Node.js + discord.js v14
Resource       Lua 54 (bstudio_api) avec heartbeat + WS sync`}
      </CodeBlock>

      <H2 id="palette">Branding & ambiance</H2>
      <P>
        Palette ultra-premium <strong>or / argent / noir</strong> inspirée du logo BAAKIII Studio. Glassmorphism léger,
        gradients métalliques, animations Framer Motion, ombres dorées. Le look "AI slop" violet/blanc est banni.
      </P>
    </>
  );
}
