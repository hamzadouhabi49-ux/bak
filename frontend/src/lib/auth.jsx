import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("bstudio_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("bstudio_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then((r) => {
        setUser(r.data.user);
        localStorage.setItem("bstudio_user", JSON.stringify(r.data.user));
      })
      .catch(() => {
        localStorage.removeItem("bstudio_token");
        localStorage.removeItem("bstudio_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (token, userObj) => {
    localStorage.setItem("bstudio_token", token);
    localStorage.setItem("bstudio_user", JSON.stringify(userObj));
    setUser(userObj);
  };

  const logout = () => {
    localStorage.removeItem("bstudio_token");
    localStorage.removeItem("bstudio_user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);

export const ROLE_LABEL = {
  super_admin: "Super Admin",
  admin_panel: "Admin Panel",
  owner: "Owner",
  manager: "Manager",
  moderator: "Moderator",
  support: "Support",
  viewer: "Viewer",
};

export const isAdmin = (u) => u && ["super_admin", "admin_panel"].includes(u.role);
