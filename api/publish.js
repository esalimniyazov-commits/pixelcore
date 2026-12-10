/* Nashr xabarlari (PixelCore 3.0: "O'yinni kuzatish" va "Telegram kanal bilan bog'lash").
   Admin panel o'yin/yangilikni saqlagach { kind: "game"|"news", id } yuboradi. Matnni server Firestore'dan o'zi o'qiydi;
   bir xil holat ("published/<kind>_<id>" belgisi) ikkinchi marta yuborilmaydi — shuning uchun bu chaqiriq xavfsiz (takrorlansa ham spam bo'lmaydi).
   O'yin: holat yoki versiya o'zgarsa -> kanalga post + kuzatuvchilarga Telegram xabari. Yangilik: yangi bo'lsa -> kanalga post.
   Sirlar (Vercel env): TELEGRAM_BOT_TOKEN, FIREBASE_SERVICE_ACCOUNT; ixtiyoriy: TELEGRAM_CHANNEL_ID (@kanal yoki -100...). */
const fsMod = require("./_fs.js");
const Notes = require("./_notes.js");
const SITE = "https://pixelcore-delta.vercel.app";
const hits = new Map();
const esc = (x) => String(x == null ? "" : x).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const cut = (x, n) => { x = String(x == null ? "" : x).replace(/\s+/g, " ").trim(); return x.length > n ? x.slice(0, n - 1) + "…" : x; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STATUS = { "Chiqarilgan": "✅ Chiqdi", "Ishlab chiqilmoqda": "🛠 Ishlab chiqilmoqda", "Tez orada": "⏳ Tez orada" };

function gameText(d, id, release) {
  // 3.3: o'yin YANGILANGANDA (release=false) changelog'ning eng yangi yozuvi ham xabarga qo'shiladi
  const n = release ? null : Notes.latest(d.changelog, 5);
  return (release ? "🎮 <b>" : "🔔 <b>") + esc(cut(d.title, 80)) + "</b>" + (d.version ? " " + esc(cut(d.version, 20)) : "") + "\n" + (STATUS[d.status] || "") + "\n\n" + esc(cut(d.tagline || d.desc, 240)) +
    (n ? "\n\n<b>Yangi" + (n.ver ? " (v" + esc(n.ver) + ")" : "") + ":</b>\n" + n.items.map((x) => "• " + esc(x)).join("\n") : "") + "\n\n" + SITE + "/app.html?id=" + encodeURIComponent(id);
}
function newsText(d, id) { return "📰 <b>" + esc(cut(d.title, 100)) + "</b>\n\n" + esc(cut(d.text, 300)) + "\n\n" + SITE + "/article.html?id=" + encodeURIComponent(id); }

// Bitta hujjatni e'lon qilish. force — rejalashtirilgan nashr (cron): "yangi" deb hisoblanadi.
async function run(ctx, kind, id, force) {
  const env = ctx.env, fs = ctx.fs, now = ctx.now, call = ctx.call, nap = ctx.nap, deps = ctx.deps;
  const col = kind === "game" ? "games" : "news", d = await fs.get(col, id);
  if (!d) return { code: 404, body: { ok: false } };
  const mark = await fs.get("published", kind + "_" + id), fresh = force || (!!d.created && now - Date.parse(d.created) < 6 * 3600000);
  const sig = kind === "game" ? String(d.status || "") + "|" + String(d.version || "") : "news";
  if (mark && mark.sig === sig) return { code: 200, body: { ok: true, dup: true } };
  // eski hujjat uchun belgi birinchi marta qo'yilsa, xabar yuborilmaydi (faqat yangi/yangilangan narsa e'lon qilinadi)
  if (!mark && !fresh) { await fs.patch("published", kind + "_" + id, { sig: sig, at: new Date(now) }); return { code: 200, body: { ok: true, silent: true } }; }
  await fs.patch("published", kind + "_" + id, { sig: sig, at: new Date(now) });   // avval belgilaymiz: parallel chaqiruv ikkinchi marta yubormasin
  let channel = false, sent = 0;
  const text = kind === "game" ? gameText(d, id, !mark) : newsText(d, id);
  if (env.TELEGRAM_CHANNEL_ID) channel = await call(env.TELEGRAM_CHANNEL_ID, text);
  const blast = async (ids) => {
    let n = 0;
    for (let i = 0; i < ids.length; i += 20) {
      if (Date.now() - t0 > 7000 && !(deps && deps.now)) break;            // Vercel vaqt chegarasi
      const rs = await Promise.all(ids.slice(i, i + 20).map((c) => call(c, text).catch(() => false)));
      n += rs.filter(Boolean).length; if (i + 20 < ids.length) await nap(1000);
    }
    return n;
  };
  const t0 = now; let subs = 0;
  if (kind === "game" && mark) {                                          // kuzatuvchilar faqat mavjud o'yin yangilanganda
    const fl = await fs.where("follows", "gameId", id, 400);
    sent = await blast(Array.from(new Set(fl.map((x) => x.uid).filter((u) => /^tg_\d+$/.test(u || "")).map((u) => Number(u.slice(3))))));
  }
  // 3.1: yangi o'yin / yangi yangilik -> botga obuna bo'lganlarga (ular /settings da mavzuni o'chirib qo'yishi mumkin)
  if (!mark && typeof fs.subscribers === "function") {
    const topic = kind === "game" ? "tGames" : "tNews";
    try { subs = await blast(Array.from(new Set((await fs.subscribers(500)).filter((u) => u[topic] !== false).map((u) => Number(u.chatId)).filter((n) => n > 0)))); } catch (e) { console.error("publish-subs", e && e.message); }
  }
  return { code: 200, body: { ok: true, channel: channel, sent: sent, subs: subs } };
}
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, doFetch = (deps && deps.fetch) || fetch, now = ((deps && deps.now) || Date.now)();
  const fs = (deps && deps.fs) || fsMod.create({ env, fetch: doFetch }), nap = (deps && deps.sleep) || sleep;
  if (!env.TELEGRAM_BOT_TOKEN || !fs.configured) return res.status(503).json({ ok: false });
  const mkCall = async (chat, text) => {
    const r = await doFetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chat, text: text, parse_mode: "HTML", disable_web_page_preview: false }) });
    return r.ok;
  };
  // Vercel Cron (kuniga 1 marta): bugun nashr sanasi kelgan (publishAt) o'yin va yangiliklarni e'lon qiladi. Himoya: CRON_SECRET.
  if (req.method === "GET") {
    if (!env.CRON_SECRET || req.headers.authorization !== "Bearer " + env.CRON_SECRET) return res.status(401).json({ ok: false });
    const today = new Date(now + 5 * 3600000).toISOString().slice(0, 10), out = [];   // Toshkent sanasi (UTC+5)
    try {
      for (const kind of ["game", "news"]) {
        const docs = await fs.list(kind === "game" ? "games" : "news", 300);
        for (const d of docs) if (d.publishAt === today) out.push([kind, d._id || d.id, (await run({ env, fs, now, call: mkCall, nap, deps }, kind, d._id || d.id, true)).body]);
      }
      // 3.3: chiqish sanasi (releaseDate) bugun bo'lgan, hali chiqmagan o'yin — kuzatuvchilarga (Telegram bilan kirganlarga) eslatma, bir marta
      let reminded = 0;
      try {
        for (const d of await fs.list("games", 300)) {
          const gid = d._id || d.id;
          if (!d.title || d.releaseDate !== today || d.status === "Chiqarilgan" || !gid) continue;
          const mk = await fs.get("published", "rel_" + gid); if (mk && mk.sig === today) continue;
          await fs.patch("published", "rel_" + gid, { sig: today, at: new Date(now) });
          const ids = Array.from(new Set((await fs.where("follows", "gameId", gid, 400)).map((x) => x.uid).filter((u) => /^tg_\d+$/.test(u || "")).map((u) => Number(u.slice(3)))));
          const txt = "⏰ <b>Bugun chiqadi!</b>\n🎮 <b>" + esc(cut(d.title, 80)) + "</b>\n\n" + esc(cut(d.tagline || d.desc, 240)) + "\n\n" + SITE + "/app.html?id=" + encodeURIComponent(gid);
          for (let i = 0; i < ids.length; i += 20) {
            const rs = await Promise.all(ids.slice(i, i + 20).map((c) => mkCall(c, txt).catch(() => false)));
            reminded += rs.filter(Boolean).length; if (i + 20 < ids.length) await nap(1000);
          }
        }
      } catch (e) { console.error("publish-remind", e && e.message); }
      // 3.1: bot sog'ligi — webhook ulanmagan yoki oxirgi 25 soatda xato bo'lsa adminga xabar (kuniga bir marta, cron bilan)
      let health = "skip";
      if (env.TELEGRAM_ADMIN_ID) {
        try {
          const r = await doFetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/getWebhookInfo"), j = r.ok ? await r.json() : null, w = (j && j.result) || null;
          health = "ok";
          if (w && (!w.url || (w.last_error_date && now / 1000 - w.last_error_date < 90000))) {
            health = "alert";
            await mkCall(env.TELEGRAM_ADMIN_ID, "⚠️ <b>Bot sog'ligi</b>\n" + (!w.url ? "Webhook ulanmagan." : "Oxirgi 25 soatda Telegram xato qaytargan: " + esc(cut(w.last_error_message, 160))) + "\nTekshirish: /health");
          }
        } catch (e) { health = "fail"; }
      }
      return res.status(200).json({ ok: true, day: today, done: out.length, reminded: reminded, health: health });
    } catch (e) { console.error("publish-cron", e && e.message); return res.status(502).json({ ok: false }); }
  }
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const origin = req.headers.origin;
  if (origin && origin !== SITE && !/^http:\/\/localhost(:\d+)?$/.test(origin)) return res.status(403).json({ ok: false });
  const ip = String((req.headers["x-forwarded-for"] || "").split(",")[0] || "x").trim();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000); arr.push(now); hits.set(ip, arr); if (hits.size > 5000) hits.clear();
  if (arr.length > 8) return res.status(429).json({ ok: false });
  const b = req.body && typeof req.body === "object" ? req.body : {};
  if ((b.kind !== "game" && b.kind !== "news") || typeof b.id !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(b.id)) return res.status(400).json({ ok: false });
  const call = async (chat, text) => {
    const r = await doFetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chat, text: text, parse_mode: "HTML", disable_web_page_preview: false }) });
    return r.ok;
  };
  try {
    const r = await run({ env, fs, now, call, nap, deps }, b.kind, b.id, false);
    return res.status(r.code).json(r.body);
  } catch (e) { console.error("publish", e && e.message); return res.status(502).json({ ok: false }); }
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
module.exports.gameText = gameText;
module.exports.run = run;
