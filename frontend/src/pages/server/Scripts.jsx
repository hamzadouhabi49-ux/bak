import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { Play, Square, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

export default function ServerScripts() {
  const { id } = useParams();
  const [scripts, setScripts] = useState([]);
  const load = () => api.get(`/servers/${id}/scripts`).then((r) => setScripts(r.data.scripts));
  useEffect(() => { load(); }, [id]);

  const act = async (name, action) => {
    try { await api.post("/scripts/action", { server_id: id, name, action }); toast.success(`${name}: ${action}`); load(); }
    catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader title="Scripts" subtitle="Gérez les ressources FiveM du serveur" />
      <Card className="!p-0 overflow-hidden">
        {scripts.length === 0 ? <Empty /> : (
          <table className="dense-table" data-testid="scripts-table">
            <thead><tr><th>Nom</th><th>Version</th><th>Statut</th><th>Dernière MAJ</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {scripts.map((s) => (
                <tr key={s.id} data-testid={`script-row-${s.name}`}>
                  <td className="font-mono text-sm">{s.name}</td>
                  <td className="text-neutral-400">{s.version}</td>
                  <td>{s.status === "running" ? <Badge variant="online"><span className="pulse-dot" /> Running</Badge> : <Badge variant="offline">Stopped</Badge>}</td>
                  <td className="text-xs text-neutral-500">{new Date(s.updated_at).toLocaleString()}</td>
                  <td className="text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => act(s.name, "start")} className="btn-ghost !py-1.5 !px-2" data-testid={`start-${s.name}`}><Play size={12} /></button>
                      <button onClick={() => act(s.name, "stop")} className="btn-ghost !py-1.5 !px-2" data-testid={`stop-${s.name}`}><Square size={12} /></button>
                      <button onClick={() => act(s.name, "restart")} className="btn-ghost !py-1.5 !px-2" data-testid={`restart-${s.name}`}><RefreshCcw size={12} /></button>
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
