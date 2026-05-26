import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { LOGO_URL, LOGIN_BG } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDiscord = async () => {
    setLoading(true);
    try {
      const redirect = `${window.location.origin}/auth/discord/callback`;
      const { data } = await api.get(`/auth/discord/url?redirect_uri=${encodeURIComponent(redirect)}`);
      window.location.href = data.url;
    } catch (e) {
      toast.error("Discord OAuth non configuré. Utilisation du mode dev.");
      setLoading(false);
    }
  };

  const handleDev = async (role) => {
    setLoading(true);
    try {
      const id = role === "super_admin" ? "1182446175169822803" : `dev_${Date.now()}`;
      const { data } = await api.post("/auth/dev-login", {
        discord_id: id,
        username: role === "super_admin" ? "Founder" : `Dev_${role}`,
        role,
      });
      login(data.token, data.user);
      toast.success(`Bienvenue ${data.user.username}`);
      navigate("/servers");
    } catch (e) {
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" data-testid="login-page">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-60"
        style={{ backgroundImage: `url(${LOGIN_BG})` }}
      />
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.92) 75%)" }} />

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        <div className="glass-strong rounded-3xl p-10 text-center" data-testid="login-card">
          <img src={LOGO_URL} alt="BStudio" className="w-24 h-24 mx-auto mb-6 rounded-2xl object-cover gold-glow" data-testid="login-logo" />
          <h1 className="text-3xl font-black gold-text mb-1" style={{ fontFamily: "Outfit" }}>BStudio Panel</h1>
          <p className="text-neutral-400 text-sm mb-8">Connectez-vous pour accéder au panel</p>

          <button
            onClick={handleDiscord}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-semibold transition-all hover:translate-y-[-1px]"
            style={{ background: "#5865F2", color: "white" }}
            data-testid="login-discord-button"
          >
            <svg width="22" height="16" viewBox="0 0 24 18" fill="currentColor"><path d="M20.317 1.493A19.79 19.79 0 0016.558.213a.074.074 0 00-.079.037c-.34.6-.715 1.388-.977 2.005a18.34 18.34 0 00-5.487 0 12.7 12.7 0 00-.992-2.005.077.077 0 00-.078-.037A19.736 19.736 0 003.683 1.493a.07.07 0 00-.032.027C.533 6.107-.32 10.575.099 14.984a.082.082 0 00.031.056 19.9 19.9 0 005.993 3.029.077.077 0 00.084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 00-.041-.105 13.06 13.06 0 01-1.872-.892.077.077 0 01-.008-.128 9.62 9.62 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.009c.12.099.245.198.372.292a.077.077 0 01-.006.128 12.298 12.298 0 01-1.873.891.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.84 19.84 0 006.002-3.03.077.077 0 00.031-.054c.5-5.094-.838-9.522-3.549-13.464a.061.061 0 00-.031-.029z"/></svg>
            {loading ? "Redirection..." : "Se connecter avec Discord"}
          </button>

          <div className="mt-6 pt-6 border-t border-white/5">
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-3">Mode développement</div>
            <div className="flex gap-2">
              <button onClick={() => handleDev("super_admin")} disabled={loading} className="btn-gold flex-1" data-testid="login-dev-superadmin">
                Super Admin
              </button>
              <button onClick={() => handleDev("owner")} disabled={loading} className="btn-ghost flex-1" data-testid="login-dev-owner">
                Owner
              </button>
            </div>
          </div>

          <p className="text-[11px] text-neutral-600 mt-6">
            Connectez-vous avec votre compte Discord pour accéder au panel
          </p>
        </div>

        <div className="text-center text-neutral-700 text-xs mt-6">
          © 2026 BStudio · Ultimate FiveM Control Panel
        </div>
      </div>
    </div>
  );
}
