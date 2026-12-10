// PixelCore 3.3 testlari: _notes, bot (takroriy update, spam, /admin, /download), publish (yangilanish xabarida changelog, chiqish eslatmasi),
// _fs xarita qiymatlari, js/v32.js sanoq, js/pages.js (versiyalar tarixi, sanoq bloki, nishonlar), sahifa ulanishlari. Brauzer shart emas.
const fsx = require("fs"), vm = require("vm"), path = require("path");
const bot = require("../api/bot.js"), pub = require("../api/publish.js"), N = require("../api/_notes.js"), FS = require("../api/_fs.js");
const R = (f) => fsx.readFileSync(path.join(__dirname, "..", f), "utf8");
let failures = 0, total = 0; const ok = (c, l) => { total++; if (!c) { failures++; console.log("  ✗ FAIL:", l); } };
const mkRes = () => { const r = { code: 0, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
const HDR = { "x-telegram-bot-api-secret-token": "sec" }, ADMIN = "999", ENV = { TELEGRAM_BOT_TOKEN: "1:T", TELEGRAM_WEBHOOK_SECRET: "sec", TELEGRAM_ADMIN_ID: ADMIN, CRON_SECRET: "cr" };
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
function sim(fs, now, rate) {
  const calls = []; const R2 = rate || new Map(); let seq = 0;
  const fetchFn = async (u, o) => { const m = /\/(\w+)$/.exec(u)[1], body = JSON.parse(o.body); calls.push([m, body]); return { ok: true, status: 200 }; };
  return { calls, rate: R2, async send(body, nowMs) { calls.length = 0; const res = mkRes(); await bot.handler({ method: "POST", headers: HDR, body }, res, { env: ENV, fetch: fetchFn, fs, rate: R2, now: () => (nowMs !== undefined ? nowMs : (now || 1700000000000) + (seq++) * 11000), sleep: async () => {} }); return res; },
    to(c) { return calls.filter((x) => x[0] === "sendMessage" && String(x[1].chat_id) === String(c)); }, last(m) { return calls.filter((x) => x[0] === m).pop(); } };
}
const msg = (text, from, uid, lc) => ({ update_id: uid, message: { chat: { id: from, type: "private" }, from: { id: from, first_name: "A", language_code: lc }, text } });
const cbq = (data, from, uid) => ({ update_id: uid, callback_query: { id: "cq", data, from: { id: from }, message: { message_id: 7, chat: { id: from, type: "private" }, text: "x" } } });
const flat = (m) => (m && m.reply_markup && m.reply_markup.inline_keyboard || []).flat();

(async () => {
  // ---------- _notes ----------
  const CH = "v1.2.0 - Yangi daraja <b>\n- Tezroq yuklanish\n- Xatolar tuzatildi\nv1.1.0\n- Eski";
  let l = N.latest(CH, 5); ok(l.ver === "1.2.0" && l.items.length === 3 && l.items[0].startsWith("Yangi daraja") && l.items[2] === "Xatolar tuzatildi", "notes: eng yangi yozuv (versiya va bandlar)");
  ok(N.latest("", 5) === null && N.latest("v1.0.0", 5) === null && N.latest(undefined) === null, "notes: bo'sh matn -> null");
  l = N.latest("Faqat band\n- ikkinchi"); ok(l.ver === "" && l.items.length === 2, "notes: versiyasiz matn ham ishlaydi");
  ok(N.latest("v2.0 - " + "x".repeat(300)).items[0].length === 140 && N.latest("v1.0 - a\n- b\n- c\n- d", 2).items.length === 2, "notes: uzun band 140 belgigacha, band soni cheklanadi");
  const cl = vm.runInNewContext(R("js/pages.js").slice(R("js/pages.js").indexOf("function parseChangelog"), R("js/pages.js").indexOf("function hslToRgb")) + ";parseChangelog", {});
  ok(JSON.stringify(cl(CH.split("\n"))) === JSON.stringify(N.parse(CH)), "notes: server va brauzer parseri bir xil natija beradi");

  // ---------- _fs: xarita va massiv ----------
  const doc = FS.fromDoc({ fields: { links: { mapValue: { fields: { android: { stringValue: "https://a" }, windows: { stringValue: "" } } } }, tags: { arrayValue: { values: [{ stringValue: "x" }, { integerValue: "2" }] } }, t: { stringValue: "ok" } } });
  ok(doc.links.android === "https://a" && doc.tags.join() === "x,2" && doc.t === "ok", "_fs: mapValue/arrayValue o'qiladi (games.links)");

  // ---------- bot: takroriy update ----------
  let fs = memFs({}), s = sim(fs);
  await s.send(msg("/start", 5, 100)); ok(s.to(5).length === 1, "update_id: birinchi marta javob beriladi");
  await s.send(msg("/start", 5, 100)); ok(s.calls.length === 0, "update_id: bir xil update qayta kelsa e'tiborsiz");
  await s.send(msg("/help", 5, 101)); ok(s.to(5).length === 1, "update_id: yangi update ishlaydi");
  for (let i = 102; i < 112; i++) await s.send(msg("/id", 5, i)); ok(fs.db.tg_users["5"].recent.split(",").length === 8, "update_id: faqat oxirgi 8 tasi saqlanadi (yozuv o'smaydi)");
  await s.send(msg("/start", 5, 111)); ok(s.calls.length === 0, "update_id: yaqinda ko'rilgan ID hali ham takror deb topiladi");
  await s.send(msg("/start", 5, 100)); ok(s.to(5).length === 1, "update_id: juda eski ID siqib chiqarilgan (xotira cheklangan)");
  await s.send({ message: msg("/id", 6).message }); await s.send({ message: msg("/id", 6).message }); ok(s.to(6).length === 1, "update_id bo'lmasa (eski testlar) takror tekshirilmaydi");
  await s.send(cbq("menu", 5, 200)); await s.send(cbq("menu", 5, 200)); ok(!s.last("editMessageText") && s.last("answerCallbackQuery"), "update_id: takroriy callback ham e'tiborsiz (faqat yuklanish belgisi o'chiriladi)");

  // ---------- bot: spam ----------
  fs = memFs({}); s = sim(fs); let n = 0;
  for (let i = 0; i < 12; i++) { await s.send(msg("/id", 7, 300 + i), 1000000); n += s.to(7).length; } ok(n === 9, "spam: 10 soniyada 8 ta javob + 1 ta 'sekinroq' ogohlantirish, qolgani jim (jami " + n + ")");
  await s.send(msg("/id", 7, 400), 1000000 + 5000); ok(s.calls.length === 0, "spam: cheklov davom etayotganda javob yo'q");
  await s.send(msg("/id", 7, 401), 1000000 + 11000); ok(s.to(7).length === 1, "spam: 10 soniyadan keyin yana javob beriladi");
  await s.send(msg("/id", 8, 500), 1000000); ok(s.to(8).length === 1, "spam: boshqa foydalanuvchiga ta'sir qilmaydi");
  for (let i = 0; i < 15; i++) { await s.send(msg("/id", 999, 600 + i), 2000000); } ok(s.to(999).length === 1, "spam: admin cheklanmaydi");
  s.calls.length = 0; fs = memFs({}); s = sim(fs); let ed = 0; for (let i = 0; i < 10; i++) { await s.send(cbq("menu", 9, 700 + i), 3000000); ed += s.calls.filter((c) => c[0] === "editMessageText").length; } ok(ed === 8, "spam: callback'lar ham cheklanadi (" + ed + ")");

  // ---------- bot: /admin ----------
  const iso = (ms) => new Date(ms).toISOString(), T0 = Date.parse("2026-12-08T10:00:00Z");
  fs = memFs({ tg_subscribers: { "1": { chatId: 1, subscribed: true }, "2": { chatId: 2, subscribed: true, tGames: false, tAds: false }, "3": { chatId: 3, subscribed: false } },
    tg_users: { "1": {}, "2": {}, "3": {} },
    tg_orders: { a: { customerName: "Ali <b>", service: "Veb-sayt", contact: "@ali", createdAt: iso(T0 - 3600000) }, b: { customerName: "Vali", service: "Taqdimot", contact: "@vali", createdAt: iso(T0 - 3 * 864e5) }, c: { customerName: "Sami", service: "Bot", contact: "@sami", createdAt: iso(T0 - 30 * 864e5) } } });
  s = sim(fs, T0);
  await s.send(msg("/admin", 55, 1)); ok(!s.calls.some((c) => c[1].text && c[1].text.includes("Admin paneli")), "/admin: oddiy foydalanuvchiga panel ko'rinmaydi");
  await s.send(msg("/admin", 999, 2)); let m = s.to(999)[0][1]; ok(m.text.includes("Admin paneli") && flat(m).map((b) => b.callback_data).join() === "ad:stats,ad:ord,ad:hlth,ad:setup,ad:bc", "/admin: 5 ta bo'lim tugmasi");
  await s.send(cbq("ad:stats", 999, 3)); let e = s.last("editMessageText")[1].text;
  ok(e.includes("Obunachilar: <b>2</b>") && e.includes("🎮 1 · 📰 2 · 📣 1") && /Botdan foydalanganlar: <b>[3-9]<\/b>/.test(e) && e.includes("Buyurtmalar: <b>3</b> (24 soatda 1, 7 kunda 2)"), "/admin statistika: obunachilar, mavzular, foydalanuvchilar, buyurtmalar");
  await s.send(cbq("ad:ord", 999, 4)); e = s.last("editMessageText")[1].text;
  ok(e.indexOf("Ali &lt;b&gt;") > 0 && e.indexOf("Ali") < e.indexOf("Vali") && e.indexOf("Vali") < e.indexOf("Sami") && e.includes("08.12 14:00"), "/admin buyurtmalar: yangisi tepada, HTML-escape, Toshkent vaqti (UTC+5)");
  await s.send(cbq("ad:setup", 999, 5)); ok(s.calls.filter((c) => c[0] === "setMyCommands").length === 3 && s.last("editMessageText")[1].text.includes("o'rnatildi"), "/admin: menyuni o'rnatish tugmasi");
  await s.send(cbq("ad:hlth", 999, 6)); ok(s.calls.some((c) => c[0] === "getWebhookInfo") && s.last("editMessageText"), "/admin: bot holati tugmasi");
  await s.send(cbq("ad:bc", 999, 7)); ok(s.last("editMessageText")[1].text.includes("/broadcast"), "/admin: e'lon yo'riqnomasi");
  await s.send(cbq("ad:menu", 999, 8)); ok(s.last("editMessageText")[1].reply_markup.inline_keyboard.length === 3, "/admin: panelga qaytish");
  await s.send(cbq("ad:stats", 55, 9)); ok(!s.last("editMessageText") && !s.calls.some((c) => c[0] === "answerCallbackQuery"), "/admin: oddiy foydalanuvchi callback'i e'tiborsiz");
  await s.send(cbq("ad:evil", 999, 10)); ok(s.calls.length === 0, "/admin: noma'lum bo'lim e'tiborsiz");
  const sc = sim(memFs({}), T0); await sc.send(msg("/setup", 999, 11)); ok(sc.calls.filter((c) => c[0] === "setMyCommands")[0][1].commands.some((c) => c.command === "download"), "/setup: /download buyruqlar ro'yxatida");

  // ---------- bot: /download ----------
  const G = { gAAAAAAAAA1: { title: "Mind <IQ>", status: "Chiqarilgan", version: "v1.2.0", changelog: CH, links: { android: "https://x.example/a.apk", windows: "http://insecure.example/w.exe", mac: "" } },
    gAAAAAAAAA2: { title: "Pixel Runner", status: "Chiqarilgan", link: "https://x.example/old.apk" }, gAAAAAAAAA3: { title: "Hali yo'q", status: "Tez orada", links: { android: "https://x.example/n.apk" } },
    gAAAAAAAAA4: { title: "Havolasiz", status: "Chiqarilgan", links: { android: "" } }, gAAAAAAAAA5: { title: "Yashirin", status: "Chiqarilgan", publishAt: "2999-01-01", links: { android: "https://x.example/h.apk" } } };
  fs = memFs({ games: G }); s = sim(fs, T0);
  await s.send(msg("/download", 5, 1)); m = s.to(5)[0][1]; let kb = flat(m);
  ok(kb.filter((b) => /^dl:gAAAAAAAAA[12]$/.test(b.callback_data || "")).length === 2 && kb.length === 3 && !JSON.stringify(m).includes("Yashirin") && !JSON.stringify(m).includes("Hali yo'q") && !JSON.stringify(m).includes("Havolasiz"), "/download: faqat chiqqan, havolasi bor, ko'rinadigan o'yinlar");
  await s.send(cbq("dl:gAAAAAAAAA1", 5, 2)); e = s.last("editMessageText")[1]; kb = flat(e);
  ok(e.text.includes("Mind &lt;IQ&gt;") && e.text.includes("Nima yangi (v1.2.0)") && e.text.includes("• Tezroq yuklanish") && e.text.includes("Yangi daraja &lt;b&gt;"), "/download: o'yin, versiya, 'Nima yangi' (HTML-escape)");
  ok(kb.filter((b) => b.url).length === 1 && kb.find((b) => b.url).url === "https://x.example/a.apk" && kb.find((b) => b.web_app).web_app.url.endsWith("app.html?id=gAAAAAAAAA1") && !JSON.stringify(e).includes("insecure"), "/download: faqat https havolalar, o'yin sahifasi tugmasi");
  await s.send(cbq("dl:gAAAAAAAAA2", 5, 3)); ok(flat(s.last("editMessageText")[1]).find((b) => b.url).url === "https://x.example/old.apk", "/download: eski 'link' maydoni Android deb olinadi");
  await s.send(cbq("dl:gAAAAAAAAA3", 5, 4)); ok(s.last("editMessageText")[1].text.includes("Yuklab olish"), "/download: chiqmagan o'yin so'ralsa ro'yxatga qaytadi");
  await s.send(cbq("dl", 5, 5)); ok(s.last("editMessageText")[1].reply_markup.inline_keyboard.length === 3, "/download: ro'yxatga qaytish");
  await s.send(cbq("dl:" + "x".repeat(70), 5, 6)); ok(s.calls.length === 0, "/download: noto'g'ri ID e'tiborsiz");
  await s.send(msg("/download", 5, 7, "ru")); ok(s.to(5)[0][1].text.includes("Скачать"), "/download: ruscha");
  s = sim(memFs({}), T0); await s.send(msg("/download", 5, 1, "en")); ok(s.to(5)[0][1].text.includes("No games"), "/download: o'yin yo'q bo'lsa tushunarli xabar");

  // ---------- publish ----------
  const mkPub = (seed) => memFs(seed);
  const PUB = async (f, method, body, o) => { const res = mkRes(), out = []; await pub.handler({ method, headers: Object.assign({ origin: "https://pixelcore-delta.vercel.app", "x-forwarded-for": "7." + Math.random() }, o && o.headers), body }, res, { env: ENV, fs: f, now: () => T0, sleep: async () => {}, fetch: async (u, op) => { if (/getWebhookInfo/.test(u)) return { ok: true, json: async () => ({ ok: true, result: { url: "https://x" } }) }; out.push(JSON.parse(op.body)); return { ok: true, status: 200 }; } }); return { res, out }; };
  fs = mkPub({ games: { gAAAAAAAAA1: { title: "Mind", status: "Chiqarilgan", version: "v1.2.0", changelog: CH, created: iso(T0 - 60000) } }, tg_subscribers: { "1": { chatId: 1, subscribed: true } }, follows: { f1: { gameId: "gAAAAAAAAA1", uid: "tg_42" }, f2: { gameId: "gAAAAAAAAA1", uid: "u_web" } } });
  let o = await PUB(fs, "POST", { kind: "game", id: "gAAAAAAAAA1" }); ok(o.out.length === 1 && !o.out[0].text.includes("Tezroq yuklanish"), "publish: YANGI o'yin e'lonida changelog yo'q");
  fs.db.games.gAAAAAAAAA1.version = "v1.3.0"; fs.db.games.gAAAAAAAAA1.changelog = "v1.3.0 - Yangi <rejim>\n- Tuzatish & tezlik\n" + CH; fs.db.games.gAAAAAAAAA1.updated = iso(T0);
  o = await PUB(fs, "POST", { kind: "game", id: "gAAAAAAAAA1" }); const up = o.out.find((x) => x.chat_id === 42);
  ok(up && up.text.includes("🔔") && up.text.includes("<b>Yangi (v1.3.0):</b>") && up.text.includes("• Yangi &lt;rejim&gt;") && up.text.includes("• Tuzatish &amp; tezlik") && !up.text.includes("Eski"), "publish: YANGILANISH xabarida eng yangi changelog (escape bilan), eski versiyalarsiz");
  ok(o.out.length === 1 && o.res.body.sent === 1, "publish: yangilanish faqat Telegram bilan kirgan kuzatuvchiga (sayt foydalanuvchisiga emas)");
  // chiqish eslatmasi (cron)
  const today = "2026-12-08";
  fs = mkPub({ games: { gR1: { title: "Kelajak <X>", tagline: "Tez orada", status: "Tez orada", releaseDate: today }, gR2: { title: "Chiqqan", status: "Chiqarilgan", releaseDate: today }, gR3: { title: "Ertaga", status: "Tez orada", releaseDate: "2026-12-09" } },
    follows: { a: { gameId: "gR1", uid: "tg_10" }, b: { gameId: "gR1", uid: "tg_11" }, c: { gameId: "gR1", uid: "web_user" }, d: { gameId: "gR3", uid: "tg_12" } } });
  o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" } });
  ok(o.res.body.reminded === 2 && o.out.map((x) => x.chat_id).sort().join() === "10,11" && o.out[0].text.includes("Bugun chiqadi!") && o.out[0].text.includes("Kelajak &lt;X&gt;") && o.out[0].text.includes("app.html?id=gR1"), "cron: chiqish kuni — faqat kuzatuvchi Telegram foydalanuvchilariga eslatma (escape bilan)");
  o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" } }); ok(o.res.body.reminded === 0 && o.out.length === 0, "cron: bir kunda ikkinchi marta eslatma yuborilmaydi");
  fs.db.published.rel_gR1.sig = "2026-12-07"; o = await PUB(fs, "GET", null, { headers: { authorization: "Bearer cr" } }); ok(o.res.body.reminded === 2, "cron: keyingi kuni (yangi sana) belgi eskirgan bo'lsa qayta yuboriladi");

  // ---------- js/v32.js: sanoq ----------
  const wnd = { document: { readyState: "loading", addEventListener() {}, body: { dataset: {} }, getElementById: () => null, querySelector: () => null }, addEventListener() {}, matchMedia: () => ({ matches: false }), Telegram: undefined }; wnd.window = wnd; vm.createContext(wnd); vm.runInContext(R("js/v32.js"), wnd);
  const P = wnd.PCCd.parts, base = Date.UTC(2027, 0, 1) - 5 * 3600000;
  ok(JSON.stringify(P("2027-01-01", base - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)) === JSON.stringify({ over: false, d: 2, h: 3, m: 4, s: 5 }), "sanoq: kun/soat/daqiqa/soniya to'g'ri");
  ok(P("2027-01-01", base - 1000).s === 1 && P("2027-01-01", base - 1000).d === 0, "sanoq: oxirgi soniya");
  ok(P("2027-01-01", base).over && P("2027-01-01", base).today === true && P("2027-01-01", base + 86399000).today === true, "sanoq: Toshkent yarim kechasidan boshlab 'bugun chiqadi'");
  ok(P("2027-01-01", base + 86400000).today === false && P("2027-01-01", base + 5 * 864e5).today === false, "sanoq: sanadan keyin (hali chiqmagan bo'lsa) yashirinadi");
  ok(P("2027-1-1", base) === null && P("", base) === null && P("<x>", base) === null && P(undefined, base) === null, "sanoq: noto'g'ri sana -> null");

  // ---------- js/pages.js: versiyalar tarixi, sanoq bloki, nishonlar ----------
  const pg = R("js/pages.js"), fnSrc = pg.slice(pg.indexOf("function parseChangelog"), pg.indexOf("function hslToRgb")) + pg.slice(pg.indexOf("function changelogHtml"), pg.indexOf("PAGES.app = async"));
  const env2 = { esc: (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), t: (k, v) => k + (v && v.n !== undefined ? "#" + v.n : ""), statusInfo: (s) => ({ k: s === "Chiqarilgan" ? "rel" : "soon" }) };
  vm.createContext(env2); vm.runInContext(fnSrc, env2);
  const six = Array.from({ length: 6 }, (_, i) => "v1." + (6 - i) + ".0 - o'zgarish " + (6 - i)).join("\n");
  const html = env2.changelogHtml(env2.parseChangelog(six.split("\n")), "v1.6.0");
  ok((html.match(/<article class="tl-i">/g) || []).length === 6 && html.includes('<details class="tl-more"><summary>game.logMore#3</summary>') && html.indexOf("v1.3.0") > html.indexOf("tl-more"), "tarix: 6 ta versiya — 3 tasi ochiq, 3 tasi 'Oldingi versiyalar' ichida");
  ok(!env2.changelogHtml(env2.parseChangelog(["v1.0.0 - a", "v0.9.0 - b"]), "v1.0.0").includes("tl-more") && env2.changelogHtml(env2.parseChangelog(["v1.0.0 - a"]), "v1.0.0").includes("game.latest"), "tarix: 3 tadan kam bo'lsa yig'ilmaydi; eng yangisi 'Oxirgi' belgisi bilan");
  ok(env2.changelogHtml(env2.parseChangelog(["v1.0.0 - <script>"]), "").includes("&lt;script&gt;"), "tarix: HTML-escape");
  ok(env2.cdBlock({ status: "Tez orada", releaseDate: "2027-01-01" }).includes('data-date="2027-01-01"') && env2.cdBlock({ status: "Tez orada", releaseDate: "2027-01-01" }).includes(" hidden>"), "sanoq bloki: chiqmagan o'yin + sana bo'lsa chiziladi (JS yoqmaguncha yashirin)");
  ok(env2.cdBlock({ status: "Chiqarilgan", releaseDate: "2027-01-01" }) === "" && env2.cdBlock({ status: "Tez orada" }) === "" && env2.cdBlock({ status: "Tez orada", releaseDate: '"><img>' }) === "", "sanoq bloki: chiqqan o'yinda, sanasiz va noto'g'ri sanada yo'q");
  const achIds = [...pg.slice(pg.indexOf("const ACH = ["), pg.indexOf("function levelOf")).matchAll(/\["(\w+)", function/g)].map((x) => x[1]);
  const goal = vm.runInNewContext(pg.slice(pg.indexOf("const ACH_GOAL"), pg.indexOf("PAGES.achievements")) + ";ACH_GOAL", {});
  ok(achIds.length === 12 && achIds.filter((i) => !goal[i]).sort().join() === "joined,verified" && Object.keys(goal).every((k) => achIds.includes(k)), "nishonlar: har bir sonli nishonning maqsadi bor (ACH bilan mos)");
  const dd = {}; vm.createContext(dd); vm.runInContext(R("js/dict.js") + "\n;this.D = DICT;", dd); const D = dd.D;
  achIds.forEach((i) => ok(D["ach." + i] && D["ach." + i + ".d"], "lug'at: ach." + i));
  ["game.cd", "game.cdToday", "game.cdHint", "game.logMore", "ach.all", "ach.page.h", "ach.page.p", "ach.count", "ach.f.all", "ach.f.got", "ach.f.todo", "ach.progress", "ach.done", "ach.refD", "ach.refNote", "meta.achievements.t", "meta.achievements.d", "ny.d", "ny.h", "ny.m", "ny.s"].forEach((k) => ok(D[k] && D[k].length === 3 && D[k].every(Boolean), "lug'at: " + k));
  ok(D["ach.progress"][0].includes("{a}") && D["game.logMore"][1].includes("{n}"), "lug'at: o'zgaruvchilar saqlangan");

  // ---------- sahifalar ----------
  const ah = R("achievements.html"); ok(/data-page="achievements"/.test(ah) && ah.includes("js/theme.js") && ah.includes("style32.css") && ah.includes("js/v32.js") && ah.includes("noindex") && ah.includes('id="achBox"'), "achievements.html: ulanishlar va noindex");
  ["about.html", "services.html", "contact.html"].forEach((f) => ok(/class="wrap page-top pg-hero"/.test(R(f)) && /mascot\/pixi[\w-]*\.svg/.test(R(f)), f + ": maskotli sarlavha"));
  ok(R("about.html").includes("about-who") && R("about.html").includes('href="brand.html"'), "about.html: raqamlangan kartalar va brend havolasi");
  const sw = R("sw.js"); ok(sw.includes("pc-v3.3.0") && sw.includes('"achievements.html"'), "sw: 3.3.0 va achievements.html keshda");
  ok(R("js/core.js").includes("achievements: 1") && R("js/tg.js").includes('achievements: "achievements.html"'), "core META va Mini App yo'nalishi");
  ok(R("js/pages.js").includes('href="achievements.html"'), "profil: 'Barcha nishonlar' havolasi");
  ["g-cd", "tl-more", "ach-grid", "pg-hero", "about-who"].forEach((k) => ok(R("style32.css").includes("." + k), "style32.css: ." + k));
  console.log(failures ? "\nFAIL (" + failures + "/" + total + ")" : "\nOK (" + total + " ta tekshiruv o'tdi)"); process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
