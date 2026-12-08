/* PixelCore 3.2 — mavzu (to'q / yorug' / tizimga mos). <head> ichida, sahifa chizilishidan OLDIN ishlaydi (miltillash bo'lmasin).
   Saqlash: localStorage "pc-theme" = dark | light | auto. Standart — dark (studiya uslubi). Mini App ichida tanlov bo'lmasa Telegram mavzusiga ergashadi. */
(function () {
  var d = document.documentElement, pref = "dark";
  try { pref = localStorage.getItem("pc-theme") || ""; } catch (e) {}
  var wa = window.Telegram && window.Telegram.WebApp;
  if (!pref) pref = (wa && wa.initData && wa.colorScheme) ? "auto" : "dark";
  if (pref !== "dark" && pref !== "light" && pref !== "auto") pref = "dark";
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  function eff() { return pref === "auto" ? ((wa && wa.initData && wa.colorScheme) ? wa.colorScheme : (mq && mq.matches ? "light" : "dark")) : pref; }
  function apply() {
    var t = eff(); d.dataset.theme = t; d.dataset.themePref = pref;
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "light" ? "#f6f3ff" : "#06040c");
    d.style.colorScheme = t;
  }
  apply();
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (pref === "auto") { apply(); window.dispatchEvent(new Event("pc-theme")); } });
  window.PCTheme = {
    get: function () { return pref; }, eff: eff,
    set: function (p) { pref = (p === "light" || p === "auto") ? p : "dark"; try { localStorage.setItem("pc-theme", pref); } catch (e) {} apply(); window.dispatchEvent(new Event("pc-theme")); },
    cycle: function () { this.set(pref === "dark" ? "light" : pref === "light" ? "auto" : "dark"); return pref; }
  };
})();
