// PixelCore 3.0 sof funksiyalar testi: seriya, mavsum, qidiruv, alifbo, Markdown (XSS), buyurtma narxi.  node tests/v3.test.js
const fs = require("fs"), vm = require("vm"), assert = require("assert");
let n = 0; const eq = (a, b, m) => { assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, m + " | kutilgan: " + JSON.stringify(b) + ", chiqdi: " + JSON.stringify(a)); n++; }, ok = (c, m) => { assert(c, m); n++; };
const v3 = fs.readFileSync("js/v3.js", "utf8"), pure = /\/\* V3-PURE \*\/([\s\S]*?)\/\* V3-PURE-END \*\//.exec(v3)[1];
const i18n = fs.readFileSync("js/i18n.js", "utf8"), conv = i18n.slice(i18n.indexOf("const V3_KEEP"), i18n.indexOf("function toUzScript"));
const ctx = { URLSearchParams }; vm.createContext(ctx);
vm.runInContext(conv + pure + ";this.api={uzToLatin,uzLatinToCyr,streakNext,seasonPick,uzNorm,fuzzyScore,lev,mdToHtml,mdPlain,estimateOrder,briefText,v3DeviceInfo,v3Filters,v3FiltersQs,v3Today,v3Prev};", ctx);
const A = ctx.api;
// --- seriya
eq(A.streakNext(null, "2026-12-03"), { n: 1, d: "2026-12-03", changed: true }, "birinchi kun");
eq(A.streakNext({ n: 3, d: "2026-12-03" }, "2026-12-03").changed, false, "bir kunda ikki marta sanalmaydi");
eq(A.streakNext({ n: 3, d: "2026-12-02" }, "2026-12-03").n, 4, "ketma-ket kun +1");
eq(A.streakNext({ n: 9, d: "2026-11-30" }, "2026-12-03").n, 1, "kun o'tib ketsa 1 dan");
eq(A.streakNext({ n: 5, d: "2026-02-28" }, "2026-03-01").n, 6, "oy almashishi (fevral->mart)");
eq(A.streakNext({ n: 5, d: "2025-12-31" }, "2026-01-01").n, 6, "yil almashishi");
eq(A.v3Prev("2026-03-01"), "2026-02-28", "v3Prev");
// --- mavsum
const SE = [{ id: "navruz", from: "03-14", to: "03-24" }, { id: "independence", from: "08-28", to: "09-02" }];
eq(A.seasonPick(new Date(2026, 2, 20), "auto", SE), "navruz", "Navro'z oralig'i");
eq(A.seasonPick(new Date(2026, 8, 1), "auto", SE), "independence", "Mustaqillik (oy almashadigan oraliq: 08-28..09-02)");
eq(A.seasonPick(new Date(2026, 5, 10), "auto", SE), "", "mavsum yo'q");
eq(A.seasonPick(new Date(2026, 2, 20), "off", SE), "", "admin o'chirdi");
eq(A.seasonPick(new Date(2026, 5, 10), "independence", SE), "independence", "admin majburladi");
eq(A.seasonPick(new Date(2026, 5, 10), "newyear", SE), "newyear", "newyear majburlash");
eq(A.seasonPick(new Date(2026, 5, 10), "yoq-mavsum", SE), "", "noma'lum id e'tiborsiz");
// --- qidiruv
eq(A.uzNorm("O'yin"), "oyin", "o'yin"); eq(A.uzNorm("Öyin"), "oyin", "yangi alifbo"); eq(A.uzNorm("ЎЙИН"), "oyin", "kirill"); eq(A.uzNorm("Şahar Çiroq"), "shahar chiroq", "ş ç");
eq(A.uzNorm("Ғалаба"), "galaba", "ғ"); eq(A.uzNorm("қўрқув"), "qorquv", "қўрқув");
ok(A.fuzzyScore("oyin", "Pixel Öyin") > 0 && A.fuzzyScore("ойин", "Pixel O'yin") > 0, "yozuvlararo moslik");
ok(A.fuzzyScore("pixle", "Pixel Run") > 0, "bitta xato kechiriladi (4+ harf)");
eq(A.fuzzyScore("pxl", "Pixel Run"), 0, "juda farqli — mos emas");
ok(A.fuzzyScore("run pix", "Pixel Run") > 0, "so'zlar tartibi ahamiyatsiz");
ok(A.fuzzyScore("pixel", "Pixel Run") > A.fuzzyScore("pixle", "Pixel Run"), "aniq moslik yuqoriroq");
eq(A.fuzzyScore("", "x"), 0, "bo'sh so'rov"); eq(A.lev("kitten", "sitting", 5), 3, "Levenshtein");
// --- alifbo
eq(A.uzToLatin("Öyin ğalaba şahar çiroq"), "Oʻyin gʻalaba shahar chiroq", "yangi -> lotin");
eq(A.uzToLatin("ŞAHAR ÇİROQ".replace("İ", "I")), "SHAHAR CHIROQ", "bosh harflar");
eq(A.uzLatinToCyr("Oʻzbekiston"), "Ўзбекистон", "kirill: Ўзбекистон");
eq(A.uzLatinToCyr("shahar chiroq"), "шаҳар чироқ".replace("қ", "қ"), "kirill: sh, ch, h, q");
eq(A.uzLatinToCyr("yangi yil"), "янги йил".replace("янги", "янги"), "kirill: ya, y");
ok(A.uzLatinToCyr("PixelCore Firebase va Telegram").indexOf("PixelCore Firebase") === 0 && /Telegram/.test(A.uzLatinToCyr("Telegram")), "brend nomlari himoyalangan");
ok(A.uzLatinToCyr("Yozing: user@mail.com yoki https://x.uz/a").indexOf("user@mail.com") > 0 && A.uzLatinToCyr("https://x.uz/a").indexOf("https://x.uz/a") === 0, "email va havolalar himoyalangan");
eq(A.uzLatinToCyr("<b>salom</b>"), "<b>салом</b>", "HTML teglar buzilmaydi");
// --- Markdown va XSS
const H = A.mdToHtml;
eq(H("**qalin** va *qiya* va `kod`"), "<p><strong>qalin</strong> va <em>qiya</em> va <code>kod</code></p>", "inline");
eq(H("# Sarlavha\nmatn"), "<h2>Sarlavha</h2><p>matn</p>", "sarlavha");
eq(H("- a\n- b"), "<ul><li>a</li><li>b</li></ul>", "ro'yxat"); eq(H("1. a\n2. b"), "<ol><li>a</li><li>b</li></ol>", "tartibli ro'yxat");
eq(H("> iqtibos"), "<blockquote>iqtibos</blockquote>", "iqtibos"); eq(H("---"), "<hr>", "chiziq");
eq(H("```\n<b>x</b>\n```"), "<pre><code>&lt;b&gt;x&lt;/b&gt;</code></pre>", "kod bloki escape qilinadi");
eq(H("satr1\nsatr2"), "<p>satr1<br>satr2</p>", "eski oddiy matn: qator uzilishlari saqlanadi");
eq(H("snake_case_name va 2*3*4"), "<p>snake_case_name va 2*3*4</p>", "tasodifiy _ va * belgilari buzilmaydi");
ok(H('<script>alert(1)</script>').indexOf("<script") < 0 && H("<img src=x onerror=alert(1)>").indexOf("<img") < 0, "xom HTML escape qilinadi");
ok(H("[x](javascript:alert(1))").indexOf("<a") < 0, "javascript: havola rad etildi");
ok(H("[x](JaVaScRiPt:alert(1))").indexOf("<a") < 0 && H("[x](data:text/html,<script>)").indexOf("<a") < 0 && H("[x](vbscript:x)").indexOf("<a") < 0, "boshqa xavfli sxemalar rad etildi");
ok(/<a href="https:\/\/a\.uz\/x" target="_blank" rel="noopener nofollow ugc">x<\/a>/.test(H("[x](https://a.uz/x)")), "https havola rel bilan");
ok(H('[x](https://a.uz/"onmouseover="alert(1))').indexOf('onmouseover="') < 0, "atribut buzish urinishi");
ok(/<img class="md-img" loading="lazy" src="https:\/\/a\.uz\/i\.png" alt="r">/.test(H("![r](https://a.uz/i.png)")), "https rasm");
ok(H("![r](http://a.uz/i.png)").indexOf("<img") < 0 && H("![r](javascript:alert(1))").indexOf("<img") < 0, "http/javascript rasm rad etildi");
ok(H("![](https://a.uz/x.png\" onerror=\"alert(1))").indexOf("onerror=\"") < 0, "rasm atributini buzish");
eq(A.mdPlain("# Sarlavha\n**qalin** [havola](https://a.uz) ![rasm](https://a.uz/i.png) `kod`"), "Sarlavha qalin havola kod", "mdPlain");
// --- buyurtma
const SV = { from: 30000, per: "unit.slide" }, WEB = { from: 700000 };
eq(A.estimateOrder(SV, { qty: 10 }), 300000, "10 slayd"); eq(A.estimateOrder(SV, { qty: 10, rush: true }), 390000, "shoshilinch +30%");
eq(A.estimateOrder(WEB, { pkgPrice: 1500000 }), 1500000, "paket narxi"); eq(A.estimateOrder(WEB, {}), 700000, "paketsiz — 'dan' narx");
eq(A.estimateOrder(SV, { qty: -5 }), 30000, "manfiy miqdor 1 ga tushadi"); eq(A.estimateOrder(SV, { qty: 99999999 }), 299970000 / 1 > 0 ? A.estimateOrder(SV, { qty: 9999 }) : 0, "miqdor 9999 bilan cheklangan");
eq(A.estimateOrder(null, {}), 0, "xizmat yo'q");
const br = A.briefText({ service: "Veb-sayt", pkg: "Standart", qty: 0, deadline: "Odatdagi", estimate: "1 500 000", details: "Sayt kerak", ref: "https://x.uz", tg: "@ali" });
ok(/Xizmat: Veb-sayt — Standart/.test(br) && /Taxminiy narx: 1 500 000 so'm/.test(br) && /Telegram: @ali/.test(br) && br.length <= 1990, "brief matni");
ok(A.briefText({ service: "x", deadline: "y", details: "z".repeat(5000) }).length <= 1990, "brief 2000 belgidan oshmaydi (qoida chegarasi)");
// --- qurilma, filtr
const di = A.v3DeviceInfo({ userAgent: "UA".repeat(200), dpr: 2, language: "uz", onLine: true }, { width: 390, height: 844 }, { pathname: "/contact.html", search: "?x=1" });
ok(di.length <= 400 && /ekran 390x844@2/.test(di) && /sahifa \/contact\.html/.test(di), "qurilma ma'lumoti 400 belgidan oshmaydi");
eq(A.v3Filters("?q=pixel&plat=android&genre=Action&sort=dl&evil=1"), { q: "pixel", plat: "android", genre: "Action", sort: "dl" }, "filtrlar URLdan o'qiladi (begona kalit yo'q)");
eq(A.v3FiltersQs({ q: "a b", f: "", plat: "mac", sort: "new" }), "?q=a+b&plat=mac", "URL ga yoziladi (sukut qiymatlar yozilmaydi)");
console.log("\nOK (" + n + " ta tekshiruv o'tdi)");
