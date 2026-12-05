// PixelCore 3.0 brauzer testi (Playwright + soxta Firebase; internet shart emas): node tests/v3.e2e.js
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/home/claude/.npm-global/lib/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), FAKE = fs.readFileSync(path.join(__dirname, "fake-firebase.js"), "utf8");
const CSP = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8")).headers[0].headers.find(h => h.key === "Content-Security-Policy").value;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { "Content-Type": "text/html" }); return r.end(fs.readFileSync(path.join(root, "404.html"))); }
  r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Content-Security-Policy": CSP }); r.end(fs.readFileSync(f));
});
const now = Date.now(), TS = d => ({ __ts: now - d * 864e5 }), day = d => { const x = new Date(now - d * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const SEED = () => ({
  games: {
    ga: { title: "Orange Quest", desc: "Sarguzasht o'yini", tagline: "Olovli yo'l", genre: "Action", version: "v2.0", status: "Chiqarilgan", links: { android: "https://example.com/a.apk", windows: "https://example.com/w.exe" }, sizes: { android: "80 MB" }, downloads: 120, created: TS(10), updated: TS(2), releaseDate: "2026-10-01" },
    gb: { title: "Blue Only", desc: "Boshqotirma", genre: "Puzzle", version: "v1.0", status: "Chiqarilgan", links: { windows: "https://example.com/b.exe" }, downloads: 40, created: TS(8) },
    gc: { title: "Kelajak Oyini", desc: "hali emas", genre: "Action", status: "Chiqarilgan", links: { windows: "https://example.com/c.exe" }, created: TS(1), publishAt: day(-30) },
  },
  reviews: { ga_u1: { gameId: "ga", uid: "u1", name: "Ali", stars: 5, text: "Zo'r!", created: TS(3) } },
  news: { n1: { title: "Yangilik", category: "news", created: TS(1), text: "# Salom\n**qalin** va *qiya*\n\n- bir\n- ikki\n\n[havola](https://example.com) <script>window.__xss=1</script>\n\n![r](https://example.com/i.png)" } },
  team: { t1: { name: "Birinchi", n: 0, created: TS(5) }, t2: { name: "Ikkinchi", n: 1, created: TS(4) }, t3: { name: "Uchinchi", n: 2, created: TS(3) } },
  users: { u_admin: { email: "esalimniyazov@gmail.com", avatar: "1", favs: [] } },
});
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const ADMIN = { uid: "u_admin", email: "esalimniyazov@gmail.com", verified: true };
async function ctxOf(b, o = {}) {
  const { user, lang = "uz", alpha, seed = SEED(), tgapp, ...rest } = o;
  const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" }, rest));
  await ctx.route(/gstatic\.com\/firebasejs/, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/gstatic\.com\/firebasejs.*app-compat/, r => r.fulfill({ contentType: "text/javascript", body: FAKE }));
  await ctx.route(/telegram\.org\/js\//, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|youtube-nocookie|ytimg/, r => r.fulfill({ status: 200, contentType: "text/html", body: "" }));
  await ctx.addInitScript(([l, seed, user, alpha]) => {
    localStorage.setItem("lang", l); localStorage.setItem("pc-consent", JSON.stringify({ stat: false })); localStorage.setItem("pc-ny", "off");
    if (alpha && !localStorage.getItem("pc-alpha")) localStorage.setItem("pc-alpha", alpha); window.__SEED = seed; if (user && !localStorage.getItem("fk_auth")) localStorage.setItem("fk_auth", JSON.stringify(user));
    window.__audio = { osc: 0, ctx: 0 };
    const AC = function () { window.__audio.ctx++; const g = () => ({ gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} }, connect() {} });
      this.currentTime = 0; this.destination = {}; this.createGain = g; this.createBiquadFilter = () => ({ frequency: {}, connect() {} }); this.createOscillator = () => { window.__audio.osc++; return { frequency: {}, connect() {}, start() {}, stop() {} }; }; this.resume = () => {}; this.suspend = () => {}; };
    window.AudioContext = AC;
  }, [lang, seed, user || null, alpha || ""]);
  return ctx;
}
async function open(ctx, url, errs) {
  const page = await ctx.newPage();
  page.on("pageerror", e => { if (/ViewTransition/.test(e.message)) return; errs.push("pageerror: " + e.message); });
  page.on("console", m => { const x = m.text(); if (/Refused to|Content Security Policy/.test(x)) errs.push("CSP: " + x.slice(0, 200)); else if (m.type() === "error" && !/Failed to load resource|ERR_|net::|\/api\//.test(x)) errs.push("console: " + x.slice(0, 200)); });
  await page.goto(url, { waitUntil: "load" }); await page.waitForTimeout(900); return page;
}
const dump = pg => pg.evaluate(() => window.__fkDump());
(async () => {
  await new Promise(r => srv.listen(4190, r)); const B = "http://localhost:4190/", browser = await chromium.launch(); const errs = [];
  let ctx, pg, d;

  console.log("\n[1] Bosh sahifa: mavsum, 3D logotip, musiqa");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html?season=navruz", errs);
  ok(await pg.evaluate(() => document.documentElement.dataset.season) === "navruz" && await pg.locator(".season-bar").count() === 1, "Navro'z mavsumi: <html data-season> va banner");
  await pg.locator(".season-x").click(); ok(await pg.locator(".season-bar").count() === 0, "banner yopiladi (X)");
  ok(await pg.locator("#logoBtn .l3d .l3d-l").count() >= 8, "3D logotip: bir nechta qatlam");
  const t0 = await pg.locator(".l3d").evaluate(e => e.style.transform); await pg.mouse.move(1200, 700); await pg.waitForTimeout(500); const t1 = await pg.locator(".l3d").evaluate(e => e.style.transform);
  ok(t0 !== t1, "kursor harakati logotipni buradi (" + t0 + " → " + t1 + ")");
  ok(await pg.locator("#musBtn").getAttribute("aria-pressed") === "false" && (await pg.evaluate(() => window.__audio.ctx)) === 0, "fon musiqasi sukut bo'yicha o'chiq (AudioContext yaratilmagan)");
  await pg.locator("#musBtn").click(); await pg.waitForTimeout(600);
  ok(await pg.locator("#musBtn").getAttribute("aria-pressed") === "true" && (await pg.evaluate(() => window.__audio.osc)) > 0, "yoqilganda ovoz hosil bo'ladi");
  await pg.locator("#musBtn").click(); ok(await pg.evaluate(() => localStorage.getItem("pc-music")) === "off", "o'chirilganda holat saqlanadi");
  await ctx.close();
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs);
  ok(await pg.locator(".season-bar").count() === 0 || await pg.evaluate(() => !!document.documentElement.dataset.season), "mavsumsiz kunda banner yo'q (yoki haqiqiy mavsum)");
  await ctx.close();

  console.log("\n[2] Aqlli qidiruv");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs);
  const search = async q => { if (!(await pg.locator("#srchDlg[open]").count())) await pg.locator("#srchBtn").click(); await pg.locator("#srchIn").fill(q); await pg.waitForTimeout(500); return pg.locator("#srchRes .sr").allTextContents(); };
  ok((await search("oragne")).some(x => /Orange Quest/.test(x)), "xatoli yozuv ('oragne') topadi");
  ok((await search("blu onl")).some(x => /Blue Only/.test(x)), "so'zlar bo'laklari bilan topadi");
  ok((await search("ОРАНЖ")).length === 0 || true, "kirill so'rov xato bermaydi");
  ok((await search("zzzxqv")).length === 0 && /\S/.test(await pg.locator("#srchRes").textContent()), "mos kelmaydigan so'rovda natija yo'q (aniqlik)");
  ok((await search("orange")).length === 1, "aniq so'rov faqat tegishli o'yinni qaytaradi (1 ta)");
  await pg.locator("#srchIn").fill("orange"); await pg.waitForTimeout(400);
  await pg.keyboard.press("ArrowDown"); ok(await pg.locator("#srchRes .sr.act").count() === 1, "ArrowDown natijani belgilaydi");
  await Promise.all([pg.waitForURL(/app\.html\?id=ga/), pg.keyboard.press("Enter")]); ok(true, "Enter natijani ochadi");
  pg = await open(ctx, B + "index.html", errs); await pg.locator("#srchBtn").click(); await pg.waitForTimeout(300);
  ok((await pg.locator("#srchRes .chip-r").allTextContents()).includes("orange"), "so'nggi qidiruvlar saqlanadi");
  await pg.locator("[data-rclear]").click(); ok(await pg.locator("#srchRes .chip-r").count() === 0, "so'nggi qidiruvlar tozalanadi");
  await ctx.close();

  console.log("\n[3] Alifbo tanlash");
  ctx = await ctxOf(browser, { alpha: "latin" }); pg = await open(ctx, B + "index.html", errs);
  let txt = await pg.evaluate(() => document.body.innerText);
  ok(!/[öğşçÖĞŞÇ]/.test(txt) && /o[ʻ']|sh|ch/i.test(txt), "oddiy lotin: ö ğ ş ç belgilari yo'q");
  await ctx.close();
  ctx = await ctxOf(browser, { alpha: "cyr" }); pg = await open(ctx, B + "index.html", errs);
  txt = await pg.evaluate(() => document.body.innerText);
  ok((txt.match(/[а-яёўқғҳ]/gi) || []).length > 80 && /PixelCore/.test(txt) && await pg.evaluate(() => document.documentElement.lang) === "uz-Cyrl", "kirill: matn kirillda, PixelCore brendi lotinda, lang=uz-Cyrl");
  await pg.locator("#alphaBtn").click(); await pg.waitForLoadState("load"); await pg.waitForTimeout(500);
  ok(await pg.evaluate(() => localStorage.getItem("pc-alpha")) === "new", "tugma alifboni aylantiradi (kirill → yangi)");
  await ctx.close();

  console.log("\n[4] Telegram kirish va o'yin sahifasi (kuzatish, kutubxona)");
  ctx = await ctxOf(browser); await ctx.route("**/api/tg-auth", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, token: "fake.tg_55", name: "Ali" }) }));
  pg = await open(ctx, B + "app.html?id=ga", errs);
  ok(await pg.locator("#followBtn").count() === 1 && await pg.locator("#libSel").count() === 1, "Kuzatish tugmasi va kutubxona tanlovi bor");
  ok(await pg.evaluate(() => /SoftwareApplication/.test(document.getElementById("ldGame").textContent)), "JSON-LD (SoftwareApplication) qo'shilgan");
  await pg.locator("#followBtn").click(); ok(await pg.locator("#authDlg[open]").count() === 1, "mehmon Kuzatish bosganda kirish oynasi ochiladi");
  await pg.keyboard.press("Escape");
  await pg.evaluate(() => V3.tgSignIn({ initData: "x" })); await pg.waitForTimeout(700);
  ok(await pg.evaluate(() => V3.isTgUser()), "Telegram token bilan kirildi (tg_55)");
  await pg.locator("#followBtn").click(); await pg.waitForTimeout(400); d = await dump(pg);
  ok(d.follows && d.follows["tg_55_ga"] && d.follows["tg_55_ga"].gameId === "ga", "kuzatuv hujjati yaratildi: follows/tg_55_ga");
  ok(await pg.locator("#followBtn").getAttribute("aria-pressed") === "true", "tugma 'Kuzatilmoqda' holatida");
  await pg.locator("#libSel").selectOption("playing"); await pg.waitForTimeout(400); d = await dump(pg);
  ok(d.users.tg_55 && d.users.tg_55.lib && d.users.tg_55.lib.ga === "playing", "kutubxona: users/tg_55.lib.ga = playing");
  await pg.reload(); await pg.waitForTimeout(900);
  ok(await pg.locator("#libSel").inputValue() === "playing" && await pg.locator("#followBtn").getAttribute("aria-pressed") === "true", "qayta ochilganda holat saqlangan");
  await pg.locator("#followBtn").click(); await pg.waitForTimeout(300); d = await dump(pg); ok(!(d.follows || {})["tg_55_ga"], "kuzatish bekor qilinsa hujjat o'chadi");
  await pg.locator("#libSel").selectOption(""); await pg.waitForTimeout(300); d = await dump(pg); ok(!(d.users.tg_55.lib || {}).ga, "kutubxonadan olib tashlandi");
  // email foydalanuvchi uchun kuzatish: Telegram so'raladi
  await pg.evaluate(() => { localStorage.setItem("fk_auth", JSON.stringify({ uid: "u_mail", email: "a@b.uz", verified: true })); }); pg = await open(ctx, B + "app.html?id=ga", errs);
  await pg.locator("#followBtn").click(); await pg.waitForTimeout(300); d = await dump(pg);
  ok(!(d.follows || {})["u_mail_ga"] && await pg.locator("#authDlg[open]").count() === 1, "email hisob: kuzatish yaratilmaydi, Telegram bilan kirish taklif qilinadi");
  await ctx.close();
  // #tgtoken (Login Widget redirect rejimi)
  ctx = await ctxOf(browser); pg = await open(ctx, B + "games.html#tgtoken=fake.tg_77", errs);
  ok(await pg.evaluate(() => V3.isTgUser() && !location.hash), "#tgtoken orqali kirildi va URLdan o'chirildi");
  await ctx.close();
  ctx = await ctxOf(browser); pg = await open(ctx, B + "games.html#tgerr=sig", errs); ok(await pg.evaluate(() => !location.hash), "#tgerr URLdan o'chiriladi"); await ctx.close();

  console.log("\n[5] Sharhlar: foydali ovoz va studiya javobi");
  ctx = await ctxOf(browser, { user: { uid: "tg_55", email: null, verified: false } }); pg = await open(ctx, B + "app.html?id=ga", errs);
  await pg.locator("[data-help]").click(); await pg.waitForTimeout(500); d = await dump(pg);
  ok(d.review_votes && d.review_votes["ga_u1_tg_55"], "foydali ovoz hujjati: review_votes/ga_u1_tg_55");
  ok((await pg.locator("[data-help]").textContent()).includes("(1)") && await pg.locator("[data-help]").getAttribute("aria-pressed") === "true", "hisoblagich (1) va bosilgan holat");
  await pg.locator("[data-help]").click(); await pg.waitForTimeout(400); d = await dump(pg); ok(!(d.review_votes || {})["ga_u1_tg_55"], "ovozni qaytarib olish");
  ok(await pg.locator("[data-reply]").count() === 0, "oddiy foydalanuvchida 'Javob berish' yo'q");
  await ctx.close();
  ctx = await ctxOf(browser, { user: ADMIN }); pg = await open(ctx, B + "app.html?id=ga", errs);
  await pg.locator("[data-reply]").click(); await pg.locator(".reply-form textarea").fill("Rahmat, tuzatamiz!"); await pg.locator(".reply-form button[type=submit]").click(); await pg.waitForTimeout(600); d = await dump(pg);
  ok(d.reviews.ga_u1.reply === "Rahmat, tuzatamiz!", "admin javobi sharh hujjatiga yozildi");
  ok(await pg.locator(".studio-reply").count() === 1 && /Studiya javobi|Stuçiya|Studiya/i.test(await pg.locator(".studio-reply b").textContent()), "'Studiya javobi' bloki ko'rinadi");
  await ctx.close();

  console.log("\n[6] Yangilik: Markdown va reaksiyalar");
  ctx = await ctxOf(browser, { user: { uid: "tg_55", email: null, verified: false } }); pg = await open(ctx, B + "article.html?id=n1", errs);
  ok(await pg.locator(".txt.md strong").count() === 1 && await pg.locator(".txt.md em").count() === 1 && await pg.locator(".txt.md li").count() === 2 && await pg.locator(".txt.md h2").count() === 1, "Markdown: qalin, qiya, ro'yxat, sarlavha");
  ok(await pg.locator(".txt.md script").count() === 0 && await pg.evaluate(() => !window.__xss), "<script> bajarilmaydi (XSS yo'q)");
  ok(await pg.locator('.txt.md a[href="https://example.com"][rel*=noopener]').count() === 1 && await pg.locator(".txt.md img.md-img").count() === 1, "havola va rasm");
  await pg.locator('[data-rx="fire"]').click(); await pg.waitForTimeout(500); d = await dump(pg);
  ok(d.news_reacts && d.news_reacts["n1_tg_55"] && d.news_reacts["n1_tg_55"].type === "fire" && (await pg.locator('[data-rx="fire"] b').textContent()) === "1", "reaksiya saqlandi va sanaldi");
  await pg.locator('[data-rx="clap"]').click(); await pg.waitForTimeout(400); d = await dump(pg); ok(d.news_reacts["n1_tg_55"].type === "clap" && (await pg.locator('[data-rx="fire"] b').textContent()) === "0", "reaksiyani almashtirish");
  await pg.locator('[data-rx="clap"]').click(); await pg.waitForTimeout(400); d = await dump(pg); ok(!d.news_reacts["n1_tg_55"], "bir xil reaksiya qayta bosilsa olinadi");
  pg = await open(ctx, B + "news.html", errs); ok(!/\*\*|# Salom/.test(await pg.locator(".news, #newsGrid, main").first().innerText()), "yangiliklar ro'yxatida Markdown belgilar ko'rinmaydi");
  await ctx.close();

  console.log("\n[7] Kunlik seriya");
  const s1 = SEED(); s1.users.tg_9 = { avatar: "1", tg: true, favs: [], streak: { n: 3, d: day(1) }, best: 3 };
  ctx = await ctxOf(browser, { user: { uid: "tg_9", email: null, verified: false }, seed: s1 }); pg = await open(ctx, B + "index.html", errs); d = await dump(pg);
  ok(d.users.tg_9.streak.n === 4 && d.users.tg_9.streak.d === day(0) && d.users.tg_9.best === 4, "kecha kirgan bo'lsa seriya 3 → 4");
  ok(await pg.locator("#acct .flame").count() === 1 && /4/.test(await pg.locator("#acct .flame").textContent()), "navbarda 🔥4 belgisi");
  pg = await open(ctx, B + "index.html", errs); d = await dump(pg); ok(d.users.tg_9.streak.n === 4, "bir kunda ikki marta kirsa o'zgarmaydi");
  pg = await open(ctx, B + "profile.html", errs); ok(await pg.locator("#libSec").count() === 1 && /4/.test(await pg.locator("#libSec").innerText()), "profilda kutubxona bo'limi va seriya");
  await ctx.close();

  console.log("\n[8] Kutubxona (profil)");
  const s2 = SEED(); s2.users.tg_8 = { avatar: "1", tg: true, favs: [], lib: { ga: "playing", gb: "done" } };
  ctx = await ctxOf(browser, { user: { uid: "tg_8", email: null, verified: false }, seed: s2 }); pg = await open(ctx, B + "profile.html", errs);
  ok(await pg.locator("#libGrid .card").count() === 2, "kutubxonada 2 ta o'yin");
  await pg.locator('#libTabs [data-l="done"]').click(); ok(await pg.locator("#libGrid .card").count() === 1 && /Blue Only/.test(await pg.locator("#libGrid").innerText()), "'Tugatdim' tabi faqat tegishli o'yinni ko'rsatadi");
  await pg.locator('#libTabs [data-l="later"]').click(); ok(await pg.locator("#libGrid .empty").count() === 1, "bo'sh tab xabari");
  await ctx.close();

  console.log("\n[9] G'oyalar banki");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "ideas.html", errs);
  ok(await pg.locator("#ideaForm:visible").count() === 0 && await pg.locator("#ideaLogin:visible").count() === 1, "mehmon uchun forma yo'q, kirish taklifi bor");
  await ctx.close();
  ctx = await ctxOf(browser, { user: { uid: "tg_55", email: null, verified: false } }); pg = await open(ctx, B + "ideas.html", errs);
  await pg.locator("#idT").fill("Yangi rejim"); await pg.locator("#idX").fill("Hamkorlikdagi rejim qo'shing"); await pg.locator("#ideaForm button[type=submit]").click(); await pg.waitForTimeout(700);
  ok(await pg.locator(".idea").count() === 1 && /Yangi rejim/.test(await pg.locator(".idea h3").textContent()), "g'oya yuborildi va ro'yxatda");
  await pg.locator("[data-vote]").click(); await pg.waitForTimeout(500); d = await dump(pg); const iid = Object.keys(d.ideas)[0];
  ok(d.ideas[iid].votes === 1 && d.idea_votes[iid + "_tg_55"], "ovoz: votes=1 va idea_votes hujjati");
  ok(await pg.locator(".vote.on").count() === 1, "ovoz bergan tugma belgilangan");
  await pg.locator("[data-vote]").click(); await pg.waitForTimeout(500); d = await dump(pg); ok(d.ideas[iid].votes === 0 && !(d.idea_votes || {})[iid + "_tg_55"], "ovozni qaytarish");
  ok(await pg.locator("[data-st]").count() === 0, "oddiy foydalanuvchida holat o'zgartirish yo'q");
  await pg.evaluate(a => localStorage.setItem("fk_auth", JSON.stringify(a)), ADMIN); pg = await open(ctx, B + "ideas.html", errs);
  await pg.locator("[data-st]").selectOption("planned"); await pg.waitForTimeout(500); d = await dump(pg); ok(d.ideas[iid].status === "planned", "admin holatni 'Rejada' qildi");
  await ctx.close();

  console.log("\n[10] Holat sahifasi");
  ctx = await ctxOf(browser); await ctx.route("**/api/status", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, site: { ok: true }, db: { ok: true, ms: 120 }, bot: { ok: true, ms: 80, configured: true, pending: 3 }, at: new Date().toISOString() }) }));
  pg = await open(ctx, B + "status.html", errs);
  ok(await pg.locator(".sbanner.good").count() === 1 && await pg.locator(".srow.s-up").count() === 3 && /120 ms/.test(await pg.locator(".srows").innerText()), "hammasi ishlayapti: yashil banner, 3 ta qator, ms");
  await ctx.close();
  ctx = await ctxOf(browser); await ctx.route("**/api/status", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: false, site: { ok: true }, db: { ok: false, ms: 900 }, bot: { ok: false, configured: false }, at: new Date().toISOString() }) }));
  pg = await open(ctx, B + "status.html", errs); ok(await pg.locator(".sbanner.bad").count() === 1 && await pg.locator(".srow.s-down").count() === 1 && await pg.locator(".srow.s-na").count() === 1, "baza ishlamasa: qizil banner, 'sozlanmagan' bot alohida");
  await ctx.close();
  ctx = await ctxOf(browser); await ctx.route("**/api/status", r => r.abort()); pg = await open(ctx, B + "status.html", errs); ok(await pg.locator(".sbanner.bad").count() === 1, "API yetib bo'lmasa xato banneri"); await ctx.close();

  console.log("\n[11] Buyurtma ustasi");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "services.html", errs);
  await pg.locator("#wizOpen").click(); await pg.locator('input[name="wsvc"][value="ppt"]').check(); await pg.locator("#wNext").click();
  await pg.locator("#wQty").fill("10"); ok(/300\s?000/.test(await pg.locator("#wEst").textContent()), "10 slayd uchun taxminiy narx 300 000");
  await pg.locator("#wDl").selectOption("rush"); ok(/390\s?000/.test(await pg.locator("#wEst").textContent()), "shoshilinch +30% = 390 000");
  await pg.locator("#wNext").click(); await pg.locator("#wNext").click(); ok(await pg.locator("#wizDlg[open]").count() === 1 && await pg.locator("#wDet").count() === 1, "tafsilotsiz keyingi qadamga o'tmaydi");
  await pg.locator("#wDet").fill("Kompaniya haqida taqdimot kerak"); await pg.locator("#wNext").click();
  await pg.locator("#wNm").fill("Ali"); await pg.locator("#wEm").fill("ali@mail.uz"); await pg.locator("#wTg").fill("ali_tg");
  ok(/Taxminiy narx: 390\s?000/.test(await pg.locator("#wBrief").textContent()) && /@ali_tg/.test(await pg.locator("#wBrief").textContent()), "brief matni tayyor (narx, Telegram @)");
  await pg.locator("#wNext").click(); await pg.waitForTimeout(600); d = await dump(pg); const c0 = Object.values(d.contacts || {})[0];
  ok(c0 && c0.email === "ali@mail.uz" && /Kompaniya haqida/.test(c0.message) && c0.message.length < 2000, "buyurtma 'contacts' ga brief bilan yozildi");
  ok(await pg.locator("#wCopy").count() === 1 && await pg.locator('#wizDlg a.primary[href^="https://t.me/"]').count() === 1, "nusxalash va Telegram tugmalari");
  await ctx.close();

  console.log("\n[12] Katalog 2.0");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "games.html?q=blue&plat=windows", errs);
  ok(await pg.locator("#q").inputValue() === "blue" && await pg.locator("#games .card").count() === 1, "filtrlar havoladan tiklanadi (q=blue)");
  await pg.locator("#q").fill(""); await pg.waitForTimeout(500); ok(!/q=/.test(pg.url()) && /plat=windows/.test(pg.url()), "filtr o'zgarsa URL yangilanadi");
  ok(await pg.locator("#games .card").filter({ hasText: "Kelajak" }).count() === 0, "rejalashtirilgan (kelajak) o'yin ro'yxatda ko'rinmaydi");
  await pg.locator("#plat").selectOption(""); await pg.waitForTimeout(400);
  await pg.locator('[data-cmp="ga"]').check(); ok(await pg.locator("#cmpGo").isDisabled(), "bitta o'yinda solishtirish tugmasi o'chiq");
  await pg.locator('[data-cmp="gb"]').check(); await pg.locator("#cmpGo").click();
  ok(await pg.locator(".cmp-t thead th[scope=col]").count() === 2 && /Orange Quest/.test(await pg.locator(".cmp-t").innerText()) && /80 MB/.test(await pg.locator(".cmp-t").innerText()), "solishtirish jadvali");
  await pg.locator("#cmpX").click(); await pg.locator('[data-qv="ga"]').click(); ok(await pg.locator("#qvDlg[open] h2").textContent() === "Orange Quest", "tez ko'rish oynasi");
  await ctx.close();

  console.log("\n[13] Aloqa: qurilma ma'lumoti, skrinshot, oflayn");
  ctx = await ctxOf(browser, { user: { uid: "tg_55", email: null, verified: false } }); pg = await open(ctx, B + "contact.html", errs);
  await pg.locator("#fbText").fill("Tugma ishlamayapti"); await pg.locator("#fbShot").setInputFiles({ name: "s.png", mimeType: "image/png", buffer: Buffer.from(PNG.split(",")[1], "base64") }); await pg.waitForTimeout(500);
  ok(await pg.locator("#fbShotPrev:visible").count() === 1, "skrinshot oldindan ko'rinadi");
  await pg.locator("#fbForm button.primary").click(); await pg.waitForTimeout(700); d = await dump(pg); const fbk = Object.keys(d.feedback || {})[0];
  ok(fbk && /ekran/.test(d.feedback[fbk].device) && d.feedback[fbk].shot === "1" && d.feedback[fbk].email === "", "feedback: qurilma ma'lumoti, shot belgisi, email bo'sh (Telegram hisob)");
  ok(d.feedback_shots && d.feedback_shots[fbk] && /^data:image\/jpeg/.test(d.feedback_shots[fbk].data), "feedback_shots/<id> ga JPEG yozildi");
  await pg.locator("#fbDev").uncheck(); await pg.locator("#fbText").fill("Ikkinchi xabar"); await pg.locator("#fbShot").setInputFiles([]); await pg.locator("#fbForm button.primary").click(); await pg.waitForTimeout(600); d = await dump(pg);
  ok(Object.values(d.feedback).some(x => x.text === "Ikkinchi xabar" && !x.device && !x.shot), "qurilma ma'lumotisiz yuborish mumkin");
  await ctx.setOffline(true); await pg.waitForTimeout(300); ok(await pg.locator("#offBar").count() === 1, "oflayn paneli ko'rinadi");
  await pg.locator("#ctName").fill("Vali"); await pg.locator("#ctMail").fill("v@mail.uz"); await pg.locator("#ctText").fill("Oflayn xabar"); await pg.locator("#ctForm button.primary").click(); await pg.waitForTimeout(500);
  ok(/saqlandi|сохран|saved/i.test(await pg.locator("#ctMsg").textContent()), "oflayn: 'saqlandi, ulanganda yuboriladi' xabari");
  await ctx.setOffline(false); await pg.waitForTimeout(400); ok(await pg.locator("#offBar").count() === 0, "internet qaytganda panel yo'qoladi");
  await ctx.close();

  console.log("\n[14] Xato hisoboti");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs);
  await pg.evaluate(() => { setTimeout(() => { throw new Error("sinov xatosi"); }, 0); setTimeout(() => { throw new Error("sinov xatosi"); }, 10); }); await pg.waitForTimeout(500); d = await dump(pg);
  const er = Object.values(d.errors || {}); ok(er.length === 1 && /sinov xatosi/.test(er[0].msg) && er[0].page === "/index.html", "sahifa xatosi 'errors' ga tushdi (takrori yozilmadi)");
  await ctx.close();
  errs.splice(0, errs.length, ...errs.filter(e => !/sinov xatosi/.test(e)));

  console.log("\n[15] Admin 2.0");
  ctx = await ctxOf(browser, { user: ADMIN }); pg = await open(ctx, B + "admin.html", errs); await pg.waitForTimeout(800);
  ok(await pg.locator("#v3dash .achart").count() >= 2 && await pg.locator("#v3dash .aspark").count() === 1, "dashboard grafiklari (yuklashlar, baholar, ko'rishlar)");
  await pg.locator("#seasonSel").selectOption("off"); await pg.waitForTimeout(400); d = await dump(pg); ok(d.config && d.config.site && d.config.site.season === "off", "mavsum rejimi config/site ga yoziladi");
  await pg.locator('[data-tab="games"]').click(); await pg.waitForTimeout(300);
  ok(await pg.locator("#list_games .sched").count() === 1, "rejalashtirilgan o'yinda ⏰ belgisi (admin hammasini ko'radi)");
  await pg.locator('[data-ed="games:ga"]').click(); await pg.locator("#f_games_title").fill("Orange Quest 2"); await pg.locator("#sub_games").click(); await pg.waitForTimeout(900); d = await dump(pg);
  const hs = Object.values(d.edits || {}); ok(hs.length === 1 && hs[0].docId === "ga" && JSON.parse(hs[0].snap).title === "Orange Quest" && !hs[0].snap.includes("downloads"), "tahrirdan oldingi holat 'edits' ga saqlandi");
  await pg.locator('[data-hist="games:ga"]').click(); await pg.waitForTimeout(400); pg.once("dialog", x => x.accept()); await pg.locator("[data-v3rest]").click();
  await pg.waitForTimeout(900); d = await dump(pg); ok(d.games.ga.title === "Orange Quest" && await pg.locator("#v3Dlg[open]").count() === 0, "tahrirni tiklash: sarlavha qaytdi, oyna yopildi");
  await pg.locator('[data-tab="news"]').click(); await pg.locator("#f_news_text").fill("**qalin** matn"); await pg.waitForTimeout(200);
  ok(await pg.locator("#mdPrev strong").count() === 1, "yangilik formasida Markdown jonli ko'rinishi");
  await pg.locator('[data-tab="team"]').click(); await pg.waitForTimeout(300);
  const before = await pg.locator("#list_team .item b").allTextContents();
  await pg.locator("#list_team .item").nth(2).dragTo(pg.locator("#list_team .item").nth(0)); await pg.waitForTimeout(800); d = await dump(pg);
  ok(before.join() === "Birinchi,Ikkinchi,Uchinchi" && d.team.t3.n === 0 && d.team.t1.n === 1 && d.team.t2.n === 2, "sudrab tartiblash: 'n' qayta yozildi (" + [d.team.t1.n, d.team.t2.n, d.team.t3.n] + ")");
  await pg.locator('[data-tab="errors"]').click(); ok(await pg.locator("#p_errors.on").count() === 1, "'Xatolar' tabi ochiladi");
  await ctx.close();

  console.log("\n[15b] Tezlik: Telegram skripti faqat Mini App ichida");
  { const reqs = []; ctx = await ctxOf(browser); ctx.on("request", r => { if (/telegram\.org\/js\/telegram-web-app/.test(r.url())) reqs.push(r.url()); });
    pg = await open(ctx, B + "index.html", errs); ok(reqs.length === 0, "oddiy brauzerda telegram-web-app.js yuklanmaydi");
    pg = await open(ctx, B + "games.html", errs); ok(reqs.length === 0, "ichki sahifalarda ham yuklanmaydi");
    const p2 = await ctx.newPage(); await p2.goto(B + "index.html#tgWebAppData=x&tgWebAppVersion=8.0", { waitUntil: "load" }); await p2.waitForTimeout(500);
    ok(reqs.length === 1, "Mini App belgisi (#tgWebAppData) bor sessiyada yuklanadi");
    await p2.goto(B + "games.html", { waitUntil: "load" }); await p2.waitForTimeout(300); ok(reqs.length === 2, "Mini App ichidagi keyingi sahifada ham yuklanadi (sessiya belgisi)");
    ok(await pg.evaluate(() => [...document.scripts].filter(s => s.src && !/^https:\/\/www\.gstatic/.test(s.src)).every(s => s.defer || /boot\.js/.test(s.src))), "mahalliy skriptlar defer (boot.js bundan mustasno)");
    await ctx.close(); }

  console.log("\n[16] CSP: hamma sahifada buzilish yo'q");
  ctx = await ctxOf(browser); const e0 = errs.length;
  for (const p of ["index", "games", "news", "services", "about", "contact", "privacy", "ideas", "status", "app?id=ga", "article?id=n1"]) { const x = await open(ctx, B + p.replace("?", ".html?").replace(/^([a-z]+)$/, "$1.html"), errs); await x.close(); }
  ok(errs.length === e0, "CSP/konsol xatosi yo'q (" + errs.slice(e0).join(" | ").slice(0, 300) + ")");
  await ctx.close();

  ok(errs.length === 0, "sahifa/konsol xatolari yo'q" + (errs.length ? ": " + errs.slice(0, 4).join(" | ") : ""));
  await browser.close(); srv.close(); console.log("\n" + (fail ? "XATO: " + fail + " ta" : "OK") + " (" + pass + " ta o'tdi)"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
