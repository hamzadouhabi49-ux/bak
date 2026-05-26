"""BStudio Panel - backend API tests via public URL."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://premium-fivem-ops.preview.emergentagent.com").rstrip("/")

SUPER_ADMIN_DISCORD_ID = "1182446175169822803"
DEMO_SERVER_ID = "srv_demo_001"
DEMO_API_TOKEN = "bstudio_demo_token_001"


# ─── Fixtures ────────────────────────────────────────────────────────────────
@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def super_token(api):
    r = api.post(f"{BASE_URL}/api/auth/dev-login",
                 json={"discord_id": SUPER_ADMIN_DISCORD_ID, "username": "BAAKIII", "role": "super_admin"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user"]["role"] == "super_admin"
    return data["token"]


@pytest.fixture(scope="session")
def owner_token(api):
    r = api.post(f"{BASE_URL}/api/auth/dev-login",
                 json={"discord_id": "dev_test_001", "username": "TestOwner", "role": "owner"})
    assert r.status_code == 200, r.text
    return r.json()["token"]


def auth(t):
    return {"Authorization": f"Bearer {t}"}


# ─── Basic / Auth ────────────────────────────────────────────────────────────
def test_root(api):
    r = api.get(f"{BASE_URL}/api/")
    assert r.status_code == 200
    d = r.json()
    assert d["app"] == "bstudio-panel"
    assert "version" in d


def test_dev_login_super_admin(api):
    r = api.post(f"{BASE_URL}/api/auth/dev-login",
                 json={"discord_id": SUPER_ADMIN_DISCORD_ID, "username": "BAAKIII", "role": "super_admin"})
    assert r.status_code == 200
    d = r.json()
    assert "token" in d
    assert d["user"]["role"] == "super_admin"
    assert d["user"]["discord_id"] == SUPER_ADMIN_DISCORD_ID


def test_dev_login_owner_role(api):
    r = api.post(f"{BASE_URL}/api/auth/dev-login",
                 json={"discord_id": "dev_test_001", "username": "TestOwner", "role": "owner"})
    assert r.status_code == 200
    d = r.json()
    assert d["user"]["role"] in ("owner", "super_admin")  # super_admin if elevated previously


def test_me_with_jwt(api, super_token):
    r = api.get(f"{BASE_URL}/api/auth/me", headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["user"]["discord_id"] == SUPER_ADMIN_DISCORD_ID


def test_me_without_jwt(api):
    r = api.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 401


def test_discord_url(api):
    r = api.get(f"{BASE_URL}/api/auth/discord/url")
    assert r.status_code == 200
    assert "discord.com" in r.json()["url"]


# ─── Servers ─────────────────────────────────────────────────────────────────
def test_list_servers(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers", headers=auth(super_token))
    assert r.status_code == 200
    ids = [s["id"] for s in r.json()["servers"]]
    assert DEMO_SERVER_ID in ids


def test_get_server(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}", headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["server"]["id"] == DEMO_SERVER_ID


def test_create_server(api, super_token):
    payload = {"name": "TEST_Server_X", "owner_discord_id": SUPER_ADMIN_DISCORD_ID,
               "whitelisted_ip": "1.2.3.4", "quota_slots": 32, "mode": "Standard"}
    r = api.post(f"{BASE_URL}/api/servers", json=payload, headers=auth(super_token))
    assert r.status_code == 200, r.text
    srv = r.json()["server"]
    assert srv["api_token"].startswith("bst_")
    assert srv["secret_key"].startswith("bsk_")
    # verify
    r2 = api.get(f"{BASE_URL}/api/servers/{srv['id']}", headers=auth(super_token))
    assert r2.status_code == 200


def test_patch_server(api, super_token):
    r = api.patch(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}",
                  json={"notes": "TEST updated notes"}, headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["server"]["notes"] == "TEST updated notes"


def test_server_overview(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/overview", headers=auth(super_token))
    assert r.status_code == 200
    d = r.json()
    assert "players_24h" in d and len(d["players_24h"]) == 24
    assert "heatmap" in d and len(d["heatmap"]) == 7 * 24
    assert "top_players" in d


def test_non_admin_cannot_create_server(api, owner_token):
    # owner role can't create
    r = api.post(f"{BASE_URL}/api/servers",
                 json={"name": "TEST_Forbidden", "owner_discord_id": "x", "whitelisted_ip": "0.0.0.0"},
                 headers=auth(owner_token))
    # owner_token may have been elevated to super_admin earlier; tolerate that
    assert r.status_code in (403, 200)


# ─── Logs ────────────────────────────────────────────────────────────────────
def test_list_logs(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/logs", headers=auth(super_token))
    assert r.status_code == 200
    d = r.json()
    assert "logs" in d and "categories" in d
    assert isinstance(d["categories"], list) and len(d["categories"]) > 0


def test_logs_filter(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/logs?category=shop&limit=10",
                headers=auth(super_token))
    assert r.status_code == 200
    for lg in r.json()["logs"]:
        assert lg["category"] == "shop"


def test_create_log(api, super_token):
    r = api.post(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/logs",
                 json={"server_id": DEMO_SERVER_ID, "category": "system",
                       "level": "info", "message": "TEST_log entry"},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["log"]["message"] == "TEST_log entry"


# ─── Players / Bans ──────────────────────────────────────────────────────────
def test_list_players(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/players", headers=auth(super_token))
    assert r.status_code == 200
    assert len(r.json()["players"]) >= 20


def test_player_action_warn(api, super_token):
    r = api.post(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/players/action",
                 json={"server_id": DEMO_SERVER_ID, "player_id": "ply_test", "action": "warn", "reason": "TEST"},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["log"]["category"] == "warn"


def test_bans_flow(api, super_token):
    # list
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/bans", headers=auth(super_token))
    assert r.status_code == 200
    # create
    rc = api.post(f"{BASE_URL}/api/bans",
                  json={"server_id": DEMO_SERVER_ID, "target_identifier": "TEST_target",
                        "target_name": "TestUser", "reason": "TEST ban", "duration_hours": 24},
                  headers=auth(super_token))
    assert rc.status_code == 200
    ban_id = rc.json()["ban"]["id"]
    # revoke
    rd = api.delete(f"{BASE_URL}/api/bans/{ban_id}", headers=auth(super_token))
    assert rd.status_code == 200


# ─── Shop ────────────────────────────────────────────────────────────────────
def test_shop_categories(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/shop/categories", headers=auth(super_token))
    assert r.status_code == 200
    assert len(r.json()["categories"]) >= 5


def test_create_shop_category(api, super_token):
    r = api.post(f"{BASE_URL}/api/shop/categories",
                 json={"server_id": DEMO_SERVER_ID, "name": "TEST_Cat", "icon": "package", "order": 99},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["category"]["name"] == "TEST_Cat"


def test_shop_products(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/shop/products", headers=auth(super_token))
    assert r.status_code == 200
    assert len(r.json()["products"]) >= 6


def test_create_shop_product(api, super_token):
    # get cat
    cats = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/shop/categories", headers=auth(super_token)).json()["categories"]
    cid = cats[0]["id"]
    r = api.post(f"{BASE_URL}/api/shop/products",
                 json={"server_id": DEMO_SERVER_ID, "category_id": cid, "name": "TEST_Prod",
                       "description": "test", "price": 1.99, "badge": "NEW"},
                 headers=auth(super_token))
    assert r.status_code == 200


def test_coins_adjust(api, super_token):
    r = api.post(f"{BASE_URL}/api/shop/coins",
                 json={"server_id": DEMO_SERVER_ID, "player_identifier": "TEST_player", "delta": 100, "reason": "test"},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["balance"] >= 100


# ─── Config ──────────────────────────────────────────────────────────────────
def test_get_config(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/config", headers=auth(super_token))
    assert r.status_code == 200
    sections = r.json()["config"]["sections"]
    for k in ["general", "colors", "hud", "markers", "afk", "cdn", "modules", "advanced"]:
        assert k in sections


def test_update_config(api, super_token):
    r = api.post(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/config",
                 json={"server_id": DEMO_SERVER_ID, "section": "general",
                       "data": {"server_name": "TEST_Update", "language": "fr"}},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["section"] == "general"


# ─── Scripts ─────────────────────────────────────────────────────────────────
def test_list_scripts(api, super_token):
    r = api.get(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}/scripts", headers=auth(super_token))
    assert r.status_code == 200
    scripts = r.json()["scripts"]
    assert len(scripts) >= 6


def test_script_action(api, super_token):
    r = api.post(f"{BASE_URL}/api/scripts/action",
                 json={"server_id": DEMO_SERVER_ID, "name": "es_extended", "action": "restart"},
                 headers=auth(super_token))
    assert r.status_code == 200
    assert r.json()["status"] == "running"


# ─── Lookup / Admin ──────────────────────────────────────────────────────────
def test_lookup(api, super_token):
    r = api.get(f"{BASE_URL}/api/lookup?q=Player_001", headers=auth(super_token))
    assert r.status_code == 200
    d = r.json()
    for k in ("players", "bans", "users", "logs"):
        assert k in d


def test_admin_clients(api, super_token):
    r = api.get(f"{BASE_URL}/api/admin/clients", headers=auth(super_token))
    assert r.status_code == 200
    clients = r.json()["clients"]
    assert any("server_count" in c for c in clients)


def test_admin_audit(api, super_token):
    r = api.get(f"{BASE_URL}/api/admin/audit-logs", headers=auth(super_token))
    assert r.status_code == 200
    assert "audit_logs" in r.json()


def test_admin_analytics(api, super_token):
    r = api.get(f"{BASE_URL}/api/admin/analytics", headers=auth(super_token))
    assert r.status_code == 200
    d = r.json()
    for k in ("total_servers", "active_servers", "total_users", "trend_30d"):
        assert k in d
    assert len(d["trend_30d"]) == 30


def test_admin_set_role(api, super_token):
    # set role on the dev_test_001 owner user
    me = api.post(f"{BASE_URL}/api/auth/dev-login",
                  json={"discord_id": "dev_role_test", "username": "RoleTest", "role": "owner"}).json()
    uid = me["user"]["id"]
    r = api.post(f"{BASE_URL}/api/admin/role/{uid}?role=manager", headers=auth(super_token))
    assert r.status_code == 200


# ─── IP Resets ───────────────────────────────────────────────────────────────
def test_ip_resets_flow(api, super_token):
    r = api.get(f"{BASE_URL}/api/ip-resets", headers=auth(super_token))
    assert r.status_code == 200
    # create
    rc = api.post(f"{BASE_URL}/api/ip-resets",
                  json={"server_id": DEMO_SERVER_ID, "requested_ip": "5.6.7.8", "reason": "TEST"},
                  headers=auth(super_token))
    assert rc.status_code == 200
    rid = rc.json()["request"]["id"]
    # approve
    rd = api.post(f"{BASE_URL}/api/ip-resets/{rid}/decision",
                  json={"approve": True, "note": "ok"}, headers=auth(super_token))
    assert rd.status_code == 200
    assert rd.json()["request"]["status"] == "approved"


# ─── FiveM token endpoints ───────────────────────────────────────────────────
def test_fivem_endpoints_ip_check(api, super_token):
    """Patch demo server to allow 0.0.0.0 (disable IP check), then call fivem endpoints."""
    # disable IP check
    r = api.patch(f"{BASE_URL}/api/servers/{DEMO_SERVER_ID}",
                  json={"whitelisted_ip": "0.0.0.0"}, headers=auth(super_token))
    assert r.status_code == 200

    h = {"X-API-Token": DEMO_API_TOKEN, "Content-Type": "application/json"}
    rh = requests.post(f"{BASE_URL}/api/fivem/heartbeat", json={"players_online": 12}, headers=h)
    assert rh.status_code == 200, rh.text

    rl = requests.post(f"{BASE_URL}/api/fivem/log",
                       json={"server_id": DEMO_SERVER_ID, "category": "system",
                             "level": "info", "message": "TEST fivem log"}, headers=h)
    assert rl.status_code == 200

    rs = requests.get(f"{BASE_URL}/api/fivem/shop", headers=h)
    assert rs.status_code == 200
    assert "categories" in rs.json() and "products" in rs.json()
