import { NavLink, useLocation, useParams } from "react-router-dom";
import { useAuth, isAdmin } from "../../lib/auth";
import { LOGO_URL } from "../../lib/api";
import {
  Server, ShoppingBag, Users, ScrollText, Terminal, Map as MapIcon, Settings,
  Shield, Eye, Tv, Code2, LogOut, BarChart3, FileWarning, History, UsersRound, ChevronRight, BookOpen,
} from "lucide-react";

const navTop = [
  { to: "/servers", icon: Server, label: "Serveurs", testid: "sidebar-servers-link" },
  { to: "/docs", icon: BookOpen, label: "Documentation", testid: "sidebar-docs-link" },
];

const adminLinks = [
  { to: "/admin", icon: BarChart3, label: "Analytics", testid: "sidebar-admin-analytics" },
  { to: "/admin/clients", icon: UsersRound, label: "Clients", testid: "sidebar-admin-clients" },
  { to: "/admin/servers", icon: Server, label: "Tous serveurs", testid: "sidebar-admin-servers" },
  { to: "/admin/ip-resets", icon: Shield, label: "IP Resets", testid: "sidebar-admin-ipresets" },
  { to: "/admin/audit-logs", icon: History, label: "Audit Logs", testid: "sidebar-admin-audit" },
];

const serverLinks = (id) => [
  { to: `/server/${id}/overview`, icon: BarChart3, label: "Overview" },
  { to: `/server/${id}/logs`, icon: ScrollText, label: "Logs" },
  { to: `/server/${id}/players`, icon: Users, label: "Joueurs" },
  { to: `/server/${id}/console`, icon: Terminal, label: "Console" },
  { to: `/server/${id}/bans`, icon: FileWarning, label: "Bans" },
  { to: `/server/${id}/scripts`, icon: Code2, label: "Scripts" },
  { to: `/server/${id}/shop`, icon: ShoppingBag, label: "Boutique" },
  { to: `/server/${id}/configuration`, icon: Settings, label: "Configuration" },
  { to: `/server/${id}/multistream`, icon: Tv, label: "Multistream" },
  { to: `/server/${id}/lookup`, icon: Eye, label: "Lookup" },
  { to: `/server/${id}/map`, icon: MapIcon, label: "Map" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const params = useParams();
  const location = useLocation();
  const inServer = location.pathname.startsWith("/server/") && params.id;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 z-40 flex flex-col" style={{ background: "rgba(5,5,5,0.95)", backdropFilter: "blur(12px)", borderRight: "1px solid rgba(255,255,255,0.05)" }} data-testid="sidebar">
      <div className="px-5 pt-6 pb-4 flex items-center gap-3">
        <img src={LOGO_URL} alt="BStudio" className="w-10 h-10 rounded-lg object-cover gold-glow" data-testid="sidebar-logo" />
        <div>
          <div className="font-bold text-lg gold-text" style={{ fontFamily: "Outfit" }}>BStudio</div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-widest">Panel v1</div>
        </div>
      </div>

      <nav className="px-3 flex-1 overflow-y-auto pb-4 space-y-1">
        {navTop.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} data-testid={l.testid}>
            <l.icon size={16} /> {l.label}
          </NavLink>
        ))}

        {inServer && (
          <div className="mt-4">
            <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-neutral-500">Serveur</div>
            {serverLinks(params.id).map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} data-testid={`sidebar-server-${l.label.toLowerCase()}`}>
                <l.icon size={16} /> {l.label} <ChevronRight size={12} className="ml-auto opacity-30" />
              </NavLink>
            ))}
          </div>
        )}

        {isAdmin(user) && (
          <div className="mt-4">
            <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-neutral-500">Admin</div>
            {adminLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`} data-testid={l.testid}>
                <l.icon size={16} /> {l.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-white/5 p-3">
        {user && (
          <div className="flex items-center gap-3 px-2 py-2" data-testid="sidebar-profile">
            <img src={user.avatar_url} alt={user.username} className="w-8 h-8 rounded-full" />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-white truncate">{user.username}</div>
              <div className="text-[10px] gold-text uppercase tracking-widest">{user.role.replace("_", " ")}</div>
            </div>
          </div>
        )}
        <button onClick={logout} className="sidebar-link w-full mt-1" data-testid="sidebar-logout">
          <LogOut size={16} /> Déconnexion
        </button>
      </div>
    </aside>
  );
}
