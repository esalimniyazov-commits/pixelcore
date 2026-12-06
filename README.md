# PixelCore Studio 3.1

Mustaqil o'yin studiyasi sayti: **o'yinlar katalogi, yangiliklar, xizmatlar (sayt va Telegram bot buyurtmasi), PixelCore ID (profil), admin panel, PWA, 3 tilli (uz/ru/en)**.
Toza HTML + CSS + JavaScript, backend sifatida mavjud **Firebase** (Auth + Firestore). Build bosqichi yo'q, faqat bepul xizmatlar (Vercel Hobby, Firebase Spark).

Domen: https://pixelcore-delta.vercel.app/

## Tezkor ishga tushirish
1. **Firebase qoidalarini yangilang** — [SETUP.md](SETUP.md) 1-qadam (bu majburiy, aks holda yangi funksiyalar ishlamaydi).
2. Loyihani GitHub'ga yuklang, Vercel'da "Import Project" qiling (Framework: *Other*, build buyrug'i va output papkasi **bo'sh**).
3. Firebase → Authentication → Authorized domains ga `pixelcore-delta.vercel.app` ni qo'shing.
4. Admin hisobi bilan kiring (email tasdiqlangan bo'lishi shart) va `admin.html` orqali kontent qo'shing.

Mahalliy ko'rish: `npx serve .` yoki VSCodium'da Live Server (Service Worker faqat `localhost` yoki https'da ishlaydi).

## Tuzilma
```
index.html games.html app.html news.html article.html about.html
services.html contact.html profile.html admin.html privacy.html 404.html offline.html
style.css                 — butun dizayn tizimi (qora / to'q binafsha / neon binafsha)
js/boot.js  fx-trans.css — splash va sahifa-o'tish pardasi (boot.js <head>da)
js/fx.js                  — qulaylik va jilo (kursor nuri, qiyalik, reveal, klaviatura yorliqlari, scroll chizig'i); skeleton'lar core.js'da
newyear.css  js/newyear.js — Yangi yil mavzusi (faqat mavsumda yuklanadi; links.js -> NEWYEAR)
firebase.js               — Firebase sozlamasi (MAVJUD loyiha), ADMIN_EMAILS (faqat tugma uchun)
links.js                  — havolalar, TECH / SOFTWARE / PARTNERS va SERVICES (xizmatlar, narxlar) ro'yxatlari — o'zingiz tahrirlaysiz
js/dict.js                — barcha tarjimalar [uz, ru, en]
js/i18n.js  js/core.js    — til tizimi; layout, auth, qidiruv, cookie, PWA, fon animatsiyasi
js/pages.js               — barcha ommaviy sahifalar mantiqi
js/admin.js               — admin panel
sw.js manifest.webmanifest offline.html
api/sitemap.js            — Vercel funksiyasi: dinamik /sitemap.xml
firestore.rules           — Firestore Security Rules
vercel.json robots.txt
tests/                    — i18n tekshiruvi, E2E (Playwright + soxta Firebase), sitemap testi
tools/gen-pages.py        — HTML sahifalarni bir qolipdan qayta yaratadi (ixtiyoriy)
```

## Jonli effektlar (`js/fx.js`, `js/boot.js`, `fx-trans.css`)
Splash (sessiyada bir marta), piksel-parda (havolalar orasida, +300 ms), parallaks fon (bosh sahifa), kun vaqti nuri (`?tod=night` bilan sinang), ixtiyoriy 8-bit ovoz (sukut bo'yicha o'chiq). `prefers-reduced-motion` va Telegram Mini App'da splash/parda ishlamaydi.
Testlar: `node tests/fx.test.js`, `node tests/fx2.e2e.js`.

## O'yin sahifasi (`app.html`)
Rang muqovadan avtomatik olinadi (`gameAccent` → `<html>` ga `--ga*` o'zgaruvchilari). Changelog formati: har qatorda `v1.0.1 - matn` (yoki `1.0.1: matn`); "-" bilan boshlangan qatorlar oldingi versiyaga qo'shiladi. Video `video` maydonidagi YouTube havolasidan, bosilganda yuklanadi.
Testlar: `node tests/gamepage.test.js`, `node tests/gamepage.e2e.js`.

## Qulaylik va jilo (`js/fx.js`)
Hamma sahifada (admin'dan tashqari) avtomatik yuklanadi. Klaviatura: `?` yordam, `G` + `H/G/N/S/A/C` sahifalarga o'tish, `/` qidiruv. Harakatli effektlar `prefers-reduced-motion` va sensorli ekranlarda o'chadi.
O'chirish: `core.js` dagi `loadFx()` chaqiruvini olib tashlang. Testlar: `node tests/fx.test.js`, `node tests/fx.e2e.js`.

## Yangi yil mavzusi
`links.js` → `NEWYEAR = { enabled: true, from: "11-26", to: "01-15" }` ("OY-KUN"). Shu oraliqda sayt avtomatik bezaladi (qor, chiroqlar, qalpoq, archa, "Yangi yilgacha" hisoblagichi) va keyingi yillarda ham o'zi takrorlanadi.
Sinash: istalgan sahifaga `?ny=1`; o'chirish: `?ny=0` yoki `enabled: false`. Foydalanuvchi pastki qismdagi tugma bilan o'zi o'chira oladi. Testlar: `node tests/newyear.test.js`, `node tests/newyear.e2e.js`.

## Muhim qoidalar
- **Matn qo'shish:** `js/dict.js` ga `"kalit": ["uz","ru","en"]` yozing, HTMLda `data-i18n="kalit"`, JS'da `t("kalit")`. `node tests/check-i18n.js` yetishmayotganini topadi.
- **Admin:** huquq `firestore.rules` dagi email bilan beriladi (serverda tekshiriladi). `firebase.js` dagi `ADMIN_EMAILS` faqat "Admin" tugmasini ko'rsatadi.
- **Yangi versiya chiqarish:** `sw.js` dagi `VERSION` ni oshiring — foydalanuvchilarga "Yangi versiya tayyor" xabari chiqadi.
- **Head qismini o'zgartirish:** `tools/gen-pages.py` ni tahrirlab `python3 tools/gen-pages.py` ishga tushiring (yoki 13 ta faylni qo'lda).
- **Testlar:** `node tests/check-i18n.js`, `node tests/newyear.test.js`, `node tests/sitemap.test.js`, `node tests/share.test.js`, `node tests/e2e.js` (Playwright kerak). Nima sinalgani va sinalmagani — [TEST_REPORT.md](TEST_REPORT.md).

## Ma'lumotlar modeli (Firestore)
`games`, `images`, `news`, `reviews`, `feedback`, `users`, `scores` — **mavjud**, tuzilmasi saqlangan (yangi maydonlar ixtiyoriy).
Yangi: `team`, `comments`, `contacts`, `stats/site`, `activity`. (`roadmap` kolleksiyasi 2.1 dan beri ishlatilmaydi.) Batafsil: [MIGRATION.md](MIGRATION.md).

## Xizmatlar, narxlar, paketlar, portfolio — `links.js`
Hammasi `links.js` faylida (o'zgartirgach `git push`, Firebase'da hech narsa kerak emas):
- **`SERVICES`** — 6 ta xizmat. Narx: `from: 700000` ("dan" narx, so'mda), birlik: `per: "unit.slide"`. `from` bo'lmasa "Kelishiladi" chiqadi. Narx avtomatik tilga moslab ko'rsatiladi ("700 000 so'mdan" / "от 700 000 сум" / "from 700,000 UZS").
- **`PACKAGES`** — sayt va bot paketlari (nomi, narxi, imkoniyatlar ro'yxati, `hot: true` = "Ommabop").
- **`PORTFOLIO`** — ishlaringiz. Faqat **haqiqiy** ishlarni qo'shing (`{ t, d, u, img, tag }`); ro'yxat bo'sh bo'lsa, bo'lim ko'rinmaydi.
- Matnlar `js/dict.js` dagi `srv.*`, `pkg.*`, `pw.*`, `pb.*`, `port.*` kalitlarida (uch tilda). `t`, `d`, `f` ga oddiy matn yozsangiz ham bo'ladi (bitta tilda chiqadi).
- Narxlar qanday belgilangani va manbalar: [PRICING_NOTES.md](PRICING_NOTES.md).

## Telegram Mini App
Sayt Telegram ichida ham ishlaydi (`js/tg.js`, `style.css` oxiridagi `html.tg` qoidalari). Sozlash: [SETUP.md](SETUP.md) oxiridagi "Telegram Mini App". Testlar: `node tests/tg.e2e.js` (soxta Telegram WebApp bilan). Mini App rejimi faqat `Telegram.WebApp.initData` bo'sh bo'lmasa yoqiladi; `initData` brauzerda soxtalashtirilishi mumkin, shuning uchun u hech qachon xavfsizlik qarori uchun ishlatilmaydi.


## Telegram Business Assistant
Mavjud webhook ichiga `api/business.js` integratsiya qilindi. Sozlash, `allowed_updates`, Business chatbot huquqlari, allow-list va admin buyruqlari uchun [SETUP.md](SETUP.md) dagi **Telegram Business Assistant** bo'limiga qarang. Test: `node tests/business.test.js`.


## PixelCore 3.0
Katta yangilanish (Telegram kirish, kuzatish, kutubxona, mavsumlar, g'oyalar banki, buyurtma ustasi, Markdown, aqlli qidiruv, alifbo tanlash, Admin 2.0, holat sahifasi, oflayn, 3D logotip, fon musiqasi va h.k.). To'liq ro'yxat — [CHANGELOG.md](CHANGELOG.md); **sizdan talab qilinadigan sozlashlar — [SETUP.md](SETUP.md) oxiridagi "PixelCore 3.0"**; xavfsizlik — [SECURITY_AUDIT.md](SECURITY_AUDIT.md); testlar — [TEST_REPORT.md](TEST_REPORT.md).
Yangi testlar: `node tests/v3.test.js`, `node tests/v3-server.test.js`, `node tests/v3.e2e.js`, `node tests/a11y.e2e.js`. `tools/add-dict-v3.py` — 3.0 tarjimalarini `js/dict.js` ga qayta yozadi (manba: `tools/dict_v3_src.py`, `tools/dict_v3_admin_src.py`).

## 3.1 testlari
`node tests/v31.test.js` — bot (3 til, inline, sozlamalar, /setup, /health), tg-prefs, taklif, notify, publish va `js/tg.js` (soxta Telegram bilan).
