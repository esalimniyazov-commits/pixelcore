// PixelCore 3.0 server testlari: tg-auth (imzo tekshiruvi, custom token), publish (takrorlanmaslik, kuzatuvchilar), status, bot kanal ko'zgusi.
// Ishga tushirish: node tests/v3-server.test.js   (internet shart emas)
const crypto = require("crypto"), assert = require("assert");
const auth = require("../api/tg-auth.js"), pub = require("../api/publish.js"), st = require("../api/status.js"), bot = require("../api/bot.js");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const TOKEN = "123456:TESTTOKEN", NOW = 1800000000000, SEC = NOW / 1000;
const kp = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const CREDS = JSON.stringify({ client_email: "svc@test.iam", private_key: kp.privateKey.export({ type: "pkcs8", format: "pem" }) });
const hm = (k, d) => crypto.createHmac("sha256", k).update(d).digest();
function initData(user, ad, tok) {
  const o = { auth_date: String(ad), query_id: "AAH", user: JSON.stringify(user) };
  const dcs = Object.keys(o).sort().map((k) => k + "=" + o[k]).join("\n");
  o.hash = hm(hm("WebAppData", tok || TOKEN), dcs).toString("hex"); return new URLSearchParams(o).toString();
}
function widget(u, tok) {
  const dcs = Object.keys(u).sort().map((k) => k + "=" + u[k]).join("\n");
  return Object.assign({}, u, { hash: hm(crypto.createHash("sha256").update(tok || TOKEN).digest(), dcs).toString("hex") });
}
const res = () => { const r = { code: 200, body: null, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; }, setHeader() {} }; return r; };
const fakeFs = (docs) => ({ configured: true, docs, patches: [],
  async get(c, i) { return docs[c + "/" + i] || null; }, async createOnce(c, i, o) { if (docs[c + "/" + i]) return false; docs[c + "/" + i] = o; return true; },
  async patch(c, i, o) { docs[c + "/" + i] = Object.assign(docs[c + "/" + i] || {}, o); this.patches.push([c, i]); return true; },
  async where(c, f, v) { return Object.keys(docs).filter((k) => k.indexOf(c + "/") === 0 && docs[k][f] === v).map((k) => Object.assign({ _id: k.split("/")[1] }, docs[k])); } });
