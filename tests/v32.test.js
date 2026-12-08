// PixelCore 3.2 dizayn testlari: sahifalarga ulanish, mavzu (js/theme.js), seasonPick (yil bilan sanalar), maskot/stiker fayllari, lug'at, SW. Brauzer shart emas.
const fs = require("fs"), vm = require("vm"), path = require("path"), zlib = require("zlib");
const R = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
let failures = 0, total = 0; const ok = (c, l) => { total++; if (!c) { failures++; console.log("  ✗ FAIL:", l); } };
const pages = fs.readdirSync(path.join(__dirname, "..")).filter((f) => f.endsWith(".html"));
// 1) har bir sahifa theme.js (head'da), style32.css va (core.js bor sahifada) v32.js ni oladi
pages.forEach((f) => {
  const h = R(f);
  ok(/<script src="\/?js\/theme\.js"><\/script>/.test(h) && h.indexOf("theme.js") < h.indexOf("</head>"), f + ": theme.js <head> ichida (miltillashsiz)");
  ok(/href="\/?style32\.css"/.test(h), f + ": style32.css ulangan");
  if (/js\/core\.js/.test(h)) ok(/js\/v32\.js/.test(h), f + ": v32.js ulangan");
});
ok(R("404.html").includes('src="/js/theme.js"') && R("offline.html").includes('href="/style32.css"'), "404/offline: ildiz (/) yo'llar (chuqur manzilda ham ishlaydi)");
// 2) theme.js
function theme(opts) {
  const store = Object.assign({}, opts.ls), attrs = {}, listeners = {}; const doc = { documentElement: { dataset: {}, style: {} }, querySelector: () => ({ setAttribute: (k, v) => { attrs[k] = v; } }) };
  const win = { document: doc, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } }, matchMedia: () => ({ matches: !!opts.light, addEventListener: (e, f) => { listeners[e] = f; } }), Telegram: opts.tg, Event: function (n) { this.type = n; }, dispatchEvent() {} };
  win.window = win; vm.createContext(Object.assign(win, { localStorage: win.localStorage })); vm.runInContext(R("js/theme.js").replace(/\bdocument\./g, "document."), Object.assign(win, { document: doc }));
  return { d: doc.documentElement, win, store, attrs };
}
let T = theme({}); ok(T.d.dataset.theme === "dark" && T.d.dataset.themePref === "dark", "theme: standart — to'q (brend)");
T = theme({ ls: { "pc-theme": "light" } }); ok(T.d.dataset.theme === "light" && T.attrs.content === "#f6f3ff", "theme: yorug' tanlangan, theme-color mos");
T = theme({ ls: { "pc-theme": "auto" }, light: true }); ok(T.d.dataset.theme === "light", "theme: 'auto' tizim yorug' bo'lsa yorug'");
T = theme({ ls: { "pc-theme": "auto" }, light: false }); ok(T.d.dataset.theme === "dark", "theme: 'auto' tizim to'q bo'lsa to'q");
T = theme({ ls: { "pc-theme": "<x>" } }); ok(T.d.dataset.theme === "dark", "theme: noto'g'ri qiymat -> to'q");
T = theme({ tg: { WebApp: { initData: "q=1", colorScheme: "light" } } }); ok(T.d.dataset.themePref === "auto" && T.d.dataset.theme === "light", "theme: Mini App'da tanlov bo'lmasa Telegram mavzusiga ergashadi");
T = theme({ ls: {} }); const seq = [T.win.PCTheme.cycle(), T.win.PCTheme.cycle(), T.win.PCTheme.cycle()]; ok(seq.join() === "light,auto,dark" && T.store["pc-theme"] === "dark", "theme: tugma aylanishi dark -> light -> auto -> dark, saqlanadi");
// 3) seasonPick: yil bilan yozilgan sanalar va eski MM-DD
const v3 = R("js/v3.js"), body = v3.slice(v3.indexOf("function seasonPick"), v3.indexOf("/* Qidiruv"));
const ctx = {}; vm.createContext(ctx); vm.runInContext(body, ctx); const links = {}; vm.createContext(links); vm.runInContext(R("links.js").replace(/\bconst (\w+) =/g, "var $1 ="), links);
const pick = (d, m) => ctx.seasonPick(new Date(d + "T12:00:00"), m || "auto", links.SEASONS);
ok(pick("2027-03-09") === "hayit" && pick("2027-05-16") === "hayit" && pick("2028-05-05") === "hayit" && pick("2030-04-13") === "hayit", "mavsum: hayit sanalari yil bilan topiladi");
ok(pick("2027-03-20") === "navruz" && pick("2027-03-12") === "" && pick("2028-03-09") === "", "mavsum: hayitdan boshqa kunlarda va boshqa yillarda hayit yo'q; Navro'z eskicha");
ok(pick("2026-03-08") === "women" && pick("2026-09-30") === "teachers" && pick("2026-09-01") === "independence", "mavsum: Xotin-qizlar kuni, Ustoz kuni, Mustaqillik");
ok(pick("2026-12-07") === "" && pick("2027-01-02") === "", "mavsum: Yangi yil oynasida qo'shimcha mavsum aralashmaydi");
ok(pick("2027-03-09", "off") === "" && pick("2026-05-05", "hayit") === "hayit" && pick("2026-05-05", "newyear") === "newyear", "mavsum: admin rejimlari (off / majburiy)");
// 4) lug'at: yangi kalitlar 3 tilda, uz yangi alifboda
const dict = R("js/dict.js"); const dd = {}; vm.createContext(dd); vm.runInContext(dict + "\n;this.D = typeof DICT !== 'undefined' ? DICT : null;", dd); const D = dd.D;
["theme.label", "theme.dark", "theme.light", "theme.auto", "nav.profile", "nav.brand", "idcard.save", "badge.new", "season.hayit", "season.women", "season.teachers", "brand.h", "brand.d5", "meta.brand.t"].forEach((k) => ok(D && D[k] && D[k].length === 3 && D[k].every(Boolean), "lug'at: " + k));
ok(D["season.teachers"][0].includes("Ustoz va murabbiylar") && D["theme.light"][0] === "Yoruğ" && D["season.hayit"][0].includes("Hayit"), "lug'at: uz matnlari yangi alifboda (Yoruğ)");
// 5) maskot va stikerlar
["pixi", "pixi-wave", "pixi-sad", "pixi-sleep", "pixi-think"].forEach((n) => { const s = R("mascot/" + n + ".svg"); ok(/^<svg[^>]+viewBox="0 0 20 20"/.test(s) && /<\/svg>$/.test(s) && (s.match(/<rect/g) || []).length > 40 && !/<script|onload|href=/i.test(s), "maskot SVG: " + n); });
const st = fs.readdirSync(path.join(__dirname, "..", "stickers")).filter((f) => f.endsWith(".png"));
ok(st.length === 12, "12 ta stiker");
st.forEach((f) => { const b = fs.readFileSync(path.join(__dirname, "..", "stickers", f)); const w = b.readUInt32BE(16), h = b.readUInt32BE(20); ok(w === 512 && h === 512 && b.length < 512 * 1024 && b[25] === 6, "stiker " + f + ": 512x512, RGBA (shaffof), < 512 KB"); });
// 6) SW va sitemap
const sw = R("sw.js"); ["style32.css", "js/theme.js", "js/v32.js", "brand.html", "mascot/pixi.svg"].forEach((u) => ok(sw.includes('"' + u + '"'), "sw SHELL: " + u)); ok(sw.includes("pc-v3.2.0"), "sw versiyasi 3.2.0");
ok(R("api/sitemap.js").includes("brand.html"), "sitemap: brand.html");
// 7) CSS: asosiy bo'limlar va xavfsizlik
const css = R("style32.css"); ["html[data-theme=\"light\"]", ".bnav", "prefers-reduced-motion:no-preference", ".prof>aside.panel::before", "html[data-season=\"hayit\"]"].forEach((k) => ok(css.includes(k), "style32.css: " + k));
ok(!/@import|url\(\s*https?:/i.test(css), "style32.css: tashqi manba yo'q (CSP)");
// 8) v32.js xavfsizligi: tashqi so'rov va eval yo'q
const j = R("js/v32.js"); ok(!/\beval\(|new Function|fetch\(|XMLHttpRequest/.test(j), "v32.js: eval / tarmoq so'rovi yo'q");
console.log(failures ? "\nFAIL (" + failures + "/" + total + ")" : "\nOK (" + total + " ta tekshiruv o'tdi)"); process.exit(failures ? 1 : 0);
