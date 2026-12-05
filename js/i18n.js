"use strict";
/* Til tizimi. Kalitlar js/dict.js ichida: DICT[kalit] = [uz, ru, en]. */
let LANG = "uz";
(function () {
  const ok = function (v) { return v === "uz" || v === "ru" || v === "en"; };
  let q = null, s = null;
  try { q = new URLSearchParams(location.search).get("lang"); s = localStorage.getItem("lang"); } catch (e) {}
  if (ok(q)) { LANG = q; try { localStorage.setItem("lang", q); } catch (e) {} }
  else if (ok(s)) LANG = s;
  else if (typeof TG !== "undefined" && TG.active && ok(TG.lang)) LANG = TG.lang; // Mini App: faqat taklif, saqlanmaydi; foydalanuvchi tanlovi (localStorage) ustun
  else { const n = (navigator.language || "uz").slice(0, 2); LANG = n === "ru" ? "ru" : n === "en" ? "en" : "uz"; }
  document.documentElement.lang = LANG;
})();
function toNewUzbekAlphabet(text) {
  const protectedTerms = [];
  text = String(text).replace(/reCAPTCHA|App Check/gi, function (m) {
    protectedTerms.push(m);
    return "\u0000" + (protectedTerms.length - 1) + "\u0000";
  });
  text = text
    .replace(/[oO][’‘ʻʼ'ʽ]/g, function (m) { return m[0] === "O" ? "Ö" : "ö"; })
    .replace(/[gG][’‘ʻʼ'ʽ]/g, function (m) { return m[0] === "G" ? "Ğ" : "ğ"; })
    .replace(/sh/gi, function (m) { return m[0] === "S" ? "Ş" : "ş"; })
    .replace(/ch/gi, function (m) { return m[0] === "C" ? "Ç" : "ç"; });
  return text.replace(/\u0000(\d+)\u0000/g, function (m, i) { return protectedTerms[Number(i)]; });
}
/* ---- D4: alifbo tanlash (3.0). DICT va sahifalar yangi alifboda yozilgan; "latin" va "cyr" rejimlarida chiqishda o'giriladi. ---- */
let ALPHA = "new";
(function () { try { const a = localStorage.getItem("pc-alpha"); if (a === "latin" || a === "cyr") ALPHA = a; } catch (e) {} })();
/* Yangi alifbo (ö ğ ş ç) -> oddiy lotin; lotin -> kirill. Kirill taxminiy (chet so'zlar va maxsus nomlar himoyalangan). */
const V3_KEEP = /(<[^>]*>|&#?\w+;|PixelCore|Firebase|Telegram|Android|Windows|macOS|iOS|Godot|Vercel|reCAPTCHA|App Check|GitHub|YouTube|Instagram|WebP|PWA|JSON|HTML|CSS|URL|https?:\/\/\S+|[\w.+-]+@[\w.-]+\.\w+|@\w+|#\w+|\b[A-Z]{2,}\b)/g;
function uzToLatin(s) {
  return String(s).replace(/Ö/g, function (m, i, all) { return "Oʻ"; }).replace(/ö/g, "oʻ").replace(/Ğ/g, "Gʻ").replace(/ğ/g, "gʻ")
    .replace(/Ş(?=[A-ZА-Я])/g, "SH").replace(/Ş/g, "Sh").replace(/ş/g, "sh").replace(/Ç(?=[A-ZА-Я])/g, "CH").replace(/Ç/g, "Ch").replace(/ç/g, "ch");
}
function uzLatinToCyr(s) {
  const keep = []; s = String(s).replace(V3_KEEP, function (m) { keep.push(m); return "\u0001" + (keep.length - 1) + "\u0001"; });
  const up = function (x, lo) { return x === x.toUpperCase() && x !== x.toLowerCase() ? lo.toUpperCase() : lo; };
  const map2 = { sh: "ш", ch: "ч", ng: "нг", yo: "ё", yu: "ю", ya: "я", ye: "е" };
  s = s.replace(/([oOgG])[ʻ’‘ʼ'`]/g, function (m, c) { return up(c, c.toLowerCase() === "o" ? "ў" : "ғ"); })
    .replace(/(^|[^A-Za-zА-Яа-я])([eE])/g, function (m, p, e) { return p + up(e, "э"); }).replace(/([aeiouAEIOUаеиоуэўю])([eE])/g, function (m, p, e) { return p + up(e, "э"); })
    .replace(/(sh|ch|ng|yo|yu|ya|ye)/gi, function (m) { const lo = map2[m.toLowerCase()]; return m[0] === m[0].toUpperCase() && m[0] !== m[0].toLowerCase() ? (m.length > 1 && m[1] === m[1].toUpperCase() ? lo.toUpperCase() : lo[0].toUpperCase() + lo.slice(1)) : lo; })
    .replace(/[A-Za-z]/g, function (c) { const m = { a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з", c: "к", w: "в" }[c.toLowerCase()]; return up(c, m); })
    .replace(/ʼ|’/g, "ъ");
  return s.replace(/\u0001(\d+)\u0001/g, function (m, i) { return keep[+i]; });
}
function toUzScript(text) { if (ALPHA === "new") return text; const l = uzToLatin(text); return ALPHA === "latin" ? l : uzLatinToCyr(l); }
function t(key, vars) {
  const e = DICT[key];
  if (!e) { if (typeof console !== "undefined") console.warn("i18n: kalit yo'q:", key); return key; }
  let s = e[LANG === "ru" ? 1 : LANG === "en" ? 2 : 0] || e[0];
  if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  return LANG === "uz" ? toUzScript(toNewUzbekAlphabet(s)) : s;
}
function applyI18n(root) {
  root = root || document;
  root.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  root.querySelectorAll("[data-i18n-title]").forEach(function (el) { el.title = t(el.dataset.i18nTitle); });
}
