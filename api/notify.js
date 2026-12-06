/* Sayt formasi (aloqa / fikr) yuborilgach adminga Telegram'da xabar yuboradi.
   Brauzerdan faqat hujjat ID keladi; matnni server o'zi Firestore'dan o'qiydi (soxta matn yuborib bo'lmaydi).
   Sirlar (Vercel env): TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_ID, FIREBASE_SERVICE_ACCOUNT. */
const fsMod = require("./_fs.js");
const L = require("./_botlang.js");
const SITE = "https://pixelcore-delta.vercel.app";
const KINDS = { contact: "contacts", feedback: "feedback" };
const USER_KINDS = { reply: "reviews", idea: "ideas" };   // 3.1: muallifga (Telegram bilan kirgan) xabar
const BOT = "pixelcorestudio_bot", APP = "site";
const hits = new Map(); // IP bo'yicha taxminiy cheklov (har bir server nusxasida alohida — to'liq himoya emas)
const esc = (x) => String(x == null ? "" : x).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const cut = (x, n) => { x = String(x == null ? "" : x); return x.length > n ? x.slice(0, n) + "…" : x; };

function limited(ip, now) {
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 6;
}
function render(kind, d) {
  if (kind === "contact") return "📩 <b>Yangi murojaat (sayt)</b>\n\n<b>Ism:</b> " + esc(cut(d.name, 80)) + "\n<b>Email:</b> " + esc(cut(d.email, 120)) + "\n<b>Til:</b> " + esc(cut(d.lang, 5)) + "\n\n" + esc(cut(d.message, 2000));
  return "💡 <b>Yangi fikr/xato xabari (sayt)</b>\n\n<b>Turi:</b> " + esc(cut(d.type, 20)) + "\n<b>Email:</b> " + esc(cut(d.email, 120)) + (d.gameId ? "\n<b>O'yin:</b> " + esc(cut(d.gameId, 60)) : "") + "\n\n" + esc(cut(d.text, 1000));
}
const startLink = (param) => /^[A-Za-z0-9_-]{1,64}$/.test(param) ? "https://t.me/" + BOT + "/" + APP + "?startapp=" + param : SITE + "/";
// Sharhga studiya javobi / g'oya holati o'zgarishi -> muallifga Telegram xabari. Matn va vaqtni server Firestore'dan o'qiydi;
// bir xil javob/holat qayta yuborilmaydi (published/<tur>_<id> belgisi). Bot hech qachon ochilmagan bo'lsa (403) — jim o'tadi.
async function userNotify(b, fs, env, doFetch, now) {
  const d = await fs.get(USER_KINDS[b.kind], b.id);
  if (!d) return { code: 404, body: { ok: false } };
  const m = /^tg_(\d{1,15})$/.exec(String(d.uid || ""));
  if (!m) return { code: 200, body: { ok: true, skipped: "not-telegram" } };
  const at = b.kind === "reply" ? d.replyAt : d.statusAt, val = b.kind === "reply" ? d.reply : d.status;
  if (!val || (b.kind === "idea" && (val === "new" || !L.S["ist_" + val])) || !at || now - Date.parse(at) > 15 * 60000 || Date.parse(at) - now > 300000) return { code: 410, body: { ok: false } };
  const mk = await fs.get("published", b.kind + "_" + b.id), sig = b.kind === "reply" ? String(at) : String(val) + "|" + String(at);
  if (mk && mk.sig === sig) return { code: 200, body: { ok: true, dup: true } };
  let lang = "uz"; try { const u = await fs.get("tg_users", m[1]); if (u && L.LANGS.indexOf(u.lang) >= 0) lang = u.lang; } catch (e) {}
  const T = (k) => L.tr(lang, k);
  const link = b.kind === "reply" ? startLink("game_" + String(d.gameId || "")) : startLink("ideas");
  const text = b.kind === "reply"
    ? T("replyHead") + "\n\n" + esc(cut(d.reply, 500)) + "\n\n" + link
    : T("ideaHead") + "\n\n«" + esc(cut(d.title, 80)) + "» — " + T("ist_" + val) + "\n\n" + link;
  const r = await doFetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: Number(m[1]), parse_mode: "HTML", text: text }) });
  if (!r.ok) return { code: 200, body: { ok: true, sent: false } };
  await fs.patch("published", b.kind + "_" + b.id, { sig: sig, at: new Date(now) });
  return { code: 200, body: { ok: true, sent: true } };
}
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, doFetch = (deps && deps.fetch) || fetch, now = ((deps && deps.now) || Date.now)();
  const fs = (deps && deps.fs) || fsMod.create({ env, fetch: doFetch });
  if (!env.TELEGRAM_BOT_TOKEN || !fs.configured) return res.status(503).json({ ok: false });
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const origin = req.headers.origin; // faqat o'z saytimiz (origin bo'lmasa ham o'tadi: serverdan-serverga emas, lekin xavfsizlik asosiy tekshiruvlarda)
  if (origin && origin !== SITE && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return res.status(403).json({ ok: false });
  const ip = String((req.headers["x-forwarded-for"] || "").split(",")[0] || "x").trim();
  if (limited(ip, now)) return res.status(429).json({ ok: false });
  const b = req.body && typeof req.body === "object" ? req.body : {};
  if (USER_KINDS[b.kind] && typeof b.id === "string" && /^[A-Za-z0-9_-]{5,120}$/.test(b.id)) {
    try { const r = await userNotify(b, fs, env, doFetch, now); return res.status(r.code).json(r.body); }
    catch (e) { console.error("notify user error", e && e.message); return res.status(500).json({ ok: false }); }
  }
  if (!env.TELEGRAM_ADMIN_ID) return res.status(503).json({ ok: false });
  if (!KINDS[b.kind] || typeof b.id !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(b.id)) return res.status(400).json({ ok: false });
  try {
    const col = KINDS[b.kind], d = await fs.get(col, b.id);
    if (!d) return res.status(404).json({ ok: false });
    if (d.notified) return res.status(200).json({ ok: true, dup: true });                 // qayta yuborilmaydi
    if (!d.created || now - Date.parse(d.created) > 15 * 60000) return res.status(410).json({ ok: false }); // eski hujjat uchun xabar yo'q
    const r = await doFetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_ADMIN_ID, parse_mode: "HTML", text: render(b.kind, d), disable_web_page_preview: true }) });
    if (!r.ok) { console.error("notify telegram status", r.status); return res.status(502).json({ ok: false }); }
    await fs.patch(col, b.id, { notified: true });
    return res.status(200).json({ ok: true });
  } catch (e) { console.error("notify error", e && e.message); return res.status(500).json({ ok: false }); }
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
module.exports.render = render;
