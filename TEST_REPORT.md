# TEST_REPORT — PixelCore Studio 2.0

Sana: 2026-11-03 (2.3: reklama oynasi, fixed-joylashuv va mobil chet bo'sh joy xatolari tuzatildi). **Muhim:** sandbox'da internet yo'q edi, shuning uchun sayt **haqiqiy Firebase'ga ulanmasdan**, test uchun yozilgan *soxta Firebase* (`tests/fake-firebase.js`) bilan, haqiqiy Chromium (Playwright) brauzerida sinaldi. Bu sayt mantig'ini (UI, oqimlar, tillar, filtrlar, admin CRUD, SW) tekshiradi, lekin **Firebase Security Rules va Firebase serverining haqiqiy xatti-harakatini tekshirmaydi.**

## Natija
| Test | Natija |
|---|---|
| `node tests/check-i18n.js` — ishlatilgan har bir kalit uch tilda mavjud, bo'sh/mos kelmaydigan o'rinbosar yo'q | ✅ o'tdi |
| `node tests/sitemap.test.js` — `api/sitemap.js` (Firestore REST javobi soxta) | ✅ 5/5 |
| `node tests/e2e.js` — brauzer testlari | ✅ **129/129** |
| Barcha JS fayllar `node --check` | ✅ |

## Tekshirilgan (E2E, haqiqiy Chromium'da)
- **13 sahifa × 3 til × desktop (1280px) va mobil (375px):** JS/konsol xatosi yo'q; tarjima qilinmagan kalit ko'rinmaydi; gorizontal scroll yo'q. (404 va noma'lum URL ham.)
- **Bosh sahifa:** statistika bazadan hisoblanadi, Featured, yangi loyihalar, xizmatlar bloki, yangiliklar; bo'sh Hamkorlar bo'limi yashirin.
- **Xizmatlar sahifasi:** 6 ta xizmat kartasi va narx formati (3 tilga mos), AI bloki, narx paketlari (3+3, 2 tasi "Ommabop"), portfolio kartasi, bosqichlar va 4 ta savol; buyurtma tugmasi Telegram'ga olib boradi; aloqa formasi xizmat va paket nomi bilan oldindan to'ldiriladi; roadmap/devlog sahifalari va menyu havolalari yo'q.
- **Katalog:** qidiruv, platforma / janr / holat / sevimlilar filtri, Popular va saralash.
- **O'yin sahifasi:** havola tugmasi, galereya + lightbox, video, xususiyatlar, changelog, min/rec talablar, o'xshash o'yinlar, mavjud bo'lmagan o'yin xabari.
- **Xavfsizlik (UI darajasida):** zararli `<img onerror>` / `<script>` sarlavha va tavsif bajarilmaydi (katalog, bosh sahifa, o'yin sahifasi).
- **Auth:** ro'yxatdan o'tish (qisqa nom rad etiladi), users hujjati yaratiladi, tasdiqlash xati chaqiriladi, chiqish/kirish.
- **Sharh** (hujjat ID `gameId_uid`, nom email emas), **yangilikka izoh**, **taklif/Bug** (URL parametrlari bilan oldindan tanlanadi), **aloqa formasi**, honeypot spamni to'sadi.
- **Profil:** daraja, yutuqlar, faoliyat tarixi, sevimlilar, tahrirlash (nom + avatar), noto'g'ri nom rad etiladi.
- **Admin:** oddiy foydalanuvchi va kirmagan foydalanuvchi uchun panel yopiq; tasdiqlangan admin kiradi; o'yin/yangilik/jamoa qo'shish; tahrirlash rejimi; o'chirish; sharh/izoh/xabarlar ro'yxati va filtri; bloklash/blokdan chiqarish; media manager (egasiz rasm); faoliyat tarixi.
- **Til:** RU ga almashtirish boshqa sahifalarga o'tganda saqlanadi; `?lang=en`; kontent tarjimasi (`desc_ru`).
- **Cookie / statistika:** ruxsatdan keyin tashrif bir marta sanaladi, qayta yuklashda ikki marta emas.
- **Global qidiruv:** o'yin va yangilik topiladi.
- **Mobil:** hamburger menyu ochiladi; tugmalar ≥ 38px.
- **PWA (haqiqiy Service Worker):** ro'yxatdan o'tadi, kesh to'ladi, manifest to'g'ri (maskable ikonka bilan); **server o'chirilganda** oldin ochilgan sahifa keshdan ochiladi, ochilmagan sahifa uchun `offline.html` ko'rsatiladi.

## Sinalmagan / siz tekshirishingiz kerak
| Nima | Nega | Qanday tekshirish |
|---|---|---|
| **Firestore Security Rules** | Emulator/internet yo'q; qoidalar faqat o'qib chiqildi, ishga tushirilmadi | SETUP.md 3-bo'lim jadvali (Rules Playground) |
| Haqiqiy Firebase Auth (email yuborish, parol tiklash, `email_verified`) | Soxta | Ro'yxatdan o'ting, emailni tasdiqlang |
| Admin panelning haqiqiy `permission-denied` oqimi | Soxta Firebase buni oddiy qoida bilan taqlid qiladi | Oddiy akkaunt bilan `admin.html` ni oching |
| Hisobni o'chirish (`user.delete`) haqiqiy akkauntda | Soxta | Test akkaunt bilan |
| Haqiqiy qurilmalar (iOS Safari, Android Chrome) | Faqat Chromium viewport emulyatsiyasi | O'z telefoningizda |
| Firefox / Safari | Faqat Chromium | Qo'lda |
| Lighthouse ball, rasm yuklanish tezligi, Core Web Vitals | Brauzer audit vositasi ishlatilmadi | Vercel'da PageSpeed Insights |
| `<dialog>` va View Transitions eski brauzerlarda | Zamonaviy brauzerlar nazarda tutilgan (2022+); View Transitions bo'lmasa shunchaki fade | — |
| Vercel deploy, `/sitemap.xml` funksiyasi va eski havolalar yo'naltirishi (`/roadmap.html`, `/devlog.html`) | Vercel'ga kira olmadim; yo'naltirish `vercel.json` da, mahalliy serverda sinalmadi | SETUP.md 4-bo'lim, deploydan so'ng eski havolalarni oching |
| Accessibility audit (ekran o'quvchi) | Avtomatik audit yo'q | Tuzilma: skip-link, aria-label, focus ko'rinadi, dialoglar, `lang` atributi; qo'lda tekshirish tavsiya |
| Yuklab olish havolalari | Sizning haqiqiy fayllaringiz; tugma faqat havola kiritilgan bo'lsa chiqadi | Har bir o'yin sahifasida bosing |
| Katta hajm (yuzlab o'yin) | Sinalmagan; har sahifada barcha o'yinlar o'qiladi | SETUP.md 6-bo'lim |

## Ma'lum cheklovlar
- Foydalanuvchi sharh/izohidagi `name` maydonini qoidalar profil nomiga bog'lamaydi (faqat uzunlikni tekshiradi) — foydalanuvchi boshqa ism yozishi mumkin. Moderatsiya admin panelda.
- Aloqa formasi hisobsiz ham ishlaydi: honeypot va uzunlik cheklovi bor. App Check'ni yoqish sozlamalari [SETUP.md](SETUP.md) da berilgan; qat'iy rate-limit yo'q.
- Google Cloud'da production reCAPTCHA Enterprise key yaratildi. App Check SDK ulanishi mavjud; Firebase Console'da `pixelcore-web` ilovasiga key ro'yxatdan o'tkazilib, yangilangan sayt deploy qilinmaguncha App Check ishlamaydi. Firestore enforcement ataylab yoqilmagan; metrikalarni tekshirgandan keyin yoqish kerak. App Check qat'iy rate-limit o'rnini bosmaydi.
- Dinamik sahifalar uchun ijtimoiy tarmoq OG ko'rinishi umumiy (SSR yo'q).
- Push-bildirishnomalar amalga oshirilmagan (SETUP.md 7-bo'lim).

- **Reklama oynasi:** darhol chiqmaydi, 12 soniyadan keyin chiqadi va ekranning ko'rinadigan qismida turadi, xizmat nomi/narxi/tugmalar, xizmatlar sahifasida va cookie paneli ochiqligida chiqmaydi, yopilsa 3 kunga yashirinadi va boshqa sahifada ham chiqmaydi. Cookie paneli ham ekran ichida ekani tekshiriladi.
- **Mobil:** kontent ekran chetiga yopishmaydi (3 til).

## To'liq E2E chiqishi
```

[1] Barcha sahifalar xatosiz ochiladi, kalitlar tarjima qilingan, gorizontal scroll yo'q (3 til × desktop/mobil)
  ✓ [uz/desktop] JS/konsol xatolari yo'q 
  ✓ [uz/desktop] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [uz/desktop] gorizontal scroll yo'q 
  ✓ [uz/mobil] JS/konsol xatolari yo'q 
  ✓ [uz/mobil] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [uz/mobil] gorizontal scroll yo'q 
  ✓ [uz/mobil] kontent ekran chetiga yopishmagan (yon bo'sh joy bor) 
  ✓ [ru/desktop] JS/konsol xatolari yo'q 
  ✓ [ru/desktop] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [ru/desktop] gorizontal scroll yo'q 
  ✓ [ru/mobil] JS/konsol xatolari yo'q 
  ✓ [ru/mobil] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [ru/mobil] gorizontal scroll yo'q 
  ✓ [ru/mobil] kontent ekran chetiga yopishmagan (yon bo'sh joy bor) 
  ✓ [en/desktop] JS/konsol xatolari yo'q 
  ✓ [en/desktop] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [en/desktop] gorizontal scroll yo'q 
  ✓ [en/mobil] JS/konsol xatolari yo'q 
  ✓ [en/mobil] tarjima qilinmagan kalit ko'rinmaydi 
  ✓ [en/mobil] gorizontal scroll yo'q 
  ✓ [en/mobil] kontent ekran chetiga yopishmagan (yon bo'sh joy bor) 

[2] Bosh sahifa va katalog
  ✓ statistika 4 ta, haqiqiy ma'lumotdan
  ✓ chiqarilgan o'yinlar soni = 1
  ✓ yuklashlar yig'indisi = 125
  ✓ Featured o'yin ko'rsatildi
  ✓ yangi loyihalar 3 ta
  ✓ oxirgi yangiliklar 3 ta
  ✓ bosh sahifada xizmatlar bo'limi (3 ta karta)
  ✓ Hamkorlar bo'limi bo'sh bo'lgani uchun yashirin
  ✓ XSS: zararli sarlavha ishga tushmadi
  ✓ katalog: 3 ta karta
  ✓ qidiruv ishlaydi
  ✓ platforma filtri (Android)
  ✓ janr filtri (Puzzle)
  ✓ holat filtri (Coming Soon)
  ✓ Popular: ko'p yuklangan birinchi
  ✓ saralash: nom bo'yicha
  ✓ sevimli tugmasi ishlaydi
  ✓ 'Sevimlilar' filtri ishlaydi

[3] O'yin sahifasi
  ✓ o'yin nomi
  ✓ yuklab olish tugmasi haqiqiy havolaga olib boradi
  ✓ screenshot galereyasi (2 ta)
  ✓ gameplay video (YouTube) joylandi
  ✓ xususiyatlar va changelog
  ✓ minimal va tavsiya etilgan talablar
  ✓ o'xshash o'yinlar
  ✓ yuklab olish statistikasi
  ✓ screenshot kattalashtiriladi
  ✓ mavjud bo'lmagan o'yin: xabar chiqadi
  ✓ XSS: o'yin sahifasida ham xavfsiz

[3b] Xizmatlar sahifasi
  ✓ 6 ta xizmat kartasi (sayt, bot, taqdimot, maqola, test, hujjat)
  ✓ barcha xizmat nomlari ko'rinadi
  ✓ narxlar to'g'ri formatda (from 700,000 UZS; from 500,000 UZS; from 30,000 UZS / slide; from 30,000 UZS / 1,000 characters; from 2,000 UZS / question)
  ✓ buyurtma tugmasi Telegram'ga olib boradi
  ✓ AI haqidagi blok ko'rinadi
  ✓ narx paketlari: sayt 3 ta, bot 3 ta, 2 tasi 'Ommabop'
  ✓ sayt paketlari narxi
  ✓ portfolio bo'limi (haqiqiy ish) ko'rinadi
  ✓ jarayon bosqichlari va 4 ta savol
  ✓ xizmatdan kelganda aloqa formasi oldindan to'ldiriladi
  ✓ paket tanlanganda forma paket nomi bilan to'ldiriladi
  ✓ roadmap va devlog sahifalari olib tashlangan
  ✓ menyuda roadmap/devlog yo'q

[3c] YouTube havolasi (Bizni kuzating)
  ✓ YouTube havolasi kiritilmagan bo'lsa, hech qayerda ko'rinmaydi
  ✓ Aloqa sahifasida YouTube kartasi chiqadi va to'g'ri havolaga olib boradi
  ✓ Footer'dagi 'Kuzating' ustunida YouTube havolasi bor

[4] Ro'yxatdan o'tish, profil, sharh, izoh, fikr-mulohaza
  ✓ qisqa foydalanuvchi nomi rad etildi
  ✓ ro'yxatdan o'tgach, headerda foydalanuvchi nomi
  ✓ users hujjati yaratildi (email, username)
  ✓ tasdiqlash xati yuborildi
  ✓ sharh saqlandi (hujjat ID = gameId_uid, ismi email emas)
  ✓ o'rtacha reyting yangilandi
  ✓ yangilikka izoh qoldirildi
  ✓ contact: URL parametrlari bilan oldindan tanlangan
  ✓ taklif (feedback) saqlandi
  ✓ aloqa formasi saqlandi
  ✓ honeypot spamni to'sdi
  ✓ profil: daraja va yutuqlar (haqiqiy faoliyatdan)
  ✓ faoliyat tarixi: sharh + izoh + taklif
  ✓ profilda sevimli o'yin ko'rinadi
  ✓ profil tahrirlandi (username + avatar)
  ✓ header yangi nomni ko'rsatdi
  ✓ noto'g'ri username rad etildi

[5] Admin panel xavfsizligi va CRUD
  ✓ oddiy foydalanuvchi uchun admin panel yopiq
  ✓ kirmagan foydalanuvchi uchun panel yopiq
  ✓ admin (tasdiqlangan email) panelga kirdi
  ✓ dashboard statistikasi (10 ta ko'rsatkich)
  ✓ o'yin qo'shildi (nested links, ru tarjima, created)
  ✓ tahrirlash rejimi
  ✓ o'yin o'chirildi
  ✓ yangilik qo'shildi (kategoriya, EN)
  ✓ jamoa a'zosi qo'shildi
  ✓ sharh va izohlar boshqaruvda ko'rinadi
  ✓ taklif va aloqa xabarlari ko'rinadi
  ✓ xabarlar filtri ishlaydi
  ✓ foydalanuvchi bloklandi
  ✓ blok olib tashlandi (maydon o'chirildi)
  ✓ media manager: rasmlar va egasiz rasm
  ✓ admin faoliyat tarixi yoziladi

[6] Til saqlanishi, cookie, qidiruv, mobil menyu
  ✓ cookie paneli ko'rinadi
  ✓ cookie paneli ekran ichida (position:fixed to'g'ri ishlaydi)
  ✓ til RU ga almashdi
  ✓ boshqa sahifaga o'tganda til saqlandi
  ✓ tagline ko'rinadi
  ✓ kontent tarjimasi (desc_ru) ishlaydi
  ✓ ?lang=en parametri ishlaydi
  ✓ statistika ruxsatidan keyin tashrif hisoblandi
  ✓ bir sessiyada ikki marta sanalmaydi
  ✓ global qidiruv yangilikni topdi
  ✓ global qidiruv o'yinni topdi
  ✓ mobil: hamburger ko'rinadi
  ✓ mobil: menyu ochiladi
  ✓ mobil: tugmalar kamida 38px 

[6b] Reklama oynasi (xizmatlar)
  ✓ reklama darhol chiqmaydi (kechikish bor)
  ✓ 12 soniyadan keyin reklama avtomatik chiqadi
  ✓ reklama ekranning ko'rinadigan qismida (pastki chap burchak)
  ✓ reklamada xizmat nomi ko'rsatilgan: Telegram bot development
  ✓ reklama tugmalari: xizmatlar sahifasi va Telegram
  ✓ reklamada narx ko'rsatilgan
  ✓ xizmatlar sahifasida reklama chiqmaydi
  ✓ cookie paneli ochiq turganda reklama chiqmaydi
  ✓ yopish tugmasi reklamani yopadi
  ✓ yopilgach 3 kun qayta chiqmaslik belgilandi
  ✓ yopilgandan keyin boshqa sahifada ham chiqmaydi

[7] Service Worker / PWA (haqiqiy brauzerda)
  ✓ Service Worker ro'yxatdan o'tdi
  ✓ kesh to'ldirildi (19 fayl)
  ✓ manifest to'g'ri (installable)
  ✓ oflayn: oldin ochilgan sahifa keshdan ochiladi
  ✓ oflayn: ochilmagan sahifa uchun offline.html ko'rsatiladi

NATIJA: 129 o'tdi, 0 muvaffaqiyatsiz
```

## 2.4.0 — Telegram Mini App (A bosqichi): halol hisobot (2026-11-08)
**Sinaldi (sandbox, internetsiz, Chromium + soxta Firebase + SOXTA Telegram WebApp):**
- `node tests/tg.e2e.js` — **95/95**: rejim aniqlash (yangi va eski klient versiyalari 8.0/6.2/6.0), oddiy brauzerda o'zgarmasligi (initData bo'sh va skript bloklangan), cookie/PWA/reklama, BackButton (tarix, bo'sh tarix, dialog), deep link (to'g'ri va 11 ta noto'g'ri qiymat), `openLink`/`openTelegramLink`, ulashish, til ustuvorligi, safe-area, Service Worker, 14 sahifa x 3 til x 375px.
- Soxta `window.Telegram.WebApp` rasmiy hujjat va `telegram-web-app.js` manbasiga qarab qo'lda yozilgan; **haqiqiy Telegram klienti emas**.

**Mavjud testlar (ZIP kelgan holatida, mening o'zgarishlarimdan OLDIN ham shunday edi):**
- `tests/e2e.js` — fake-firebase'da `firebase.appCheck` yo'qligi sababli boshidanoq yiqilar edi (production kodi o'zgartirilmadi, faqat test soxtasiga stub qo'shildi). Stubdan keyin: **128 o'tdi, 5 yiqildi** — o'zgarishlardan oldin ham, keyin ham aynan shu 5 tasi:
  1. "roadmap va devlog sahifalari olib tashlangan" — ildizda eski `roadmap.html`/`devlog.html` bor (9-band, tasdiq kutilmoqda).
  2-4. Uchta YouTube testi — test `links.js` dagi `youtube: ""` ni almashtiradi, lekin haqiqiy kanal havolasi allaqachon yozilgan (test eskirgan).
  5. "profil va feedback o'chirildi" — sababi aniqlanmadi (o'zgarishlarimga aloqasi yo'q).
- `node tests/check-i18n.js` — 7 ta kalit yetishmaydi (`devlog.*`, `roadmap.*`, `rm.*`): faqat eski ildizdagi `roadmap.html`/`devlog.html` ishlatadi. Yangi kalit qo'shilmadi, yangi xato yo'q.
- `sitemap.test.js`, `share.test.js` o'tdi. `tests/alphabet.test.js` ZIP'da yo'q (alifbo tekshiruvi `check-i18n.js` ichida).

**Sinalmadi (qo'lda tekshirish kerak, haqiqiy Telegram'da):** Android, iOS, Desktop (Windows/macOS), Web K va Web A; haqiqiy `frame-ancestors` (Telegram Web iframe'i); Firebase Auth/Firestore/App Check (reCAPTCHA) Telegram WebView'da; `startapp` havolalari; BotFather sozlamalari; yuklab olish havolalarining tashqi brauzerda ochilishi. Haqiqiy Firebase qoidalari sinalmadi.

## 2.5.0 — buyurtma / xabarnoma / ommaviy xabar (2026-11-09)
**Sinaldi (soxta fetch bilan, haqiqiy Telegram/Google'ga so'rov yuborilmadi):** `bot.test.js` (buyurtma, obuna, admin huquqi, broadcast, 403/429/vaqt chegarasi), `fs.test.js` (haqiqiy RSA kalit bilan JWT imzosi tasdiqlandi, REST so'rov shakllari), `notify.test.js` (escape, takror, eski hujjat, Origin, so'rov cheklovi, xatoda sir oshkor bo'lmasligi), `tg.e2e.js` [13] (forma -> `/api/notify`).
**Sinalmadi:** haqiqiy Google OAuth/Firestore REST javoblari, haqiqiy Telegram'da buyurtma/obuna/broadcast oqimi, Firestore'da service account App Check yoqilgan bo'lsa ham o'tishi (Admin darajasidagi so'rovlar odatda qoidalarni chetlab o'tadi, lekin sinalmadi), Vercel funksiya vaqt chegarasi.


## Telegram Business Assistant — 2026-11-12 (yangi integratsiya)
**Sinaldi (lokal, soxta Telegram/Firestore fetch):**
- `node --check api/bot.js`
- `node --check api/business.js`
- `node --check api/_fs.js`
- `node tests/business.test.js`: Business connection owner/rights tekshiruvi, `business_connection_id` bilan salomlashuv, takroriy update deduplikatsiyasi, egasining `user_chat_id` chatini chetlab o'tish, admin javobidan keyin pauza, `/resume`, xizmatlar javobi, to'rt bosqichli buyurtma, admin xabarnomasi, allow-list.
- `node tests/bot.test.js`: mavjud bot oqimlari va admin huquqlari.
- `node tests/fs.test.js`: Firestore REST/JWT.
- `node tests/notify.test.js`, `node tests/share.test.js`, `node tests/sitemap.test.js`.

**Mavjud holatdan qolgan / muhit sabab sinalmagan:**
- `node tests/check-i18n.js` hozir ham 7 ta kalit yetishmasligini ko'rsatadi (`devlog.h`, `devlog.p`, `roadmap.h`, `roadmap.p`, `rm.planned`, `rm.progress`, `rm.done`). Xuddi shu xato yuklangan original ZIP nusxasida ham bor edi; yangi o'zgarishlardan kelib chiqmagan.
- `node tests/e2e.js` Playwright kutubxonasi ushbu muhitda o'rnatilmagani uchun ishga tushmadi.
- Haqiqiy Telegram Business akkaunti, BotFather ruxsatlari, Vercel deployment, Google OAuth/Firestore va haqiqiy mijoz chatlari bilan live sinov o'tkazilmadi.
- Vercel Hobby serverless muhiti va haqiqiy webhook timeout/retry xatti-harakati live muhitda tekshirilishi kerak.

**Muhim:** Telegram API'ga haqiqiy so'rov yuborilmadi. Kod faqat lokal testlar va sintaksis tekshiruvidan o'tdi; deploy qilingan yoki ishga tushgan deb hisoblanmaydi.


---
## 2.6.0 — Yangi yil mavzusi (2026-11-26)
Brauzer: haqiqiy Chromium (Playwright), soxta Firebase, internetsiz. Qo'lda ko'rish: bosh sahifa (desktop va mobil), o'yinlar sahifasi, pastki qism, salyut — skrinshotlar ko'zdan kechirildi.

| Test | Natija |
|---|---|
| `node tests/newyear.test.js` (mavsum chegaralari, hisoblagich mantiqi, fayllar, lug'at) | ✅ 38/38 |
| `node tests/newyear.e2e.js` (yoqish/o'chirish tugmasi, mavsumdan tashqarida yuklanmasligi, 3 til, yarim tunda tabrik, reduced-motion, mobil 375px) | ✅ 41/41 |
| `node tests/tg.e2e.js` (Mini App) | ✅ 99/99 (mavzu yoqiq holatda) |
| `node tests/bot|business|fs|notify|sitemap|share.test.js` | ✅ |
| `node tests/e2e.js` | ⚠️ 128 o'tdi, **5 muvaffaqiyatsiz — o'zgarishlardan OLDIN ham xuddi shunday** (asl ZIP'da ham): roadmap/devlog sahifalari qolgan, YouTube havolasi `links.js` da kiritilgani uchun "kiritilmagan" testlari, profil o'chirish testi. Mavzu bilan bog'liq emas; testlarni yangilash kerak. |
| `node tests/check-i18n.js` | ⚠️ 7 ta kalit yetishmaydi (`devlog.*`, `roadmap.*`, `rm.*` — qolgan eski sahifalar), **o'zgarishlardan oldin ham shunday**. Yangi 10 ta `ny.*` kalit to'liq. |

**Tekshirilmagan:** haqiqiy telefon/Safari/Firefox'da ko'rinish, Telegram Mini App'ning haqiqiy klientida ko'rinish, Lighthouse, jonli saytda deploy. Garland SVG ichidagi animatsiya Chromium'da ko'rildi.


---
## 2.7.0 — qulaylik va jilo (2026-11-26)
Brauzer: haqiqiy Chromium (Playwright), soxta Firebase, internetsiz. Skrinshotlar ko'zdan kechirildi: karta qiyaligi + chegara nuri, skeleton, yordam oynasi.

| Test | Natija |
|---|---|
| `node tests/fx.test.js` | ✅ 42/42 |
| `node tests/fx.e2e.js` (skeleton, kursor nuri/qiyalik, uchqunlar, klaviatura, sanash, scroll chizig'i, reduced-motion, sensorli, admin) | ✅ 53/53 |
| `node tests/newyear.test.js` / `newyear.e2e.js` | ✅ 38/38, 41/41 |
| `node tests/tg.e2e.js` (Mini App) | ✅ 99/99 |
| `node tests/e2e.js` | ⚠️ 128 o'tdi, 5 muvaffaqiyatsiz — **asl ZIP'dagi bilan aynan bir xil** (roadmap/devlog, YouTube, profil o'chirish testlari eskirgan) |
| `bot/business/fs/notify/sitemap/share` | ✅ |

Eslatma: brauzerning cross-document view-transition'i tez-tez navigatsiyada `Transition was aborted…` xatosini beradi — asl saytda ham, fx'siz ham takrorlanadi (tekshirildi); yangi testlarda filtrlangan.
**Tekshirilmagan:** haqiqiy sensorli qurilmalar, Safari/Firefox, juda sekin tarmoqda skeleton ko'rinishi, ekran o'qigich bilan.


---
## 2.8.0 — o'yin sahifasi (2026-11-27)
Brauzer: haqiqiy Chromium (Playwright), soxta Firebase, internetsiz. Skrinshotlar ko'zdan kechirildi (desktop va 390px mobil: hero, yopishqoq menyu + mini panel, skrinshotlar lentasi, reyting xulosasi).

| Test | Natija |
|---|---|
| `node tests/gamepage.test.js` (OS aniqlash, changelog, rang, kontrast) | ✅ 40/40 |
| `node tests/gamepage.e2e.js` (rang, 5 xil qurilma tizimi × 3 til, mini panel, scrollspy, lenta, video, timeline, reyting, XSS, reduced-motion, 375px) | ✅ 80/80 |
| `node tests/fx.e2e.js`, `newyear.e2e.js`, `tg.e2e.js` | ✅ 53/53, 41/41, 99/99 |
| `node tests/e2e.js` | ⚠️ 129 o'tdi, 5 muvaffaqiyatsiz — **asl ZIP'dagi bilan aynan bir xil 5 ta** (eskirgan testlar). Ikki tekshiruv yangi dizaynga moslab yangilandi. |
| unit: `newyear`, `fx`, `bot`, `business`, `fs`, `notify`, `sitemap`, `share` | ✅ |

Topilma (o'zgartirilmadi): asosiy navigatsiya (`.nav`) `position:sticky`, lekin `#site-header` o'ralgan konteyner balandligi nav'ning o'zicha bo'lgani uchun **hech bir sahifada yopishmaydi** (scroll bilan ketadi). Shuning uchun o'yin sahifasidagi yopishqoq menyu ekran tepasiga (top:0) yopishadi. Agar nav'ni yopishqoq qilsangiz, `.g-nav{top:68px}` ga o'zgartirish kerak.
**Tekshirilmagan:** haqiqiy telefon/Safari/Firefox, tashqi saytdagi (CORS yo'q) muqovalarda rang (fallback ishlashi kodda bor, brauzerda faqat data-URL bilan sinalgan), haqiqiy YouTube video.


---
## 2.9.0 — jonli effektlar (2026-11-28)
Brauzer: haqiqiy Chromium (Playwright), soxta Firebase, soxta soat (`page.clock`) va soxta `AudioContext`, internetsiz. Skrinshotlar ko'zdan kechirildi: splash (yig'ilayotgan logotip), parda (diagonal bloklar), yangi sahifadagi ochilish kadri, parallaks fonli bosh sahifa.

| Test | Natija |
|---|---|
| `node tests/fx.test.js` (kun vaqti chegaralari, ovoz jadvali, sprite, boot/CSS) | ✅ 69/69 |
| `node tests/fx2.e2e.js` (splash bir marta/reduced-motion/Mini App/admin; parda va istisnolar; parallaks; kun vaqti × 8 soat; ovoz o'chiq/yoqiq, 3 til; maxfiylik) | ✅ 60/60 |
| `node tests/fx.e2e.js`, `gamepage.e2e.js`, `newyear.e2e.js`, `tg.e2e.js` | ✅ 53/53, 80/80, 41/41, 99/99 |
| unit: `gamepage`, `newyear`, `bot`, `business`, `fs`, `notify`, `sitemap`, `share` | ✅ |
| `node tests/e2e.js` | ⚠️ 129 o'tdi, 5 muvaffaqiyatsiz — **asl ZIP'dagi bilan aynan bir xil 5 ta**. Bitta tekshiruv (til saqlanishi) parda 300 ms kechikishini kutadigan qilib yangilandi. |

**Tekshirilmagan:** haqiqiy ovoz chiqishi (testda `AudioContext` soxta; chastota va vaqt jadvali tekshirilgan, eshitilishi emas), haqiqiy telefon/Safari/Firefox, bfcache (orqaga tugmasi) holati real brauzerda, SVG ichidagi animatsiyalar Safari'da.
**Bilib qo'ying:** parda har ichki havolada ~300 ms qo'shadi (xohlasangiz CHANGELOG'dagi "O'chirish" bandi).


---
# 3.0 test hisoboti (2026-12-04)
Sandbox'da internet yo'q: brauzer testlari **soxta Firebase** (`tests/fake-firebase.js`) bilan; haqiqiy Firebase, Telegram, Vercel va Firestore qoidalari bilan **sinalmagan**.

| Test | Natija |
|---|---|
| `node tests/v3.test.js` — sof funksiyalar: seriya, mavsum, qidiruv, alifbo, Markdown/XSS, narx | ✅ 65 |
| `node tests/v3-server.test.js` — tg-auth imzo/token/GET, publish (takrorlanmaslik, kuzatuvchilar), status, kanal ko'zgusi | ✅ 35 |
| `node tests/v3.e2e.js` — 17 ssenariy, CSP **majburiy** holatda | ✅ 98 |
| `node tests/a11y.e2e.js` — 13 sahifa × (uz, uz+reduced-motion, ru, en): alt, yorliq, h1, landmark, dialog nomi, takroriy id, maqsad o'lchami ≥24px, kontrast, fokus, dialog fokusi | ✅ 0 muammo (topilgan 9 ta tuzatildi) |
| `node tests/check-i18n.js` | ⚠️ `roadmap.html` (eski) kalitlari — 3.0 dan oldin ham yiqilgan; 3.0 kalitlari to'liq |
| Eski testlar (3.0 dan keyin) | `e2e` ✅129 (5 ta **avvaldan mavjud** xato — o'zgarishsiz: roadmap/devlog, 3 ta YouTube, profil feedback o'chirish; asl `pixelcore-v2_9.zip` da ham shunday), `gamepage.e2e` ✅80, `fx.e2e` ✅53, `fx2.e2e` ✅60, `newyear.e2e` ✅41, `tg.e2e` ✅99, birlik testlar (`bot`, `business`, `fs`, `fx`, `newyear`, `notify`, `share`, `sitemap`, `gamepage`) ✅ |

**Eslatma:** `tests/tg.e2e.js` ga bitta o'zgartirish kiritildi: endi Telegram skripti faqat Mini App belgisi (`pc-tg`) bor sessiyada yuklanadi, test shu belgini qo'yadi. Tekshiruv paytida topilgan va tuzatilgan xato: qidiruvda sarlavha mos kelmasa ham +10 ball berilib, hamma natija chiqardi (eski `e2e` aniqladi); endi aniqlik testi bor.

## 3.1 (2026-12-06)
Sandbox'da internet va Playwright yo'q edi, shuning uchun brauzer (e2e) testlari BU versiya uchun ishga tushirilmadi.
| Test | Natija |
|---|---|
| `node tests/v31.test.js` (bot, tg-prefs, taklif, notify, publish, `js/tg.js` soxta Telegram bilan) | ✅ 97/97 |
| `bot, notify, fs, v3-server, v3, gamepage, fx, newyear, business, sitemap, share` testlari | ✅ o'tdi |
| `node --check` barcha `js/*.js` va `api/*.js` | ✅ |
| `bot-qr.svg` — OpenCV bilan qayta o'qildi, `https://t.me/pixelcorestudio_bot` chiqdi | ✅ |
| `node tests/check-i18n.js` | ⚠️ yangi kalitlar to'liq; 3.0 dan qolgan `roadmap.html`/`devlog.html` kalitlari yetishmaydi (bu sahifalar yo'naltirilgan) |
Tekshirilmagan (haqiqiy Telegram kerak): `js/v3.js`/`js/v3-pages.js` dagi profil paneli, hikoya, ikkinchi tugma, bulutdan kutubxona tiklash va bot buyruqlarining jonli ishlashi.

## 3.2 (2026-12-07) — dizayn
| Tekshiruv | Natija |
|---|---|
| `node tests/v32.test.js` (sahifalarga ulanish, mavzu, mavsumlar, lug'at, maskot/stikerlar, SW, CSS xavfsizligi) | ✅ 115/115 |
| `v31, bot, notify, fs, v3-server, v3, gamepage, fx, newyear, business, sitemap, share` | ✅ o'tdi |
| Python Playwright + soxta Firebase: **19 sahifa** yorug' mavzuda (kirgan foydalanuvchi) va telefon (390px) o'lchamida — JS xatosi yo'q | ✅ |
| Skrinshot ko'rigi (to'q, yorug', telefon): bosh sahifa, katalog, o'yin, brend, 404, profil, admin, mavsum | ✅ ko'zdan kechirildi |
| ID karta PNG yuklash (haqiqiy brauzerda bosilib, fayl ko'rildi) | ✅ |
⚠️ `tests/e2e.js` va boshqa Node-Playwright testlari bu muhitda ishga tushmadi (Node'da `playwright` moduli yo'q). Dizayn qatlami qo'shimcha bo'lgani uchun xavf past, lekin yuklashdan oldin o'zingizda `node tests/e2e.js` ni yurgizing.
⚠️ Haqiqiy Telegram ichida (Mini App yorug' mavzusi, pastki panel) va Safari/Firefox'da ko'rinish tekshirilmagan.

## 3.3 (2026-12-08)
| Tekshiruv | Natija |
|---|---|
| `node tests/v33.test.js` (notes, bot: takror/spam//admin//download, publish: changelog va chiqish eslatmasi, `_fs` xaritalar, sanoq, versiyalar tarixi, nishonlar, sahifa ulanishlari) | ✅ 104/104 |
| `v32, v31, bot, notify, fs, v3-server, v3, gamepage, fx, newyear, business, sitemap, share` | ✅ o'tdi |
| Python Playwright + soxta Firebase: 20 sahifa (to'q/kirgan foydalanuvchi va yorug'/telefon) — JS xatosi yo'q | ✅ |
| Skrinshot ko'rigi: Biz haqimizda, Aloqa, sanoqli o'yin sahifasi, nishonlar sahifasi | ✅ |
⚠️ Node-Playwright testlari (`tests/e2e.js` va b.) bu muhitda yurmadi; yuklashdan oldin o'zingizda yurgizing. Xizmatlar sahifasining yangi ko'rinishi va tarix "Oldingi versiyalar" qismi rasmda emas, faqat kod testida tekshirilgan. Haqiqiy Telegram'da /admin, /download va eslatma jonli sinalmagan.
