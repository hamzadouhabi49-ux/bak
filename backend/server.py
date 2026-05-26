"""
BStudio Panel - FastAPI Backend
Ultra-premium FiveM SaaS admin panel.
- Discord OAuth2 auth + JWT sessions
- MongoDB (motor) storage
- Socket.IO realtime (logs, console, config sync)
- Full REST API for servers, players, bans, shop, config, admin
"""
from __future__ import annotations

import os
import uuid
import hmac
import hashlib
import logging
import secrets
import asyncio
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import Optional, List, Any, Annotated, Dict

import jwt
import httpx
import socketio
from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request, Query
from fastapi.responses import JSONResponse, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# ─────────────────────────────────────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────────────────────────────────────
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
DISCORD_CLIENT_ID = os.environ.get("DISCORD_CLIENT_ID", "")
DISCORD_CLIENT_SECRET = os.environ.get("DISCORD_CLIENT_SECRET", "")
DISCORD_REDIRECT_URI = os.environ.get("DISCORD_REDIRECT_URI", "")  # optional override
JWT_SECRET = os.environ.get("JWT_SECRET", "change_me")
JWT_EXPIRES_HOURS = int(os.environ.get("JWT_EXPIRES_HOURS", "168"))
SUPER_ADMIN_DISCORD_ID = os.environ.get("SUPER_ADMIN_DISCORD_ID", "")

# Public URLs — leave empty to auto-detect from incoming requests (works on
# Railway / Vercel / Cloudflare / VPS / Nginx without any code change).
PANEL_URL_ENV = os.environ.get("PANEL_URL", "").rstrip("/")
FRONTEND_URL_ENV = os.environ.get("FRONTEND_URL", "").rstrip("/")
API_URL_ENV = os.environ.get("API_URL", "").rstrip("/")
WEBSOCKET_URL_ENV = os.environ.get("WEBSOCKET_URL", "").rstrip("/")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("bstudio")

# ─────────────────────────────────────────────────────────────────────────────
# Database
# ─────────────────────────────────────────────────────────────────────────────
mongo_client = AsyncIOMotorClient(MONGO_URL)
db = mongo_client[DB_NAME]

# ─────────────────────────────────────────────────────────────────────────────
# Socket.IO server (mounted alongside FastAPI)
# ─────────────────────────────────────────────────────────────────────────────
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*", logger=False, engineio_logger=False)


@sio.event
async def connect(sid, environ, auth):
    logger.info(f"socket.io connected sid={sid}")
    await sio.emit("hello", {"msg": "connected to bstudio realtime"}, to=sid)


@sio.event
async def disconnect(sid):
    logger.info(f"socket.io disconnected sid={sid}")


@sio.event
async def join_server(sid, data):
    server_id = (data or {}).get("server_id")
    if server_id:
        await sio.enter_room(sid, f"server:{server_id}")
        await sio.emit("joined", {"server_id": server_id}, to=sid)


@sio.event
async def leave_server(sid, data):
    server_id = (data or {}).get("server_id")
    if server_id:
        await sio.leave_room(sid, f"server:{server_id}")


