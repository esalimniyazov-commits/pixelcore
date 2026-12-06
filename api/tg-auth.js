/* Telegram orqali kirish (PixelCore 3.0, A2).
   Brauzer: { initData } (Mini App) yoki { widget: {...} } (saytdagi Telegram Login Widget).
   Server Telegram imzosini (HMAC-SHA256, bot tokeni bilan) TEKSHIRADI, so'ng Firebase "custom token" beradi: uid = "tg_<telegram id>".
   Imzosiz yoki eskirgan (24 soatdan eski) ma'lumot rad etiladi. Sirlar (Vercel env): TELEGRAM_BOT_TOKEN, FIREBASE_SERVICE_ACCOUNT. */
const crypto = require("crypto");
const fsMod = require("./_fs.js");
const SITE = "https://pixelcore-delta.vercel.app";
const MAX_AGE = 86400;
const hits = new Map();
const hmac = (key, data) => crypto.createHmac("sha256", key).update(data).digest();
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const dcs = (obj) => Object.keys(obj).filter((k) => k !== "hash").sort().map((k) => k + "=" + obj[k]).join("\n");

// Mini App initData: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
function verifyInitData(initData, botToken, nowSec) {
  if (typeof initData !== "string" || initData.length > 4096 || !botToken) return null;
  const p = new URLSearchParams(initData), hash = p.get("hash"); if (!hash) return null;
  const o = {}; p.forEach((v, k) => { o[k] = v; });
  if (!same(hmac(hmac("WebAppData", botToken), dcs(o)).toString("hex"), hash)) return null;
  const ad = Number(o.auth_date); if (!ad || nowSec - ad > MAX_AGE || ad - nowSec > 300) return null;
  try { const u = JSON.parse(o.user || ""); if (u && Number.isInteger(u.id) && u.id > 0) { u.start_param = typeof o.start_param === "string" ? o.start_param.slice(0, 128) : ""; return u; } return null; } catch (e) { return null; }
}
// Login Widget: https://core.telegram.org/widgets/login#checking-authorization
function verifyWidget(w, botToken, nowSec) {
  if (!w || typeof w !== "object" || !botToken || typeof w.hash !== "string") return null;
  const o = {}; Object.keys(w).forEach((k) => { if (typeof w[k] === "string" || typeof w[k] === "number") o[k] = String(w[k]); });
  if (Object.keys(o).length > 12) return null;
  const secret = crypto.createHash("sha256").update(botToken).digest();
  if (!same(hmac(secret, dcs(o)).toString("hex"), o.hash)) return null;
  const ad = Number(o.auth_date); if (!ad || nowSec - ad > MAX_AGE || ad - nowSec > 300) return null;
  const id = Number(o.id); return Number.isInteger(id) && id > 0 ? { id: id, first_name: o.first_name, username: o.username } : null;
}
function customToken(creds, uid, claims, nowSec, ttl) {
  const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
  const head = b64({ alg: "RS256", typ: "JWT" });
  const body = b64({ iss: creds.client_email, sub: creds.client_email, aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: nowSec, exp: nowSec + (ttl || 3600), uid: uid, claims: claims });
  return head + "." + body + "." + crypto.createSign("RSA-SHA256").update(head + "." + body).sign(creds.private_key).toString("base64url");
}
// faqat saytning o'z yo'li ("/games.html?x=1"); "//evil.com", "/\\evil", protokol — rad etiladi
function safeBack(b) { b = String(b || ""); return /^\/(?![\/\\])[\w\-./?=&%]{0,120}$/.test(b) && b.indexOf("#") < 0 ? b : "/"; }
function niceName(u) {
  let n = String(u.username || u.first_name || "").replace(/[^\w.\- ]/g, "").trim().slice(0, 20);
  if (n.length < 3) n = "tg" + String(u.id).slice(-6);
  return n;
}
// 3.1: do'st taklifi. Faqat YANGI foydalanuvchi uchun, faqat imzolangan start_param ("ref_<id>") dan; o'zini taklif qilib bo'lmaydi;
// taklif qiluvchi mavjud bo'lishi shart; bitta kishi 24 soatda ko'pi bilan 20 ta hisoblanadi. Xato bo'lsa kirishga xalaqit bermaydi.
async function refer(fs, uid, sp, now) {
  const m = /^ref_(\d{1,15})$/.exec(String(sp || "")); if (!m) return false;
  const by = "tg_" + m[1]; if (by === uid) return false;
  try {
    if (!(await fs.get("users", by))) return false;
    const recent = (await fs.where("referrals", "by", by, 100)).filter((r) => now - Date.parse(r.created || 0) < 86400000);
    if (recent.length >= 20) return false;
    return await fs.createOnce("referrals", uid, { by: by, created: new Date(now) });
  } catch (e) { return false; }
}
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, now = ((deps && deps.now) || Date.now)();
  const fs = (deps && deps.fs) || fsMod.create({ env, fetch: (deps && deps.fetch) || fetch });
  const creds = fsMod.parseCreds(env);
  if (!env.TELEGRAM_BOT_TOKEN || !creds) return res.status(503).json({ ok: false, error: "not-configured" });
  if (req.method !== "POST" && req.method !== "GET") return res.status(405).json({ ok: false });
  const origin = req.headers.origin;
  if (req.method === "POST" && origin && origin !== SITE && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return res.status(403).json({ ok: false });
  const ip = String((req.headers["x-forwarded-for"] || "").split(",")[0] || "x").trim();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000); arr.push(now); hits.set(ip, arr); if (hits.size > 5000) hits.clear();
  if (arr.length > 10) return res.status(429).json({ ok: false });
  const sec = Math.floor(now / 1000), get = req.method === "GET";
  // GET: Telegram Login Widget "redirect" rejimi (data-auth-url). Token URL fragmentida (#tgtoken=...) 5 daqiqalik muddat bilan qaytariladi.
  let back = "/", b = {};
  if (get) {
    const q = Object.assign({}, req.query || {}); back = safeBack(q.back); delete q.back; b = { widget: q };
  } else b = req.body && typeof req.body === "object" ? req.body : {};
  const u = b.initData ? verifyInitData(b.initData, env.TELEGRAM_BOT_TOKEN, sec) : verifyWidget(b.widget, env.TELEGRAM_BOT_TOKEN, sec);
  const go = (frag, code) => { res.setHeader("Location", back + "#" + frag); res.setHeader("Cache-Control", "no-store"); return res.status(code || 302).end(); };
  if (!u) return get ? go("tgerr=sig") : res.status(401).json({ ok: false, error: "bad-signature" });
  const uid = "tg_" + u.id;
  try {
    let doc = await fs.get("users", uid);
    if (doc && doc.banned) return get ? go("tgerr=banned") : res.status(403).json({ ok: false, error: "banned" });
    if (!doc) {
      doc = { username: niceName(u), avatar: String(u.id % 12), tg: true };
      if (await fs.createOnce("users", uid, Object.assign({ created: new Date(now) }, doc)) && u.start_param) await refer(fs, uid, u.start_param, now);
    }
    const token = customToken(creds, uid, { tg: true }, sec, 300);
    return get ? go("tgtoken=" + token) : res.status(200).json({ ok: true, token: token, name: doc.username || niceName(u) });
  } catch (e) { console.error("tg-auth", e && e.message); return get ? go("tgerr=server") : res.status(500).json({ ok: false }); }
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
module.exports.verifyInitData = verifyInitData;
module.exports.verifyWidget = verifyWidget;
module.exports.customToken = customToken;
module.exports.safeBack = safeBack;
module.exports.refer = refer;
