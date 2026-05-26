// Wiki documentation article registry.
// Each article: { slug, title, description, component, headings: [{ id, label }] }
import { Home, Rocket, Shield, Gamepad2, Radio, ShoppingBag, BarChart3, Users, Bot, Settings, Code2, Server as ServerIcon, HelpCircle } from "lucide-react";

import Presentation from "./articles/Presentation";
import Features from "./articles/Features";
import Architecture from "./articles/Architecture";
import InstallPanel from "./articles/InstallPanel";
import InstallVps from "./articles/InstallVps";
import EnvVars from "./articles/EnvVars";
import FirstRun from "./articles/FirstRun";
import DiscordOAuth from "./articles/DiscordOAuth";
import ApiTokens from "./articles/ApiTokens";
import IpWhitelist from "./articles/IpWhitelist";
import Licenses from "./articles/Licenses";
import FivemInstall from "./articles/FivemInstall";
import FivemConfig from "./articles/FivemConfig";
import FivemExports from "./articles/FivemExports";
import ApiRoutes from "./articles/ApiRoutes";
import ApiAuth from "./articles/ApiAuth";
import Websocket from "./articles/Websocket";
import Webhooks from "./articles/Webhooks";
import ShopSetup from "./articles/ShopSetup";
import LogsRealtime from "./articles/LogsRealtime";
import DiscordBot from "./articles/DiscordBot";
import DeployRailway from "./articles/DeployRailway";
import DeployVps from "./articles/DeployVps";
import DeployNginx from "./articles/DeployNginx";
import Faq from "./articles/Faq";
import ConfigLive from "./articles/ConfigLive";
import GuideCreatePanel from "./articles/GuideCreatePanel";

export const CATEGORIES = [
  {
    id: "home",
    label: "Accueil",
    icon: Home,
    items: [
      { slug: "presentation", title: "Présentation", component: Presentation },
      { slug: "features", title: "Fonctionnalités", component: Features },
      { slug: "architecture", title: "Architecture", component: Architecture },
    ],
  },
  {
    id: "start",
    label: "Bien démarrer",
    icon: Rocket,
    items: [
      { slug: "install-panel", title: "Installation du panel", component: InstallPanel },
      { slug: "install-vps", title: "Installation VPS Ubuntu", component: InstallVps },
      { slug: "env-vars", title: "Variables .env", component: EnvVars },
      { slug: "first-run", title: "Premier lancement", component: FirstRun },
      { slug: "create-panel", title: "🪄 Guide : créer son panel de logs", component: GuideCreatePanel },
    ],
  },
  {
    id: "security",
    label: "Auth & Sécurité",
    icon: Shield,
    items: [
      { slug: "discord-oauth", title: "Discord OAuth2", component: DiscordOAuth },
      { slug: "api-tokens", title: "API Tokens & Secret Keys", component: ApiTokens },
      { slug: "licenses", title: "Système de licences", component: Licenses },
      { slug: "ip-whitelist", title: "IP Whitelist", component: IpWhitelist },
    ],
  },
  {
    id: "fivem",
    label: "FiveM",
    icon: Gamepad2,
    items: [
      { slug: "fivem-install", title: "Installer bstudio_api", component: FivemInstall },
      { slug: "fivem-config", title: "Configuration ressource", component: FivemConfig },
      { slug: "fivem-exports", title: "Exports Lua disponibles", component: FivemExports },
    ],
  },
  {
    id: "api",
    label: "API",
    icon: Radio,
    items: [
      { slug: "api-routes", title: "Routes API", component: ApiRoutes },
      { slug: "api-auth", title: "Auth Bearer + X-API-Token", component: ApiAuth },
      { slug: "websocket", title: "WebSocket Socket.IO", component: Websocket },
      { slug: "webhooks", title: "Webhooks Discord", component: Webhooks },
    ],
  },
  {
    id: "shop",
    label: "Boutique",
    icon: ShoppingBag,
    items: [
      { slug: "shop-setup", title: "Configuration boutique", component: ShopSetup },
    ],
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: BarChart3,
    items: [
      { slug: "logs-realtime", title: "Logs temps réel", component: LogsRealtime },
      { slug: "config-live", title: "Configuration live", component: ConfigLive },
    ],
  },
  {
    id: "discord",
    label: "Discord",
    icon: Bot,
    items: [
      { slug: "discord-bot", title: "Bot Discord", component: DiscordBot },
    ],
  },
  {
    id: "deploy",
    label: "Déploiement",
    icon: ServerIcon,
    items: [
      { slug: "deploy-railway", title: "Railway", component: DeployRailway },
      { slug: "deploy-vps", title: "VPS Ubuntu", component: DeployVps },
      { slug: "deploy-nginx", title: "Nginx + SSL", component: DeployNginx },
    ],
  },
  {
    id: "faq",
    label: "FAQ & Erreurs",
    icon: HelpCircle,
    items: [
      { slug: "faq", title: "Questions fréquentes", component: Faq },
    ],
  },
];

export function findArticle(slug) {
  for (const cat of CATEGORIES) {
    for (const it of cat.items) if (it.slug === slug) return { ...it, category: cat };
  }
  return null;
}

export function allArticles() {
  const out = [];
  for (const cat of CATEGORIES) for (const it of cat.items) out.push({ ...it, category: cat });
  return out;
}
