/**
 * BStudio Discord Bot
 * - Listens to BStudio Panel WebSocket for real-time logs and pushes them to a Discord channel
 * - Slash commands: /serverstatus, /logs, /ipreset, /shop, /ban
 */
require("dotenv").config();
const { Client, GatewayIntentBits, EmbedBuilder, Events, REST, Routes, SlashCommandBuilder } = require("discord.js");
const axios = require("axios");
const { io } = require("socket.io-client");

const {
  DISCORD_BOT_TOKEN,
  DISCORD_CLIENT_ID,
  DISCORD_GUILD_ID,
  DISCORD_LOG_CHANNEL_ID,
  BSTUDIO_API_TOKEN,
  BSTUDIO_SERVER_ID,
} = process.env;

// Resolve API base URL: explicit > derived from PANEL_URL > empty
const BSTUDIO_API_URL = (
  process.env.BSTUDIO_API_URL ||
  (process.env.PANEL_URL ? `${process.env.PANEL_URL.replace(/\/$/, "")}/api` : "")
);

if (!DISCORD_BOT_TOKEN) {
  console.error("❌ DISCORD_BOT_TOKEN missing in .env");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
});

const api = axios.create({
  baseURL: BSTUDIO_API_URL,
  headers: { "X-API-Token": BSTUDIO_API_TOKEN },
});

// ─── Slash Commands ────────────────────────────────────────────────────────
const commands = [
  new SlashCommandBuilder().setName("serverstatus").setDescription("Show BStudio server status"),
  new SlashCommandBuilder().setName("shop").setDescription("Display shop catalog"),
  new SlashCommandBuilder().setName("logs").setDescription("Get latest logs")
    .addStringOption((o) => o.setName("category").setDescription("Log category").setRequired(false)),
  new SlashCommandBuilder().setName("ipreset").setDescription("Request an IP reset")
    .addStringOption((o) => o.setName("ip").setDescription("New IP").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason").setRequired(false)),
  new SlashCommandBuilder().setName("ban").setDescription("Issue a ban")
    .addStringOption((o) => o.setName("target").setDescription("license/discord/steam id").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason").setRequired(true))
    .addIntegerOption((o) => o.setName("hours").setDescription("Duration in hours (omit = permanent)").setRequired(false)),
].map((c) => c.toJSON());

async function registerCommands() {
  if (!DISCORD_CLIENT_ID) return console.warn("DISCORD_CLIENT_ID missing, skipping slash registration");
  const rest = new REST({ version: "10" }).setToken(DISCORD_BOT_TOKEN);
  try {
    const route = DISCORD_GUILD_ID
      ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID)
      : Routes.applicationCommands(DISCORD_CLIENT_ID);
    await rest.put(route, { body: commands });
    console.log("✅ Slash commands registered");
  } catch (e) {
    console.error("Failed to register commands:", e.message);
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function levelColor(level) {
  return { info: 0x38bdf8, success: 0x10b981, warning: 0xf59e0b, danger: 0xef4444 }[level] || 0xffd700;
}

function logEmbed(entry) {
  return new EmbedBuilder()
    .setColor(levelColor(entry.level))
    .setAuthor({ name: `BStudio · ${entry.category.toUpperCase()}` })
    .setDescription(`\`\`\`\n${entry.message}\n\`\`\``)
    .addFields(
      { name: "Actor", value: entry.actor || "system", inline: true },
      { name: "Level", value: entry.level || "info", inline: true },
    )
    .setTimestamp(new Date(entry.timestamp));
}

// ─── Interactions ──────────────────────────────────────────────────────────
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === "serverstatus") {
      await interaction.deferReply();
      const { data } = await api.get(`/health`).catch(() => ({ data: { status: "error" } }));
      await interaction.editReply(`🔌 BStudio API: **${data.status}** · DB: ${data.db || "?"}`);
    } else if (interaction.commandName === "shop") {
      await interaction.deferReply();
      const { data } = await api.get("/fivem/shop");
      const lines = (data.products || []).slice(0, 10).map((p) => `• **${p.name}** — ${p.price.toFixed(2)}€${p.badge ? ` [${p.badge}]` : ""}`);
      await interaction.editReply(lines.join("\n") || "Boutique vide");
    } else if (interaction.commandName === "logs") {
      // logs endpoint needs JWT, not API token — keep simple
      await interaction.reply({ content: "Use the panel for filtered logs.", ephemeral: true });
    } else if (interaction.commandName === "ipreset") {
      await interaction.reply({ content: "IP reset must be requested from the panel by an authenticated user.", ephemeral: true });
    } else if (interaction.commandName === "ban") {
      await interaction.reply({ content: "Ban via slash command requires panel auth integration. See /admin in the panel.", ephemeral: true });
    }
  } catch (e) {
    if (interaction.deferred) await interaction.editReply(`Error: ${e.message}`);
    else await interaction.reply({ content: `Error: ${e.message}`, ephemeral: true });
  }
});

// ─── Realtime log streaming ────────────────────────────────────────────────
function startRealtime() {
  if (!BSTUDIO_API_URL || !BSTUDIO_SERVER_ID) {
    console.warn("Realtime disabled (BSTUDIO_API_URL/SERVER_ID missing)");
    return;
  }
  const base = BSTUDIO_API_URL.replace(/\/api\/?$/, "");
  const socket = io(base, { path: "/api/socket.io", transports: ["websocket", "polling"] });
  socket.on("connect", () => {
    console.log("🔗 Connected to BStudio realtime");
    socket.emit("join_server", { server_id: BSTUDIO_SERVER_ID });
  });
  socket.on("log", async (entry) => {
    if (!DISCORD_LOG_CHANNEL_ID) return;
    if (entry.server_id !== BSTUDIO_SERVER_ID) return;
    // Filter: only push security / staff / ban / anticheat / shop events
    const important = ["security", "staff", "ban", "anticheat", "shop", "warn", "kick"];
    if (!important.includes(entry.category)) return;
    const ch = await client.channels.fetch(DISCORD_LOG_CHANNEL_ID).catch(() => null);
    if (ch && ch.isTextBased()) ch.send({ embeds: [logEmbed(entry)] });
  });
  socket.on("disconnect", () => console.log("⚠ Realtime disconnected"));
}

client.once(Events.ClientReady, async (c) => {
  console.log(`🤖 BStudio bot online as ${c.user.tag}`);
  await registerCommands();
  startRealtime();
});

client.login(DISCORD_BOT_TOKEN);
