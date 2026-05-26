import { H2, P, CodeBlock, Callout, Code } from "../../../components/docs/Primitives";

export default function DeployVps() {
  return (
    <>
      <P>Déploiement complet sur VPS Ubuntu avec PM2, MongoDB local et Nginx.</P>

      <H2 id="pm2">Lancer avec PM2</H2>
      <CodeBlock language="bash">
{`cd /opt/bstudio/backend
source .venv/bin/activate
pm2 start --name bstudio-api \\
  --interpreter $(pwd)/.venv/bin/python \\
  --interpreter-args "-m uvicorn server:app --host 0.0.0.0 --port 8001"

cd /opt/bstudio/frontend
yarn install && yarn build
pm2 serve build 3000 --name bstudio-web --spa

cd /opt/bstudio/discord-bot
yarn install
pm2 start src/index.js --name bstudio-bot

pm2 save && pm2 startup`}
      </CodeBlock>

      <H2 id="logs">Logs & monitoring</H2>
      <CodeBlock language="bash">
{`pm2 status
pm2 logs bstudio-api --lines 100
pm2 monit`}
      </CodeBlock>

      <H2 id="backup">Backups MongoDB</H2>
      <CodeBlock language="bash">
{`# crontab -e
0 3 * * * mongodump --db bstudio_panel --out /backups/$(date +\\%Y\\%m\\%d)`}
      </CodeBlock>

      <Callout variant="warn" title="Sécurité MongoDB">
        En prod, active <Code>mongod --auth</Code> avec un user dédié et bind sur <Code>127.0.0.1</Code> uniquement.
      </Callout>

      <H2 id="next">Suite</H2>
      <P>Continue avec <a href="/docs/deploy-nginx" className="text-yellow-400 underline">Nginx + SSL</a> pour exposer le panel en HTTPS.</P>
    </>
  );
}
