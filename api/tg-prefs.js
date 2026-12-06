/* PixelCore 3.1 — Mini App'dan bot sozlamalari. Brauzer { initData, action } yuboradi; server Telegram imzosini TEKSHIRADI
   (api/tg-auth.js bilan bir xil qoida), keyin FAQAT imzolangan foydalanuvchining o'z yozuvlariga tegadi.
   action: "get" — obuna, mavzular, til, taklif qilingan do'stlar soni; "sub" — obunani yoqish/o'chirish va mavzular; "lang" — bot tili.
   Sirlar (Vercel env): TELEGRAM_BOT_TOKEN, FIREBASE_SERVICE_ACCOUNT. */
const fsMod = require("./_fs.js");
const auth = require("./tg-auth.js");
const L = require("./_botlang.js");
const SITE = "https://pixelcore-delta.vercel.app";
const hits = new Map();
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, now = ((deps && deps.now) || Date.now)();
  const fs = (deps && deps.fs) || fsMod.create({ env, fetch: (deps && deps.fetch) || fetch });
  if (!env.TELEGRAM_BOT_TOKEN || !fs.configured) return res.status(503).json({ ok: false, error: "not-configured" });
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const origin = req.headers.origin;
  if (origin && origin !== SITE && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return res.status(403).json({ ok: false });
  const ip = String((req.headers["x-forwarded-for"] || "").split(",")[0] || "x").trim();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000); arr.push(now); hits.set(ip, arr); if (hits.size > 5000) hits.clear();
  if (arr.length > 20) return res.status(429).json({ ok: false });
  const b = req.body && typeof req.body === "object" ? req.body : {};
  const u = auth.verifyInitData(b.initData, env.TELEGRAM_BOT_TOKEN, Math.floor(now / 1000));
  if (!u) return res.status(401).json({ ok: false, error: "bad-signature" });
  const id = String(u.id), uid = "tg_" + id;
  try {
    if (b.action === "lang") {
      if (L.LANGS.indexOf(b.lang) < 0) return res.status(400).json({ ok: false });
      await fs.patch("tg_users", id, { chatId: u.id, lang: b.lang, updated: new Date(now) });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "sub") {
      const p = { chatId: u.id, updated: new Date(now) };
      if (typeof b.on === "boolean") p.subscribed = b.on;
      if (b.topics && typeof b.topics === "object") ["tGames", "tNews", "tAds"].forEach((k) => { if (typeof b.topics[k] === "boolean") p[k] = b.topics[k]; });
      if (Object.keys(p).length === 2) return res.status(400).json({ ok: false });
      await fs.patch("tg_subscribers", id, p);
      return res.status(200).json({ ok: true });
    }
    if (b.action === "get") {
      const s = (await fs.get("tg_subscribers", id)) || {}, usr = (await fs.get("tg_users", id)) || {};
      const refs = (await fs.where("referrals", "by", uid, 500)).length;
      return res.status(200).json({ ok: true, subscribed: s.subscribed === true, tGames: s.tGames !== false, tNews: s.tNews !== false, tAds: s.tAds !== false, lang: L.LANGS.indexOf(usr.lang) >= 0 ? usr.lang : "", refs: refs });
    }
    return res.status(400).json({ ok: false });
  } catch (e) { console.error("tg-prefs", e && e.message); return res.status(500).json({ ok: false }); }
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
