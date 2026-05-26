import { H2, P, CodeBlock, Code, Table } from "../../../components/docs/Primitives";

export default function FivemExports() {
  return (
    <>
      <P>La ressource <Code>bstudio_api</Code> expose 5 fonctions Lua utilisables depuis n'importe quelle autre ressource côté serveur.</P>

      <Table
        head={["Export", "Signature", "Description"]}
        rows={[
          [<Code>SendLog</Code>, "(category, message, level?, actor?, meta?)", "Envoie un log au panel + broadcast WS"],
          [<Code>GetShop</Code>, "() → { categories, products }", "Renvoie le cache local de la boutique"],
          [<Code>RefreshShop</Code>, "()", "Force un refresh depuis le panel"],
          [<Code>UpdatePlayerCoins</Code>, "(playerId, delta, reason?)", "Crédite/débite les coins du joueur"],
          [<Code>RequestIpReset</Code>, "(newIp, reason?)", "Crée une demande de reset IP"],
          [<Code>GetConfig</Code>, "() → { sections }", "Renvoie la config live mise en cache"],
        ]}
      />

      <H2 id="examples">Exemples</H2>
      <CodeBlock language="lua">
{`-- Logger un achat boutique
exports['bstudio_api']:SendLog(
    'shop',
    ('Achat: %s par %s'):format(productName, playerName),
    'success',
    playerName,
    { product_id = productId, price = price }
)

-- Récupérer un produit par id depuis le cache
local shop = exports['bstudio_api']:GetShop()
for _, p in ipairs(shop.products) do
    if p.id == 'prd_xxx' then return p end
end

-- Crédit reward
exports['bstudio_api']:UpdatePlayerCoins(
    'license:' .. GetPlayerIdentifierByType(playerId, 'license'),
    100,
    'daily_login'
)

-- Anticheat report
exports['bstudio_api']:SendLog(
    'anticheat',
    ('Suspicious health regen detected on %s'):format(playerName),
    'danger',
    'anticheat'
)`}
      </CodeBlock>

      <H2 id="events">Events server-side</H2>
      <CodeBlock language="lua">
{`AddEventHandler('bstudio_api:shopUpdated', function(shop)
    -- shop = { categories = {...}, products = {...} }
    print(('[shop] %d products synced'):format(#shop.products))
end)

AddEventHandler('bstudio_api:configUpdated', function(cfg)
    -- cfg.sections.general / cfg.sections.modules / ...
end)`}
      </CodeBlock>
    </>
  );
}
