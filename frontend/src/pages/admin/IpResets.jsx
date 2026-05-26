import { useEffect, useState } from "react";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminIpResets() {
  const [requests, setRequests] = useState([]);
  const load = () => api.get("/ip-resets").then((r) => setRequests(r.data.requests));
  useEffect(() => { load(); }, []);

  const decide = async (rid, approve) => {
    const note = prompt("Note (optionnel)") || "";
    try { await api.post(`/ip-resets/${rid}/decision`, { approve, note }); toast.success(approve ? "Approuvé" : "Rejeté"); load(); }
    catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader title="Demandes Reset IP" subtitle="Approuvez ou rejetez les demandes de changement d'IP whitelist" />
      <Card className="!p-0 overflow-hidden">
        {requests.length === 0 ? <Empty>Aucune demande</Empty> : (
          <table className="dense-table" data-testid="ip-resets-table">
            <thead><tr><th>Serveur</th><th>Demandeur</th><th>IP précédente</th><th>Nouvelle IP</th><th>Raison</th><th>Statut</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} data-testid={`ipreset-row-${r.id}`}>
                  <td>{r.server_name}</td>
                  <td>{r.requested_by_username}</td>
                  <td className="font-mono text-xs">{r.previous_ip}</td>
                  <td className="font-mono text-xs text-yellow-400">{r.requested_ip}</td>
                  <td className="max-w-xs truncate text-neutral-400">{r.reason || "—"}</td>
                  <td><Badge variant={r.status === "pending" ? "warn" : r.status === "approved" ? "online" : "danger"}>{r.status}</Badge></td>
                  <td className="text-xs text-neutral-500">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="text-right">
                    {r.status === "pending" && (
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => decide(r.id, true)} className="btn-gold !py-1 !px-2" data-testid={`approve-${r.id}`}><Check size={12} /></button>
                        <button onClick={() => decide(r.id, false)} className="btn-ghost !py-1 !px-2 hover:!text-red-400" data-testid={`reject-${r.id}`}><X size={12} /></button>
                      </div>
                    )}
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
