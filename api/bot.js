/* PixelCore Studio — Telegram bot webhook (Vercel funksiyasi). 3.1: 3 til, inline rejim, sozlamalar, o'yinlar katalogi, /invite.
   /start va boshqa xabarlarga: salom matni + "Ilovani ochish" + xizmatlar tugmalari bilan javob beradi.
   SIRLAR faqat Vercel Environment Variables'da: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET. Kodda va repoda sir YO'Q. */
const crypto = require("crypto");
const fsMod = require("./_fs.js");
const businessMod = require("./business.js");
const L = require("./_botlang.js");
const Notes = require("./_notes.js");
const SITE = "https://pixelcore-delta.vercel.app";
const BOT = "pixelcorestudio_bot", APP = "site";   // links.js dagi TG_APP bilan bir xil bo'lishi kerak (testda tekshiriladi)
const ADMIN = "https://t.me/esalimniyazov";
const CHANNEL = "https://t.me/PixelCoreStudio";
// Narxlar links.js dagi SERVICES bilan BIR XIL bo'lishi kerak (tests/bot.test.js buni tekshiradi). Matnlar js/dict.js (uz) dan.
const EMOJI = ["🌐", "🤖", "📊", "✍️", "📝", "📄"], AMOUNTS = [700000, 500000, 30000, 30000, 2000, 30000];
const PRICES = EMOJI.map(function (e, i) { const u = L.SERVICES[i][0]; return [e, u[0], u[1], AMOUNTS[i], u[2]]; });
const money = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); };
const li = L.li;
const svcName = function (lang, i) { return L.SERVICES[i][li(lang)][0]; };
function svcText(lang) {
  return L.tr(lang, "svcHead") + "\n\n" + PRICES.map(function (p, i) {
    const s = L.SERVICES[i][li(lang)];
    return p[0] + " <b>" + s[0] + "</b> — " + L.tr(lang, "from", { n: money(p[3]) }) + (s[2] ? " (" + s[2] + ")" : "") + "\n<i>" + s[1] + "</i>";
  }).join("\n\n") + "\n\n" + L.tr(lang, "svcFoot");
}
const SERVICES_TEXT = svcText("uz"), TEXT = L.tr("uz", "start");

const esc = function (x) { return String(x == null ? "" : x).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); };
const cut = function (x, n) { x = String(x == null ? "" : x).replace(/\s+/g, " ").trim(); return x.length > n ? x.slice(0, n - 1) + "…" : x; };
const ORDER_PREFIX = "📝 Buyurtma: ";
const FOOTER = "\n\n— /stop: obunani bekor qiliş • отписаться • unsubscribe";
const directLink = function (param) { return /^[A-Za-z0-9_-]{1,64}$/.test(param) ? "https://t.me/" + BOT + "/" + APP + "?startapp=" + param : SITE + "/"; };

