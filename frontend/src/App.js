import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./lib/auth";

import LoginPage from "./pages/Login";
import DiscordCallback from "./pages/DiscordCallback";
import ServersList from "./pages/ServersList";

import Overview from "./pages/server/Overview";
import Logs from "./pages/server/Logs";
import Console from "./pages/server/Console";
import Players from "./pages/server/Players";
import Bans from "./pages/server/Bans";
import Scripts from "./pages/server/Scripts";
import Shop from "./pages/server/Shop";
import Configuration from "./pages/server/Configuration";
import Multistream from "./pages/server/Multistream";
import Lookup from "./pages/server/Lookup";
import ServerMap from "./pages/server/Map";

import Analytics from "./pages/admin/Analytics";
import Clients from "./pages/admin/Clients";
import IpResets from "./pages/admin/IpResets";
import Audit from "./pages/admin/Audit";

import DocsHome from "./pages/docs/DocsHome";
import DocsArticle from "./pages/docs/DocsArticle";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" theme="dark" toastOptions={{ style: { background: "#0a0a0a", border: "1px solid rgba(255,215,0,0.2)", color: "#fff" } }} />
        <Routes>
          <Route path="/" element={<Navigate to="/servers" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/discord/callback" element={<DiscordCallback />} />

          <Route path="/servers" element={<ServersList />} />

          <Route path="/server/:id" element={<Navigate to="overview" replace />} />
          <Route path="/server/:id/overview" element={<Overview />} />
          <Route path="/server/:id/logs" element={<Logs />} />
          <Route path="/server/:id/console" element={<Console />} />
          <Route path="/server/:id/players" element={<Players />} />
          <Route path="/server/:id/bans" element={<Bans />} />
          <Route path="/server/:id/scripts" element={<Scripts />} />
          <Route path="/server/:id/shop" element={<Shop />} />
          <Route path="/server/:id/configuration" element={<Configuration />} />
          <Route path="/server/:id/configuration/shop" element={<Shop />} />
          <Route path="/server/:id/configuration/advanced" element={<Configuration />} />
          <Route path="/server/:id/multistream" element={<Multistream />} />
          <Route path="/server/:id/lookup" element={<Lookup />} />
          <Route path="/server/:id/map" element={<ServerMap />} />
          <Route path="/server/:id/team" element={<Clients />} />

          <Route path="/admin" element={<Analytics />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/admin/clients" element={<Clients />} />
          <Route path="/admin/servers" element={<ServersList />} />
          <Route path="/admin/ip-resets" element={<IpResets />} />
          <Route path="/admin/audit-logs" element={<Audit />} />

          <Route path="/docs" element={<DocsHome />} />
          <Route path="/docs/:slug" element={<DocsArticle />} />

          <Route path="*" element={<Navigate to="/servers" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
