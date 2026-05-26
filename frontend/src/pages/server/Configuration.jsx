import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, SectionTitle } from "../../components/layout/Common";
import { Save, Wifi } from "lucide-react";
import { toast } from "sonner";

const SECTIONS = [
  { key: "general", label: "Général" },
  { key: "colors", label: "Couleurs" },
  { key: "hud", label: "HUD" },
  { key: "markers", label: "Markers" },
  { key: "afk", label: "AFK" },
  { key: "cdn", label: "CDN" },
  { key: "modules", label: "Modules" },
  { key: "advanced", label: "Avancé" },
];

export default function ServerConfiguration() {
  const { id } = useParams();
  const [config, setConfig] = useState(null);
  const [active, setActive] = useState("general");
  const [draft, setDraft] = useState({});

  const load = () => api.get(`/servers/${id}/config`).then((r) => { setConfig(r.data.config); setDraft(r.data.config.sections[active] || {}); });
  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (config) setDraft(config.sections[active] || {}); }, [active, config]);

  const save = async () => {
    try {
      await api.post(`/servers/${id}/config`, { server_id: id, section: active, data: draft });
      toast.success(`Section "${active}" sauvegardée — sync live`);
      load();
    } catch (e) { toast.error("Erreur"); }
  };

  if (!config) return <AppLayout><div className="p-10 text-center text-neutral-500">Chargement...</div></AppLayout>;

  return (
    <AppLayout>
      <PageHeader
        title="Configuration"
        subtitle="Modification en direct, synchronisé sans reboot"
        actions={
          <>
            <Badge variant="online" testid="config-live-badge"><Wifi size={10} /> Live sync</Badge>
            <button onClick={save} className="btn-gold" data-testid="save-config-btn"><Save size={14} /> Sauvegarder</button>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-3 !p-3" testid="config-tabs">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setActive(s.key)} className={`sidebar-link w-full ${active === s.key ? "active" : ""}`} data-testid={`config-tab-${s.key}`}>{s.label}</button>
          ))}
        </Card>

        <Card className="col-span-12 lg:col-span-9" testid={`config-section-${active}`}>
          <SectionTitle sub={`Section: ${active}`}>{SECTIONS.find((s) => s.key === active)?.label}</SectionTitle>
          <div className="space-y-3">
            {Object.entries(draft).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-3 items-center">
                <label className="text-sm text-neutral-400 font-mono">{k}</label>
                <div className="col-span-2">
                  {typeof v === "boolean" ? (
                    <select value={v ? "true" : "false"} onChange={(e) => setDraft({ ...draft, [k]: e.target.value === "true" })} data-testid={`config-input-${k}`}>
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : typeof v === "number" ? (
                    <input type="number" value={v} onChange={(e) => setDraft({ ...draft, [k]: parseFloat(e.target.value) || 0 })} data-testid={`config-input-${k}`} />
                  ) : (
                    <input value={v ?? ""} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} data-testid={`config-input-${k}`} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
