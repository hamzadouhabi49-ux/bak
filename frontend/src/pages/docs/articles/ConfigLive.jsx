import { H2, P, UL, CodeBlock, Code, Callout } from "../../../components/docs/Primitives";

export default function ConfigLive() {
  return (
    <>
      <P>La configuration du serveur se modifie depuis le panel et se propage en <strong>moins d'une seconde</strong> côté FiveM, sans redémarrer le serveur.</P>

      <H2 id="sections">Sections disponibles</H2>
      <UL>
        <li><Code>general</Code> — nom serveur, langue, fuseau horaire</li>
        <li><Code>colors</Code> — primary/secondary/accent/background (hex)</li>
        <li><Code>hud</Code> — speedometer, minimap, compass, scale</li>
        <li><Code>markers</Code> — shop, garage, police, hospital</li>
        <li><Code>afk</Code> — timeout, kick after</li>
        <li><Code>cdn</Code> — base_url, enabled</li>
        <li><Code>modules</Code> — economy, vehicles, jobs, housing, phone</li>
        <li><Code>advanced</Code> — max_players, tick_rate, debug</li>
      </UL>

      <H2 id="update">Mettre à jour</H2>
      <CodeBlock language="bash">
{`POST /api/servers/{id}/config
{
  "server_id": "srv_xxx",
  "section": "hud",
  "data": { "show_speedometer": true, "scale": 1.2 }
}
# → broadcast Socket.IO "config_update" dans server:srv_xxx`}
      </CodeBlock>

      <H2 id="lua">Côté FiveM</H2>
      <CodeBlock language="lua">
{`AddEventHandler('bstudio_api:configUpdated', function(cfg)
    if cfg.sections.hud.show_speedometer then
        TriggerClientEvent('myHud:enableSpeedometer', -1)
    end
end)

-- ou récupérer manuellement
local cfg = exports['bstudio_api']:GetConfig()
local hud = cfg.sections and cfg.sections.hud or {}`}
      </CodeBlock>

      <Callout variant="gold" title="Sans reboot">
        Le client front, la ressource Lua, et tous les autres clients connectés reçoivent la nouvelle config instantanément. Idéal pour les events, ajustements rapides, A/B testing.
      </Callout>
    </>
  );
}
