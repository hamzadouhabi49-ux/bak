import { H2, P, UL, Callout, Table } from "../../../components/docs/Primitives";

export default function Features() {
  return (
    <>
      <P>BStudio Panel couvre 100% des besoins d'un staff FiveM moderne. Tour d'horizon.</P>

      <H2 id="core">Modules principaux</H2>
      <Table
        head={["Module", "Description"]}
        rows={[
          ["Authentification", "Discord OAuth2 + JWT 7 jours + RBAC 7 rôles (super_admin / admin_panel / owner / manager / moderator / support / viewer)"],
          ["Multi-serveurs", "Liste/CRUD, IP whitelist, génération API token + secret key + license_key par serveur"],
          ["Logs temps réel", "20 catégories filtrables, export CSV/JSON, recherche, WebSocket live"],
          ["Console live", "Envoi commandes, history, multi-instance, couleurs par level"],
          ["Joueurs", "Liste, kick/warn/ban, masking IP, ping, playtime, licence"],
          ["Bans", "Permanent / temporaire, proof URL, révocation, intégration logs"],
          ["Boutique", "Categories / produits / coins / promos / badges (NEW/VIP/OFF) + sync live FiveM"],
          ["Configuration", "8 sections live-sync (general / colors / hud / markers / afk / cdn / modules / advanced)"],
          ["Scripts", "Start/Stop/Restart des ressources FiveM avec log automatique"],
          ["Lookup", "Recherche transverse joueurs / bans / users / logs"],
          ["Multistream", "Vue Twitch + YouTube + Kick simultanée"],
          ["Map", "Aperçu stylisé des joueurs en jeu"],
          ["Admin", "Clients, IP resets, audit logs, analytics 30j"],
          ["FiveM resource", "Lua 54 avec 5 exports + heartbeat + sync auto"],
          ["Discord bot", "Slash commands + streaming WebSocket des logs vers Discord"],
        ]}
      />

      <H2 id="advantages">Ce qui change la donne</H2>
      <UL>
        <li><strong>URLs auto-détectées</strong> : aucun hardcoding, fonctionne sur Vercel / Railway / Cloudflare / VPS sans aucune modif.</li>
        <li><strong>Config FiveM auto-générée</strong> : 1 clic → un <code>config.lua</code> prêt à drop avec les bonnes URLs.</li>
        <li><strong>IP whitelist</strong> : 1 serveur = 1 IP. Toute tentative depuis une IP différente est loggée comme alerte sécurité.</li>
        <li><strong>Sans reboot</strong> : tu changes les couleurs, les modules, le HUD → propagation Socket.IO en moins d'1 seconde.</li>
        <li><strong>Audit trail</strong> : chaque action staff/admin est tracée (acteur, cible, meta JSON, timestamp).</li>
      </UL>

      <Callout variant="success" title="Production-ready">
        Tests automatisés sur 34 endpoints, RBAC enforced, Docker compose fourni, doc API + deployment + architecture incluse.
      </Callout>
    </>
  );
}
