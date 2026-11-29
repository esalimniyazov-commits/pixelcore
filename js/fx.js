"use strict";
/* PixelCore Studio — qulaylik va jilo (fx). js/core.js boot'da shu faylni yuklaydi (admin sahifasidan tashqari).
   Nima qiladi: kursor nuri, kartalar 3D qiyaligi + chegara nuri, scroll'da paydo bo'lish va raqamlarni sanab chiqish,
   bosish effekti, yurakcha uchqunlari, klaviatura yorliqlari (/ ? G+harf), scroll chizig'i va "tepaga" tugmasi.
   Tashqi kutubxona yo'q. prefers-reduced-motion: harakatli narsalar o'chadi (klaviatura, scroll chizig'i, tugma qoladi). */
const FX = (function () {
  // "12" yoki "1,234" / "1 234" / "1.234" (butun son); "2.5" yoki "3K" emas
  function parseCount(txt) {
    const s = String(txt).trim();
    if (!/^(\d+|\d{1,3}([.,\s\u00a0\u202f]\d{3})+)$/.test(s)) return null;
    const n = +s.replace(/\D/g, ""); return isFinite(n) && n < 1e9 ? n : null;
  }
  const ease = function (x) { return 1 - Math.pow(1 - x, 3); };
  // kun vaqti: 5–8 tong, 8–17 kun, 17–21 shom, qolgani tun
  function todOf(h) { return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 21 ? "dusk" : "night"; }
  // 8-bit ovozlar: [chastota Hz, boshlanish ms, davomiyligi ms, to'lqin, balandlik]
  const SFX = {
    click: [[880, 0, 40, "square", 0.05], [1320, 28, 40, "square", 0.04]],
    on: [[523, 0, 70, "square", 0.05], [659, 70, 70, "square", 0.05], [784, 140, 120, "square", 0.05]],
    off: [[784, 0, 70, "square", 0.05], [587, 70, 70, "square", 0.05], [392, 140, 120, "square", 0.05]],
    nav: [[392, 0, 60, "triangle", 0.07], [587, 55, 90, "triangle", 0.06]]
  };
  // parallaks fon: tasodifiy piksel "yulduzlar" va piksel bulutlar box-shadow ro'yxati sifatida
  function sprite(rnd, w, h, n, size, color) { const a = []; for (let i = 0; i < n; i++) a.push(Math.floor(rnd() * Math.max(1, w - size)) + "px " + Math.floor(rnd() * Math.max(1, h - size)) + "px 0 0 " + color); return a.join(","); }
  const CLOUDS = [[[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]], [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [2, 2], [3, 2]]];
  function cloudShadow(ox, oy, cells, b, color) { return cells.map(function (c) { return (ox + c[0] * b) + "px " + (oy + c[1] * b) + "px 0 0 " + color; }).join(","); }
  const GO = [["h", "home", "index.html"], ["g", "games", "games.html"], ["n", "news", "news.html"], ["s", "services", "services.html"], ["a", "about", "about.html"], ["c", "contact", "contact.html"]];
  if (typeof document === "undefined") return { parseCount: parseCount, ease: ease, GO: GO, todOf: todOf, SFX: SFX, sprite: sprite, cloudShadow: cloudShadow, CLOUDS: CLOUDS };

  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const inApp = typeof TG !== "undefined" && TG.active;
  let navTo = function (u) { location.href = u; };   // curtain() piksel-pardali variantga almashtiradi
  if (!reduce) root.classList.add("fx");
  if (!reduce && fine && !inApp) root.classList.add("fx-fine");

  /* ---------- 1) kursor nuri + 2) kartalar qiyaligi va chegara nuri ---------- */
  function pointer() {
    const g = document.createElement("div"); g.id = "fxGlow"; g.setAttribute("aria-hidden", "true"); document.body.insertAdjacentElement("afterbegin", g);
    let tx = 0, ty = 0, raf = 0, shown = false, cur = null;
    function frame() { raf = 0; g.style.transform = "translate3d(" + (tx - 260) + "px," + (ty - 260) + "px,0)"; }
    function leave(c) {
      c.classList.remove("tilting");
      ["--rx", "--ry", "--px", "--py"].forEach(function (k) { c.style.removeProperty(k); });
    }
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; g.classList.add("on"); }
      if (!raf) raf = requestAnimationFrame(frame);
      const c = e.target && e.target.closest ? e.target.closest(".card, .g-cover") : null;
      if (cur && cur !== c) leave(cur);
      if (c) {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
        if (c.matches(".card[data-id], .card.post, .g-cover")) { // o'yin va yangilik kartalari
          c.classList.add("tilting");
          c.style.setProperty("--ry", ((x / r.width - 0.5) * 9).toFixed(2) + "deg");
          c.style.setProperty("--rx", ((0.5 - y / r.height) * 7).toFixed(2) + "deg");
          c.style.setProperty("--px", (-(x / r.width - 0.5) * 14).toFixed(1) + "px");
          c.style.setProperty("--py", (-(y / r.height - 0.5) * 10).toFixed(1) + "px");
        }
      }
      cur = c;
    }, { passive: true });
    root.addEventListener("mouseleave", function () { g.classList.remove("on"); shown = false; if (cur) { leave(cur); cur = null; } });
  }

  /* ---------- 3) scroll'da paydo bo'lish + raqamlarni sanab chiqish ---------- */
  function reveal() {
    if (!("IntersectionObserver" in window)) return;
    const SEL = ".grid > *, .news > *, .stats > *, .tech > *, .sysg > *, .srv-grid > *, .pkg-grid > *, .team > *";
    const done = new WeakSet();   // animatsiya faqat konteynerning birinchi to'ldirilishida (qidiruv/filtr qayta chizganda miltillamasin)
    const ok = function (el) { return el.nodeType === 1 && !el.classList.contains("skel") && !el.classList.contains("fx-sr") && !el.closest("dialog,[hidden],.hero"); };
    const io = new IntersectionObserver(function (items) {
      const vis = items.filter(function (it) { return it.isIntersecting; }).sort(function (a, b) { return (a.target.compareDocumentPosition(b.target) & 4) ? -1 : 1; });
      vis.forEach(function (it, k) {
        const el = it.target; io.unobserve(el);
        el.style.setProperty("--d", Math.min(k, 6) * 70 + "ms"); el.classList.add("in");
        const b = el.matches(".stat") ? el.querySelector("b") : null; if (b) countUp(b);
        setTimeout(function () { el.classList.remove("rv", "in"); el.style.removeProperty("--d"); }, 1100 + Math.min(k, 6) * 70);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    function take(nodes) {
      const byParent = new Map();
      nodes.forEach(function (n) { if (ok(n) && n.parentElement && !done.has(n.parentElement)) { const a = byParent.get(n.parentElement) || []; a.push(n); byParent.set(n.parentElement, a); } });
      byParent.forEach(function (list, parent) { done.add(parent); list.forEach(function (n) { n.classList.add("rv"); io.observe(n); }); });
    }
    function scan(n) { const out = []; if (n.matches && n.matches(SEL)) out.push(n); if (n.querySelectorAll) n.querySelectorAll(SEL).forEach(function (x) { out.push(x); }); return out; }
    take(scan(document.body));
    new MutationObserver(function (ms) { const out = []; ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n).forEach(function (x) { out.push(x); }); }); }); if (out.length) take(out); })
      .observe(document.body, { childList: true, subtree: true });
    addEventListener("beforeprint", function () { document.querySelectorAll(".rv").forEach(function (e) { e.classList.remove("rv"); }); });
  }
  function countUp(b) {
    const end = parseCount(b.textContent); if (end === null || end < 2) return;
    const full = b.textContent, t0 = performance.now(), dur = Math.min(1200, 500 + end * 4); let last = "";
    b.textContent = "0"; last = "0";
    requestAnimationFrame(function step(now) {
      if (b.textContent !== last) return;                       // ilova qiymatni o'zi o'zgartirgan — aralashmaymiz
      const p = Math.min(1, (now - t0) / dur);
      if (p >= 1) { b.textContent = full; return; }
      last = Math.round(end * ease(p)).toLocaleString(); b.textContent = last; requestAnimationFrame(step);
    });
  }

  /* ---------- 6) bosish effekti + yurakcha uchqunlari ---------- */
  function sparks(el) {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, C = ["#c084fc", "#f9a8d4", "#fcd34d", "#e9d5ff"];
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("i"); s.className = "fx-spark"; s.setAttribute("aria-hidden", "true");
      s.style.left = cx - 2 + "px"; s.style.top = cy - 2 + "px"; s.style.background = C[i % C.length]; document.body.appendChild(s);
      const a = (i / 9) * 6.283 + Math.random() * 0.5, d = 26 + Math.random() * 18;
      const an = s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) scale(.4)", opacity: 0 }], { duration: 560, easing: "cubic-bezier(.2,.7,.3,1)" });
      an.onfinish = function () { s.remove(); };
    }
  }
  function press() {
    const SELP = ".btn,.pill,.ib,.chip,.tabs button,.seg button,.fav,.fx-top";
    document.addEventListener("pointerdown", function (e) {
      const b = e.target.closest ? e.target.closest(SELP) : null; if (!b || b.disabled) return;
      b.classList.remove("fx-press"); void b.offsetWidth; b.classList.add("fx-press");
    }, { passive: true });
    document.addEventListener("animationend", function (e) { if (e.animationName === "fxpress" || e.animationName === "fxpop") e.target.classList.remove("fx-press", "fx-pop"); });
    document.addEventListener("click", function (e) {   // core.js dagi handler birinchi ishlaydi, shuning uchun .on holati yangi
      const b = e.target.closest ? e.target.closest(".fav") : null; if (!b) return;
      if (b.classList.contains("on")) { b.classList.remove("fx-pop"); void b.offsetWidth; b.classList.add("fx-pop"); sparks(b); }
    });
  }

  /* ---------- 7) klaviatura yorliqlari ---------- */
  function keys() {
    const hint = document.createElement("div"); hint.id = "fxKeys"; hint.hidden = true; hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = "<kbd>G</kbd> + " + GO.map(function (r) { return "<kbd>" + r[0] + "</kbd>"; }).join(" "); document.body.appendChild(hint);
    document.body.insertAdjacentHTML("beforeend", '<dialog id="kbDlg" aria-labelledby="kbT"><h2 id="kbT" style="font-size:22px;margin-bottom:14px">' + esc(t("kb.title")) + '</h2><div class="kb-list">' +
      '<div><span><kbd>/</kbd></span><b>' + esc(t("kb.search")) + "</b></div>" +
      GO.map(function (r) { return "<div><span><kbd>G</kbd> <kbd>" + r[0].toUpperCase() + "</kbd></span><b>" + esc(t("nav." + r[1])) + "</b></div>"; }).join("") +
      '<div><span><kbd>?</kbd></span><b>' + esc(t("kb.help")) + '</b></div><div><span><kbd>Esc</kbd></span><b>' + esc(t("common.close")) + '</b></div></div>' +
      '<button class="btn sm" id="kbClose" type="button" style="margin-top:16px;width:100%">' + esc(t("common.close")) + "</button></dialog>");
    const dlg = document.getElementById("kbDlg");
    document.getElementById("kbClose").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    if (fine) { // sichqoncha/klaviatura bor qurilmada pastki qismga havola
      const ck = document.getElementById("ckOpen");
      if (ck) { ck.insertAdjacentHTML("afterend", ' · <button class="link-btn" id="kbOpen" type="button">' + esc(t("kb.open")) + "</button>"); document.getElementById("kbOpen").addEventListener("click", function () { dlg.showModal(); }); }
    }
    let gAt = 0, gT = 0;
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const tg = e.target; if (tg && tg.closest && tg.closest("input,textarea,select,[contenteditable=''],[contenteditable='true']")) return;
      const k = e.key;
      if (k === "?") { e.preventDefault(); if (dlg.open) dlg.close(); else if (!document.querySelector("dialog[open]")) dlg.showModal(); return; }
      if (document.querySelector("dialog[open]")) return;
      // "/" (va Ctrl+K) qidiruvni ochishni core.js o'zi bajaradi
      if (gAt && Date.now() - gAt < 1300) {
        const r = GO.filter(function (x) { return x[0] === k.toLowerCase(); })[0];
        gAt = 0; clearTimeout(gT); hint.hidden = true;
        if (r) { e.preventDefault(); navTo(r[2]); } return;
      }
      if (k === "g" || k === "G") { gAt = Date.now(); hint.hidden = false; clearTimeout(gT); gT = setTimeout(function () { gAt = 0; hint.hidden = true; }, 1300); }
    });
  }

  /* ---------- 8) scroll chizig'i + "tepaga" tugmasi ---------- */
  function progress() {
    const bar = document.createElement("div"); bar.id = "fxBar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
    const top = document.createElement("button"); top.className = "fx-top"; top.type = "button"; top.hidden = true; top.textContent = "↑"; top.setAttribute("aria-label", t("ui.top"));
    document.body.appendChild(bar); document.body.appendChild(top);
    const fill = bar.firstChild; let raf = 0;
    function upd() {
      raf = 0; const h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      bar.classList.toggle("on", h > 40 && y > 4); fill.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ")";
      top.hidden = !(h > 600 && y > 700);
    }
    addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener("resize", upd);
    top.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    upd();
  }


  /* ---------- 3) kun vaqtiga qarab fon nuri ---------- */
  function tod() {
    const el = document.createElement("div"); el.id = "fxTod"; el.setAttribute("aria-hidden", "true");
    const bg = document.getElementById("bgc"); if (bg) bg.insertAdjacentElement("afterend", el); else document.body.insertAdjacentElement("afterbegin", el);
    const q = new URLSearchParams(location.search).get("tod"), forced = ["dawn", "day", "dusk", "night"].indexOf(q) >= 0 ? q : "";   // ?tod=night — sinash uchun
    function set() { root.dataset.tod = forced || todOf(new Date().getHours()); }
    set(); setInterval(set, 300000);
  }

  /* ---------- 2) parallaks piksel fon (bosh sahifa hero'si) ---------- */
  function parallax() {
    if (PAGE !== "home") return;
    const hero = document.querySelector(".hero"); if (!hero) return;
    const box = document.createElement("div"); box.className = "fx-par"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<div class="l1"><i></i></div><div class="l2"><i></i></div><div class="l3"><i></i></div>';
    hero.insertAdjacentElement("afterbegin", box);
    const L = [box.querySelector(".l1"), box.querySelector(".l2"), box.querySelector(".l3")], DX = [6, 14, 30], DS = [0.03, 0.08, 0.16];
    function paint(layer, size, bgc, shadow) { const i = layer.firstChild; i.style.width = i.style.height = size + "px"; i.style.background = bgc; i.style.boxShadow = shadow; }
    function build() {
      const r = box.getBoundingClientRect(), w = Math.max(320, r.width | 0), h = Math.max(300, r.height | 0), sm = w < 700, rnd = Math.random;
      paint(L[0], 2, "rgba(233,213,255,.65)", sprite(rnd, w, h, sm ? 34 : 70, 2, "rgba(233,213,255,.65)"));
      paint(L[1], 4, "rgba(168,85,247,.5)", sprite(rnd, w, h, sm ? 14 : 28, 4, "rgba(168,85,247,.5)"));
      const sh = []; for (let k = 0; k < (sm ? 2 : 4); k++) sh.push(cloudShadow(Math.floor(rnd() * Math.max(1, w - 100)), Math.floor(h * (0.06 + rnd() * 0.72)), CLOUDS[k % 2], 14, "rgba(" + (k % 2 ? "99,102,241" : "168,85,247") + ",.16)"));
      paint(L[2], 14, "transparent", sh.join(","));
    }
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function frame() {
      raf = 0; cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; const sy = scrollY;
      L.forEach(function (l, i) { l.style.transform = "translate3d(" + (cx * DX[i]).toFixed(1) + "px," + (cy * DX[i] - sy * DS[i]).toFixed(1) + "px,0)"; });
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    if (fine) document.addEventListener("pointermove", function (e) { if (e.pointerType && e.pointerType !== "mouse") return; tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; kick(); }, { passive: true });
    addEventListener("scroll", kick, { passive: true });
    let rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 250); });
    build(); frame();
  }

  /* ---------- 4) 8-bit ovoz effektlari (sukut bo'yicha O'CHIQ; pastki qismdagi tugma bilan yoqiladi) ---------- */
  function sfx() {
    let on = false; try { on = localStorage.getItem("pc-sfx") === "on"; } catch (e) {}
    let ctx = null, master = null;
    function ac() {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination); }
      if (ctx.state === "suspended") ctx.resume(); return ctx;
    }
    function play(name) {
      if (!on || document.hidden) return; const c = ac(); if (!c) return; const t0 = c.currentTime;
      (SFX[name] || []).forEach(function (n) {
        const o = c.createOscillator(), g = c.createGain(), s = t0 + n[1] / 1000, e = s + n[2] / 1000;
        o.type = n[3]; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(n[4], s + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, e);
        o.connect(g); g.connect(master); o.start(s); o.stop(e + 0.02);
      });
    }
    const ck = document.getElementById("ckOpen");
    if (ck) {
      ck.insertAdjacentHTML("afterend", ' · <button class="link-btn" id="sfxBtn" type="button" aria-pressed="' + on + '">' + esc(t(on ? "sfx.on" : "sfx.off")) + "</button>");
      const b = document.getElementById("sfxBtn");
      b.addEventListener("click", function () {
        on = !on; try { localStorage.setItem("pc-sfx", on ? "on" : "off"); } catch (e) {}
        b.textContent = t(on ? "sfx.on" : "sfx.off"); b.setAttribute("aria-pressed", String(on)); if (on) play("on");
      });
    }
    const SELS = ".btn,.pill,.ib,.chip,.tabs button,.seg button,.g-chips a,.g-arr,.fx-top";
    document.addEventListener("pointerdown", function (e) { const b = e.target.closest ? e.target.closest(SELS) : null; if (b && !b.disabled) play("click"); }, { passive: true });
    document.addEventListener("click", function (e) { const b = e.target.closest ? e.target.closest(".fav") : null; if (b) play(b.classList.contains("on") ? "on" : "off"); });
    return play;
  }

  /* ---------- 1) piksel-parda: ichki havolalarda sahifa o'tishi ---------- */
  function curtain(play) {
    let skipSess = false; try { skipSess = !!sessionStorage.getItem("pc-tg"); } catch (e) {}
    if (reduce || inApp || skipSess) return;
    if (!document.getElementById("fxTrans")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "fx-trans.css"; l.id = "fxTrans"; document.head.appendChild(l); }
    navTo = function (url) {
      if (root.classList.contains("tr-out")) return;
      root.classList.add("tr-out"); try { sessionStorage.setItem("pc-tr", String(Date.now())); } catch (e) {}
      play("nav"); setTimeout(function () { location.href = url; }, 300);
    };
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest ? e.target.closest("a[href]") : null; if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.link) return;
      let u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || /^\/api\//.test(u.pathname) || /admin\.html$/.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.search === location.search) return;   // sahifa ichidagi #havola
      e.preventDefault(); navTo(u.href);
    });
  }

  tod(); const playSfx = sfx();
  if (!reduce && fine && !inApp) pointer();
  if (!reduce) { reveal(); press(); parallax(); curtain(playSfx); }
  keys(); progress();
  return { parseCount: parseCount, ease: ease, GO: GO, todOf: todOf, SFX: SFX, sprite: sprite, cloudShadow: cloudShadow, CLOUDS: CLOUDS };
})();
if (typeof module !== "undefined" && module.exports) module.exports = FX;
