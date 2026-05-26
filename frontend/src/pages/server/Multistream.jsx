import { useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { PageHeader, Card, Empty } from "../../components/layout/Common";
import { Tv, Plus, X } from "lucide-react";

export default function Multistream() {
  const [streams, setStreams] = useState([
    { id: 1, platform: "twitch", channel: "auronplay" },
  ]);
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState({ platform: "twitch", channel: "" });

  const add = () => {
    if (!draft.channel) return;
    setStreams([...streams, { id: Date.now(), ...draft }]);
    setShow(false); setDraft({ platform: "twitch", channel: "" });
  };

  const remove = (id) => setStreams(streams.filter((s) => s.id !== id));

  const srcFor = (s) => {
    if (s.platform === "twitch") return `https://player.twitch.tv/?channel=${s.channel}&parent=${window.location.hostname}&autoplay=true&muted=true`;
    if (s.platform === "youtube") return `https://www.youtube.com/embed/${s.channel}?autoplay=1&mute=1`;
    if (s.platform === "kick") return `https://player.kick.com/${s.channel}`;
    return "";
  };

  return (
    <AppLayout>
      <PageHeader
        title="Multistream"
        subtitle="Visualisez plusieurs streams Twitch / YouTube / Kick simultanément"
        actions={<button onClick={() => setShow(true)} className="btn-gold" data-testid="add-stream-btn"><Plus size={14} /> Ajouter un flux</button>}
      />

      {streams.length === 0 ? (
        <Empty>Aucun stream. Ajoutez-en un pour commencer.</Empty>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="streams-grid">
          {streams.map((s) => (
            <Card key={s.id} className="!p-0 overflow-hidden relative group" testid={`stream-${s.id}`}>
              <div className="flex items-center justify-between p-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Tv size={14} className="text-yellow-400" />
                  <span className="text-sm font-semibold">{s.platform}/{s.channel}</span>
                </div>
                <button onClick={() => remove(s.id)} className="btn-ghost !py-1 !px-2 opacity-0 group-hover:opacity-100" data-testid={`remove-stream-${s.id}`}><X size={12} /></button>
              </div>
              <div className="aspect-video bg-black">
                <iframe title={s.channel} src={srcFor(s)} className="w-full h-full" allowFullScreen frameBorder="0" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }} onClick={() => setShow(false)}>
          <div className="glass-strong rounded-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "Outfit" }}>Ajouter un flux</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-neutral-400">Plateforme</label><select value={draft.platform} onChange={(e) => setDraft({ ...draft, platform: e.target.value })} data-testid="stream-platform"><option value="twitch">Twitch</option><option value="youtube">YouTube (video ID)</option><option value="kick">Kick</option></select></div>
              <div><label className="text-xs text-neutral-400">Channel / Video ID</label><input value={draft.channel} onChange={(e) => setDraft({ ...draft, channel: e.target.value })} placeholder="ex: auronplay" data-testid="stream-channel" /></div>
            </div>
            <div className="flex justify-end gap-2 mt-6"><button onClick={() => setShow(false)} className="btn-ghost">Annuler</button><button onClick={add} className="btn-gold" data-testid="confirm-stream">Ajouter</button></div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
