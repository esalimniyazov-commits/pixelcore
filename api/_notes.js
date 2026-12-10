/* PixelCore 3.3 — o'yin yangilanishlari tarixi (games.changelog matni). js/pages.js dagi parseChangelog bilan BIR XIL qoida:
   "v1.2.0 — nima o'zgardi" yoki alohida "1.2.0" qatori, keyin "- band" qatorlari. Eng yangi yozuv — birinchisi. */
function parse(text) {
  const out = [], bullet = (l) => l.replace(/^[-•*]\s*/, "");
  String(text || "").split("\n").map((s) => s.trim()).filter(Boolean).forEach((l) => {
    let m = /^v?(\d+(?:\.\d+){1,3})\s*[-–—:]\s*(.+)$/i.exec(l);
    if (m) { out.push({ ver: m[1], items: [m[2]] }); return; }
    m = /^v?(\d+(?:\.\d+){1,3})\s*$/i.exec(l);
    if (m) { out.push({ ver: m[1], items: [] }); return; }
    if (out.length) out[out.length - 1].items.push(bullet(l)); else out.push({ ver: "", items: [bullet(l)] });
  });
  return out;
}
// Eng yangi yozuv: { ver, items[] } (items <= max, har biri <= 140 belgi) yoki null
function latest(text, max) {
  const e = parse(text)[0]; if (!e || !e.items.length) return null;
  return { ver: e.ver, items: e.items.slice(0, max || 5).map((x) => (x.length > 140 ? x.slice(0, 139) + "…" : x)) };
}
module.exports = { parse, latest };
