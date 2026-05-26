import { useEffect, useState } from "react";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { toast } from "sonner";

const ROLES = ["super_admin", "admin_panel", "owner", "manager", "moderator", "support", "viewer"];

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const load = () => api.get("/admin/clients").then((r) => setClients(r.data.clients));
  useEffect(() => { load(); }, []);

  const setRole = async (uid, role) => {
    try { await api.post(`/admin/role/${uid}?role=${role}`); toast.success("Rôle mis à jour"); load(); }
    catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader title="Clients" subtitle="Liste des comptes utilisateurs et de leur rôle" />
      <Card className="!p-0 overflow-hidden">
        {clients.length === 0 ? <Empty /> : (
          <table className="dense-table" data-testid="clients-table">
            <thead><tr><th>Compte</th><th>Discord ID</th><th>Rôle</th><th>Serveurs</th><th>Créé</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} data-testid={`client-row-${c.id}`}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img src={c.avatar_url} className="w-8 h-8 rounded-full" alt="" />
                      <div>
                        <div className="text-white">{c.username}</div>
                        <div className="text-xs text-neutral-500">{c.email || "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono text-xs">{c.discord_id}</td>
                  <td><Badge variant={c.role === "super_admin" ? "gold" : "silver"}>{c.role.replace("_", " ")}</Badge></td>
                  <td>{c.server_count}</td>
                  <td className="text-xs text-neutral-500">{c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}</td>
                  <td className="text-right">
                    <select value={c.role} onChange={(e) => setRole(c.id, e.target.value)} className="!py-1 max-w-[160px]" data-testid={`role-select-${c.id}`}>
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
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
