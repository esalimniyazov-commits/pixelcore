"use strict";
/* PixelCore Studio 3.0 — yangi imkoniyatlar (hamma sahifada). core.js boot() oxirida V3.init() chaqiriladi.
   Sof funksiyalar V3-PURE belgilari orasida (tests/v3.test.js sinaydi). Sahifaga xos qismlar: js/v3-pages.js, admin: js/v3-admin.js. */
/* V3-PURE */
const V3_VERSION = "3.0.0";
function v3Today(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function v3Prev(day) { const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ""); if (!p) return ""; const d = new Date(Date.UTC(+p[1], +p[2] - 1, +p[3] - 1)); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); }
/* Kunlik seriya: bugun allaqachon sanalgan bo'lsa o'zgarmaydi; kecha bo'lsa +1; aks holda 1 dan boshlanadi. */
function streakNext(s, today) {
  const n = s && s.n > 0 ? s.n : 0, d = s && s.d || "";
  if (d === today) return { n: n, d: d, changed: false };
  return { n: d && v3Prev(today) === d ? n + 1 : 1, d: today, changed: true };
}
/* Mavsum: mode — "off" | "auto" | mavsum id (admin tanlovi). Ro'yxat: [{id, from:"MM-DD", to:"MM-DD"}] */
function seasonPick(now, mode, list) {
  if (mode === "off") return "";
  list = list || [];
  if (mode && mode !== "auto") return list.some(function (x) { return x.id === mode; }) ? mode : (mode === "newyear" ? "newyear" : "");
  const cur = (now.getMonth() + 1) * 100 + now.getDate(), full = now.getFullYear() * 10000 + cur, md = function (s) { const m = /^(\d{1,2})-(\d{1,2})$/.exec(s || ""); return m ? (+m[1]) * 100 + (+m[2]) : 0; };
  const ymd = function (s) { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || ""); return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : 0; };   // 3.2: yil bilan (hayit kabi har yili o'zgaradigan sanalar)
  for (let i = 0; i < list.length; i++) {
    const fy = ymd(list[i].from), ty = ymd(list[i].to);
    if (fy && ty) { if (full >= fy && full <= ty) return list[i].id; continue; }
    const a = md(list[i].from), b = md(list[i].to); if (a && b && (a <= b ? cur >= a && cur <= b : cur >= a || cur <= b)) return list[i].id;
  }
  return "";
}
/* Qidiruv: har qanday yozuv (lotin, yangi alifbo, kirill) bitta lotin "skelet"ga keltiriladi. */
const V3_CYR = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo", "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "x", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sh", "ъ": "", "ы": "i", "ь": "", "э": "e", "ю": "yu", "я": "ya", "ў": "o", "қ": "q", "ғ": "g", "ҳ": "h" };
function uzNorm(s) {
  s = String(s == null ? "" : s).toLowerCase().replace(/[’‘ʻʼʽ'`´]/g, "");
  s = s.replace(/ö/g, "o").replace(/ğ/g, "g").replace(/ş/g, "sh").replace(/ç/g, "ch").replace(/[а-яёўқғҳ]/g, function (c) { return V3_CYR[c] != null ? V3_CYR[c] : c; });
  try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
  return s.replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}
function lev(a, b, max) {   // Damerau–Levenshtein (qo'shni harflar almashishi ham 1 ta xato)
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = null, prev = [], cur = [], i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur = [i]; let best = i;
    for (j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], p2[j - 2] + 1);
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1; p2 = prev; prev = cur;
  }
  return prev[b.length];
}
/* 0 — mos kelmadi; kattaroq — yaxshiroq. Xatoga chidamli: 4+ harfli so'zda 1 ta, 8+ harfli so'zda 2 ta xato kechiriladi. */
function fuzzyScore(q, text) {
  const nq = uzNorm(q), nt = uzNorm(text); if (!nq) return 0;
  if (nt === nq) return 140; if (nt.indexOf(nq) === 0) return 120; if (nt.indexOf(" " + nq) >= 0) return 110; if (nt.indexOf(nq) >= 0) return 90;
  const words = nt.split(" "), toks = nq.split(" "); let sum = 0;
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]; let best = 0;
    for (let j = 0; j < words.length && best < 60; j++) {
      const w = words[j];
      if (w.indexOf(tk) === 0) best = Math.max(best, 60); else if (w.indexOf(tk) > 0 && tk.length >= 3) best = Math.max(best, 45);
      else if (tk.length >= 4) { const mx = tk.length >= 8 ? 2 : 1; if (lev(tk, w, mx) <= mx || lev(tk, w.slice(0, tk.length), mx) <= mx) best = Math.max(best, 30); }
    }
    if (!best) return 0; sum += best;
  }
  return Math.round(sum / toks.length);
}
/* Markdown (xavfsiz): avval HTML to'liq escape qilinadi, so'ng faqat ruxsat etilgan belgilar teglarga aylanadi. Xom HTML va javascript: havolalar ishlamaydi. */
function mdEsc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function mdInline(s) {
  const codes = []; s = s.replace(/`([^`\n]+)`/g, function (m, c) { codes.push(c); return "\u0002" + (codes.length - 1) + "\u0002"; });
  s = s.replace(/!\[([^\]\n]*)\]\((https:\/\/[^\s)"]+|data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+\/=]+)\)/g, function (m, a, u) { return '<img class="md-img" loading="lazy" src="' + u + '" alt="' + a + '">'; });
  s = s.replace(/\[([^\]\n]+)\]\(([^\s)]+)\)/g, function (m, a, u) {
    if (/^https?:\/\//i.test(u)) return '<a href="' + u + '" target="_blank" rel="noopener nofollow ugc">' + a + "</a>";
    if (/^(mailto:[^\s]+|#[\w-]+|\/[^\s]*|[\w-]+\.html(\?[^\s]*)?)$/i.test(u)) return '<a href="' + u + '">' + a + "</a>";
    return m;
  });
  s = s.replace(/\*\*([^\s*](?:[^*\n]*[^\s*])?)\*\*/g, "<strong>$1</strong>").replace(/~~([^\s~](?:[^~\n]*[^\s~])?)~~/g, "<del>$1</del>")
    .replace(/(^|[^*\w])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?![*\w])/g, "$1<em>$2</em>");
  return s.replace(/\u0002(\d+)\u0002/g, function (m, i) { return "<code>" + codes[+i] + "</code>"; });
}
function mdToHtml(src) {
  const lines = mdEsc(String(src == null ? "" : src).replace(/\r\n?/g, "\n")).split("\n"), out = []; let i = 0;
  const startsBlock = function (l) { return /^(#{1,3})\s+\S/.test(l) || /^```/.test(l) || /^(-{3,}|\*{3,})\s*$/.test(l) || /^&gt;\s?/.test(l) || /^\s*([-*]|\d+[.)])\s+\S/.test(l); };
  while (i < lines.length) {
    const l = lines[i]; let m;
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push("<pre><code>" + buf.join("\n") + "</code></pre>"); continue; }
    if ((m = /^(#{1,3})\s+(.+)$/.exec(l))) { const lv = m[1].length + 1; out.push("<h" + lv + ">" + mdInline(m[2].trim()) + "</h" + lv + ">"); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
    if (/^&gt;\s?/.test(l)) { const buf = []; while (i < lines.length && /^&gt;\s?/.test(lines[i])) buf.push(lines[i++].replace(/^&gt;\s?/, "")); out.push("<blockquote>" + buf.map(mdInline).join("<br>") + "</blockquote>"); continue; }
    if (/^\s*([-*]|\d+[.)])\s+\S/.test(l)) {
      const ord = /^\s*\d/.test(l), buf = []; while (i < lines.length && /^\s*([-*]|\d+[.)])\s+\S/.test(lines[i]) && /^\s*\d/.test(lines[i]) === ord) buf.push("<li>" + mdInline(lines[i++].replace(/^\s*([-*]|\d+[.)])\s+/, "")) + "</li>");
      out.push((ord ? "<ol>" : "<ul>") + buf.join("") + (ord ? "</ol>" : "</ul>")); continue;
    }
    const buf = []; while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) buf.push(mdInline(lines[i++]));
    if (!buf.length) { buf.push(mdInline(lines[i++])); }
    out.push("<p>" + buf.join("<br>") + "</p>");
  }
  return out.join("");
}
function mdPlain(src) { return String(src == null ? "" : src).replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/^#{1,3}\s+/gm, "").replace(/^&?gt?;?\s?|^>\s?/gm, "").replace(/[*~`]+/g, "").replace(/^\s*([-*]|\d+[.)])\s+/gm, "").replace(/\s+/g, " ").trim(); }
/* Buyurtma ustasi: taxminiy narx. srv — links.js SERVICES elementi; o — { qty, pkgPrice, rush }. 0 qaytsa — "kelishiladi". */
function estimateOrder(srv, o) {
  o = o || {}; if (!srv) return 0;
  let a = srv.per ? (srv.from || 0) * Math.max(1, Math.min(9999, Math.floor(+o.qty) || 1)) : (+o.pkgPrice || srv.from || 0);
  if (!a) return 0; if (o.rush) a = a * 1.3;
  return Math.round(a / 1000) * 1000;
}
function briefText(b) {
  const L = [];
  L.push("Buyurtma (sayt ustasi)"); L.push("Xizmat: " + b.service + (b.pkg ? " — " + b.pkg : ""));
  if (b.qty) L.push("Hajm: " + b.qty + (b.unit ? " " + b.unit : "")); L.push("Muddat: " + b.deadline);
  if (b.estimate) L.push("Taxminiy narx: " + b.estimate + " so'm"); L.push("Tavsif: " + b.details);
  if (b.ref) L.push("Namuna/havola: " + b.ref); if (b.tg) L.push("Telegram: " + b.tg);
  return L.join("\n").slice(0, 1990);
}
function v3DeviceInfo(n, sc, loc) {
  n = n || {}; sc = sc || {}; loc = loc || {};
  const s = [String(n.userAgent || "").slice(0, 170), "ekran " + (sc.width || "?") + "x" + (sc.height || "?") + "@" + (n.dpr || 1), "til " + (n.language || "?"), n.onLine === false ? "oflayn" : "onlayn", "sahifa " + String(loc.pathname || "") + String(loc.search || "").slice(0, 40), "v" + V3_VERSION].join(" | ");
  return s.slice(0, 400);
}
function v3Filters(search) { const p = new URLSearchParams(search || ""), o = {}; ["q", "f", "plat", "genre", "sort"].forEach(function (k) { const v = p.get(k); if (v && v.length <= 60) o[k] = v; }); return o; }
function v3FiltersQs(o) { const p = new URLSearchParams(); ["q", "f", "plat", "genre", "sort"].forEach(function (k) { if (o[k] && !(k === "sort" && o[k] === "new")) p.set(k, o[k]); }); const s = p.toString(); return s ? "?" + s : ""; }
/* V3-PURE-END */

const V3 = (function () {
  const api = {}, safe = function (fn, d) { try { return fn(); } catch (e) { return d; } };
  const ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
  const isAdminUser = function () { return !!(USER && USER.email && ADMIN_EMAILS.indexOf(USER.email) >= 0); };
  api.isAdminUser = isAdminUser;

  /* ---------- A6 Mavsumlar ---------- */
  api.seasonMode = function () { try { return (JSON.parse(ls("pc-season") || "{}").mode) || "auto"; } catch (e) { return "auto"; } };
  function seasons() {
    if (PAGE === "admin") return;
    if (db) db.collection("config").doc("site").get().then(function (d) { const m = d.exists && d.data().season || "auto"; if (m !== api.seasonMode()) ls("pc-season", JSON.stringify({ mode: m, t: Date.now() })); }).catch(function () {});
    const id = seasonPick(new Date(), api.seasonMode(), typeof SEASONS !== "undefined" ? SEASONS : []);
    const q = safe(function () { return new URLSearchParams(location.search).get("season"); }); // sinash: ?season=navruz
    const sid = (q && DICT["season." + q] ? q : id);
    if (!sid || sid === "newyear") return;
    document.documentElement.dataset.season = sid;
    const key = "pc-season-x-" + sid + "-" + new Date().getFullYear(), nav = $("site-header");
    if (!nav || ls(key) || !DICT["season." + sid]) return;
    nav.insertAdjacentHTML("afterend", '<div class="season-bar" role="note"><i aria-hidden="true"></i><span>' + esc(t("season." + sid)) + '</span><button type="button" class="season-x" aria-label="' + esc(t("common.close")) + '">×</button></div>');
    qs(".season-x").addEventListener("click", function () { ls(key, "1"); const b = qs(".season-bar"); if (b) b.remove(); });
  }

  /* ---------- A2 Telegram orqali kirish ---------- */
  api.tgSignIn = async function (body) {
    const r = await fetch("/api/tg-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(function () { return {}; });
    if (!r.ok || !j.ok) throw new Error(j.error || "http" + r.status);
    ls("pc-tg-out", null); await auth.signInWithCustomToken(j.token); return j;
  };
  const tgReady = function () { return typeof TG !== "undefined" && TG.active && window.Telegram && Telegram.WebApp && Telegram.WebApp.initData; };
  api.isTgUser = function () { return !!(USER && /^tg_\d+$/.test(USER.uid)); };
  function tgLogin() {
    if (!auth || typeof TG_APP === "undefined" || !TG_APP.bot) return;
    const box = $("guest"), seg = box && qs(".seg", box); if (!seg) return;
    seg.insertAdjacentHTML("afterend", '<div class="tg-login" id="tgLogin"><button class="btn tg-btn" id="tgBtn" type="button" hidden>' + esc(t("v3.tgLogin")) + '</button><div id="tgWidget"></div><p class="tg-or muted"><span>' + esc(t("v3.or")) + "</span></p></div>");
    const done = function () { try { $("authDlg").close(); } catch (e) {} toast(t("v3.tgOk"), "ok"); };
    const fail = function (e) { toast(t("v3.tgFail") + (e && e.message ? " (" + e.message + ")" : ""), "err"); };
    if (tgReady()) { const b = $("tgBtn"); b.hidden = false; b.addEventListener("click", function () { api.tgSignIn({ initData: Telegram.WebApp.initData }).then(done, fail); }); return; }
    // Login Widget "redirect" rejimi: eval/inline skript kerak emas (CSP bilan mos). Server imzoni tekshirib, /...#tgtoken=... ga qaytaradi.
    let loaded = false; const load = function () {
      if (loaded) return; loaded = true;
      const s = document.createElement("script"); s.async = true; s.src = "https://telegram.org/js/telegram-widget.js?22";
      s.setAttribute("data-telegram-login", TG_APP.bot);
      [["size", "large"], ["radius", "10"], ["request-access", "write"], ["userpic", "false"], ["auth-url", SITE + "/api/tg-auth?back=" + encodeURIComponent(location.pathname + location.search)]].forEach(function (a) { s.setAttribute("data-" + a[0], a[1]); });
      $("tgWidget").appendChild(s);
    };
    $("acct").addEventListener("click", load);
  }
  function tgHash() {
    const h = location.hash || "", m = /^#tg(token|err)=([\w.\-]+)$/.exec(h); if (!m) return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (m[1] === "err") { toast(t("v3.tgFail") + " (" + m[2] + ")", "err"); return; }
    if (auth) { ls("pc-tg-out", null); auth.signInWithCustomToken(m[2]).then(function () { toast(t("v3.tgOk"), "ok"); }, function () { toast(t("v3.tgFail"), "err"); }); }
  }
  function tgAuto(u) {
    if (u || !auth || !tgReady() || ls("pc-tg-out") || safe(function () { return sessionStorage.getItem("pc-tgauto"); })) return;
    safe(function () { sessionStorage.setItem("pc-tgauto", "1"); });
    api.tgSignIn({ initData: Telegram.WebApp.initData }).catch(function () {});
  }

  /* ---------- 3.1: muallifga xabar (sharhga javob), Telegram bulutiga kutubxona nusxasi ---------- */
  // Matnni server Firestore'dan o'zi o'qiydi; brauzer faqat hujjat ID yuboradi. Xato bo'lsa foydalanuvchiga ta'sir qilmaydi.
  api.notifyAuthor = function (kind, id) { try { fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: kind, id: id }), keepalive: true }).catch(function () {}); } catch (e) {} };
  const LIBL = { p: "playing", d: "done", l: "later" };
  function cloudLibPush() {
    if (!tgReady() || !api.isTgUser() || !PROFILE || !TG.cloudSet) return;
    const o = PROFILE.lib || {}, c = Object.keys(o).filter(function (k) { return LIB.indexOf(o[k]) >= 0; }).map(function (k) { return k + ":" + o[k][0]; }).join("|");
    TG.cloudSet("pc-lib", c);
  }
  async function cloudLib(u) {
    if (!u || !db || !PROFILE || !tgReady() || !api.isTgUser() || !TG.cloudGet) return;
    const lib = PROFILE.lib || {};
    if (Object.keys(lib).length) { cloudLibPush(); return; }
    const raw = await TG.cloudGet("pc-lib"); if (!raw) return;
    const o = {}; raw.split("|").slice(0, 200).forEach(function (x) { const m = /^([A-Za-z0-9_-]{1,60}):([pdl])$/.exec(x); if (m) o[m[1]] = LIBL[m[2]]; });
    if (!Object.keys(o).length) return;
    try { await db.collection("users").doc(u.uid).update({ lib: o }); PROFILE.lib = o; toast(t("v31.libBack"), "ok"); } catch (e) { console.warn("cloud-lib", e.code || e); }
  }

  /* ---------- B4 Kunlik seriya ---------- */
  async function streak(u) {
    if (!u || !db || !PROFILE) return;
    const nx = streakNext(PROFILE.streak, v3Today()); if (!nx.changed) return;
    try {
      const best = Math.max(PROFILE.best || 0, nx.n);
      await db.collection("users").doc(u.uid).update({ streak: { n: nx.n, d: nx.d }, best: best });
      PROFILE.streak = { n: nx.n, d: nx.d }; PROFILE.best = best; renderAcct();
      if (nx.n >= 2) toast(t("v3.streak", { n: nx.n }), "ok");
    } catch (e) { console.warn("streak", e.code || e); }
  }
  api.flame = function () { const s = PROFILE && PROFILE.streak; return s && s.n >= 2 ? '<span class="flame" title="' + esc(t("v3.streakT", { n: s.n })) + '">🔥' + s.n + "</span>" : ""; };

  /* ---------- A3 Kuzatish / A4 Kutubxona (o'yin sahifasi) ---------- */
  const LIB = ["playing", "done", "later"];
  api.gamePage = function (gid, g) {
    const dls = qs("#gCta .dls"); if (!dls) return;
    dls.insertAdjacentHTML("beforeend", '<button class="btn" id="followBtn" type="button" aria-pressed="false">🔔 ' + esc(t("v3.follow")) + "</button>");
    qs("#gCta").insertAdjacentHTML("beforeend", '<div class="lib-row"><label for="libSel">' + esc(t("v3.lib")) + '</label><select class="field" id="libSel"><option value="">—</option>' + LIB.map(function (k) { return '<option value="' + k + '">' + esc(t("v3.lib." + k)) + "</option>"; }).join("") + "</select></div>");
    const fb = $("followBtn"), sel = $("libSel"); let following = false;
    const paint = function () { fb.setAttribute("aria-pressed", following); fb.classList.toggle("on", following); fb.textContent = (following ? "🔔 " + t("v3.following") : "🔕 " + t("v3.follow")); sel.value = (PROFILE && PROFILE.lib && PROFILE.lib[gid]) || ""; };
    onUser(async function () {
      following = false;
      if (USER && api.isTgUser() && db) { try { following = (await db.collection("follows").doc(USER.uid + "_" + gid).get()).exists; } catch (e) {} }
      paint();
    });
    fb.addEventListener("click", async function () {
      if (!requireLogin()) return;
      if (!api.isTgUser()) { toast(t("v3.followTg"), "err"); openAuth(); return; }
      const ref = db.collection("follows").doc(USER.uid + "_" + gid);
      try {
        if (following) { await ref.delete(); following = false; toast(t("v3.unfollowed"), "ok"); }
        else {
          await ref.set({ uid: USER.uid, gameId: gid, created: firebase.firestore.FieldValue.serverTimestamp() }); following = true; toast(t("v3.followed"), "ok");
          if (tgReady() && typeof Telegram.WebApp.requestWriteAccess === "function") safe(function () { Telegram.WebApp.requestWriteAccess(); });
        }
      } catch (e) { toast(t("common.error") + ": " + (e.code || e.message), "err"); }
      paint();
    });
    sel.addEventListener("change", async function () {
      if (!requireLogin()) { sel.value = ""; return; }
      const v = sel.value;
      try {
        await db.collection("users").doc(USER.uid).update(v ? { ["lib." + gid]: v } : { ["lib." + gid]: firebase.firestore.FieldValue.delete() });
        PROFILE.lib = Object.assign({}, PROFILE.lib || {}); if (v) PROFILE.lib[gid] = v; else delete PROFILE.lib[gid]; cloudLibPush();
        toast(t("v3.libSaved"), "ok");
      } catch (e) { toast(t("common.error") + ": " + (e.code || e.message), "err"); }
    });
    paint();
    // F1: JSON-LD (qidiruv tizimlari uchun)
    const ld = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: g.title, applicationCategory: "GameApplication", operatingSystem: gamePlats(g).map(function (p) { return p[1]; }).join(", ") || "Android, Windows, macOS", description: (tr(g, "tagline") || tr(g, "desc") || "").slice(0, 300), url: SITE + "/app.html?id=" + gid, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@type": "Organization", name: "PixelCore Studio" } };
    if (g.version) ld.softwareVersion = String(g.version); if (g.cover) ld.image = /^https:/.test(g.cover) ? g.cover : SITE + "/og.png";
    api._ld = ld; api.writeLd();
    // G4: Telegram Mini App — asosiy tugma
    if (tgReady() && statusInfo(g.status).k === "rel" && TG.main) { const p = gamePlats(g)[0]; if (p) TG.main(t("v3.download") + " " + p[1], function () { const a = qs("#gCta .dl"); if (a) a.click(); }); }
    // 3.1: Telegram ikkinchi tugmasi — ulashish; hikoyaga ulashish (muqova https bo'lsa)
    if (tgReady() && statusInfo(g.status).k === "rel" && TG.secondary) { const link = (TG.directLink && TG.directLink("game_" + gid)) || SITE + "/app.html?id=" + encodeURIComponent(gid); TG.secondary(t("common.share"), function () { TG.share(link, g.title); }); }
    if (tgReady() && TG.story && g.cover && /^https:\/\//.test(g.cover) && Telegram.WebApp.isVersionAtLeast && Telegram.WebApp.isVersionAtLeast("7.8")) {
      dls.insertAdjacentHTML("beforeend", '<button class="btn" id="storyBtn" type="button">📸 ' + esc(t("v31.story")) + "</button>");
      qs("#storyBtn").addEventListener("click", function () {
        const link = (TG.directLink && TG.directLink("game_" + gid)) || SITE + "/app.html?id=" + encodeURIComponent(gid);
        if (!TG.story(g.cover, t("v31.storyText", { title: g.title }), link, g.title)) toast(t("common.error"), "err");
      });
    }
  };
  api.writeLd = function () {
    let el = $("ldGame"); if (!el) { el = document.createElement("script"); el.type = "application/ld+json"; el.id = "ldGame"; document.head.appendChild(el); }
    el.textContent = JSON.stringify(api._ld).replace(/</g, "\\u003c");
  };
  api.ldRating = function (avg, n) { if (api._ld && n) { api._ld.aggregateRating = { "@type": "AggregateRating", ratingValue: String(avg), ratingCount: n, bestRating: "5", worstRating: "1" }; api.writeLd(); } };

  /* ---------- B1 Sharhlar: "foydali" ovozi va studiya javobi ---------- */
  api.reviewVotes = async function (gid) {
    const out = { n: {}, mine: {} };
    if (!db) return out;
    try { const s = await db.collection("review_votes").where("gameId", "==", gid).get(); s.forEach(function (d) { const x = d.data(); out.n[x.rid] = (out.n[x.rid] || 0) + 1; if (USER && x.uid === USER.uid) out.mine[x.rid] = 1; }); } catch (e) {}
    return out;
  };
  api.reviewExtra = function (r, vt) {
    const n = vt.n[r.id] || 0, own = USER && USER.uid === r.uid;
    let h = '<div class="rv-x">' + (own ? '<span class="muted">' + esc(t("v3.helpfulN", { n: n })) + "</span>" : '<button class="link-btn rv-help' + (vt.mine[r.id] ? " on" : "") + '" type="button" data-help="' + esc(r.id) + '" aria-pressed="' + !!vt.mine[r.id] + '">👍 ' + esc(t("v3.helpful")) + (n ? " (" + n + ")" : "") + "</button>");
    if (isAdminUser()) h += ' <button class="link-btn" type="button" data-reply="' + esc(r.id) + '">' + esc(t(r.reply ? "v3.replyEdit" : "v3.reply")) + "</button>";
    h += "</div>";
    if (r.reply) h += '<div class="studio-reply"><b>' + esc(t("v3.studioReply")) + "</b><p>" + esc(r.reply) + "</p></div>";
    return h;
  };
  api.bindReviews = function (box, gid, reload) {
    if (box._v3) return; box._v3 = 1;
    box.addEventListener("click", async function (e) {
      const h = e.target.closest("[data-help]"), rp = e.target.closest("[data-reply]");
      if (h) {
        if (!requireLogin()) return;
        const rid = h.dataset.help, ref = db.collection("review_votes").doc(rid + "_" + USER.uid);
        try { if (h.getAttribute("aria-pressed") === "true") await ref.delete(); else await ref.set({ gameId: gid, rid: rid, uid: USER.uid, created: firebase.firestore.FieldValue.serverTimestamp() }); reload(); }
        catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); }
      }
      if (rp) {
        const rid = rp.dataset.reply, wrap = rp.closest(".cb"); if (wrap.querySelector(".reply-form")) return;
        const cur = (wrap.querySelector(".studio-reply p") || {}).textContent || "";
        wrap.insertAdjacentHTML("beforeend", '<form class="reply-form stack"><textarea class="field" maxlength="500" required aria-label="' + esc(t("v3.studioReply")) + '"></textarea><div class="row"><button class="btn sm primary" type="submit">' + esc(t("common.save")) + '</button><button class="btn sm" type="button" data-rcancel>' + esc(t("common.cancel")) + "</button></div></form>");
        const f = wrap.querySelector(".reply-form"); f.querySelector("textarea").value = cur; f.querySelector("textarea").focus();
        f.addEventListener("submit", async function (ev) {
          ev.preventDefault(); const v = f.querySelector("textarea").value.trim(); if (!v) return;
          try { await db.collection("reviews").doc(rid).update({ reply: v, replyAt: firebase.firestore.FieldValue.serverTimestamp() }); api.notifyAuthor("reply", rid); toast(t("a.saved"), "ok"); reload(); } catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); }
        });
      }
      if (e.target.closest("[data-rcancel]")) { const f = e.target.closest(".reply-form"); if (f) f.remove(); }
    });
  };

  /* ---------- B4 Yangilik reaksiyalari ---------- */
  const RX = [["fire", "🔥"], ["heart", "❤️"], ["clap", "👏"]];
  api.reactions = async function (boxId, nid) {
    const box = $(boxId); if (!box || !db) return;
    async function draw() {
      const n = { fire: 0, heart: 0, clap: 0 }; let mine = "";
      try { const s = await db.collection("news_reacts").where("newsId", "==", nid).get(); s.forEach(function (d) { const x = d.data(); if (n[x.type] != null) n[x.type]++; if (USER && x.uid === USER.uid) mine = x.type; }); } catch (e) {}
      box.innerHTML = '<div class="rx-bar" role="group" aria-label="' + esc(t("v3.react")) + '">' + RX.map(function (r) { return '<button type="button" class="rx-b' + (mine === r[0] ? " on" : "") + '" data-rx="' + r[0] + '" aria-pressed="' + (mine === r[0]) + '"><span aria-hidden="true">' + r[1] + "</span> <b>" + n[r[0]] + "</b></button>"; }).join("") + "</div>";
      box._mine = mine;
    }
    if (!box._v3) { box._v3 = 1; box.addEventListener("click", async function (e) {
      const b = e.target.closest("[data-rx]"); if (!b || !requireLogin()) return;
      const ref = db.collection("news_reacts").doc(nid + "_" + USER.uid);
      try { if (box._mine === b.dataset.rx) await ref.delete(); else await ref.set({ newsId: nid, uid: USER.uid, type: b.dataset.rx, created: firebase.firestore.FieldValue.serverTimestamp() }); draw(); if (typeof TG !== "undefined" && TG.haptic) TG.haptic("light"); }
      catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); }
    }); }
    onUser(draw);
  };

  /* ---------- D3 Aqlli qidiruv ---------- */
  api.initSearch = function () {
    const dlg = $("srchDlg"), inp = $("srchIn"), res = $("srchRes"); let act = -1;
    const recent = function () { try { return JSON.parse(ls("pc-recent") || "[]").slice(0, 6); } catch (e) { return []; } };
    const remember = function (q) { q = q.trim(); if (q.length < 2) return; ls("pc-recent", JSON.stringify([q].concat(recent().filter(function (x) { return x !== q; })).slice(0, 6))); };
    const paintAct = function () { qsa(".sr", res).forEach(function (a, i) { a.classList.toggle("act", i === act); a.setAttribute("aria-selected", i === act); if (i === act) a.scrollIntoView({ block: "nearest" }); }); };
    // sarlavha mos kelsa +10 bonus; mos kelmasa matn bo'yicha. 0 — umuman mos emas (bonus faqat mos kelganda qo'shiladi).
    const score = function (q, title, body) { const a = fuzzyScore(q, title); return a ? a + 10 : fuzzyScore(q, body); };
    async function run() {
      const q = inp.value.trim(); act = -1;
      if (q.length < 2) {
        const rc = recent();
        res.innerHTML = '<p class="muted">' + esc(t("search.hint")) + "</p>" + (rc.length ? '<div class="recent"><small class="muted">' + esc(t("v3.recent")) + "</small>" + rc.map(function (x) { return '<button type="button" class="chip-r" data-rq="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + '<button type="button" class="link-btn" data-rclear>' + esc(t("v3.clear")) + "</button></div>" : ""); return;
      }
      const r = await Promise.all([getGames(), getNews()]), out = [];
      r[0].forEach(function (o) { const s = score(q, o.g.title, tr(o.g, "desc") + " " + (o.g.genre || "")); if (s) out.push({ s: s, h: '<a class="sr" role="option" href="app.html?id=' + o.id + '">' + (o.g.icon ? '<span class="icon"><img src="' + esc(safeUrl(o.g.icon)) + '" alt=""></span>' : '<span class="icon">' + initials(o.g.title) + "</span>") + "<span><b>" + esc(o.g.title) + "</b><small>" + esc(t("search.game")) + "</small></span></a>" }); });
      r[1].forEach(function (o) { const s = score(q, tr(o.n, "title"), mdPlain(tr(o.n, "text")).slice(0, 600)); if (s) out.push({ s: s, h: '<a class="sr" role="option" href="article.html?id=' + o.id + '"><span class="icon">N</span><span><b>' + esc(tr(o.n, "title")) + "</b><small>" + esc(t("search.news")) + " · " + esc(dateStr(o.n.created)) + "</small></span></a>" }); });
      out.sort(function (a, b) { return b.s - a.s; });
      res.setAttribute("role", "listbox"); res.innerHTML = out.slice(0, 12).map(function (x) { return x.h; }).join("") || '<p class="muted">' + esc(t("search.none")) + "</p>";
    }
    const open = function () { if (!dlg.open) dlg.showModal(); inp.focus(); run(); };
    $("srchBtn").addEventListener("click", open);
    $("srchClose").addEventListener("click", function () { dlg.close(); });
    inp.addEventListener("input", debounce(run, 150));
    inp.addEventListener("keydown", function (e) {
      const items = qsa(".sr", res);
      if (e.key === "ArrowDown" && items.length) { e.preventDefault(); act = (act + 1) % items.length; paintAct(); }
      else if (e.key === "ArrowUp" && items.length) { e.preventDefault(); act = (act - 1 + items.length) % items.length; paintAct(); }
      else if (e.key === "Enter" && items.length) { e.preventDefault(); remember(inp.value); (items[act >= 0 ? act : 0]).click(); }
    });
    res.addEventListener("click", function (e) {
      const rq = e.target.closest("[data-rq]"); if (rq) { inp.value = rq.dataset.rq; run(); inp.focus(); return; }
      if (e.target.closest("[data-rclear]")) { ls("pc-recent", null); run(); return; }
      if (e.target.closest(".sr")) remember(inp.value);
    });
    document.addEventListener("keydown", function (e) {
      const tag = (document.activeElement || {}).tagName;
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag) && !document.querySelector("dialog[open]"))) { e.preventDefault(); open(); }
    });
  };

  /* ---------- D4 Alifbo tanlash ---------- */
  const ALPHAS = ["new", "latin", "cyr"];
  function alphaWalk(root) {
    if (typeof ALPHA === "undefined" || ALPHA === "new" || LANG !== "uz") return;
    const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { const p = n.parentNode; return p && !/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT)$/.test(p.nodeName) && n.nodeValue.trim() ? 1 : 2; } }), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) { const v = toUzScript(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
  }
  function alpha() {
    const foot = $("ckOpen"); if (!foot || LANG !== "uz") return;
    const cur = typeof ALPHA === "undefined" ? "new" : ALPHA;
    foot.insertAdjacentHTML("afterend", ' · <button class="link-btn" id="alphaBtn" type="button" aria-label="' + esc(t("v3.alpha")) + '">' + esc(t("v3.alpha.short") + ": " + t("v3.alpha." + cur)) + "</button>");
    $("alphaBtn").addEventListener("click", function () {
      const nx = ALPHAS[(ALPHAS.indexOf(cur) + 1) % 3]; ls("pc-alpha", nx);
      if (USER && db) db.collection("users").doc(USER.uid).update({ alpha: nx }).catch(function () {});
      const u = new URL(location.href); location.href = u.toString();
    });
    if (cur !== "new") {
      document.documentElement.lang = cur === "cyr" ? "uz-Cyrl" : "uz-Latn"; alphaWalk(document.body);
      let tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { alphaWalk(document.body); }, 120); }).observe(document.body, { childList: true, subtree: true });
    }
  }

  /* ---------- E2 Avtomatik xato hisoboti ---------- */
  function errorLog() {
    if (!db || PAGE === "admin") return; let sent = 0; const seen = {};
    const report = function (msg, src) {
      msg = String(msg || "").slice(0, 300); if (!msg || /^Script error|ResizeObserver|extension:|Non-Error promise/.test(msg) || sent >= 3 || seen[msg]) return;
      seen[msg] = 1; sent++;
      db.collection("errors").add({ msg: msg, src: String(src || "").slice(0, 200), page: (location.pathname + location.search).slice(0, 80), ua: String(navigator.userAgent).slice(0, 200), created: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {});
    };
    addEventListener("error", function (e) { if (e.filename && e.filename.indexOf(location.origin) !== 0) return; report(e.message, (e.filename || "") + ":" + (e.lineno || 0)); });
    addEventListener("unhandledrejection", function (e) { const r = e.reason; if (r && (r.code === "permission-denied" || r.code === "unavailable" || /network|Failed to fetch/i.test(r.message || ""))) return; report("promise: " + (r && (r.message || r.code) || r), ""); });
  }

  /* ---------- F6 Oflayn holat ---------- */
  function offline() {
    const bar = function () { let b = $("offBar"); const off = navigator.onLine === false;
      if (off && !b) { document.body.insertAdjacentHTML("afterbegin", '<div class="off-bar" id="offBar" role="status">' + esc(t("v3.offline")) + "</div>"); }
      else if (!off && b) { b.remove(); toast(t("v3.online"), "ok"); } };
    addEventListener("online", bar); addEventListener("offline", bar); if (navigator.onLine === false) bar();
  }

  /* ---------- G1 3D piksel-logotip ---------- */
  function logo3d() {
    const btn = $("logoBtn"); if (!btn || PAGE !== "home" || btn.querySelector(".l3d")) return;
    const mark = qs(".mark", btn); if (!mark) return;
    const N = 9, wrap = document.createElement("span"); wrap.className = "l3d"; wrap.setAttribute("aria-hidden", "true");
    let h = ""; for (let i = 0; i < N; i++) h += '<svg class="l3d-l" viewBox="0 0 555 555" style="--z:' + (i - (N - 1) / 2) * 7 + "px;--b:" + (0.55 + 0.45 * i / (N - 1)) + '"><use href="#logo"/></svg>';
    wrap.innerHTML = h; mark.style.visibility = "hidden"; btn.appendChild(wrap);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rx = -12, ry = 18, tx = -12, ty = 18, raf = 0;
    const set = function () { wrap.style.transform = "rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg)"; };
    set(); if (reduce) return;
    const tick = function () { rx += (tx - rx) * 0.12; ry += (ty - ry) * 0.12; set(); raf = (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.05) ? requestAnimationFrame(tick) : 0; };
    const aim = function (x, y) { const r = btn.getBoundingClientRect(), dx = (x - (r.left + r.width / 2)) / Math.max(innerWidth / 2, 200), dy = (y - (r.top + r.height / 2)) / Math.max(innerHeight / 2, 200); ty = Math.max(-1, Math.min(1, dx)) * 38; tx = -Math.max(-1, Math.min(1, dy)) * 30; if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("pointermove", function (e) { aim(e.clientX, e.clientY); }, { passive: true });
    let ph = 0; if (matchMedia("(pointer: coarse)").matches) setInterval(function () { ph += 0.08; ty = 22 * Math.sin(ph); tx = -10 + 8 * Math.cos(ph * 0.7); if (!raf) raf = requestAnimationFrame(tick); }, 60);
  }

  /* ---------- G2 Fon musiqasi (8-bit ambient, sukut bo'yicha o'chiq) ---------- */
  function music() {
    const foot = $("ckOpen"); if (!foot) return;
    let on = ls("pc-music") === "on", ctx = null, master = null, timer = 0, step = 0, nextT = 0;
    const PENTA = [0, 3, 5, 7, 10], BASE = 220, mk = function (semi) { return BASE * Math.pow(2, semi / 12); };
    const note = function (f, t0, dur, type, vol, dest) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05); };
    const sched = function () {
      while (nextT < ctx.currentTime + 0.6) {
        const bar = Math.floor(step / 8) % 4, root = [0, -4, -2, -5][bar], i = step % 8;
        if (i === 0) note(mk(root - 12), nextT, 1.9, "triangle", 0.22, master);
        if (i % 2 === 0 || Math.random() < 0.3) note(mk(root + 12 + PENTA[(step * 3 + bar) % 5] + (i > 5 ? 12 : 0)), nextT, 0.42, "square", 0.05, master);
        step++; nextT += 0.28;
      }
    };
    const start = function () {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      if (!ctx) { ctx = new C(); master = ctx.createGain(); master.gain.value = 0; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400; master.connect(lp); lp.connect(ctx.destination); }
      if (ctx.resume) ctx.resume(); nextT = ctx.currentTime + 0.05; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
      clearInterval(timer); timer = setInterval(sched, 150); sched();
    };
    const stop = function () { clearInterval(timer); timer = 0; if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); setTimeout(function () { if (!on && ctx && ctx.suspend) ctx.suspend(); }, 600); } };
    foot.insertAdjacentHTML("afterend", ' · <button class="link-btn" id="musBtn" type="button" aria-pressed="' + on + '">' + esc(t(on ? "v3.music.on" : "v3.music.off")) + "</button>");
    const b = $("musBtn");
    b.addEventListener("click", function () { on = !on; ls("pc-music", on ? "on" : "off"); b.setAttribute("aria-pressed", on); b.textContent = t(on ? "v3.music.on" : "v3.music.off"); on ? start() : stop(); });
    document.addEventListener("visibilitychange", function () { if (!on || !ctx) return; if (document.hidden) { clearInterval(timer); ctx.suspend && ctx.suspend(); } else { start(); } });
    // brauzerlar avtomatik ovozga ruxsat bermaydi: avval yoqilgan bo'lsa, birinchi bosishda davom etadi
    if (on) { const first = function () { removeEventListener("pointerdown", first); if (on) start(); }; addEventListener("pointerdown", first); }
  }

  /* ---------- G4 Telegram Mini App: tebranish ---------- */
  function haptics() {
    if (typeof TG === "undefined" || !TG.active || !TG.haptic) return;
    document.addEventListener("click", function (e) { if (e.target.closest(".btn,.fav,.rx-b,.chip-r,.tabs button,[role=tab]")) TG.haptic("light"); }, true);
    const orig = toast; toast = function (m, type, a) { if (type === "ok") TG.haptic("success"); else if (type === "err") TG.haptic("error"); return orig(m, type, a); };
  }

  api.init = function () {
    seasons(); tgHash(); tgLogin(); onUser(tgAuto); onUser(streak); onUser(cloudLib); alpha(); errorLog(); offline(); logo3d(); music(); haptics();
  };
  return api;
})();