(async () => {
  const env = { TELEGRAM_BOT_TOKEN: TOKEN, FIREBASE_SERVICE_ACCOUNT: CREDS };
  const U = { id: 777, first_name: "Ali", username: "ali_dev" };
  // --- imzo tekshiruvi
  ok(auth.verifyInitData(initData(U, SEC), TOKEN, SEC).id === 777, "to'g'ri initData qabul qilindi");
  ok(auth.verifyInitData(initData(U, SEC, "999:OTHER"), TOKEN, SEC) === null, "boshqa token bilan imzolangan initData rad etildi");
  ok(auth.verifyInitData(initData(U, SEC - 90000), TOKEN, SEC) === null, "24 soatdan eski initData rad etildi");
  ok(auth.verifyInitData(initData(U, SEC + 1000), TOKEN, SEC) === null, "kelajakdagi auth_date rad etildi");
  ok(auth.verifyInitData(initData(U, SEC).replace(/user=[^&]*/, "user=%7B%22id%22%3A1%7D"), TOKEN, SEC) === null, "o'zgartirilgan user rad etildi");
  ok(auth.verifyInitData("", TOKEN, SEC) === null && auth.verifyInitData(null, TOKEN, SEC) === null, "bo'sh initData rad etildi");
  const w = widget({ id: 777, first_name: "Ali", username: "ali_dev", auth_date: SEC });
  ok(auth.verifyWidget(w, TOKEN, SEC).id === 777, "to'g'ri widget qabul qilindi");
  ok(auth.verifyWidget(Object.assign({}, w, { id: 778 }), TOKEN, SEC) === null, "widget'da id o'zgartirilsa rad etildi");
  ok(auth.verifyWidget(widget({ id: 777, auth_date: SEC - 90000 }), TOKEN, SEC) === null, "eski widget rad etildi");
  // --- handler
  const docs = {}, fs = fakeFs(docs);
  let r = res(); await auth.handler({ method: "POST", headers: {}, body: { initData: initData(U, SEC) } }, r, { env, fs, now: () => NOW });
  ok(r.code === 200 && r.body.ok && r.body.name === "ali_dev", "kirish muvaffaqiyatli");
  const [h, p, s] = r.body.token.split(".");
  const pl = JSON.parse(Buffer.from(p, "base64url")); ok(pl.uid === "tg_777" && pl.claims.tg === true && pl.iss === "svc@test.iam" && pl.exp - pl.iat <= 3600, "custom token: uid, da'vo, muddat");
  ok(crypto.createVerify("RSA-SHA256").update(h + "." + p).verify(kp.publicKey, Buffer.from(s, "base64url")), "custom token RS256 imzosi to'g'ri");
  ok(docs["users/tg_777"] && docs["users/tg_777"].tg === true && docs["users/tg_777"].username === "ali_dev", "users/tg_777 yaratildi");
  r = res(); await auth.handler({ method: "POST", headers: {}, body: { widget: Object.assign({}, w, { hash: "00" }) } }, r, { env, fs, now: () => NOW });
  ok(r.code === 401, "noto'g'ri imzo 401");
  r = res(); await auth.handler({ method: "POST", headers: { origin: "https://evil.example" }, body: { initData: initData(U, SEC) } }, r, { env, fs, now: () => NOW }); ok(r.code === 403, "begona origin 403");
  docs["users/tg_5"] = { banned: true }; r = res(); await auth.handler({ method: "POST", headers: {}, body: { initData: initData({ id: 5, first_name: "B" }, SEC) } }, r, { env, fs, now: () => NOW }); ok(r.code === 403, "bloklangan foydalanuvchiga token berilmadi");
  r = res(); await auth.handler({ method: "POST", headers: {}, body: {} }, r, { env: {}, fs, now: () => NOW }); ok(r.code === 503, "sozlanmagan bo'lsa 503");
  // --- GET (Login Widget redirect rejimi)
  const gq = Object.assign({}, widget({ id: 777, first_name: "Ali", username: "ali_dev", auth_date: SEC }), { back: "/games.html?q=1" });
  const heads = {}; r = res(); r.setHeader = (k, v) => { heads[k] = v; }; r.end = () => r;
  await auth.handler({ method: "GET", headers: {}, query: gq }, r, { env, fs, now: () => NOW });
  ok(r.code === 302 && /^\/games\.html\?q=1#tgtoken=[\w.\-]+$/.test(heads.Location), "GET: token URL fragmentida, o'z sahifasiga qaytdi");
  const gtok = JSON.parse(Buffer.from(heads.Location.split("#tgtoken=")[1].split(".")[1], "base64url")); ok(gtok.exp - gtok.iat === 300, "GET tokeni 5 daqiqalik");
  const heads2 = {}; r = res(); r.setHeader = (k, v) => { heads2[k] = v; }; r.end = () => r;
  await auth.handler({ method: "GET", headers: {}, query: Object.assign({}, gq, { id: "778" }) }, r, { env, fs, now: () => NOW });
  ok(r.code === 302 && heads2.Location === "/games.html?q=1#tgerr=sig", "GET: noto'g'ri imzo -> #tgerr=sig, token yo'q");
  ok(auth.safeBack("//evil.com") === "/" && auth.safeBack("https://evil.com") === "/" && auth.safeBack("/\\evil") === "/" && auth.safeBack("/ok.html") === "/ok.html", "back faqat o'z yo'li");
  // --- publish
  const sent = [], fetchMock = async (u, o) => { const b = JSON.parse(o.body); sent.push(b); return { ok: b.chat_id !== 404 }; };
  const iso = new Date(NOW - 60000).toISOString(), D = {
    "games/gameid000001": { title: "Pixel <Run>", status: "Chiqarilgan", version: "v1.1", desc: "d", created: new Date(NOW - 99 * 864e5).toISOString() },
    "news/newsid0000001": { title: "Yangi", text: "matn", created: iso },
    "follows/a": { uid: "tg_11", gameId: "gameid000001" }, "follows/b": { uid: "tg_12", gameId: "gameid000001" }, "follows/c": { uid: "tg_404", gameId: "gameid000001" }, "follows/d": { uid: "u_email", gameId: "gameid000001" }, "follows/e": { uid: "tg_13", gameId: "boshqa" },
  };
  const fs2 = fakeFs(D), dep = { env: { TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_CHANNEL_ID: "@kanal" }, fs: fs2, fetch: fetchMock, now: () => NOW, sleep: async () => {} };
  const call = async (b) => { const x = res(); await pub.handler({ method: "POST", headers: {}, body: b }, x, dep); return x; };
  r = await call({ kind: "game", id: "gameid000001" }); ok(r.body.silent && !sent.length, "eski o'yin birinchi marta jimgina belgilandi (xabar yo'q)");
  D["games/gameid000001"].version = "v1.2"; r = await call({ kind: "game", id: "gameid000001" });
  ok(r.body.ok && r.body.channel && r.body.sent === 2, "yangilangan o'yin: kanal + 2 ta kuzatuvchi (bloklangani va emailli hisobga olinmadi)");
  ok(sent.some((b) => b.chat_id === "@kanal" && /v1\.2/.test(b.text) && /&lt;Run&gt;/.test(b.text)), "xabar matni HTML-escape qilingan, versiya bor");
  ok(!sent.some((b) => b.chat_id === 13), "boshqa o'yin kuzatuvchisiga yuborilmadi");
  const c = sent.length; r = await call({ kind: "game", id: "gameid000001" }); ok(r.body.dup && sent.length === c, "takroriy chaqiriq xabar yubormaydi");
  r = await call({ kind: "news", id: "newsid0000001" }); ok(r.body.channel && sent.length === c + 1, "yangi yangilik kanalga chiqdi");
  r = await call({ kind: "news", id: "newsid0000001" }); ok(r.body.dup, "yangilik ikkinchi marta chiqmadi");
  r = await call({ kind: "x", id: "gameid000001" }); ok(r.code === 400, "noto'g'ri tur 400");
  r = await call({ kind: "game", id: "../etc" }); ok(r.code === 400, "noto'g'ri id 400");
  // --- status
  r = res(); await st.handler({}, r, { env: { TELEGRAM_BOT_TOKEN: TOKEN }, fetch: async (u) => ({ ok: true, json: async () => ({ ok: true, result: { url: "https://x", pending_update_count: 2 } }) }) });
  ok(r.body.ok && r.body.db.ok && r.body.bot.webhook && r.body.bot.pending === 2 && !JSON.stringify(r.body).includes(TOKEN), "status: ok va token oshkor bo'lmadi");
  r = res(); await st.handler({}, r, { env: {}, fetch: async () => ({ ok: false }) }); ok(r.body.ok === false && r.body.db.ok === false, "baza ishlamasa status ok=false");
  // --- kanal ko'zgusi
  const f3 = fakeFs({}), ctx = { env: { TELEGRAM_CHANNEL_ID: "@kanal" }, fs: f3, now: () => NOW };
  ok(await bot.mirrorChannelPost({ chat: { id: -1001, username: "kanal" }, message_id: 5, text: "Salom\n\n dunyo", date: 1800000000 }, ctx), "kanal posti saqlandi");
  ok(f3.docs["channel_posts/1001_5"].text === "Salom dunyo" && f3.docs["channel_posts/1001_5"].link === "https://t.me/kanal/5", "post matni va havolasi");
  ok(!(await bot.mirrorChannelPost({ chat: { id: -2, username: "boshqa" }, message_id: 1, text: "x" }, ctx)), "boshqa kanal posti saqlanmadi");
  console.log("\nOK (" + n + " ta tekshiruv o'tdi)");
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
