import { H2, P, CodeBlock, Callout, Code, UL } from "../../../components/docs/Primitives";

export default function Websocket() {
  return (
    <>
      <P>BStudio Panel utilise Socket.IO monté à <Code>/api/socket.io</Code>. Le WS partage le même domaine que l'API.</P>

      <H2 id="connect">Connexion</H2>
      <CodeBlock language="javascript">
{`import { io } from "socket.io-client";

const socket = io(BACKEND_URL, {
  path: "/api/socket.io",
  transports: ["websocket", "polling"],
  auth: { token: localStorage.getItem("bstudio_token") }
});

socket.on("connect", () => {
  socket.emit("join_server", { server_id: "srv_xxx" });
});`}
      </CodeBlock>

      <H2 id="events">Events</H2>
      <UL>
        <li><strong>client → server</strong> : <Code>join_server</Code>, <Code>leave_server</Code>, <Code>console_input</Code></li>
        <li><strong>server → client</strong> : <Code>log</Code>, <Code>shop_update</Code>, <Code>config_update</Code>, <Code>hello</Code></li>
      </UL>

      <H2 id="payload-log">Payload <Code>log</Code></H2>
      <CodeBlock language="json">
{`{
  "id": "log_xxx",
  "server_id": "srv_xxx",
  "category": "shop",
  "level": "success",
  "message": "Achat Pack VIP",
  "actor": "PlayerX",
  "timestamp": "2026-02-26T01:00:00.000Z",
  "meta": { "product_id": "prd_xxx" }
}`}
      </CodeBlock>

      <H2 id="console">Console live</H2>
      <CodeBlock language="javascript">
{`// Envoyer une commande
socket.emit("console_input", { server_id: "srv_xxx", command: "say Hello world" });

// Recevoir l'echo + la réponse
socket.on("log", (entry) => {
  if (entry.category === "console") console.log(entry.message);
});`}
      </CodeBlock>

      <Callout variant="info" title="Scaling horizontal">
        Pour run plusieurs workers backend, configure le <a href="https://python-socketio.readthedocs.io/en/latest/server.html#using-a-message-queue" target="_blank" rel="noreferrer" className="text-yellow-400 underline">message queue Redis</a> de python-socketio.
      </Callout>
    </>
  );
}
