import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useParams, useNavigate } from "react-router-dom";
import { CATEGORIES, allArticles, findArticle } from "./articles";
import { LOGO_URL } from "../../lib/api";
import { Search, ChevronRight, ArrowLeft, BookOpen, ExternalLink, Github } from "lucide-react";

export default function DocsLayout({ children, articleSlug }) {
  const [query, setQuery] = useState("");
  const [headings, setHeadings] = useState([]);
  const [active, setActive] = useState("");
  const navigate = useNavigate();

  // Build search results
  const results = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return allArticles().filter((a) => a.title.toLowerCase().includes(q) || a.slug.includes(q)).slice(0, 12);
  }, [query]);

  // Extract h2/h3 headings from rendered article
  useEffect(() => {
    const ts = setTimeout(() => {
      const nodes = document.querySelectorAll("[data-testid='doc-article'] h2[id], [data-testid='doc-article'] h3[id]");
      setHeadings(Array.from(nodes).map((n) => ({ id: n.id, label: n.textContent, level: n.tagName.toLowerCase() })));
    }, 100);
    return () => clearTimeout(ts);
  }, [children, articleSlug]);

  // Scroll spy
  useEffect(() => {
    const onScroll = () => {
      const nodes = document.querySelectorAll("[data-testid='doc-article'] h2[id], [data-testid='doc-article'] h3[id]");
      let current = "";
      nodes.forEach((n) => { if (n.getBoundingClientRect().top < 140) current = n.id; });
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const article = articleSlug ? findArticle(articleSlug) : null;

  return (
    <div className="min-h-screen flex bg-black text-white" data-testid="docs-layout">
      {/* Left sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-72 flex flex-col z-30" style={{ background: "rgba(5,5,5,0.96)", backdropFilter: "blur(12px)", borderRight: "1px solid rgba(255,255,255,0.05)" }}>
        <Link to="/docs" className="flex items-center gap-3 px-5 pt-6 pb-4 hover:opacity-90 transition-opacity" data-testid="docs-logo-link">
          <img src={LOGO_URL} alt="BStudio" className="w-10 h-10 rounded-lg object-cover gold-glow" />
          <div>
            <div className="font-bold text-lg gold-text" style={{ fontFamily: "Outfit" }}>BStudio</div>
            <div className="text-[10px] text-neutral-500 uppercase tracking-widest">Documentation</div>
          </div>
        </Link>

        <div className="px-4 mb-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher..." className="pl-9 !py-2 text-sm" data-testid="docs-search-input" />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] px-1.5 py-0.5 rounded font-mono text-neutral-500" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>⌘K</kbd>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-3">
          {results ? (
            <div className="space-y-1" data-testid="docs-search-results">
              <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-neutral-500">{results.length} résultats</div>
              {results.length === 0 ? <div className="text-xs text-neutral-500 px-3">Aucun résultat</div> :
                results.map((a) => (
                  <Link key={a.slug} to={`/docs/${a.slug}`} onClick={() => setQuery("")} className="sidebar-link" data-testid={`search-result-${a.slug}`}>
                    <ChevronRight size={12} /> <span className="truncate">{a.title}</span>
                  </Link>
                ))
              }
            </div>
          ) : (
            CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-neutral-500 flex items-center gap-2">
                  <cat.icon size={11} className="text-yellow-500" /> {cat.label}
                </div>
                {cat.items.map((it) => (
                  <NavLink key={it.slug} to={`/docs/${it.slug}`} className={({ isActive }) => `sidebar-link !py-1.5 !text-[13px] ${isActive ? "active" : ""}`} data-testid={`docs-nav-${it.slug}`}>
                    {it.title}
                  </NavLink>
                ))}
              </div>
            ))
          )}
        </nav>

        <div className="border-t border-white/5 p-3 space-y-1">
          <button onClick={() => navigate("/servers")} className="sidebar-link w-full" data-testid="docs-back-to-panel">
            <ArrowLeft size={14} /> Retour au panel
          </button>
          <a href="https://discord.com/developers/applications" target="_blank" rel="noreferrer" className="sidebar-link">
            <ExternalLink size={14} /> Discord Dev Portal
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-72 mr-0 lg:mr-64 px-6 lg:px-12 py-10 max-w-4xl" data-testid="docs-main">
        {article && (
          <div className="mb-6 text-xs text-neutral-500 flex items-center gap-2" data-testid="docs-breadcrumb">
            <BookOpen size={12} /> <span>Docs</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-yellow-500">{article.category.label}</span>
            <ChevronRight size={10} className="text-neutral-700" />
            <span className="text-white">{article.title}</span>
          </div>
        )}
        <article data-testid="doc-article">{children}</article>

        {/* Prev / Next nav */}
        {article && <PrevNext slug={articleSlug} />}
      </main>

      {/* Right TOC */}
      <aside className="hidden lg:block fixed right-0 top-0 h-screen w-64 px-6 py-10 z-20">
        <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-3" style={{ fontFamily: "Outfit" }}>Sur cette page</div>
        <nav className="space-y-1" data-testid="docs-toc">
          {headings.length === 0 && <div className="text-xs text-neutral-600">—</div>}
          {headings.map((h) => (
            <a key={h.id} href={`#${h.id}`} className={`block text-xs py-1 transition-colors ${active === h.id ? "text-yellow-400" : "text-neutral-500 hover:text-neutral-300"} ${h.level === "h3" ? "pl-3" : ""}`}>
              {h.label}
            </a>
          ))}
        </nav>
      </aside>
    </div>
  );
}

function PrevNext({ slug }) {
  const list = allArticles();
  const idx = list.findIndex((a) => a.slug === slug);
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  return (
    <div className="grid grid-cols-2 gap-4 mt-16 pt-8 border-t border-white/5" data-testid="docs-prevnext">
      <div>{prev && (
        <Link to={`/docs/${prev.slug}`} className="block p-4 rounded-xl glass hover:gold-border transition-all" data-testid="prev-article">
          <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-1">← Précédent</div>
          <div className="font-bold text-white">{prev.title}</div>
        </Link>
      )}</div>
      <div>{next && (
        <Link to={`/docs/${next.slug}`} className="block p-4 rounded-xl glass hover:gold-border transition-all text-right" data-testid="next-article">
          <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-1">Suivant →</div>
          <div className="font-bold text-white">{next.title}</div>
        </Link>
      )}</div>
    </div>
  );
}
