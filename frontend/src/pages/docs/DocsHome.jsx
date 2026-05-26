import { Link } from "react-router-dom";
import DocsLayout from "./DocsLayout";
import { CATEGORIES } from "./articles";
import { UrlsCard } from "../../components/docs/UrlsCard";
import { LOGO_URL } from "../../lib/api";
import { ArrowRight, Sparkles } from "lucide-react";

export default function DocsHome() {
  return (
    <DocsLayout>
      <div className="text-center mb-12" data-testid="docs-home">
        <img src={LOGO_URL} alt="BStudio" className="w-20 h-20 mx-auto mb-6 rounded-2xl object-cover gold-glow" />
        <div className="text-[10px] uppercase tracking-widest text-yellow-400 mb-2 flex items-center justify-center gap-1.5">
          <Sparkles size={11} /> BStudio Wiki
        </div>
        <h1 className="text-5xl sm:text-6xl font-black mb-4 gold-text" style={{ fontFamily: "Outfit" }}>Documentation</h1>
        <p className="text-neutral-400 max-w-xl mx-auto">
          Tout ce qu'il faut savoir pour installer, configurer et exploiter votre panel FiveM premium BStudio.
        </p>
      </div>

      <UrlsCard />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-10">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="glass rounded-2xl p-5 hover:gold-border transition-all" data-testid={`cat-${cat.id}`}>
            <div className="flex items-center gap-2 mb-3">
              <cat.icon size={16} className="text-yellow-400" />
              <div className="font-bold text-base" style={{ fontFamily: "Outfit" }}>{cat.label}</div>
            </div>
            <ul className="space-y-1.5">
              {cat.items.slice(0, 5).map((it) => (
                <li key={it.slug}>
                  <Link to={`/docs/${it.slug}`} className="text-sm text-neutral-400 hover:text-yellow-400 transition-colors flex items-center gap-1.5 group" data-testid={`home-link-${it.slug}`}>
                    <ArrowRight size={11} className="opacity-40 group-hover:opacity-100 transition" />
                    {it.title}
                  </Link>
                </li>
              ))}
              {cat.items.length > 5 && <li className="text-xs text-neutral-600 italic">+{cat.items.length - 5} autres…</li>}
            </ul>
          </div>
        ))}
      </div>

      <div className="text-center py-12 mt-12 rounded-2xl" style={{ background: "linear-gradient(135deg, rgba(255,215,0,0.05), rgba(192,192,192,0.02))", border: "1px solid rgba(255,215,0,0.15)" }}>
        <div className="text-xs uppercase tracking-widest text-yellow-400 mb-2">Démarrer en 5 minutes</div>
        <h2 className="text-3xl font-black mb-2" style={{ fontFamily: "Outfit" }}>Créer ton premier panel</h2>
        <p className="text-sm text-neutral-400 mb-6 max-w-md mx-auto">Suis le guide pas-à-pas pour brancher ton serveur FiveM et streamer les logs en live vers ton Discord.</p>
        <Link to="/docs/create-panel" className="btn-gold" data-testid="cta-create-panel">
          Lancer le guide <ArrowRight size={14} />
        </Link>
      </div>
    </DocsLayout>
  );
}
