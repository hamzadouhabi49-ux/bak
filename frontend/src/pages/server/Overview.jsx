import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, StatCard, Card, Badge, SectionTitle } from "../../components/layout/Common";
import { Users, Activity, Clock, Shield, Wifi, ArrowUpRight, Trophy, Download, BookOpen, Copy } from "lucide-react";
import { toast } from "sonner";

export default function ServerOverview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [setupData, setSetupData] = useState(null);

  useEffect(() => {
    api.get(`/servers/${id}/overview`).then((r) => setData(r.data)).catch(() => toast.error("Erreur chargement")).finally(() => setLoading(false));
  }, [id]);

  if (loading || !data) return <AppLayout><div className="text-neutral-500 p-10 text-center">Chargement...</div></AppLayout>;

  const s = data.server;
  const stats = s.stats || {};

  const downloadConfig = async () => {
    try {
      const token = localStorage.getItem("bstudio_token");
      const res = await fetch(`${api.defaults.baseURL}/servers/${id}/fivem-config.lua`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `config_${id}.lua`; a.click();
      URL.revokeObjectURL(url);
      toast.success("config.lua téléchargé");
    } catch (e) { toast.error("Erreur téléchargement"); }
  };

  const openSetup = async () => {
    try {
      const { data: g } = await api.get(`/servers/${id}/setup-guide`);
      setSetupData(g); setShowSetup(true);
    } catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader
        title={s.name}
        subtitle={`Server ID: ${s.id} · IP whitelist: ${s.whitelisted_ip}`}
        actions={
          <>
            <Badge variant="online" testid="overview-api-status"><span className="pulse-dot" /> API {data.api_status}</Badge>
            <Badge variant="online" testid="overview-ws-status"><span className="pulse-dot" /> WS {data.ws_status}</Badge>
            <Badge variant="gold" testid="overview-mode">{s.mode}</Badge>
            <button onClick={openSetup} className="btn-ghost" data-testid="open-setup-guide-btn"><BookOpen size={14} /> Guide setup</button>
            <button onClick={downloadConfig} className="btn-gold" data-testid="download-fivem-config-btn"><Download size={14} /> config.lua</button>
          </>
        }
      />

      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Joueurs online", value: stats.players_online ?? 0, icon: Users, sub: `Peak: ${stats.peak_players ?? 0}`, testid: "stat-online" },
          { label: "Moyenne", value: stats.avg_players ?? 0, icon: Activity, sub: "Players moy. 7j", testid: "stat-avg" },
          { label: "Uniques", value: stats.unique_players ?? 0, icon: Trophy, sub: "Joueurs uniques", testid: "stat-unique" },
          { label: "Uptime", value: `${stats.uptime_hours ?? 0}h`, icon: Clock, sub: `Rétention: ${stats.retention_7d_pct ?? 0}%`, testid: "stat-uptime", accent: true },
        ].map((s) => (
          <motion.div key={s.label} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2" testid="players-chart">
          <SectionTitle sub="Activité dernières 24h">Joueurs connectés</SectionTitle>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.players_24h}>
                <defs>
                  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFD700" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#FFD700" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="t" stroke="#525252" fontSize={10} />
                <YAxis stroke="#525252" fontSize={10} />
                <Tooltip contentStyle={{ background: "#0a0a0a", border: "1px solid rgba(255,215,0,0.2)" }} />
                <Area type="monotone" dataKey="v" stroke="#FFD700" strokeWidth={2} fill="url(#gold)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card testid="server-info">
          <SectionTitle>Informations</SectionTitle>
          <div className="space-y-3 text-sm">
            <Info label="Server ID" value={<span className="font-mono text-xs">{s.id}</span>} />
            <Info label="API Token" value={<span className="font-mono text-xs text-yellow-400">{(s.api_token || "").slice(0, 16)}…</span>} />
            <Info label="IP whitelist" value={s.whitelisted_ip} icon={<Shield size={12} className="text-yellow-400" />} />
            <Info label="Slots" value={`${stats.players_online ?? 0}/${s.quota_slots}`} />
            <Info label="Expiration" value={s.expiration ? new Date(s.expiration).toLocaleDateString() : "—"} />
            <Info label="Created" value={s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" testid="heatmap-card">
          <SectionTitle sub="Activité jour × heure">Heatmap d'activité</SectionTitle>
          <div className="grid grid-cols-24 gap-[2px]" style={{ gridTemplateColumns: "repeat(24, 1fr)" }}>
            {data.heatmap.map((c, i) => (
              <div key={i} className="aspect-square rounded-sm" style={{ background: `rgba(255, 215, 0, ${(c.v / 100) * 0.8 + 0.04})` }} title={`d${c.day}h${c.hour}: ${c.v}`} />
            ))}
          </div>
          <div className="flex items-center justify-between mt-3 text-[10px] text-neutral-500">
            <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
          </div>
        </Card>

        <Card testid="top-players">
          <SectionTitle>Top joueurs</SectionTitle>
          <div className="space-y-2">
            {data.top_players.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg row-hover">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: i < 3 ? "linear-gradient(135deg,#FFD700,#FBBF24)" : "rgba(255,255,255,0.05)", color: i < 3 ? "#050505" : "#A3A3A3" }}>#{i + 1}</div>
                  <div className="text-sm">{p.name}</div>
                </div>
                <div className="text-xs text-neutral-500">{p.playtime_h}h</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showSetup && setupData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setShowSetup(false)} data-testid="setup-modal">
          <div className="glass-strong rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold gold-text" style={{ fontFamily: "Outfit" }}>Guide d'installation</h2>
              <button onClick={() => { navigator.clipboard.writeText(setupData.guide); toast.success("Copié"); }} className="btn-ghost" data-testid="copy-guide-btn"><Copy size={14} /> Copier</button>
            </div>
            <div className="rounded-lg p-3 mb-4 text-xs font-mono" style={{ background: "rgba(255,215,0,0.05)", border: "1px solid rgba(255,215,0,0.2)" }}>
              <div className="text-yellow-400 mb-1">URLs auto-détectées (source: {setupData.urls.detected_from}):</div>
              <div>panel: {setupData.urls.panel_url}</div>
              <div>api: {setupData.urls.api_url}</div>
              <div>websocket: {setupData.urls.websocket_url}</div>
            </div>
            <pre className="whitespace-pre-wrap text-sm text-neutral-300 font-mono">{setupData.guide}</pre>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function Info({ label, value, icon }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-xs text-neutral-500 uppercase tracking-widest">{label}</div>
      <div className="text-sm text-white flex items-center gap-1.5">{icon}{value}</div>
    </div>
  );
}
