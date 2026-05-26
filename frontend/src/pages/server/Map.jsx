import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card } from "../../components/layout/Common";
import { MapPin } from "lucide-react";

export default function ServerMap() {
  return (
    <AppLayout>
      <PageHeader title="Map" subtitle="Vue temps réel des joueurs sur la map (vue stylisée)" />
      <Card testid="server-map">
        <div className="relative aspect-video rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1410 100%)", border: "1px solid rgba(255, 215, 0, 0.15)" }}>
          <svg className="absolute inset-0 w-full h-full opacity-30">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,215,0,0.15)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="absolute" style={{ left: `${(i * 53 + 30) % 90}%`, top: `${(i * 37 + 20) % 80}%` }}>
              <span className="pulse-dot block" />
              <div className="text-[10px] text-yellow-400 font-mono mt-1">P_{(i + 1).toString().padStart(3, "0")}</div>
            </div>
          ))}
          <div className="absolute bottom-3 right-3 text-xs text-neutral-500 flex items-center gap-1.5">
            <MapPin size={12} className="text-yellow-400" /> Los Santos · stylized view
          </div>
        </div>
      </Card>
    </AppLayout>
  );
}
