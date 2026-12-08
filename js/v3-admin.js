"use strict";
/* PixelCore 3.0 — Admin 2.0: grafiklar, rejalashtirilgan nashr (publishAt), tahrir tarixi, sudrab tartiblash, xatolar, mavsum, Markdown ko'rinishi, skrinshotlar. */
const V3A = (function () {
  const api = { webp: null };
  const fv = function () { return firebase.firestore.FieldValue; };
  const SKIP = { created: 1, updated: 1, downloads: 1 };
  // F2: rasmlarni WebP qilib saqlash (brauzer qo'llasa; aks holda JPEG)
  api.encode = function (c, type, q) {
    if (type === "image/jpeg") {
      if (api.webp === null) { try { api.webp = c.toDataURL("image/webp").indexOf("data:image/webp") === 0; } catch (e) { api.webp = false; } }
      if (api.webp) return c.toDataURL("image/webp", Math.max(0.5, q - 0.08));
    }
    return c.toDataURL(type, q);
  };
  // Tahrirdan oldingi holat (katta rasm maydonlarisiz — ular tiklashda joyida qoladi)
  api.snapshot = async function (name, id, old) {
    if (!old) return;
    const o = {}; Object.keys(old).forEach(function (k) { const v = old[k]; if (SKIP[k]) return; if (typeof v === "string" && v.length > 4000) return; if (v && typeof v === "object" && typeof v.toMillis === "function") return; o[k] = v; });
    const snap = JSON.stringify(o); if (snap.length > 58000) return;
    try { await db.collection("edits").add({ col: SCH[name].cols, docId: id, snap: snap, admin: USER.email, created: fv().serverTimestamp() }); } catch (e) { console.warn("edits", e.code || e); }
  };
  // Saqlangach: rejalashtirilmagan bo'lsa kanalga/kuzatuvchilarga xabar (server takrorlamaydi)
  api.announce = function (name, id, data) {
    if (name === "team" || (data.publishAt && String(data.publishAt) > v3Today())) return;
    fetch("/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: name === "games" ? "game" : "news", id: id }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && (j.channel || j.sent)) toast(t("a.v3.announced", { n: j.sent || 0 }), "ok"); }).catch(function () {});
  };
  const bars = function (rows, unit) {
    const mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    return '<div class="achart">' + rows.map(function (r) { return '<div class="ab"><span title="' + esc(r[0]) + '">' + esc(r[0]) + '</span><i style="width:' + Math.max(1, Math.round(r[1] / mx * 100)) + '%"></i><b>' + r[1] + (unit || "") + "</b></div>"; }).join("") + "</div>";
  };
  api.charts = async function () {
    const box = $("v3dash"); if (!box) return;
    try {
      const r = await Promise.all([db.collection("games").get(), db.collection("reviews").get(), db.collection("users").get(), db.collection("stats_daily").orderBy(firebase.firestore.FieldPath.documentId(), "desc").limit(14).get().catch(function () { return { docs: [] }; })]);
      const games = r[0].docs.map(function (d) { return d.data(); }).sort(function (a, b) { return (b.downloads || 0) - (a.downloads || 0); }).slice(0, 8);
      const rv = [5, 4, 3, 2, 1].map(function (n) { return [n + " ★", r[1].docs.filter(function (d) { return d.data().stars === n; }).length]; });
      const days = r[3].docs.map(function (d) { return [d.id, d.data().views || 0]; }).reverse(), mx = Math.max.apply(null, days.map(function (x) { return x[1]; }).concat([1]));
      const wk = {}; r[2].docs.forEach(function (d) { const c = d.data().created; if (c && c.toDate) { const dt = c.toDate(), mon = new Date(dt); mon.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); const k = v3Today(mon).slice(5); wk[k] = (wk[k] || 0) + 1; } });
      const wr = Object.keys(wk).sort().slice(-8).map(function (k) { return [k, wk[k]]; });
      box.innerHTML = '<div class="two"><div class="panel"><h3>' + esc(t("a.v3.chViews")) + '</h3><div class="aspark" role="img" aria-label="' + esc(t("a.v3.chViews")) + '">' + (days.map(function (x) { return '<b title="' + esc(x[0] + ": " + x[1]) + '" style="height:' + Math.max(2, Math.round(x[1] / mx * 100)) + '%"></b>'; }).join("") || "—") + '</div></div><div class="panel"><h3>' + esc(t("a.v3.chUsers")) + "</h3>" + bars(wr) + '</div></div><div class="two" style="margin-top:16px"><div class="panel"><h3>' + esc(t("a.v3.chDl")) + "</h3>" + bars(games.map(function (g) { return [g.title, g.downloads || 0]; })) + '</div><div class="panel"><h3>' + esc(t("a.v3.chRate")) + "</h3>" + bars(rv) + "</div></div>" +
        '<div class="panel" style="margin-top:16px"><h3>' + esc(t("a.v3.season")) + '</h3><p class="muted">' + esc(t("a.v3.seasonP")) + '</p><select class="field" id="seasonSel" style="max-width:280px" aria-label="' + esc(t("a.v3.season")) + '">' + ["auto", "off", "navruz", "independence", "women", "teachers", "hayit", "newyear"].map(function (k) { return '<option value="' + k + '">' + esc(t("season." + k)) + "</option>"; }).join("") + "</select></div>";
      const sel = $("seasonSel"); try { const c = await db.collection("config").doc("site").get(); if (c.exists && c.data().season) sel.value = c.data().season; } catch (e) {}
      sel.onchange = async function () { try { await db.collection("config").doc("site").set({ season: sel.value }, { merge: true }); toast(t("a.saved"), "ok"); } catch (x) { toast(why(x), "err"); } };
    } catch (x) { box.innerHTML = '<p class="err">' + esc(why(x)) + "</p>"; }
  };
  api.errors = async function () {
    const el = $("list_errors"); if (!el) return;
    try {
      const s = await db.collection("errors").orderBy("created", "desc").limit(50).get();
      el.innerHTML = s.docs.length ? s.docs.map(function (d) { const x = d.data(); return '<div class="item"><span><b>' + esc(x.msg) + "</b><small>" + esc(dateStr(x.created) + " · " + x.page + " · " + x.src) + "</small><small>" + esc(x.ua) + '</small></span><span class="acts"><button class="btn sm danger" data-v3del="errors:' + d.id + '" type="button">' + esc(t("common.delete")) + "</button></span></div>"; }).join("") : '<p class="empty">' + esc(t("a.v3.noErrors")) + "</p>";
    } catch (x) { el.innerHTML = '<p class="err">' + esc(why(x)) + "</p>"; }
  };
  function dlg(html) {
    let d = $("v3Dlg"); if (!d) { document.body.insertAdjacentHTML("beforeend", '<dialog id="v3Dlg" class="wide"><div id="v3DlgB"></div><button class="btn sm" id="v3DlgX" type="button" style="margin-top:14px">' + esc(t("common.close")) + "</button></dialog>"); d = $("v3Dlg"); $("v3DlgX").onclick = function () { d.close(); }; }
    $("v3DlgB").innerHTML = html; if (!d.open) d.showModal();
  }
  api.history = async function (name, id) {
    try {
      const s = await db.collection("edits").where("docId", "==", id).limit(25).get();
      const rows = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).sort(function (a, b) { return ms(b.created) - ms(a.created); });
      dlg("<h2>" + esc(t("a.v3.history")) + "</h2>" + (rows.length ? rows.map(function (r) { let ti = ""; try { const o = JSON.parse(r.snap); ti = o.title || o.name || ""; } catch (e) {} return '<div class="item"><span><b>' + esc(dateStr(r.created)) + "</b><small>" + esc(r.admin + " · " + ti) + '</small></span><span class="acts"><button class="btn sm" data-v3rest="' + name + ":" + id + ":" + r.id + '" type="button">' + esc(t("a.v3.restore")) + "</button></span></div>"; }).join("") : '<p class="empty">' + esc(t("a.v3.noHist")) + "</p>"));
    } catch (x) { toast(why(x), "err"); }
  };
  api.afterList = function (name) {
    const el = $("list_" + name); if (!el) return;
    qsa("[data-ed]", el).forEach(function (b) {
      const p = b.dataset.ed.split(":"), d = (ST_.cache[name] || {})[p[1]] || {};
      if (!b.parentNode.querySelector("[data-hist]")) b.insertAdjacentHTML("afterend", '<button class="btn sm" data-hist="' + name + ":" + p[1] + '" type="button" title="' + esc(t("a.v3.history")) + '">⟲</button>');
      if (d.publishAt && String(d.publishAt) > v3Today()) { const sm = b.closest(".item").querySelector("small"); if (sm && !sm.querySelector(".sched")) sm.insertAdjacentHTML("beforeend", ' · <span class="sched">⏰ ' + esc(t("a.v3.scheduled", { d: d.publishAt })) + "</span>"); }
    });
    if (name === "team") {   // sudrab tartiblash: tartib raqami (n) ro'yxatdagi o'rin bo'yicha yoziladi
      const rows = qsa(".item", el), id = function (r) { const b = r.querySelector("[data-ed]"); return b ? b.dataset.ed.split(":")[1] : ""; };
      rows.sort(function (a, b) { return ((ST_.cache.team[id(a)] || {}).n || 0) - ((ST_.cache.team[id(b)] || {}).n || 0); }).forEach(function (r) { el.appendChild(r); });
      let drag = null;
      qsa(".item", el).forEach(function (r) {
        r.draggable = true; r.classList.add("drag-h");
        r.addEventListener("dragstart", function (e) { drag = r; r.classList.add("dragging"); try { e.dataTransfer.setData("text/plain", id(r)); } catch (x) {} });
        r.addEventListener("dragend", function () { r.classList.remove("dragging"); qsa(".drop-t", el).forEach(function (x) { x.classList.remove("drop-t"); }); });
        r.addEventListener("dragover", function (e) { e.preventDefault(); r.classList.add("drop-t"); });
        r.addEventListener("dragleave", function () { r.classList.remove("drop-t"); });
        r.addEventListener("drop", async function (e) {
          e.preventDefault(); if (!drag || drag === r) return;
          const all = qsa(".item", el), a = all.indexOf(drag), b = all.indexOf(r); el.insertBefore(drag, a < b ? r.nextSibling : r);
          const bt = db.batch(); qsa(".item", el).forEach(function (x, i) { bt.update(db.collection("team").doc(id(x)), { n: i }); });
          try { await bt.commit(); toast(t("a.saved"), "ok"); logAct("reorder team", ""); loadCrud("team"); } catch (x) { toast(why(x), "err"); }
        });
      });
      if (!el.querySelector(".drag-note") && rows.length > 1) el.insertAdjacentHTML("afterbegin", '<p class="muted drag-note">⇅ ' + esc(t("a.v3.dragNote")) + "</p>");
    }
  };
  api.mdPreview = function () {
    const first = $(fid("news", "text")); if (!first) return;
    const host = first.closest("label,div,.fgroup") || first.parentNode;
    host.insertAdjacentHTML("afterend", '<details class="md-wrap"><summary>' + esc(t("a.v3.preview")) + '</summary><p class="muted" style="font-size:13px">' + esc(t("a.v3.mdHelp")) + '</p><div class="md md-prev" id="mdPrev" aria-live="polite"></div></details>');
    const draw = function (e) { const el = e && e.target && /^f_news_text/.test(e.target.id) ? e.target : first; $("mdPrev").innerHTML = mdToHtml(el.value); };
    ["", "_ru", "_en"].forEach(function (s) { const el = $(fid("news", "text" + s)); if (el) el.addEventListener("input", draw); });
    draw();
  };
  api.mount = function () {
    $("p_dash").insertAdjacentHTML("beforeend", '<div id="v3dash" style="margin-top:22px"></div>');
    api.charts(); api.errors(); api.mdPreview();
    document.addEventListener("click", async function (e) {
      const h = e.target.closest("[data-hist]"); if (h) { const p = h.dataset.hist.split(":"); api.history(p[0], p[1]); return; }
      const rs = e.target.closest("[data-v3rest]");
      if (rs) {
        const p = rs.dataset.v3rest.split(":"); if (!confirm(t("a.v3.restoreQ"))) return;
        try { const d = await db.collection("edits").doc(p[2]).get(), o = JSON.parse(d.data().snap); o.updated = fv().serverTimestamp(); await api.snapshot(p[0], p[1], ST_.cache[p[0]][p[1]]); await db.collection(SCH[p[0]].cols).doc(p[1]).update(o); logAct("restore " + p[0], p[1]); toast(t("a.saved"), "ok"); $("v3Dlg").close(); refresh(p[0]); } catch (x) { toast(why(x), "err"); }
        return;
      }
      const dl = e.target.closest("[data-v3del]");
      if (dl && confirm(t("common.confirmDel"))) { const p = dl.dataset.v3del.split(":"); try { await db.collection(p[0]).doc(p[1]).delete(); api.errors(); } catch (x) { toast(why(x), "err"); } return; }
      const sh = e.target.closest("[data-shot]");
      if (sh) { try { const d = await db.collection("feedback_shots").doc(sh.dataset.shot).get(); dlg('<h2>' + esc(t("a.v3.shot")) + '</h2>' + (d.exists && /^data:image\//.test(d.data().data) ? '<img alt="" style="max-width:100%;border-radius:12px" src="' + esc(d.data().data) + '">' : '<p class="empty">' + esc(t("a.none")) + "</p>")); } catch (x) { toast(why(x), "err"); } }
    });
  };
  return api;
})();
{ const _mp = mountPanel, _lc = loadCrud; mountPanel = function () { _mp(); V3A.mount(); }; loadCrud = async function (n) { await _lc(n); V3A.afterList(n); }; }
