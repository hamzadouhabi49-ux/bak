import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import { getSocket } from "../../lib/socket";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge } from "../../components/layout/Common";
import { Download, Search, Filter } from "lucide-react";
import { toast } from "sonner";

const CATS = ["all","connection","disconnection","death","staff","shop","inventory","vehicle","money","company","ban","kick","warn","console","script","api","security","anticheat","transaction","system"];

export default function ServerLogs() {
  const { id } = useParams();
  const [logs, setLogs] = useState([]);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [live, setLive] = useState(false);
  const containerRef = useRef(null);

  const load = async () => {
    try {
      const params = { limit: 200 };
      if (cat !== "all") params.category = cat;
      if (q) params.q = q;
      if (level) params.level = level;
      const { data } = await api.get(`/servers/${id}/logs`, { params });
      setLogs(data.logs);
    } catch (e) { toast.error("Erreur logs"); }
  };

  useEffect(() => { load(); }, [id, cat, q, level]);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => { setLive(true); socket.emit("join_server", { server_id: id }); };
    const onDisconnect = () => setLive(false);
    const onLog = (entry) => {
      if (entry.server_id !== id) return;
      setLogs((prev) => [entry, ...prev].slice(0, 500));
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("log", onLog);
    if (socket.connected) onConnect();
    return () => {
      socket.emit("leave_server", { server_id: id });
      socket.off("connect", onConnect); socket.off("disconnect", onDisconnect); socket.off("log", onLog);
    };
  }, [id]);

  const exportCsv = () => {
    const rows = [["timestamp", "category", "level", "actor", "message"]].concat(
      logs.map((l) => [l.timestamp, l.category, l.level, l.actor, (l.message || "").replace(/\n/g, " ")])
    );
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `logs_${id}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `logs_${id}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <PageHeader
        title="Logs temps réel"
        subtitle="Filtrez, recherchez, et exportez vos logs serveur"
        actions={
          <>
            <Badge variant={live ? "online" : "offline"} testid="logs-ws-status">
              {live ? <><span className="pulse-dot" /> Live WS</> : "WS hors-ligne"}
            </Badge>
            <button onClick={exportCsv} className="btn-ghost" data-testid="export-csv-btn"><Download size={14} /> CSV</button>
            <button onClick={exportJson} className="btn-ghost" data-testid="export-json-btn"><Download size={14} /> JSON</button>
          </>
        }
      />

      <Card className="!p-0">
        <div className="p-4 border-b border-white/5 flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher..." className="pl-9 max-w-xs" data-testid="logs-search-input" />
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="max-w-[180px]" data-testid="logs-category-filter">
            {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="max-w-[140px]" data-testid="logs-level-filter">
            <option value="">Tous niveaux</option>
            <option value="info">info</option>
            <option value="success">success</option>
            <option value="warning">warning</option>
            <option value="danger">danger</option>
          </select>
          <div className="ml-auto text-xs text-neutral-500">{logs.length} entrées</div>
        </div>

        <div ref={containerRef} className="max-h-[60vh] overflow-y-auto p-4 space-y-1" data-testid="logs-list">
          {logs.length === 0 && <div className="text-center text-neutral-500 py-8 text-sm">Aucun log</div>}
          {logs.map((l) => (
            <div key={l.id} className={`log-line ${l.level}`}>
              <span className="text-neutral-600 shrink-0">{new Date(l.timestamp).toLocaleTimeString()}</span>
              <Badge variant={l.level === "danger" ? "danger" : l.level === "warning" ? "warn" : l.level === "success" ? "success" : "info"}>{l.category}</Badge>
              <span className="text-neutral-500 shrink-0">{l.actor}</span>
              <span className="flex-1 break-all">{l.message}</span>
            </div>
          ))}
        </div>
      </Card>
    </AppLayout>
  );
}
