import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../lib/api";
import { getSocket } from "../../lib/socket";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Badge, Empty } from "../../components/layout/Common";
import { Camera, RefreshCw, Tv, Plus, X, Maximize2, Briefcase, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function Multistream() {
  const { id } = useParams();
  const [tab, setTab] = useState("cams"); // "cams" | "external"
  const [cams, setCams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(null); // selected cam for zoom modal
  // External streams (legacy)
  const [streams, setStreams] = useState([]);
  const [showAddStream, setShowAddStream] = useState(false);
  const [draftStream, setDraftStream] = useState({ platform: "twitch", channel: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/servers/${id}/player-cams`);
      setCams(data.cams);
    } catch (e) { toast.error("Erreur cams"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => socket.emit("join_server", { server_id: id });
    const onScreenshot = (entry) => {
      if (entry.server_id !== id) return;
      setCams((prev) => {
        const idx = prev.findIndex((c) => c.player_id === entry.player_id);
        if (idx >= 0) { const copy = [...prev]; copy[idx] = entry; return copy; }
        return [entry, ...prev];
      });
    };
    socket.on("connect", onConnect);
    socket.on("player_screenshot", onScreenshot);
    if (socket.connected) onConnect();
    return () => { socket.off("connect", onConnect); socket.off("player_screenshot", onScreenshot); };
  }, [id]);

  const requestCam = async (playerId) => {
    try { await api.post(`/servers/${id}/player-cams/request?player_id=${encodeURIComponent(playerId)}`); toast.success("Capture demandée"); }
    catch (e) { toast.error("Erreur"); }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Live Player Cams"
        subtitle="Écrans en direct des joueurs FiveM via la ressource bstudio_api (screenshot-basic)"
        actions={
          <>
            <Badge variant={cams.length > 0 ? "online" : "warn"} testid="cams-count"><Camera size={10} /> {cams.length} cams</Badge>
            <button onClick={load} className="btn-ghost" data-testid="refresh-cams-btn"><RefreshCw size={14} /> Actualiser</button>
          </>
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6" data-testid="multistream-tabs">
        <button onClick={() => setTab("cams")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === "cams" ? "gold-gradient" : "btn-ghost"}`} data-testid="tab-cams">
          <Camera size={13} className="inline mr-2" /> Player Cams
        </button>
        <button onClick={() => setTab("external")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === "external" ? "gold-gradient" : "btn-ghost"}`} data-testid="tab-external">
          <Tv size={13} className="inline mr-2" /> Streams externes
        </button>
      </div>

      {tab === "cams" && (
        loading ? <div className="text-center text-neutral-500 py-10">Chargement…</div> :
        cams.length === 0 ? (
          <Card testid="cams-empty">
            <div className="text-center py-12">
              <Camera size={40} className="mx-auto text-yellow-400/40 mb-4" />
              <div className="text-lg font-bold mb-2" style={{ fontFamily: "Outfit" }}>Aucune cam pour l'instant</div>
              <p className="text-sm text-neutral-500 max-w-md mx-auto">
                Active <code className="text-yellow-400">screenshot-basic</code> dans ta ressource <code className="text-yellow-400">bstudio_api</code> et
                appelle <code className="text-yellow-400">exports['bstudio_api']:EnableAutoScreenshots(15)</code> côté serveur pour streamer
                les écrans des joueurs ici.
              </p>
            </div>
          </Card>
        ) : (
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.04 } } }} data-testid="cams-grid">
            {cams.map((c) => (
              <motion.div key={c.player_id} variants={{ hidden: { opacity: 0, scale: 0.92 }, show: { opacity: 1, scale: 1 } }}>
                <Card className="!p-0 overflow-hidden group hover:gold-border transition-all" testid={`cam-${c.player_id}`}>
                  <div className="relative aspect-video bg-black cursor-pointer" onClick={() => setZoom(c)}>
                    <img src={c.image_data} alt={c.player_name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="badge badge-online !text-[10px]"><span className="pulse-dot" /> LIVE</span>
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition">
                      <button className="btn-ghost !py-1 !px-2"><Maximize2 size={12} /></button>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-3" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)" }}>
                      <div className="font-bold text-sm text-white truncate">{c.player_name}</div>
                      <div className="flex items-center gap-3 text-[10px] text-neutral-300 mt-0.5">
                        {c.meta?.job && <span className="flex items-center gap-1"><Briefcase size={9} className="text-yellow-400" /> {c.meta.job}</span>}
                        {c.meta?.zone && <span className="flex items-center gap-1"><MapPin size={9} className="text-yellow-400" /> {c.meta.zone}</span>}
                        <span className="ml-auto text-neutral-500">{timeAgo(c.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
                    <span className="text-[10px] font-mono text-neutral-500 truncate">{c.player_id}</span>
                    <button onClick={() => requestCam(c.player_id)} className="text-[10px] text-yellow-400 hover:text-yellow-300" data-testid={`request-cam-${c.player_id}`}>
                      Recapturer
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )
      )}

      {tab === "external" && (
        <>
          <div className="flex justify-end mb-4">
            <button onClick={() => setShowAddStream(true)} className="btn-gold" data-testid="add-stream-btn"><Plus size={14} /> Ajouter un flux</button>
          </div>
          {streams.length === 0 ? <Empty>Aucun stream. Ajoutez Twitch / YouTube / Kick pour les visualiser ici.</Empty> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {streams.map((s) => (
                <Card key={s.id} className="!p-0 overflow-hidden group" testid={`stream-${s.id}`}>
                  <div className="flex items-center justify-between p-3 border-b border-white/5">
                    <span className="text-sm font-semibold">{s.platform}/{s.channel}</span>
                    <button onClick={() => setStreams(streams.filter((x) => x.id !== s.id))} className="btn-ghost !py-1 !px-2"><X size={12} /></button>
                  </div>
                  <div className="aspect-video bg-black">
                    <iframe title={s.channel} src={srcFor(s)} className="w-full h-full" allowFullScreen frameBorder="0" />
                  </div>
                </Card>
              ))}
            </div>
          )}
          {showAddStream && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setShowAddStream(false)}>
              <div className="glass-strong rounded-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "Outfit" }}>Ajouter un flux</h2>
                <div className="space-y-3">
                  <div><label className="text-xs text-neutral-400">Plateforme</label><select value={draftStream.platform} onChange={(e) => setDraftStream({ ...draftStream, platform: e.target.value })} data-testid="stream-platform"><option value="twitch">Twitch</option><option value="youtube">YouTube</option><option value="kick">Kick</option></select></div>
                  <div><label className="text-xs text-neutral-400">Channel / Video ID</label><input value={draftStream.channel} onChange={(e) => setDraftStream({ ...draftStream, channel: e.target.value })} data-testid="stream-channel" /></div>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                  <button onClick={() => setShowAddStream(false)} className="btn-ghost">Annuler</button>
                  <button onClick={() => { if (draftStream.channel) { setStreams([...streams, { id: Date.now(), ...draftStream }]); setShowAddStream(false); setDraftStream({ platform: "twitch", channel: "" }); } }} className="btn-gold" data-testid="confirm-stream">Ajouter</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Zoom modal */}
      <AnimatePresence>
        {zoom && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }} onClick={() => setZoom(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="cam-zoom-modal">
            <motion.div className="max-w-5xl w-full glass-strong rounded-2xl overflow-hidden" initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.94 }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div>
                  <div className="font-bold text-lg" style={{ fontFamily: "Outfit" }}>{zoom.player_name}</div>
                  <div className="text-xs text-neutral-500 font-mono">{zoom.player_id}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="online"><span className="pulse-dot" /> Live</Badge>
                  <button onClick={() => requestCam(zoom.player_id)} className="btn-ghost"><RefreshCw size={12} /> Recapturer</button>
                  <button onClick={() => setZoom(null)} className="btn-ghost !px-2"><X size={14} /></button>
                </div>
              </div>
              <img src={zoom.image_data} alt="" className="w-full max-h-[70vh] object-contain bg-black" />
              <div className="p-3 text-xs text-neutral-400 border-t border-white/5">
                {zoom.meta?.job && <span className="mr-3"><Briefcase size={10} className="inline text-yellow-400 mr-1" /> {zoom.meta.job}</span>}
                {zoom.meta?.zone && <span className="mr-3"><MapPin size={10} className="inline text-yellow-400 mr-1" /> {zoom.meta.zone}</span>}
                <span className="ml-auto">Capturé {timeAgo(zoom.timestamp)}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}

function srcFor(s) {
  if (s.platform === "twitch") return `https://player.twitch.tv/?channel=${s.channel}&parent=${window.location.hostname}&autoplay=true&muted=true`;
  if (s.platform === "youtube") return `https://www.youtube.com/embed/${s.channel}?autoplay=1&mute=1`;
  if (s.platform === "kick") return `https://player.kick.com/${s.channel}`;
  return "";
}

function timeAgo(iso) {
  const diff = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `il y a ${Math.floor(diff)}s`;
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)}h`;
  return new Date(iso).toLocaleString();
}
