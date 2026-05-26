import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function ShopSetup() {
  return (
    <>
      <P>La boutique BStudio se gère depuis le panel et se synchronise <strong>automatiquement</strong> avec ton serveur FiveM en moins de 5 secondes.</P>

      <H2 id="workflow">Workflow complet</H2>
      <OL>
        <li>Va dans <Code>/server/[id]/shop</Code> sur le panel</li>
        <li>Crée tes catégories (Véhicules, VIP, Argent, Armes, Packs…)</li>
        <li>Ajoute des produits avec prix, badge (NEW/VIP/OFF), description, image</li>
        <li>La ressource FiveM reçoit automatiquement le push via WS + refresh périodique</li>
        <li>Tes scripts utilisent <Code>{`exports['bstudio_api']:GetShop()`}</Code> pour afficher la boutique en jeu</li>
      </OL>

      <H2 id="categories">Catégories</H2>
      <CodeBlock language="javascript">
{`POST /api/shop/categories
Authorization: Bearer <JWT>
{
  "server_id": "srv_xxx",
  "name": "Véhicules",
  "icon": "car",
  "order": 0
}`}
      </CodeBlock>

      <H2 id="products">Produits</H2>
      <CodeBlock language="javascript">
{`POST /api/shop/products
{
  "server_id": "srv_xxx",
  "category_id": "cat_xxx",
  "name": "Pack VIP Gold",
  "description": "Statut VIP 30 jours + 5000 coins",
  "price": 29.99,
  "badge": "VIP",
  "image_url": "https://cdn.../vip.png",
  "active": true
}`}
      </CodeBlock>

      <H2 id="badges">Badges disponibles</H2>
      <p className="text-sm text-neutral-300">
        <span className="badge badge-success">NEW</span> · <span className="badge badge-gold">VIP</span> · <span className="badge badge-danger">OFF</span>
      </p>

      <H2 id="coins">Système coins</H2>
      <CodeBlock language="lua">
{`-- Crédit
exports['bstudio_api']:UpdatePlayerCoins('license:xxx', 500, 'reward')
-- Débit
exports['bstudio_api']:UpdatePlayerCoins('license:xxx', -100, 'purchase')`}
      </CodeBlock>

      <Callout variant="gold" title="Live sync">
        À chaque modification dans le panel, un event <Code>shop_update</Code> est broadcasté via WebSocket dans la room
        du serveur. La ressource refresh automatiquement.
      </Callout>
    </>
  );
}
