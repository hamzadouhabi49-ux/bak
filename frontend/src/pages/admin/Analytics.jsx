import { useEffect, useState } from "react";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, StatCard, Card, SectionTitle } from "../../components/layout/Common";
import { Users, Server, ScrollText, ShieldAlert, FileWarning, AlertTriangle } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from "recharts";
import { motion } from "framer-motion";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/admin/analytics").then((r) => setData(r.data)); }, []);
  if (!data) return <AppLayout><div className="text-center text-neutral-500 p-10">Chargement...</div></AppLayout>;

  return (
    <AppLayout>
      <PageHeader title="Admin Analytics" subtitle="Vue globale du SaaS BStudio" />

      <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {[
          { label: "Serveurs", value: data.total_servers, icon: Server, sub: "Total", testid: "admin-total-servers" },
          { label: "Actifs", value: data.active_servers, icon: Server, sub: "Actuels", testid: "admin-active-servers", accent: true },
          { label: "Clients", value: data.total_users, icon: Users, sub: "Comptes", testid: "admin-total-users" },
          { label: "Logs", value: data.total_logs, icon: ScrollText, sub: "Total entrées", testid: "admin-total-logs" },
          { label: "Bans actifs", value: data.total_active_bans, icon: FileWarning, sub: "En cours", testid: "admin-bans" },
          { label: "IP resets", value: data.pending_ip_resets, icon: AlertTriangle, sub: "En attente", testid: "admin-ip-resets" },
        ].map((s) => (
          <motion.div key={s.label} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </motion.div>

      <Card testid="admin-trend">
        <SectionTitle sub="30 derniers jours">Tendance globale</SectionTitle>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.trend_30d}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="d" stroke="#525252" fontSize={10} />
              <YAxis stroke="#525252" fontSize={10} />
              <Tooltip contentStyle={{ background: "#0a0a0a", border: "1px solid rgba(255,215,0,0.2)" }} />
              <Line type="monotone" dataKey="servers" stroke="#FFD700" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="logs" stroke="#C0C0C0" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </AppLayout>
  );
}
