import { H2, P, UL, CodeBlock, Code, Callout } from "../../../components/docs/Primitives";

export default function LogsRealtime() {
  return (
    <>
      <P>Le système de logs BStudio classe les événements en <strong>20 catégories</strong>, filtrables et exportables en CSV/JSON.</P>

      <H2 id="categories">Catégories</H2>
      <UL>
        <li><Code>connection</Code> · <Code>disconnection</Code> · <Code>death</Code></li>
        <li><Code>staff</Code> · <Code>console</Code> · <Code>script</Code> · <Code>api</Code> · <Code>system</Code></li>
        <li><Code>shop</Code> · <Code>money</Code> · <Code>inventory</Code> · <Code>company</Code> · <Code>transaction</Code></li>
        <li><Code>vehicle</Code></li>
        <li><Code>ban</Code> · <Code>kick</Code> · <Code>warn</Code> · <Code>security</Code> · <Code>anticheat</Code></li>
      </UL>

      <H2 id="levels">Niveaux</H2>
      <p className="text-sm">
        <span className="badge badge-info">info</span>{" "}
        <span className="badge badge-success">success</span>{" "}
        <span className="badge badge-warn">warning</span>{" "}
        <span className="badge badge-danger">danger</span>
      </p>

      <H2 id="emit">Émettre un log</H2>
      <CodeBlock language="lua">
{`exports['bstudio_api']:SendLog('money', 'Player X received $5000 from job', 'success', 'Player X', {
    amount = 5000, job = 'taxi', balance_after = 12500
})`}
      </CodeBlock>

      <H2 id="filter">Filtrer / Rechercher</H2>
      <CodeBlock language="bash">
{`GET /api/servers/{id}/logs?category=shop&level=success&q=VIP&limit=100&skip=0`}
      </CodeBlock>

      <H2 id="export">Export</H2>
      <P>Boutons <strong>CSV</strong> et <strong>JSON</strong> dans la page <Code>/server/[id]/logs</Code>.</P>

      <Callout variant="info" title="Pagination">
        Pour des serveurs à fort trafic ({"> 10k logs"}), utilise <Code>skip</Code> + <Code>limit</Code>. La V2 ajoutera du virtual scrolling.
      </Callout>
    </>
  );
}
