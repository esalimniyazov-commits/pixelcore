// Splash, piksel-parda, parallaks fon, kun vaqti nuri va ovoz: node tests/fx2.e2e.js  (Playwright + soxta Firebase; internet shart emas)
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/home/claude/.npm-global/lib/node_modules/playwright")); }
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), FAKE = fs.readFileSync(path.join(__dirname, "fake-firebase.js"), "utf8");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { "Content-Type": "text/html" }); return r.end(fs.readFileSync(path.join(root, "404.html"))); }
  r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f));
});
const now = Date.now(), TS = d => ({ __ts: now - d * 864e5 });
const SEED = { games: { g1: { title: "MindIQ", desc: "d", genre: "Puzzle", status: "Chiqarilgan", links: { android: "https://example.com/a.apk" }, created: TS(5) } }, news: {} };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log("  ✓", m); } else { fail++; console.log("  ✗ FAIL:", m); } };
const FAKE_AUDIO = () => { window.__osc = []; window.__ctxN = 0; window.AudioContext = class { constructor() { window.__ctxN++; this.currentTime = 0; this.state = "running"; this.destination = {}; } resume() {} createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } createOscillator() { const o = { type: "", frequency: { value: 0 }, connect() {}, start() { window.__osc.push([o.type, o.frequency.value]); }, stop() {} }; return o; } }; };
async function ctxOf(b, o = {}, lang = "uz") {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", timezoneId: "Asia/Tashkent" }, o));
  await ctx.route(/gstatic\.com\/firebasejs/, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/gstatic\.com\/firebasejs.*app-compat/, r => r.fulfill({ contentType: "text/javascript", body: FAKE }));
  await ctx.route(/telegram\.org\/js\/telegram-web-app\.js/, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|youtube-nocookie|example\.com/, r => r.fulfill({ status: 200, contentType: "text/html", body: "" }));
  await ctx.addInitScript(([l, seed]) => { if (!sessionStorage.getItem("__init")) { sessionStorage.setItem("__init", "1"); } localStorage.setItem("lang", l); localStorage.setItem("pc-consent", JSON.stringify({ stat: false })); localStorage.setItem("pc-ny", "off"); window.__SEED = seed; }, [lang, SEED]);
  await ctx.addInitScript(FAKE_AUDIO);
  return ctx;
}
async function open(ctx, url, errs, wait = "domcontentloaded", settle = 0) {
  const page = await ctx.newPage();
  page.on("pageerror", e => { if (/ViewTransition/.test(e.message)) return; errs.push("pageerror: " + e.message); });
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|net::/.test(m.text())) errs.push("console: " + m.text()); });
  await page.goto(url, { waitUntil: wait }); if (settle) await page.waitForTimeout(settle); return page;
}
const cls = (p, c) => p.evaluate(c => document.documentElement.classList.contains(c), c);
(async () => {
  await new Promise(r => srv.listen(4185, r)); const B = "http://localhost:4185/"; const browser = await chromium.launch(); const errs = [];

  console.log("\n[1] Piksel-splash: sessiyada bir marta");
  let ctx = await ctxOf(browser); let pg = await open(ctx, B + "index.html", errs);
  ok(await cls(pg, "sp"), "birinchi sahifada html.sp");
  ok(await pg.evaluate(() => { const s = getComputedStyle(document.documentElement, "::before"); return s.position === "fixed" && s.pointerEvents === "none" && s.content !== "none" && parseInt(s.zIndex) >= 3000; }), "qoplama: fixed, bosishlarga xalaqit bermaydi, hamma narsa ustida");
  ok(await pg.locator("link#fxTrans").count() === 1 && await pg.evaluate(() => sessionStorage.getItem("pc-sp")) === "1", "fx-trans.css yuklandi, sessiya belgisi qo'yildi");
  await pg.waitForTimeout(1900);
  ok(await pg.evaluate(() => { const s = getComputedStyle(document.documentElement, "::before"); return s.opacity === "0" && s.visibility === "hidden"; }), "~1.4 soniyadan keyin qoplama yo'qoladi");
  ok(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, "gorizontal scroll yo'q");
  await pg.goto(B + "games.html"); await pg.waitForTimeout(300);
  ok(!(await cls(pg, "sp")) && !(await cls(pg, "tr-in")), "xuddi shu sessiyada ikkinchi sahifada splash yo'q");
  await ctx.close();
  ctx = await ctxOf(browser, { reducedMotion: "reduce" }); pg = await open(ctx, B + "index.html", errs);
  ok(!(await cls(pg, "sp")) && await pg.locator("link#fxTrans").count() === 0, "reduced-motion: splash ham, CSS yuklanishi ham yo'q"); await ctx.close();
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html#tgWebAppData=abc", errs);
  ok(!(await cls(pg, "sp")) && await pg.evaluate(() => sessionStorage.getItem("pc-tg")) === "1", "Telegram Mini App: splash yo'q, sessiya belgilandi");
  await pg.goto(B + "games.html"); await pg.waitForTimeout(500); ok(!(await cls(pg, "sp")), "Mini App ichida keyingi sahifada (hash'siz) ham splash yo'q");
  await pg.click('a[href="index.html"]'); await pg.waitForTimeout(80); ok(!(await cls(pg, "tr-out")), "Mini App: piksel-parda ishlamaydi (havola darhol ochiladi)"); await ctx.close();
  ctx = await ctxOf(browser); pg = await open(ctx, B + "admin.html", errs); ok(!(await cls(pg, "sp")), "admin.html: splash yo'q"); await ctx.close();

  console.log("\n[2] Piksel-parda: sahifa o'tishi");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs, "load", 1900);
  await pg.click('.hero a[href="games.html"]'); await pg.waitForTimeout(60);
  ok(await cls(pg, "tr-out") && await pg.evaluate(() => getComputedStyle(document.documentElement, "::after").content !== "none"), "havola bosilganda html.tr-out (parda yopiladi)");
  ok(pg.url().endsWith("index.html") || pg.url().endsWith("/"), "navigatsiya ~300 ms kechikadi");
  await pg.waitForURL(/games\.html/, { waitUntil: "commit" });
  const trIn = await pg.waitForFunction(() => document.documentElement.classList.contains("tr-in"), null, { timeout: 800 }).then(() => true).catch(() => false);
  ok(trIn && await pg.locator("link#fxTrans").count() === 1, "yangi sahifa birinchi chizilishdayoq html.tr-in (miltillash yo'q)");
  await pg.waitForTimeout(1300);
  ok(await pg.evaluate(() => getComputedStyle(document.documentElement, "::after").visibility) === "hidden" && await pg.evaluate(() => sessionStorage.getItem("pc-tr")) === null, "parda ochilib bo'ldi, belgi tozalandi");
  ok(!(await cls(pg, "sp")), "o'tishdan keyin splash takrorlanmaydi");
  await pg.waitForTimeout(100);
  await pg.keyboard.press("g"); await pg.keyboard.press("n"); await pg.waitForTimeout(60);
  ok(await cls(pg, "tr-out"), "G+N yorlig'i ham parda bilan o'tadi"); await pg.waitForURL(/news\.html/, { waitUntil: "commit" });
  await pg.waitForTimeout(1300);
  // parda ishlamasligi kerak bo'lgan havolalar
  const skip = await pg.evaluate(() => {
    const mk = (h, a) => { const e = document.createElement("a"); e.href = h; e.textContent = "x"; Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); e.style.cssText = "position:fixed;left:5px;top:5px;z-index:9999;background:#fff;color:#000;padding:8px"; document.body.appendChild(e); return e; };
    return [mk("games.html", { target: "_blank" }), mk("#top"), mk("blob:x", { download: "a.txt" }), mk("games.html", { "data-link": "telegram" }), mk("https://example.com/x", { target: "_blank" })].length;
  });
  const anchors = pg.locator("a[style*='z-index: 9999']");
  for (let i = 0; i < skip; i++) { const popup = pg.context().waitForEvent("page", { timeout: 600 }).then(p => p.close()).catch(() => 0); await anchors.nth(i).click({ force: true }); await popup; await pg.waitForTimeout(80); if (await cls(pg, "tr-out")) break; }
  ok(!(await cls(pg, "tr-out")) && pg.url().endsWith("news.html"), "target=_blank, #havola, download, data-link, tashqi sayt: parda ishlamaydi");
  await anchors.first().click({ modifiers: ["Control"], force: true }).catch(() => 0); await pg.waitForTimeout(100); ok(!(await cls(pg, "tr-out")), "Ctrl+bosish: parda yo'q");
  for (const p of pg.context().pages()) if (p !== pg) await p.close();
  await pg.evaluate(() => sessionStorage.setItem("pc-tr", String(Date.now() - 10000))); await pg.reload(); ok(!(await cls(pg, "tr-in")), "eskirgan (10 s) belgi hisobga olinmaydi"); await ctx.close();
  ctx = await ctxOf(browser, { reducedMotion: "reduce" }); pg = await open(ctx, B + "index.html", errs, "load", 300);
  await pg.click('.hero a[href="games.html"]'); await pg.waitForURL(/games\.html/, { timeout: 1500, waitUntil: "commit" }); ok(!(await cls(pg, "tr-in")), "reduced-motion: havola darhol ochiladi, parda yo'q"); await ctx.close();

  console.log("\n[3] Parallaks piksel fon (bosh sahifa)");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs, "load", 1800);
  ok(await pg.locator(".hero .fx-par > div").count() === 3, "3 qatlam");
  const shadows = await pg.locator(".fx-par i").evaluateAll(a => a.map(e => (e.style.boxShadow.match(/rgba?\(/g) || []).length)); ok(shadows[0] >= 30 && shadows[1] >= 12 && shadows[2] >= 8, "yulduzlar, uchqunlar, bulutlar chizilgan (" + shadows.join(", ") + ")");
  ok(await pg.evaluate(() => { const b = document.querySelector(".fx-par"), h = document.querySelector(".hero"); return getComputedStyle(b).pointerEvents === "none" && getComputedStyle(b).zIndex === "-1" && getComputedStyle(h).isolation === "isolate"; }), "fon kontent ortida (z-index -1, isolation), bosishga xalaqit bermaydi");
  const tr0 = await pg.locator(".fx-par .l3").evaluate(e => e.style.transform);
  await pg.mouse.move(1200, 700, { steps: 5 }); await pg.waitForTimeout(700); const tr1 = await pg.locator(".fx-par .l3").evaluate(e => e.style.transform);
  const num = s => (/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/.exec(s) || [0, 0, 0]).slice(1).map(Number);
  ok(num(tr1)[0] > num(tr0)[0] + 5 && num(tr1)[1] > num(tr0)[1] + 5, "kursor o'ngga-pastga ketsa, yaqin qatlam siljiydi (" + tr0 + " → " + tr1 + ")");
  const n1 = num(await pg.locator(".fx-par .l1").evaluate(e => e.style.transform)), n3 = num(tr1); ok(Math.abs(n3[0]) > Math.abs(n1[0]) * 2, "yaqin qatlam uzoqdagiga qaraganda ko'proq siljiydi (parallaks): " + n3[0] + " vs " + n1[0]);
  await pg.evaluate(() => scrollTo(0, 400)); await pg.waitForTimeout(500); const sy = num(await pg.locator(".fx-par .l3").evaluate(e => e.style.transform))[1]; ok(sy < num(tr1)[1] - 40, "scroll'da qatlamlar boshqa tezlikda siljiydi (y " + sy.toFixed(0) + ")");
  ok(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, "gorizontal scroll yo'q"); await pg.evaluate(() => scrollTo(0, 0));
  await pg.goto(B + "games.html"); await pg.waitForTimeout(400); ok(await pg.locator(".fx-par").count() === 0, "boshqa sahifalarda yo'q"); await ctx.close();
  ctx = await ctxOf(browser, { reducedMotion: "reduce" }); pg = await open(ctx, B + "index.html", errs, "load", 600); ok(await pg.locator(".fx-par").count() === 0, "reduced-motion: yo'q"); await ctx.close();
  ctx = await ctxOf(browser, { viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }); pg = await open(ctx, B + "index.html", errs, "load", 1800);
  ok(await pg.locator(".fx-par").count() === 1 && await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, "mobil: bor va scroll yo'q");
  const msh = await pg.locator(".fx-par .l1").evaluate(e => (e.firstChild.style.boxShadow.match(/rgba?\(/g) || []).length); ok(msh >= 30 && msh <= 40, "mobil: yengilroq (yulduzlar " + msh + " ta)"); await ctx.close();

  console.log("\n[4] Kun vaqtiga qarab fon nuri");
  const T = (h, m = 0) => new Date(`2026-12-03T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:00`);
  for (const [h, m, want] of [[6, 30, "dawn"], [12, 0, "day"], [18, 30, "dusk"], [23, 0, "night"], [4, 59, "night"], [5, 0, "dawn"], [21, 0, "night"]]) {
    ctx = await ctxOf(browser); pg = await ctx.newPage(); await pg.clock.install({ time: T(h, m) }); await pg.goto(B + "games.html"); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => document.documentElement.dataset.tod) === want, String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + " → " + want); await ctx.close();
  }
  ctx = await ctxOf(browser); pg = await ctx.newPage(); await pg.clock.install({ time: T(7, 59) }); await pg.goto(B + "games.html"); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => document.documentElement.dataset.tod) === "dawn", "07:59 — tong");
  await pg.clock.runFor(6 * 60 * 1000); ok(await pg.evaluate(() => document.documentElement.dataset.tod) === "day", "sahifa ochiq turganda 5 daqiqalik tekshiruv fazani almashtiradi (08:05 — kun)");
  const el = await pg.evaluate(() => { const e = document.getElementById("fxTod"), s = getComputedStyle(e); return [s.position, s.zIndex, s.pointerEvents, s.backgroundImage.includes("radial-gradient"), e.getAttribute("aria-hidden")]; });
  ok(el.join() === "fixed,-1,none,true,true", "#fxTod: fixed, orqada, bosishga xalaqit bermaydi, aria-hidden (" + el.join() + ")");
  const c1 = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--td1").trim());
  await pg.goto(B + "games.html?tod=night"); await pg.waitForTimeout(200); const c2 = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--td1").trim());
  ok(await pg.evaluate(() => document.documentElement.dataset.tod) === "night" && c1 !== c2, "?tod=night sinash uchun qo'lda tanlash (ranglar farq qiladi: " + c1 + " → " + c2 + ")"); await ctx.close();

  console.log("\n[5] 8-bit ovoz effektlari");
  ctx = await ctxOf(browser); pg = await open(ctx, B + "index.html", errs, "load", 1800);
  const btn = pg.locator("#sfxBtn"); ok((await btn.textContent()) === "Ovoz effektlari: öçiq" && await btn.getAttribute("aria-pressed") === "false", "sukut bo'yicha O'CHIQ: '" + await btn.textContent() + "'");
  await pg.locator(".hero .btn").first().dispatchEvent("pointerdown", { bubbles: true }); ok(await pg.evaluate(() => window.__osc.length) === 0 && await pg.evaluate(() => window.__ctxN) === 0, "o'chiq paytda tovush ham, AudioContext ham yaratilmaydi");
  await btn.click(); ok((await btn.textContent()) === "Ovoz effektlari: yoqiq" && await btn.getAttribute("aria-pressed") === "true" && await pg.evaluate(() => localStorage.getItem("pc-sfx")) === "on", "yoqilganda tugma va localStorage yangilanadi");
  ok(await pg.evaluate(() => window.__osc.map(o => o[1]).join()) === "523,659,784", "yoqilganda tasdiq melodiyasi (523, 659, 784 Hz)");
  await pg.evaluate(() => { window.__osc.length = 0; }); await pg.locator(".hero .btn").first().dispatchEvent("pointerdown", { bubbles: true });
  ok(await pg.evaluate(() => window.__osc.map(o => o.join(":")).join()) === "square:880,square:1320", "tugma bosilganda 'click' (880 + 1320 Hz)");
  await pg.goto(B + "games.html"); await pg.waitForTimeout(900);
  await pg.evaluate(() => { window.__osc.length = 0; }); await pg.locator("#games .fav").first().click(); ok(await pg.evaluate(() => window.__osc.map(o => o[1]).join()) === "523,659,784", "sevimliga qo'shilganda ko'tariluvchi melodiya");
  await pg.evaluate(() => { window.__osc.length = 0; }); await pg.locator("#games .fav").first().click(); ok(await pg.evaluate(() => window.__osc.map(o => o[1]).join()) === "784,587,392", "olib tashlaganda tushuvchi melodiya");
  await pg.evaluate(() => { window.__osc.length = 0; Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); }); await pg.locator(".hero, #games .btn").first().dispatchEvent("pointerdown", { bubbles: true });
  await pg.locator("#games .btn").first().dispatchEvent("pointerdown", { bubbles: true }); ok(await pg.evaluate(() => window.__osc.length) === 0, "yashirin (fon) varaqada tovush yo'q");
  await pg.evaluate(() => { delete document.hidden; window.__osc.length = 0; });
  await pg.click('a[href="index.html"].pill, a[href="index.html"]'); await pg.waitForTimeout(100); ok((await pg.evaluate(() => window.__osc.map(o => o[0]))).includes("triangle"), "sahifa o'tishida 'nav' tovushi (triangle)");
  await pg.waitForURL(/index\.html/, { waitUntil: "load" }); await pg.waitForTimeout(500);
  ok((await pg.locator("#sfxBtn").textContent()) === "Ovoz effektlari: yoqiq", "tanlov sahifalar orasida saqlanadi");
  await pg.locator("#sfxBtn").click(); await pg.evaluate(() => { window.__osc.length = 0; }); await pg.locator(".hero .btn").first().dispatchEvent("pointerdown", { bubbles: true });
  ok(await pg.evaluate(() => window.__osc.length) === 0 && await pg.evaluate(() => localStorage.getItem("pc-sfx")) === "off", "o'chirilgach jim"); await ctx.close();
  for (const [lang, on, off] of [["ru", "Звуковые эффекты: вкл.", "Звуковые эффекты: выкл."], ["en", "Sound effects: on", "Sound effects: off"]]) {
    ctx = await ctxOf(browser, {}, lang); pg = await open(ctx, B + "games.html", errs, "load", 500); const b2 = pg.locator("#sfxBtn"); const a = await b2.textContent(); await b2.click(); ok(a === off && (await b2.textContent()) === on, lang + ": '" + off + "' → '" + on + "'"); await ctx.close();
  }

  console.log("\n[6] Maxfiylik sahifasi va umumiy");
  for (const [lang, re] of [["uz", /ovoz effektlarini yoqiş tanlovingiz/], ["ru", /включение звуковых эффектов/], ["en", /turned sound effects on/]]) {
    ctx = await ctxOf(browser, {}, lang); pg = await open(ctx, B + "privacy.html", errs, "load", 400); ok(re.test(await pg.locator("body").textContent()), lang + ": maxfiylik sahifasida ovoz tanlovi va texnik belgi haqida jumla"); await ctx.close();
  }
  ok(errs.length === 0, "JS/konsol xatosi yo'q" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  console.log("\n" + (fail ? "XATO: " + fail : "OK") + " (" + pass + " ta o'tdi)"); await browser.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
