import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { getSocket } from "../../lib/socket";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge } from "../../components/layout/Common";
import { Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ServerConsole() {
  const { id } = useParams();
  const [lines, setLines] = useState([]);
  const [cmd, setCmd] = useState("");
  const [history, setHistory] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const [live, setLive] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    // initial console logs
    api.get(`/servers/${id}/logs?category=console&limit=80`).then((r) => setLines(r.data.logs.reverse()));
  }, [id]);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => { setLive(true); socket.emit("join_server", { server_id: id }); };
    const onDisconnect = () => setLive(false);
    const onLog = (entry) => {
      if (entry.server_id !== id || entry.category !== "console") return;
      setLines((prev) => [...prev, entry].slice(-300));
      requestAnimationFrame(() => ref.current?.scrollTo(0, ref.current.scrollHeight));
    };
    socket.on("connect", onConnect); socket.on("disconnect", onDisconnect); socket.on("log", onLog);
    if (socket.connected) onConnect();
    return () => { socket.off("connect", onConnect); socket.off("disconnect", onDisconnect); socket.off("log", onLog); };
  }, [id]);

  const send = () => {
    if (!cmd.trim()) return;
    getSocket().emit("console_input", { server_id: id, command: cmd });
    setHistory((h) => [cmd, ...h].slice(0, 50));
    setCmd(""); setHIdx(-1);
  };

  const onKey = (e) => {
    if (e.key === "Enter") send();
    else if (e.key === "ArrowUp") { const ni = Math.min(history.length - 1, hIdx + 1); if (ni >= 0) { setHIdx(ni); setCmd(history[ni] || ""); } }
    else if (e.key === "ArrowDown") { const ni = Math.max(-1, hIdx - 1); setHIdx(ni); setCmd(ni === -1 ? "" : history[ni] || ""); }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Console live"
        subtitle="Envoyez des commandes serveur en temps réel"
        actions={
          <>
            <Badge variant={live ? "online" : "offline"} testid="console-ws-status">{live ? <><span className="pulse-dot" /> Connecté</> : "Hors-ligne"}</Badge>
            <button onClick={() => setLines([])} className="btn-ghost" data-testid="console-clear-btn"><Trash2 size={14} /> Effacer</button>
          </>
        }
      />

      <Card className="!p-0 overflow-hidden">
        <div ref={ref} className="h-[60vh] overflow-y-auto p-4 space-y-1 font-mono text-xs bg-black/40" data-testid="console-output">
          {lines.length === 0 && <div className="text-neutral-500 text-center py-8">Aucune sortie. Tapez une commande ci-dessous.</div>}
          {lines.map((l) => (
            <div key={l.id} className={`log-line ${l.level}`}>
              <span className="text-neutral-600">{new Date(l.timestamp).toLocaleTimeString()}</span>
              <span className="flex-1 break-all">{l.message}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 p-3 flex gap-2 items-center bg-black/60">
          <span className="text-yellow-400 font-mono font-bold">›</span>
          <input value={cmd} onChange={(e) => setCmd(e.target.value)} onKeyDown={onKey} placeholder="say Hello world / status / restart bstudio_api ..." className="font-mono" data-testid="console-input" />
          <button onClick={send} className="btn-gold !py-2 !px-4" data-testid="console-send-btn"><Send size={14} /> Envoyer</button>
        </div>
      </Card>
    </AppLayout>
  );
}
