import { useState } from "react";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, SectionTitle, Empty } from "../../components/layout/Common";
import { Search } from "lucide-react";

export default function Lookup() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!q) return;
    setLoading(true);
    try { const { data } = await api.get(`/lookup?q=${encodeURIComponent(q)}`); setResults(data); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <PageHeader title="Lookup" subtitle="Recherchez joueurs, bans, logs, utilisateurs par Discord/license/Steam/IP/nom" />

      <Card className="mb-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} placeholder="ID Discord, license, Steam, IP, nom..." className="pl-9" data-testid="lookup-input" />
          </div>
          <button onClick={search} disabled={loading} className="btn-gold" data-testid="lookup-submit">{loading ? "Recherche..." : "Rechercher"}</button>
        </div>
      </Card>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="lookup-results">
          <Card testid="lookup-players">
            <SectionTitle>Joueurs ({results.players.length})</SectionTitle>
            {results.players.length === 0 ? <Empty /> : results.players.map((p) => (
              <div key={p.id} className="text-sm py-2 border-b border-white/5 last:border-0">
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-neutral-500 font-mono">{p.license} · {p.discord_id}</div>
              </div>
            ))}
          </Card>
          <Card testid="lookup-bans">
            <SectionTitle>Bans ({results.bans.length})</SectionTitle>
            {results.bans.length === 0 ? <Empty /> : results.bans.map((b) => (
              <div key={b.id} className="text-sm py-2 border-b border-white/5 last:border-0">
                <Badge variant={b.permanent ? "danger" : "warn"}>{b.permanent ? "Perm" : "Temp"}</Badge> <span className="font-mono text-xs">{b.target_identifier}</span>
                <div className="text-xs text-neutral-500 mt-1">{b.reason}</div>
              </div>
            ))}
          </Card>
          <Card testid="lookup-users">
            <SectionTitle>Utilisateurs ({results.users.length})</SectionTitle>
            {results.users.length === 0 ? <Empty /> : results.users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                <img src={u.avatar_url} className="w-8 h-8 rounded-full" alt="" />
                <div>
                  <div className="text-sm">{u.username}</div>
                  <div className="text-xs text-neutral-500">{u.discord_id} · <span className="gold-text">{u.role}</span></div>
                </div>
              </div>
            ))}
          </Card>
          <Card testid="lookup-logs">
            <SectionTitle>Logs ({results.logs.length})</SectionTitle>
            {results.logs.length === 0 ? <Empty /> : results.logs.slice(0, 15).map((l) => (
              <div key={l.id} className={`log-line ${l.level}`}>
                <span className="text-neutral-600">{new Date(l.timestamp).toLocaleTimeString()}</span>
                <Badge variant="silver">{l.category}</Badge>
                <span className="flex-1">{l.message}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
    </AppLayout>
  );
}
