import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../lib/api";
import { useAuth, isAdmin } from "../lib/auth";
import AppLayout from "../components/layout/AppLayout";
import { PageHeader, StatCard, Card, Badge, Empty } from "../components/layout/Common";
import { Server, CheckCircle2, XCircle, Activity, Plus, RefreshCcw, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ServersList() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/servers");
      setServers(data.servers);
    } catch (e) {
      toast.error("Erreur chargement serveurs");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const total = servers.length;
  const active = servers.filter((s) => s.active && !isExpired(s.expiration)).length;
  const expired = servers.filter((s) => isExpired(s.expiration)).length;

  const handleDelete = async (id) => {
    if (!confirm("Supprimer ce serveur ?")) return;
    try { await api.delete(`/servers/${id}`); toast.success("Serveur supprimé"); load(); }
    catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Gestion des serveurs"
        subtitle="Gérez vos serveurs FiveM et accédez aux serveurs autorisés"
        actions={
          <>
            <button onClick={load} className="btn-ghost" data-testid="refresh-servers-btn">
              <RefreshCcw size={14} /> Actualiser
            </button>
            {isAdmin(user) && (
              <button onClick={() => setShowModal(true)} className="btn-gold" data-testid="add-server-btn">
                <Plus size={14} /> Ajouter un serveur
              </button>
            )}
          </>
        }
      />

      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total serveurs", value: total, icon: Server, sub: "Serveurs configurés", testid: "stat-total-servers" },
          { label: "Actifs", value: active, icon: CheckCircle2, sub: "Serveurs actifs", testid: "stat-active-servers" },
          { label: "Expirés", value: expired, icon: XCircle, sub: "Serveurs expirés", testid: "stat-expired-servers" },
          { label: "Quota", value: `${total}/∞`, icon: Activity, sub: "Serveurs possédés", testid: "stat-quota-servers", accent: true },
        ].map((s) => (
          <motion.div key={s.label} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </motion.div>

      <Card className="!p-0 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div>
            <div className="font-bold text-lg" style={{ fontFamily: "Outfit" }}>Liste des serveurs</div>
            <div className="text-xs text-neutral-500 mt-0.5">Tous vos serveurs et ceux auxquels vous avez accès</div>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-neutral-500">Chargement...</div>
        ) : servers.length === 0 ? (
          <Empty>Aucun serveur disponible. {isAdmin(user) && "Cliquez sur \"Ajouter un serveur\" pour commencer."}</Empty>
        ) : (
          <table className="dense-table" data-testid="servers-table">
            <thead><tr><th>ID</th><th>Nom</th><th>Mode</th><th>Accès</th><th>Statut</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {servers.map((s) => (
                <tr key={s.id} data-testid={`server-row-${s.id}`}>
                  <td><Badge variant="gold">#{s.id.slice(-4).toUpperCase()}</Badge></td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1a1a1a, #2a2a1a)", border: "1px solid rgba(255,215,0,0.2)" }}>
                        <Server size={14} className="text-yellow-400" />
                      </div>
                      <div>
                        <div className="text-white font-semibold">{s.name}</div>
                        <div className="text-[11px] text-neutral-500 font-mono">{s.whitelisted_ip}</div>
                      </div>
                    </div>
                  </td>
                  <td><Badge variant="silver">{s.mode}</Badge></td>
                  <td>
                    <Badge variant="gold">
                      {s.owner_discord_id === user?.discord_id ? "Propriétaire" : "Membre"}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={isExpired(s.expiration) ? "danger" : s.active ? "online" : "offline"}>
                      <span className={isExpired(s.expiration) || !s.active ? "" : "pulse-dot"} /> {isExpired(s.expiration) ? "Expiré" : s.active ? "Actif" : "Désactivé"}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => navigate(`/server/${s.id}/overview`)} className="btn-gold !py-1.5 !px-3 text-xs" data-testid={`open-panel-${s.id}`}>
                        <ExternalLink size={12} /> Panel
                      </button>
                      {isAdmin(user) && (
                        <>
                          <button className="btn-ghost !py-1.5 !px-2" title="Modifier" data-testid={`edit-server-${s.id}`}><Pencil size={13} /></button>
                          <button onClick={() => handleDelete(s.id)} className="btn-ghost !py-1.5 !px-2 hover:!text-red-400" title="Supprimer" data-testid={`delete-server-${s.id}`}><Trash2 size={13} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {showModal && <CreateServerModal onClose={() => setShowModal(false)} onCreated={() => { setShowModal(false); load(); }} />}
    </AppLayout>
  );
}

function isExpired(iso) {
  if (!iso) return false;
  try { return new Date(iso).getTime() < Date.now(); } catch { return false; }
}

function CreateServerModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: "", owner_discord_id: "", whitelisted_ip: "", quota_slots: 64, mode: "Standard", expiration: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!form.name || !form.owner_discord_id || !form.whitelisted_ip) {
      toast.error("Nom, owner Discord ID et IP sont requis");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form };
      if (payload.expiration) payload.expiration = new Date(payload.expiration).toISOString();
      else delete payload.expiration;
      await api.post("/servers", payload);
      toast.success("Serveur créé");
      onCreated();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Erreur création");
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={onClose} data-testid="create-server-modal">
      <div className="glass-strong rounded-2xl p-8 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "Outfit" }}>Nouveau serveur</h2>
        <p className="text-xs text-neutral-500 mb-6">Configurer un nouveau serveur FiveM</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><label className="text-xs text-neutral-400">Nom</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mon serveur RP" data-testid="form-server-name" /></div>
          <div className="col-span-2"><label className="text-xs text-neutral-400">Owner Discord ID</label><input value={form.owner_discord_id} onChange={(e) => setForm({ ...form, owner_discord_id: e.target.value })} placeholder="118244..." data-testid="form-owner-id" /></div>
          <div><label className="text-xs text-neutral-400">IP whitelist</label><input value={form.whitelisted_ip} onChange={(e) => setForm({ ...form, whitelisted_ip: e.target.value })} placeholder="51.x.x.x" data-testid="form-ip" /></div>
          <div><label className="text-xs text-neutral-400">Slots</label><input type="number" value={form.quota_slots} onChange={(e) => setForm({ ...form, quota_slots: parseInt(e.target.value || 0) })} data-testid="form-slots" /></div>
          <div><label className="text-xs text-neutral-400">Mode</label><select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} data-testid="form-mode"><option>Standard</option><option>Premium</option><option>Enterprise</option></select></div>
          <div><label className="text-xs text-neutral-400">Expiration</label><input type="date" value={form.expiration} onChange={(e) => setForm({ ...form, expiration: e.target.value })} data-testid="form-expiration" /></div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="btn-ghost" data-testid="cancel-create">Annuler</button>
          <button onClick={submit} disabled={saving} className="btn-gold" data-testid="confirm-create">{saving ? "Création..." : "Créer le serveur"}</button>
        </div>
      </div>
    </div>
  );
}
