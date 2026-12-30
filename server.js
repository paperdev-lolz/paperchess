// PaperChess local server: COOP/COEP (Stockfish 12/10 WASM) + SQLite Auth, Elos & Admin Panel
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");
const { spawn } = require("child_process");

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, "paperchess.db");
const SESSION_COOKIE = "pc_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

// In-memory sliding-window rate limiter for auth endpoints (anti-brute-force)
const rateBuckets = new Map();
function clientIp(req) {
  if (process.env.TRUST_PROXY === "1") {
    const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    if (fwd) return fwd;
  }
  return req.socket?.remoteAddress || "unknown";
}
function checkRateLimit(key, maxHits, windowMs) {
  const now = Date.now();
  const hits = (rateBuckets.get(key) || []).filter(t => now - t < windowMs);
  if (hits.length >= maxHits) {
    rateBuckets.set(key, hits);
    return false;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  return true;
}
function isHttpsReq(req) {
  if (process.env.COOKIE_SECURE === "1") return true;
  if (req && String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https") return true;
  return false;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js":   "application/javascript; charset=utf-8",
  ".mjs":  "application/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".nnue": "application/octet-stream",
  ".css":  "text/css; charset=utf-8",
  ".svg":  "image/svg+xml",
  ".png":  "image/png",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".ico":  "image/x-icon"
};

/* ───── SQLite Setup (Node built-in node:sqlite) + Zero-Dep Turso Cloud Sync ───── */
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA foreign_keys = ON;");

const TURSO_URL_RAW = String(process.env.TURSO_DATABASE_URL || "").trim();
const TURSO_TOKEN = String(process.env.TURSO_AUTH_TOKEN || "").trim();
const TURSO_HTTP = TURSO_URL_RAW ? TURSO_URL_RAW.replace(/^libsql:\/\//i, "https://").replace(/\/+$/, "") : "";
const TURSO_ENABLED = !!(TURSO_HTTP && TURSO_TOKEN);

const TursoSync = (() => {
  const queue = [];
  let flushTimer = null;
  let flushing = false;
  let pulling = false;

  const encodeArg = v => {
    if (v === null || v === undefined) return { type: "null" };
    if (typeof v === "bigint") return { type: "integer", value: v.toString() };
    if (typeof v === "number") {
      if (!Number.isFinite(v)) return { type: "null" };
      return Number.isInteger(v) ? { type: "integer", value: String(v) } : { type: "float", value: v };
    }
    if (typeof v === "boolean") return { type: "integer", value: v ? "1" : "0" };
    return { type: "text", value: String(v) };
  };

  const decodeCell = c => {
    if (!c || c.type === "null") return null;
    if (c.type === "integer") return Number(c.value);
    if (c.type === "float") return Number(c.value);
    return c.value ?? null;
  };

  async function pipeline(requests) {
    if (!TURSO_ENABLED || !requests.length) return null;
    const res = await fetch(`${TURSO_HTTP}/v2/pipeline`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${TURSO_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ requests: [...requests, { type: "close" }] })
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Turso HTTP ${res.status}: ${txt.slice(0, 180)}`);
    }
    return res.json();
  }

  function enqueue(sql, args = []) {
    if (!TURSO_ENABLED || pulling) return;
    queue.push({ type: "execute", stmt: { sql, args: args.map(encodeArg) } });
    if (!flushTimer) flushTimer = setTimeout(() => { flushTimer = null; flush().catch(() => {}); }, 350);
  }

  async function flush() {
    if (!TURSO_ENABLED || flushing || !queue.length) return;
    flushing = true;
    const batch = queue.splice(0, 50);
    try {
      await pipeline(batch);
    } catch (e) {
      console.error("[TursoSync] flush error:", e.message);
      // Put batch back once if transient failure (cap queue to avoid unbounded growth)
      if (queue.length < 400) queue.unshift(...batch);
    } finally {
      flushing = false;
      if (queue.length) flushTimer = setTimeout(() => { flushTimer = null; flush().catch(() => {}); }, 800);
    }
  }

  const origPrepare = db.prepare.bind(db);
  const origExec = db.exec.bind(db);
  const WRITE_RE = /^\s*(INSERT|UPDATE|DELETE|REPLACE|ALTER|CREATE|DROP)\b/i;

  db.exec = function(sql) {
    const out = origExec(sql);
    if (TURSO_ENABLED && !pulling && WRITE_RE.test(String(sql || ""))) {
      const stmts = String(sql).split(";").map(s => s.trim()).filter(s => s && WRITE_RE.test(s) && !/^PRAGMA\b/i.test(s));
      for (const s of stmts) enqueue(s, []);
    }
    return out;
  };

  db.prepare = function(sql) {
    const stmt = origPrepare(sql);
    const isWrite = WRITE_RE.test(String(sql || ""));
    if (!TURSO_ENABLED || !isWrite) return stmt;
    const origRun = stmt.run.bind(stmt);
    stmt.run = function(...args) {
      const out = origRun(...args);
      enqueue(sql, args);
      return out;
    };
    return stmt;
  };

  async function pullOnBoot() {
    if (!TURSO_ENABLED) return;
    pulling = true;
    try {
      // Ensure local tables are also mirrored in Turso first
      const ddlRows = origPrepare("SELECT sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL").all();
      const ddlReqs = ddlRows.map(r => {
        const safeSql = String(r.sql).replace(/^CREATE\s+TABLE\s+(?!IF\s+NOT\s+EXISTS)/i, "CREATE TABLE IF NOT EXISTS ");
        return { type: "execute", stmt: { sql: safeSql } };
      });
      if (ddlReqs.length) await pipeline(ddlReqs);

      // List tables from local schema and hydrate any existing Turso rows
      const tbls = origPrepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name);
      const selReqs = tbls.map(t => ({ type: "execute", stmt: { sql: `SELECT * FROM "${t}"` } }));
      const data = await pipeline(selReqs);
      const results = data?.results || [];
      let totalRows = 0;
      origExec("PRAGMA foreign_keys = OFF;");
      try {
        for (let i = 0; i < tbls.length; i++) {
          const tbl = tbls[i];
          const resObj = results[i]?.response?.result;
          if (!resObj || !resObj.rows?.length) continue;
          const cols = (resObj.cols || []).map(c => c.name);
          if (!cols.length) continue;
          const colList = cols.map(c => `"${c}"`).join(",");
          const ph = cols.map(() => "?").join(",");
          const ins = origPrepare(`INSERT OR REPLACE INTO "${tbl}" (${colList}) VALUES (${ph})`);
          for (const row of resObj.rows) {
            ins.run(...row.map(decodeCell));
            totalRows++;
          }
        }
      } finally {
        origExec("PRAGMA foreign_keys = ON;");
      }
      console.log(`  [TursoSync] Connected! Hydrated ${totalRows} rows from ${TURSO_HTTP}`);
    } catch (e) {
      console.error("  [TursoSync] Boot sync failed (continuing with local SQLite):", e.message);
    } finally {
      pulling = false;
    }
  }

  for (const sig of ["SIGTERM", "SIGINT"]) {
    process.once(sig, async () => {
      try { await flush(); } catch {}
      process.exit(0);
    });
  }

  return { enabled: TURSO_ENABLED, pullOnBoot, flush };
})();
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    elo_rapid INTEGER NOT NULL DEFAULT 1200,
    elo_blitz INTEGER NOT NULL DEFAULT 1200,
    elo_bullet INTEGER NOT NULL DEFAULT 1200,
    elo_puzzle INTEGER NOT NULL DEFAULT 1000,
    tag TEXT NOT NULL DEFAULT '',
    tag_color TEXT NOT NULL DEFAULT 'green',
    is_banned INTEGER NOT NULL DEFAULT 0,
    ban_reason TEXT NOT NULL DEFAULT '',
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    draws INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    opponent TEXT NOT NULL,
    time_control TEXT NOT NULL,
    result TEXT NOT NULL,
    elo_change INTEGER NOT NULL DEFAULT 0,
    pgn TEXT NOT NULL,
    played_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saved_analyses (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    title TEXT NOT NULL,
    pgn TEXT NOT NULL,
    opening TEXT NOT NULL DEFAULT '',
    white_name TEXT NOT NULL DEFAULT 'White',
    black_name TEXT NOT NULL DEFAULT 'Black',
    result TEXT NOT NULL DEFAULT '*',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS friendships (
    user_id INTEGER NOT NULL,
    friend_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, friend_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (friend_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS blocks (
    user_id INTEGER NOT NULL,
    blocked_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, blocked_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (blocked_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_id INTEGER,
    target_username TEXT NOT NULL,
    reason TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    pgn TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL
  );
`);

// Safe additive migrations for existing databases (never wipes user data)
{
  const cols = new Set(db.prepare("PRAGMA table_info(users)").all().map(c => c.name));
  if (!cols.has("avatar")) db.exec("ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''");
  if (!cols.has("bio")) db.exec("ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''");
  if (!cols.has("theme_code")) db.exec("ALTER TABLE users ADD COLUMN theme_code TEXT NOT NULL DEFAULT ''");
  if (!cols.has("flair")) db.exec("ALTER TABLE users ADD COLUMN flair TEXT NOT NULL DEFAULT ''");
  if (!cols.has("banner")) db.exec("ALTER TABLE users ADD COLUMN banner TEXT NOT NULL DEFAULT ''");
  if (!cols.has("show_owner")) db.exec("ALTER TABLE users ADD COLUMN show_owner INTEGER NOT NULL DEFAULT 1");
  if (!cols.has("chesscom_user")) db.exec("ALTER TABLE users ADD COLUMN chesscom_user TEXT NOT NULL DEFAULT ''");
  if (!cols.has("lichess_user")) db.exec("ALTER TABLE users ADD COLUMN lichess_user TEXT NOT NULL DEFAULT ''");
  if (!cols.has("brilliants_count")) db.exec("ALTER TABLE users ADD COLUMN brilliants_count INTEGER NOT NULL DEFAULT 0");
  if (!cols.has("skills_json")) db.exec("ALTER TABLE users ADD COLUMN skills_json TEXT NOT NULL DEFAULT '{}'");
  if (!cols.has("plan")) db.exec("ALTER TABLE users ADD COLUMN plan TEXT NOT NULL DEFAULT ''");
  if (!cols.has("country")) db.exec("ALTER TABLE users ADD COLUMN country TEXT NOT NULL DEFAULT ''");
  const rCols = new Set(db.prepare("PRAGMA table_info(reports)").all().map(c => c.name));
  if (!rCols.has("admin_note")) db.exec("ALTER TABLE reports ADD COLUMN admin_note TEXT NOT NULL DEFAULT ''");
  const gCols = new Set(db.prepare("PRAGMA table_info(games)").all().map(c => c.name));
  if (!gCols.has("is_pinned")) db.exec("ALTER TABLE games ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0");
  if (!gCols.has("collection")) db.exec("ALTER TABLE games ADD COLUMN collection TEXT NOT NULL DEFAULT ''");
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS follows (
      follower_id INTEGER NOT NULL,
      target_id INTEGER NOT NULL,
      notify_live INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (follower_id, target_id),
      FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (target_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS profile_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_likes (
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES profile_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (post_id) REFERENCES profile_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Season 7: Clans, Tournaments & Daily Streak Sync
    CREATE TABLE IF NOT EXISTS clans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      tag TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT '🛡️',
      colour TEXT NOT NULL DEFAULT '#4ade80',
      join_mode TEXT NOT NULL DEFAULT 'public',
      invite_code TEXT NOT NULL DEFAULT '',
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clan_members (
      clan_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      joined_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (clan_id, user_id),
      FOREIGN KEY (clan_id) REFERENCES clans(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clan_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clan_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (clan_id) REFERENCES clans(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'arena',
      tc TEXT NOT NULL DEFAULT '300+0',
      duration_min INTEGER NOT NULL DEFAULT 30,
      rounds INTEGER NOT NULL DEFAULT 5,
      clan_only INTEGER NOT NULL DEFAULT 0,
      clan_id INTEGER,
      status TEXT NOT NULL DEFAULT 'open',
      created_by INTEGER NOT NULL,
      started_at TEXT,
      ends_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tournament_players (
      tournament_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      score REAL NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      draws INTEGER NOT NULL DEFAULT 0,
      losses INTEGER NOT NULL DEFAULT 0,
      buchholz REAL NOT NULL DEFAULT 0,
      joined_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (tournament_id, user_id),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tournament_games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tournament_id INTEGER NOT NULL,
      round INTEGER NOT NULL DEFAULT 1,
      white_id INTEGER NOT NULL,
      black_id INTEGER NOT NULL,
      result TEXT NOT NULL DEFAULT '*',
      room_code TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_streaks (
      user_id INTEGER PRIMARY KEY,
      streak_count INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT NOT NULL DEFAULT '',
      reminder_time TEXT NOT NULL DEFAULT '18:00',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS forum_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS forum_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS forum_votes (
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

// Word-boundary profanity & slur filter (avoids Scunthorpe false positives like "knight" or "analysis"!)
const CENSOR_REGEX = new RegExp(
  "\\b(" + [
    "fuck", "fucking", "fucked", "fucker", "motherfucker", "mf",
    "shit", "shitty", "bullshit", "bitch", "bitches", "bastard",
    "asshole", "dumbass", "dick", "dickhead", "cock", "pussy",
    "cunt", "whore", "slut", "retard", "retarded",
    "nigger", "nigga", "faggot", "fag", "kike", "chink", "spic", "tranny"
  ].join("|") + ")\\b",
  "gi"
);
function censorText(raw) {
  return String(raw || "").replace(CENSOR_REGEX, m => "*".repeat(m.length));
}

function isBlocked(userId, targetId) {
  if (!userId || !targetId) return false;
  return !!db.prepare("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?").get(userId, targetId);
}
function isBlockedEither(a, b) {
  if (!a || !b) return false;
  return !!db.prepare("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)").get(a, b, b, a);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash: derived, salt };
}

function verifyPassword(password, hash, salt) {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

// Seed default Admin account ("Paper") once if no admin exists
const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
if (!existingAdmin) {
  const adminPw = process.env.PAPERCHESS_ADMIN_PASSWORD || "paperadmin";
  const { hash, salt } = hashPassword(adminPw);
  const hasPaper = db.prepare("SELECT id FROM users WHERE username = ?").get("Paper");
  if (hasPaper) {
    db.prepare("UPDATE users SET role = 'admin', tag = 'OWNER', tag_color = 'purple' WHERE id = ?").run(hasPaper.id);
  } else {
    db.prepare(`
      INSERT INTO users (username, password_hash, salt, role, tag, tag_color, elo_rapid, elo_blitz, elo_bullet, elo_puzzle)
      VALUES (?, ?, ?, 'admin', 'OWNER', 'purple', 2000, 2000, 2000, 1800)
    `).run("Paper", hash, salt);
  }
  console.log(`\n  [SQLite] Default Admin seeded -> Username: "Paper" | Password: "${adminPw}"`);
  console.log("  (Set PAPERCHESS_ADMIN_PASSWORD env var before first run to customize.)");
}

/* ───── Helpers ───── */
function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    role: u.role,
    elo_rapid: u.elo_rapid,
    elo_blitz: u.elo_blitz,
    elo_bullet: u.elo_bullet,
    elo_puzzle: u.elo_puzzle,
    tag: u.tag,
    tag_color: u.tag_color,
    avatar: u.avatar || "",
    flair: u.flair || "",
    banner: u.banner || "",
    show_owner: u.role === "admin" ? (u.show_owner === undefined ? true : !!u.show_owner) : false,
    chesscom_user: u.chesscom_user || "",
    lichess_user: u.lichess_user || "",
    brilliants_count: Number(u.brilliants_count || 0),
    skills: (() => { try { return JSON.parse(u.skills_json || "{}") || {}; } catch { return {}; } })(),
    plan: u.plan || "",
    country: u.country || "",
    bio: u.bio || "",
    theme_code: u.theme_code || "",
    is_banned: !!u.is_banned,
    ban_reason: u.ban_reason,
    wins: u.wins,
    losses: u.losses,
    draws: u.draws,
    created_at: u.created_at
  };
}

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  const out = {};
  raw.split(";").forEach(pair => {
    const idx = pair.indexOf("=");
    if (idx === -1) return;
    out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
  });
  return out;
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.*, s.expires_at, s.token
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row) return null;
  if (row.expires_at < Date.now() || row.is_banned) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return row;
}

function createSession(res, userId, req = null) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, expiresAt);
  const secureFlag = isHttpsReq(req) ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax${secureFlag}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`);
  return token;
}

function clearSession(req, res) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  const secureFlag = isHttpsReq(req) ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax${secureFlag}; Path=/; Max-Age=0`);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 200_000) { req.destroy(); reject(new Error("Payload too large")); }
    });
    req.on("end", () => {
      if (!body.trim()) { resolve({}); return; }
      try { resolve(JSON.parse(body)); } catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  const buf = Buffer.from(JSON.stringify(data));
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": buf.length,
    "Cache-Control": "no-store"
  });
  res.end(buf);
}

function eloCategoryFromTc(tc) {
  if (!tc || tc === "unlimited") return "elo_rapid";
  const baseSec = Number(String(tc).split("+")[0]) || 600;
  if (baseSec < 180) return "elo_bullet";
  if (baseSec < 600) return "elo_blitz";
  return "elo_rapid";
}

function computeEloDelta(playerElo, oppElo, score, k = 32) {
  const expected = 1 / (1 + Math.pow(10, (oppElo - playerElo) / 400));
  return Math.round(k * (score - expected));
}

const VALID_TAG_COLORS = new Set(["green", "purple", "gold", "red", "blue", "grey"]);

/* ───── Optional Local Neural TTS (Piper CLI or Kokoro/OpenAI-compatible server) ───── */
const LOCAL_TTS_URL = process.env.LOCAL_TTS_URL || ""; // e.g. http://127.0.0.1:8880/v1/audio/speech
const PIPER_BIN = process.env.PIPER_BIN || "";         // e.g. piper (or full path to piper.exe)
const PIPER_MODELS = {
  paper: process.env.PIPER_MODEL_PAPER || process.env.PIPER_MODEL || "",
  shrimp: process.env.PIPER_MODEL_SHRIMP || process.env.PIPER_MODEL || "",
  levy: process.env.PIPER_MODEL_LEVY || process.env.PIPER_MODEL || "",
  maggy: process.env.PIPER_MODEL_MAGGY || process.env.PIPER_MODEL || ""
};
const ttsCache = new Map(); // cacheKey -> { buf, ct }

function getTtsStatus() {
  if (LOCAL_TTS_URL) return { available: true, backend: "kokoro", detail: `Connected to ${LOCAL_TTS_URL}` };
  if (PIPER_BIN && (PIPER_MODELS.paper || PIPER_MODELS.shrimp || PIPER_MODELS.levy)) {
    return { available: true, backend: "piper", detail: `Using local Piper binary (${PIPER_BIN})` };
  }
  return {
    available: false,
    backend: "none",
    detail: "Set LOCAL_TTS_URL (Kokoro) or PIPER_BIN + PIPER_MODEL (Piper) before starting server.js. Falls back to Browser Speech automatically."
  };
}

function synthWithPiper(text, coach) {
  return new Promise((resolve, reject) => {
    const model = PIPER_MODELS[coach] || PIPER_MODELS.paper;
    if (!PIPER_BIN || !model) { reject(new Error("Piper not configured")); return; }
    const proc = spawn(PIPER_BIN, ["--model", model, "--output-raw"], { stdio: ["pipe", "pipe", "pipe"] });
    const chunks = [];
    proc.stdout.on("data", d => chunks.push(d));
    proc.on("error", reject);
    proc.on("close", code => {
      if (code !== 0 || !chunks.length) { reject(new Error(`Piper exited ${code}`)); return; }
      const pcm = Buffer.concat(chunks);
      // Wrap 22050Hz 16-bit mono raw PCM in a valid WAV header
      const hdr = Buffer.alloc(44);
      hdr.write("RIFF", 0);
      hdr.writeUInt32LE(36 + pcm.length, 4);
      hdr.write("WAVE", 8);
      hdr.write("fmt ", 12);
      hdr.writeUInt32LE(16, 16);
      hdr.writeUInt16LE(1, 20);
      hdr.writeUInt16LE(1, 22);
      hdr.writeUInt32LE(22050, 24);
      hdr.writeUInt32LE(44100, 28);
      hdr.writeUInt16LE(2, 32);
      hdr.writeUInt16LE(16, 34);
      hdr.write("data", 36);
      hdr.writeUInt32LE(pcm.length, 40);
      resolve({ buf: Buffer.concat([hdr, pcm]), ct: "audio/wav" });
    });
    proc.stdin.end(text);
  });
}

/* ───── API Router ───── */
async function handleApi(req, res, pathname) {
  try {
    // GET /api/auth/me
    if (req.method === "GET" && pathname === "/api/auth/me") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 200, { user: null });
      const games = db.prepare("SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 40").all(u.id);
      return sendJson(res, 200, { user: publicUser(u), games });
    }

    // POST /api/auth/signup
    if (req.method === "POST" && pathname === "/api/auth/signup") {
      if (!checkRateLimit(`signup:${clientIp(req)}`, 8, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many signups from this IP. Try again in a few minutes." });
      }
      const { username, password } = await readJson(req);
      const name = String(username || "").trim();
      const pw = String(password || "");
      if (!/^[a-zA-Z0-9_-]{2,20}$/.test(name)) {
        return sendJson(res, 400, { error: "Username must be 2–20 chars (letters, numbers, _ or -)." });
      }
      if (pw.length < 6) {
        return sendJson(res, 400, { error: "Password must be at least 6 characters." });
      }
      if (db.prepare("SELECT id FROM users WHERE username = ?").get(name)) {
        return sendJson(res, 409, { error: "That username is already taken." });
      }
      const { hash, salt } = hashPassword(pw);
      const info = db.prepare("INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)").run(name, hash, salt);
      const u = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
      createSession(res, u.id, req);
      return sendJson(res, 201, { user: publicUser(u), games: [] });
    }

    // POST /api/auth/login
    if (req.method === "POST" && pathname === "/api/auth/login") {
      if (!checkRateLimit(`login:${clientIp(req)}`, 15, 5 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many login attempts. Please wait a few minutes." });
      }
      const { username, password } = await readJson(req);
      const name = String(username || "").trim();
      const pw = String(password || "");
      const u = db.prepare("SELECT * FROM users WHERE username = ?").get(name);
      if (!u || !verifyPassword(pw, u.password_hash, u.salt)) {
        return sendJson(res, 401, { error: "Invalid username or password." });
      }
      if (u.is_banned) {
        return sendJson(res, 403, { error: `Account banned${u.ban_reason ? `: ${u.ban_reason}` : "."}` });
      }
      createSession(res, u.id, req);
      const games = db.prepare("SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 40").all(u.id);
      return sendJson(res, 200, { user: publicUser(u), games });
    }

    // POST /api/auth/logout
    if (req.method === "POST" && pathname === "/api/auth/logout") {
      clearSession(req, res);
      return sendJson(res, 200, { ok: true });
    }

    // POST /api/auth/password (requires current password, updates hash + salt, revokes other sessions)
    if (req.method === "POST" && pathname === "/api/auth/password") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Not logged in." });
      const { currentPassword, newPassword } = await readJson(req);
      if (!verifyPassword(String(currentPassword || ""), u.password_hash, u.salt)) {
        return sendJson(res, 400, { error: "Current password is incorrect." });
      }
      const nextPw = String(newPassword || "");
      if (nextPw.length < 6) {
        return sendJson(res, 400, { error: "New password must be at least 6 characters." });
      }
      const { hash, salt } = hashPassword(nextPw);
      db.prepare("UPDATE users SET password_hash = ?, salt = ? WHERE id = ?").run(hash, salt, u.id);
      db.prepare("DELETE FROM sessions WHERE user_id = ? AND token != ?").run(u.id, u.token);
      return sendJson(res, 200, { ok: true });
    }

    // GET /api/leaderboard?mode=rapid|blitz|bullet|puzzle
    if (req.method === "GET" && pathname === "/api/leaderboard") {
      const fullUrl = new URL(req.url, "http://localhost");
      const mode = fullUrl.searchParams.get("mode") || "rapid";
      const colMap = { rapid: "elo_rapid", blitz: "elo_blitz", bullet: "elo_bullet", puzzle: "elo_puzzle" };
      const col = colMap[mode] || "elo_rapid";
      const rows = db.prepare(`
        SELECT id, username, role, tag, tag_color, avatar, flair, banner, bio, theme_code, show_owner, elo_rapid, elo_blitz, elo_bullet, elo_puzzle, wins, losses, draws
        FROM users
        WHERE is_banned = 0
        ORDER BY ${col} DESC, wins DESC
        LIMIT 25
      `).all();
      return sendJson(res, 200, { mode, players: rows });
    }

    // POST /api/games/record
    if (req.method === "POST" && pathname === "/api/games/record") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Not logged in." });
      const { opponent, oppElo, timeControl, result, userColor, pgn } = await readJson(req);
      if (!["1-0", "0-1", "1/2-1/2"].includes(result)) {
        return sendJson(res, 400, { error: "Invalid result." });
      }
      const score = result === "1/2-1/2" ? 0.5 : ((result === "1-0" && userColor === "w") || (result === "0-1" && userColor === "b") ? 1 : 0);
      const col = eloCategoryFromTc(timeControl);
      const currentElo = u[col];
      const targetElo = Math.max(250, Math.min(4500, Number(oppElo) || 1200));
      const delta = computeEloDelta(currentElo, targetElo, score, 32);
      const nextElo = Math.max(100, currentElo + delta);

      const wInc = score === 1 ? 1 : 0;
      const lInc = score === 0 ? 1 : 0;
      const dInc = score === 0.5 ? 1 : 0;

      db.prepare(`UPDATE users SET ${col} = ?, wins = wins + ?, losses = losses + ?, draws = draws + ? WHERE id = ?`)
        .run(nextElo, wInc, lInc, dInc, u.id);
      db.prepare("INSERT INTO games (user_id, opponent, time_control, result, elo_change, pgn) VALUES (?, ?, ?, ?, ?, ?)")
        .run(u.id, String(opponent || "Bot").slice(0, 60), String(timeControl || "unlimited").slice(0, 20), result, delta, String(pgn || "").slice(0, 25000));

      const fresh = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id);
      const games = db.prepare("SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 40").all(u.id);
      return sendJson(res, 200, { user: publicUser(fresh), games, eloDelta: delta, category: col.replace("elo_", "") });
    }

    // GET /api/tts/status & POST /api/tts (Local Neural TTS: Piper / Kokoro)
    if (req.method === "GET" && pathname === "/api/tts/status") {
      return sendJson(res, 200, getTtsStatus());
    }
    if (req.method === "POST" && pathname === "/api/tts") {
      const st = getTtsStatus();
      if (!st.available) return sendJson(res, 503, { error: "Local Neural TTS not configured", fallback: "browser", ...st });
      const { text, coach } = await readJson(req);
      const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 320);
      const cid = ["paper", "shrimp", "levy", "maggy"].includes(coach) ? coach : "paper";
      if (!clean) return sendJson(res, 400, { error: "Empty text" });
      const cacheKey = `${st.backend}:${cid}:${clean}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.writeHead(200, { "Content-Type": cached.ct, "Content-Length": cached.buf.length, "Cache-Control": "no-store" });
        res.end(cached.buf);
        return;
      }
      let out = null;
      if (st.backend === "kokoro") {
        const voiceMap = { paper: "bm_daniel", shrimp: "bf_emma", levy: "bm_lewis", maggy: "bm_george" };
        const r = await fetch(LOCAL_TTS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: "kokoro", input: clean, voice: voiceMap[cid] || "bm_daniel", response_format: "mp3" })
        });
        if (!r.ok) return sendJson(res, 502, { error: `Kokoro returned ${r.status}`, fallback: "browser" });
        const ab = await r.arrayBuffer();
        out = { buf: Buffer.from(ab), ct: r.headers.get("content-type") || "audio/mpeg" };
      } else {
        out = await synthWithPiper(clean, cid);
      }
      if (ttsCache.size > 60) ttsCache.delete(ttsCache.keys().next().value);
      ttsCache.set(cacheKey, out);
      res.writeHead(200, { "Content-Type": out.ct, "Content-Length": out.buf.length, "Cache-Control": "no-store" });
      res.end(out.buf);
      return;
    }

    // POST /api/puzzles/rating
    if (req.method === "POST" && pathname === "/api/puzzles/rating") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Not logged in." });
      const { rating } = await readJson(req);
      const next = Math.max(100, Math.min(4500, Math.round(Number(rating) || u.elo_puzzle)));
      db.prepare("UPDATE users SET elo_puzzle = ? WHERE id = ?").run(next, u.id);
      return sendJson(res, 200, { elo_puzzle: next });
    }

    /* ───── Saved Analyses & Share Links ───── */
    if (req.method === "GET" && pathname === "/api/analyses") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 200, { analyses: [] });
      const rows = db.prepare(`
        SELECT id, title, opening, white_name, black_name, result, created_at, pgn
        FROM saved_analyses
        WHERE user_id = ?
        ORDER BY created_at DESC, rowid DESC
        LIMIT 50
      `).all(u.id);
      return sendJson(res, 200, { analyses: rows });
    }

    if (req.method === "POST" && pathname === "/api/analyses") {
      const u = getSessionUser(req);
      const body = await readJson(req);
      const pgn = String(body.pgn || "").trim();
      if (!pgn || pgn.length > 40000) return sendJson(res, 400, { error: "Invalid PGN." });
      const id = crypto.randomBytes(5).toString("hex");
      const title = String(body.title || "Saved Analysis").trim().slice(0, 80) || "Saved Analysis";
      const opening = String(body.opening || "").trim().slice(0, 80);
      const whiteName = String(body.whiteName || "White").trim().slice(0, 40);
      const blackName = String(body.blackName || "Black").trim().slice(0, 40);
      const result = String(body.result || "*").trim().slice(0, 10);
      db.prepare(`
        INSERT INTO saved_analyses (id, user_id, title, pgn, opening, white_name, black_name, result)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, u ? u.id : null, title, pgn, opening, whiteName, blackName, result);
      const row = db.prepare("SELECT id, title, opening, white_name, black_name, result, created_at, pgn FROM saved_analyses WHERE id = ?").get(id);
      return sendJson(res, 201, { analysis: row, shareUrl: `/?analysis=${id}` });
    }

    if (req.method === "GET" && pathname.startsWith("/api/analyses/")) {
      const id = pathname.slice("/api/analyses/".length).trim();
      if (!/^[a-f0-9]{6,16}$/i.test(id)) return sendJson(res, 404, { error: "Analysis not found." });
      const row = db.prepare(`
        SELECT a.id, a.title, a.pgn, a.opening, a.white_name, a.black_name, a.result, a.created_at, u.username AS author
        FROM saved_analyses a
        LEFT JOIN users u ON u.id = a.user_id
        WHERE a.id = ?
      `).get(id);
      if (!row) return sendJson(res, 404, { error: "Analysis not found." });
      return sendJson(res, 200, { analysis: row });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/analyses/")) {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Not logged in." });
      const id = pathname.slice("/api/analyses/".length).trim();
      const row = db.prepare("SELECT user_id FROM saved_analyses WHERE id = ?").get(id);
      if (!row) return sendJson(res, 404, { error: "Analysis not found." });
      if (row.user_id !== u.id && u.role !== "admin") return sendJson(res, 403, { error: "Not authorized." });
      db.prepare("DELETE FROM saved_analyses WHERE id = ?").run(id);
      return sendJson(res, 200, { ok: true });
    }

    /* ───── Season 7: Community — Clans ───── */
    const mkCode = (len = 6) => crypto.randomBytes(len).toString("base64url").replace(/[^A-Za-z0-9]/g, "").slice(0, len).toUpperCase().padEnd(len, "X");

    if (req.method === "GET" && pathname === "/api/clans") {
      const rows = db.prepare(`
        SELECT c.*, COUNT(cm.user_id) AS member_count,
               COALESCE(ROUND(AVG(u.elo_rapid)), 0) AS avg_elo,
               COALESCE(SUM(u.elo_rapid), 0) AS total_score
        FROM clans c
        LEFT JOIN clan_members cm ON cm.clan_id = c.id
        LEFT JOIN users u ON u.id = cm.user_id
        GROUP BY c.id
        ORDER BY total_score DESC, member_count DESC
        LIMIT 50
      `).all();
      return sendJson(res, 200, { clans: rows });
    }

    if (req.method === "GET" && pathname === "/api/clans/mine") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 200, { clan: null });
      const mem = db.prepare("SELECT clan_id, role FROM clan_members WHERE user_id = ? LIMIT 1").get(me.id);
      if (!mem) return sendJson(res, 200, { clan: null });
      const clan = db.prepare("SELECT * FROM clans WHERE id = ?").get(mem.clan_id);
      if (!clan) return sendJson(res, 200, { clan: null });
      const onlineIds = getOnlineUserIds();
      const members = db.prepare(`
        SELECT u.id, u.username, u.avatar, u.elo_rapid, cm.role, cm.joined_at
        FROM clan_members cm JOIN users u ON u.id = cm.user_id
        WHERE cm.clan_id = ? ORDER BY CASE cm.role WHEN 'leader' THEN 0 WHEN 'officer' THEN 1 ELSE 2 END, u.elo_rapid DESC
      `).all(clan.id).map(m => ({ ...m, online: onlineIds.has(m.id) }));
      const avg_elo = members.length ? Math.round(members.reduce((s, m) => s + (m.elo_rapid || 0), 0) / members.length) : 0;
      const total_score = members.reduce((s, m) => s + (m.elo_rapid || 0), 0);
      return sendJson(res, 200, { clan: { ...clan, myRole: mem.role, member_count: members.length, avg_elo, total_score, members } });
    }

    if (req.method === "POST" && pathname === "/api/clans") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Sign in to create a clan." });
      const existingMem = db.prepare("SELECT clan_id FROM clan_members WHERE user_id = ?").get(me.id);
      if (existingMem) return sendJson(res, 400, { error: "Leave your current clan first." });
      const body = await readJson(req);
      const name = censorText(String(body.name || "").trim()).slice(0, 32);
      const tag = String(body.tag || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
      const description = censorText(String(body.description || "").trim()).slice(0, 200);
      const icon = String(body.icon || "🛡️").slice(0, 8);
      const colour = /^#[0-9a-fA-F]{6}$/.test(String(body.colour || "")) ? body.colour : "#4ade80";
      const joinMode = body.join_mode === "invite" ? "invite" : "public";
      if (name.length < 3) return sendJson(res, 400, { error: "Clan name must be at least 3 characters." });
      if (tag.length < 2) return sendJson(res, 400, { error: "Tag must be 2–5 letters/numbers." });
      const inviteCode = mkCode(6);
      try {
        const info = db.prepare(`
          INSERT INTO clans (name, tag, description, icon, colour, join_mode, invite_code, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(name, tag, description, icon, colour, joinMode, inviteCode, me.id);
        db.prepare("INSERT INTO clan_members (clan_id, user_id, role) VALUES (?, ?, 'leader')").run(info.lastInsertRowid, me.id);
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid), invite_code: inviteCode });
      } catch (e) {
        return sendJson(res, 409, { error: "Clan name already exists." });
      }
    }

    const clanActionMatch = pathname.match(/^\/api\/clans\/(\d+)\/(join|leave|role|kick|regen-code|chat)$/);
    if (clanActionMatch) {
      const clanId = Number(clanActionMatch[1]);
      const action = clanActionMatch[2];
      const clan = db.prepare("SELECT * FROM clans WHERE id = ?").get(clanId);
      if (!clan) return sendJson(res, 404, { error: "Clan not found." });

      if (req.method === "GET" && action === "chat") {
        const me = getSessionUser(req);
        if (!me) return sendJson(res, 401, { error: "Not logged in." });
        const mem = db.prepare("SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?").get(clanId, me.id);
        if (!mem) return sendJson(res, 403, { error: "Join this clan to view chat." });
        const msgs = db.prepare(`
          SELECT cm.id, cm.text, cm.created_at, u.username, u.avatar
          FROM clan_messages cm JOIN users u ON u.id = cm.user_id
          WHERE cm.clan_id = ? ORDER BY cm.id DESC LIMIT 60
        `).all(clanId).reverse();
        return sendJson(res, 200, { messages: msgs });
      }

      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Sign in first." });
      const body = await readJson(req);

      if (req.method === "POST" && action === "join") {
        const already = db.prepare("SELECT clan_id FROM clan_members WHERE user_id = ?").get(me.id);
        if (already) return sendJson(res, 400, { error: "Leave your current clan first." });
        if (clan.join_mode === "invite") {
          const code = String(body.invite_code || "").trim().toUpperCase();
          if (!code || code !== clan.invite_code) return sendJson(res, 403, { error: "Invalid invite code." });
        }
        db.prepare("INSERT INTO clan_members (clan_id, user_id, role) VALUES (?, ?, 'member')").run(clanId, me.id);
        return sendJson(res, 200, { ok: true });
      }

      const myMem = db.prepare("SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?").get(clanId, me.id);
      if (!myMem) return sendJson(res, 403, { error: "Not a member of this clan." });

      if (req.method === "POST" && action === "leave") {
        db.prepare("DELETE FROM clan_members WHERE clan_id = ? AND user_id = ?").run(clanId, me.id);
        const rem = db.prepare("SELECT user_id FROM clan_members WHERE clan_id = ? ORDER BY joined_at ASC LIMIT 1").get(clanId);
        if (!rem) db.prepare("DELETE FROM clans WHERE id = ?").run(clanId);
        else if (myMem.role === "leader") db.prepare("UPDATE clan_members SET role = 'leader' WHERE clan_id = ? AND user_id = ?").run(clanId, rem.user_id);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === "POST" && action === "chat") {
        const txt = censorText(String(body.text || "").trim()).slice(0, 240);
        if (!txt) return sendJson(res, 400, { error: "Empty message." });
        const info = db.prepare("INSERT INTO clan_messages (clan_id, user_id, text) VALUES (?, ?, ?)").run(clanId, me.id, txt);
        const msg = { id: Number(info.lastInsertRowid), clan_id: clanId, username: me.username, avatar: me.avatar, text: txt, created_at: new Date().toISOString() };
        try {
          if (typeof wss !== "undefined" && wss.clients) {
            const payload = JSON.stringify({ type: "clan_chat", clan_id: clanId, message: msg });
            wss.clients.forEach(c => { if (c.readyState === 1) c.send(payload); });
          }
        } catch {}
        return sendJson(res, 201, { ok: true, message: msg });
      }

      if (req.method === "POST" && action === "regen-code") {
        if (!["leader", "officer"].includes(myMem.role)) return sendJson(res, 403, { error: "Officers/Leaders only." });
        const nextCode = mkCode(6);
        db.prepare("UPDATE clans SET invite_code = ? WHERE id = ?").run(nextCode, clanId);
        return sendJson(res, 200, { ok: true, invite_code: nextCode });
      }

      if (req.method === "POST" && action === "kick") {
        if (!["leader", "officer"].includes(myMem.role)) return sendJson(res, 403, { error: "Officers/Leaders only." });
        const targetId = Number(body.user_id);
        const tMem = db.prepare("SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?").get(clanId, targetId);
        if (!tMem || tMem.role === "leader" || (myMem.role === "officer" && tMem.role === "officer")) {
          return sendJson(res, 403, { error: "Cannot kick this member." });
        }
        db.prepare("DELETE FROM clan_members WHERE clan_id = ? AND user_id = ?").run(clanId, targetId);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === "POST" && action === "role") {
        if (myMem.role !== "leader") return sendJson(res, 403, { error: "Leader only." });
        const targetId = Number(body.user_id);
        const newRole = body.role === "officer" ? "officer" : "member";
        if (targetId === me.id) return sendJson(res, 400, { error: "Cannot change your own role." });
        db.prepare("UPDATE clan_members SET role = ? WHERE clan_id = ? AND user_id = ?").run(newRole, clanId, targetId);
        return sendJson(res, 200, { ok: true });
      }
    }

    /* ───── Season 7: Community — Tournaments / Arenas ───── */
    if (req.method === "GET" && pathname === "/api/tournaments") {
      const rows = db.prepare(`
        SELECT t.*, COUNT(tp.user_id) AS player_count, u.username AS host_name
        FROM tournaments t
        LEFT JOIN tournament_players tp ON tp.tournament_id = t.id
        LEFT JOIN users u ON u.id = t.created_by
        GROUP BY t.id
        ORDER BY t.id DESC
        LIMIT 30
      `).all();
      return sendJson(res, 200, { tournaments: rows });
    }

    if (req.method === "POST" && pathname === "/api/tournaments") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Sign in to create a tournament." });
      const body = await readJson(req);
      const name = censorText(String(body.name || "").trim()).slice(0, 48);
      if (name.length < 3) return sendJson(res, 400, { error: "Tournament name too short." });
      const mode = body.mode === "swiss" ? "swiss" : "arena";
      const tc = String(body.tc || "300+0").slice(0, 16);
      const durationMin = Math.max(5, Math.min(180, Number(body.duration_min) || 30));
      const rounds = Math.max(2, Math.min(11, Number(body.rounds) || 5));
      const clanOnly = body.clan_only ? 1 : 0;
      let clanId = null;
      if (clanOnly) {
        const mem = db.prepare("SELECT clan_id FROM clan_members WHERE user_id = ?").get(me.id);
        if (!mem) return sendJson(res, 400, { error: "Join a clan first to create a Clan-Only tournament." });
        clanId = mem.clan_id;
      }
      const code = mkCode(6);
      const info = db.prepare(`
        INSERT INTO tournaments (code, name, mode, tc, duration_min, rounds, clan_only, clan_id, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(code, name, mode, tc, durationMin, rounds, clanOnly, clanId, me.id);
      db.prepare("INSERT INTO tournament_players (tournament_id, user_id) VALUES (?, ?)").run(info.lastInsertRowid, me.id);
      return sendJson(res, 201, { ok: true, code, id: Number(info.lastInsertRowid) });
    }

    const trnMatch = pathname.match(/^\/api\/tournaments\/([A-Za-z0-9]{4,10})(?:\/(join|start))?$/);
    if (trnMatch) {
      const code = trnMatch[1].toUpperCase();
      const action = trnMatch[2] || "";
      const trn = db.prepare("SELECT * FROM tournaments WHERE code = ?").get(code);
      if (!trn) return sendJson(res, 404, { error: "Tournament not found." });

      if (req.method === "GET" && !action) {
        const players = db.prepare(`
          SELECT tp.*, u.username, u.avatar, u.elo_rapid
          FROM tournament_players tp JOIN users u ON u.id = tp.user_id
          WHERE tp.tournament_id = ?
          ORDER BY tp.score DESC, tp.buchholz DESC, u.elo_rapid DESC
        `).all(trn.id);
        const games = db.prepare(`
          SELECT tg.*, w.username AS white_name, b.username AS black_name
          FROM tournament_games tg
          LEFT JOIN users w ON w.id = tg.white_id
          LEFT JOIN users b ON b.id = tg.black_id
          WHERE tg.tournament_id = ? ORDER BY tg.round DESC, tg.id DESC LIMIT 40
        `).all(trn.id);
        return sendJson(res, 200, { tournament: trn, players, games });
      }

      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Sign in first." });

      if (req.method === "POST" && action === "join") {
        if (trn.clan_only && trn.clan_id) {
          const mem = db.prepare("SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?").get(trn.clan_id, me.id);
          if (!mem) return sendJson(res, 403, { error: "Clan members only." });
        }
        db.prepare("INSERT OR IGNORE INTO tournament_players (tournament_id, user_id) VALUES (?, ?)").run(trn.id, me.id);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === "POST" && action === "start") {
        if (trn.created_by !== me.id) return sendJson(res, 403, { error: "Host only." });
        const players = db.prepare("SELECT user_id FROM tournament_players WHERE tournament_id = ? ORDER BY score DESC, joined_at ASC").all(trn.id);
        const now = new Date();
        const ends = new Date(now.getTime() + trn.duration_min * 60000);
        db.prepare("UPDATE tournaments SET status = 'live', started_at = ?, ends_at = ? WHERE id = ?").run(now.toISOString(), ends.toISOString(), trn.id);
        // Auto-pair round 1
        for (let i = 0; i + 1 < players.length; i += 2) {
          const rc = mkCode(6);
          db.prepare("INSERT INTO tournament_games (tournament_id, round, white_id, black_id, room_code) VALUES (?, 1, ?, ?, ?)").run(trn.id, players[i].user_id, players[i + 1].user_id, rc);
        }
        return sendJson(res, 200, { ok: true, ends_at: ends.toISOString() });
      }
    }

    /* ───── Checkers (Untimed Online / Friend Rooms) ───── */
    if (!global.__chkRooms) global.__chkRooms = new Map();
    if (req.method === "POST" && pathname === "/api/checkers/create") {
      const code = mkCode(6);
      const board = Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => ((r + c) % 2 === 1 ? (r < 3 ? "b" : r > 4 ? "r" : null) : null))
      );
      global.__chkRooms.set(code, { code, board, turn: "r", rev: 0, updatedAt: Date.now() });
      if (global.__chkRooms.size > 200) {
        const oldest = global.__chkRooms.keys().next().value;
        global.__chkRooms.delete(oldest);
      }
      return sendJson(res, 201, { ok: true, code, board, turn: "r", rev: 0 });
    }
    const chkMatch = pathname.match(/^\/api\/checkers\/([A-Za-z0-9]{4,10})(?:\/(move))?$/);
    if (chkMatch) {
      const code = chkMatch[1].toUpperCase();
      const action = chkMatch[2] || "";
      const room = global.__chkRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "Checkers room not found." });
      if (req.method === "GET" && !action) return sendJson(res, 200, room);
      if (req.method === "POST" && action === "move") {
        const body = await readJson(req);
        if (Array.isArray(body.board) && body.board.length === 8) {
          room.board = body.board;
          room.turn = body.turn === "b" ? "b" : "r";
          room.rev++;
          room.updatedAt = Date.now();
        }
        return sendJson(res, 200, room);
      }
    }

    /* ───── Chess Variants Online Rooms (KOTH · 3-Check · Atomic · Crazyhouse · Antichess) ───── */
    if (!global.__varRooms) global.__varRooms = new Map();
    if (req.method === "POST" && pathname === "/api/variants/create") {
      const body = await readJson(req);
      const allowed = new Set(["koth", "threecheck", "atomic", "crazyhouse", "antichess", "horde", "racingkings"]);
      const variant = allowed.has(body.variant) ? body.variant : "atomic";
      const startFens = {
        horde: "rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1",
        racingkings: "8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1"
      };
      const code = mkCode(6);
      const room = {
        code, variant,
        fen: startFens[variant] || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        turn: "w",
        checks: { w: 0, b: 0 },
        pockets: { w: { p:0, n:0, b:0, r:0, q:0 }, b: { p:0, n:0, b:0, r:0, q:0 } },
        moves: [],
        result: "*",
        endLabel: "",
        rev: 0,
        updatedAt: Date.now()
      };
      global.__varRooms.set(code, room);
      if (global.__varRooms.size > 200) {
        const oldest = global.__varRooms.keys().next().value;
        global.__varRooms.delete(oldest);
      }
      return sendJson(res, 201, { ok: true, ...room });
    }
    const varMatch = pathname.match(/^\/api\/variants\/([A-Za-z0-9]{4,10})(?:\/(move))?$/);
    if (varMatch) {
      const code = varMatch[1].toUpperCase();
      const action = varMatch[2] || "";
      const room = global.__varRooms.get(code);
      if (!room) return sendJson(res, 404, { error: "Variant room not found." });
      if (req.method === "GET" && !action) return sendJson(res, 200, room);
      if (req.method === "POST" && action === "move") {
        const body = await readJson(req);
        if (typeof body.fen === "string" && body.fen.includes("/")) {
          room.fen = body.fen;
          room.turn = body.turn === "b" ? "b" : "w";
          if (body.checks && typeof body.checks === "object") room.checks = body.checks;
          if (body.pockets && typeof body.pockets === "object") room.pockets = body.pockets;
          if (typeof body.san === "string") room.moves.push(body.san.slice(0, 16));
          if (typeof body.result === "string") room.result = body.result.slice(0, 8);
          if (typeof body.endLabel === "string") room.endLabel = body.endLabel.slice(0, 40);
          room.rev++;
          room.updatedAt = Date.now();
        }
        return sendJson(res, 200, room);
      }
    }

    /* ───── Community — Forums (Turso-Synced!) ───── */
    if (req.method === "GET" && pathname === "/api/forums") {
      const me = getSessionUser(req);
      const u = new URL(req.url, "http://localhost");
      const cat = String(u.searchParams.get("category") || "").toLowerCase();
      const sort = u.searchParams.get("sort") === "top" ? "top" : "new";
      const q = String(u.searchParams.get("q") || "").trim().toLowerCase();
      const where = [];
      const params = [];
      if (cat && cat !== "all") { where.push("p.category = ?"); params.push(cat); }
      if (q) { where.push("(LOWER(p.title) LIKE ? OR LOWER(p.body) LIKE ?)"); params.push(`%${q}%`, `%${q}%`); }
      const orderBy = sort === "top" ? "p.pinned DESC, votes DESC, p.id DESC" : "p.pinned DESC, p.id DESC";
      const sql = `
        SELECT p.id, p.user_id, p.category, p.title, p.body, p.pinned, p.created_at,
               u.username, u.avatar, u.tag, u.tag_color,
               (SELECT COUNT(*) FROM forum_replies r WHERE r.post_id = p.id) AS replies,
               (SELECT COUNT(*) FROM forum_votes v WHERE v.post_id = p.id) AS votes
        FROM forum_posts p
        JOIN users u ON u.id = p.user_id
        ${where.length ? "WHERE " + where.join(" AND ") : ""}
        ORDER BY ${orderBy}
        LIMIT 80
      `;
      const rows = db.prepare(sql).all(...params);
      let myVotes = new Set();
      if (me) {
        try { db.prepare("SELECT post_id FROM forum_votes WHERE user_id = ?").all(me.id).forEach(r => myVotes.add(r.post_id)); } catch {}
      }
      return sendJson(res, 200, {
        posts: rows.map(r => ({
          ...r,
          voted: myVotes.has(r.id),
          canDelete: !!me && (me.id === r.user_id || me.role === "owner" || me.role === "admin"),
          canPin: !!me && (me.role === "owner" || me.role === "admin")
        }))
      });
    }
    if (req.method === "POST" && pathname === "/api/forums") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Sign in to post a thread." });
      const body = await readJson(req);
      const allowedCats = new Set(["general", "strategy", "openings", "variants", "showcase", "feedback"]);
      const category = allowedCats.has(String(body.category || "").toLowerCase()) ? String(body.category).toLowerCase() : "general";
      const title = censorText(String(body.title || "").trim()).slice(0, 120);
      const content = censorText(String(body.body || "").trim()).slice(0, 2000);
      if (title.length < 3) return sendJson(res, 400, { error: "Title must be at least 3 characters." });
      if (content.length < 3) return sendJson(res, 400, { error: "Post body is too short." });
      const info = db.prepare("INSERT INTO forum_posts (user_id, category, title, body) VALUES (?, ?, ?, ?)").run(me.id, category, title, content);
      return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
    }
    const fmMatch = pathname.match(/^\/api\/forums\/(\d+)(?:\/(reply|vote|pin))?$/);
    if (fmMatch) {
      const postId = Number(fmMatch[1]);
      const action = fmMatch[2] || "";
      const post = db.prepare(`
        SELECT p.*, u.username, u.avatar, u.tag, u.tag_color,
               (SELECT COUNT(*) FROM forum_votes v WHERE v.post_id = p.id) AS votes
        FROM forum_posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?
      `).get(postId);
      if (!post) return sendJson(res, 404, { error: "Thread not found." });
      const me = getSessionUser(req);
      if (req.method === "GET" && !action) {
        const replies = db.prepare(`
          SELECT r.id, r.body, r.created_at, r.user_id, u.username, u.avatar, u.tag, u.tag_color
          FROM forum_replies r JOIN users u ON u.id = r.user_id
          WHERE r.post_id = ? ORDER BY r.id ASC LIMIT 200
        `).all(postId);
        const voted = me ? !!db.prepare("SELECT 1 FROM forum_votes WHERE post_id = ? AND user_id = ?").get(postId, me.id) : false;
        return sendJson(res, 200, {
          post: {
            ...post, voted,
            canDelete: !!me && (me.id === post.user_id || me.role === "owner" || me.role === "admin"),
            canPin: !!me && (me.role === "owner" || me.role === "admin")
          },
          replies
        });
      }
      if (!me) return sendJson(res, 401, { error: "Sign in first." });
      if (req.method === "POST" && action === "reply") {
        const body = await readJson(req);
        const text = censorText(String(body.body || "").trim()).slice(0, 1200);
        if (!text) return sendJson(res, 400, { error: "Reply cannot be empty." });
        const info = db.prepare("INSERT INTO forum_replies (post_id, user_id, body) VALUES (?, ?, ?)").run(postId, me.id, text);
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
      }
      if (req.method === "POST" && action === "vote") {
        const has = db.prepare("SELECT 1 FROM forum_votes WHERE post_id = ? AND user_id = ?").get(postId, me.id);
        if (has) db.prepare("DELETE FROM forum_votes WHERE post_id = ? AND user_id = ?").run(postId, me.id);
        else db.prepare("INSERT INTO forum_votes (post_id, user_id) VALUES (?, ?)").run(postId, me.id);
        const cnt = db.prepare("SELECT COUNT(*) AS c FROM forum_votes WHERE post_id = ?").get(postId).c;
        return sendJson(res, 200, { ok: true, voted: !has, votes: cnt });
      }
      if (req.method === "POST" && action === "pin") {
        if (me.role !== "owner" && me.role !== "admin") return sendJson(res, 403, { error: "Admins only." });
        const nextPin = post.pinned ? 0 : 1;
        db.prepare("UPDATE forum_posts SET pinned = ? WHERE id = ?").run(nextPin, postId);
        return sendJson(res, 200, { ok: true, pinned: nextPin });
      }
      if (req.method === "DELETE" && !action) {
        if (me.id !== post.user_id && me.role !== "owner" && me.role !== "admin") return sendJson(res, 403, { error: "Not allowed." });
        db.prepare("DELETE FROM forum_posts WHERE id = ?").run(postId);
        return sendJson(res, 200, { ok: true });
      }
    }

    /* ───── Season 7: Daily Streak Sync ───── */
    if (req.method === "GET" && pathname === "/api/streak") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 200, { streak: null });
      const row = db.prepare("SELECT streak_count, last_active_date, reminder_time FROM user_streaks WHERE user_id = ?").get(me.id);
      return sendJson(res, 200, { streak: row || { streak_count: 0, last_active_date: "", reminder_time: "18:00" } });
    }
    if (req.method === "POST" && pathname === "/api/streak") {
      const me = getSessionUser(req);
      if (!me) return sendJson(res, 401, { error: "Not logged in." });
      const body = await readJson(req);
      const count = Math.max(0, Math.min(9999, Number(body.streak_count) || 0));
      const last = String(body.last_active_date || "").slice(0, 10);
      const rtime = /^\d{2}:\d{2}$/.test(String(body.reminder_time || "")) ? body.reminder_time : "18:00";
      db.prepare(`
        INSERT INTO user_streaks (user_id, streak_count, last_active_date, reminder_time)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET streak_count = excluded.streak_count, last_active_date = excluded.last_active_date, reminder_time = excluded.reminder_time
      `).run(me.id, count, last, rtime);
      return sendJson(res, 200, { ok: true });
    }

    /* ───── Public Profiles & Friends ───── */
    if (req.method === "GET" && pathname === "/api/users/search") {
      const fullUrl = new URL(req.url, "http://localhost");
      const q = String(fullUrl.searchParams.get("q") || "").trim();
      if (!q) return sendJson(res, 200, { users: [] });
      const onlineIds = getOnlineUserIds();
      const rows = db.prepare(`
        SELECT id, username, role, tag, tag_color, avatar, flair, banner, bio, theme_code, show_owner, elo_rapid, elo_blitz, elo_bullet, elo_puzzle, wins, losses, draws
        FROM users
        WHERE is_banned = 0 AND username LIKE ?
        ORDER BY elo_rapid DESC
        LIMIT 15
      `).all(`%${q}%`).map(r => ({ ...r, online: onlineIds.has(r.id) }));
      return sendJson(res, 200, { users: rows });
    }

    if (req.method === "GET" && pathname.startsWith("/api/users/")) {
      const uname = decodeURIComponent(pathname.slice("/api/users/".length)).trim();
      const target = db.prepare("SELECT * FROM users WHERE username = ?").get(uname);
      if (!target || target.is_banned) return sendJson(res, 404, { error: "Player not found." });
      const me = getSessionUser(req);
      const onlineIds = getOnlineUserIds();
      const recGames = db.prepare(`
        SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection
        FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 20
      `).all(target.id);
      let friendStatus = "none"; // none | self | friends | outgoing | incoming
      if (me) {
        if (me.id === target.id) friendStatus = "self";
        else {
          const outRow = db.prepare("SELECT status FROM friendships WHERE user_id = ? AND friend_id = ?").get(me.id, target.id);
          const inRow = db.prepare("SELECT status FROM friendships WHERE user_id = ? AND friend_id = ?").get(target.id, me.id);
          if ((outRow && outRow.status === "accepted") || (inRow && inRow.status === "accepted")) friendStatus = "friends";
          else if (outRow && outRow.status === "pending") friendStatus = "outgoing";
          else if (inRow && inRow.status === "pending") friendStatus = "incoming";
        }
      }
      // Check if currently playing an online room
      let liveRoomCode = null;
      for (const [code, room] of onlineRooms.entries()) {
        if (room.waiting || room.ended) continue;
        if ((room.white.user && room.white.user.id === target.id) || (room.black.user && room.black.user.id === target.id)) {
          liveRoomCode = code;
          break;
        }
      }
      const followerCount = db.prepare("SELECT COUNT(*) AS c FROM follows WHERE target_id = ?").get(target.id).c;
      const followingCount = db.prepare("SELECT COUNT(*) AS c FROM follows WHERE follower_id = ?").get(target.id).c;
      const followRow = me ? db.prepare("SELECT notify_live FROM follows WHERE follower_id = ? AND target_id = ?").get(me.id, target.id) : null;
      return sendJson(res, 200, {
        profile: { ...publicUser(target), online: onlineIds.has(target.id), liveRoomCode },
        games: recGames,
        friendStatus,
        isBlocked: me ? isBlocked(me.id, target.id) : false,
        followerCount,
        followingCount,
        isFollowing: !!followRow,
        notifyLive: followRow ? !!followRow.notify_live : false
      });
    }

    if (req.method === "GET" && pathname === "/api/friends") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to manage friends." });
      const onlineIds = getOnlineUserIds();
      const pickLiveCode = uid => {
        for (const [code, room] of onlineRooms.entries()) {
          if (room.waiting || room.ended) continue;
          if ((room.white.user && room.white.user.id === uid) || (room.black.user && room.black.user.id === uid)) return code;
        }
        return null;
      };
      const friends = db.prepare(`
        SELECT DISTINCT u.id, u.username, u.tag, u.tag_color, u.avatar, u.flair, u.banner, u.bio, u.theme_code, u.elo_rapid, u.elo_blitz, u.wins, u.losses
        FROM friendships f
        JOIN users u ON (u.id = CASE WHEN f.user_id = ? THEN f.friend_id ELSE f.user_id END)
        WHERE (f.user_id = ? OR f.friend_id = ?) AND f.status = 'accepted' AND u.is_banned = 0
        ORDER BY u.username COLLATE NOCASE ASC
      `).all(u.id, u.id, u.id).map(r => ({ ...r, online: onlineIds.has(r.id), liveRoomCode: pickLiveCode(r.id) }));

      const incoming = db.prepare(`
        SELECT u.id, u.username, u.tag, u.tag_color, u.avatar, u.flair, u.elo_rapid
        FROM friendships f
        JOIN users u ON u.id = f.user_id
        WHERE f.friend_id = ? AND f.status = 'pending' AND u.is_banned = 0
        ORDER BY f.created_at DESC
      `).all(u.id).map(r => ({ ...r, online: onlineIds.has(r.id) }));

      const outgoing = db.prepare(`
        SELECT u.id, u.username, u.tag, u.tag_color, u.avatar, u.flair, u.elo_rapid
        FROM friendships f
        JOIN users u ON u.id = f.friend_id
        WHERE f.user_id = ? AND f.status = 'pending' AND u.is_banned = 0
        ORDER BY f.created_at DESC
      `).all(u.id).map(r => ({ ...r, online: onlineIds.has(r.id) }));

      return sendJson(res, 200, { friends, incoming, outgoing });
    }

    if (req.method === "POST" && pathname === "/api/friends/request") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to add friends." });
      const { username } = await readJson(req);
      const target = db.prepare("SELECT id, username, is_banned FROM users WHERE username = ?").get(String(username || "").trim());
      if (!target || target.is_banned) return sendJson(res, 404, { error: "Player not found." });
      if (target.id === u.id) return sendJson(res, 400, { error: "You cannot add yourself." });
      if (isBlockedEither(u.id, target.id)) return sendJson(res, 403, { error: "Cannot send friend request (player is blocked)." });

      const existingOut = db.prepare("SELECT status FROM friendships WHERE user_id = ? AND friend_id = ?").get(u.id, target.id);
      const existingIn = db.prepare("SELECT status FROM friendships WHERE user_id = ? AND friend_id = ?").get(target.id, u.id);
      if ((existingOut && existingOut.status === "accepted") || (existingIn && existingIn.status === "accepted")) {
        return sendJson(res, 200, { status: "friends", message: "Already friends!" });
      }
      if (existingIn && existingIn.status === "pending") {
        db.prepare("UPDATE friendships SET status = 'accepted' WHERE user_id = ? AND friend_id = ?").run(target.id, u.id);
        return sendJson(res, 200, { status: "friends", message: `You and ${target.username} are now friends!` });
      }
      if (!existingOut) {
        db.prepare("INSERT INTO friendships (user_id, friend_id, status) VALUES (?, ?, 'pending')").run(u.id, target.id);
      }
      // Notify target live if online
      sendToUser(target.id, { type: "friend_request", from: u.username });
      return sendJson(res, 200, { status: "outgoing", message: `Friend request sent to ${target.username}.` });
    }

    if (req.method === "POST" && pathname === "/api/friends/respond") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const { username, action } = await readJson(req);
      const target = db.prepare("SELECT id, username FROM users WHERE username = ?").get(String(username || "").trim());
      if (!target) return sendJson(res, 404, { error: "Player not found." });
      if (action === "accept") {
        const resUp = db.prepare("UPDATE friendships SET status = 'accepted' WHERE user_id = ? AND friend_id = ? AND status = 'pending'").run(target.id, u.id);
        if (!resUp.changes) return sendJson(res, 400, { error: "No pending request from that player." });
        sendToUser(target.id, { type: "friend_accepted", from: u.username });
        return sendJson(res, 200, { status: "friends" });
      }
      if (action === "decline" || action === "remove") {
        db.prepare("DELETE FROM friendships WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)").run(u.id, target.id, target.id, u.id);
        return sendJson(res, 200, { status: "none" });
      }
      return sendJson(res, 400, { error: "Invalid action." });
    }

    // POST /api/profile/update (avatar, bio, theme_code)
    if (req.method === "POST" && pathname === "/api/profile/update") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const body = await readJson(req);
      const sets = [];
      const vals = [];

      if (body.avatar !== undefined) {
        const av = String(body.avatar || "").trim();
        if (av === "") {
          sets.push("avatar = ?"); vals.push("");
        } else if (/^preset:[a-z0-9_-]{1,24}$/.test(av)) {
          sets.push("avatar = ?"); vals.push(av);
        } else if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length <= 82000) {
          sets.push("avatar = ?"); vals.push(av);
        } else {
          return sendJson(res, 400, { error: "Invalid profile picture (use PNG/JPEG/WebP under 60 KB)." });
        }
      }

      if (body.bio !== undefined) {
        const bio = censorText(String(body.bio || "").replace(/[\r\n]+/g, " ").trim().slice(0, 120));
        sets.push("bio = ?"); vals.push(bio);
      }

      if (body.country !== undefined) {
        const cc = String(body.country || "").trim().toUpperCase();
        if (cc === "" || /^[A-Z]{2}(?:-[A-Z]{3})?$/.test(cc) || ["UN", "CHESS", "MARS"].includes(cc)) {
          sets.push("country = ?"); vals.push(cc);
        } else {
          return sendJson(res, 400, { error: "Invalid country flag code." });
        }
      }

      if (body.theme_code !== undefined) {
        const tc = String(body.theme_code || "").trim();
        if (tc === "" || (/^PC1-[A-Za-z0-9_-]{4,400}$/.test(tc))) {
          sets.push("theme_code = ?"); vals.push(tc);
        } else {
          return sendJson(res, 400, { error: "Invalid theme code." });
        }
      }

      if (body.flair !== undefined) {
        const fl = String(body.flair || "").trim();
        if (fl.length <= 16 && !/[<>]/.test(fl)) {
          const curPlan = u.plan || "";
          if (fl === "😎" && curPlan !== "pro" && curPlan !== "diamond") {
            return sendJson(res, 403, { error: "Claim PaperChess Pro ($0.00/mo) to unlock the 😎 flair!" });
          }
          if (fl === "💎" && curPlan !== "diamond") {
            return sendJson(res, 403, { error: "Claim PaperChess Diamond ($0.00/yr) to unlock the 💎 flair!" });
          }
          sets.push("flair = ?"); vals.push(fl);
        } else {
          return sendJson(res, 400, { error: "Flair must be a single short emoji." });
        }
      }

      if (body.banner !== undefined) {
        const bn = String(body.banner || "").trim();
        if (bn === "" || /^preset:[a-z0-9_-]{1,24}$/.test(bn) || (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(bn) && bn.length <= 125000)) {
          sets.push("banner = ?"); vals.push(bn);
        } else {
          return sendJson(res, 400, { error: "Invalid banner (use a preset or PNG/JPEG/WebP under 90 KB)." });
        }
      }

      if (body.show_owner !== undefined && u.role === "admin") {
        sets.push("show_owner = ?"); vals.push(body.show_owner ? 1 : 0);
      }

      if (body.chesscom_user !== undefined) {
        const cu = String(body.chesscom_user || "").trim().replace(/^@/, "");
        if (cu === "" || /^[a-zA-Z0-9_-]{2,32}$/.test(cu)) {
          sets.push("chesscom_user = ?"); vals.push(cu);
        } else {
          return sendJson(res, 400, { error: "Invalid Chess.com username (2–32 chars, letters/numbers/_/-)." });
        }
      }

      if (body.lichess_user !== undefined) {
        const lu = String(body.lichess_user || "").trim().replace(/^@/, "");
        if (lu === "" || /^[a-zA-Z0-9_-]{2,32}$/.test(lu)) {
          sets.push("lichess_user = ?"); vals.push(lu);
        } else {
          return sendJson(res, 400, { error: "Invalid Lichess username (2–32 chars, letters/numbers/_/-)." });
        }
      }

      if (sets.length) {
        vals.push(u.id);
        db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
      }
      const fresh = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id);
      wsClients.forEach(c => { if (c.user && c.user.id === u.id) c.user = fresh; });
      return sendJson(res, 200, { user: publicUser(fresh) });
    }

    /* ───── External Games Importer (Chess.com & Lichess Public APIs) ───── */
    if (req.method === "GET" && pathname === "/api/external/games") {
      const fullUrl = new URL(req.url, "http://localhost");
      const site = String(fullUrl.searchParams.get("site") || "").trim().toLowerCase();
      const uname = String(fullUrl.searchParams.get("username") || "").trim().replace(/^@/, "");
      if (!["chesscom", "lichess"].includes(site)) return sendJson(res, 400, { error: "Site must be 'chesscom' or 'lichess'." });
      if (!/^[a-zA-Z0-9_-]{2,32}$/.test(uname)) return sendJson(res, 400, { error: "Invalid username." });
      const headers = { "User-Agent": "PaperChess/2.2 (https://paperchess.onrender.com)" };

      if (site === "chesscom") {
        const archRes = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(uname.toLowerCase())}/games/archives`, {
          headers, signal: AbortSignal.timeout(8000)
        });
        if (archRes.status === 404) return sendJson(res, 404, { error: `Chess.com player "${uname}" not found.` });
        if (!archRes.ok) return sendJson(res, 502, { error: `Chess.com API error (HTTP ${archRes.status}).` });
        const archJson = await archRes.json();
        const archives = Array.isArray(archJson.archives) ? archJson.archives : [];
        if (!archives.length) return sendJson(res, 200, { site, username: uname, games: [] });

        let collected = [];
        for (let i = archives.length - 1; i >= 0 && collected.length < 20 && i >= archives.length - 2; i--) {
          const gRes = await fetch(archives[i], { headers, signal: AbortSignal.timeout(8000) });
          if (!gRes.ok) continue;
          const gJson = await gRes.json();
          const list = Array.isArray(gJson.games) ? gJson.games.slice().reverse() : [];
          for (const g of list) {
            if (!g.pgn || collected.length >= 20) continue;
            const wName = g.white?.username || "White";
            const bName = g.black?.username || "Black";
            const isW = wName.toLowerCase() === uname.toLowerCase();
            const myRes = isW ? g.white?.result : g.black?.result;
            const outcome = myRes === "win" ? "win" : (["agreed","repetition","stalemate","insufficient","50move","timevsinsufficient"].includes(myRes) ? "draw" : "loss");
            const oppName = isW ? bName : wName;
            const resStr = g.white?.result === "win" ? "1-0" : (g.black?.result === "win" ? "0-1" : "1/2-1/2");
            collected.push({
              id: String(g.uuid || g.url || collected.length),
              source: "chesscom",
              opponent: oppName,
              white: wName,
              black: bName,
              time_control: String(g.time_control || g.time_class || "—"),
              result: resStr,
              outcome,
              elo_change: 0,
              pgn: g.pgn,
              url: g.url || ""
            });
          }
        }
        return sendJson(res, 200, { site, username: uname, games: collected });
      }

      // Lichess NDJSON public API
      const lRes = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(uname)}?max=20&pgnInJson=true&opening=true&perfType=bullet,blitz,rapid,classical`, {
        headers: { ...headers, Accept: "application/x-ndjson" },
        signal: AbortSignal.timeout(8000)
      });
      if (lRes.status === 404) return sendJson(res, 404, { error: `Lichess player "${uname}" not found.` });
      if (!lRes.ok) return sendJson(res, 502, { error: `Lichess API error (HTTP ${lRes.status}).` });
      const rawText = await lRes.text();
      const games = [];
      for (const line of rawText.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        let g;
        try { g = JSON.parse(trimmed); } catch { continue; }
        if (!g.pgn) continue;
        const wName = g.players?.white?.user?.name || "Anonymous";
        const bName = g.players?.black?.user?.name || "Anonymous";
        const isW = wName.toLowerCase() === uname.toLowerCase();
        const resStr = g.winner === "white" ? "1-0" : (g.winner === "black" ? "0-1" : "1/2-1/2");
        const outcome = !g.winner ? "draw" : ((g.winner === "white" && isW) || (g.winner === "black" && !isW) ? "win" : "loss");
        const oppName = isW ? bName : wName;
        const tc = g.clock ? `${g.clock.initial}+${g.clock.increment}` : (g.speed || "—");
        games.push({
          id: String(g.id || games.length),
          source: "lichess",
          opponent: oppName,
          white: wName,
          black: bName,
          time_control: tc,
          result: resStr,
          outcome,
          elo_change: isW ? (g.players?.white?.ratingDiff || 0) : (g.players?.black?.ratingDiff || 0),
          pgn: g.pgn,
          url: `https://lichess.org/${g.id}`
        });
      }
      return sendJson(res, 200, { site, username: uname, games });
    }

    /* ───── $0.00 PaperChess Pro & Diamond Subscriptions (No Card Required!) ───── */
    if (req.method === "POST" && pathname === "/api/plans/subscribe") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to claim your $0.00 plan." });
      const { plan } = await readJson(req);
      const clean = plan === "pro" ? "pro" : plan === "diamond" ? "diamond" : "";
      // If downgrading, unequip any flair that requires the higher plan
      let nextFlair = u.flair || "";
      if (clean === "" && (nextFlair === "😎" || nextFlair === "💎")) nextFlair = "";
      if (clean === "pro" && nextFlair === "💎") nextFlair = "";
      db.prepare("UPDATE users SET plan = ?, flair = ? WHERE id = ?").run(clean, nextFlair, u.id);
      const fresh = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id);
      return sendJson(res, 200, { ok: true, user: publicUser(fresh) });
    }

    /* ───── Skills & Brilliants Sync ───── */
    if (req.method === "POST" && pathname === "/api/stats/skills") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to sync badges." });
      const body = await readJson(req);
      const allowed = ["castles", "captures", "checks", "forks", "enpassant", "sacrifices", "promotions", "checkmates"];
      const curRow = db.prepare("SELECT brilliants_count, skills_json FROM users WHERE id = ?").get(u.id);
      let curSkills = {};
      try { curSkills = JSON.parse(curRow?.skills_json || "{}") || {}; } catch {}
      const incoming = body.skills && typeof body.skills === "object" ? body.skills : {};
      for (const k of allowed) {
        if (incoming[k] !== undefined) {
          const n = Math.max(0, Math.min(9999, Math.floor(Number(incoming[k]) || 0)));
          curSkills[k] = Math.max(Number(curSkills[k] || 0), n);
        }
      }
      const addBril = Math.max(0, Math.min(20, Math.floor(Number(body.addBrilliants) || 0)));
      const nextBril = Math.min(99999, Number(curRow?.brilliants_count || 0) + addBril);
      db.prepare("UPDATE users SET brilliants_count = ?, skills_json = ? WHERE id = ?").run(nextBril, JSON.stringify(curSkills), u.id);
      const fresh = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id);
      return sendJson(res, 200, { ok: true, user: publicUser(fresh) });
    }

    /* ───── Following & Live Game Alerts ───── */
    if (req.method === "POST" && pathname === "/api/follows/toggle") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to follow players." });
      const { username } = await readJson(req);
      const target = db.prepare("SELECT id, username, is_banned FROM users WHERE username = ?").get(String(username || "").trim());
      if (!target || target.is_banned) return sendJson(res, 404, { error: "Player not found." });
      if (target.id === u.id) return sendJson(res, 400, { error: "You cannot follow yourself." });
      if (isBlockedEither(u.id, target.id)) return sendJson(res, 403, { error: "Cannot follow a blocked player." });
      const existing = db.prepare("SELECT 1 FROM follows WHERE follower_id = ? AND target_id = ?").get(u.id, target.id);
      if (existing) {
        db.prepare("DELETE FROM follows WHERE follower_id = ? AND target_id = ?").run(u.id, target.id);
        return sendJson(res, 200, { following: false, notifyLive: false, followerCount: db.prepare("SELECT COUNT(*) AS c FROM follows WHERE target_id = ?").get(target.id).c });
      }
      db.prepare("INSERT INTO follows (follower_id, target_id, notify_live) VALUES (?, ?, 1)").run(u.id, target.id);
      sendToUser(target.id, { type: "follow_new", from: u.username });
      return sendJson(res, 200, { following: true, notifyLive: true, followerCount: db.prepare("SELECT COUNT(*) AS c FROM follows WHERE target_id = ?").get(target.id).c });
    }

    if (req.method === "POST" && pathname === "/api/follows/notify") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const { username, notify } = await readJson(req);
      const target = db.prepare("SELECT id FROM users WHERE username = ?").get(String(username || "").trim());
      if (!target) return sendJson(res, 404, { error: "Player not found." });
      db.prepare("UPDATE follows SET notify_live = ? WHERE follower_id = ? AND target_id = ?").run(notify ? 1 : 0, u.id, target.id);
      return sendJson(res, 200, { ok: true, notifyLive: !!notify });
    }

    /* ───── Profile Notes (Instagram Notes style + Likes, Replies & Censor) ───── */
    if (req.method === "GET" && pathname.startsWith("/api/posts/")) {
      const uname = decodeURIComponent(pathname.slice("/api/posts/".length)).trim();
      const target = db.prepare("SELECT id, username FROM users WHERE username = ? AND is_banned = 0").get(uname);
      if (!target) return sendJson(res, 404, { error: "Player not found." });
      const me = getSessionUser(req);
      const rows = db.prepare(`
        SELECT id, text, created_at FROM profile_posts WHERE user_id = ? ORDER BY id DESC LIMIT 12
      `).all(target.id);
      const posts = rows.map(r => {
        const likes = db.prepare("SELECT COUNT(*) AS c FROM post_likes WHERE post_id = ?").get(r.id).c;
        const likedByMe = me ? !!db.prepare("SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?").get(r.id, me.id) : false;
        const comments = db.prepare(`
          SELECT c.id, c.text, c.created_at, u.username, u.avatar, u.flair
          FROM post_comments c JOIN users u ON u.id = c.user_id
          WHERE c.post_id = ? ORDER BY c.id ASC LIMIT 20
        `).all(r.id);
        return { ...r, likeCount: likes, likedByMe, comments };
      });
      return sendJson(res, 200, { posts });
    }

    if (req.method === "POST" && pathname === "/api/posts") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to post a note." });
      const { text } = await readJson(req);
      const clean = censorText(String(text || "").replace(/[\r\n]+/g, " ").trim().slice(0, 180));
      if (!clean) return sendJson(res, 400, { error: "Write something first!" });
      const info = db.prepare("INSERT INTO profile_posts (user_id, text) VALUES (?, ?)").run(u.id, clean);
      // Notify followers!
      const followers = db.prepare("SELECT follower_id FROM follows WHERE target_id = ?").all(u.id);
      const notifMsg = `📝 ${u.username} posted: "${clean.slice(0, 80)}${clean.length > 80 ? "…" : ""}"`;
      for (const f of followers) {
        if (isBlockedEither(u.id, f.follower_id)) continue;
        db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(f.follower_id, notifMsg);
        sendToUser(f.follower_id, { type: "post_new", from: u.username, text: notifMsg });
      }
      return sendJson(res, 201, { ok: true, id: info.lastInsertRowid, text: clean });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/posts/")) {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const id = Number(pathname.slice("/api/posts/".length));
      const row = db.prepare("SELECT user_id FROM profile_posts WHERE id = ?").get(id);
      if (!row) return sendJson(res, 404, { error: "Note not found." });
      if (row.user_id !== u.id && u.role !== "admin") return sendJson(res, 403, { error: "Not authorized." });
      db.prepare("DELETE FROM profile_posts WHERE id = ?").run(id);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && /^\/api\/posts\/\d+\/like$/.test(pathname)) {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to like notes." });
      const id = Number(pathname.split("/")[3]);
      const exists = db.prepare("SELECT 1 FROM profile_posts WHERE id = ?").get(id);
      if (!exists) return sendJson(res, 404, { error: "Note not found." });
      const liked = db.prepare("SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?").get(id, u.id);
      if (liked) db.prepare("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?").run(id, u.id);
      else db.prepare("INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)").run(id, u.id);
      const count = db.prepare("SELECT COUNT(*) AS c FROM post_likes WHERE post_id = ?").get(id).c;
      return sendJson(res, 200, { liked: !liked, likeCount: count });
    }

    if (req.method === "POST" && /^\/api\/posts\/\d+\/comment$/.test(pathname)) {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in to reply." });
      const id = Number(pathname.split("/")[3]);
      const post = db.prepare("SELECT user_id FROM profile_posts WHERE id = ?").get(id);
      if (!post) return sendJson(res, 404, { error: "Note not found." });
      if (isBlockedEither(u.id, post.user_id)) return sendJson(res, 403, { error: "Cannot reply (player is blocked)." });
      const { text } = await readJson(req);
      const clean = censorText(String(text || "").replace(/[\r\n]+/g, " ").trim().slice(0, 140));
      if (!clean) return sendJson(res, 400, { error: "Reply cannot be empty." });
      db.prepare("INSERT INTO post_comments (post_id, user_id, text) VALUES (?, ?, ?)").run(id, u.id, clean);
      if (post.user_id !== u.id) {
        const msgTxt = `💬 ${u.username} replied to your note: "${clean.slice(0, 70)}"`;
        db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(post.user_id, msgTxt);
        sendToUser(post.user_id, { type: "post_new", from: u.username, text: msgTxt });
      }
      return sendJson(res, 201, { ok: true, text: clean });
    }

    /* ───── Pinning & Game Collections ───── */
    if (req.method === "POST" && pathname === "/api/games/pin") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const { gameId } = await readJson(req);
      const row = db.prepare("SELECT id, is_pinned FROM games WHERE id = ? AND user_id = ?").get(Number(gameId), u.id);
      if (!row) return sendJson(res, 404, { error: "Game not found." });
      const next = row.is_pinned ? 0 : 1;
      db.prepare("UPDATE games SET is_pinned = ? WHERE id = ?").run(next, row.id);
      return sendJson(res, 200, { ok: true, id: row.id, is_pinned: next });
    }

    if (req.method === "POST" && pathname === "/api/games/collection") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const { gameId, collection } = await readJson(req);
      const row = db.prepare("SELECT id FROM games WHERE id = ? AND user_id = ?").get(Number(gameId), u.id);
      if (!row) return sendJson(res, 404, { error: "Game not found." });
      const clean = String(collection || "").replace(/[\r\n]+/g, " ").trim().slice(0, 24);
      db.prepare("UPDATE games SET collection = ? WHERE id = ?").run(clean, row.id);
      return sendJson(res, 200, { ok: true, id: row.id, collection: clean });
    }

    /* ───── Notifications (offline + live report replies) ───── */
    if (req.method === "GET" && pathname === "/api/notifications") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 200, { notifications: [] });
      const rows = db.prepare("SELECT id, text, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 15").all(u.id);
      return sendJson(res, 200, { notifications: rows });
    }
    if (req.method === "POST" && pathname === "/api/notifications/clear") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      db.prepare("DELETE FROM notifications WHERE user_id = ?").run(u.id);
      return sendJson(res, 200, { ok: true });
    }

    /* ───── Blocking & Reporting ───── */
    if (req.method === "GET" && pathname === "/api/blocks") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const rows = db.prepare(`
        SELECT u.id, u.username, u.avatar, u.flair, u.tag, u.tag_color
        FROM blocks b
        JOIN users u ON u.id = b.blocked_id
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC
      `).all(u.id);
      return sendJson(res, 200, { blocked: rows });
    }

    if (req.method === "POST" && pathname === "/api/blocks/toggle") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Log in first." });
      const { username } = await readJson(req);
      const target = db.prepare("SELECT id, username FROM users WHERE username = ?").get(String(username || "").trim());
      if (!target) return sendJson(res, 404, { error: "Player not found." });
      if (target.id === u.id) return sendJson(res, 400, { error: "You cannot block yourself." });
      if (isBlocked(u.id, target.id)) {
        db.prepare("DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?").run(u.id, target.id);
        return sendJson(res, 200, { blocked: false, message: `Unblocked ${target.username}.` });
      }
      db.prepare("INSERT OR IGNORE INTO blocks (user_id, blocked_id) VALUES (?, ?)").run(u.id, target.id);
      db.prepare("DELETE FROM friendships WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)").run(u.id, target.id, target.id, u.id);
      return sendJson(res, 200, { blocked: true, message: `Blocked ${target.username}.` });
    }

    if (req.method === "POST" && pathname === "/api/bugs") {
      if (!checkRateLimit(`bug:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
        return sendJson(res, 429, { error: "Too many bug reports right now. Try again in a few minutes." });
      }
      const u = getSessionUser(req);
      const { title, category, details, contact } = await readJson(req);
      const cleanTitle = String(title || "").replace(/[\r\n]+/g, " ").trim().slice(0, 60);
      const cleanCat = String(category || "UI / Visual").trim().slice(0, 32);
      const cleanDetails = String(details || "").trim().slice(0, 600);
      const cleanContact = String(contact || (u ? u.username : "Guest")).trim().slice(0, 40);
      if (cleanTitle.length < 3) return sendJson(res, 400, { error: "Add a short title (at least 3 characters)." });
      if (cleanDetails.length < 5) return sendJson(res, 400, { error: "Describe what went wrong (at least 5 characters)." });
      const combined = `[From: ${cleanContact}] ${cleanDetails}`.slice(0, 650);
      db.prepare("INSERT INTO reports (reporter_id, target_username, reason, details, pgn) VALUES (?, ?, ?, ?, ?)")
        .run(u ? u.id : null, `BUG: ${cleanTitle}`, `Bug · ${cleanCat}`, combined, "");
      return sendJson(res, 201, { ok: true, message: "Bug report sent straight to Paper!" });
    }

    if (req.method === "POST" && pathname === "/api/reports") {
      const u = getSessionUser(req);
      if (!u) return sendJson(res, 401, { error: "Sign in to submit a report." });
      const { username, reason, details, pgn } = await readJson(req);
      const targetName = String(username || "").trim().slice(0, 32);
      const cleanReason = String(reason || "Other").trim().slice(0, 40);
      const cleanDetails = String(details || "").trim().slice(0, 400);
      const cleanPgn = String(pgn || "").slice(0, 8000);
      if (!targetName) return sendJson(res, 400, { error: "Missing player username." });
      if (targetName.toLowerCase() === u.username.toLowerCase()) return sendJson(res, 400, { error: "You cannot report yourself." });
      db.prepare("INSERT INTO reports (reporter_id, target_username, reason, details, pgn) VALUES (?, ?, ?, ?, ?)")
        .run(u.id, targetName, cleanReason, cleanDetails, cleanPgn);
      return sendJson(res, 201, { ok: true, message: `Report submitted against ${targetName}.` });
    }

    /* ───── Admin-Only Endpoints ───── */
    if (pathname.startsWith("/api/admin/")) {
      const admin = getSessionUser(req);
      if (!admin || admin.role !== "admin") {
        return sendJson(res, 403, { error: "Admin privileges required." });
      }

      // GET /api/admin/users
      if (req.method === "GET" && pathname === "/api/admin/users") {
        const users = db.prepare(`
          SELECT id, username, role, elo_rapid, elo_blitz, elo_bullet, elo_puzzle, tag, tag_color, avatar, flair, banner, bio, theme_code, is_banned, ban_reason, wins, losses, draws, created_at
          FROM users
          ORDER BY id ASC
        `).all().map(publicUser);
        return sendJson(res, 200, { users });
      }

      // GET /api/notifications
      // (handled below outside /api/admin/)
      // GET /api/admin/reports
      if (req.method === "GET" && pathname === "/api/admin/reports") {
        const rows = db.prepare(`
          SELECT r.id, r.reporter_id, r.target_username, r.reason, r.details, r.pgn, r.status, r.admin_note, r.created_at, u.username AS reporter
          FROM reports r
          LEFT JOIN users u ON u.id = r.reporter_id
          ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.id DESC
          LIMIT 50
        `).all();
        return sendJson(res, 200, { reports: rows });
      }

      // POST /api/admin/reports/resolve
      if (req.method === "POST" && pathname === "/api/admin/reports/resolve") {
        const { reportId, status, note } = await readJson(req);
        const ALLOWED_REPORT_STATUSES = [
          "open", "resolved", "dismissed",
          "Working as Intended", "Clickbait", "Fixed", "Not Fixed", "Go fix it yourself"
        ];
        const st = ALLOWED_REPORT_STATUSES.includes(status) ? status : "Fixed";
        const cleanNote = String(note || "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
        const rep = db.prepare("SELECT id, reporter_id, target_username FROM reports WHERE id = ?").get(Number(reportId));
        if (!rep) return sendJson(res, 404, { error: "Report not found." });
        db.prepare("UPDATE reports SET status = ?, admin_note = ? WHERE id = ?").run(st, cleanNote, rep.id);

        if (rep.reporter_id && st !== "open") {
          const isBug = String(rep.target_username || "").startsWith("BUG:");
          const label = isBug ? rep.target_username.replace(/^BUG:\s*/, "") : `Report on ${rep.target_username}`;
          const notifText = `${isBug ? "🐞" : "⚑"} ${label} → "${st}"${cleanNote ? ` — ${cleanNote}` : ""}`;
          db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(rep.reporter_id, notifText);
          sendToUser(rep.reporter_id, { type: "report_update", text: notifText, status: st });
        }
        return sendJson(res, 200, { ok: true, status: st, notified: !!rep.reporter_id });
      }

      // POST /api/admin/tag
      if (req.method === "POST" && pathname === "/api/admin/tag") {
        const { userId, tag, tagColor } = await readJson(req);
        const id = Number(userId);
        const cleanTag = String(tag || "").trim().slice(0, 16);
        const cleanColor = VALID_TAG_COLORS.has(tagColor) ? tagColor : "green";
        const target = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!target) return sendJson(res, 404, { error: "User not found." });
        db.prepare("UPDATE users SET tag = ?, tag_color = ? WHERE id = ?").run(cleanTag, cleanColor, id);
        return sendJson(res, 200, { user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
      }

      // POST /api/admin/ban
      if (req.method === "POST" && pathname === "/api/admin/ban") {
        const { userId, banned, reason } = await readJson(req);
        const id = Number(userId);
        if (id === admin.id) return sendJson(res, 400, { error: "You cannot ban yourself." });
        const target = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
        if (!target) return sendJson(res, 404, { error: "User not found." });
        const flag = banned ? 1 : 0;
        const cleanReason = flag ? String(reason || "Violation of rules").trim().slice(0, 120) : "";
        db.prepare("UPDATE users SET is_banned = ?, ban_reason = ? WHERE id = ?").run(flag, cleanReason, id);
        if (flag) db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
        return sendJson(res, 200, { user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
      }

      // POST /api/admin/elo
      if (req.method === "POST" && pathname === "/api/admin/elo") {
        const { userId, field, value } = await readJson(req);
        const allowed = new Set(["elo_rapid", "elo_blitz", "elo_bullet", "elo_puzzle"]);
        if (!allowed.has(field)) return sendJson(res, 400, { error: "Invalid Elo field." });
        const id = Number(userId);
        const next = Math.max(100, Math.min(5000, Math.round(Number(value) || 1200)));
        db.prepare(`UPDATE users SET ${field} = ? WHERE id = ?`).run(next, id);
        return sendJson(res, 200, { user: publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id)) });
      }

      return sendJson(res, 404, { error: "Unknown admin endpoint." });
    }

    return sendJson(res, 404, { error: "Unknown API endpoint." });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || "Server error" });
  }
}

/* ───── HTTP Server (Static + COOP/COEP + API) ───── */
const server = http.createServer((req, res) => {
  // Required for Emscripten pthreads / SharedArrayBuffer in Stockfish 12 & 10 WASM
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  const rawUrl = req.url || "/";
  const qIdx = rawUrl.indexOf("?");
  const urlPath = decodeURIComponent(qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl);
  const search = qIdx >= 0 ? rawUrl.slice(qIdx) : "";
  if (urlPath.startsWith("/api/")) {
    // Allow Offline-Bundled Tauri Desktop App to reach online APIs cleanly
    const origin = String(req.headers.origin || "");
    if (["tauri://localhost", "http://tauri.localhost", "https://tauri.localhost"].includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
    }
    handleApi(req, res, urlPath);
    return;
  }

  // Clean SPA tab routes (served from index.html so SF19 Lite WASM, WS & TTS stay alive)
  const SPA_ROUTES = new Set(["/home", "/play", "/analyse", "/analyze", "/puzzles", "/learn", "/chess", "/minigames", "/community", "/news", "/download"]);
  const lowerPath = urlPath.toLowerCase();
  if (lowerPath.length > 1 && lowerPath.endsWith("/")) {
    const trimmed = lowerPath.replace(/\/+$/, "");
    if (SPA_ROUTES.has(trimmed)) {
      res.writeHead(301, { Location: trimmed + search });
      res.end();
      return;
    }
  }

  res.setHeader("Cache-Control", "no-cache");
  const isSpaRoute = SPA_ROUTES.has(lowerPath);
  const rel = (urlPath === "/" || isSpaRoute) ? "/index.html" : urlPath;
  const full = path.normalize(path.join(ROOT, rel));

  // Block direct access to SQLite DB or server code
  if (!full.startsWith(ROOT) || path.basename(full) === "paperchess.db" || full.endsWith(".db-journal") || full.endsWith(".db-wal")) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(full, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": stat.size
    });
    fs.createReadStream(full).pipe(res);
  });
});

/* ───── Authoritative Server-Side Chess Rules (Move Validation) ───── */
const FILES = "abcdefgh";
const pColor = p => p ? (p === p.toUpperCase() ? "w" : "b") : null;
const oppCol = c => c === "w" ? "b" : "w";
const idxToSq = (r, c) => FILES[c] + (8 - r);
const sqToRC = sq => [8 - parseInt(sq[1], 10), FILES.indexOf(sq[0])];

function createStartState() {
  return {
    board: [
      ["r","n","b","q","k","b","n","r"],
      ["p","p","p","p","p","p","p","p"],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      ["P","P","P","P","P","P","P","P"],
      ["R","N","B","Q","K","B","N","R"]
    ],
    turn: "w",
    castling: { K: true, Q: true, k: true, q: true },
    ep: null,
    halfmove: 0,
    fullmove: 1
  };
}

function cloneState(s) {
  return {
    board: s.board.map(r => r.slice()),
    turn: s.turn,
    castling: { ...s.castling },
    ep: s.ep ? [s.ep[0], s.ep[1]] : null,
    halfmove: s.halfmove,
    fullmove: s.fullmove
  };
}

function stateKey(s) {
  let out = "";
  for (let r = 0; r < 8; r++) {
    let e = 0;
    for (let c = 0; c < 8; c++) {
      const p = s.board[r][c];
      if (!p) e++; else { if (e) { out += e; e = 0; } out += p; }
    }
    if (e) out += e;
    if (r < 7) out += "/";
  }
  const cs = (s.castling.K?"K":"")+(s.castling.Q?"Q":"")+(s.castling.k?"k":"")+(s.castling.q?"q":"");
  return `${out} ${s.turn} ${cs||"-"} ${s.ep?idxToSq(s.ep[0],s.ep[1]):"-"}`;
}

function findKing(board, col) {
  const k = col === "w" ? "K" : "k";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === k) return [r, c];
  return null;
}

function isSquareAttacked(board, tr, tc, byCol) {
  const pawn = byCol === "w" ? "P" : "p";
  const pr = byCol === "w" ? tr + 1 : tr - 1;
  if (pr >= 0 && pr < 8) {
    if (tc > 0 && board[pr][tc - 1] === pawn) return true;
    if (tc < 7 && board[pr][tc + 1] === pawn) return true;
  }
  const knight = byCol === "w" ? "N" : "n";
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const r = tr + dr, c = tc + dc;
    if (r>=0&&r<8&&c>=0&&c<8&&board[r][c]===knight) return true;
  }
  const king = byCol === "w" ? "K" : "k";
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const r = tr + dr, c = tc + dc;
    if (r>=0&&r<8&&c>=0&&c<8&&board[r][c]===king) return true;
  }
  const rook = byCol === "w" ? "R" : "r", queen = byCol === "w" ? "Q" : "q", bishop = byCol === "w" ? "B" : "b";
  for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    let r = tr + dr, c = tc + dc;
    while (r>=0&&r<8&&c>=0&&c<8) {
      const p = board[r][c];
      if (p) { if (p === rook || p === queen) return true; break; }
      r += dr; c += dc;
    }
  }
  for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
    let r = tr + dr, c = tc + dc;
    while (r>=0&&r<8&&c>=0&&c<8) {
      const p = board[r][c];
      if (p) { if (p === bishop || p === queen) return true; break; }
      r += dr; c += dc;
    }
  }
  return false;
}

function inCheck(board, col) {
  const k = findKing(board, col);
  return k ? isSquareAttacked(board, k[0], k[1], oppCol(col)) : false;
}

function applyMoveFast(state, m) {
  const s = cloneState(state);
  const b = s.board, p = m.piece;
  b[m.fr][m.fc] = null;
  if (m.isEP) b[m.fr][m.tc] = null;
  b[m.tr][m.tc] = m.promo ? (s.turn === "w" ? m.promo.toUpperCase() : m.promo) : p;
  if (m.castle === "K") { b[m.tr][5] = b[m.tr][7]; b[m.tr][7] = null; }
  else if (m.castle === "Q") { b[m.tr][3] = b[m.tr][0]; b[m.tr][0] = null; }
  if (p === "K") { s.castling.K = false; s.castling.Q = false; }
  if (p === "k") { s.castling.k = false; s.castling.q = false; }
  if (m.fr===7&&m.fc===7 || m.tr===7&&m.tc===7) s.castling.K = false;
  if (m.fr===7&&m.fc===0 || m.tr===7&&m.tc===0) s.castling.Q = false;
  if (m.fr===0&&m.fc===7 || m.tr===0&&m.tc===7) s.castling.k = false;
  if (m.fr===0&&m.fc===0 || m.tr===0&&m.tc===0) s.castling.q = false;
  s.ep = m.doublePush ? [(m.fr + m.tr) / 2, m.fc] : null;
  s.halfmove = (p.toLowerCase() === "p" || m.captured) ? 0 : s.halfmove + 1;
  if (s.turn === "b") s.fullmove++;
  s.turn = oppCol(s.turn);
  return s;
}

function generateLegalMoves(state) {
  const moves = [], { board, turn, castling, ep } = state;
  const dir = turn === "w" ? -1 : 1, startRank = turn === "w" ? 6 : 1, promoRank = turn === "w" ? 0 : 7;
  const tryPush = m => { if (!inCheck(applyMoveFast(state, m).board, turn)) moves.push(m); };

  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = board[r][c];
    if (!p || pColor(p) !== turn) continue;
    const t = p.toLowerCase();
    if (t === "p") {
      const r1 = r + dir;
      if (r1 >= 0 && r1 < 8 && !board[r1][c]) {
        if (r1 === promoRank) for (const pr of ["q","r","b","n"]) tryPush({ fr:r, fc:c, tr:r1, tc:c, piece:p, promo:pr });
        else {
          tryPush({ fr:r, fc:c, tr:r1, tc:c, piece:p });
          if (r === startRank && !board[r + dir * 2][c]) tryPush({ fr:r, fc:c, tr:r + dir * 2, tc:c, piece:p, doublePush:true });
        }
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (r1 < 0 || r1 >= 8 || nc < 0 || nc >= 8) continue;
        const target = board[r1][nc];
        if (target && pColor(target) !== turn) {
          if (r1 === promoRank) for (const pr of ["q","r","b","n"]) tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured:target, promo:pr });
          else tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured:target });
        } else if (ep && ep[0] === r1 && ep[1] === nc) {
          tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured: board[r][nc], isEP:true });
        }
      }
    } else if (t === "n") {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr<0||nr>7||nc<0||nc>7) continue;
        const target = board[nr][nc];
        if (target && pColor(target) === turn) continue;
        tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target||null });
      }
    } else if (t === "b" || t === "r" || t === "q") {
      const dirs = t === "b" ? [[1,1],[1,-1],[-1,1],[-1,-1]] : t === "r" ? [[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (nr>=0&&nr<8&&nc>=0&&nc<8) {
          const target = board[nr][nc];
          if (target) { if (pColor(target) !== turn) tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target }); break; }
          tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p });
          nr += dr; nc += dc;
        }
      }
    } else if (t === "k") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (nr<0||nr>7||nc<0||nc>7) continue;
        const target = board[nr][nc];
        if (target && pColor(target) === turn) continue;
        tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target||null });
      }
      if (!inCheck(board, turn)) {
        const kr = turn === "w" ? 7 : 0;
        if (r === kr && c === 4) {
          if (castling[turn === "w" ? "K" : "k"] && !board[kr][5] && !board[kr][6] && !isSquareAttacked(board, kr, 5, oppCol(turn)) && !isSquareAttacked(board, kr, 6, oppCol(turn)))
            tryPush({ fr:kr, fc:4, tr:kr, tc:6, piece:p, castle:"K" });
          if (castling[turn === "w" ? "Q" : "q"] && !board[kr][3] && !board[kr][2] && !board[kr][1] && !isSquareAttacked(board, kr, 3, oppCol(turn)) && !isSquareAttacked(board, kr, 2, oppCol(turn)))
            tryPush({ fr:kr, fc:4, tr:kr, tc:2, piece:p, castle:"Q" });
        }
      }
    }
  }
  return moves;
}

function moveToSan(state, m, legalMoves) {
  let san = "";
  if (m.castle === "K") san = "O-O";
  else if (m.castle === "Q") san = "O-O-O";
  else {
    const t = m.piece.toLowerCase();
    if (t === "p") {
      if (m.captured) san += FILES[m.fc] + "x";
      san += idxToSq(m.tr, m.tc);
      if (m.promo) san += "=" + m.promo.toUpperCase();
    } else {
      san += t.toUpperCase();
      const others = legalMoves.filter(o => o.piece === m.piece && o.tr === m.tr && o.tc === m.tc && (o.fr !== m.fr || o.fc !== m.fc));
      if (others.length) {
        if (!others.some(o => o.fc === m.fc)) san += FILES[m.fc];
        else if (!others.some(o => o.fr === m.fr)) san += (8 - m.fr);
        else san += idxToSq(m.fr, m.fc);
      }
      if (m.captured) san += "x";
      san += idxToSq(m.tr, m.tc);
    }
  }
  const next = applyMoveFast(state, m);
  if (inCheck(next.board, next.turn)) san += generateLegalMoves(next).length === 0 ? "#" : "+";
  return san;
}

function uciToLegalMove(legal, uci) {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  const [fr, fc] = sqToRC(uci.slice(0, 2));
  const [tr, tc] = sqToRC(uci.slice(2, 4));
  const pr = uci[4] ? uci[4].toLowerCase() : "";
  return legal.find(m => m.fr===fr && m.fc===fc && m.tr===tr && m.tc===tc && (m.promo||"")===pr) || null;
}

/* ───── Real-Time Online Chess (Zero-Dependency RFC 6455 WebSocket) ───── */
const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
const wsClients = new Set();        // Set<client>
const matchQueues = new Map();      // tc -> client[]
const onlineRooms = new Map();      // code -> room

function wsSend(socket, obj) {
  if (!socket || socket.destroyed || !socket.writable) return;
  const payload = Buffer.from(JSON.stringify(obj), "utf8");
  let header;
  if (payload.length < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81; // FIN + text
    header[1] = payload.length;
  } else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(payload.length), 2);
  }
  try { socket.write(Buffer.concat([header, payload])); } catch {}
}

function getOnlineUserIds() {
  const ids = new Set();
  wsClients.forEach(c => { if (c.user) ids.add(c.user.id); });
  return ids;
}

function sendToUser(userId, obj) {
  wsClients.forEach(c => { if (c.user && c.user.id === userId) wsSend(c.socket, obj); });
}

function findOnlineClientsByName(username) {
  const lower = String(username || "").trim().toLowerCase();
  const out = [];
  wsClients.forEach(c => {
    if (!c.socket || c.socket.destroyed || !c.socket.writable) return;
    const nm = c.user ? c.user.username.toLowerCase() : c.guestName.toLowerCase();
    if (nm === lower) out.push(c);
  });
  return out;
}

function activeGamesList() {
  const list = [];
  onlineRooms.forEach((room, code) => {
    if (room.waiting || room.ended) return;
    list.push({
      code,
      tc: room.tc.label,
      white: clientPublic(room.white),
      black: clientPublic(room.black),
      moveCount: room.moves.length,
      spectators: room.spectators ? room.spectators.size : 0
    });
  });
  return list;
}

function broadcastPresence() {
  const msg = { type: "presence", online: wsClients.size, playing: onlineRooms.size, activeGames: activeGamesList() };
  wsClients.forEach(c => wsSend(c.socket, msg));
}

function broadcastRoomSpectators(room) {
  if (!room || !room.spectators) return;
  const payload = { type: "spectators_update", count: room.spectators.size };
  wsSend(room.white.socket, payload);
  wsSend(room.black.socket, payload);
  room.spectators.forEach(s => wsSend(s.socket, payload));
}

function leaveSpectating(client) {
  if (!client.spectateCode) return;
  const room = onlineRooms.get(client.spectateCode);
  if (room && room.spectators) {
    room.spectators.delete(client);
    broadcastRoomSpectators(room);
  }
  client.spectateCode = null;
}

function parseTc(tc) {
  if (!tc || tc === "unlimited") return { baseMs: 0, incMs: 0, label: "unlimited" };
  const [sec, inc] = String(tc).split("+").map(Number);
  return { baseMs: Math.max(0, (sec || 0) * 1000), incMs: Math.max(0, (inc || 0) * 1000), label: `${sec}+${inc || 0}` };
}

function roomCodeGen() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return onlineRooms.has(code) ? roomCodeGen() : code;
}

function clientPublic(c) {
  const cat = c.tcCat || "elo_rapid";
  return {
    id: c.id,
    userId: c.user ? c.user.id : null,
    username: c.user ? c.user.username : c.guestName,
    tag: c.user ? c.user.tag : "",
    tagColor: c.user ? c.user.tag_color : "grey",
    avatar: c.user ? (c.user.avatar || "") : "",
    flair: c.user ? (c.user.flair || "") : "",
    themeCode: c.user ? (c.user.theme_code || "") : "",
    elo: c.user ? (c.user[cat] || c.user.elo_rapid) : 1200,
    isGuest: !c.user
  };
}

function removeFromQueues(client) {
  matchQueues.forEach((arr, key) => {
    const idx = arr.indexOf(client);
    if (idx !== -1) arr.splice(idx, 1);
    if (arr.length === 0) matchQueues.delete(key);
  });
}

const seriesScores = new Map(); // pairKey -> Map(ident -> score)

function clientIdent(c) {
  return c.user ? `u:${c.user.id}` : `g:${c.guestName.toLowerCase()}`;
}
function pairKey(c1, c2) {
  return [clientIdent(c1), clientIdent(c2)].sort().join("::");
}
function getPairScores(c1, c2) {
  const m = seriesScores.get(pairKey(c1, c2));
  const id1 = clientIdent(c1), id2 = clientIdent(c2);
  return { [id1]: m ? (m.get(id1) || 0) : 0, [id2]: m ? (m.get(id2) || 0) : 0 };
}
function addPairScore(c1, c2, add1, add2) {
  const key = pairKey(c1, c2);
  let m = seriesScores.get(key);
  if (!m) { m = new Map(); seriesScores.set(key, m); }
  const id1 = clientIdent(c1), id2 = clientIdent(c2);
  m.set(id1, (m.get(id1) || 0) + add1);
  m.set(id2, (m.get(id2) || 0) + add2);
}

function startOnlineRoom(c1, c2, tcRaw, forcedCode = null, fixedColors = false) {
  removeFromQueues(c1);
  removeFromQueues(c2);
  c1.lastMatch = null; c2.lastMatch = null;
  c1.rematchOffered = false; c2.rematchOffered = false;
  const tc = parseTc(tcRaw);
  const cat = eloCategoryFromTc(tc.label);
  c1.tcCat = cat; c2.tcCat = cat;
  const swap = fixedColors ? false : Math.random() < 0.5;
  const white = swap ? c1 : c2;
  const black = swap ? c2 : c1;
  const code = forcedCode || roomCodeGen();
  const startState = createStartState();
  const repMap = new Map();
  repMap.set(stateKey(startState), 1);
  const room = {
    code,
    tc,
    cat,
    white,
    black,
    spectators: new Set(),
    state: startState,
    repMap,
    turn: "w",
    moves: [], // [{ uci, san }]
    timeMs: { w: tc.baseMs, b: tc.baseMs },
    lastMoveTs: null,
    drawOfferBy: null,
    ended: false,
    timer: null
  };
  white.roomCode = code; white.color = "w";
  black.roomCode = code; black.color = "b";
  onlineRooms.set(code, room);

  if (tc.baseMs > 0) {
    room.timer = setInterval(() => {
      if (room.ended || !room.lastMoveTs) return;
      const elapsed = Date.now() - room.lastMoveTs;
      const rem = room.timeMs[room.turn] - elapsed;
      if (rem <= 0) {
        room.timeMs[room.turn] = 0;
        const winner = room.turn === "w" ? "b" : "w";
        finishOnlineRoom(room, winner === "w" ? "1-0" : "0-1", "time", winner === "w" ? "Time" : "Time", "Flagged");
      }
    }, 250);
  }

  const ps = getPairScores(white, black);
  const wScore = ps[clientIdent(white)] || 0;
  const bScore = ps[clientIdent(black)] || 0;
  const startPayload = {
    type: "match_start",
    code,
    tc: tc.label,
    baseMs: tc.baseMs,
    incMs: tc.incMs,
    white: clientPublic(white),
    black: clientPublic(black),
    timeMs: { ...room.timeMs },
    seriesScore: { white: wScore, black: bScore }
  };
  wsSend(white.socket, { ...startPayload, yourColor: "w" });
  wsSend(black.socket, { ...startPayload, yourColor: "b" });
  broadcastPresence();
  // Notify followers who enabled live game alerts!
  for (const pl of [white, black]) {
    if (!pl.user) continue;
    const fans = db.prepare("SELECT follower_id FROM follows WHERE target_id = ? AND notify_live = 1").all(pl.user.id);
    const msgTxt = `🎮 ${pl.user.username} just started a live ${tc.label} game!`;
    for (const f of fans) {
      if ((white.user && f.follower_id === white.user.id) || (black.user && f.follower_id === black.user.id)) continue;
      if (isBlockedEither(pl.user.id, f.follower_id)) continue;
      db.prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)").run(f.follower_id, msgTxt);
      sendToUser(f.follower_id, { type: "follow_live", username: pl.user.username, code, tc: tc.label, text: msgTxt });
    }
  }
  return room;
}

function finishOnlineRoom(room, result, kind, winLabel, loseLabel, drawReason = "") {
  if (!room || room.ended) return;
  room.ended = true;
  if (room.timer) { clearInterval(room.timer); room.timer = null; }

  const wC = room.white, bC = room.black;
  let deltaW = 0, deltaB = 0;
  let wUserFresh = null, bUserFresh = null;
  let wGamesFresh = null, bGamesFresh = null;

  // Build clean PGN
  let mvText = "";
  for (let i = 0; i < room.moves.length; i += 2) {
    mvText += `${i / 2 + 1}. ${room.moves[i].san}`;
    if (room.moves[i + 1]) mvText += ` ${room.moves[i + 1].san}`;
    mvText += " ";
  }
  const wName = wC.user ? wC.user.username : wC.guestName;
  const bName = bC.user ? bC.user.username : bC.guestName;
  const pgn = `[Event "PaperChess Online (${room.tc.label})"]\n[White "${wName}"]\n[Black "${bName}"]\n[Result "${result}"]\n\n${mvText.trim()} ${result}`;

  // Rated SQLite Elo updates when BOTH players are logged in
  if (wC.user && bC.user && wC.user.id !== bC.user.id && room.moves.length >= 2) {
    const col = room.cat;
    const wRow = db.prepare("SELECT * FROM users WHERE id = ?").get(wC.user.id);
    const bRow = db.prepare("SELECT * FROM users WHERE id = ?").get(bC.user.id);
    if (wRow && bRow) {
      const sW = result === "1/2-1/2" ? 0.5 : (result === "1-0" ? 1 : 0);
      const sB = 1 - sW;
      deltaW = computeEloDelta(wRow[col], bRow[col], sW, 32);
      deltaB = computeEloDelta(bRow[col], wRow[col], sB, 32);

      db.prepare(`UPDATE users SET ${col} = MAX(100, ${col} + ?), wins = wins + ?, losses = losses + ?, draws = draws + ? WHERE id = ?`)
        .run(deltaW, sW === 1 ? 1 : 0, sW === 0 ? 1 : 0, sW === 0.5 ? 1 : 0, wRow.id);
      db.prepare(`UPDATE users SET ${col} = MAX(100, ${col} + ?), wins = wins + ?, losses = losses + ?, draws = draws + ? WHERE id = ?`)
        .run(deltaB, sB === 1 ? 1 : 0, sB === 0 ? 1 : 0, sB === 0.5 ? 1 : 0, bRow.id);

      db.prepare("INSERT INTO games (user_id, opponent, time_control, result, elo_change, pgn) VALUES (?, ?, ?, ?, ?, ?)")
        .run(wRow.id, bRow.username, room.tc.label, result, deltaW, pgn);
      db.prepare("INSERT INTO games (user_id, opponent, time_control, result, elo_change, pgn) VALUES (?, ?, ?, ?, ?, ?)")
        .run(bRow.id, wRow.username, room.tc.label, result, deltaB, pgn);

      wUserFresh = publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(wRow.id));
      bUserFresh = publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(bRow.id));
      wGamesFresh = db.prepare("SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 40").all(wRow.id);
      bGamesFresh = db.prepare("SELECT id, opponent, time_control, result, elo_change, pgn, played_at, is_pinned, collection FROM games WHERE user_id = ? ORDER BY is_pinned DESC, id DESC LIMIT 40").all(bRow.id);
      wC.user = db.prepare("SELECT * FROM users WHERE id = ?").get(wRow.id);
      bC.user = db.prepare("SELECT * FROM users WHERE id = ?").get(bRow.id);
    }
  }

  // Update head-to-head series score for rematches
  if (result === "1-0") addPairScore(wC, bC, 1, 0);
  else if (result === "0-1") addPairScore(wC, bC, 0, 1);
  else if (result === "1/2-1/2") addPairScore(wC, bC, 0.5, 0.5);
  const psEnd = getPairScores(wC, bC);

  const basePayload = {
    type: "game_over",
    result,
    kind,
    winLabel,
    loseLabel,
    drawReason,
    pgn,
    timeMs: { ...room.timeMs },
    category: room.cat.replace("elo_", ""),
    seriesScore: { white: psEnd[clientIdent(wC)] || 0, black: psEnd[clientIdent(bC)] || 0 }
  };
  wsSend(wC.socket, { ...basePayload, eloDelta: deltaW, user: wUserFresh, games: wGamesFresh });
  wsSend(bC.socket, { ...basePayload, eloDelta: deltaB, user: bUserFresh, games: bGamesFresh });
  if (room.spectators) {
    room.spectators.forEach(s => {
      wsSend(s.socket, { ...basePayload, eloDelta: 0, user: null, spectator: true });
      s.spectateCode = null;
    });
    room.spectators.clear();
  }

  // Remember opponent & previous colors for instant color-swapped Rematch
  wC.lastMatch = { opp: bC, tc: room.tc.label, prevWhite: wC };
  bC.lastMatch = { opp: wC, tc: room.tc.label, prevWhite: wC };
  wC.rematchOffered = false; bC.rematchOffered = false;
  wC.roomCode = null; bC.roomCode = null;
  onlineRooms.delete(room.code);
  broadcastPresence();
}

function handleWsMessage(client, msg) {
  if (!msg || typeof msg.type !== "string") return;

  if (msg.type === "queue_join") {
    removeFromQueues(client);
    if (client.roomCode) return;
    const tcKey = parseTc(msg.tc).label;
    client.tcCat = eloCategoryFromTc(tcKey);
    const q = matchQueues.get(tcKey) || [];
    const opp = q.find(other => other !== client && !other.socket.destroyed && !other.roomCode);
    if (opp) {
      startOnlineRoom(client, opp, tcKey);
    } else {
      q.push(client);
      matchQueues.set(tcKey, q);
      wsSend(client.socket, { type: "queued", tc: tcKey });
    }
    return;
  }

  if (msg.type === "queue_leave") {
    removeFromQueues(client);
    wsSend(client.socket, { type: "queue_left" });
    return;
  }

  if (msg.type === "room_create") {
    removeFromQueues(client);
    if (client.roomCode) return;
    const tc = parseTc(msg.tc);
    const code = roomCodeGen();
    client.tcCat = eloCategoryFromTc(tc.label);
    const room = { code, tc, cat: client.tcCat, white: client, black: null, waiting: true, ended: false };
    client.roomCode = code;
    onlineRooms.set(code, room);
    wsSend(client.socket, { type: "room_created", code, tc: tc.label });
    broadcastPresence();
    return;
  }

  if (msg.type === "room_join") {
    const code = String(msg.code || "").trim().toUpperCase();
    const room = onlineRooms.get(code);
    if (!room) {
      wsSend(client.socket, { type: "error", message: "Room not found." });
      return;
    }
    if (room.waiting && room.white !== client) {
      leaveSpectating(client);
      const host = room.white;
      onlineRooms.delete(code);
      startOnlineRoom(host, client, room.tc.label, code);
      return;
    }
    if (!room.waiting && !room.ended && room.white !== client && room.black !== client) {
      // Join live room as a spectator!
      leaveSpectating(client);
      removeFromQueues(client);
      room.spectators.add(client);
      client.spectateCode = code;
      wsSend(client.socket, {
        type: "spectate_start",
        code,
        tc: room.tc.label,
        baseMs: room.tc.baseMs,
        incMs: room.tc.incMs,
        white: clientPublic(room.white),
        black: clientPublic(room.black),
        moves: room.moves,
        timeMs: { ...room.timeMs },
        turn: room.turn,
        spectators: room.spectators.size
      });
      broadcastRoomSpectators(room);
      broadcastPresence();
      return;
    }
    wsSend(client.socket, { type: "error", message: "Cannot join your own room." });
    return;
  }

  if (msg.type === "spectate_join") {
    const code = String(msg.code || "").trim().toUpperCase();
    const room = onlineRooms.get(code);
    if (!room || room.waiting || room.ended) {
      wsSend(client.socket, { type: "error", message: "Live game not found or already ended." });
      return;
    }
    if (room.white === client || room.black === client) return;
    leaveSpectating(client);
    removeFromQueues(client);
    room.spectators.add(client);
    client.spectateCode = code;
    wsSend(client.socket, {
      type: "spectate_start",
      code,
      tc: room.tc.label,
      baseMs: room.tc.baseMs,
      incMs: room.tc.incMs,
      white: clientPublic(room.white),
      black: clientPublic(room.black),
      moves: room.moves,
      timeMs: { ...room.timeMs },
      turn: room.turn,
      spectators: room.spectators.size
    });
    broadcastRoomSpectators(room);
    broadcastPresence();
    return;
  }

  if (msg.type === "spectate_leave") {
    leaveSpectating(client);
    broadcastPresence();
    return;
  }

  if (msg.type === "challenge_send") {
    if (!client.user) {
      wsSend(client.socket, { type: "error", message: "Sign in to challenge players directly." });
      return;
    }
    // If sender is only sitting in a waiting room, cancel it cleanly instead of blocking challenges
    if (client.roomCode) {
      const existing = onlineRooms.get(client.roomCode);
      if (existing && existing.waiting) {
        onlineRooms.delete(client.roomCode);
        client.roomCode = null;
        wsSend(client.socket, { type: "room_left" });
        broadcastPresence();
      } else {
        wsSend(client.socket, { type: "error", message: "Finish your current game before sending a challenge." });
        return;
      }
    }
    const targetName = String(msg.to || "").trim();
    if (!targetName) {
      wsSend(client.socket, { type: "error", message: "No player selected to challenge." });
      return;
    }
    if (targetName.toLowerCase() === client.user.username.toLowerCase()) {
      wsSend(client.socket, { type: "error", message: "You cannot challenge yourself." });
      return;
    }
    const targets = findOnlineClientsByName(targetName).filter(t => t !== client);
    if (!targets.length) {
      wsSend(client.socket, { type: "error", message: `${targetName} is not currently online.` });
      return;
    }
    const freeTargets = targets.filter(t => {
      if (!t.roomCode) return true;
      const r = onlineRooms.get(t.roomCode);
      return !!(r && r.waiting);
    });
    if (!freeTargets.length) {
      wsSend(client.socket, { type: "error", message: `${targetName} is already in a live game.` });
      return;
    }
    const tUser = freeTargets[0].user;
    if (tUser && isBlockedEither(client.user.id, tUser.id)) {
      wsSend(client.socket, { type: "error", message: `Cannot challenge ${tUser.username} (player is blocked).` });
      return;
    }
    const canonicalName = freeTargets[0].user ? freeTargets[0].user.username : freeTargets[0].guestName;
    const tc = parseTc(msg.tc || "300+0").label;
    client.pendingChallenge = { to: canonicalName.toLowerCase(), tc, ts: Date.now() };
    freeTargets.forEach(t => {
      wsSend(t.socket, { type: "challenge_received", from: clientPublic(client), tc });
    });
    wsSend(client.socket, { type: "challenge_sent", to: canonicalName, tc });
    return;
  }

  if (msg.type === "challenge_respond") {
    const fromName = String(msg.from || "").trim();
    const myName = (client.user ? client.user.username : client.guestName).toLowerCase();
    const challengers = findOnlineClientsByName(fromName).filter(c => c !== client && !c.roomCode);
    const ch = challengers.find(c => c.pendingChallenge && c.pendingChallenge.to === myName);
    if (!msg.accept) {
      if (ch) { ch.pendingChallenge = null; wsSend(ch.socket, { type: "challenge_declined", by: clientPublic(client).username }); }
      return;
    }
    // Cancel target's own waiting room if any
    if (client.roomCode) {
      const r = onlineRooms.get(client.roomCode);
      if (r && r.waiting) { onlineRooms.delete(client.roomCode); client.roomCode = null; }
      else { wsSend(client.socket, { type: "error", message: "Finish your current game first." }); return; }
    }
    if (!ch) {
      wsSend(client.socket, { type: "error", message: "Challenge expired or player is busy." });
      return;
    }
    const tc = ch.pendingChallenge.tc || "300+0";
    ch.pendingChallenge = null;
    leaveSpectating(ch);
    leaveSpectating(client);
    startOnlineRoom(ch, client, tc);
    return;
  }

  if (msg.type === "room_leave") {
    const room = onlineRooms.get(client.roomCode);
    if (room && room.waiting) {
      onlineRooms.delete(room.code);
      client.roomCode = null;
      wsSend(client.socket, { type: "room_left" });
      broadcastPresence();
    }
    return;
  }

  if (msg.type === "rematch_offer") {
    const lm = client.lastMatch;
    if (!lm || !lm.opp || lm.opp.socket.destroyed || lm.opp.roomCode || client.roomCode) {
      wsSend(client.socket, { type: "rematch_unavailable" });
      return;
    }
    client.rematchOffered = true;
    wsSend(client.socket, { type: "rematch_sent" });
    wsSend(lm.opp.socket, { type: "rematch_offered", by: clientPublic(client).username });
    return;
  }

  if (msg.type === "rematch_respond") {
    const lm = client.lastMatch;
    if (!lm || !lm.opp || lm.opp.socket.destroyed || lm.opp.roomCode || client.roomCode) {
      wsSend(client.socket, { type: "rematch_unavailable" });
      return;
    }
    if (msg.accept && lm.opp.rematchOffered) {
      // Swap colors cleanly (previous Black becomes White!)
      const nextWhite = lm.prevWhite === client ? lm.opp : client;
      const nextBlack = nextWhite === client ? lm.opp : client;
      startOnlineRoom(nextBlack, nextWhite, lm.tc, null, true); // swap=false => white=nextWhite, black=nextBlack
    } else {
      lm.opp.rematchOffered = false;
      wsSend(lm.opp.socket, { type: "rematch_declined" });
    }
    return;
  }

  const specRoom = !client.roomCode && client.spectateCode ? onlineRooms.get(client.spectateCode) : null;
  if (specRoom && !specRoom.waiting && !specRoom.ended && msg.type === "chat") {
    const text = censorText(String(msg.text || "").trim().slice(0, 180));
    if (!text) return;
    const pub = clientPublic(client);
    const payload = { type: "chat", from: pub.username, tag: pub.tag || "SPEC", tagColor: pub.tag ? pub.tagColor : "grey", text };
    wsSend(specRoom.white.socket, payload);
    wsSend(specRoom.black.socket, payload);
    specRoom.spectators.forEach(s => wsSend(s.socket, payload));
    return;
  }

  const room = onlineRooms.get(client.roomCode);
  if (!room || room.waiting || room.ended) return;
  const oppClient = client === room.white ? room.black : room.white;

  if (msg.type === "move") {
    if (client.color !== room.turn) {
      wsSend(client.socket, { type: "invalid_move", reason: "Not your turn." });
      return;
    }
    const uci = String(msg.uci || "").toLowerCase();
    const legal = generateLegalMoves(room.state);
    const mv = uciToLegalMove(legal, uci);
    if (!mv) {
      wsSend(client.socket, { type: "invalid_move", reason: `Illegal move rejected by server: ${uci || "?"}` });
      return;
    }

    const now = Date.now();
    if (room.tc.baseMs > 0) {
      if (room.lastMoveTs) {
        room.timeMs[room.turn] = Math.max(0, room.timeMs[room.turn] - (now - room.lastMoveTs));
        if (room.timeMs[room.turn] <= 0) {
          const winner = room.turn === "w" ? "b" : "w";
          finishOnlineRoom(room, winner === "w" ? "1-0" : "0-1", "time", "Time", "Flagged");
          return;
        }
      }
      room.timeMs[room.turn] += room.tc.incMs;
      room.lastMoveTs = now;
    }

    // Authoritatively advance board state & compute canonical SAN
    const san = moveToSan(room.state, mv, legal);
    const nextState = applyMoveFast(room.state, mv);
    const rk = stateKey(nextState);
    room.repMap.set(rk, (room.repMap.get(rk) || 0) + 1);
    room.state = nextState;
    room.moves.push({ uci, san });
    room.turn = nextState.turn;
    room.drawOfferBy = null;

    const out = { type: "opponent_move", uci, san, timeMs: { ...room.timeMs }, turn: room.turn };
    wsSend(oppClient.socket, out);
    wsSend(client.socket, { type: "move_ok", uci, san, timeMs: { ...room.timeMs }, turn: room.turn });
    if (room.spectators && room.spectators.size) {
      room.spectators.forEach(s => wsSend(s.socket, out));
    }

    // Authoritative server-side game end checks (zero trust in client!)
    const nextLegal = generateLegalMoves(nextState);
    const chk = inCheck(nextState.board, nextState.turn);
    if (nextLegal.length === 0) {
      if (chk) {
        const res = client.color === "w" ? "1-0" : "0-1";
        finishOnlineRoom(room, res, "mate", "Mate", "Mated");
      } else {
        finishOnlineRoom(room, "1/2-1/2", "draw", "", "", "Stalemate");
      }
    } else if ((room.repMap.get(rk) || 0) >= 3) {
      finishOnlineRoom(room, "1/2-1/2", "draw", "", "", "Threefold");
    } else if (nextState.halfmove >= 100) {
      finishOnlineRoom(room, "1/2-1/2", "draw", "", "", "50 Moves");
    }
    return;
  }

  if (msg.type === "chat") {
    const text = censorText(String(msg.text || "").trim().slice(0, 180));
    if (!text) return;
    const pub = clientPublic(client);
    const payload = { type: "chat", from: pub.username, flair: pub.flair || "", tag: pub.tag, tagColor: pub.tagColor, text };
    wsSend(client.socket, payload);
    if (!(client.user && oppClient.user && isBlockedEither(client.user.id, oppClient.user.id))) {
      wsSend(oppClient.socket, payload);
    }
    if (room.spectators && room.spectators.size) {
      room.spectators.forEach(s => {
        if (!(client.user && s.user && isBlocked(s.user.id, client.user.id))) wsSend(s.socket, payload);
      });
    }
    return;
  }

  if (msg.type === "resign") {
    const winner = client.color === "w" ? "b" : "w";
    finishOnlineRoom(room, winner === "w" ? "1-0" : "0-1", "win", "Win", "Resign");
    return;
  }

  if (msg.type === "offer_draw") {
    room.drawOfferBy = client.color;
    wsSend(oppClient.socket, { type: "draw_offered", by: clientPublic(client).username });
    return;
  }

  if (msg.type === "respond_draw") {
    if (msg.accept && room.drawOfferBy && room.drawOfferBy !== client.color) {
      finishOnlineRoom(room, "1/2-1/2", "draw", "", "", "Agreement");
    } else {
      room.drawOfferBy = null;
      wsSend(oppClient.socket, { type: "draw_declined" });
    }
  }
}

server.on("upgrade", (req, socket) => {
  const urlPath = decodeURIComponent((req.url || "").split("?")[0]);
  if (urlPath !== "/ws") { socket.destroy(); return; }
  const key = req.headers["sec-websocket-key"];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash("sha1").update(key + WS_GUID).digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const user = getSessionUser(req);
  const client = {
    id: crypto.randomBytes(6).toString("hex"),
    socket,
    user: user ? db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) : null,
    guestName: `Guest-${Math.floor(1000 + Math.random() * 9000)}`,
    roomCode: null,
    spectateCode: null,
    pendingChallenge: null,
    color: null,
    tcCat: "elo_rapid"
  };
  wsClients.add(client);
  wsSend(socket, { type: "welcome", you: clientPublic(client), online: wsClients.size, playing: onlineRooms.size, activeGames: activeGamesList() });

  // Re-attach logged-in user to active match if they briefly disconnected (e.g. mobile tab switch)
  if (client.user) {
    for (const [code, room] of onlineRooms.entries()) {
      if (room.waiting || room.ended) continue;
      for (const side of ["white", "black"]) {
        const old = room[side];
        if (old && old.user && old.user.id === client.user.id && old.disconnectTimer) {
          clearTimeout(old.disconnectTimer);
          old.disconnectTimer = null;
          room[side] = client;
          client.roomCode = code;
          client.color = side === "white" ? "w" : "b";
          client.tcCat = room.cat;
          const ps = getPairScores(room.white, room.black);
          wsSend(socket, {
            type: "rejoin_match",
            code,
            tc: room.tc.label,
            baseMs: room.tc.baseMs,
            incMs: room.tc.incMs,
            yourColor: client.color,
            white: clientPublic(room.white),
            black: clientPublic(room.black),
            moves: room.moves,
            timeMs: { ...room.timeMs },
            turn: room.turn,
            seriesScore: { white: ps[clientIdent(room.white)] || 0, black: ps[clientIdent(room.black)] || 0 }
          });
          break;
        }
      }
      if (client.roomCode) break;
    }
  }

  broadcastPresence();

  let buf = Buffer.alloc(0);
  socket.on("data", chunk => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const b0 = buf[0], b1 = buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2); offset = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        len = Number(buf.readBigUInt64BE(2)); offset = 10;
      }
      const maskLen = masked ? 4 : 0;
      if (buf.length < offset + maskLen + len) return;
      let payload = buf.subarray(offset + maskLen, offset + maskLen + len);
      if (masked) {
        const mask = buf.subarray(offset, offset + 4);
        const unmasked = Buffer.alloc(len);
        for (let i = 0; i < len; i++) unmasked[i] = payload[i] ^ mask[i & 3];
        payload = unmasked;
      }
      buf = buf.subarray(offset + maskLen + len);

      if (opcode === 0x8) { socket.end(); return; } // close
      if (opcode === 0x9) { // ping -> pong
        const pong = Buffer.concat([Buffer.from([0x8a, Math.min(125, payload.length)]), payload.subarray(0, 125)]);
        try { socket.write(pong); } catch {}
        continue;
      }
      if (opcode === 0x1) {
        try { handleWsMessage(client, JSON.parse(payload.toString("utf8"))); } catch {}
      }
    }
  });

  const cleanup = () => {
    wsClients.delete(client);
    removeFromQueues(client);
    leaveSpectating(client);
    const room = onlineRooms.get(client.roomCode);
    if (room && !room.ended) {
      if (room.waiting) {
        onlineRooms.delete(room.code);
      } else if (client.user && !client.disconnectTimer) {
        // 15s reconnect grace window so mobile tab switches / brief drops don't instant-forfeit
        client.disconnectTimer = setTimeout(() => {
          client.disconnectTimer = null;
          if (!room.ended && (room.white === client || room.black === client)) {
            const winner = client.color === "w" ? "b" : "w";
            finishOnlineRoom(room, winner === "w" ? "1-0" : "0-1", "win", "Win", "Abandon");
          }
        }, 15000);
      } else if (!client.user) {
        const winner = client.color === "w" ? "b" : "w";
        finishOnlineRoom(room, winner === "w" ? "1-0" : "0-1", "win", "Win", "Abandon");
      }
    }
    broadcastPresence();
  };
  socket.on("close", cleanup);
  socket.on("error", cleanup);
});

(async () => {
  if (TursoSync.enabled) await TursoSync.pullOnBoot();
  server.listen(PORT, HOST, () => {
    console.log(`\n  PaperChess running at http://${HOST}:${PORT}`);
    console.log(`  Stockfish 19 Lite WASM headers (COOP/COEP) + SQLite DB${TursoSync.enabled ? " + Turso Cloud Sync" : ""} + Auth Rate-Limit enabled.\n`);
  });
})();
