/* PixelCore Studio 3.2 — dizayn mantiqi: mavzu tugmasi, mobil pastki panel, kursor nuri, PixelCore ID rasmi, Telegram ranglari.
   Mavzuning o'zi js/theme.js da (sahifa chizilishidan oldin). Hamma narsa ixtiyoriy: xato bo'lsa sayt eskicha ishlayveradi. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var tt = function (k, fb) { try { return typeof t === "function" && typeof DICT !== "undefined" && DICT[k] ? t(k) : fb; } catch (e) { return fb; } };
  var wa = window.Telegram && window.Telegram.WebApp, inTg = !!(wa && wa.initData);
  var ICON = {
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18.5 14h.01"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h6M8 12h6M8 16h4"/></svg>',
    services: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
  };
  // ---- Telegram Mini App ranglari mavzuga mos
  function paintTg() {
    if (!inTg || !window.PCTheme) return;
    var bg = PCTheme.eff() === "light" ? "#f6f3ff" : "#06040c";
    try { if (wa.setHeaderColor) wa.setHeaderColor(bg); } catch (e) {}
    try { if (wa.setBackgroundColor) wa.setBackgroundColor(bg); } catch (e) {}
    try { if (wa.setBottomBarColor) wa.setBottomBarColor(bg); } catch (e) {}
  }
  // ---- mavzu tugmasi
  function themeBtn() {
    var tools = document.querySelector("#site-header .tools"); if (!tools || $("themeBtn") || !window.PCTheme) return !!$("themeBtn");
    var b = document.createElement("button"); b.type = "button"; b.id = "themeBtn"; b.className = "theme-btn";
    var paint = function () {
      var p = PCTheme.get(), name = tt("theme." + p, p);
      b.innerHTML = ICON[p]; b.setAttribute("aria-label", tt("theme.label", "Theme") + ": " + name); b.title = name;
    };
    b.addEventListener("click", function () { PCTheme.cycle(); try { if (wa && wa.HapticFeedback) wa.HapticFeedback.selectionChanged(); } catch (e) {} });
    window.addEventListener("pc-theme", function () { paint(); paintTg(); });
    paint(); var ref = $("srchBtn"); tools.insertBefore(b, ref || tools.firstChild); paintTg(); return true;
  }
  // ---- mobil pastki panel
  function bottomNav() {
    if ($("bnav") || document.body.dataset.page === "admin") return !!$("bnav");
    var nav = $("mnav"); if (!nav) return false;
    var page = location.pathname.split("/").pop() || "index.html";
    var items = [["index.html", "home", "nav.home"], ["games.html", "games", "nav.games"], ["news.html", "news", "nav.news"], ["services.html", "services", "nav.services"]];
    var h = '<nav class="bnav" id="bnav" aria-label="' + tt("nav.main", "Main") + '">' + items.map(function (i) {
      var on = page === i[0] || (i[0] === "games.html" && page === "app.html") || (i[0] === "news.html" && page === "article.html");
      return '<a href="' + i[0] + '"' + (on ? ' class="on" aria-current="page"' : "") + ">" + ICON[i[1]] + "<span>" + tt(i[2], i[1]) + "</span></a>";
    }).join("") + '<button type="button" id="bnavAcct"' + (page === "profile.html" ? ' class="on"' : "") + ">" + ICON.user + "<span>" + tt("nav.profile", "Profile") + "</span></button></nav>";
    document.body.insertAdjacentHTML("beforeend", h); document.body.classList.add("has-bnav");
    $("bnavAcct").addEventListener("click", function () { var a = $("acct"); if (a) a.click(); });
    return true;
  }
  // ---- kursor nuri (kartalar, panellar)
  function spotlight() {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    document.addEventListener("pointermove", function (e) {
      var el = e.target && e.target.closest && e.target.closest(".card,.panel,.stat"); if (!el) return;
      if (!el.classList.contains("spot")) el.classList.add("spot");
      var r = el.getBoundingClientRect(); el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }
  // ---- PixelCore ID: karta rasmini saqlash (Mini App'da yuklab olish ishonchsiz — tugma ko'rsatilmaydi)
  function idCard() {
    var aside = document.querySelector("#prof aside.panel"); if (!aside || aside.querySelector(".idsave") || inTg) return;
    var row = aside.querySelector(".row"); if (!row) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "btn sm idsave"; b.textContent = tt("idcard.save", "Save card image");
    row.appendChild(b);
    b.addEventListener("click", function () {
      var W = 960, H = 540, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
      var light = window.PCTheme && PCTheme.eff() === "light";
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, light ? "#ffffff" : "#1a1030"); g.addColorStop(1, light ? "#ece6fb" : "#0a0612"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      var bar = x.createLinearGradient(0, 0, W, 0); bar.addColorStop(0, "#7c3aed"); bar.addColorStop(.6, "#c026d3"); bar.addColorStop(1, "#f59e0b"); x.fillStyle = bar; x.fillRect(0, 0, W, 78);
      x.fillStyle = "#fff"; x.font = "800 26px Inter,Arial,sans-serif"; x.fillText("PIXELCORE ID", 40, 50);
      var name = ($("pn") && $("pn").textContent) || "", lvEl = aside.querySelector("b"), lv = lvEl ? lvEl.textContent : "", xpEl = lvEl && lvEl.nextElementSibling, xp = xpEl ? xpEl.textContent.replace(/^\s*·\s*/, "") : "";
      var pct = parseFloat((aside.querySelector(".lvl i") || { style: {} }).style.width) || 0;
      var ink = light ? "#1b1230" : "#f1ecff", mute = light ? "#645a80" : "#9d90b8";
      var done = function (av) {
        if (av) { x.save(); x.beginPath(); x.rect(60, 130, 220, 220); x.clip(); x.drawImage(av, 60, 130, 220, 220); x.restore(); x.strokeStyle = "#a855f7"; x.lineWidth = 6; x.strokeRect(60, 130, 220, 220); }
        x.fillStyle = ink; x.font = "800 58px Inter,Arial,sans-serif"; x.fillText(name.slice(0, 18), 320, 200);
        x.fillStyle = mute; x.font = "600 28px Inter,Arial,sans-serif"; x.fillText(lv + (xp ? "  ·  " + xp : ""), 320, 252);
        x.fillStyle = light ? "#e4daf7" : "#2a1b45"; x.fillRect(320, 290, 540, 22);
        x.fillStyle = "#a855f7"; for (var i = 0; i < Math.floor(540 * pct / 100 / 12); i++) x.fillRect(320 + i * 12, 290, 10, 22);
        var m = new Image(); m.onload = function () { x.imageSmoothingEnabled = false; x.drawImage(m, W - 190, H - 190, 150, 150); out(); }; m.onerror = out; m.src = "mascot/pixi.svg";
      };
      var out = function () {
        x.fillStyle = mute; x.font = "500 22px Inter,Arial,sans-serif"; x.fillText("pixelcore-delta.vercel.app", 40, H - 36);
        c.toBlob(function (bl) { if (!bl) return; var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "pixelcore-id.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, "image/png");
      };
      var svg = document.querySelector("#pav svg");
      if (!svg) return done(null);
      var s = svg.cloneNode(true); s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); if (!s.getAttribute("width")) { s.setAttribute("width", "240"); s.setAttribute("height", "240"); }
      var im = new Image(); im.onload = function () { done(im); }; im.onerror = function () { done(null); };
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s));
    });
  }
  // ---- 3.3: chiqishga sanoq (o'yin sahifasi). Sana "YYYY-MM-DD" — Toshkent kuni boshlanishi (UTC+5) deb olinadi, hamma uchun bir xil vaqt.
  function cdParts(date, nowMs) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || ""); if (!m) return null;
    var target = Date.UTC(+m[1], +m[2] - 1, +m[3]) - 5 * 3600000, diff = target - nowMs;
    if (diff <= 0) return { over: true, today: nowMs - target < 86400000 };
    var sec = Math.floor(diff / 1000);
    return { over: false, d: Math.floor(sec / 86400), h: Math.floor(sec % 86400 / 3600), m: Math.floor(sec % 3600 / 60), s: sec % 60 };
  }
  window.PCCd = { parts: cdParts };
  function countdown() {
    var el = $("gCd"); if (!el || el.dataset.on) return; el.dataset.on = "1";
    var set = function (k, v) { var b = el.querySelector('[data-u="' + k + '"]'); if (b) { var t2 = k === "d" ? String(v) : ("0" + v).slice(-2); if (b.textContent !== t2) b.textContent = t2; } };
    var tick = function () {
      var p = cdParts(el.dataset.date, Date.now());
      if (!p || (p.over && !p.today)) { el.hidden = true; return false; }
      el.hidden = false;
      if (p.over) { var T = $("gCdT"); if (T) T.textContent = tt("game.cdToday", "Releases today!"); el.classList.add("today"); el.querySelector(".cd-row").hidden = true; return false; }
      set("d", p.d); set("h", p.h); set("m", p.m); set("s", p.s); return true;
    };
    if (!tick()) return;
    var iv = setInterval(function () { if (!tick()) clearInterval(iv); }, 1000);
  }
  function init() {
    var tries = 0;
    (function wait() { var a = themeBtn(), b = bottomNav(); if ((!a || !b) && ++tries < 40) setTimeout(wait, 100); })();
    spotlight(); paintTg();
    if (document.body.dataset.page === "app") { var n2 = 0, iv2 = setInterval(function () { countdown(); if ($("gCd") || ++n2 > 40) clearInterval(iv2); }, 250); }
    if (document.body.dataset.page === "profile") { var n = 0, iv = setInterval(function () { idCard(); if (++n > 60) clearInterval(iv); }, 500); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
