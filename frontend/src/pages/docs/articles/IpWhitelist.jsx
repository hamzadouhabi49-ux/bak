import { H2, P, OL, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function IpWhitelist() {
  return (
    <>
      <P>BStudio applique une règle stricte : <strong>1 serveur = 1 IP autorisée</strong>. Toute requête depuis une IP différente est refusée et loggée.</P>

      <H2 id="how">Comment ça marche</H2>
      <CodeBlock language="python">
{`# Côté backend, pour chaque appel /api/fivem/*
client_ip = request.headers.get("x-forwarded-for", request.client.host).split(",")[0]
if client_ip != server.whitelisted_ip and server.whitelisted_ip not in ("0.0.0.0", "*"):
    db.logs.insert_one({ category: "security", level: "danger", ... })
    raise HTTPException(403, "IP not whitelisted")`}
      </CodeBlock>

      <H2 id="change">Changer d'IP (migration VPS)</H2>
      <OL>
        <li>Côté ressource Lua : <Code>{`exports['bstudio_api']:RequestIpReset('203.0.113.5', 'Migration vers nouveau VPS')`}</Code></li>
        <li>Ou côté panel : <Code>/admin/ip-resets</Code> → l'admin/super_admin approuve ou rejette</li>
        <li>Une fois approuvée, l'IP du serveur est mise à jour automatiquement</li>
      </OL>

      <H2 id="bypass">Désactiver l'IP check (dev uniquement)</H2>
      <Callout variant="warn">
        Mettre <Code>whitelisted_ip = "0.0.0.0"</Code> ou <Code>"*"</Code> désactive le check. À utiliser uniquement en dev/test.
      </Callout>

      <H2 id="audit">Audit & alerte</H2>
      <P>Toute tentative refusée crée :</P>
      <CodeBlock language="json">
{`{
  "category": "security",
  "level": "danger",
  "message": "IP not whitelisted: got 1.2.3.4, expected 5.6.7.8",
  "actor": "fivem-api",
  "server_id": "srv_xxxx"
}`}
      </CodeBlock>
      <P>Et est broadcasté via Socket.IO dans la room du serveur — le bot Discord la pousse automatiquement dans le channel logs.</P>
    </>
  );
}