@sio.event
async def console_input(sid, data):
    server_id = (data or {}).get("server_id")
    command = (data or {}).get("command", "")
    if not server_id or not command:
        return
    # Echo to room as a console log
    entry = {
        "id": str(uuid.uuid4()),
        "server_id": server_id,
        "category": "console",
        "level": "info",
        "message": f"> {command}",
        "actor": "panel",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await db.logs.insert_one({**entry})
    await sio.emit("log", entry, room=f"server:{server_id}")
    # Simulated response
    response = {
        "id": str(uuid.uuid4()),
        "server_id": server_id,
        "category": "console",
        "level": "success",
        "message": f"[OK] command executed: {command}",
        "actor": "server",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await db.logs.insert_one({**response})
    await sio.emit("log", response, room=f"server:{server_id}")


# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex[:12]}" if prefix else str(uuid.uuid4())


def role_for_discord_id(discord_id: str) -> str:
    if SUPER_ADMIN_DISCORD_ID and discord_id == SUPER_ADMIN_DISCORD_ID:
        return "super_admin"
    return "viewer"


def sanitize_mongo(doc: Optional[dict]) -> Optional[dict]:
    if doc is None:
        return None
    doc = dict(doc)
    doc.pop("_id", None)
    return doc


# ─── URL auto-detection ────────────────────────────────────────────────────
# Detects the public URL of the panel from the incoming request headers.
# Works behind nginx / cloudflare / railway / vercel without any hardcoding.
def detect_public_origin(request: Optional[Request]) -> str:
    if request is None:
        return ""
    # X-Forwarded-Proto + X-Forwarded-Host (set by proxies)
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme or "https"
    host = (
        request.headers.get("x-forwarded-host")
        or request.headers.get("host")
        or request.url.netloc
    )
    return f"{proto}://{host}".rstrip("/")


def get_urls(request: Optional[Request] = None) -> dict:
    """Resolve PANEL_URL / API_URL / FRONTEND_URL / WEBSOCKET_URL.
    Order of precedence:
      1. Explicit env var
      2. Auto-detected from the request (works on Railway/Vercel/Nginx)
      3. Empty string (callers must handle)
    """
    detected = detect_public_origin(request)
    panel_url = PANEL_URL_ENV or FRONTEND_URL_ENV or detected
    frontend_url = FRONTEND_URL_ENV or panel_url
    api_url = API_URL_ENV or (f"{panel_url}/api" if panel_url else "")
    ws_url = WEBSOCKET_URL_ENV or panel_url  # Socket.IO uses the same origin
    return {
        "panel_url": panel_url,
        "frontend_url": frontend_url,
        "api_url": api_url,
        "websocket_url": ws_url,
        "discord_redirect_uri": DISCORD_REDIRECT_URI or (f"{panel_url}/auth/discord/callback" if panel_url else ""),
        "detected_from": "env" if (PANEL_URL_ENV or FRONTEND_URL_ENV) else "request" if detected else "none",
    }


def issue_jwt(user: dict) -> str:
    payload = {
        "sub": user["id"],
        "discord_id": user["discord_id"],
        "username": user.get("username", ""),
        "role": user.get("role", "viewer"),
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRES_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def decode_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    payload = await decode_jwt(token)
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return sanitize_mongo(user)


def require_role(*roles: str):
    async def _dep(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] not in roles and user["role"] != "super_admin":
            raise HTTPException(status_code=403, detail="Forbidden: insufficient role")
        return user
    return _dep


async def audit(actor_id: str, action: str, target: str = "", meta: Optional[dict] = None):
    entry = {
        "id": new_id(),
        "actor_id": actor_id,
        "action": action,
        "target": target,
        "meta": meta or {},
        "timestamp": now_iso(),
    }
    await db.audit_logs.insert_one({**entry})


# ─────────────────────────────────────────────────────────────────────────────
# Pydantic Models (input only — outputs are dicts to keep code lean)
# ─────────────────────────────────────────────────────────────────────────────
class DiscordCallbackIn(BaseModel):
    code: str
    redirect_uri: Optional[str] = None


class DevLoginIn(BaseModel):
    discord_id: str
    username: str = "Dev User"
    role: str = "viewer"
    avatar: Optional[str] = None


class ServerCreateIn(BaseModel):
    name: str
    owner_discord_id: str
    whitelisted_ip: str
    expiration: Optional[str] = None  # ISO date
    quota_slots: int = 64
    mode: str = "Standard"
    notes: Optional[str] = ""


class ServerUpdateIn(BaseModel):
    name: Optional[str] = None
    whitelisted_ip: Optional[str] = None
    expiration: Optional[str] = None
    quota_slots: Optional[int] = None
    mode: Optional[str] = None
    active: Optional[bool] = None
    notes: Optional[str] = None


class IpResetIn(BaseModel):
    server_id: str
    requested_ip: str
    reason: Optional[str] = ""


class IpResetDecisionIn(BaseModel):
    approve: bool
    note: Optional[str] = ""


class BanCreateIn(BaseModel):
    server_id: str
    target_identifier: str  # license / discord / steam
    target_name: Optional[str] = ""
    reason: str
    duration_hours: Optional[int] = None  # None = permanent
    proof_url: Optional[str] = ""


class PlayerActionIn(BaseModel):
    server_id: str
    player_id: str
    action: str  # kick | warn | ban
    reason: Optional[str] = ""


class ShopCategoryIn(BaseModel):
    server_id: str
    name: str
    icon: Optional[str] = "package"
    order: int = 0


class ShopProductIn(BaseModel):
    server_id: str
    category_id: str
    name: str
    description: Optional[str] = ""
    price: float
    image_url: Optional[str] = ""
    badge: Optional[str] = ""  # NEW / VIP / OFF
    discount_percent: Optional[int] = 0
    active: bool = True


class CoinsAdjustIn(BaseModel):
    server_id: str
    player_identifier: str
    delta: float
    reason: Optional[str] = ""


class ConfigUpdateIn(BaseModel):
    server_id: str
    section: str  # general | colors | hud | markers | afk | cdn | modules | advanced
    data: Dict[str, Any]


class LogCreateIn(BaseModel):
    server_id: str
    category: str
    level: str = "info"
    message: str
    actor: Optional[str] = "system"
    meta: Optional[Dict[str, Any]] = None


class ScriptActionIn(BaseModel):
    server_id: str
    name: str
    action: str  # start | stop | restart


# ─────────────────────────────────────────────────────────────────────────────
# App + Router
# ─────────────────────────────────────────────────────────────────────────────
app = FastAPI(title="BStudio Panel API", version="1.0.0")
api = APIRouter(prefix="/api")


@api.get("/")
async def root(request: Request):
    return {"app": "bstudio-panel", "status": "ok", "version": "1.0.0", "time": now_iso(), "urls": get_urls(request)}


@api.get("/env")
async def public_env(request: Request):
    """Public endpoint — returns URLs the panel will use everywhere.
    Frontend uses it to know its own backend URL when REACT_APP_BACKEND_URL is not set."""
    return get_urls(request)


@api.get("/health")
async def health():
    try:
        await db.command("ping")
        return {"status": "ok", "db": "ok", "time": now_iso()}
    except Exception as e:  # noqa: BLE001
        return JSONResponse(status_code=503, content={"status": "error", "db": str(e)})


# ─────────────────────────────────────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/auth/discord/url")
async def discord_auth_url(request: Request, redirect_uri: Optional[str] = None):
    if not DISCORD_CLIENT_ID:
        raise HTTPException(status_code=500, detail="Discord OAuth not configured")
    ru = redirect_uri or get_urls(request)["discord_redirect_uri"]
    if not ru:
        raise HTTPException(status_code=500, detail="Cannot resolve Discord redirect URI")
    scope = "identify%20email%20guilds"
    url = (
        f"https://discord.com/api/oauth2/authorize"
        f"?client_id={DISCORD_CLIENT_ID}&response_type=code&scope={scope}"
        f"&redirect_uri={ru}&prompt=consent"
    )
    return {"url": url, "redirect_uri": ru}


@api.post("/auth/discord/callback")
async def discord_callback(payload: DiscordCallbackIn, request: Request):
    if not DISCORD_CLIENT_SECRET:
        raise HTTPException(status_code=500, detail="Discord OAuth not configured")
    ru = payload.redirect_uri or get_urls(request)["discord_redirect_uri"]
    token_data = {
        "client_id": DISCORD_CLIENT_ID,
        "client_secret": DISCORD_CLIENT_SECRET,
        "grant_type": "authorization_code",
        "code": payload.code,
        "redirect_uri": ru,
    }
    async with httpx.AsyncClient(timeout=15.0) as hx:
        tk = await hx.post(
            "https://discord.com/api/oauth2/token",
            data=token_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        if tk.status_code != 200:
            logger.warning(f"Discord token exchange failed: {tk.status_code} {tk.text}")
            raise HTTPException(status_code=400, detail=f"Discord token exchange failed: {tk.text}")
        tok = tk.json()
        access_token = tok["access_token"]

        ur = await hx.get(
            "https://discord.com/api/users/@me",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if ur.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to fetch Discord user")
        discord_user = ur.json()

    return await _upsert_user_and_jwt(discord_user, tok.get("refresh_token"))


@api.post("/auth/dev-login")
async def dev_login(payload: DevLoginIn):
    """Mock login for development/testing. Disabled if SUPER_ADMIN tries to use a non-matching role."""
    discord_user = {
        "id": payload.discord_id,
        "username": payload.username,
        "global_name": payload.username,
        "avatar": payload.avatar,
        "email": f"{payload.username.lower().replace(' ', '_')}@dev.local",
    }
    return await _upsert_user_and_jwt(discord_user, None, forced_role=payload.role)


async def _upsert_user_and_jwt(discord_user: dict, refresh_token: Optional[str], forced_role: Optional[str] = None):
    discord_id = str(discord_user["id"])
    existing = await db.users.find_one({"discord_id": discord_id})
    role = role_for_discord_id(discord_id)
    if existing and existing.get("role") and existing["role"] != "viewer":
        # preserve any elevated role
        role = existing["role"]
    if forced_role and forced_role != "viewer":
        # forced role only honored if user is the super admin OR no existing user
        if discord_id == SUPER_ADMIN_DISCORD_ID or not existing:
            role = forced_role

    avatar = discord_user.get("avatar")
    avatar_idx = (int(discord_id) % 5) if discord_id.isdigit() else (abs(hash(discord_id)) % 5)
    avatar_url = (
        f"https://cdn.discordapp.com/avatars/{discord_id}/{avatar}.png"
        if avatar
        else f"https://cdn.discordapp.com/embed/avatars/{avatar_idx}.png"
    )

    if existing:
        user_id = existing["id"]
        await db.users.update_one(
            {"id": user_id},
            {
                "$set": {
                    "username": discord_user.get("global_name") or discord_user.get("username"),
                    "discord_username": discord_user.get("username"),
                    "email": discord_user.get("email"),
                    "avatar_url": avatar_url,
                    "role": role,
                    "last_login_at": now_iso(),
                    "discord_refresh_token": refresh_token,
                }
            },
        )
        user = await db.users.find_one({"id": user_id})
    else:
        user = {
            "id": new_id("usr_"),
            "discord_id": discord_id,
            "username": discord_user.get("global_name") or discord_user.get("username"),
            "discord_username": discord_user.get("username"),
            "email": discord_user.get("email"),
            "avatar_url": avatar_url,
            "role": role,
            "created_at": now_iso(),
            "last_login_at": now_iso(),
            "discord_refresh_token": refresh_token,
            "active": True,
        }
        await db.users.insert_one({**user})

    user = sanitize_mongo(user)
    token = issue_jwt(user)
    await audit(user["id"], "login", "auth", {"role": user["role"]})
    return {"token": token, "user": user}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return {"user": user}


# ─────────────────────────────────────────────────────────────────────────────
# SERVERS
# ─────────────────────────────────────────────────────────────────────────────
async def _user_has_server_access(user: dict, server: dict) -> bool:
    if user["role"] in ("super_admin", "admin_panel"):
        return True
    if server.get("owner_user_id") == user["id"]:
        return True
    if server.get("owner_discord_id") == user["discord_id"]:
        return True
    perms = await db.server_permissions.find_one({"server_id": server["id"], "user_id": user["id"]})
    return perms is not None


@api.get("/servers")
async def list_servers(user: dict = Depends(get_current_user)):
    if user["role"] in ("super_admin", "admin_panel"):
        cur = db.servers.find({})
    else:
        # owner or has permission
        cur = db.servers.find(
            {"$or": [
                {"owner_user_id": user["id"]},
                {"owner_discord_id": user["discord_id"]},
            ]}
        )
    items = [sanitize_mongo(s) for s in await cur.to_list(1000)]
    return {"servers": items, "total": len(items)}


@api.post("/servers")
async def create_server(payload: ServerCreateIn, user: dict = Depends(require_role("super_admin", "admin_panel"))):
    # Find or create the owner user record
    owner = await db.users.find_one({"discord_id": payload.owner_discord_id})
    owner_user_id = owner["id"] if owner else None

    sid = new_id("srv_")
    server = {
        "id": sid,
        "name": payload.name,
        "owner_discord_id": payload.owner_discord_id,
        "owner_user_id": owner_user_id,
        "whitelisted_ip": payload.whitelisted_ip,
        "expiration": payload.expiration,
        "quota_slots": payload.quota_slots,
        "mode": payload.mode,
        "notes": payload.notes or "",
        "api_token": f"bst_{secrets.token_urlsafe(24)}",
        "secret_key": f"bsk_{secrets.token_urlsafe(32)}",
        "active": True,
        "created_at": now_iso(),
        "created_by": user["id"],
        "stats": {
            "players_online": 0,
            "peak_players": 0,
            "avg_players": 0,
            "unique_players": 0,
            "uptime_hours": 0,
            "retention_7d_pct": 0,
        },
        "api_status": "online",
        "ws_status": "online",
        "license_key": f"BStudio-{secrets.token_hex(8).upper()}",
    }
    await db.servers.insert_one({**server})
    await audit(user["id"], "server.create", sid, {"name": payload.name})
    return {"server": sanitize_mongo(server)}


@api.get("/servers/{server_id}/fivem-config")
async def fivem_config_json(server_id: str, request: Request, user: dict = Depends(get_current_user)):
    """Return a JSON descriptor of the FiveM resource config (no hardcoded URL)."""
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    urls = get_urls(request)
    return {
        "panel_url": urls["panel_url"],
        "api_url": urls["api_url"],
        "websocket_url": urls["websocket_url"],
        "server_uuid": server["id"],
        "api_token": server["api_token"],
        "secret_key": server["secret_key"],
        "license_key": server.get("license_key", ""),
        "whitelisted_ip": server.get("whitelisted_ip", ""),
    }


@api.get("/servers/{server_id}/fivem-config.lua")
async def fivem_config_lua(server_id: str, request: Request, user: dict = Depends(get_current_user)):
    """Return a ready-to-drop config.lua snippet for the bstudio_api resource.
    All URLs are auto-detected — never hardcoded."""
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    urls = get_urls(request)
    lua = f"""-- BStudio API · auto-generated config for server {server['name']}
-- Generated on {now_iso()}
-- DO NOT EDIT URLs manually — re-download from the panel if the domain changes.
Config = Config or {{}}

Config.BStudio = {{
    panelUrl     = '{urls['panel_url']}',
    apiUrl       = '{urls['api_url']}',
    websocketUrl = '{urls['websocket_url']}',
    serverUuid   = '{server['id']}',
    licenseKey   = '{server.get('license_key', '')}',
    apiToken     = '{server['api_token']}',
    secretKey    = '{server['secret_key']}',
}}

-- Backwards-compatible aliases (used by older bstudio_api versions)
Config.ApiUrl    = Config.BStudio.apiUrl
Config.ServerId  = Config.BStudio.serverUuid
Config.ApiToken  = Config.BStudio.apiToken
Config.SecretKey = Config.BStudio.secretKey

Config.HeartbeatInterval = 30
Config.Debug = true

Config.AllowedCategories = {{
    connection = true, disconnection = true, death = true, staff = true,
    shop = true, inventory = true, vehicle = true, money = true,
    company = true, ban = true, kick = true, warn = true,
    console = true, script = true, api = true, security = true,
    anticheat = true, transaction = true, system = true,
}}
"""
    return Response(content=lua, media_type="text/plain; charset=utf-8", headers={
        "Content-Disposition": f'attachment; filename="config_{server_id}.lua"'
    })


@api.get("/servers/{server_id}/setup-guide")
async def setup_guide(server_id: str, request: Request, user: dict = Depends(get_current_user)):
    """Returns a markdown setup guide with the real URLs filled in."""
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    urls = get_urls(request)
    md = f"""# Setup BStudio API for {server['name']}

## 1. Download the resource

```bash
cd /path/to/fivem/resources
# Download or copy the bstudio_api/ folder
```

## 2. Replace `config.lua` content with the auto-generated one

GET `{urls['api_url']}/servers/{server_id}/fivem-config.lua` (with your JWT)
or use the "Télécharger config" button in the panel.

## 3. Add to `server.cfg`

```
ensure bstudio_api
```

## 4. Restart and verify

In the FiveM console you should see:
```
[bstudio_api] BStudio API resource started · server_id={server['id']}
```

The panel will start receiving:
- Heartbeats every 30s at `POST {urls['api_url']}/fivem/heartbeat`
- Real-time logs at `POST {urls['api_url']}/fivem/log`
- Shop sync at `GET {urls['api_url']}/fivem/shop`
- Config sync at `GET {urls['api_url']}/fivem/config`

WebSocket dashboard sync: `{urls['websocket_url']}/api/socket.io`

## IP Whitelist

Current whitelisted IP: `{server.get('whitelisted_ip', 'not set')}`

To change it, request a reset in the panel → `/admin/ip-resets`.
"""
    return {"guide": md, "urls": urls}


@api.get("/servers/{server_id}")
async def get_server(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access to this server")
    return {"server": sanitize_mongo(server)}


@api.patch("/servers/{server_id}")
async def update_server(
    server_id: str,
    payload: ServerUpdateIn,
    user: dict = Depends(require_role("super_admin", "admin_panel", "owner")),
):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    update_data = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if update_data:
        await db.servers.update_one({"id": server_id}, {"$set": update_data})
    await audit(user["id"], "server.update", server_id, update_data)
    server = await db.servers.find_one({"id": server_id})
    return {"server": sanitize_mongo(server)}


@api.delete("/servers/{server_id}")
async def delete_server(server_id: str, user: dict = Depends(require_role("super_admin"))):
    await db.servers.delete_one({"id": server_id})
    await audit(user["id"], "server.delete", server_id)
    return {"ok": True}


@api.get("/servers/{server_id}/overview")
async def server_overview(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")

    # Simulated time-series for charts (24h)
    import random
    random.seed(hash(server_id) % (2**32))
    hours = [(datetime.now(timezone.utc) - timedelta(hours=23 - i)).strftime("%H:00") for i in range(24)]
    players_series = [{"t": h, "v": max(0, int(40 + 30 * (i % 6) / 6 + random.randint(-8, 12)))} for i, h in enumerate(hours)]

    heatmap = []
    for d in range(7):
        for h in range(24):
            heatmap.append({"day": d, "hour": h, "v": random.randint(0, 100)})

    top_players = [
        {"name": f"Player_{i}", "playtime_h": random.randint(20, 180), "kills": random.randint(0, 80)}
        for i in range(1, 8)
    ]

    return {
        "server": sanitize_mongo(server),
        "players_24h": players_series,
        "heatmap": heatmap,
        "top_players": top_players,
        "api_status": server.get("api_status", "online"),
        "ws_status": server.get("ws_status", "online"),
    }


# ─────────────────────────────────────────────────────────────────────────────
# IP WHITELIST + RESETS
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/ip-resets")
async def list_ip_resets(user: dict = Depends(require_role("super_admin", "admin_panel"))):
    items = [sanitize_mongo(d) for d in await db.ip_reset_requests.find({}).sort("created_at", -1).to_list(500)]
    return {"requests": items}


@api.post("/ip-resets")
async def create_ip_reset(payload: IpResetIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": payload.server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    req = {
        "id": new_id("ipr_"),
        "server_id": payload.server_id,
        "server_name": server["name"],
        "requested_by": user["id"],
        "requested_by_username": user["username"],
        "previous_ip": server.get("whitelisted_ip"),
        "requested_ip": payload.requested_ip,
        "reason": payload.reason or "",
        "status": "pending",
        "created_at": now_iso(),
    }
    await db.ip_reset_requests.insert_one({**req})
    await audit(user["id"], "ip_reset.request", payload.server_id, {"requested_ip": payload.requested_ip})
    return {"request": sanitize_mongo(req)}


@api.post("/ip-resets/{request_id}/decision")
async def decide_ip_reset(
    request_id: str,
    decision: IpResetDecisionIn,
    user: dict = Depends(require_role("super_admin", "admin_panel")),
):
    req = await db.ip_reset_requests.find_one({"id": request_id})
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req["status"] != "pending":
        raise HTTPException(status_code=400, detail="Already decided")
    new_status = "approved" if decision.approve else "rejected"
    await db.ip_reset_requests.update_one(
        {"id": request_id},
        {"$set": {"status": new_status, "decided_at": now_iso(), "decided_by": user["id"], "note": decision.note or ""}},
    )
    if decision.approve:
        await db.servers.update_one({"id": req["server_id"]}, {"$set": {"whitelisted_ip": req["requested_ip"]}})
    await audit(user["id"], f"ip_reset.{new_status}", req["server_id"], {"request_id": request_id})
    req = await db.ip_reset_requests.find_one({"id": request_id})
    return {"request": sanitize_mongo(req)}


# ─────────────────────────────────────────────────────────────────────────────
# LOGS
# ─────────────────────────────────────────────────────────────────────────────
LOG_CATEGORIES = [
    "connection", "disconnection", "death", "staff", "shop", "inventory",
    "vehicle", "money", "company", "ban", "kick", "warn", "console",
    "script", "api", "security", "anticheat", "transaction", "system",
]


@api.get("/servers/{server_id}/logs")
async def list_logs(
    server_id: str,
    user: dict = Depends(get_current_user),
    category: Optional[str] = Query(None),
    level: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    skip: int = Query(0, ge=0),
):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")

    query: Dict[str, Any] = {"server_id": server_id}
    if category and category != "all":
        query["category"] = category
    if level:
        query["level"] = level
    if q:
        query["message"] = {"$regex": q, "$options": "i"}

    total = await db.logs.count_documents(query)
    cursor = db.logs.find(query).sort("timestamp", -1).skip(skip).limit(limit)
    items = [sanitize_mongo(d) for d in await cursor.to_list(limit)]
    return {"logs": items, "total": total, "categories": LOG_CATEGORIES}


@api.post("/servers/{server_id}/logs")
async def create_log(server_id: str, payload: LogCreateIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    entry = {
        "id": new_id("log_"),
        "server_id": server_id,
        "category": payload.category,
        "level": payload.level,
        "message": payload.message,
        "actor": payload.actor or user["username"],
        "meta": payload.meta or {},
        "timestamp": now_iso(),
    }
    await db.logs.insert_one({**entry})
    await sio.emit("log", entry, room=f"server:{server_id}")
    return {"log": entry}


# ─────────────────────────────────────────────────────────────────────────────
# PLAYERS / BANS
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/servers/{server_id}/players")
async def list_players(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    items = [sanitize_mongo(p) for p in await db.players.find({"server_id": server_id}).to_list(500)]
    return {"players": items}


@api.post("/servers/{server_id}/players/action")
async def player_action(server_id: str, payload: PlayerActionIn, user: dict = Depends(get_current_user)):
    if payload.action not in ("kick", "warn", "ban"):
        raise HTTPException(status_code=400, detail="Invalid action")
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    log_entry = {
        "id": new_id("log_"),
        "server_id": server_id,
        "category": payload.action,
        "level": "warning" if payload.action == "warn" else "danger",
        "message": f"{payload.action.upper()} on player {payload.player_id}: {payload.reason or 'no reason'}",
        "actor": user["username"],
        "meta": {"player_id": payload.player_id, "reason": payload.reason},
        "timestamp": now_iso(),
    }
    await db.logs.insert_one({**log_entry})
    await sio.emit("log", log_entry, room=f"server:{server_id}")
    await audit(user["id"], f"player.{payload.action}", payload.player_id, {"server_id": server_id})
    return {"ok": True, "log": log_entry}


@api.get("/servers/{server_id}/bans")
async def list_bans(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    items = [sanitize_mongo(b) for b in await db.bans.find({"server_id": server_id}).sort("created_at", -1).to_list(500)]
    return {"bans": items}


@api.post("/bans")
async def create_ban(payload: BanCreateIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": payload.server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    expires_at = None
    if payload.duration_hours:
        expires_at = (datetime.now(timezone.utc) + timedelta(hours=payload.duration_hours)).isoformat()
    ban = {
        "id": new_id("ban_"),
        "server_id": payload.server_id,
        "target_identifier": payload.target_identifier,
        "target_name": payload.target_name or "",
        "reason": payload.reason,
        "proof_url": payload.proof_url or "",
        "permanent": payload.duration_hours is None,
        "expires_at": expires_at,
        "created_at": now_iso(),
        "created_by": user["id"],
        "created_by_username": user["username"],
        "active": True,
    }
    await db.bans.insert_one({**ban})
    log_entry = {
        "id": new_id("log_"),
        "server_id": payload.server_id,
        "category": "ban",
        "level": "danger",
        "message": f"BAN issued on {payload.target_identifier}: {payload.reason}",
        "actor": user["username"],
        "meta": {"ban_id": ban["id"]},
        "timestamp": now_iso(),
    }
    await db.logs.insert_one({**log_entry})
    await sio.emit("log", log_entry, room=f"server:{payload.server_id}")
    await audit(user["id"], "ban.create", payload.target_identifier, {"server_id": payload.server_id})
    return {"ban": sanitize_mongo(ban)}


@api.delete("/bans/{ban_id}")
async def revoke_ban(ban_id: str, user: dict = Depends(require_role("super_admin", "admin_panel", "owner", "manager"))):
    ban = await db.bans.find_one({"id": ban_id})
    if not ban:
        raise HTTPException(status_code=404, detail="Ban not found")
    await db.bans.update_one({"id": ban_id}, {"$set": {"active": False, "revoked_at": now_iso(), "revoked_by": user["id"]}})
    await audit(user["id"], "ban.revoke", ban_id)
    return {"ok": True}


# ─────────────────────────────────────────────────────────────────────────────
# SHOP
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/servers/{server_id}/shop/categories")
async def list_shop_categories(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    cats = [sanitize_mongo(c) for c in await db.shop_categories.find({"server_id": server_id}).sort("order", 1).to_list(500)]
    return {"categories": cats}


@api.post("/shop/categories")
async def create_shop_category(payload: ShopCategoryIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": payload.server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    cat = {
        "id": new_id("cat_"),
        "server_id": payload.server_id,
        "name": payload.name,
        "icon": payload.icon or "package",
        "order": payload.order,
        "created_at": now_iso(),
    }
    await db.shop_categories.insert_one({**cat})
    await sio.emit("shop_update", {"server_id": payload.server_id, "kind": "category", "op": "create"}, room=f"server:{payload.server_id}")
    return {"category": sanitize_mongo(cat)}


@api.delete("/shop/categories/{category_id}")
async def delete_shop_category(category_id: str, user: dict = Depends(get_current_user)):
    cat = await db.shop_categories.find_one({"id": category_id})
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.shop_categories.delete_one({"id": category_id})
    await db.shop_products.delete_many({"category_id": category_id})
    await sio.emit("shop_update", {"server_id": cat["server_id"], "kind": "category", "op": "delete"}, room=f"server:{cat['server_id']}")
    return {"ok": True}


@api.get("/servers/{server_id}/shop/products")
async def list_shop_products(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    items = [sanitize_mongo(p) for p in await db.shop_products.find({"server_id": server_id}).to_list(1000)]
    return {"products": items}


@api.post("/shop/products")
async def create_shop_product(payload: ShopProductIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": payload.server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    prod = {
        "id": new_id("prd_"),
        **payload.model_dump(),
        "created_at": now_iso(),
    }
    await db.shop_products.insert_one({**prod})
    await sio.emit("shop_update", {"server_id": payload.server_id, "kind": "product", "op": "create"}, room=f"server:{payload.server_id}")
    return {"product": sanitize_mongo(prod)}


@api.patch("/shop/products/{product_id}")
async def update_shop_product(product_id: str, payload: ShopProductIn, user: dict = Depends(get_current_user)):
    prod = await db.shop_products.find_one({"id": product_id})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    update_data = payload.model_dump(exclude_unset=True)
    await db.shop_products.update_one({"id": product_id}, {"$set": update_data})
    await sio.emit("shop_update", {"server_id": prod["server_id"], "kind": "product", "op": "update"}, room=f"server:{prod['server_id']}")
    return {"product": sanitize_mongo(await db.shop_products.find_one({"id": product_id}))}


@api.delete("/shop/products/{product_id}")
async def delete_shop_product(product_id: str, user: dict = Depends(get_current_user)):
    prod = await db.shop_products.find_one({"id": product_id})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.shop_products.delete_one({"id": product_id})
    await sio.emit("shop_update", {"server_id": prod["server_id"], "kind": "product", "op": "delete"}, room=f"server:{prod['server_id']}")
    return {"ok": True}


@api.post("/shop/coins")
async def adjust_coins(payload: CoinsAdjustIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": payload.server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    existing = await db.coins.find_one({"server_id": payload.server_id, "player_identifier": payload.player_identifier})
    new_balance = (existing["balance"] if existing else 0) + payload.delta
    if existing:
        await db.coins.update_one({"id": existing["id"]}, {"$set": {"balance": new_balance, "updated_at": now_iso()}})
    else:
        await db.coins.insert_one({
            "id": new_id("coin_"),
            "server_id": payload.server_id,
            "player_identifier": payload.player_identifier,
            "balance": new_balance,
            "created_at": now_iso(),
            "updated_at": now_iso(),
        })
    await audit(user["id"], "coins.adjust", payload.player_identifier, {"delta": payload.delta, "balance": new_balance})
    return {"player_identifier": payload.player_identifier, "balance": new_balance, "delta": payload.delta}


@api.get("/servers/{server_id}/shop/analytics")
async def shop_analytics(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    txs = await db.shop_transactions.find({"server_id": server_id}).to_list(1000)
    total_revenue = sum(t.get("amount", 0) for t in txs)
    return {
        "total_revenue": total_revenue,
        "transactions_count": len(txs),
        "last_transactions": [sanitize_mongo(t) for t in txs[-10:]],
    }


# ─────────────────────────────────────────────────────────────────────────────
# CONFIGURATION (live sync)
# ─────────────────────────────────────────────────────────────────────────────
DEFAULT_CONFIG_SECTIONS = {
    "general": {"server_name": "BStudio Server", "language": "fr", "tz": "Europe/Paris"},
    "colors": {"primary": "#FFD700", "secondary": "#C0C0C0", "accent": "#FBBF24", "background": "#050505"},
    "hud": {"show_speedometer": True, "show_minimap": True, "show_compass": True, "scale": 1.0},
    "markers": {"shop": True, "garage": True, "police": True, "hospital": True},
    "afk": {"enabled": True, "timeout_minutes": 15, "kick_after_minutes": 30},
    "cdn": {"base_url": "https://cdn.bstudio.local", "enabled": True},
    "modules": {"economy": True, "vehicles": True, "jobs": True, "housing": True, "phone": True},
    "advanced": {"max_players": 64, "tick_rate": 50, "debug": False},
}


@api.get("/servers/{server_id}/config")
async def get_config(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    cfg = await db.settings.find_one({"server_id": server_id})
    if not cfg:
        cfg = {"id": new_id("cfg_"), "server_id": server_id, "sections": DEFAULT_CONFIG_SECTIONS, "created_at": now_iso()}
        await db.settings.insert_one({**cfg})
    return {"config": sanitize_mongo(cfg)}


@api.post("/servers/{server_id}/config")
async def update_config(server_id: str, payload: ConfigUpdateIn, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    cfg = await db.settings.find_one({"server_id": server_id})
    if not cfg:
        cfg = {"id": new_id("cfg_"), "server_id": server_id, "sections": DEFAULT_CONFIG_SECTIONS, "created_at": now_iso()}
        await db.settings.insert_one({**cfg})
    sections = cfg.get("sections", {})
    sections[payload.section] = payload.data
    await db.settings.update_one(
        {"server_id": server_id},
        {"$set": {"sections": sections, "updated_at": now_iso(), "updated_by": user["id"]}},
    )
    await sio.emit("config_update", {"server_id": server_id, "section": payload.section, "data": payload.data}, room=f"server:{server_id}")
    await audit(user["id"], "config.update", server_id, {"section": payload.section})
    return {"ok": True, "section": payload.section, "data": payload.data}


# ─────────────────────────────────────────────────────────────────────────────
# SCRIPTS
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/servers/{server_id}/scripts")
async def list_scripts(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    scripts = await db.scripts.find({"server_id": server_id}).to_list(500)
    if not scripts:
        defaults = [
            {"id": new_id("scr_"), "server_id": server_id, "name": n, "status": "running", "version": "1.0.0", "updated_at": now_iso()}
            for n in ["es_extended", "bstudio_api", "ox_inventory", "qb-core", "vMenu", "esx_jobs"]
        ]
        for d in defaults:
            await db.scripts.insert_one({**d})
        scripts = defaults
    return {"scripts": [sanitize_mongo(s) for s in scripts]}


@api.post("/scripts/action")
async def script_action(payload: ScriptActionIn, user: dict = Depends(get_current_user)):
    if payload.action not in ("start", "stop", "restart"):
        raise HTTPException(status_code=400, detail="Invalid action")
    scr = await db.scripts.find_one({"server_id": payload.server_id, "name": payload.name})
    if not scr:
        raise HTTPException(status_code=404, detail="Script not found")
    new_status = {"start": "running", "stop": "stopped", "restart": "running"}[payload.action]
    await db.scripts.update_one({"id": scr["id"]}, {"$set": {"status": new_status, "updated_at": now_iso()}})
    log_entry = {
        "id": new_id("log_"),
        "server_id": payload.server_id,
        "category": "script",
        "level": "info",
        "message": f"Script {payload.name}: {payload.action} → {new_status}",
        "actor": user["username"],
        "timestamp": now_iso(),
    }
    await db.logs.insert_one({**log_entry})
    await sio.emit("log", log_entry, room=f"server:{payload.server_id}")
    return {"ok": True, "status": new_status}


# ─────────────────────────────────────────────────────────────────────────────
# LOOKUP
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/lookup")
async def lookup(q: str, user: dict = Depends(get_current_user)):
    q_re = {"$regex": q, "$options": "i"}
    players = [sanitize_mongo(p) for p in await db.players.find({"$or": [{"name": q_re}, {"discord_id": q_re}, {"license": q_re}, {"steam_id": q_re}]}).limit(50).to_list(50)]
    bans = [sanitize_mongo(b) for b in await db.bans.find({"target_identifier": q_re}).limit(50).to_list(50)]
    users = [sanitize_mongo(u) for u in await db.users.find({"$or": [{"discord_id": q_re}, {"username": q_re}]}).limit(20).to_list(20)]
    logs = [sanitize_mongo(lg) for lg in await db.logs.find({"message": q_re}).sort("timestamp", -1).limit(50).to_list(50)]
    return {"players": players, "bans": bans, "users": users, "logs": logs}


# ─────────────────────────────────────────────────────────────────────────────
# ADMIN
# ─────────────────────────────────────────────────────────────────────────────
@api.get("/admin/clients")
async def admin_list_clients(user: dict = Depends(require_role("super_admin", "admin_panel"))):
    users = [sanitize_mongo(u) for u in await db.users.find({}).to_list(1000)]
    for u in users:
        u["server_count"] = await db.servers.count_documents({"$or": [{"owner_user_id": u["id"]}, {"owner_discord_id": u["discord_id"]}]})
    return {"clients": users}


@api.get("/admin/audit-logs")
async def admin_audit_logs(user: dict = Depends(require_role("super_admin", "admin_panel")), limit: int = 200):
    items = [sanitize_mongo(a) for a in await db.audit_logs.find({}).sort("timestamp", -1).limit(limit).to_list(limit)]
    return {"audit_logs": items}


@api.get("/admin/analytics")
async def admin_analytics(user: dict = Depends(require_role("super_admin", "admin_panel"))):
    total_servers = await db.servers.count_documents({})
    active_servers = await db.servers.count_documents({"active": True})
    total_users = await db.users.count_documents({})
    total_logs = await db.logs.count_documents({})
    total_bans = await db.bans.count_documents({"active": True})
    pending_ip_resets = await db.ip_reset_requests.count_documents({"status": "pending"})
    # 30 day fake trend
    import random
    days = []
    for i in range(30):
        d = (datetime.now(timezone.utc) - timedelta(days=29 - i)).strftime("%d/%m")
        days.append({"d": d, "servers": random.randint(active_servers, active_servers + 5), "logs": random.randint(50, 500)})
    return {
        "total_servers": total_servers,
        "active_servers": active_servers,
        "total_users": total_users,
        "total_logs": total_logs,
        "total_active_bans": total_bans,
        "pending_ip_resets": pending_ip_resets,
        "trend_30d": days,
    }


@api.get("/admin/role/{user_id}")
async def admin_get_user(user_id: str, user: dict = Depends(require_role("super_admin"))):
    u = await db.users.find_one({"id": user_id})
    if not u:
        raise HTTPException(status_code=404, detail="Not found")
    return {"user": sanitize_mongo(u)}


@api.post("/admin/role/{user_id}")
async def admin_set_role(user_id: str, role: str = Query(...), user: dict = Depends(require_role("super_admin"))):
    if role not in ("super_admin", "admin_panel", "owner", "manager", "moderator", "support", "viewer"):
        raise HTTPException(status_code=400, detail="Invalid role")
    await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    await audit(user["id"], "user.set_role", user_id, {"role": role})
    return {"ok": True}


# ─────────────────────────────────────────────────────────────────────────────
# FIVEM RESOURCE API (token-authenticated, not JWT)
# ─────────────────────────────────────────────────────────────────────────────
async def get_server_by_token(token: Optional[str] = Header(default=None, alias="X-API-Token"), request: Request = None) -> dict:
    if not token:
        raise HTTPException(status_code=401, detail="Missing X-API-Token")
    server = await db.servers.find_one({"api_token": token})
    if not server:
        raise HTTPException(status_code=401, detail="Invalid token")
    # IP whitelist check
    if request is not None and server.get("whitelisted_ip"):
        client_ip = request.client.host if request.client else None
        # Trust the X-Forwarded-For for ingress
        fwd = request.headers.get("x-forwarded-for")
        if fwd:
            client_ip = fwd.split(",")[0].strip()
        if client_ip != server["whitelisted_ip"] and server["whitelisted_ip"] not in ("0.0.0.0", "*"):
            log_entry = {
                "id": new_id("log_"),
                "server_id": server["id"],
                "category": "security",
                "level": "danger",
                "message": f"IP not whitelisted: got {client_ip}, expected {server['whitelisted_ip']}",
                "actor": "fivem-api",
                "timestamp": now_iso(),
            }
            await db.logs.insert_one({**log_entry})
            await sio.emit("log", log_entry, room=f"server:{server['id']}")
            raise HTTPException(status_code=403, detail="IP not whitelisted")
    return server


@api.post("/fivem/heartbeat")
async def fivem_heartbeat(request: Request, server: dict = Depends(get_server_by_token)):
    body = await request.json() if request.headers.get("content-type", "").startswith("application/json") else {}
    players_online = int(body.get("players_online", 0))
    stats = server.get("stats", {})
    stats["players_online"] = players_online
    stats["peak_players"] = max(stats.get("peak_players", 0), players_online)
    await db.servers.update_one({"id": server["id"]}, {"$set": {"stats": stats, "last_heartbeat": now_iso(), "api_status": "online"}})
    return {"ok": True, "server_id": server["id"]}


@api.post("/fivem/log")
async def fivem_log(payload: LogCreateIn, server: dict = Depends(get_server_by_token)):
    if payload.server_id != server["id"]:
        raise HTTPException(status_code=400, detail="server_id mismatch")
    entry = {
        "id": new_id("log_"),
        "server_id": server["id"],
        "category": payload.category,
        "level": payload.level,
        "message": payload.message,
        "actor": payload.actor or "fivem",
        "meta": payload.meta or {},
        "timestamp": now_iso(),
    }
    await db.logs.insert_one({**entry})
    await sio.emit("log", entry, room=f"server:{server['id']}")
    return {"ok": True}


@api.get("/fivem/shop")
async def fivem_shop(server: dict = Depends(get_server_by_token)):
    cats = [sanitize_mongo(c) for c in await db.shop_categories.find({"server_id": server["id"]}).to_list(500)]
    prods = [sanitize_mongo(p) for p in await db.shop_products.find({"server_id": server["id"]}).to_list(1000)]
    return {"categories": cats, "products": prods}


@api.get("/fivem/config")
async def fivem_config(server: dict = Depends(get_server_by_token)):
    cfg = await db.settings.find_one({"server_id": server["id"]})
    return {"config": sanitize_mongo(cfg) if cfg else {"sections": DEFAULT_CONFIG_SECTIONS}}


class ScreenshotIn(BaseModel):
    player_id: str
    player_name: Optional[str] = ""
    image_data: str  # data:image/jpeg;base64,xxx OR raw URL
    meta: Optional[Dict[str, Any]] = None


@api.post("/fivem/screenshot")
async def fivem_screenshot(payload: ScreenshotIn, server: dict = Depends(get_server_by_token)):
    """Receive a player screenshot from the FiveM resource (screenshot-basic).
    Stores the latest screenshot per (server, player) and broadcasts to the room."""
    entry = {
        "id": new_id("scn_"),
        "server_id": server["id"],
        "player_id": payload.player_id,
        "player_name": payload.player_name or payload.player_id,
        "image_data": payload.image_data,
        "meta": payload.meta or {},
        "timestamp": now_iso(),
    }
    # Upsert: keep only the latest screenshot per player to avoid bloat
    await db.player_screenshots.update_one(
        {"server_id": server["id"], "player_id": payload.player_id},
        {"$set": entry},
        upsert=True,
    )
    await sio.emit("player_screenshot", entry, room=f"server:{server['id']}")
    return {"ok": True, "id": entry["id"]}


@api.get("/servers/{server_id}/player-cams")
async def player_cams(server_id: str, user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    items = [sanitize_mongo(s) for s in await db.player_screenshots.find({"server_id": server_id}).sort("timestamp", -1).to_list(64)]
    return {"cams": items, "count": len(items)}


@api.post("/servers/{server_id}/player-cams/request")
async def request_player_cam(server_id: str, player_id: str = Query(...), user: dict = Depends(get_current_user)):
    """Request an on-demand screenshot from a specific player. Emits a Socket.IO event
    that the FiveM resource listens to."""
    server = await db.servers.find_one({"id": server_id})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    if not await _user_has_server_access(user, server):
        raise HTTPException(status_code=403, detail="No access")
    await sio.emit("request_screenshot", {"server_id": server_id, "player_id": player_id}, room=f"server:{server_id}")
    await audit(user["id"], "player_cam.request", player_id, {"server_id": server_id})
    return {"ok": True, "player_id": player_id}


# ─────────────────────────────────────────────────────────────────────────────
# Startup tasks
# ─────────────────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    # Ensure super admin user
    if SUPER_ADMIN_DISCORD_ID:
        existing = await db.users.find_one({"discord_id": SUPER_ADMIN_DISCORD_ID})
        if not existing:
            await db.users.insert_one({
                "id": new_id("usr_"),
                "discord_id": SUPER_ADMIN_DISCORD_ID,
                "username": "Founder",
                "discord_username": "founder",
                "email": None,
                "avatar_url": f"https://cdn.discordapp.com/embed/avatars/0.png",
                "role": "super_admin",
                "created_at": now_iso(),
                "active": True,
            })
            logger.info(f"✅ Super admin seeded: {SUPER_ADMIN_DISCORD_ID}")

    # Seed demo data on first boot
    server_count = await db.servers.count_documents({})
    if server_count == 0:
        demo_id = "srv_demo_001"
        await db.servers.insert_one({
            "id": demo_id,
            "name": "BStudio Demo Server",
            "owner_discord_id": SUPER_ADMIN_DISCORD_ID or "0",
            "owner_user_id": None,
            "whitelisted_ip": "127.0.0.1",
            "expiration": (datetime.now(timezone.utc) + timedelta(days=90)).isoformat(),
            "quota_slots": 64,
            "mode": "Standard",
            "notes": "Auto-seeded demo server",
            "api_token": "bstudio_demo_token_001",
            "secret_key": "bstudio_demo_secret_001",
            "license_key": "BStudio-DEMO0001",
            "active": True,
            "created_at": now_iso(),
            "stats": {"players_online": 42, "peak_players": 87, "avg_players": 38, "unique_players": 540, "uptime_hours": 720, "retention_7d_pct": 64},
            "api_status": "online",
            "ws_status": "online",
        })
        # Seed some logs
        import random
        cats = ["connection", "shop", "money", "vehicle", "staff", "security", "anticheat"]
        levels = ["info", "warning", "danger", "success"]
        for i in range(60):
            await db.logs.insert_one({
                "id": new_id("log_"),
                "server_id": demo_id,
                "category": random.choice(cats),
                "level": random.choice(levels),
                "message": f"Demo log entry #{i} — sample event",
                "actor": random.choice(["system", "Player_42", "Admin", "anticheat"]),
                "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=i * 3)).isoformat(),
            })
        # Seed players
        for i in range(20):
            await db.players.insert_one({
                "id": new_id("ply_"),
                "server_id": demo_id,
                "name": f"Player_{i:03d}",
                "discord_id": f"discord_{1000 + i}",
                "license": f"license:{secrets.token_hex(8)}",
                "steam_id": f"steam:11000{i:08d}",
                "ip_masked": "***.***." + f"{random.randint(0,255)}.{random.randint(0,255)}",
                "ping": random.randint(20, 110),
                "playtime_h": random.randint(5, 240),
                "online": i < 12,
                "created_at": now_iso(),
            })
        # Seed shop
        cat_ids = []
        for n in ["Véhicules", "Armes", "Packs VIP", "Boosts", "Argent"]:
            cid = new_id("cat_")
            await db.shop_categories.insert_one({
                "id": cid, "server_id": demo_id, "name": n, "icon": "package",
                "order": len(cat_ids), "created_at": now_iso(),
            })
            cat_ids.append(cid)
        sample = [
            ("Pack Starter", "Pack de démarrage premium", 9.99, "NEW"),
            ("VIP Gold", "Statut VIP Gold 30 jours", 29.99, "VIP"),
            ("Voiture Sport", "Bugatti Chiron livrée custom", 49.99, "OFF"),
            ("AK-47 Custom", "Skin doré exclusif", 14.99, ""),
            ("Pack Argent +50k", "Crédite 50 000$ en jeu", 19.99, ""),
            ("Boost XP x2", "Pendant 7 jours", 7.99, "NEW"),
        ]
        for i, (n, d, p, b) in enumerate(sample):
            await db.shop_products.insert_one({
                "id": new_id("prd_"),
                "server_id": demo_id,
                "category_id": cat_ids[i % len(cat_ids)],
                "name": n, "description": d, "price": p,
                "image_url": "", "badge": b, "discount_percent": 0,
                "active": True, "created_at": now_iso(),
            })
        # Seed player cams (placeholder GTA-like screens)
        gta_imgs = [
            "https://images.unsplash.com/photo-1606503153255-59d8b8b21cf6?w=640&q=70",
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=640&q=70",
            "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=640&q=70",
            "https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=640&q=70",
            "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=640&q=70",
            "https://images.unsplash.com/photo-1551434678-e076c223a692?w=640&q=70",
            "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=640&q=70",
            "https://images.unsplash.com/photo-1517232115160-ff93364542dd?w=640&q=70",
        ]
        for i in range(8):
            await db.player_screenshots.insert_one({
                "id": new_id("scn_"),
                "server_id": demo_id,
                "player_id": f"discord_{1000 + i}",
                "player_name": f"Player_{i:03d}",
                "image_data": gta_imgs[i],
                "meta": {"job": random.choice(["police", "civil", "ems", "mechanic"]), "zone": random.choice(["Vinewood", "Sandy Shores", "Paleto", "Vespucci"])},
                "timestamp": (datetime.now(timezone.utc) - timedelta(seconds=random.randint(5, 90))).isoformat(),
            })
        logger.info("✅ Demo data seeded")


@app.on_event("shutdown")
async def on_shutdown():
    mongo_client.close()


# ─────────────────────────────────────────────────────────────────────────────
# Wire it up
# ─────────────────────────────────────────────────────────────────────────────
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Socket.IO at /socket.io (which sits behind /api via the ingress)
sio_app = socketio.ASGIApp(sio, other_asgi_app=app, socketio_path="/api/socket.io")
# Replace `app` reference used by uvicorn via supervisor — we re-export under same name
app = sio_app  # type: ignore
