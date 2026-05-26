import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { Plus, Undo2, ShieldX } from "lucide-react";
import { toast } from "sonner";

export default function ServerBans() {
  const { id } = useParams();
  const [bans, setBans] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ target_identifier: "", target_name: "", reason: "", duration_hours: "", proof_url: "" });

  const load = () => api.get(`/servers/${id}/bans`).then((r) => setBans(r.data.bans));
  useEffect(() => { load(); }, [id]);

  const create = async () => {
    if (!form.target_identifier || !form.reason) { toast.error("Identifier et raison requis"); return; }
    try {
      await api.post("/bans", { ...form, server_id: id, duration_hours: form.duration_hours ? parseInt(form.duration_hours) : null });
      toast.success("Ban créé"); setShow(false);
      setForm({ target_identifier: "", target_name: "", reason: "", duration_hours: "", proof_url: "" });
      load();
    } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };

  const revoke = async (banId) => {
    if (!confirm("Révoquer ce ban ?")) return;
    try { await api.delete(`/bans/${banId}`); toast.success("Ban révoqué"); load(); } catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Bans"
        subtitle="Bannissements actifs et historique"
        actions={<button onClick={() => setShow(true)} className="btn-gold" data-testid="add-ban-btn"><Plus size={14} /> Nouveau ban</button>}
      />
      <Card className="!p-0 overflow-hidden">
        {bans.length === 0 ? <Empty>Aucun ban</Empty> : (
          <table className="dense-table" data-testid="bans-table">
            <thead><tr><th>Cible</th><th>Nom</th><th>Raison</th><th>Type</th><th>Émis par</th><th>Émis le</th><th>Statut</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {bans.map((b) => (
                <tr key={b.id} data-testid={`ban-row-${b.id}`}>
                  <td className="font-mono text-xs">{b.target_identifier}</td>
                  <td>{b.target_name || "—"}</td>
                  <td className="text-neutral-400 max-w-xs truncate">{b.reason}</td>
                  <td><Badge variant={b.permanent ? "danger" : "warn"}>{b.permanent ? "Permanent" : "Temporaire"}</Badge></td>
                  <td className="text-neutral-400">{b.created_by_username}</td>
                  <td className="text-xs text-neutral-500">{new Date(b.created_at).toLocaleString()}</td>
                  <td>{b.active ? <Badge variant="danger"><ShieldX size={10} /> Actif</Badge> : <Badge variant="silver">Révoqué</Badge>}</td>
                  <td className="text-right">{b.active && <button onClick={() => revoke(b.id)} className="btn-ghost !py-1.5 !px-2" data-testid={`revoke-ban-${b.id}`}><Undo2 size={13} /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setShow(false)} data-testid="create-ban-modal">
          <div className="glass-strong rounded-2xl p-8 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "Outfit" }}>Nouveau ban</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-neutral-400">Identifier (license/discord/steam)</label><input value={form.target_identifier} onChange={(e) => setForm({ ...form, target_identifier: e.target.value })} data-testid="ban-identifier-input" /></div>
              <div><label className="text-xs text-neutral-400">Nom (optionnel)</label><input value={form.target_name} onChange={(e) => setForm({ ...form, target_name: e.target.value })} data-testid="ban-name-input" /></div>
              <div><label className="text-xs text-neutral-400">Raison</label><textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} data-testid="ban-reason-input" /></div>
              <div><label className="text-xs text-neutral-400">Durée (heures, vide = permanent)</label><input type="number" value={form.duration_hours} onChange={(e) => setForm({ ...form, duration_hours: e.target.value })} data-testid="ban-duration-input" /></div>
              <div><label className="text-xs text-neutral-400">URL preuve</label><input value={form.proof_url} onChange={(e) => setForm({ ...form, proof_url: e.target.value })} data-testid="ban-proof-input" /></div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShow(false)} className="btn-ghost" data-testid="cancel-ban">Annuler</button>
              <button onClick={create} className="btn-gold" data-testid="confirm-ban">Créer ban</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
