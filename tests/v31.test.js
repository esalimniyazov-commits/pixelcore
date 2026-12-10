// PixelCore 3.1 server testlari: bot (3 til, /lang, /games, inline, /settings, /invite, /setup, /health, buyurtma), tg-prefs, tg-auth (taklif),
// notify (sharhga javob, g'oya holati), publish (mavzuli obunachilar, bot sog'ligi). Internet va Playwright shart emas.
const crypto = require("crypto"), fsx = require("fs"), vm = require("vm");
const bot = require("../api/bot.js"), L = require("../api/_botlang.js"), auth = require("../api/tg-auth.js"), prefs = require("../api/tg-prefs.js"), notify = require("../api/notify.js"), pub = require("../api/publish.js");
let failures = 0, total = 0; const ok = (c, l) => { total++; if (!c) { failures++; console.log("  ✗ FAIL:", l); } };
const mkRes = () => { const r = { code: 0, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
const TOKEN = "123:TESTTOKEN", HDR = { "x-telegram-bot-api-secret-token": "sec" }, ADMIN = "999";
const ENV = { TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_WEBHOOK_SECRET: "sec", TELEGRAM_ADMIN_ID: ADMIN };
// xotiradagi soxta Firestore
function memFs(seed) {
  const db = JSON.parse(JSON.stringify(seed || {})); const f = { configured: true, db };
  f.get = async (c, id) => (db[c] && db[c][id]) ? Object.assign({}, db[c][id]) : null;
  f.patch = async (c, id, o) => { db[c] = db[c] || {}; db[c][id] = Object.assign({}, db[c][id], o); return true; };
  f.createOnce = async (c, id, o) => { db[c] = db[c] || {}; if (db[c][id]) return false; db[c][id] = Object.assign({}, o); return true; };
  f.list = async (c, n) => Object.keys(db[c] || {}).slice(0, n || 50).map((id) => Object.assign({ _id: id }, db[c][id]));
  f.where = async (c, k, v, n) => Object.keys(db[c] || {}).filter((id) => db[c][id][k] === v).slice(0, n || 200).map((id) => Object.assign({ _id: id }, db[c][id]));
  f.subscribers = async () => Object.keys(db.tg_subscribers || {}).map((id) => db.tg_subscribers[id]).filter((d) => d.subscribed === true && d.chatId);
  return f;
}
function sim(fs, now) {
  const calls = []; let hook = null;
  const fetchFn = async (u, o) => { const m = /\/(\w+)$/.exec(u)[1], body = JSON.parse(o.body); calls.push([m, body]); const r = hook ? hook(m, body) : null; return Object.assign({ ok: true, status: 200 }, r); };
  return {
    calls, onCall(h) { hook = h; },
    async send(body, env) { calls.length = 0; const res = mkRes(); await bot.handler({ method: "POST", headers: HDR, body }, res, { env: env || ENV, fetch: fetchFn, fs, rate: new Map(), now: () => now || 1700000000000, sleep: async () => {} }); return res; },
    to(chat) { return calls.filter((c) => c[0] === "sendMessage" && String(c[1].chat_id) === String(chat)); },
    last(m) { return calls.filter((c) => c[0] === m).pop(); },
  };
}
const msg = (text, from, lc) => ({ message: { chat: { id: from, type: "private" }, from: { id: from, first_name: "Ali <b>", username: "ali", language_code: lc }, text } });
const cbq = (data, from, lc) => ({ callback_query: { id: "cq", data, from: { id: from, language_code: lc }, message: { message_id: 7, chat: { id: from, type: "private" }, text: "x" } } });
const flat = (m) => (m && m.reply_markup && m.reply_markup.inline_keyboard || []).flat();
const GAMES = { gAAAAAAAAA1: { title: "Pixel <Run>", tagline: "Tez o'yin", status: "Chiqarilgan", cover: "https://img.example/c.png" }, gAAAAAAAAA2: { title: "Kosmos", desc: "Sarguzasht", status: "Tez orada" }, gAAAAAAAAA3: { title: "Yashirin", publishAt: "2999-01-01" } };

(async () => {
  // ---------- matnlar va sozlamalar ----------
  ok(Object.keys(L.S).every((k) => L.S[k].length === 3 && L.S[k].every((x) => x && x.length > 0)), "barcha bot matnlari 3 tilda to'ldirilgan");
  ok(L.S.start[0] !== L.S.start[1] && L.S.start[1] !== L.S.start[2], "uz/ru/en matnlari bir-biridan farq qiladi");
  ok(L.COMMANDS.every((c) => /^[a-z0-9_]{1,32}$/.test(c[0]) && c[1].every((d) => d.length >= 3 && d.length <= 256)) && L.COMMANDS.length <= 100, "buyruqlar ro'yxati Telegram talablariga mos");
  ok(L.pickLang("ru-RU") === "ru" && L.pickLang("en") === "en" && L.pickLang("de") === "uz" && L.pickLang(undefined) === "uz", "til tanlash: noma'lum yoki bo'sh til -> o'zbekcha");
  const vctx = {}; vm.createContext(vctx); vm.runInContext(fsx.readFileSync(__dirname + "/../links.js", "utf8").replace(/\bconst (\w+) =/g, "var $1 ="), vctx);
  ok(vctx.TG_APP.bot === "pixelcorestudio_bot" && vctx.TG_APP.app === "site", "links.js TG_APP bot sozlamasiga teng (bot.js, notify.js)");
  ok(fsx.readFileSync(__dirname + "/../api/bot.js", "utf8").indexOf("\\" + "\\" + "n") < 0, "bot.js'da '\\\\n' (matnda ko'rinib qoladigan) xato qolmagan");

  // ---------- til ----------
  let fs = memFs({ tg_users: { "7": { lang: "en" } } }), s = sim(fs);
  await s.send(msg("/start", 5, "ru")); ok(s.to(5)[0][1].text.startsWith("👋 Добро пожаловать"), "Telegram tili ru -> ruscha /start");
  await s.send(msg("/start", 5)); ok(/xuş kelibsiz/.test(s.to(5)[0][1].text), "til belgilanmagan -> o'zbekcha");
  await s.send(msg("/start", 7, "ru")); ok(s.to(7)[0][1].text.startsWith("👋 Welcome"), "saqlangan til (/lang) Telegram tilidan ustun");
  await s.send(msg("/lang", 5)); ok(flat(s.to(5)[0][1]).map((b) => b.callback_data).join() === "lg:uz,lg:ru,lg:en", "/lang: 3 til tugmasi");
  await s.send(cbq("lg:ru", 5)); ok(fs.db.tg_users["5"].lang === "ru" && s.last("editMessageText")[1].text.includes("Язык изменён"), "til tanlanadi va saqlanadi (tg_users)");
  await s.send(cbq("lg:de", 5)); ok(s.calls.length === 0, "noma'lum til callback'i e'tiborsiz");
  await s.send(msg("/help", 5)); ok(s.to(5)[0][1].text.includes("/games") && s.to(5)[0][1].text.includes("/settings") && s.to(5)[0][1].text.includes("Команды"), "/help yangi buyruqlarni ko'rsatadi (saqlangan til: ru)");

  // ---------- o'yinlar katalogi ----------
  fs = memFs({ games: GAMES }); s = sim(fs, Date.parse("2026-12-06T10:00:00Z"));
  await s.send(msg("/games", 5)); let m = s.to(5)[0][1], kb = flat(m);
  ok(kb.filter((b) => b.web_app && /app\.html\?id=gAAAAAAAAA\d$/.test(b.web_app.url)).length === 2 && !kb.some((b) => /Yashirin/.test(b.text || "")), "/games: ochiq o'yinlar Mini App tugmasi bilan; rejalashtirilgani ko'rinmaydi");
  ok(kb.filter((b) => b.switch_inline_query).length === 2, "/games: har bir o'yinda ulashish (inline) tugmasi");
  await s.send(cbq("gm", 5)); ok(s.last("editMessageText")[1].text.includes("O'yinlarimiz") && s.calls[0][0] === "answerCallbackQuery", "bosh menyudan katalog (callback gm)");
  fs = memFs({}); s = sim(fs); await s.send(msg("/games", 5, "en")); ok(s.to(5)[0][1].text.includes("not available"), "o'yinlar bo'lmasa tushunarli xabar");

  // ---------- inline rejim ----------
  fs = memFs({ games: GAMES }); s = sim(fs, Date.parse("2026-12-06T10:00:00Z"));
  await s.send({ inline_query: { id: "iq1", query: "", from: { id: 5, language_code: "ru" } } }); let ans = s.last("answerInlineQuery")[1];
  ok(ans.inline_query_id === "iq1" && ans.results.length === 2 && new Set(ans.results.map((r) => r.id)).size === 2, "inline: ochiq o'yinlar, noyob id");
  const r0 = ans.results.find((r) => r.title === "Pixel <Run>");
  ok(r0.input_message_content.message_text.includes("https://t.me/pixelcorestudio_bot/site?startapp=game_gAAAAAAAAA1") && r0.input_message_content.message_text.includes("&lt;Run&gt;") && r0.thumbnail_url === "https://img.example/c.png", "inline: Mini App havolasi, HTML-escape, rasm");
  ok(r0.reply_markup.inline_keyboard[0][0].text.includes("Mini App") && r0.reply_markup.inline_keyboard[0][0].url.startsWith("https://t.me/"), "inline: 'Mini App'da ochish' tugmasi");
  await s.send({ inline_query: { id: "iq2", query: "kosm", from: { id: 5 } } }); ok(s.last("answerInlineQuery")[1].results.length === 1, "inline: nom bo'yicha qidiruv");
  await s.send({ inline_query: { id: "iq3", query: "yashirin", from: { id: 5 } } }); ok(s.last("answerInlineQuery")[1].results.length === 0, "inline: rejalashtirilgan o'yin topilmaydi");

  // ---------- sozlamalar va e'lon ----------
  fs = memFs({ tg_subscribers: { "5": { chatId: 5, subscribed: true }, "6": { chatId: 6, subscribed: true, tAds: false } } }); s = sim(fs);
  await s.send(msg("/settings", 5)); kb = flat(s.to(5)[0][1]); ok(kb.filter((b) => /^st:[mgna]$/.test(b.callback_data)).length === 4 && kb[0].text.startsWith("✅"), "/settings: obuna va 3 mavzu tugmasi");
  await s.send(cbq("st:g", 5)); ok(fs.db.tg_subscribers["5"].tGames === false && s.last("editMessageText")[1].reply_markup.inline_keyboard[1][0].text.startsWith("⬜"), "mavzu o'chadi va tugma yangilanadi");
  await s.send(cbq("st:g", 5)); ok(fs.db.tg_subscribers["5"].tGames === true, "mavzu qayta yoqiladi");
  await s.send(cbq("st:m", 5)); ok(fs.db.tg_subscribers["5"].subscribed === false, "asosiy obuna o'chadi");
  await s.send(cbq("st:n", 5)); ok(fs.db.tg_subscribers["5"].tNews === false, "yangiliklar mavzusi o'chadi");
  await s.send(cbq("st:n", 5)); ok(fs.db.tg_subscribers["5"].subscribed === true, "mavzuni yoqsa obuna ham yoqiladi");
  await s.send(cbq("st:x", 5)); ok(s.calls.length === 0, "noma'lum st: callback e'tiborsiz");
  await s.send(msg("/broadcast Salom", 999)); ok(flat(s.to(999)[0][1])[0].text.includes("1 obunachi"), "e'lon: 'E'lonlar' mavzusini o'chirganlar sanalmaydi");
  const bc = cbq("bc_go", 999); bc.callback_query.message.text = "Salom";
  await s.send(bc); ok(s.to(5).length === 1 && s.to(6).length === 0, "e'lon faqat tAds o'chirilmaganlarga ketadi");

  // ---------- /invite ----------
  s = sim(memFs({})); await s.send(msg("/invite", 42)); ok(s.to(42)[0][1].text.includes("https://t.me/pixelcorestudio_bot/site?startapp=ref_42") && s.to(42)[0][1].parse_mode === "HTML", "/invite: shaxsiy havola (ref_<id>)");

  // ---------- admin: /setup, /health ----------
  s = sim(memFs({})); await s.send(msg("/setup", 999));
  const sc = s.calls.filter((c) => c[0] === "setMyCommands"), mb = s.last("setChatMenuButton");
  ok(sc.length === 3 && sc.filter((c) => c[1].language_code).map((c) => c[1].language_code).sort().join() === "en,ru" && sc.every((c) => c[1].commands.length === L.COMMANDS.length), "/setup: buyruqlar 3 tilda (standart + ru + en)");
  ok(mb && mb[1].menu_button.type === "web_app" && mb[1].menu_button.web_app.url === "https://pixelcore-delta.vercel.app/" && s.to(999)[0][1].text.includes("o'rnatildi"), "/setup: chatdagi 'Ilovani ochish' (menyu tugmasi)");
  await s.send(msg("/setup", 55)); ok(!s.calls.some((c) => c[0] === "setMyCommands"), "oddiy foydalanuvchi /setup qila olmaydi");
  s.onCall((mth) => mth === "getWebhookInfo" ? { json: async () => ({ ok: true, result: { url: "https://x/api/bot", pending_update_count: 3, last_error_date: 1700000000, last_error_message: "Wrong response <500>" } }) } : null);
  await s.send(msg("/health", 999)); let h = s.to(999)[0][1].text; ok(h.includes("ulangan") && h.includes("3") && h.includes("Wrong response") && h.includes("\n"), "/health: webhook holati va oxirgi xato (haqiqiy yangi qator)");
  s.onCall(() => null); await s.send(msg("/health", 999)); ok(s.to(999)[0][1].text.includes("Telegram'dan holatni olib bo'lmadi") || s.to(999)[0][1].text.includes("ulanmagan"), "/health: javob tanasi bo'lmasa ham yiqilmaydi");
  await s.send(msg("/health", 55)); ok(!s.calls.some((c) => c[0] === "getWebhookInfo"), "oddiy foydalanuvchi /health ko'ra olmaydi");

  // ---------- buyurtma 3 tilda; adminga aniq qatorlar ----------
  fs = memFs({}); s = sim(fs);
  await s.send(cbq("o:2", 5, "ru")); ok(s.to(5)[0][1].text.startsWith("📝 Заказ: Презентация") && s.to(5)[0][1].reply_markup.force_reply === true && fs.db.tg_order_sessions["5"].service === "Taqdimot (prezentatsiya)", "buyurtma ruscha so'raladi, sessiyada xizmat nomi o'zbekcha saqlanadi");
  const ru = (t) => msg(t, 5, "ru");
  await s.send(ru("Ali")); ok(s.to(5)[0][1].text.startsWith("2/4"), "buyurtma 1/4 -> 2/4 (ruscha)");
  await s.send(ru("Taqdimot")); await s.send(ru("10 slayd <b>")); await s.send(ru("@ali"));
  const adm = s.to(ADMIN)[0][1].text; ok(adm.includes("🆕 Yangi buyurtma\nIsm: Ali\nXizmat: Taqdimot\nTavsif: 10 slayd &lt;b&gt;\nAloqa: @ali\nChat ID: 5"), "adminga buyurtma: haqiqiy yangi qatorlar, HTML-escape, o'zbekcha");
  ok(s.to(5)[0][1].text.includes("Ваш заказ принят"), "mijozga tasdiq ruscha");
  fs = memFs({}); s = sim(fs); const rp = { text: "📝 Order: Presentation\n\n1/4. Enter your name:" };
  await s.send({ message: { chat: { id: 8, type: "private" }, from: { id: 8, first_name: "Bo", language_code: "en" }, text: "Need 5 slides", reply_to_message: rp } });
  ok(s.to(ADMIN)[0][1].text.includes("<b>Xizmat:</b> 📊 Taqdimot (prezentatsiya)") && s.to(8)[0][1].text.includes("received"), "eski reply usuli: inglizcha sarlavha ham qabul qilinadi");

  // ---------- tg-auth: taklif ----------
  const SEC = 1700000000, nowMs = SEC * 1000;
  const initData = (user, sp) => { const o = { auth_date: String(SEC), query_id: "AAA", user: JSON.stringify(user) }; if (sp) o.start_param = sp; const dcs = Object.keys(o).sort().map((k) => k + "=" + o[k]).join("\n"); o.hash = crypto.createHmac("sha256", crypto.createHmac("sha256", "WebAppData").update(TOKEN).digest()).update(dcs).digest("hex"); return new URLSearchParams(o).toString(); };
  ok(auth.verifyInitData(initData({ id: 77 }, "ref_5"), TOKEN, SEC).start_param === "ref_5" && auth.verifyInitData(initData({ id: 77 }), TOKEN, SEC).start_param === "", "initData: imzolangan start_param ajratib olinadi");
  ok(auth.verifyInitData(initData({ id: 77 }, "ref_5").replace("ref_5", "ref_6"), TOKEN, SEC) === null, "start_param o'zgartirilsa imzo buziladi");
  fs = memFs({ users: { tg_5: { username: "ali" } } });
  ok(await auth.refer(fs, "tg_77", "ref_5", nowMs) === true && fs.db.referrals.tg_77.by === "tg_5", "taklif: yangi foydalanuvchi taklif qiluvchiga yoziladi");
  ok(await auth.refer(fs, "tg_77", "ref_5", nowMs) === false, "taklif: bir kishi ikki marta sanalmaydi");
  ok(await auth.refer(fs, "tg_5", "ref_5", nowMs) === false && await auth.refer(fs, "tg_80", "ref_999", nowMs) === false && await auth.refer(fs, "tg_81", "game_x", nowMs) === false && await auth.refer(fs, "tg_82", "ref_5;x", nowMs) === false, "taklif: o'zini, mavjud bo'lmagan taklifchini va noto'g'ri start_param rad etadi");
  for (let i = 100; i < 125; i++) await auth.refer(fs, "tg_" + i, "ref_5", nowMs);
  ok((await fs.where("referrals", "by", "tg_5")).length === 20, "taklif: bir kishi 24 soatda 20 tadan ko'p sanalmaydi");
  const ares = mkRes(); fs = memFs({ users: { tg_5: { username: "ali" } } });
  const FAKE_PK = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" });
  const aenv = { TELEGRAM_BOT_TOKEN: TOKEN, FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ client_email: "a@b.iam", private_key: FAKE_PK }) };
  await auth.handler({ method: "POST", headers: {}, body: { initData: initData({ id: 91, first_name: "Vali" }, "ref_5") } }, ares, { env: aenv, fs, now: () => nowMs });
  ok(ares.code === 200 && ares.body.ok && fs.db.referrals && fs.db.referrals.tg_91.by === "tg_5", "kirish: yangi foydalanuvchi ref_ havola bilan kirsa taklif yoziladi");
  const ares2 = mkRes(); await auth.handler({ method: "POST", headers: {}, body: { initData: initData({ id: 91, first_name: "Vali" }, "ref_5") } }, ares2, { env: aenv, fs, now: () => nowMs });
  ok(ares2.code === 200 && Object.keys(fs.db.referrals).length === 1, "kirish: mavjud foydalanuvchi qayta kirsa taklif takrorlanmaydi");

  // ---------- tg-prefs ----------
  fs = memFs({ tg_subscribers: { "91": { chatId: 91, subscribed: true, tNews: false } }, referrals: { a: { by: "tg_91" }, b: { by: "tg_91" } } });
  const P = async (body, o) => { const res = mkRes(); await prefs.handler({ method: (o && o.method) || "POST", headers: Object.assign({ origin: "https://pixelcore-delta.vercel.app", "x-forwarded-for": (o && o.ip) || "1.1.1.1" }, o && o.headers), body }, res, { env: (o && o.env) || aenv, fs: (o && o.fs) || fs, now: () => nowMs }); return res; };
  const id91 = initData({ id: 91 });
  let r = await P({ initData: id91, action: "get" }); ok(r.code === 200 && r.body.subscribed === true && r.body.tNews === false && r.body.tGames === true && r.body.refs === 2 && r.body.lang === "", "tg-prefs get: obuna, mavzular, taklif soni");
  r = await P({ initData: id91, action: "sub", on: false, topics: { tGames: false, evil: true } }); ok(r.code === 200 && fs.db.tg_subscribers["91"].subscribed === false && fs.db.tg_subscribers["91"].tGames === false && !("evil" in fs.db.tg_subscribers["91"]), "tg-prefs sub: faqat ruxsat etilgan maydonlar yoziladi");
  r = await P({ initData: id91, action: "lang", lang: "ru" }); ok(r.code === 200 && fs.db.tg_users["91"].lang === "ru", "tg-prefs lang saqlanadi");
  r = await P({ initData: id91, action: "lang", lang: "xx" }); ok(r.code === 400, "noto'g'ri til rad etiladi");
  r = await P({ initData: id91, action: "sub" }); ok(r.code === 400, "bo'sh sub so'rovi rad etiladi");
  r = await P({ initData: id91.replace(/hash=[0-9a-f]+/, "hash=" + "0".repeat(64)), action: "get" }); ok(r.code === 401, "soxta imzo -> 401");
  r = await P({ initData: initData({ id: 91 }).replace("%22id%22%3A91", "%22id%22%3A92"), action: "get" }); ok(r.code === 401, "boshqa odamning ID'siga o'zgartirilgan initData -> 401");
  r = await P({ initData: id91, action: "get" }, { headers: { origin: "https://evil.example" } }); ok(r.code === 403, "boshqa sayt (Origin) -> 403");
  r = await P({ initData: id91, action: "get" }, { method: "GET" }); ok(r.code === 405, "GET -> 405");
  r = await P({ initData: id91, action: "get" }, { env: {} }); ok(r.code === 503, "env sozlanmagan -> 503");
  r = await P({ initData: id91, action: "zzz" }); ok(r.code === 400, "noma'lum action -> 400");
  let last; for (let i = 0; i < 22; i++) last = await P({ initData: id91, action: "get" }, { ip: "9.9.9.9" }); ok(last.code === 429, "bitta IP'dan ko'p so'rov cheklanadi");

  // ---------- notify: sharhga javob / g'oya holati ----------
  const T0 = Date.parse("2026-12-06T10:00:00Z"), iso = (ms) => new Date(ms).toISOString();
  fs = memFs({ reviews: { "gAAAAAAAAA1_tg_55": { uid: "tg_55", gameId: "gAAAAAAAAA1", reply: "Rahmat <3 & tuzatamiz", replyAt: iso(T0 - 60000) }, "gAAAAAAAAA1_u9": { uid: "u9", reply: "x", replyAt: iso(T0 - 1000) }, "gAAAAAAAAA1_tg_56": { uid: "tg_56", gameId: "g", reply: "eski", replyAt: iso(T0 - 3600000) } },
    ideas: { idea1aaaaa: { uid: "tg_55", title: "Yangi <rejim>", status: "planned", statusAt: iso(T0 - 5000) }, idea2aaaaa: { uid: "tg_55", title: "Eski", status: "new", statusAt: iso(T0 - 5000) }, idea3aaaaa: { uid: "tg_55", title: "Qimmat", status: "weird", statusAt: iso(T0 - 5000) } }, tg_users: { "55": { lang: "ru" } } });
  const sent = []; let tgOk = true;
  const N = async (kind, id, o) => { const res = mkRes(); sent.length = 0; await notify.handler({ method: "POST", headers: { origin: "https://pixelcore-delta.vercel.app", "x-forwarded-for": (o && o.ip) || ("2." + Math.random()) }, body: { kind, id } }, res, { env: Object.assign({}, ENV, o && o.env), fs, now: () => T0, fetch: async (u, op) => { sent.push(JSON.parse(op.body)); return { ok: tgOk, status: tgOk ? 200 : 403 }; } }); return res; };
  r = await N("reply", "gAAAAAAAAA1_tg_55"); ok(r.code === 200 && r.body.sent === true && sent[0].chat_id === 55 && sent[0].text.includes("Студия ответила") && sent[0].text.includes("Rahmat &lt;3 &amp; tuzatamiz") && sent[0].text.includes("startapp=game_gAAAAAAAAA1"), "sharhga javob: muallifga (ruscha), HTML-escape, Mini App havolasi");
  r = await N("reply", "gAAAAAAAAA1_tg_55"); ok(r.body.dup === true && sent.length === 0, "bir xil javob qayta yuborilmaydi");
  r = await N("reply", "gAAAAAAAAA1_u9"); ok(r.body.skipped === "not-telegram" && sent.length === 0, "Telegram bilan kirmagan muallifga xabar yuborilmaydi");
  r = await N("reply", "gAAAAAAAAA1_tg_56"); ok(r.code === 410 && sent.length === 0, "eski javob uchun xabar yo'q");
  r = await N("reply", "nope_tg_1"); ok(r.code === 404, "mavjud bo'lmagan sharh -> 404");
  r = await N("idea", "idea1aaaaa"); ok(r.body.sent === true && sent[0].text.includes("Статус вашей идеи") && sent[0].text.includes("«Yangi &lt;rejim&gt;»") && sent[0].text.includes("Добавлена в планы") && sent[0].text.includes("startapp=ideas"), "g'oya holati: muallifga (ruscha), holat nomi, escape");
  r = await N("idea", "idea2aaaaa"); ok(r.code === 410 && sent.length === 0, "'new' holati haqida xabar yo'q");
  r = await N("idea", "idea3aaaaa"); ok(r.code === 410 && sent.length === 0, "noma'lum holat rad etiladi");
  fs.db.reviews["gAAAAAAAAA1_tg_55"].replyAt = iso(T0 - 1000); fs.db.reviews["gAAAAAAAAA1_tg_55"].reply = "Yangi javob"; tgOk = false;
  r = await N("reply", "gAAAAAAAAA1_tg_55"); ok(r.code === 200 && r.body.sent === false && fs.db.published.reply_gAAAAAAAAA1_tg_55.sig !== iso(T0 - 1000), "bot bloklangan (403): jim o'tadi, belgi qo'yilmaydi (keyin urinish mumkin)");
  tgOk = true; r = await N("reply", "gAAAAAAAAA1_tg_55"); ok(r.body.sent === true, "keyingi urinishda yuboriladi");
  r = await N("reply", "x y"); ok(r.code === 400, "noto'g'ri ID -> 400");
  r = await N("contact", "aaaaaaaaaa1", { env: { TELEGRAM_ADMIN_ID: "" } }); ok(r.code === 503, "admin kerak bo'lgan turlar ADMIN_ID'siz 503 beradi");

  // ---------- publish: mavzuli obunachilar, bot sog'ligi ----------
  const mkPub = (seed) => memFs(seed);
  const PUB = async (fsx2, method, body, o) => {
    const res = mkRes(), out = []; const env = Object.assign({}, ENV, { CRON_SECRET: "cr" }, o && o.env);
    await pub.handler({ method, headers: Object.assign({ origin: "https://pixelcore-delta.vercel.app", "x-forwarded-for": "3." + Math.random() }, o && o.headers), body }, res, { env, fs: fsx2, now: () => T0, sleep: async () => {}, fetch: async (u, op) => { if (/getWebhookInfo/.test(u)) return { ok: true, json: async () => ({ ok: true, result: (o && o.hook) || { url: "https://x" } }) }; out.push(JSON.parse(op.body)); return { ok: true, status: 200 }; } });
    return { res, out };
  };
  fs = mkPub({ games: { gAAAAAAAAA1: { title: "Yangi o'yin", status: "Chiqarilgan", created: iso(T0 - 60000) } }, news: { nAAAAAAAAA1: { title: "Yangilik", text: "Matn", created: iso(T0 - 60000) } },
    tg_subscribers: { "1": { chatId: 1, subscribed: true }, "2": { chatId: 2, subscribed: true, tGames: false }, "3": { chatId: 3, subscribed: true, tNews: false }, "4": { chatId: 4, subscribed: false } } });
  let o = await PUB(fs, "POST", { kind: "game", id: "gAAAAAAAAA1" }); ok(o.res.body.subs === 2 && o.out.map((x) => x.chat_id).sort().join() === "1,3", "yangi o'yin: tGames o'chirmagan faol obunachilarga (1, 3)");
  o = await PUB(fs, "POST", { kind: "game", id: "gAAAAAAAAA1" }); ok(o.res.body.dup === true && o.out.length === 0, "o'yin e'loni takrorlanmaydi");
  o = await PUB(fs, "POST", { kind: "news", id: "nAAAAAAAAA1" }); ok(o.res.body.subs === 2 && o.out.map((x) => x.chat_id).sort().join() === "1,2", "yangi yangilik: tNews o'chirmaganlarga (1, 2)");
  fs.db.games.gAAAAAAAAA1.version = "1.1"; o = await PUB(fs, "POST", { kind: "game", id: "gAAAAAAAAA1" }); ok(o.res.body.subs === 0 && o.out.length === 0, "mavjud o'yin yangilanishi obunachilarga yuborilmaydi (faqat kuzatuvchilarga)");
  fs = mkPub({}); o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" }, hook: { url: "" } }); ok(o.res.body.health === "alert" && o.out.some((x) => String(x.chat_id) === ADMIN && x.text.includes("Webhook ulanmagan")), "cron: webhook ulanmagan -> adminga ogohlantirish");
  o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" }, hook: { url: "https://x", last_error_date: Math.floor(T0 / 1000) - 3600, last_error_message: "Boom <1>" } }); ok(o.res.body.health === "alert" && o.out[0].text.includes("Boom &lt;1&gt;"), "cron: oxirgi soatdagi xato -> ogohlantirish (escape)");
  o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" }, hook: { url: "https://x" } }); ok(o.res.body.health === "ok" && o.out.length === 0, "cron: bot sog'lom bo'lsa xabar yo'q");
  o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer bad" } }); ok(o.res.code === 401, "cron: noto'g'ri sir -> 401");

  // ---------- tg.js (Mini App) — soxta Telegram bilan ----------
  const run = (cfg) => {
    const log = [], store = {}, cloud = Object.assign({}, cfg.cloud), docL = {}; let reloaded = 0;
    const wa = { initData: "q=1", initDataUnsafe: {}, version: cfg.ver || "9.0", platform: "ios", colorScheme: "dark", isVersionAtLeast: (v) => parseFloat(v) <= parseFloat(cfg.ver || "9.0"), ready() {}, expand() {}, disableVerticalSwipes() {}, setHeaderColor() {}, setBackgroundColor() {}, setBottomBarColor() {}, onEvent() {},
      BackButton: { show() {}, hide() {}, onClick() {} }, HapticFeedback: { impactOccurred: (k) => log.push("impact:" + k), notificationOccurred() {}, selectionChanged: () => log.push("sel") },
      SettingsButton: { show: () => log.push("settings:show"), onClick: (f) => { wa._sf = f; } },
      SecondaryButton: { setText: (t) => log.push("sec:" + t), onClick() {}, offClick() {}, show: () => log.push("sec:show") },
      enableClosingConfirmation: () => log.push("close:on"), disableClosingConfirmation: () => log.push("close:off"),
      shareToStory: (u, p) => log.push("story:" + u + "|" + p.widget_link.url), requestWriteAccess: (cb) => cb(cfg.allow !== false), addToHomeScreen: () => log.push("home"), checkHomeScreenStatus: (cb) => cb("missed"),
      CloudStorage: { getItem: (k, cb) => cb(null, cloud[k] || ""), setItem: (k, v, cb) => { cloud[k] = v; cb(null, true); } } };
    const listeners = {};
    const sandbox = { window: { Telegram: { WebApp: wa } }, document: { documentElement: { classList: { add() {} }, dataset: {} }, body: { dataset: { page: "home" } }, addEventListener: (e, f) => { (listeners[e] = listeners[e] || []).push(f); }, querySelectorAll: () => [], hidden: false },
      location: { pathname: "/profile.html", search: "", href: "", host: "x", reload() { reloaded++; }, replace() {} }, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } }, sessionStorage: { getItem: (k) => store["s:" + k] || null, setItem: (k, v) => { store["s:" + k] = String(v); } },
      navigator: {}, HTMLDialogElement: { prototype: { showModal() {} } }, addEventListener: (e, f) => { (listeners["w:" + e] = listeners["w:" + e] || []).push(f); }, URL, URLSearchParams, history: { length: 1 }, setTimeout };
    sandbox.window.location = sandbox.location; vm.createContext(sandbox);
    vm.runInContext(fsx.readFileSync(__dirname + "/../js/tg.js", "utf8") + "\n;this.__TG = TG;", sandbox);
    return { TG: sandbox.__TG, log, store, cloud, wa, listeners, reloaded: () => reloaded };
  };
  let t = run({}); await new Promise((r2) => setTimeout(r2, 20));
  ok(t.TG.active && t.log.includes("settings:show"), "tg.js: Sozlamalar tugmasi ko'rsatiladi (Telegram 7.0+)");
  ok(t.TG.routeFor("ideas") === "ideas.html" && t.TG.routeFor("bot") === "bot.html" && t.TG.routeFor("status") === "status.html" && t.TG.routeFor("evil") === null, "tg.js: yangi deep link sahifalari (ideas, bot, status)");
  ok(t.TG.secondary("Ulashish", () => {}) === true && t.log.includes("sec:show"), "tg.js: ikkinchi tugma");
  ok(t.TG.story("https://img.example/a.png", "T", "https://t.me/b/a?startapp=game_x", "G") === true && t.log.some((x) => x.startsWith("story:https://img.example/a.png|https://t.me/")), "tg.js: hikoyaga ulashish");
  ok(t.TG.story("http://x/a.png", "T") === false && t.TG.story("", "T") === false, "tg.js: hikoya uchun faqat https rasm");
  ok(await t.TG.requestWrite() === true && await t.TG.homeStatus() === "missed" && t.TG.addToHome() === true && t.log.includes("home"), "tg.js: yozish ruxsati va bosh ekran");
  ok(await run({ allow: false }).TG.requestWrite() === false, "tg.js: ruxsat berilmasa false");
  const old = run({ ver: "6.1" }); ok(!old.log.includes("settings:show") && old.TG.secondary("x", () => {}) === false && old.TG.story("https://a/b.png", "T") === false && await old.TG.requestWrite() === false && await old.TG.cloudSet("k", "v") === false, "tg.js: eski Telegram'da yangi imkoniyatlar jim o'chiq (xato bermaydi)");
  const inp = { closest: (q) => (q === "form" ? {} : null), type: "text", value: "Salom dunyo" };
  t.listeners.input.forEach((f) => f({ target: inp })); ok(t.log.includes("close:on"), "tg.js: formada yozilgan matn bo'lsa yopishda tasdiq so'raydi");
  t.listeners.submit.forEach((f) => f({})); ok(t.log.includes("close:off"), "tg.js: forma yuborilgach tasdiq o'chadi");
  const t2 = run({}); t2.listeners.input.forEach((f) => f({ target: { closest: (q) => (q === "form" || q === "dialog" ? {} : null), type: "text", value: "parol bor" } })); ok(!t2.log.includes("close:on"), "tg.js: kirish oynasi (dialog) hisobga olinmaydi");
  const t3 = run({ cloud: { "pc-set": JSON.stringify({ lang: "ru", "pc-alpha": "latin", evil: "x", "pc-music": "<script>" }) } }); await new Promise((r2) => setTimeout(r2, 20));
  ok(t3.store.lang === "ru" && t3.store["pc-alpha"] === "latin" && !("evil" in t3.store) && !("pc-music" in t3.store) && t3.reloaded() === 1, "tg.js: yangi qurilmada sozlamalar buluttan tiklanadi (faqat ruxsat etilgan kalitlar, xavfsiz qiymatlar)");
  const t4 = run({ cloud: { "pc-set": JSON.stringify({ lang: "ru" }) } }); t4.store.lang = "uz"; await new Promise((r2) => setTimeout(r2, 20)); ok(t4.store.lang === "uz" && t4.reloaded() === 0, "tg.js: mahalliy sozlama bo'lsa bulut ustidan yozmaydi");
  t4.listeners["w:pagehide"].forEach((f) => f()); await new Promise((r2) => setTimeout(r2, 20)); ok(JSON.parse(t4.cloud["pc-set"]).lang === "uz", "tg.js: sahifa yopilganda sozlamalar buluta yoziladi");

  console.log(failures ? "\nFAIL (" + failures + "/" + total + ")" : "\nOK (" + total + " ta tekshiruv o'tdi)"); process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
