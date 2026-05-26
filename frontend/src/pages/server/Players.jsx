import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { UserX, AlertTriangle, Ban } from "lucide-react";
import { toast } from "sonner";

export default function ServerPlayers() {
  const { id } = useParams();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => { api.get(`/servers/${id}/players`).then((r) => setPlayers(r.data.players)).finally(() => setLoading(false)); };
  useEffect(load, [id]);

  const action = async (pid, kind) => {
    const reason = prompt(`Raison du ${kind} ?`) || "";
    if (kind === "ban" && !reason) return;
    try {
      await api.post(`/servers/${id}/players/action`, { server_id: id, player_id: pid, action: kind, reason });
      toast.success(`${kind} appliqué`);
      load();
    } catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader title="Joueurs" subtitle={`${players.length} joueurs (online + récents)`} />
      <Card className="!p-0 overflow-hidden">
        {loading ? <div className="p-10 text-center text-neutral-500">Chargement...</div> : players.length === 0 ? <Empty /> : (
          <table className="dense-table" data-testid="players-table">
            <thead><tr><th>ID</th><th>Nom</th><th>Discord</th><th>Ping</th><th>License</th><th>IP</th><th>Temps jeu</th><th>Statut</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {players.map((p) => (
                <tr key={p.id} data-testid={`player-row-${p.id}`}>
                  <td><span className="font-mono text-[11px] text-neutral-500">{p.id.slice(-6)}</span></td>
                  <td className="text-white">{p.name}</td>
                  <td className="text-neutral-400">{p.discord_id}</td>
                  <td><Badge variant={p.ping < 80 ? "online" : "warn"}>{p.ping}ms</Badge></td>
                  <td className="font-mono text-[11px] text-neutral-500">{p.license}</td>
                  <td className="font-mono text-[11px] text-neutral-500">{p.ip_masked}</td>
                  <td>{p.playtime_h}h</td>
                  <td>{p.online ? <Badge variant="online"><span className="pulse-dot" /> Online</Badge> : <Badge variant="offline">Offline</Badge>}</td>
                  <td>
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => action(p.id, "kick")} className="btn-ghost !py-1.5 !px-2" title="Kick" data-testid={`kick-${p.id}`}><UserX size={13} /></button>
                      <button onClick={() => action(p.id, "warn")} className="btn-ghost !py-1.5 !px-2" title="Warn" data-testid={`warn-${p.id}`}><AlertTriangle size={13} /></button>
                      <button onClick={() => action(p.id, "ban")} className="btn-ghost !py-1.5 !px-2 hover:!text-red-400" title="Ban" data-testid={`ban-${p.id}`}><Ban size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </AppLayout>
  );
}
