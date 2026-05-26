import axios from "axios";

// Auto-detect backend URL: env var wins, else use current origin
// (works on Vercel/Railway/Nginx without rebuilding).
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
export const API_BASE = `${BACKEND_URL}/api`;
export const WS_BASE = BACKEND_URL;

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("bstudio_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e?.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== "/login" && !path.startsWith("/auth/")) {
        localStorage.removeItem("bstudio_token");
        localStorage.removeItem("bstudio_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(e);
  }
);

export default api;

export const LOGO_URL = "https://customer-assets.emergentagent.com/job_a8fabe80-a5d0-49e5-ab22-e1c480ab15b3/artifacts/z0tn3p6r_bstudio.png";
export const LOGIN_BG = "https://static.prod-images.emergentagent.com/jobs/a8fabe80-a5d0-49e5-ab22-e1c480ab15b3/images/664b02c8b468119d3ef3e7e0a6319ac5e809e6cfb1ef4384b55465c5852d5e57.png";