function keyboard(lang) {
  const T = function (k) { return L.tr(lang, k); };
  return { inline_keyboard: [
    [{ text: T("bOpen"), web_app: { url: SITE + "/" } }],
    [{ text: T("bSrv"), callback_data: "srv" }],
    [{ text: T("bGames"), callback_data: "gm" }],
    [{ text: T("bSub"), callback_data: "sub" }, { text: "⚙️", callback_data: "st:o" }],
    [{ text: T("bAdmin"), url: ADMIN }],
  ] };
}
function servicesKeyboard(lang) {
  const T = function (k) { return L.tr(lang, k); };
  return { inline_keyboard: [
    [{ text: T("bOrder"), callback_data: "ord" }],
    [{ text: T("bAdmin"), url: ADMIN }],
    [{ text: T("bForm"), web_app: { url: SITE + "/contact.html" } }, { text: T("bChan"), url: CHANNEL }],
    [{ text: T("bBack"), callback_data: "menu" }],
  ] };
}
function orderKeyboard(lang) {
  const rows = [];
  for (let i = 0; i < PRICES.length; i += 2) rows.push(PRICES.slice(i, i + 2).map(function (p, j) { return { text: p[0] + " " + svcName(lang, i + j).split(" ")[0], callback_data: "o:" + (i + j) }; }));
  rows.push([{ text: L.tr(lang, "bBack"), callback_data: "srv" }]);
  return { inline_keyboard: rows };
}
function langKeyboard() { return { inline_keyboard: [L.LANGS.map(function (c) { return { text: L.LANG_NAMES[c], callback_data: "lg:" + c }; })] }; }
const TOPICS = { m: "subscribed", g: "tGames", n: "tNews", a: "tAds" };
function settingsView(lang, d) {
  d = d || {};
  const rows = [["m", "tMaster"], ["g", "tG"], ["n", "tN"], ["a", "tA"]].map(function (r) {
    const f = TOPICS[r[0]], on = f === "subscribed" ? d.subscribed === true : d[f] !== false;
    return [{ text: (on ? "✅ " : "⬜ ") + L.tr(lang, r[1]), callback_data: "st:" + r[0] }];
  });
  rows.push([{ text: L.tr(lang, "bBack"), callback_data: "menu" }]);
  return { text: L.tr(lang, "setHead"), kb: { inline_keyboard: rows } };
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
const isAdmin = function (env, id) { return !!env.TELEGRAM_ADMIN_ID && String(id) === String(env.TELEGRAM_ADMIN_ID); };
const nameOf = function (u) { return [u.first_name, u.last_name].filter(Boolean).join(" ") || "—"; };
const hasGet = function (ctx) { return ctx.fs.configured && typeof ctx.fs.get === "function"; };

// tg_users/<chatId>: til (/lang), oxirgi update_id'lar (takrorlanishdan himoya). Bir so'rovda bir marta o'qiladi.
async function loadUser(ctx, chat) {
  if (ctx._udoc !== undefined) return ctx._udoc;
  let d = null; if (hasGet(ctx)) { try { d = await ctx.fs.get("tg_users", String(chat)); } catch (e) {} }
  return (ctx._udoc = d);
}
// Til: foydalanuvchi /lang bilan tanlagani (tg_users) ustun, aks holda Telegram tili (uz/ru/en), aks holda o'zbekcha.
async function userLang(ctx, from, chat) {
  const d = await loadUser(ctx, chat);
  if (d && L.LANGS.indexOf(d.lang) >= 0) return d.lang;
  return L.pickLang(from && from.language_code);
}
// 3.3: (1) takroriy update — Telegram bir xil update'ni qayta yuborsa ikki marta bajarilmaydi (oxirgi 8 ta update_id saqlanadi);
//      (2) spam — 10 soniyada 8 tadan ko'p update'ga javob berilmaydi (admin cheklanmaydi). Cheklov server nusxasi (instance) doirasida ishlaydi.
const RATE = new Map();
async function gate(update, ctx, chat, from) {
  const uid = update && update.update_id, admin = isAdmin(ctx.env, from && from.id);
  if (Number.isInteger(uid) && hasGet(ctx)) {
    const d = await loadUser(ctx, chat), recent = String((d && d.recent) || "").split(",").filter(Boolean);
    if (recent.indexOf(String(uid)) >= 0) return { drop: true, why: "dup" };
    recent.push(String(uid)); const keep = recent.slice(-8).join(",");
    try { await ctx.fs.patch("tg_users", String(chat), { chatId: chat, recent: keep }); } catch (e) {}
    if (d) d.recent = keep; else ctx._udoc = { recent: keep };
  }
  if (!admin) {
    const rate = ctx.rate || RATE, now = ctx.now(), arr = (rate.get(chat) || []).filter(function (t) { return now - t < 10000; }); arr.push(now); rate.set(chat, arr);
    if (rate.size > 5000) rate.clear();
    if (arr.length > 8) return { drop: true, why: "rate", first: arr.length === 9 };
  }
  return { drop: false };
}
// Ochiq o'yinlar (rejalashtirilgan — publishAt kelajakda — ko'rinmaydi). Faqat server o'qiydi.
async function listGames(ctx, limit) {
  if (!ctx.fs.configured || typeof ctx.fs.list !== "function") return [];
  const today = new Date(ctx.now() + 5 * 3600000).toISOString().slice(0, 10);
  const docs = await ctx.fs.list("games", 100);
  return docs.filter(function (d) { return d.title && (!d.publishAt || d.publishAt <= today); })
    .map(function (d) { return { id: String(d._id || d.id || ""), title: String(d.title), tagline: d.tagline || d.desc || "", status: d.status || "", img: /^https:\/\//.test(d.cover || "") ? d.cover : (/^https:\/\//.test(d.icon || "") ? d.icon : "") }; })
    .filter(function (g) { return g.id; }).slice(0, limit || 50);
}
// ---- 3.3: /admin paneli yordamchilari (faqat admin; matnlar o'zbekcha)
const tash = function (iso) { const d = new Date(Date.parse(iso) + 5 * 3600000); return isNaN(d) ? "—" : ("0" + d.getUTCDate()).slice(-2) + "." + ("0" + (d.getUTCMonth() + 1)).slice(-2) + " " + ("0" + d.getUTCHours()).slice(-2) + ":" + ("0" + d.getUTCMinutes()).slice(-2); };
function adminKeyboard() {
  return { inline_keyboard: [[{ text: "📊 Statistika", callback_data: "ad:stats" }, { text: "🧾 Buyurtmalar", callback_data: "ad:ord" }], [{ text: "🩺 Bot holati", callback_data: "ad:hlth" }, { text: "⚙️ Menyuni o'rnatish", callback_data: "ad:setup" }], [{ text: "📣 E'lon yuborish", callback_data: "ad:bc" }]] };
}
const adminBack = { inline_keyboard: [[{ text: "⬅️ Panel", callback_data: "ad:menu" }]] };
const ADMIN_HEAD = "🛠 <b>Admin paneli</b>\n\nKerakli bo'limni tanlang:";
async function adminStats(ctx) {
  const out = ["📊 <b>Statistika</b>", ""];
  try {
    const subs = await ctx.fs.subscribers(500), n = function (f) { return subs.filter(function (u) { return u[f] !== false; }).length; };
    out.push("🔔 Obunachilar: <b>" + subs.length + (subs.length >= 500 ? "+" : "") + "</b>\n   🎮 " + n("tGames") + " · 📰 " + n("tNews") + " · 📣 " + n("tAds"));
  } catch (e) { out.push("🔔 Obunachilar: ma'lumot olinmadi"); }
  try { const u = await ctx.fs.list("tg_users", 300); out.push("💬 Botdan foydalanganlar: <b>" + u.length + (u.length >= 300 ? "+" : "") + "</b>"); } catch (e) {}
  try {
    const o = await ctx.fs.list("tg_orders", 200), now = ctx.now(), c = function (ms) { return o.filter(function (x) { return now - Date.parse(x.createdAt) < ms; }).length; };
    out.push("🧾 Buyurtmalar: <b>" + o.length + (o.length >= 200 ? "+" : "") + "</b> (24 soatda " + c(864e5) + ", 7 kunda " + c(6048e5) + ")");
  } catch (e) { out.push("🧾 Buyurtmalar: ma'lumot olinmadi"); }
  return out.join("\n");
}
async function adminOrders(ctx) {
  const o = (await ctx.fs.list("tg_orders", 200)).sort(function (a, b) { return Date.parse(b.createdAt) - Date.parse(a.createdAt); }).slice(0, 5);
  if (!o.length) return "🧾 Hozircha buyurtma yo'q.";
  return "🧾 <b>Oxirgi buyurtmalar</b>\n\n" + o.map(function (x, i) { return (i + 1) + ". " + tash(x.createdAt) + " · <b>" + esc(cut(x.customerName, 30)) + "</b>\n   " + esc(cut(x.service, 40)) + " · " + esc(cut(x.contact, 40)); }).join("\n\n");
}
async function healthText(ctx) {
  const r = await ctx.call("getWebhookInfo", {}), w = (r.data && r.data.result) || {};
  return r.ok ? "🩺 Webhook: " + (w.url ? "✅ ulangan" : "❌ ulanmagan") + "\nKutayotgan update: " + (w.pending_update_count || 0) + (w.last_error_date ? "\nOxirgi xato: " + new Date(w.last_error_date * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC — " + cut(w.last_error_message, 160) : "\nXato yo'q ✅") : "⚠️ Telegram'dan holatni olib bo'lmadi.";
}
async function setupBot(ctx) {
  const res = [];
  for (const code of [""].concat(L.LANGS.filter(function (c) { return c !== "uz"; }))) {
    const p = { commands: L.COMMANDS.map(function (c) { return { command: c[0], description: c[1][L.li(code || "uz")] }; }) };
    if (code) p.language_code = code;
    res.push((await ctx.call("setMyCommands", p)).ok);
  }
  res.push((await ctx.call("setChatMenuButton", { menu_button: { type: "web_app", text: "🎮 PixelCore", web_app: { url: SITE + "/" } } })).ok);
  return res.every(Boolean) ? "✅ Buyruqlar menyusi (uz/ru/en) va 'Ilovani ochish' tugmasi o'rnatildi." : "⚠️ Ba'zi sozlamalar o'rnatilmadi (" + res.map(function (x) { return x ? "✓" : "✗"; }).join("") + "). Qayta urinib ko'ring.";
}
// ---- 3.3: /download — chiqqan o'yinlar, rasmiy yuklab olish havolalari, "Nima yangi"
const OSN = { android: "Android", windows: "Windows", mac: "macOS" };
async function dlGames(ctx) {
  if (!ctx.fs.configured || typeof ctx.fs.list !== "function") return [];
  const today = new Date(ctx.now() + 5 * 3600000).toISOString().slice(0, 10);
  return (await ctx.fs.list("games", 100)).filter(function (d) { return d.title && d.status === "Chiqarilgan" && (!d.publishAt || d.publishAt <= today); }).map(function (d) {
    const l = d.links && typeof d.links === "object" ? d.links : {}, links = {};   // games.links = { android, windows, mac } (js/core.js gameLinks bilan bir xil; eski "link" — Android)
    [["android", l.android || d.link], ["windows", l.windows], ["mac", l.mac]].forEach(function (p) { if (/^https:\/\//.test(p[1] || "")) links[p[0]] = p[1]; });
    return { id: String(d._id || ""), title: String(d.title), version: d.version || "", changelog: d.changelog || "", links: links };
  }).filter(function (g) { return g.id && /^[A-Za-z0-9_-]{1,58}$/.test(g.id) && Object.keys(g.links).length; });
}
function dlListView(lang, games) {
  if (!games.length) return { text: L.tr(lang, "dlNone"), kb: { inline_keyboard: [[{ text: L.tr(lang, "bBack"), callback_data: "menu" }]] } };
  const rows = games.slice(0, 8).map(function (g) { return [{ text: "⬇️ " + cut(g.title, 30) + (g.version ? " " + cut(g.version, 10) : ""), callback_data: "dl:" + g.id }]; });
  rows.push([{ text: L.tr(lang, "bBack"), callback_data: "menu" }]);
  return { text: L.tr(lang, "dlHead"), kb: { inline_keyboard: rows } };
}
function dlGameView(lang, g) {
  const n = Notes.latest(g.changelog, 5);
  const text = "🎮 <b>" + esc(cut(g.title, 80)) + "</b>" + (g.version ? " " + esc(cut(g.version, 20)) : "") + (n ? "\n\n<b>" + L.tr(lang, "dlNew") + (n.ver ? " (v" + esc(n.ver) + ")" : "") + ":</b>\n" + n.items.map(function (x) { return "• " + esc(x); }).join("\n") : "") + "\n\n" + L.tr(lang, "dlPick");
  const rows = Object.keys(g.links).map(function (k) { return [{ text: "⬇️ " + OSN[k], url: g.links[k] }]; });
  rows.push([{ text: L.tr(lang, "dlPage"), web_app: { url: SITE + "/app.html?id=" + encodeURIComponent(g.id) } }]);
  rows.push([{ text: L.tr(lang, "bBack"), callback_data: "dl" }]);
  return { text: text, kb: { inline_keyboard: rows } };
}
function gamesView(lang, games) {
  if (!games.length) return { text: L.tr(lang, "gamesNone"), kb: { inline_keyboard: [[{ text: L.tr(lang, "bBack"), callback_data: "menu" }]] } };
  const rows = games.slice(0, 8).map(function (g) {
    return [{ text: "🎮 " + cut(g.title, 28), web_app: { url: SITE + "/app.html?id=" + encodeURIComponent(g.id) } }, { text: "📤", switch_inline_query: cut(g.title, 60) }];
  });
  rows.push([{ text: L.tr(lang, "bBack"), callback_data: "menu" }]);
  return { text: L.tr(lang, "gamesHead"), kb: { inline_keyboard: rows } };
}
// Inline rejim: istalgan chatda @bot <o'yin nomi>
async function handleInline(iq, ctx) {
  const lang = L.pickLang(iq.from && iq.from.language_code), q = String(iq.query || "").toLowerCase().trim().slice(0, 64);
  let games = []; try { games = await listGames(ctx, 100); } catch (e) {}
  const results = games.filter(function (g) { return !q || (g.title + " " + g.tagline).toLowerCase().indexOf(q) >= 0; }).slice(0, 20).map(function (g) {
    const link = directLink("game_" + g.id), st = (L.STATUS_LBL[g.status] || [])[L.li(lang)] || "";
    const r = {
      type: "article", id: ("g_" + g.id).slice(0, 64), title: g.title, description: cut((st ? st + " · " : "") + (g.tagline || L.tr(lang, "inlineDesc")), 100),
      input_message_content: { message_text: "🎮 <b>" + esc(cut(g.title, 80)) + "</b>" + (st ? "\n" + st : "") + (g.tagline ? "\n\n" + esc(cut(g.tagline, 240)) : "") + "\n\n" + link, parse_mode: "HTML" },
      reply_markup: { inline_keyboard: [[{ text: L.tr(lang, "inlineOpen"), url: link }]] },
    };
    if (g.img) r.thumbnail_url = g.img;
    return r;
  });
  await ctx.call("answerInlineQuery", { inline_query_id: iq.id, results: results, cache_time: 60, is_personal: false });
  return true;
}

async function broadcast(ctx, text) {
  const t0 = ctx.now(), list = (await ctx.fs.subscribers(500)).filter(function (u) { return u.tAds !== false; }), out = { sent: 0, blocked: 0, failed: 0, left: 0, total: list.length };
  for (let i = 0; i < list.length; i += 25) {
    if (ctx.now() - t0 > 8000) { out.left = list.length - i; break; } // Vercel vaqt chegarasi: qolganini bildiramiz
    const batch = list.slice(i, i + 25); let limited = false;
    await Promise.all(batch.map(async function (u) {
      const r = await ctx.call("sendMessage", { chat_id: u.chatId, text: text + FOOTER });
      if (r.ok) out.sent++;
      else if (r.status === 403) { out.blocked++; try { await ctx.fs.patch("tg_subscribers", String(u.chatId), { subscribed: false }); } catch (e) {} } // bot bloklangan
      else { out.failed++; if (r.status === 429) limited = true; }
    }));
    if (limited) { out.left = list.length - i - batch.length; break; }
    if (i + 25 < list.length) await ctx.sleep(1100); // Telegram: ~30 xabar/soniya
  }
  return out;
}

// Faqat shaxsiy chat. ctx: { call(method, payload) -> {ok,status,data}, fs, env, now(), sleep(ms) }
async function handle(update, ctx) {
  const env = ctx.env, q = update && update.callback_query;
  if (update && update.inline_query && update.inline_query.id) return handleInline(update.inline_query, ctx);
  if (q && q.message && q.message.chat && q.message.chat.type === "private" && typeof q.data === "string") {
    const chat = q.message.chat.id, mid = q.message.message_id, edit = function (text, kb, html) { return ctx.call("editMessageText", { chat_id: chat, message_id: mid, text: text, parse_mode: html ? "HTML" : undefined, reply_markup: kb }); };
    const ans = function (text) { return ctx.call("answerCallbackQuery", { callback_query_id: q.id, text: text, show_alert: false }); };
    const known = /^(srv|menu|ord|gm|sub|bc_go|bc_no|st:[mgnao]|lg:(uz|ru|en)|o:[0-5]|dl(:[A-Za-z0-9_-]{1,58})?|ad:(menu|stats|ord|hlth|setup|bc))$/.test(q.data);
    if (!known) return false;
    const gt = await gate(update, ctx, chat, q.from);
    if (gt.drop) { await ans(gt.why === "rate" && gt.first ? L.tr(L.pickLang(q.from && q.from.language_code), "slow") : undefined); return true; }
    const lang = await userLang(ctx, q.from, chat), T = function (k, v) { return L.tr(lang, k, v); };
    if (q.data === "srv") { await ans(); await edit(svcText(lang), servicesKeyboard(lang), true); return true; }
    if (q.data === "menu") { await ans(); await edit(T("start"), keyboard(lang)); return true; }
    if (q.data === "ord") { await ans(); await edit(T("pickSvc"), orderKeyboard(lang)); return true; }
    if (q.data === "gm") {
      await ans(); let g = []; try { g = await listGames(ctx, 50); } catch (e) {}
      const v = gamesView(lang, g); await edit(v.text, v.kb, true); return true;
    }
    if (q.data === "dl" || /^dl:/.test(q.data)) {
      let g = []; try { g = await dlGames(ctx); } catch (e) {}
      await ans();
      if (q.data === "dl") { const v = dlListView(lang, g); await edit(v.text, v.kb, true); return true; }
      const one = g.filter(function (x) { return x.id === q.data.slice(3); })[0];
      if (!one) { const v = dlListView(lang, g); await edit(v.text, v.kb, true); return true; }
      const v = dlGameView(lang, one); await edit(v.text, v.kb, true); return true;
    }
    if (/^ad:/.test(q.data)) {
      if (!isAdmin(env, q.from && q.from.id)) return false;
      await ans();
      try {
        if (q.data === "ad:menu") await edit(ADMIN_HEAD, adminKeyboard(), true);
        else if (q.data === "ad:stats") await edit(await adminStats(ctx), adminBack, true);
        else if (q.data === "ad:ord") await edit(await adminOrders(ctx), adminBack, true);
        else if (q.data === "ad:hlth") await edit(esc(await healthText(ctx)), adminBack, true);
        else if (q.data === "ad:setup") await edit(await setupBot(ctx), adminBack, true);
        else if (q.data === "ad:bc") await edit("📣 <b>E'lon yuborish</b>\n\nBotga yozing:\n<code>/broadcast Matn</code>\n\nAvval ko'rib chiqasiz, so'ng tasdiqlaysiz. Obunachilarning \"E'lonlar\" mavzusini o'chirganlariga yuborilmaydi.", adminBack, true);
      } catch (e) { await edit("⚠️ Xatolik. Keyinroq urinib ko'ring.", adminBack, true); }
      return true;
    }
    const lg = /^lg:(uz|ru|en)$/.exec(q.data);
    if (lg) {
      if (ctx.fs.configured) { try { await ctx.fs.patch("tg_users", String(chat), { chatId: chat, lang: lg[1], updated: new Date(ctx.now()) }); } catch (e) {} }
      await ans(); await edit(L.tr(lg[1], "langSet") + "\n\n" + L.tr(lg[1], "start"), keyboard(lg[1])); return true;
    }
    const st = /^st:([mgnao])$/.exec(q.data);
    if (st) {
      if (!hasGet(ctx)) { await ans(T("subNA")); return true; }
      try {
        let d = {}; try { d = (await ctx.fs.get("tg_subscribers", String(chat))) || {}; } catch (e) {}
        if (st[1] !== "o") {
          const f = TOPICS[st[1]], cur = f === "subscribed" ? d.subscribed === true : d[f] !== false, patch = { chatId: chat, updated: new Date(ctx.now()) };
          patch[f] = !cur; d[f] = !cur;
          if (f !== "subscribed" && !cur && d.subscribed !== true) { patch.subscribed = true; d.subscribed = true; }   // mavzuni yoqsa obuna ham yoqiladi
          await ctx.fs.patch("tg_subscribers", String(chat), patch);
        }
        const v = settingsView(lang, d); await ans(); await edit(v.text, v.kb, true);
      } catch (e) { await ans(T("err")); }
      return true;
    }
    const om = /^o:([0-5])$/.exec(q.data);
    if (om && PRICES[+om[1]]) {
      await ans();
      if (ctx.fs.configured) {
        try { await ctx.fs.patch("tg_order_sessions", String(chat), { chatId: chat, stage: "name", service: PRICES[+om[1]][1], updatedAt: new Date(ctx.now()) }); } catch (e) {}
      }
      await ctx.call("sendMessage", { chat_id: chat, text: T("orderPrefix") + svcName(lang, +om[1]) + "\n\n" + T("q1"), reply_markup: { force_reply: true, input_field_placeholder: T("ph") } });
      return true;
    }
    if (q.data === "sub") {
      if (!ctx.fs.configured) { await ans(T("subNA")); return true; }
      try { await ctx.fs.patch("tg_subscribers", String(chat), { chatId: chat, subscribed: true, updated: new Date(ctx.now()) }); await ans(T("subOn")); } catch (e) { await ans(T("err")); }
      return true;
    }
    if ((q.data === "bc_go" || q.data === "bc_no") && isAdmin(env, q.from && q.from.id)) {
      if (q.data === "bc_no") { await ans(); await edit("❌ Bekor qilindi."); return true; }
      const text = q.message.text || ""; await ans(); await edit("⏳ Yuborilmoqda...");
      try { const r = await broadcast(ctx, text); await edit("✅ Yuborildi: " + r.sent + " ta (jami " + r.total + "). Bloklagan: " + r.blocked + ", xato: " + r.failed + (r.left ? ". ⚠️ Vaqt/limit tufayli " + r.left + " ta yuborilmadi." : ".")); }
      catch (e) { await edit("⚠️ Xatolik: obunachilar ro'yxatini olib bo'lmadi."); }
      return true;
    }
    return false;
  }
  const m = update && update.message;
  if (!m || !m.chat || m.chat.type !== "private" || typeof m.text !== "string") return false;
  const chat = m.chat.id, reply = function (text, extra) { return ctx.call("sendMessage", Object.assign({ chat_id: chat, text: text }, extra)); };
  const cm = /^\/(\w+)(?:@\w+)?(?:\s+([\s\S]*))?$/.exec(m.text);
  const cmd = cm ? cm[1].toLowerCase() : "", arg = cm && cm[2] ? cm[2].trim() : "";
  const gt = await gate(update, ctx, chat, m.from);
  if (gt.drop) { if (gt.why === "rate" && gt.first) await reply(L.tr(L.pickLang(m.from && m.from.language_code), "slow")); return true; }
  const lang = await userLang(ctx, m.from, chat), T = function (k, v) { return L.tr(lang, k, v); };

  // Ko'p bosqichli buyurtma: holat Firestore'da saqlanadi, restartdan keyin ham davom etadi.
  if (!cm && hasGet(ctx)) {
    try {
      const session = await ctx.fs.get("tg_order_sessions", String(chat));
      if (session && session.stage) {
        const value = m.text.trim();
        if (value.length < 2 || value.length > 1000) { await reply(T("lenErr")); return true; }
        const fields = { updatedAt: new Date(ctx.now()) };
        const next = { name: "service", service: "details", details: "contact", contact: "done" }[session.stage];
        fields[session.stage] = value;
        if (next !== "done") {
          fields.stage = next;
          await ctx.fs.patch("tg_order_sessions", String(chat), fields);
          await reply(T({ service: "q2", details: "q3", contact: "q4" }[next]));
        } else {
          const orderId = crypto.createHash("sha256").update(String(chat) + ":" + String(ctx.now()) + ":" + value).digest("hex");
          const order = { chatId: chat, customerName: session.name || "", service: session.service || "", details: session.details || "", contact: value, status: "new", createdAt: new Date(ctx.now()) };
          await ctx.fs.createOnce("tg_orders", orderId, order);
          await ctx.fs.patch("tg_order_sessions", String(chat), { stage: "", completedAt: new Date(ctx.now()) });
          if (env.TELEGRAM_ADMIN_ID) await ctx.call("sendMessage", { chat_id: env.TELEGRAM_ADMIN_ID, text: "🆕 Yangi buyurtma\nIsm: " + esc(order.customerName) + "\nXizmat: " + esc(order.service) + "\nTavsif: " + esc(order.details) + "\nAloqa: " + esc(order.contact) + "\nChat ID: " + chat, parse_mode: "HTML" });
          await reply(T("orderOk"));
        }
        return true;
      }
    } catch (e) { console.error("order session error", e && e.name); }
  }

  // Buyurtma: eski reply usuli ham orqaga moslik uchun saqlanadi (3 tilning birortasidagi sarlavha qabul qilinadi).
  const rp = m.reply_to_message;
  if (!cm && rp && typeof rp.text === "string") {
    const first = rp.text.split("\n")[0]; let svc = null;
    L.LANGS.forEach(function (l) { PRICES.forEach(function (p, i) { if (first === L.tr(l, "orderPrefix") + svcName(l, i)) svc = p; }); });
    if (svc) {
      const txt = m.text.trim();
      if (txt.length < 3 || txt.length > 2000) { await reply(T("descErr")); return true; }
      if (!env.TELEGRAM_ADMIN_ID) { await reply(T("orderNoAdmin") + ADMIN); return true; }
      const u = m.from || {}, uname = u.username ? " (@" + u.username + ")" : "";
      const r = await ctx.call("sendMessage", { chat_id: env.TELEGRAM_ADMIN_ID, parse_mode: "HTML", text: "🆕 <b>Yangi buyurtma (bot)</b>\n\n<b>Xizmat:</b> " + esc(svc[0] + " " + svc[1]) + "\n<b>Mijoz:</b> <a href=\"tg://user?id=" + Number(u.id || chat) + "\">" + esc(nameOf(u)) + "</a>" + esc(uname) + "\n<b>ID:</b> " + Number(u.id || chat) + "\n\n<b>Tavsif:</b>\n" + esc(txt) });
      await reply(r.ok ? T("orderOk") : T("orderFail") + ADMIN);
      return true;
    }
  }
  if (cmd === "id") { await reply(T("yourId") + chat); return true; }
  if (cmd === "help") { await reply(T("help")); return true; }
  if (cmd === "services") { await reply(svcText(lang), { parse_mode: "HTML" }); return true; }
  if (cmd === "about") { await reply(T("about") + "\n\n🌍 " + SITE + "\n📢 " + CHANNEL + "\n📸 https://www.instagram.com/esalimniyazov?igsh=MWx1YW14anFrenczOQ==\n▶️ https://www.youtube.com/@pixelcorestudioyoutube"); return true; }
  if (cmd === "portfolio") { await reply(T("portfolio") + SITE + "/games.html\n" + T("web") + SITE); return true; }
  if (cmd === "contact") { await reply(T("contact") + ADMIN + "\n🌍 " + SITE + "/contact.html"); return true; }
  if (cmd === "order") { await reply(T("pickSvc"), { reply_markup: orderKeyboard(lang) }); return true; }
  if (cmd === "lang") { await reply(T("langAsk"), { reply_markup: langKeyboard() }); return true; }
  if (cmd === "download") {
    let g = []; try { g = await dlGames(ctx); } catch (e) {}
    const v = dlListView(lang, g); await reply(v.text, { parse_mode: "HTML", reply_markup: v.kb }); return true;
  }
  if (cmd === "games") {
    let g = []; try { g = await listGames(ctx, 50); } catch (e) {}
    const v = gamesView(lang, g); await reply(v.text, { parse_mode: "HTML", reply_markup: v.kb }); return true;
  }
  if (cmd === "settings") {
    if (!hasGet(ctx)) { await reply(T("subNA")); return true; }
    let d = {}; try { d = (await ctx.fs.get("tg_subscribers", String(chat))) || {}; } catch (e) {}
    const v = settingsView(lang, d); await reply(v.text, { parse_mode: "HTML", reply_markup: v.kb }); return true;
  }
  if (cmd === "invite") { await reply(T("invite", { link: directLink("ref_" + Number((m.from && m.from.id) || chat)) }), { parse_mode: "HTML", disable_web_page_preview: true }); return true; }
  if (cmd === "stop") {
    if (ctx.fs.configured) { try { await ctx.fs.patch("tg_subscribers", String(chat), { chatId: chat, subscribed: false, updated: new Date(ctx.now()) }); } catch (e) {} }
    await reply(T("subOff")); return true;
  }
  if (isAdmin(env, m.from && m.from.id)) {
    if (cmd === "admin") { await reply(ADMIN_HEAD, { parse_mode: "HTML", reply_markup: adminKeyboard() }); return true; }
    if (cmd === "setup") { await reply(await setupBot(ctx)); return true; }
    if (cmd === "health") { await reply(await healthText(ctx)); return true; }
    if (cmd === "business_on" || cmd === "business_off") {
      if (!ctx.fs.configured) { await reply("⚠️ Firestore sozlanmagan."); return true; }
      try { await ctx.fs.patch("tg_business_settings", "global", { enabled: cmd === "business_on", updatedAt: new Date(ctx.now()) }); await reply(cmd === "business_on" ? "✅ Business avtomatik javoblari yoqildi." : "🔕 Business avtomatik javoblari o'chirildi."); }
      catch (e) { await reply("⚠️ Sozlamani saqlab bo'lmadi."); }
      return true;
    }
    if (cmd === "business_status") {
      try {
        const st = await ctx.fs.get("tg_business_settings", "global") || {};
        const conns = await ctx.fs.list("tg_business_connections", 100);
        const customers = await ctx.fs.list("tg_business_customers", 100);
        await reply("📊 Business holati\nAvtomatik javob: " + (st.enabled === false ? "o'chiq" : "yoqilgan") + "\nUlangan akkauntlar: " + conns.filter(x => x.enabled && x.canReply).length + "\nMijozlar: " + customers.length);
      } catch (e) { await reply("⚠️ Business ma'lumotlarini o'qib bo'lmadi."); }
      return true;
    }
    if (cmd === "business_greeting") {
      if (!arg || arg.length > 3500) { await reply("Foydalanish: /business_greeting <yangi salomlashuv matni>"); return true; }
      try { await ctx.fs.patch("tg_business_settings", "global", { greetingText: arg, updatedAt: new Date(ctx.now()) }); await reply("✅ Salomlashuv matni saqlandi."); }
      catch (e) { await reply("⚠️ Saqlab bo'lmadi."); }
      return true;
    }
    if (cmd === "business_services") {
      if (!arg || arg.length > 3500) { await reply("Foydalanish: /business_services <xizmatlar matni>"); return true; }
      try { await ctx.fs.patch("tg_business_settings", "global", { servicesText: arg, updatedAt: new Date(ctx.now()) }); await reply("✅ Xizmatlar matni saqlandi."); }
      catch (e) { await reply("⚠️ Saqlab bo'lmadi."); }
      return true;
    }
    if (cmd === "business_customers") {
      try {
        const customers = await ctx.fs.list("tg_business_customers", 30);
        await reply(customers.length ? "👥 Oxirgi mijozlar:\n" + customers.map((c, i) => (i + 1) + ". " + (c.firstName || "Mijoz") + (c.username ? " (@" + c.username + ")" : "") + " — chat " + c.chatId + (c.adminPaused ? " [admin pauza]" : "")).join("\n") : "Mijozlar tarixi bo'sh.");
      } catch (e) { await reply("⚠️ Mijozlar tarixini o'qib bo'lmadi."); }
      return true;
    }
    if (cmd === "business_resume") {
      if (!/^\d+$/.test(arg)) { await reply("Foydalanish: /business_resume <chat_id>"); return true; }
      try {
        const customers = await ctx.fs.list("tg_business_customers", 200);
        const matches = customers.filter(x => String(x.chatId) === arg);
        for (const c of matches) {
          const id = crypto.createHash("sha256").update(String(c.connectionId) + ":" + arg).digest("hex");
          await ctx.fs.patch("tg_business_customers", id, { adminPaused: false, updatedAt: new Date(ctx.now()) });
        }
        await reply(matches.length ? "✅ " + matches.length + " ta chat uchun avtomatik javob qayta yoqildi." : "Chat topilmadi.");
      } catch (e) { await reply("⚠️ Chat holatini yangilab bo'lmadi."); }
      return true;
    }
    if (cmd === "business_history") {
      if (!/^\d+$/.test(arg)) { await reply("Foydalanish: /business_history <chat_id>"); return true; }
      try {
        const events = await ctx.fs.list("tg_business_events", 100);
        const history = events.filter(x => String(x.chatId) === arg).sort((a, b) => Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0)).slice(-20);
        await reply(history.length ? "🗂 Mijoz murojaatlari tarixi (oxirgi 20):\n" + history.map((x, i) => (i + 1) + ". " + (x.fromAdmin ? "ADMIN" : "MIJOZ") + ": " + String(x.text || "").slice(0, 250)).join("\n") : "Bu chat bo'yicha tarix topilmadi.");
      } catch (e) { await reply("⚠️ Murojaatlar tarixini o'qib bo'lmadi."); }
      return true;
    }
    if (cmd === "business_links") {
      const parts = arg.split("|").map(x => x.trim());
      const valid = parts.length === 3 && /^https:\/\/t\.me\/[A-Za-z0-9_]+\/?$/.test(parts[0]) &&
        /^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]+\/?$/.test(parts[1]) &&
        /^https:\/\/(www\.)?youtube\.com\//.test(parts[2]);
      if (!valid) { await reply("Foydalanish: /business_links https://t.me/kanal | https://www.instagram.com/username/ | https://www.youtube.com/@kanal"); return true; }
      try { await ctx.fs.patch("tg_business_settings", "global", { telegramUrl: parts[0], instagramUrl: parts[1], youtubeUrl: parts[2], updatedAt: new Date(ctx.now()) }); await reply("✅ Ijtimoiy tarmoq havolalari yangilandi."); }
      catch (e) { await reply("⚠️ Havolalarni saqlab bo'lmadi."); }
      return true;
    }
    if (cmd === "business_greeting_default") {
      try { await ctx.fs.patch("tg_business_settings", "global", { greetingText: "", updatedAt: new Date(ctx.now()) }); await reply("✅ Standart salomlashuv qayta tiklandi."); }
      catch (e) { await reply("⚠️ Sozlamani yangilab bo'lmadi."); }
      return true;
    }
    if (cmd === "orders") {
      try {
        const a = await ctx.fs.list("tg_orders", 20), b = await ctx.fs.list("tg_business_orders", 20);
        const all = a.map(x => Object.assign({ source: "Bot" }, x)).concat(b.map(x => Object.assign({ source: "Business" }, x))).sort((x, y) => Date.parse(y.createdAt || 0) - Date.parse(x.createdAt || 0)).slice(0, 20);
        await reply(all.length ? "🧾 Oxirgi buyurtmalar:\n" + all.map((o, i) => (i + 1) + ". [" + o.source + "] " + (o.customerName || o.name || "Mijoz") + " — " + String(o.service || "").slice(0, 100) + "\n" + String(o.details || "").slice(0, 180)).join("\n\n") : "Hozircha buyurtmalar yo'q.");
      } catch (e) { await reply("⚠️ Buyurtmalarni o'qib bo'lmadi."); }
      return true;
    }
    if (cmd === "business_orders") {
      try {
        const orders = await ctx.fs.list("tg_business_orders", 20);
        await reply(orders.length ? "🧾 Oxirgi buyurtmalar:\n" + orders.map((o, i) => (i + 1) + ". " + (o.customerName || "Mijoz") + (o.username ? " (@" + o.username + ")" : "") + " — " + String(o.details || "").slice(0, 220)).join("\n\n") : "Hozircha Business buyurtmalari yo'q.");
      } catch (e) { await reply("⚠️ Buyurtmalarni o'qib bo'lmadi."); }
      return true;
    }
    if (cmd === "stats") {
      try { const l = await ctx.fs.subscribers(500); await reply("📊 Obunachilar: " + l.length); } catch (e) { await reply("⚠️ Firestore'ga ulanib bo'lmadi."); }
      return true;
    }
    if (cmd === "broadcast") {
      if (!arg || arg.length > 3500) { await reply("Foydalanish: /broadcast <matn> (1–3500 belgi)"); return true; }
      let n = 0; try { n = (await ctx.fs.subscribers(500)).filter(function (u) { return u.tAds !== false; }).length; } catch (e) { await reply("⚠️ Firestore'ga ulanib bo'lmadi."); return true; }
      await reply(arg, { reply_markup: { inline_keyboard: [[{ text: "✅ Yuborish (" + n + " obunachi)", callback_data: "bc_go" }, { text: "❌ Bekor", callback_data: "bc_no" }]] } });
      return true;
    }
  }
  await reply(T("start"), { reply_markup: keyboard(lang) });
  return true;
}
// Kanal posti -> Firestore "channel_posts" (matn/izoh 400 belgigacha). Faqat sozlangan kanal (TELEGRAM_CHANNEL_ID) qabul qilinadi.
async function mirrorChannelPost(m, ctx) {
  const want = String(ctx.env.TELEGRAM_CHANNEL_ID || "");
  if (!want || !m || !m.chat || String(m.chat.id) !== want && ("@" + (m.chat.username || "")).toLowerCase() !== want.toLowerCase()) return false;
  const text = String(m.text || m.caption || "").replace(/\s+/g, " ").trim().slice(0, 400);
  if (!text) return false;
  await ctx.fs.patch("channel_posts", String(m.chat.id).replace(/\D/g, "") + "_" + m.message_id, { text: text, date: new Date((m.date || Math.floor(ctx.now() / 1000)) * 1000), link: m.chat.username ? "https://t.me/" + m.chat.username + "/" + m.message_id : "" });
  return true;
}
async function handler(req, res, deps) {
  const env = (deps && deps.env) || process.env, doFetch = (deps && deps.fetch) || fetch;
  const token = env.TELEGRAM_BOT_TOKEN, secret = env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !secret) return res.status(500).json({ ok: false });           // sozlanmagan: ishlamaydi (ochiq qolmaydi)
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  if (!safeEqual(req.headers["x-telegram-bot-api-secret-token"], secret)) return res.status(401).json({ ok: false }); // Telegram'dan emas
  try {
    const fs = (deps && deps.fs) || fsMod.create({ env: env, fetch: doFetch });
    const ctx = {
      env: env, fs: fs, fetch: doFetch, rate: deps && deps.rate, now: (deps && deps.now) || Date.now, sleep: (deps && deps.sleep) || function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
      call: async function (method, payload) {
        const r = await doFetch("https://api.telegram.org/bot" + token + "/" + method, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        if (!r.ok) console.error(method + " status", r.status); // token logga yozilmaydi
        let data = null; try { if (typeof r.json === "function") data = await r.json(); } catch (e) {}
        return { ok: r.ok, status: r.status, data: data };
      },
    };
    const update = req.body || {};
    if (update.channel_post) {
      await mirrorChannelPost(update.channel_post, ctx);   // 3.0: kanal postlari bosh sahifada (faqat TELEGRAM_CHANNEL_ID kanali)
    } else if (update.business_connection || update.business_message) {
      await businessMod.process(update, ctx);
    } else {
      await handle(update, ctx);
    }
  } catch (e) { console.error("bot error", e && e.name); }
  return res.status(200).json({ ok: true }); // doim 200: Telegram qayta-qayta yubormasin
}
module.exports = function (req, res) { return handler(req, res); };
module.exports.handler = handler;
module.exports.mirrorChannelPost = mirrorChannelPost;
module.exports.keyboard = keyboard;
module.exports.PRICES = PRICES;
module.exports.SERVICES_TEXT = SERVICES_TEXT;
module.exports.handle = handle;
module.exports.ORDER_PREFIX = ORDER_PREFIX;
