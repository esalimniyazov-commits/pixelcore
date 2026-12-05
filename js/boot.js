/* PixelCore Studio — boot (<head>da, sahifa chizilishidan oldin). Piksel-splash (sessiyada bir marta) va sahifa-o'tish pardasi uchun
   <html>ga sinf qo'yadi va fx-trans.css'ni yuklaydi. Hech narsa yubormaydi; faqat sessionStorage: pc-sp (splash ko'rsatildi), pc-tr (parda vaqti), pc-tg (Telegram). */
(function () {
  try {
    var d = document.documentElement, ss = window.sessionStorage;
    if (/tgWebApp/.test(location.hash + location.search)) ss.setItem("pc-tg", "1");           // Telegram Mini App: o'z splash'i bor
    if (window.TelegramWebviewProxy) ss.setItem("pc-tg", "1");
    // 3.0 (tezlik): Telegram skripti faqat Mini App ichida, sahifa chizilishidan oldin yuklanadi — oddiy tashrifchida hech narsa kutilmaydi
    if (ss.getItem("pc-tg") === "1") document.write('<script src="https://telegram.org/js/telegram-web-app.js"><\/script>');
    var skip = ss.getItem("pc-tg") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tr = +(ss.getItem("pc-tr") || 0); if (tr) ss.removeItem("pc-tr");
    var cls = "";
    if (!skip) { if (tr && Date.now() - tr < 5000) cls = "tr-in"; else if (!ss.getItem("pc-sp")) { ss.setItem("pc-sp", "1"); cls = "sp"; } }
    if (cls) { d.classList.add(cls); var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "fx-trans.css"; l.id = "fxTrans"; document.head.appendChild(l); }
    addEventListener("pageshow", function (e) { if (e.persisted) d.classList.remove("sp", "tr-in", "tr-out"); });
  } catch (e) {}
})();
