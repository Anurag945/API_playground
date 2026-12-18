// Login sessions: a signed cookie (works on Vercel because nothing is kept in server memory).
// The cookie holds { uid, v, exp } signed with SESSION_SECRET. On every request we also check
// the user in the database, so disabling, deleting or resetting a user logs them out at once.
const crypto = require("crypto");
const User = require("../models/User");
const { checkPassword, hashPassword } = require("./passwords");

const COOKIE = "mp_session";
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days, in seconds

let SECRET = process.env.SESSION_SECRET;
if (!SECRET) {
  SECRET = crypto.randomBytes(32).toString("hex");
  console.warn("SESSION_SECRET is not set, so everyone is logged out whenever the server restarts. Add it to .env.");
}

const DUMMY_HASH = hashPassword("not-a-real-password"); // keeps "unknown user" as slow as "wrong password"

const isHttps = (req) => req.secure || req.headers["x-forwarded-proto"] === "https";

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() / 1000 ? p : null;
  } catch {
    return null;
  }
}

function readCookie(req, name) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

function setSession(req, res, user) {
  const token = sign({ uid: String(user._id), v: user.tokenVersion || 0, exp: Math.floor(Date.now() / 1000) + MAX_AGE });
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${isHttps(req) ? "; Secure" : ""}`);
}

function clearSession(req, res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${isHttps(req) ? "; Secure" : ""}`);
}

async function currentUser(req) {
  const p = verify(readCookie(req, COOKIE));
  if (!p || !/^[a-f0-9]{24}$/.test(p.uid)) return null;
  const user = await User.findById(p.uid);
  if (!user || user.disabled || (user.tokenVersion || 0) !== p.v) return null;
  return user;
}

const publicUser = (u) => ({ id: String(u._id), username: u.username, name: u.name, role: u.role });

// ---------- too many wrong passwords -> wait ----------
const failures = new Map(); // "ip|username" -> { count, until }
const LIMIT = 5;
const LOCK_MS = 10 * 60 * 1000;
function lockedFor(key) {
  const f = failures.get(key);
  if (f && f.until > Date.now()) return Math.ceil((f.until - Date.now()) / 60000);
  return 0;
}
function recordFailure(key) {
  const f = failures.get(key) || { count: 0, until: 0 };
  f.count++;
  if (f.count >= LIMIT) {
    f.until = Date.now() + LOCK_MS;
    f.count = 0;
  }
  failures.set(key, f);
}

async function login(req, username, password) {
  const key = `${req.ip}|${username}`;
  const wait = lockedFor(key);
  if (wait) return { status: 429, error: `Too many wrong tries. Wait ${wait} minute${wait > 1 ? "s" : ""} and try again.` };

  const user = await User.findOne({ username });
  const ok = user ? checkPassword(password, user.passwordHash) : (checkPassword(password, DUMMY_HASH), false);
  if (!ok) {
    recordFailure(key);
    return { status: 401, error: "Wrong username or password" };
  }
  if (user.disabled) return { status: 403, error: "This account is turned off. Ask the admin." };
  failures.delete(key);
  return { user };
}

// ---------- middleware ----------
function requireAuth(connect) {
  return async (req, res, next) => {
    await connect();
    const user = await currentUser(req);
    if (user) {
      req.user = user;
      return next();
    }
    if (req.originalUrl.startsWith("/api/")) return res.status(401).json({ error: "Please log in first" });
    if (req.method !== "GET") return res.status(401).end();
    const back = req.originalUrl && req.originalUrl !== "/" ? `?next=${encodeURIComponent(req.originalUrl)}` : "";
    res.redirect(`/login.html${back}`);
  };
}

function requireAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") return next();
  if (req.originalUrl.startsWith("/api/")) return res.status(403).json({ error: "Admins only" });
  res.redirect("/");
}

// Block changes (POST/PUT/PATCH/DELETE) sent from other websites
function sameOrigin(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD") return next();
  const origin = req.headers.origin;
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch { /* bad origin */ }
    if (host !== req.headers.host) return res.status(403).json({ error: "Request from another site was blocked" });
  }
  next();
}

module.exports = { setSession, clearSession, currentUser, publicUser, login, requireAuth, requireAdmin, sameOrigin };
