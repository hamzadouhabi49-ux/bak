import { useEffect, useState } from "react";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  useEffect(() => { api.get("/admin/audit-logs").then((r) => setLogs(r.data.audit_logs)); }, []);

  return (
    <AppLayout>
      <PageHeader title="Audit Logs" subtitle="Trace toutes les actions administrateur" />
      <Card className="!p-0 overflow-hidden">
        {logs.length === 0 ? <Empty /> : (
          <table className="dense-table" data-testid="audit-table">
            <thead><tr><th>Date</th><th>Acteur</th><th>Action</th><th>Cible</th><th>Détails</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} data-testid={`audit-row-${l.id}`}>
                  <td className="text-xs text-neutral-500">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="font-mono text-xs">{l.actor_id?.slice(-8) || "—"}</td>
                  <td><Badge variant="silver">{l.action}</Badge></td>
                  <td className="font-mono text-xs">{l.target || "—"}</td>
                  <td className="font-mono text-[11px] text-neutral-500 max-w-xs truncate">{JSON.stringify(l.meta || {})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </AppLayout>
  );
}
