"use strict";
/* PixelCore 3.0 — sahifaga xos qismlar: G'oyalar banki, Holat, Buyurtma ustasi, Katalog 2.0, Telegram kanal, kutubxona (profil), forma yordamchilari. */
const V3P = (function () {
  const api = {}, FVd = function () { return firebase.firestore.FieldValue; };
  const empty2 = function (k) { return '<p class="empty">' + esc(t(k)) + "</p>"; };

  /* ---------- B2 G'oyalar banki ---------- */
  const IST = ["new", "planned", "doing", "done", "rejected"];
  PAGES.ideas = async function () {
    const box = $("ideasBox"); if (!box) return;
    if (!db) { box.innerHTML = empty2("auth.nofb"); return; }
    let ideas = [], mine = {}, sort = "top", flt = "";
    async function load() {
      try { const s = await db.collection("ideas").limit(200).get(); ideas = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); } catch (e) { box.querySelector("#ideaList").innerHTML = empty2("common.loadfail"); return; }
      mine = {};
      if (USER) { try { const v = await db.collection("idea_votes").where("uid", "==", USER.uid).get(); v.forEach(function (d) { mine[d.data().ideaId] = 1; }); } catch (e) {} }
      draw();
    }
    function draw() {
      const a = ideas.filter(function (i) { return !flt || i.status === flt; }).sort(function (x, y) { return sort === "new" ? ms(y.created) - ms(x.created) : (y.votes || 0) - (x.votes || 0) || ms(y.created) - ms(x.created); });
      $("ideaList").innerHTML = a.length ? a.map(function (i) {
        const adm = V3.isAdminUser(), own = USER && USER.uid === i.uid;
        return '<article class="idea" data-id="' + esc(i.id) + '"><button type="button" class="vote' + (mine[i.id] ? " on" : "") + '" data-vote="' + esc(i.id) + '" aria-pressed="' + !!mine[i.id] + '" aria-label="' + esc(t(mine[i.id] ? "ideas.voted" : "ideas.vote")) + '"><span aria-hidden="true">▲</span><b>' + (i.votes || 0) + '</b></button><div class="ib"><div class="meta"><span class="ist ist-' + esc(i.status || "new") + '">' + esc(t("ideas.st." + (IST.indexOf(i.status) >= 0 ? i.status : "new"))) + "</span> " + esc(i.name || "") + " · " + esc(dateStr(i.created)) + "</div><h3>" + esc(i.title) + '</h3><p>' + esc(i.text) + "</p>" +
          (adm ? '<select class="field sm" data-st="' + esc(i.id) + '" aria-label="' + esc(t("ideas.filter")) + '">' + IST.map(function (s) { return '<option value="' + s + '"' + (s === (i.status || "new") ? " selected" : "") + ">" + esc(t("ideas.st." + s)) + "</option>"; }).join("") + "</select>" : "") +
          (adm || own ? ' <button type="button" class="link-btn" data-idel="' + esc(i.id) + '">' + esc(t("common.delete")) + "</button>" : "") + "</div></article>";
      }).join("") : empty2("ideas.none");
    }
    box.innerHTML = '<form id="ideaForm" class="panel stack" hidden><input class="field" id="idT" maxlength="80" required placeholder="' + esc(t("ideas.title")) + '" aria-label="' + esc(t("ideas.title")) + '"><textarea class="field" id="idX" maxlength="600" required placeholder="' + esc(t("ideas.text")) + '" aria-label="' + esc(t("ideas.text")) + '"></textarea><button class="btn primary" type="submit">' + esc(t("ideas.send")) + '</button><p class="err" id="idM" role="status"></p></form><p id="ideaLogin" class="panel" hidden>' + esc(t("ideas.login")) + ' <button class="btn sm primary" id="idLg" type="button">' + esc(t("auth.login")) + '</button></p>' +
      '<div class="idea-tools"><label>' + esc(t("ideas.filter")) + ' <select class="field sm" id="idF"><option value="">' + esc(t("common.all")) + "</option>" + IST.map(function (s) { return '<option value="' + s + '">' + esc(t("ideas.st." + s)) + "</option>"; }).join("") + '</select></label><div class="seg"><button type="button" class="on" data-s="top">' + esc(t("ideas.sort.top")) + '</button><button type="button" data-s="new">' + esc(t("ideas.sort.new")) + '</button></div></div><div id="ideaList"></div>';
    $("idLg").onclick = openAuth;
    onUser(function () { $("ideaForm").hidden = !USER; $("ideaLogin").hidden = !!USER; load(); });
    $("idF").onchange = function () { flt = this.value; draw(); };
    qsa(".idea-tools .seg button", box).forEach(function (b) { b.onclick = function () { sort = b.dataset.s; qsa(".idea-tools .seg button", box).forEach(function (x) { x.classList.toggle("on", x === b); }); draw(); }; });
    $("ideaForm").addEventListener("submit", async function (e) {
      e.preventDefault(); const m = $("idM"); m.className = "err"; m.textContent = ""; if (!requireLogin()) return;
      try { await db.collection("ideas").add({ uid: USER.uid, name: myName(), title: $("idT").value.trim(), text: $("idX").value.trim(), votes: 0, status: "new", created: FVd().serverTimestamp() }); e.target.reset(); m.className = "err ok"; m.textContent = t("ideas.sent"); load(); }
      catch (x) { m.textContent = t("common.error") + ": " + (x.code || x.message); }
    });
    box.addEventListener("click", async function (e) {
      const v = e.target.closest("[data-vote]"), dl = e.target.closest("[data-idel]");
      if (v) {
        if (!requireLogin()) return;
        const id = v.dataset.vote, vr = db.collection("idea_votes").doc(id + "_" + USER.uid), ir = db.collection("ideas").doc(id), bt = db.batch(), on = !!mine[id];
        if (on) { bt.delete(vr); bt.update(ir, { votes: FVd().increment(-1) }); } else { bt.set(vr, { ideaId: id, uid: USER.uid, created: FVd().serverTimestamp() }); bt.update(ir, { votes: FVd().increment(1) }); }
        try { await bt.commit(); const i = ideas.find(function (x) { return x.id === id; }); if (i) i.votes = (i.votes || 0) + (on ? -1 : 1); if (on) delete mine[id]; else mine[id] = 1; draw(); if (typeof TG !== "undefined" && TG.haptic) TG.haptic("light"); }
        catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); }
      }
      if (dl && confirm(t("common.confirmDel"))) { try { await db.collection("ideas").doc(dl.dataset.idel).delete(); load(); } catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); } }
    });
    box.addEventListener("change", async function (e) {
      const s = e.target.closest("[data-st]"); if (!s) return;
      try { await db.collection("ideas").doc(s.dataset.st).update({ status: s.value, statusAt: firebase.firestore.FieldValue.serverTimestamp() }); V3.notifyAuthor("idea", s.dataset.st); const i = ideas.find(function (x) { return x.id === s.dataset.st; }); if (i) i.status = s.value; draw(); } catch (x) { toast(t("common.error") + ": " + (x.code || x.message), "err"); }
    });
  };

  /* ---------- E4 Holat sahifasi ---------- */
  PAGES.status = function () {
    const box = $("statusBox"); if (!box) return;
    const row = function (k, o, extra) {
      const st = !o ? "na" : o.configured === false ? "na" : o.ok ? "up" : "down";
      return '<div class="srow s-' + st + '"><span class="dot" aria-hidden="true"></span><div><b>' + esc(t("status." + k)) + "</b><small>" + esc(t("status." + (st === "na" ? "na" : st === "up" ? "up" : "down"))) + (o && o.ms != null && st !== "na" ? " · " + o.ms + " ms" : "") + (extra || "") + "</small></div></div>";
    };
    async function load() {
      box.setAttribute("aria-busy", "true");
      try {
        const r = await fetch("/api/status", { cache: "no-store" }); if (!r.ok) throw new Error("http" + r.status); const j = await r.json();
        const bad = !j.db.ok || (j.bot && j.bot.configured && !j.bot.ok);
        box.innerHTML = '<div class="sbanner ' + (bad ? "bad" : "good") + '" role="status">' + esc(t(bad ? "status.some" : "status.allOk")) + '</div><div class="srows">' + row("site", j.site) + row("db", j.db) + row("bot", j.bot, j.bot && j.bot.pending ? " · " + t("status.pending", { n: j.bot.pending }) : "") + '</div><p class="muted">' + esc(t("status.at", { t: new Date(j.at).toLocaleTimeString() })) + ' <button class="link-btn" id="stRef" type="button">' + esc(t("status.refresh")) + "</button></p>";
        $("stRef").onclick = load;
      } catch (e) { box.innerHTML = '<div class="sbanner bad" role="status">' + esc(t("status.fail")) + ' <button class="link-btn" id="stRef" type="button">' + esc(t("status.refresh")) + "</button></div>"; $("stRef").onclick = load; }
      box.removeAttribute("aria-busy");
    }
    box.innerHTML = '<p class="muted">' + esc(t("status.check")) + "</p>"; load(); setInterval(function () { if (!document.hidden) load(); }, 60000);
  };

  /* ---------- C1 Buyurtma ustasi ---------- */
  api.wizard = function () {
    const top = qs(".page-top"); if (!top || $("wizOpen") || typeof SERVICES === "undefined") return;
    top.insertAdjacentHTML("beforeend", '<p style="margin-top:14px"><button class="btn primary" id="wizOpen" type="button">🧭 ' + esc(t("wiz.open")) + "</button></p>");
    document.body.insertAdjacentHTML("beforeend", '<dialog id="wizDlg" class="wide" aria-labelledby="wizT"><h2 id="wizT">' + esc(t("wiz.h")) + '</h2><p class="muted" id="wizP"></p><div id="wizBody"></div></dialog>');
    const S = { n: 1, svc: "", qty: 10, pkg: "", deadline: "std", details: "", ref: "", name: "", email: "", tg: "" }, steps = 4;
    const svc = function () { return SERVICES.find(function (x) { return x.id === S.svc; }); };
    const pkgs = function () { const g = PACKAGES.find(function (x) { return x.group === S.svc; }); return g ? g.items : []; };
    const est = function () { const p = pkgs().find(function (x) { return x.id === S.pkg; }); return estimateOrder(svc(), { qty: S.qty, pkgPrice: p && p.price, rush: S.deadline === "rush" }); };
    const money = function (n) { return n ? t("price.from", { n: fmtN(n) }) : t("wiz.agree"); };
    const unitName = function () { const s = svc(); return s && s.per ? t(s.per) : ""; };
    const plain = function (x) { return LANG === "uz" ? uzToLatin(String(x)) : String(x); };   // adminga o'qilishi oson: oddiy lotin
    function brief() { const s = svc(), p = pkgs().find(function (x) { return x.id === S.pkg; }); return briefText({ service: plain(t(s.t)), pkg: p ? plain(t(p.n)) : "", qty: s.per ? S.qty : 0, unit: plain(unitName()), deadline: plain(t("wiz.d." + S.deadline)), estimate: est() ? fmtN(est()) : "", details: S.details, ref: S.ref, tg: S.tg }); }
    function draw() {
      $("wizP").textContent = t("wiz.step", { n: S.n, m: steps }) + " — " + t(["wiz.s1", "wiz.s2", "wiz.s3", "wiz.s4"][S.n - 1]); let h = "";
      if (S.n === 1) h = '<div class="wiz-opts" role="radiogroup" aria-label="' + esc(t("wiz.s1")) + '">' + SERVICES.map(function (x) { return '<label class="wopt' + (x.id === S.svc ? " on" : "") + '"><input type="radio" name="wsvc" value="' + x.id + '"' + (x.id === S.svc ? " checked" : "") + "><span>" + x.icon + " <b>" + esc(t(x.t)) + "</b><small>" + esc(priceText(x)) + "</small></span></label>"; }).join("") + "</div>";
      if (S.n === 2) { const s = svc(), ps = pkgs();
        h = (s.per ? '<label class="lab" for="wQty">' + esc(t("wiz.qty")) + " (" + esc(unitName()) + ')</label><input class="field" id="wQty" type="number" min="1" max="9999" value="' + S.qty + '">' : "") +
          (ps.length ? '<label class="lab" for="wPkg">' + esc(t("wiz.pkg")) + '</label><select class="field" id="wPkg"><option value="">' + esc(t("wiz.noPkg")) + "</option>" + ps.map(function (p) { return '<option value="' + p.id + '"' + (p.id === S.pkg ? " selected" : "") + ">" + esc(t(p.n) + " — " + priceText({ from: p.price })) + "</option>"; }).join("") + "</select>" : "") +
          '<label class="lab" for="wDl">' + esc(t("wiz.deadline")) + '</label><select class="field" id="wDl">' + ["std", "rush", "free"].map(function (k) { return '<option value="' + k + '"' + (k === S.deadline ? " selected" : "") + ">" + esc(t("wiz.d." + k)) + "</option>"; }).join("") + '</select><p class="wiz-est">' + esc(t("wiz.est")) + ": <b id=\"wEst\">" + esc(money(est())) + "</b></p>"; }
      if (S.n === 3) h = '<label class="lab" for="wDet">' + esc(t("wiz.details")) + '</label><textarea class="field" id="wDet" maxlength="900" required>' + esc(S.details) + '</textarea><label class="lab" for="wRef">' + esc(t("wiz.ref")) + '</label><input class="field" id="wRef" maxlength="200" value="' + esc(S.ref) + '">';
      if (S.n === 4) h = '<label class="lab" for="wNm">' + esc(t("wiz.name")) + '</label><input class="field" id="wNm" maxlength="80" required autocomplete="name" value="' + esc(S.name || (USER ? myName() : "")) + '"><label class="lab" for="wEm">' + esc(t("wiz.email")) + '</label><input class="field" id="wEm" type="email" maxlength="120" required autocomplete="email" value="' + esc(S.email || (USER && USER.email) || "") + '"><label class="lab" for="wTg">' + esc(t("wiz.tg")) + '</label><input class="field" id="wTg" maxlength="40" value="' + esc(S.tg) + '"><pre class="wiz-brief" id="wBrief"></pre><p class="muted">' + esc(t("wiz.estNote")) + '</p><p class="err" id="wErr" role="alert"></p>';
      $("wizBody").innerHTML = h + '<div class="row" style="margin-top:16px">' + (S.n > 1 ? '<button class="btn" id="wBack" type="button">' + esc(t("wiz.back")) + "</button>" : '<button class="btn" id="wX" type="button">' + esc(t("common.cancel")) + "</button>") + '<button class="btn primary" id="wNext" type="button">' + esc(t(S.n === steps ? "wiz.send" : "wiz.next")) + "</button></div>";
      if (S.n === 4) { const upd = function () { collect(); $("wBrief").textContent = brief(); }; upd(); qsa("#wNm,#wEm,#wTg").forEach(function (i) { i.addEventListener("input", upd); }); }
      const x = $("wX"); if (x) x.onclick = function () { $("wizDlg").close(); };
      const b = $("wBack"); if (b) b.onclick = function () { collect(); S.n--; draw(); };
      $("wNext").onclick = next;
      if (S.n === 2) { const up = function () { collect(); $("wEst").textContent = money(est()); }; qsa("#wizBody input,#wizBody select").forEach(function (i) { i.addEventListener("input", up); i.addEventListener("change", up); }); }
    }
    function collect() {
      const g = function (id) { const e = $(id); return e ? e.value : null; };
      if (S.n === 1) { const r = qs('input[name="wsvc"]:checked'); if (r) S.svc = r.value; }
      if (S.n === 2) { const q = g("wQty"); if (q != null) S.qty = Math.max(1, Math.min(9999, +q || 1)); const p = g("wPkg"); if (p != null) S.pkg = p; S.deadline = g("wDl") || "std"; }
      if (S.n === 3) { S.details = (g("wDet") || "").trim(); S.ref = (g("wRef") || "").trim(); }
      if (S.n === 4) { S.name = (g("wNm") || "").trim(); S.email = (g("wEm") || "").trim(); S.tg = (g("wTg") || "").trim().replace(/^(?!@)(.+)$/, "@$1").slice(0, 40); if (S.tg === "@") S.tg = ""; }
    }
    async function next() {
      collect();
      if (S.n === 1 && !S.svc) { toast(t("wiz.need"), "err"); return; }
      if (S.n === 3 && S.details.length < 10) { toast(t("wiz.need"), "err"); return; }
      if (S.n < steps) { S.n++; draw(); if (S.n === 2 && !svc().per) S.qty = 1; return; }
      if (!S.name || !/^\S+@\S+\.\S+$/.test(S.email)) { $("wErr").textContent = t("wiz.need"); return; }
      const btn = $("wNext"); btn.disabled = true; const text = brief();
      const ok = await V3P.submitContact({ name: S.name, email: S.email, message: text, lang: LANG });
      if (!ok) { btn.disabled = false; $("wErr").textContent = t("common.error"); return; }
      $("wizP").textContent = ""; $("wizT").textContent = t("wiz.done");
      $("wizBody").innerHTML = "<p>" + esc(t("wiz.doneP")) + '</p><pre class="wiz-brief">' + esc(text) + '</pre><div class="row"><button class="btn" id="wCopy" type="button">' + esc(t("wiz.copy")) + '</button><a class="btn primary" target="_blank" rel="noopener" href="' + esc(safeUrl(LINKS.support)) + '">' + esc(t("wiz.tgOpen")) + '</a><button class="btn" id="wClose" type="button">' + esc(t("common.close")) + "</button></div>";
      $("wClose").onclick = function () { $("wizDlg").close(); };
      $("wCopy").onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast(t("common.copied"), "ok"); }); };
    }
    $("wizOpen").onclick = function () { Object.assign(S, { n: 1, svc: S.svc || "", pkg: "" }); $("wizT").textContent = t("wiz.h"); draw(); $("wizDlg").showModal(); };
    $("wizDlg").addEventListener("click", function (e) { if (e.target === $("wizDlg")) $("wizDlg").close(); });
    const pre = new URLSearchParams(location.search).get("wizard"); if (pre !== null) { if (SERVICES.some(function (x) { return x.id === pre; })) S.svc = pre; $("wizOpen").click(); }
  };
  // Aloqa hujjatini yuborish: onlayn bo'lsa darrov; oflayn bo'lsa Firestore (IndexedDB) navbatiga qo'yadi va ulanganda o'zi yuboradi.
  api.submitContact = async function (d) {
    if (!db) return false;
    const data = Object.assign({}, d, { created: FVd().serverTimestamp() }); if (USER) data.uid = USER.uid;
    const ref = db.collection("contacts").doc(), p = ref.set(data);
    p.then(function () { if (typeof notifyAdmin === "function") notifyAdmin("contact", ref.id); }, function () {});
    const r = await api.settle(p);
    if (r === 2) toast(t("v3.queued"), "ok");
    return r !== 0;
  };
  // 1 — serverga yozildi; 0 — rad etildi/xato; 2 — internet yo'q: Firestore yozuvni qurilmada saqlaydi va ulanganda o'zi yuboradi (F6)
  api.settle = function (p) { return Promise.race([p.then(function () { return 1; }, function () { return 0; }), new Promise(function (res) { setTimeout(function () { res(2); }, navigator.onLine === false ? 50 : 9000); })]); };

  /* ---------- D5 Katalog 2.0 ---------- */
  api.catalog = function () {
    if (PAGE !== "games" || !$("games")) return;
    const cmp = []; let bar = null;
    const f0 = v3Filters(location.search);
    if (f0.q) $("q").value = f0.q; if (f0.f) $("flt").value = f0.f; if (f0.plat) $("plat").value = f0.plat; if (f0.sort && $("sort")) $("sort").value = f0.sort;
    const pendingGenre = f0.genre || "";
    const cur = function () { return { q: $("q").value.trim(), f: $("flt").value, plat: $("plat").value, genre: $("genre").value || pendingGenre, sort: $("sort").value }; };
    const sync = function () { try { history.replaceState(null, "", location.pathname + v3FiltersQs(cur())); } catch (e) {} };
    ["q", "flt", "plat", "genre", "sort"].forEach(function (i) { $(i).addEventListener(i === "q" ? "input" : "change", debounce(sync, 150)); });
    qsa("#chips button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(sync, 200); }); });
    if (pendingGenre) { const iv = setInterval(function () { const o = qsa("#genre option").some(function (x) { return x.value === pendingGenre; }); if (o) { $("genre").value = pendingGenre; $("genre").dispatchEvent(new Event("change")); clearInterval(iv); } }, 200); setTimeout(function () { clearInterval(iv); }, 6000); }
    const gm = function (id) { return (typeof getGames === "function" ? getGames() : Promise.resolve([])).then(function (a) { return a.find(function (o) { return o.id === id; }); }); };
    function decorate() {
      qsa("#games .card[data-id]").forEach(function (c) {
        if (c.querySelector(".cmp-b")) return; const id = c.dataset.id, body = c.querySelector(".row"); if (!body) return;
        body.insertAdjacentHTML("beforeend", '<label class="cmp-b"><input type="checkbox" data-cmp="' + esc(id) + '"' + (cmp.indexOf(id) >= 0 ? " checked" : "") + "> " + esc(t("cat.cmp")) + '</label><button class="btn sm ghost" type="button" data-qv="' + esc(id) + '">👁 ' + esc(t("cat.qv")) + "</button>");
      });
    }
    new MutationObserver(decorate).observe($("games"), { childList: true }); decorate();
    function paintBar() {
      if (!bar) { bar = document.createElement("div"); bar.className = "cmp-bar"; bar.hidden = true; bar.innerHTML = '<button class="btn primary" id="cmpGo" type="button"></button><button class="btn" id="cmpClr" type="button">' + esc(t("cat.cmpClear")) + '</button><button class="btn" id="cmpLink" type="button">🔗 ' + esc(t("cat.share")) + "</button>"; document.body.appendChild(bar);
        $("cmpGo").onclick = showCmp; $("cmpClr").onclick = function () { cmp.length = 0; qsa("[data-cmp]").forEach(function (x) { x.checked = false; }); paintBar(); };
        $("cmpLink").onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { toast(t("common.copied"), "ok"); }); }; }
      bar.hidden = !cmp.length; $("cmpGo").textContent = t("cat.cmpN", { n: cmp.length }); $("cmpGo").disabled = cmp.length < 2;
    }
    if (!$("cmpDlg")) document.body.insertAdjacentHTML("beforeend", '<dialog id="cmpDlg" class="wide" aria-labelledby="cmpT"><h2 id="cmpT"></h2><div id="cmpBody" style="overflow-x:auto"></div><button class="btn sm" id="cmpX" type="button" style="margin-top:14px">' + esc(t("common.close")) + '</button></dialog><dialog id="qvDlg" class="wide" aria-label="' + esc(t("cat.qv")) + '"><div id="qvBody"></div><button class="btn sm" id="qvX" type="button" style="margin-top:14px">' + esc(t("common.close")) + "</button></dialog>");
    $("cmpX").onclick = function () { $("cmpDlg").close(); }; $("qvX").onclick = function () { $("qvDlg").close(); };
    async function showCmp() {
      const gs = (await Promise.all(cmp.map(gm))).filter(Boolean); $("cmpT").textContent = t("cat.cmpH");
      const R = [["cat.row.status", function (g) { return statusInfo(g.status).label; }], ["cat.row.genre", function (g) { return gGenres(g).join(", ") || "—"; }], ["cat.row.plat", function (g) { return gamePlats(g).map(function (p) { return p[1]; }).join(", ") || "—"; }], ["cat.row.ver", function (g) { return g.version || "—"; }],
        ["cat.row.size", function (g) { return PLAT.map(function (p) { return (g.sizes || {})[p[0]] ? p[1] + ": " + g.sizes[p[0]] : ""; }).filter(Boolean).join(", ") || "—"; }], ["cat.row.dl", function (g) { return String(g.downloads || 0); }], ["cat.row.rel", function (g) { return g.releaseDate || "—"; }]];
      $("cmpBody").innerHTML = '<table class="cmp-t"><thead><tr><th></th>' + gs.map(function (o) { return '<th scope="col"><a href="app.html?id=' + esc(o.id) + '">' + esc(o.g.title) + "</a></th>"; }).join("") + "</tr></thead><tbody>" + R.map(function (r) { return '<tr><th scope="row">' + esc(t(r[0])) + "</th>" + gs.map(function (o) { return "<td>" + esc(r[1](o.g)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
      $("cmpDlg").showModal();
    }
    document.addEventListener("change", function (e) {
      const c = e.target.closest("[data-cmp]"); if (!c) return; const id = c.dataset.cmp;
      if (c.checked) { if (cmp.length >= 3) { c.checked = false; toast(t("cat.cmpMax"), "err"); return; } cmp.push(id); } else { const i = cmp.indexOf(id); if (i >= 0) cmp.splice(i, 1); }
      paintBar();
    });
    document.addEventListener("click", async function (e) {
      const q = e.target.closest("[data-qv]"); if (!q) return; const o = await gm(q.dataset.qv); if (!o) return; const g = o.g;
      $("qvBody").innerHTML = '<h2>' + esc(g.title) + "</h2>" + (g.cover ? '<img class="cv" style="width:100%;border-radius:12px" src="' + esc(safeUrl(g.cover)) + '" alt="">' : "") + '<p class="muted">' + esc(tr(g, "tagline")) + '</p><p style="white-space:pre-line">' + esc(tr(g, "desc").slice(0, 420)) + (tr(g, "desc").length > 420 ? "…" : "") + '</p><div class="tags"><span>' + esc(statusInfo(g.status).label) + "</span>" + gamePlats(g).map(function (p) { return "<span>" + p[1] + "</span>"; }).join("") + '</div><div class="row" style="margin-top:12px">' + dlButtons(o.id, g) + '<a class="btn primary" href="app.html?id=' + esc(o.id) + '">' + esc(t("common.details")) + "</a></div>";
      bindLinks($("qvBody")); $("qvDlg").showModal();
    });
  };

  /* ---------- E3 Telegram kanal postlari (bosh sahifa) ---------- */
  api.channel = async function () {
    if (PAGE !== "home" || !db || $("chanSec")) return;
    let posts = []; try { const s = await db.collection("channel_posts").orderBy("date", "desc").limit(3).get(); posts = s.docs.map(function (d) { return d.data(); }); } catch (e) { return; }
    if (!posts.length) return;
    const anchor = $("newsList") && $("newsList").closest("section"); if (!anchor) return;
    anchor.insertAdjacentHTML("afterend", '<section class="sec wrap in" id="chanSec"><div class="sec-head"><h2>' + esc(t("home.channel")) + '</h2><a class="more" data-link="telegram" target="_blank" rel="noopener">' + esc(t("home.channelAll")) + '</a></div><div class="chan">' + posts.map(function (p) {
      const d = p.date && p.date.toDate ? p.date.toDate() : null;
      return '<article class="card chan-p"><div class="body"><p>' + esc(String(p.text || "").slice(0, 280)) + '</p><small class="muted">' + esc(d ? d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear() : "") + "</small>" + (/^https:\/\/t\.me\//.test(p.link || "") ? ' <a class="more" target="_blank" rel="noopener" href="' + esc(p.link) + '">Telegram →</a>' : "") + "</div></article>";
    }).join("") + "</div></section>"); bindLinks($("chanSec"));
  };

  /* ---------- A4 Profil: kutubxona va seriya ---------- */
  api.profile = function (root, games) {
    const lib = (PROFILE && PROFILE.lib) || {}, n = Object.keys(lib).length, s = PROFILE && PROFILE.streak;
    if (!root || $("libSec")) return;
    const sec = document.createElement("section"); sec.className = "panel"; sec.id = "libSec"; sec.style.marginTop = "18px";
    sec.innerHTML = "<h2>" + esc(t("prof.lib")) + '</h2>' + (s && s.n ? '<p class="muted" style="margin-top:-6px">🔥 ' + esc(t("prof.streak") + ": " + t("prof.streakD", { n: s.n, b: PROFILE.best || s.n })) + "</p>" : "") + '<div class="seg" role="tablist" id="libTabs"><button type="button" class="on" data-l="">' + esc(t("v3.libAll")) + "</button>" + ["playing", "done", "later"].map(function (k) { return '<button type="button" data-l="' + k + '">' + esc(t("v3.lib." + k)) + "</button>"; }).join("") + '</div><div class="grid" id="libGrid" style="margin-top:14px"></div>';
    const favSec = $("pfavs") && $("pfavs").closest("section"); (favSec ? favSec : root).insertAdjacentElement(favSec ? "beforebegin" : "beforeend", sec);
    const paint = function (k) {
      const a = games.filter(function (o) { return lib[o.id] && (!k || lib[o.id] === k); });
      $("libGrid").innerHTML = a.length ? a.map(function (o) { return gameCard(o.id, o.g); }).join("") : empty2("v3.libEmpty"); bindLinks($("libGrid")); paintFavs();
    };
    paint(""); $("libTabs").addEventListener("click", function (e) { const b = e.target.closest("button"); if (!b) return; qsa("#libTabs button").forEach(function (x) { x.classList.toggle("on", x === b); }); paint(b.dataset.l); });
    api.tgPanel(root);
    return n;
  };

  /* ---------- 3.1: Mini App bo'limi (profil): bot xabarlari, do'st taklifi, bosh ekran ---------- */
  const tgPost = function (body) {
    return fetch("/api/tg-prefs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ initData: Telegram.WebApp.initData }, body)) })
      .then(function (r) { return r.json().catch(function () { return {}; }); });
  };
  api.tgPanel = function (root) {
    if (!root || $("tgSec") || typeof TG === "undefined" || !TG.active || !window.Telegram || !Telegram.WebApp || !Telegram.WebApp.initData) return;
    const sec = document.createElement("section"); sec.className = "panel"; sec.id = "tgSec"; sec.style.marginTop = "18px";
    const mine = V3.isTgUser() && USER ? USER.uid.slice(3) : "";
    const link = mine && TG.directLink ? TG.directLink("ref_" + mine) : "";
    sec.innerHTML = "<h2>" + esc(t("v31.h")) + '</h2><div class="stack">' +
      '<div><b>' + esc(t("v31.notif")) + '</b><p class="muted" id="tgNState">' + esc(t("common.loading")) + '</p><p class="muted">' + esc(t("v31.notifHint")) + '</p><button class="btn" type="button" id="tgNBtn" hidden></button></div>' +
      (link ? '<div><b>' + esc(t("v31.invite")) + '</b><p class="muted">' + esc(t("v31.inviteP")) + '</p><input class="field" id="tgRef" readonly value="' + esc(link) + '" aria-label="' + esc(t("v31.invite")) + '"><p id="tgRefs" class="muted"></p><div class="dls"><button class="btn" type="button" id="tgRefSend">' + esc(t("v31.send")) + '</button><button class="btn" type="button" id="tgRefCopy">' + esc(t("v31.copy")) + "</button></div></div>" : "") +
      '<div id="tgHome" hidden><b>' + esc(t("v31.home")) + '</b><p class="muted">' + esc(t("v31.homeP")) + '</p><button class="btn" type="button" id="tgHomeBtn">' + esc(t("v31.home")) + "</button></div></div>";
    const first = $("libSec"); (first ? first : root).insertAdjacentElement(first ? "beforebegin" : "beforeend", sec);
    let state = null;
    const paint = function () {
      $("tgNState").textContent = state ? t(state.subscribed ? "v31.nOn" : "v31.nOff") : t("common.loadfail");
      const b = $("tgNBtn"); b.hidden = !state; if (state) b.textContent = t(state.subscribed ? "v31.turnOff" : "v31.turnOn");
      if ($("tgRefs") && state) $("tgRefs").textContent = t("v31.refs", { n: state.refs || 0 }) + (state.refs >= 10 ? " · 🏅 " + t("v31.b10") : state.refs >= 5 ? " · 🥈 " + t("v31.b5") : state.refs >= 1 ? " · 🥉 " + t("v31.b1") : "");
    };
    tgPost({ action: "get" }).then(function (j) { state = j && j.ok ? j : null; paint(); }).catch(function () { paint(); });
    $("tgNBtn").addEventListener("click", async function () {
      if (!state) return; const on = !state.subscribed;
      if (on) { const ok = await TG.requestWrite(); if (!ok) { toast(t("v31.denied"), "err"); return; } }
      try { const j = await tgPost({ action: "sub", on: on }); if (!j.ok) throw new Error("x"); state.subscribed = on; paint(); toast(t(on ? "v31.nOn" : "v31.nOff"), "ok"); } catch (e) { toast(t("common.error"), "err"); }
    });
    if ($("tgRefSend")) {
      $("tgRefSend").addEventListener("click", function () { TG.share(link, t("v31.shareText")); });
      $("tgRefCopy").addEventListener("click", function () { const i = $("tgRef"); i.select(); try { navigator.clipboard.writeText(link).then(function () { toast(t("common.copied"), "ok"); }); } catch (e) { try { document.execCommand("copy"); toast(t("common.copied"), "ok"); } catch (x) {} } });
    }
    TG.homeStatus().then(function (st) { if (st === "missed" || st === "unknown") { $("tgHome").hidden = false; $("tgHomeBtn").addEventListener("click", function () { TG.addToHome(); }); } });
    if (location.hash === "#tg") { try { sec.scrollIntoView(); } catch (e) {} }
  };

  /* ---------- E2 Aloqa sahifasi: qurilma ma'lumoti, skrinshot ---------- */
  api.contactExtras = function () {
    const form = $("fbForm"); if (!form || $("fbDev")) return;
    const anchor = $("fbText"); if (!anchor) return;
    anchor.insertAdjacentHTML("afterend", '<label class="chk"><input type="checkbox" id="fbDev" checked> ' + esc(t("fb.device")) + '</label><label class="lab" for="fbShot">' + esc(t("fb.shot")) + '</label><input class="field" id="fbShot" type="file" accept="image/png,image/jpeg,image/webp"><img id="fbShotPrev" alt="" hidden style="max-width:180px;border-radius:10px;margin-top:8px">');
    let shot = "";
    $("fbShot").addEventListener("change", async function (e) {
      const f = e.target.files[0]; shot = ""; $("fbShotPrev").hidden = true; if (!f) return;
      try {
        const url = URL.createObjectURL(f), img = await new Promise(function (ok, no) { const i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = url; });
        let w = Math.min(1200, img.width), q = 0.7, d = "";
        for (let k = 0; k < 4; k++) { const c = document.createElement("canvas"); c.width = w; c.height = Math.round(img.height * w / img.width); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); d = c.toDataURL("image/jpeg", q); if (d.length <= 200000) break; w = Math.round(w * 0.75); q -= 0.1; }
        URL.revokeObjectURL(url); if (d.length > 200000) throw new Error("big"); shot = d; $("fbShotPrev").src = d; $("fbShotPrev").hidden = false;
      } catch (x) { $("fbShot").value = ""; toast(t("fb.shotBad"), "err"); }
    });
    api.fbExtra = function () { return { device: $("fbDev").checked ? v3DeviceInfo({ userAgent: navigator.userAgent, dpr: window.devicePixelRatio, language: navigator.language, onLine: navigator.onLine }, screen, location) : "", shot: shot }; };
    api.fbReset = function () { shot = ""; $("fbShotPrev").hidden = true; };
  };

  api.init = function () {
    if (PAGE === "services") api.wizard();
    if (PAGE === "games") api.catalog();
    if (PAGE === "home") api.channel();
    if (PAGE === "contact") api.contactExtras();
  };
  return api;
})();
