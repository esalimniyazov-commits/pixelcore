/* Holat sahifasi uchun: sayt, baza (Firestore) va bot ishlayaptimi. Hech qanday sir qaytarmaydi (faqat ok/ms/son). */
const PROJECT = "pixelcore-96f17";
async function timed(fn) { const t = Date.now(); try { const v = await fn(); return Object.assign({ ok: true, ms: Date.now() - t }, v || {}); } catch (e) { return { ok: false, ms: Date.now() - t }; } }
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, f = (deps && deps.fetch) || fetch;
  const db = await timed(async () => { const r = await f("https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/games?pageSize=1"); if (!r.ok) throw new Error("db"); });
  let bot = { ok: false, configured: false };
  if (env.TELEGRAM_BOT_TOKEN) {
    bot = await timed(async () => {
      const r = await f("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/getWebhookInfo"); if (!r.ok) throw new Error("bot");
      const j = await r.json(); if (!j.ok) throw new Error("bot");
      const w = j.result || {}; return { configured: true, webhook: !!w.url, pending: w.pending_update_count || 0, lastError: !!w.last_error_date && Date.now() / 1000 - w.last_error_date < 3600 };
    });
    bot.configured = true;
  }
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
  return res.status(200).json({ ok: db.ok && (bot.ok || !bot.configured), site: { ok: true }, db: db, bot: bot, at: new Date().toISOString() });
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
