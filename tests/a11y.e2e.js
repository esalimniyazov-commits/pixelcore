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

const AUDIT = () => {
  const out = [], vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !e.closest("[hidden],[aria-hidden=true],dialog:not([open])"); };
  const name = e => (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") && [...e.getAttribute("aria-labelledby").split(" ")].map(i => (document.getElementById(i) || {}).textContent || "").join(" ")) || e.textContent || e.getAttribute("title") || (e.querySelector("img[alt]") || {}).alt || "").trim();
  const path = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : "");
  if (!document.documentElement.lang) out.push("html lang yo'q");
  const h1 = [...document.querySelectorAll("h1")].filter(vis).length; if (h1 !== 1) out.push("h1 soni: " + h1);
  const is404 = document.body.dataset.page === "404";
  (is404 ? ["main"] : ["main", "nav", "header", "footer"]).forEach(x => { if (!document.querySelector(x + ",[role=" + (x === "header" ? "banner" : x === "footer" ? "contentinfo" : x) + "]")) out.push("landmark yo'q: " + x); });
  if (!is404 && ![...document.querySelectorAll("a")].some(a => /#main/.test(a.getAttribute("href") || ""))) out.push("'asosiy kontentga o'tish' havolasi yo'q");
  document.querySelectorAll("img").forEach(i => { if (!i.hasAttribute("alt")) out.push("img alt yo'q: " + path(i)); });
  document.querySelectorAll("button,a[href],[role=button],[role=tab]").forEach(e => { if (vis(e) && !name(e)) out.push("nomsiz boshqaruv: " + path(e)); });
  document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea").forEach(e => { if (!vis(e)) return; const lab = e.id && document.querySelector('label[for="' + e.id + '"]'); if (!(lab || e.closest("label") || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby"))) out.push("yorliqsiz maydon: " + path(e)); });
  document.querySelectorAll("input[type=checkbox],input[type=radio]").forEach(e => { if (!e.closest("label") && !(e.id && document.querySelector('label[for="' + e.id + '"]')) && !e.getAttribute("aria-label")) out.push("yorliqsiz belgi: " + path(e)); });
  document.querySelectorAll("dialog").forEach(d => { if (!d.getAttribute("aria-label") && !d.getAttribute("aria-labelledby")) out.push("dialog nomsiz: " + path(d)); });
  const ids = {}; document.querySelectorAll("[id]").forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; }); Object.keys(ids).forEach(k => { if (ids[k] > 1) out.push("takroriy id: " + k); });
  document.querySelectorAll("[aria-labelledby],[aria-describedby]").forEach(e => { (e.getAttribute("aria-labelledby") || e.getAttribute("aria-describedby")).split(" ").forEach(i => { if (!document.getElementById(i)) out.push("aria havola buzuq: " + i); }); });
  // maqsad o'lchami (WCAG 2.2 — 2.5.8, kamida 24x24 px; matn ichidagi havolalar istisno)
  document.querySelectorAll("button,a[href],input,select,textarea,[role=tab]").forEach(e => { if (!vis(e) || e.closest("p,li,.md,small") && e.tagName === "A") return; if (e.type === "checkbox" || e.type === "radio") { const l = e.closest("label"); if (l) e = l; } const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 24) { if (!(e.tagName === "A" && getComputedStyle(e).display === "inline")) out.push("kichik maqsad " + Math.round(r.width) + "x" + Math.round(r.height) + ": " + path(e)); } });
  // kontrast
  const rgba = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] == null ? 1 : m[3] }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgOf = e => { let layers = [], x = e; while (x) { const cs = getComputedStyle(x); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c.a > 0) layers.push(c); if (c.a === 1) break; x = x.parentElement; } let base = { r: 8, g: 5, b: 15, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) { const c = layers[i]; base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a), a: 1 }; } return base; };
  const seen = {};
  document.querySelectorAll("body *").forEach(e => {
    if (!vis(e) || getComputedStyle(e).opacity < 0.5 || !/^(P|SPAN|A|LI|H1|H2|H3|H4|BUTTON|LABEL|SMALL|B|STRONG|TD|TH|DIV|SUMMARY|I|EM)$/.test(e.tagName)) return;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1); if (!own) return;
    const cs = getComputedStyle(e), fg = rgba(cs.color), bg = bgOf(e); if (!bg) return; const op = parseFloat(cs.opacity); const fa = fg.a * (isNaN(op) ? 1 : op);
    const mix = { r: fg.r * fa + bg.r * (1 - fa), g: fg.g * fa + bg.g * (1 - fa), b: fg.b * fa + bg.b * (1 - fa) };
    const L1 = lum(mix), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05), fs = parseFloat(cs.fontSize), big = fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight) >= 700);
    if (ratio < (big ? 3 : 4.5)) { const k = path(e) + "|" + cs.color + "|" + cs.backgroundColor; if (!seen[k]) { seen[k] = 1; out.push("kontrast " + ratio.toFixed(2) + " (" + cs.color + " / " + Math.round(bg.r) + "," + Math.round(bg.g) + "," + Math.round(bg.b) + "): " + path(e) + " «" + e.textContent.trim().slice(0, 30) + "»"); } }
  });
  return out;
};
(async () => {
  await new Promise(r => srv.listen(4192, r)); const B = "http://localhost:4192/", browser = await chromium.launch(); const errs = [];
  const pages = ["index", "games", "news", "services", "about", "contact", "privacy", "ideas", "status", "app?id=ga", "article?id=n1", "profile", "404x"];
  let bad = 0;
  for (const lang of ["uz", "ru", "en"]) for (const reduce of lang === "uz" ? [false, true] : [false]) {
    const ctx = await ctxOf(browser, { lang, user: { uid: "tg_55", email: null, verified: false }, reducedMotion: reduce ? "reduce" : "no-preference" });
    for (const p of pages) {
      const url = B + (p.includes("?") ? p.replace("?", ".html?") : p + ".html"); const pg = await open(ctx, url, errs); await pg.waitForTimeout(400);
      const r = await pg.evaluate(AUDIT); const label = lang + (reduce ? "/reduce" : "") + " " + p;
      if (r.length) { bad += r.length; console.log("\n" + label); r.forEach(x => console.log("   - " + x)); } else console.log("ok " + label);
      if (reduce && p === "index") { const anim = await pg.evaluate(() => [...document.querySelectorAll("*")].filter(e => { const cs = getComputedStyle(e); return cs.animationName !== "none" && parseFloat(cs.animationDuration) > 0.05 && cs.animationIterationCount === "infinite"; }).map(e => e.className || e.tagName).slice(0, 6)); if (anim.length) { bad++; console.log("   - reduced-motion: cheksiz animatsiya davom etmoqda: " + anim.join(", ")); } }
      await pg.close();
    }
    await ctx.close();
  }
  // klaviatura: Tab bilan fokus ko'rinishi va dialog ichida qolish
  const ctx = await ctxOf(browser); const pg = await open(ctx, B + "index.html", errs); await pg.keyboard.press("Tab");
  const fo = await pg.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e); return { tag: e.tagName, outline: cs.outlineStyle + " " + cs.outlineWidth, shadow: cs.boxShadow }; });
  console.log("\nfokus (1-Tab): " + JSON.stringify(fo)); if (/^none/.test(fo.outline) && fo.shadow === "none") { bad++; console.log("   - fokus ko'rinmaydi"); }
  await pg.locator("#srchBtn").click(); const inside = []; for (let i = 0; i < 6; i++) { await pg.keyboard.press("Tab"); inside.push(await pg.evaluate(() => !!document.activeElement.closest("dialog") || document.activeElement === document.body)); }
  if (inside.includes(false)) { bad++; console.log("   - dialogdan fokus chiqib ketdi"); } else console.log("ok: dialog fokusni ushlab turadi");
  await browser.close(); srv.close(); console.log("\nJami muammo: " + bad + (errs.length ? " | konsol: " + errs.slice(0, 3).join(" | ") : "")); process.exit(bad ? 1 : 0);
})();
