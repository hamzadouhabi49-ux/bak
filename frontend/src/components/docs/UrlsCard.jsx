import { useEffect, useState } from "react";
import api from "../../lib/api";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";

export function UrlsCard() {
  const [urls, setUrls] = useState(null);
  useEffect(() => { api.get("/env").then((r) => setUrls(r.data)).catch(() => {}); }, []);
  if (!urls) return null;
  return (
    <div className="my-5 p-5 rounded-2xl" style={{ background: "linear-gradient(135deg, rgba(255,215,0,0.06) 0%, rgba(192,192,192,0.03) 100%)", border: "1px solid rgba(255,215,0,0.25)" }} data-testid="urls-card">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-yellow-400 font-semibold mb-0.5" style={{ fontFamily: "Outfit" }}>URLs auto-détectées</div>
          <div className="text-[11px] text-neutral-500">Source: <span className="text-yellow-400 font-mono">{urls.detected_from}</span></div>
        </div>
        <span className="badge badge-success"><span className="pulse-dot" /> Live</span>
      </div>
      <div className="space-y-1.5 font-mono text-xs">
        <UrlRow label="panel" value={urls.panel_url} />
        <UrlRow label="api" value={urls.api_url} />
        <UrlRow label="websocket" value={urls.websocket_url} />
        <UrlRow label="discord_redirect_uri" value={urls.discord_redirect_uri} />
      </div>
    </div>
  );
}

function UrlRow({ label, value }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true); toast.success(`${label} copié`);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="flex items-center gap-3 group">
      <span className="text-yellow-400 min-w-[160px]">{label}:</span>
      <span className="text-neutral-300 truncate flex-1">{value || <em className="text-neutral-600">non résolu</em>}</span>
      {value && (
        <button onClick={copy} className="btn-ghost !py-1 !px-2 opacity-0 group-hover:opacity-100" data-testid={`copy-url-${label}`}>
          {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
        </button>
      )}
    </div>
  );
}
