import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";

export function CodeBlock({ children, language = "bash", copyable = true, filename }) {
  const [copied, setCopied] = useState(false);
  const text = typeof children === "string" ? children : String(children);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copié");
      setTimeout(() => setCopied(false), 1500);
    } catch { toast.error("Erreur copie"); }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden group" style={{ background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,215,0,0.12)" }} data-testid="code-block">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5" style={{ background: "rgba(0,0,0,0.4)" }}>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f56" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#ffbd2e" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <span className="text-[11px] text-neutral-500 ml-2 font-mono">{filename || language}</span>
        </div>
        {copyable && (
          <button onClick={copy} className="btn-ghost !py-1 !px-2 opacity-60 hover:opacity-100" data-testid="copy-code-btn">
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            <span className="text-[11px]">{copied ? "Copié" : "Copier"}</span>
          </button>
        )}
      </div>
      <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-neutral-200">
        <code>{text}</code>
      </pre>
    </div>
  );
}

export function Callout({ children, variant = "info", title }) {
  const colors = {
    info: { bg: "rgba(56,189,248,0.08)", border: "rgba(56,189,248,0.3)", text: "#7DD3FC", icon: "ℹ" },
    warn: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.3)", text: "#FBBF24", icon: "⚠" },
    danger: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.3)", text: "#FCA5A5", icon: "⛔" },
    success: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.3)", text: "#6EE7B7", icon: "✓" },
    gold: { bg: "rgba(255,215,0,0.08)", border: "rgba(255,215,0,0.3)", text: "#FFD700", icon: "★" },
  };
  const c = colors[variant] || colors.info;
  return (
    <div className="my-4 p-4 rounded-xl" style={{ background: c.bg, border: `1px solid ${c.border}` }} data-testid={`callout-${variant}`}>
      <div className="flex items-start gap-3">
        <div className="text-xl leading-none mt-0.5" style={{ color: c.text }}>{c.icon}</div>
        <div className="flex-1">
          {title && <div className="font-bold text-sm mb-1" style={{ color: c.text, fontFamily: "Outfit" }}>{title}</div>}
          <div className="text-sm text-neutral-200 leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Endpoint({ method, path, auth }) {
  const colors = {
    GET: { bg: "rgba(56,189,248,0.15)", text: "#7DD3FC" },
    POST: { bg: "rgba(16,185,129,0.15)", text: "#6EE7B7" },
    PATCH: { bg: "rgba(245,158,11,0.15)", text: "#FBBF24" },
    DELETE: { bg: "rgba(239,68,68,0.15)", text: "#FCA5A5" },
  };
  const c = colors[method] || colors.GET;
  return (
    <div className="my-3 flex items-center gap-3 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.05)" }} data-testid="endpoint">
      <span className="badge font-mono" style={{ background: c.bg, color: c.text, border: `1px solid ${c.bg}` }}>{method}</span>
      <code className="text-sm font-mono text-neutral-200">{path}</code>
      {auth && <span className="ml-auto badge badge-gold">{auth}</span>}
    </div>
  );
}

export function H2({ children, id }) {
  return <h2 id={id} className="text-2xl font-bold mt-10 mb-4 gold-text" style={{ fontFamily: "Outfit", scrollMarginTop: "100px" }}>{children}</h2>;
}

export function H3({ children, id }) {
  return <h3 id={id} className="text-xl font-bold mt-8 mb-3 text-white" style={{ fontFamily: "Outfit", scrollMarginTop: "100px" }}>{children}</h3>;
}

export function P({ children }) {
  return <p className="text-neutral-300 text-sm leading-7 my-3">{children}</p>;
}

export function UL({ children }) {
  return <ul className="text-neutral-300 text-sm leading-7 my-3 space-y-1 list-disc pl-5 marker:text-yellow-500">{children}</ul>;
}

export function OL({ children }) {
  return <ol className="text-neutral-300 text-sm leading-7 my-3 space-y-2 list-decimal pl-5 marker:text-yellow-500 marker:font-bold">{children}</ol>;
}

export function Kbd({ children }) {
  return <kbd className="px-1.5 py-0.5 text-[11px] rounded font-mono" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>{children}</kbd>;
}

export function Code({ children }) {
  return <code className="px-1.5 py-0.5 text-[12px] rounded font-mono text-yellow-300" style={{ background: "rgba(255,215,0,0.08)" }}>{children}</code>;
}

export function Hr() { return <hr className="my-8 border-white/5" />; }

export function Table({ head, rows }) {
  return (
    <div className="my-4 overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
      <table className="dense-table w-full">
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="text-sm">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
