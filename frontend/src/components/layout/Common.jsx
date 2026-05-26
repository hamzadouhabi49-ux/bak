export function PageHeader({ title, subtitle, actions, testid = "page-header" }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8" data-testid={testid}>
      <div>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white" style={{ fontFamily: "Outfit" }}>
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-neutral-400 text-sm max-w-xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, accent = false, sub, testid }) {
  return (
    <div className={`glass rounded-2xl p-5 transition-all hover:translate-y-[-2px] hover:border-yellow-500/20 ${accent ? "gold-border gold-glow" : ""}`} data-testid={testid}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-semibold">{label}</div>
          <div className="text-4xl font-black mt-1.5" style={{ fontFamily: "Outfit" }}>{value}</div>
          {sub && <div className="text-xs text-neutral-500 mt-1">{sub}</div>}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255, 215, 0, 0.08)", border: "1px solid rgba(255, 215, 0, 0.2)" }}>
            <Icon size={18} className="text-yellow-400" />
          </div>
        )}
      </div>
    </div>
  );
}

export function Card({ children, className = "", testid }) {
  return <div className={`glass rounded-2xl p-6 ${className}`} data-testid={testid}>{children}</div>;
}

export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold" style={{ fontFamily: "Outfit" }}>{children}</h2>
      {sub && <p className="text-xs text-neutral-500 mt-1">{sub}</p>}
    </div>
  );
}

export function Badge({ children, variant = "silver", testid }) {
  return <span className={`badge badge-${variant}`} data-testid={testid}>{children}</span>;
}

export function Empty({ children = "Aucun résultat", testid = "empty-state" }) {
  return <div className="text-center text-neutral-500 py-10 text-sm" data-testid={testid}>{children}</div>;
}
