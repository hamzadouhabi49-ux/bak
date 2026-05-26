import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "sonner";

export default function DiscordCallback() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("Connexion via Discord...");

  useEffect(() => {
    const code = params.get("code");
    if (!code) {
      setMsg("Code manquant.");
      setTimeout(() => navigate("/login"), 1500);
      return;
    }
    const redirect = `${window.location.origin}/auth/discord/callback`;
    api.post("/auth/discord/callback", { code, redirect_uri: redirect })
      .then(({ data }) => {
        login(data.token, data.user);
        toast.success(`Bienvenue ${data.user.username}`);
        navigate("/servers");
      })
      .catch((e) => {
        const err = e?.response?.data?.detail || e.message;
        setMsg(`Échec OAuth: ${err}`);
        toast.error(`Échec OAuth Discord: ${err}`);
        setTimeout(() => navigate("/login"), 2500);
      });
  }, [params, login, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black" data-testid="discord-callback">
      <div className="glass-strong rounded-2xl p-8 text-center">
        <div className="shimmer rounded h-2 w-40 mx-auto mb-4" />
        <div className="text-neutral-300 text-sm">{msg}</div>
      </div>
    </div>
  );
}
