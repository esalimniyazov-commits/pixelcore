# CHANGELOG

## 3.3.0 — 2026-12-08 (tanlangan 7 ta imkoniyat)
- **Biz haqimizda / Xizmatlar / Aloqa** alohida yangilandi: maskotli sarlavha; "Biz haqimizda"da raqamlangan kartalar, press-kit yonida brend qo'llanmasi havolasi; xizmatlarda maskotli AI-banner, sayqallangan kartalar va chaqiruv bloki; aloqada Telegram/Instagram/YouTube/yordam ikonkalari, rangli forma yuqori chizig'i, ochiladigan FAQ. Matnlar o'zgarmagan (mavjud tarjimalar).
- **Bot: takroriy update va spamdan himoya:** `update_id` bo'yicha takror e'tiborsiz (`tg_users/<id>.recent`, oxirgi 8 ta — yozuv o'smaydi); 10 soniyada 8 tadan ko'p update'ga javob berilmaydi, birinchi marta "sekinroq" ogohlantiriladi, admin cheklanmaydi.
- **Bot: `/admin` paneli** (faqat admin): statistika (obunachilar va mavzular, bot foydalanuvchilari, buyurtmalar 24 soat/7 kun), oxirgi 5 buyurtma (Toshkent vaqti), bot holati, menyuni o'rnatish, e'lon yo'riqnomasi. `/setup` va `/health` shu funksiyalardan foydalanadi.
- **Bot: `/download`:** chiqqan o'yinlar → platforma bo'yicha rasmiy (faqat https) havolalar, "Nima yangi" (changelog'ning eng yangi yozuvi), o'yin sahifasi tugmasi. Havolalar admin paneldagi o'yin `links` maydonidan.
- **Yangilanishlar tarixi:** o'yin yangilanganda kuzatuvchilarga xabarda changelog'ning eng yangi yozuvi ham chiqadi (`api/_notes.js`, brauzer parseri bilan bir xil qoida); o'yin sahifasida eng yangi 3 versiya ochiq, qolganlari "Oldingi versiyalar" ichida.
- **Chiqishga sanoq va eslatma:** hali chiqmagan o'yinda `releaseDate` bo'lsa sahifada kun/soat/daqiqa/soniya sanog'i (Toshkent yarim kechasi, hamma uchun bir xil). Chiqish kuni cron kuzatuvchilarga (Telegram bilan kirganlarga) bir marta "Bugun chiqadi!" yuboradi.
- **Nishonlar sahifasi** (`achievements.html`): barcha nishonlar, progress, Hammasi/Olingan/Olinmagan; Mini App'da do'st taklifi nishonlari ham. Profildan "Barcha nishonlar" havolasi.
- `api/_fs.js`: Firestore xarita va massiv qiymatlari o'qiladi (`games.links`). SW `pc-v3.3.0`.

## 3.2.0 — 2026-12-07 (Dizayn yangilanishi: sayt va bot)
Faqat ko'rinish: ishlash tartibi, ma'lumotlar bazasi va qoidalar o'zgarmagan. Yangi qatlam `style32.css` (eski `style.css` tegilmagan), `js/theme.js` (sahifa chizilishidan oldin), `js/v32.js`.
- **Yagona dizayn tili:** dizayn tokenlari (`style32.css` boshida) va **brend qo'llanmasi** `brand.html` (rang namunalari haqiqiy CSS'dan olinadi, shriftlar, tugmalar, maskot, stikerlar, qoidalar).
- **Maskot Pixi:** 20x20 piksel personaj, kod bilan chiziladi (`tools/make-mascot.py`) → `mascot/*.svg` va `stickers/*.png`. 404, oflayn, bo'sh ro'yxat, PixelCore ID va admin kartalarida.
- **Yorug' mavzu:** to'q / yorug' / tizimga mos; sarlavhadagi tugma bilan almashtiriladi, `localStorage pc-theme`. Standart — to'q (brend). Mini App'da tanlov bo'lmasa Telegram mavzusiga ergashadi va Telegram sarlavha ranglari mos o'zgaradi.
- **Navigatsiya:** shaffof-xira sarlavha, faol havola ostida piksel belgi; telefonda pastki panel (Bosh · O'yinlar · Yangilik · Xizmatlar · Profil).
- **Harakatlar 2.0:** tugma bosilish effekti, kursor nuri (kartalar/panellar), piksel yuklanish belgisi, kartalar ketma-ket paydo bo'lishi. `prefers-reduced-motion` hurmat qilinadi.
- **Mavsumlar:** Xalqaro xotin-qizlar kuni (8-mart), Ustoz va murabbiylar kuni (1-oktyabr), Hayit (2027–2030, **taxminiy** sanalar — `links.js` da yil bilan, `seasonPick` endi `YYYY-MM-DD` ni tushunadi). Admin paneldagi "Mavsum" ro'yxatiga qo'shildi. Yangi yil bilan to'qnashmasligi uchun dekabrdagi bayramlar qo'shilmagan.
- **O'yin kartalari 2.0:** "Yangi" belgisi (14 kun), kursor ostida ko'tarilish va rasm yaqinlashishi, quyi qatlam. **O'yin sahifasi:** yirik sarlavha, shisha kartalar, bo'lim sarlavhalarida piksel belgi, katta tugma.
- **PixelCore ID:** profil — ID-karta ko'rinishida, "Karta rasmini saqlash" (PNG, 960x540) tugmasi.
- **Admin panel:** yon menyu va kartalar sayqallandi.
- **Telegram stikerlari:** 12 ta (`stickers/`, 512x512 PNG, shaffof fon, oq kontur) + `stickers/README_uz.txt` (qanday yuklash).
- SW `pc-v3.2.0`; yangi fayllar keshga qo'shildi.

## 3.1.0 — 2026-12-06 (Telegram bot va Mini App yangilanishi: tanlangan 14 ta imkoniyat)
**Bot (`api/bot.js`)**
- **Xato tuzatildi:** adminga buyurtma xabari va boshqa matnlarda satr uzilishi `\n` belgisi bo'lib chiqib qolgan edi (9 joy).
- **3 til (uz/ru/en):** `api/_botlang.js`. Til Telegram sozlamasidan olinadi, `/lang` bilan almashtiriladi (`tg_users/<id>.lang`). Admin xabarlari doim o'zbekcha.
- **Buyruqlar menyusi va Menu tugmasi:** admin botga `/setup` yozadi — `setMyCommands` (uz/ru/en) va chatdagi "Ilovani ochish" tugmasi o'rnatiladi.
- **Inline rejim:** istalgan chatda `@pixelcorestudio_bot <o'yin nomi>` — o'yin kartasi va "Mini App'da ochish" tugmasi.
- **`/games`** — bot ichida o'yinlar katalogi (Mini App'da ochish + 📤 ulashish). Rejalashtirilgan (kelajakdagi) o'yinlar ko'rinmaydi.
- **`/settings`** — obuna va mavzular: yangi o'yinlar, yangiliklar, e'lonlar. `api/publish.js` yangi o'yin/yangilikni mavzuni o'chirmagan obunachilarga yuboradi; `/broadcast` "e'lonlar" mavzusini o'chirganlarga bormaydi.
- **`/invite`** — shaxsiy taklif havolasi. **`/health`** (admin) — webhook holati va oxirgi xato.
**Mini App va sayt**
- Telegram tugmalari: Sozlamalar (⋮) tugmasi, formada yozilgan matn bo'lsa yopishdan oldin tasdiq, ikkinchi tugma (ulashish), tanlovda tebranish.
- Profilda "Telegram va bot" bo'limi: bot xabarlarini yoqish (botga yozish ruxsati bilan), do'st taklif qilish (hisob va nishonlar), bosh ekranga qo'shish.
- Hikoyaga ulashish (o'yin muqovasi https bo'lsa). Sozlamalar (til, alifbo, ovoz) va kutubxona nusxasi Telegram bulutida (`CloudStorage`) — yangi qurilmada tiklanadi.
- Sharhga studiya javobi va g'oya holati o'zgarsa muallifga Telegram xabari (`api/notify.js`, takrorlanmaydi).
- `bot.html` (imkoniyatlar, `bot-qr.svg` QR) va bosh sahifada "Telegram'da ham biz bilan" bloki; footer'da havola.
**Server**
- Yangi `api/tg-prefs.js` (imzo tekshiriladi); `api/tg-auth.js` yangi foydalanuvchining `start_param=ref_<id>` ini taklif sifatida yozadi (o'zini taklif qilib bo'lmaydi, kuniga 20 tagacha); cron har kuni bot sog'ligini tekshirib, muammo bo'lsa adminga yozadi.
- `firestore.rules`: `tg_users`, `referrals` faqat server uchun. Service Worker `pc-v3.1.0`.

## 3.0.0 — 2026-12-04 (katta yangilanish: tanlangan 24 ta imkoniyat)
**Hisob va hamjamiyat**
- **A2 Telegram orqali kirish:** Mini App'da avtomatik (`initData`, server HMAC bilan tekshiradi); saytda Telegram Login Widget ("redirect" rejimi, inline skript/`eval` kerak emas). `api/tg-auth.js` Firebase custom token beradi (`uid = tg_<id>`, 5 daqiqalik). Imzosiz/eskirgan (24 soat) ma'lumot rad etiladi.
- **A3 O'yinni kuzatish:** o'yin sahifasida "Kuzatish"; o'yin holati yoki versiyasi o'zgarsa Telegram'ga xabar (`api/publish.js`, takrorlanmaydi). Kuzatish Telegram bilan kirgan foydalanuvchilar uchun (xabar o'sha yerga boradi).
- **A4 Mening kutubxonam:** o'yin sahifasida O'ynayapman/Tugatdim/Keyin; profilda tablar.
- **A6 Mavsumlar:** Navro'z (14–24 mart), Mustaqillik kuni (28 avg – 2 sen), Yangi yil; admin paneldan avtomatik / o'chirish / majburiy tanlash. `?season=navruz` bilan sinash mumkin.
- **B1** Sharhga "Studiya javobi" (faqat admin) va "Foydali" ovozi (foydali sharhlar tepaga). **B2** `ideas.html` — G'oyalar banki (ovoz, holatlar). **B4** Kunlik seriya (🔥, yutuqlar) va yangiliklarga 🔥❤️👏 reaksiyalar.
**Studiya biznesi va kontent**
- **C1 Buyurtma ustasi:** `services.html` — 4 qadam, taxminiy narx (slayd/belgi bo'yicha, shoshilinch +30%), tayyor brief `contacts` orqali Telegram'ga.
- **D1** Yangiliklarda xavfsiz Markdown (xom HTML ishlamaydi, `javascript:` havolalar rad etiladi) + adminda jonli ko'rinish. **D3** Aqlli qidiruv (xatoga chidamli, lotin ↔ yangi alifbo ↔ kirill, so'nggi qidiruvlar, ↑↓/Enter, Ctrl+K va `/`). **D4** Alifbo tanlash: Yangi / oddiy lotin / kirill (kirill — taxminiy, brend nomlari, email va havolalar himoyalangan). **D5** Katalog 2.0: filtrlar havolada, 3 tagacha o'yinni solishtirish, tez ko'rish.
**Admin va ishonchlilik**
- **E1 Admin 2.0:** grafiklar (14 kunlik ko'rishlar, haftalik yangi foydalanuvchilar, yuklashlar, baholar), rejalashtirilgan nashr (`publishAt`; kuniga bir marta Vercel Cron e'lon qiladi), tahrir tarixi (`edits`, tiklash), jamoani sudrab tartiblash, "Xatolar" tabi.
- **E2** Aniq xato-hisobot: qurilma ma'lumoti + skrinshot (`feedback_shots`), saytdagi JavaScript xatolari avtomatik `errors` ga (sessiyada ko'pi bilan 3 ta). **E3** Telegram kanal: kanal postlari bosh sahifada (`channel_posts`), yangi o'yin/yangilik kanalga o'zi chiqadi. **E4** `status.html` + `api/status.js`.
**Poydevor**
- **F1** `api/sitemap.js` rejalashtirilgan nashrlarni yashiradi, `ideas.html` qo'shildi; **eski ildizdagi `sitemap.xml` (faqat 2 ta github.io manzil) dinamik sitemap'ni to'sib turardi — `tools/archive/` ga ko'chirildi**; JSON-LD (o'yin sahifasi va bot sahifalari). **F2** Telegram skripti faqat Mini App ichida yuklanadi, barcha skriptlar `defer`, rasmlar WebP (brauzer qo'llasa). **F3** CSP endi **majburiy** (`Content-Security-Policy`), HSTS; yangi qoidalar. **F5** A11y auditi (`tests/a11y.e2e.js`) va topilgan 9 xato tuzatildi. **F6** Oflayn: Firestore kesh, oflayn paneli, oflayn yuborilgan forma ulanganda ketadi, SW yangilandi (`pc-v3.0.0`).
**Mini App (G4):** o'yin sahifasida Telegram'ning asosiy "Yuklab olish" tugmasi va yengil tebranish. **G1** 3D piksel-logotip (kursorga javob beradi). **G2** Fon musiqasi (8-bit ambient, sukut bo'yicha o'chiq).
- Yangi fayllar: `js/v3.js`, `js/v3-pages.js`, `js/v3-admin.js`, `api/tg-auth.js`, `api/publish.js`, `api/status.js`, `ideas.html`, `status.html`, `tools/add-dict-v3.py`, testlar. `dict.js` +163 kalit (3 til). Firestore qoidalari yangilandi — **qayta joylash shart** (SETUP.md, "3.0").

## 2.9.0 — 2026-11-28 (jonli effektlar)
- **Piksel-splash (14):** sessiyada bir marta, ~1.4 soniya: logotip bloklari to'rt tomondan uchib kelib yig'iladi, markaz nuqtasi "chiqadi", so'ng qoplama so'nadi. `js/boot.js` (<head>da, sahifa chizilishidan oldin) `<html class="sp">` qo'yadi va `fx-trans.css`ni yuklaydi — kontent miltillamaydi. Qoplama bosishlarga xalaqit bermaydi.
- **Piksel-parda (1):** ichki havolani bosganda ekran diagonal bo'ylab piksel bloklari bilan yopiladi (~300 ms), yangi sahifa shu parda ostida ochilib, bloklar so'nadi. Klaviatura yorlig'i (G+harf) ham shunday o'tadi. Ishlamaydi: Ctrl/Cmd/Shift bilan bosish, `target=_blank`, `download`, `data-link`, tashqi sayt, `#havola`, `/api/`, admin; bfcache'dan qaytganda tozalanadi.
- **Parallaks piksel fon (2):** bosh sahifa hero'sida 3 qatlam (yulduzlar, binafsha uchqunlar, yirik piksel bulutlar); kursor va scroll bilan turli tezlikda siljiydi, bulutlar sekin suzadi. Telefonda yengilroq (kamroq nuqta, faqat scroll).
- **Kun vaqti nuri (3):** tong (5–8) iliq to'q sariq, kun (8–17) ko'k, shom (17–21) pushti, tun (21–5) indigo; juda yengil gradient (`#fxTod`), har 5 daqiqada yangilanadi. Sinash: `?tod=dawn|day|dusk|night`.
- **8-bit ovoz (4):** tugmalar, sevimli (ko'tariluvchi/tushuvchi melodiya), sahifa o'tishi. **Sukut bo'yicha O'CHIQ**; pastki qismdagi "Ovoz effektlari: öçiq/yoqiq" tugmasi bilan yoqiladi (`localStorage["pc-sfx"]`). Tovushlar fayl emas — Web Audio bilan hosil qilinadi; o'chiq paytda AudioContext ham yaratilmaydi; fon varaqada jim.
- Hammasi `prefers-reduced-motion`da (splash, parda, parallaks) o'chadi; Telegram Mini App'da splash va parda yo'q (`pc-tg`). Kun vaqti nuri va ovoz tugmasi qoladi.
- `privacy.html` (3 til): ovoz tanlovi va sessiya texnik belgilari (`pc-sp`, `pc-tr`, `pc-tg`) haqida jumla.
- Yangi fayllar: `js/boot.js`, `fx-trans.css`; 11 sahifa `<head>`iga `boot.js`; `js/fx.js` kengaytirildi; `dict.js` +2 kalit; Service Worker `pc-v2.9.0`.
- Eski `tests/e2e.js`: til saqlanishi tekshiruvi sahifa o'tishi 300 ms kechikishini kutadigan qilindi.
- Testlar: `tests/fx.test.js` (69), `tests/fx2.e2e.js` (60).
- **O'chirish:** parda — `fx.js`da `curtain(playSfx)` chaqiruvini; splash — sahifalardagi `boot.js` qatorini; parallaks — `parallax()` chaqiruvini olib tashlang.

## 2.8.0 — 2026-11-27 (o'yin sahifasi: `app.html`)
- **Har bir o'yin o'z rangida:** muqova (yoki ikonka) rasmidan asosiy ton brauzerning o'zida aniqlanadi (32×32 canvas, kulrang/qora/oq/shaffof piksellar hisobga olinmaydi) va sahifa nuri, tugmalar, belgilar, bo'lim sarlavhalari, vaqt chizig'i va reyting chiziqlari shu rangga bo'yaladi. Tugma matni rangga qarab oq yoki to'q tanlanadi (kontrast ≥ 4.4:1, barcha tonlar sinalgan). Muqova bo'lmasa yoki rasm boshqa saytdan bo'lib o'qib bo'lmasa — o'yin id'sidan hosil bo'lgan 6 ta rangdan biri (har safar bir xil). Brend (qora fon, piksel uslub) o'zgarmaydi.
- **Yangi hero:** muqovaning xira katta fon nuri (sahifa kengligida), kursorga qarab 3D buriladigan muqova (fx.js), ikonka muqova ustida yarim chiqib turadi, katta sarlavha, kirishda yumshoq animatsiya. Muqova bo'lmasa — piksel katakli fon. Sarlavha ostida reyting belgisi ("★ 4.7 · Sharhlar: 3").
- **Qurilmaga mos asosiy tugma:** Android/Windows/macOS aniqlanadi (UA + platform; iPadOS ham), mos platforma katta tugma bo'ladi, qolganlari kichik. Qurilma tizimi uchun versiya bo'lmasa ("iOS uchun hozircha versiya yo'q") deb yoziladi. "Tez orada" o'yinlarda — "Xabar olish". Yuklashlar sanagichi (`.dl`) avvalgidek ishlaydi.
- **Yopishqoq bo'limlar menyusi:** Haqida · Video · Skrinshotlar · Imkoniyatlar · Talablar · O'zgarishlar · Sharhlar · O'xshash (faqat mavjudlari). Qaysi bo'limda turganingiz belgilanadi (`aria-current`), bosilgan chip qotadi (sahifa oxiridagi bo'limlar tepaga yeta olmasligi uchun). Asosiy tugma ko'zdan chiqqach o'ng tomonda mini panel (ikonka, nom, versiya, tugma), telefonda — ekran pastida.
- **Skrinshotlar lentasi:** surib ko'riladigan (scroll-snap), birinchisi katta, sichqonchali qurilmada strelkalar; bosilganda avvalgi lightbox. **Video:** oldindan ko'rinish + play tugmasi; YouTube (`youtube-nocookie`) faqat bosilganda yuklanadi — sahifa ochilganda YouTube'ga so'rov ketmaydi.
- **O'zgarishlar vaqt chizig'i:** `v1.0.1 - matn` qatorlari versiya belgisi bilan guruhlanadi, "-" bilan boshlangan qatorlar oldingisiga qo'shiladi, joriy versiyaga "Yangi" belgisi. Versiyasiz matn bitta yozuv bo'lib chiqadi. Adminda yozish usuli o'zgarmadi.
- **Reyting xulosasi:** sharhlar tepasida katta o'rtacha, yulduzlar va 5→1 yulduz taqsimoti.
- `js/pages.js`: sof funksiyalar (`detectOS`, `ctaPick`, `parseChangelog`, `accentFromData`, `accentVars`…) `GP-PURE` belgilari orasida (testlanadi); `style.css`: o'yin sahifasi bo'limi; `dict.js`: 8 ta yangi kalit; Service Worker `pc-v2.8.0`.
- Eski `tests/e2e.js` ikki tekshiruvi yangilandi: video endi bosilganda yuklanadi, changelog — `.tl-i`.
- Testlar: `tests/gamepage.test.js` (40), `tests/gamepage.e2e.js` (80).

## 2.7.0 — 2026-11-26 (qulaylik va jilo: `js/fx.js`)
- **Kursor nuri** (sichqonchali qurilmada): kursor atrofida yumshoq binafsha nur; kartalarning chegarasi kursor ostida yonadi.
- **Kartalar 3D qiyaligi:** o'yin va yangilik kartalari kursorga qarab sal buriladi, ichidagi rasm parallaks bilan siljiydi. Sensorli ekranlarda yo'q.
- **Scroll'da paydo bo'lish:** kartalar va statistikalar birin-ketin yumshoq chiqadi; bosh sahifadagi **raqamlar 0 dan sanab chiqadi**. Animatsiya faqat konteyner birinchi marta to'lganda (qidiruv/filtr qayta chizganda miltillamaydi); tugagach `.rv/.in` sinflari olib tashlanadi, shuning uchun hover va qiyalik buzilmaydi.
- **Skeleton / piksel-loader:** ma'lumot kelguncha kartalar va statistikalar o'rnida logotip bloklaridek birin-ketin yonadigan loader (bosh sahifa, o'yinlar, yangiliklar). Haqiqiy ma'lumot ustidan yozadi; ekran o'qigich uchun "Yuklanmoqda…".
- **Mikro-javob:** tugmalarda bosish effekti; sevimli (yurakcha) bosilganda yurakcha "sakraydi" va piksel uchqunlari tarqaladi.
- **Klaviatura yorliqlari:** `?` — yordam oynasi, `G` so'ng `H/G/N/S/A/C` — sahifalarga o'tish (kiritish maydonida va ochiq oynada ishlamaydi). `/` va `Ctrl+K` (qidiruv) avval ham bor edi; endi `/` boshqa oyna ochiq turganda uning ustidan qidiruvni ochmaydi. Pastki qismda "Klaviatura yorliqlari" havolasi (faqat kursor/klaviatura bor qurilmada).
- **Scroll chizig'i va "tepaga" tugmasi:** sahifa tepasida o'qish chizig'i; 700px pastga tushilganda "↑" tugmasi (Mini App xavfsiz maydonini hisobga oladi).
- `prefers-reduced-motion`: kursor nuri, qiyalik, paydo bo'lish, sanash va uchqunlar o'chadi; klaviatura yorliqlari, scroll chizig'i va tugma qoladi. `admin.html`da fx yuklanmaydi. Yangi Yil mavzusi bilan birga ishlaydi.
- Yangi: `js/fx.js` (core.js boot'da yuklaydi), `style.css` oxiriga fx bo'limi, `core.js`da `skelFill()` va `loadFx()`, `dict.js`da 5 ta yangi kalit (`ui.top`, `kb.*`), Service Worker `pc-v2.7.0`.
- Testlar: `tests/fx.test.js` (42), `tests/fx.e2e.js` (53).

## 2.6.0 — 2026-11-26 (Yangi yil mavzusi)
- **Yangi: mavsumiy Yangi yil mavzusi** (`newyear.css`, `js/newyear.js`). Brend (qora + binafsha neon + piksel mark) saqlandi; ustiga faqat bezak qo'shildi:
  piksel-qor (kanvas, sahifa bosishlariga xalaqit bermaydi), navigatsiya tagida miltillovchi chiroqlar, logotipga piksel-qalpoq (sarlavha, hero, pastki qism; hero'da logotip bilan birga suzadi va aylanadi),
  pastki qismda qor uyumi va piksel archalar, fon ranglariga muzdek-ko'k va oltin nur, favicon'ga qalpoq.
- **Bosh sahifa:** haqiqiy **"Yangi yilgacha" hisoblagichi** (tashrif buyuruvchining soati bo'yicha, 3 tilda); 1-yanvardan 15-yanvargacha tabrik ("Yangi 2027-yil bilan!"); sahifa ochiq turganda yarim tunda piksel-salyut. Logotipni bossangiz ham salyut.
- **Avtomatik mavsum:** `links.js` → `NEWYEAR = { enabled, from: "11-26", to: "01-15" }`. Shu oraliqda yoqiladi va har yili o'zi takrorlanadi; mavsumdan tashqarida mavzu fayllari umuman yuklanmaydi. Sinash: `?ny=1`, o'chirish: `?ny=0`.
- **Foydalanuvchi nazorati:** pastki qismdagi "Yangi yil bezagi: yoqiq/o'chiq" tugmasi (tanlov `localStorage["pc-ny"]` da). `prefers-reduced-motion`: qor harakatsiz, salyut yo'q, chiroqlar miltillamaydi.
- Admin panelida (`admin.html`) mavzu yo'q. Mini App (Telegram) ichida ishlaydi.
- `js/core.js`: `nyState()` va `initNewYear()` (mavzu faylini kerak bo'lsa yuklaydi). `js/dict.js`: 10 ta yangi `ny.*` kalit (uz/ru/en). `privacy.html` (3 til): bezakni o'chirish tanlovi saqlanishi haqida jumla.
- Service Worker `pc-v2.6.0`; yangi fayllar keshga qo'shildi.
- Testlar: yangi `tests/newyear.test.js` (38 tekshiruv) va `tests/newyear.e2e.js` (41 tekshiruv: mavsum chegaralari, tugma, yarim tunda tabrik, reduced-motion, 3 til, mobil).
- **Mavzuni olib tashlash kerak bo'lsa:** `links.js` da `enabled: false` (yoki `newyear.css`, `js/newyear.js`, `core.js` dagi `nyState`/`initNewYear` va `ny.*` kalitlarini o'chiring).

## 2.5.0 — 2026-11-09
- **Bot**: buyurtma berish (force_reply, xizmat nomi tekshiriladi, adminga HTML-escape qilib yuboriladi), yangiliklarga obuna/`/stop`, `/id`, `/help`; admin: `/stats`, `/broadcast` (oldindan ko'rish + tasdiqlash, faqat `TELEGRAM_ADMIN_ID`).
- **Yangi `api/_fs.js`**: kutubxonasiz Firestore REST + service account JWT (RS256). **Yangi `api/notify.js`**: sayt formalaridan adminga Telegram xabari (matn Firestore'dan o'qiladi, qayta yuborilmaydi).
- `js/pages.js`: aloqa va fikr formasi yuborilgach `/api/notify` chaqiriladi (xato bo'lsa foydalanuvchiga ta'sir qilmaydi).
- `firestore.rules`: `tg_subscribers` mijozlarga yopiq. `privacy.html` (3 til): obuna va xabarnoma haqida.
- Env: `TELEGRAM_ADMIN_ID`, `FIREBASE_SERVICE_ACCOUNT` (faqat Vercel). SW `pc-v2.5.0`.
- Testlar: `tests/bot.test.js` (kengaytirildi), yangi `tests/fs.test.js`, `tests/notify.test.js`, `tests/tg.e2e.js` [13].

## 2.4.3 — 2026-11-09
- Bot: bosh menyudagi 6 ta alohida xizmat tugmasi olib tashlandi (xizmatlar "Barcha xizmatlar va narxlar" ichida).

## 2.4.2 — 2026-11-09
- Bot: "Barcha xizmatlar va narxlar" tugmasi endi chat ichida (callback + editMessageText) xizmatlar, narxlar va murojaat tugmalarini (admin, buyurtma formasi, kanal, orqaga) ko'rsatadi. Narxlar links.js bilan testda solishtiriladi.

## 2.4.1 — 2026-11-09
- **Yangi: `api/bot.js`** — bot `/start` ga javob beradi (salom, ilova tugmasi, xizmatlar va buyurtma tugmalari). Sirlar faqat Vercel env'da. Test: `tests/bot.test.js`. `.gitignore` ga `.env*` qo'shildi.

## 2.4.0 — 2026-11-08 (Telegram Mini App, A bosqichi — sirsiz)
- **Yangi: `js/tg.js`** — sayt Telegram ichida Mini App sifatida ishlaydi. Rejim faqat `Telegram.WebApp.initData` bo'sh bo'lmasa yoqiladi; oddiy brauzerda hech narsa o'zgarmaydi. Kirish hozirgidek email/parol, serverda yangi sir kerak emas.
- `ready()`, `expand()`, vertikal surishni o'chirish (7.7+), sarlavha/fon/pastki panel rangi sayt fon rangiga (`#06040c`) moslanadi (versiya tekshiruvi bilan). Dizayn o'zgarmadi.
- Xavfsiz zonalar (`--tg-safe-area-inset-*`, `--tg-content-safe-area-inset-*`) `style.css` oxiridagi `html.tg` qoidalarida.
- Mini App ichida: PWA tugmasi va Service Worker o'chirilgan (eskisi o'chiriladi), cookie paneli suzib chiqmaydi (statistika ruxsat berilmaguncha o'chiq, "Cookie sozlamalari" havolasi qoladi), reklama oynasi chiqmaydi.
- BackButton: ichki sahifalarda ko'rinadi; avval ochiq dialogni yopadi.
- Havolalar: tashqi https va yuklab olish (APK/EXE/DMG) -> `openLink`; `t.me` -> `openTelegramLink`; `mailto:`/tashqi `http:` tegilmaydi.
- Deep link: `startapp=game_<id>`, `news_<id>`, `games|news|services|about|contact`; faqat `[A-Za-z0-9_-]`, sessiyada bir marta, faqat bosh sahifada.
- "Ulashish": Mini App ichida `t.me/share/url`; `links.js` -> `TG_APP` to'ldirilsa `t.me/<bot>/<app>?startapp=...`.
- Til: `?lang=` > localStorage > Telegram `language_code` (faqat taklif, saqlanmaydi) > brauzer tili.
- `vercel.json`: `X-Frame-Options: DENY` olib tashlandi, o'rniga majburiy `Content-Security-Policy: frame-ancestors https://web.telegram.org`; (hisobot rejimidagi) CSP `script-src` ga `https://telegram.org` qo'shildi.
- `privacy.html` (3 til): telegram.org skripti yuklanishi haqida yozuv.
- Kichik mustahkamlash: `app.html` da URL'dan kelgan `id` HTML/havolada `esc`/`encodeURIComponent` bilan chiqariladi.
- Testlar: yangi `tests/tg.e2e.js` (95 tekshiruv). `tests/fake-firebase.js` ga `firebase.appCheck` qo'shildi (busiz mavjud e2e boshidan yiqilar edi). `tests/e2e.js` da telegram.org skripti marshrutlandi.
- Service Worker versiyasi `pc-v2.4.0`.

## 2.3.1 — 2026-11-03
- **YouTube** havolasi "Bizni kuzating" bo'limlariga qo'shildi (sayt pastki qismi va Aloqa sahifasi). `links.js` dagi `LINKS.youtube` ga kanal havolasini yozasiz; bo'sh bo'lsa, hech qayerda ko'rinmaydi.
- Havolalar `safeUrl` orqali tekshiriladi (faqat http/https).
- Service Worker versiyasi `pc-v2.3.1` ga oshirildi: foydalanuvchilarga "Yangi versiya tayyor" xabari chiqadi.

## 2.3.0 — 2026-11-03
- **Yangi: xizmatlar reklamasi** — xizmatlaringizni (tasodifiy bittasini) ko'rsatadigan kichik oyna. 12 soniyadan keyin chiqadi, sessiyada 1 marta, yopilsa 3 kun chiqmaydi, cookie paneli ochiq bo'lsa kutadi, xizmatlar/aloqa/profil/admin sahifalarida chiqmaydi. Sozlash va o'chirish: `links.js` → `PROMO`. Bu o'zimizning xizmatlar reklamasi, uchinchi tomon reklamasi emas (pul keltirmaydi, mijoz keltiradi).
- **Tuzatildi (jiddiy):** sahifa ochilishidagi animatsiya `position: fixed` elementlarni (cookie paneli, reklama, xabarlar, fon animatsiyasi) ekran o'rniga butun sahifaga nisbatan joylashtirib qo'ygan edi — cookie paneli ko'rinmay qolishi mumkin edi. Animatsiya faqat xiralashuvga o'zgartirildi, testga qo'shildi.
- **Tuzatildi:** `.sec` va `.page-top` yon bo'sh joyni (padding) o'chirib yuborgan, telefonda matn ekran chetiga yopishib qolgan. Mobil testga qo'shildi.
- Maxfiylik siyosati va cookie matniga reklama oynasi yopilgani saqlanishi qo'shildi.

## 2.2.0 — 2026-11-03
- **Xizmatlar 6 taga yetdi:** veb-sayt, Telegram bot, taqdimot, maqola/matn, test tuzish, hujjat ishlari. Narxlar "dan" ko'rinishida, tilga moslab.
- **"Barcha xizmatlar AI yordamida" bloki** va unga mos savol-javob.
- **Narx paketlari:** veb-sayt (3 ta) va Telegram bot (3 ta), "Ommabop" belgisi, domen/hosting haqida izoh. Paket tanlanganda aloqa formasi paket nomi bilan to'ldiriladi.
- **Portfolio ("Ishlarimiz"):** `links.js` dagi `PORTFOLIO` dan; hozir faqat shu saytning o'zi (haqiqiy ish). Bo'sh bo'lsa bo'lim yashirin.
- Narxlarni belgilash uchun O'zbekiston bozori ko'rib chiqildi: [PRICING_NOTES.md](PRICING_NOTES.md).

## 2.1.0 — 2026-11-03
- **Yangi: Xizmatlar sahifasi** (`services.html`): veb-sayt va Telegram bot yaratish xizmatlari, narx bloki ("Kelishiladi" yoki `links.js` dagi narx), buyurtma tugmasi (Telegram), jarayon bosqichlari, afzalliklar, savollar. Bosh sahifada ham qisqa blok. Aloqa formasi xizmatdan kelganda oldindan to'ldiriladi (`contact.html?service=web|bot`).
- **Olib tashlandi:** Roadmap va Devlog sahifalari, menyu/footer havolalari, bosh sahifadagi roadmap bloki, admin paneldagi Roadmap bo'limi. Eski havolalar `vercel.json` orqali yo'naltiriladi (`/roadmap.html` → `/services.html`, `/devlog.html` → `/news.html`). `roadmap` kolleksiyasidagi ma'lumotlar bazada qoladi (o'chirilmagan), qoidalarni qayta joylashtirish shart emas.
- Eski "devlog" kategoriyali yangiliklar o'chmaydi: "Hammasi" ro'yxatida ko'rinadi.
- Sitemap va Service Worker keshi yangilandi.

## 2.0.0 — 2026-10-31
### Dizayn
- Yangi dizayn tizimi: qora, to'q binafsha va neon binafsha; piksel zarrachali fon, hover/glow effektlari, sahifalar orasida silliq o'tish (View Transitions + fade), `prefers-reduced-motion` hurmat qilinadi.
- Logotip, favicon.svg, ikonkalar (maskable bilan), apple-touch-icon va OG rasm yangi ranglarda qayta yaratildi.
- Eski **yorug' mavzu o'chirildi** (dizayn qora/binafsha ekanligi uchun) — ongli qaror, ishlamay qolgani uchun emas.

### Sahifalar (yangi/yangilangan)
- Bosh sahifa: Hero, statistika (haqiqiy ma'lumotdan), Featured o'yin, yangi loyihalar, studio haqida, texnologiyalar, hamkorlar (bo'sh bo'lsa yashirin), yangiliklar, roadmap, "Bilasizmi?".
- `games.html` (qidiruv, janr/platforma/holat filtri, saralash, Popular/Latest), `app.html` (cover, video, galereya + lightbox, xususiyatlar, min/rec talablar, changelog, o'xshash o'yinlar, sharhlar, ulashish).
- `news.html`, `article.html`, `devlog.html` (kategoriya, qidiruv, izohlar), `about.html` (jamoa, texnologiyalar, dasturlar, press-kit), `roadmap.html`, `contact.html` (aloqa formasi, Bug Report / Taklif / Savol, FAQ), `profile.html`, `404.html`, `offline.html`.

### PixelCore ID
- Foydalanuvchi nomi, 12 ta piksel-avatar, email tasdiqlash, parolni tiklash, profilni tahrirlash, hisobni o'chirish (o'z ma'lumotlari bilan), sevimlilar, faoliyat tarixi, daraja va yutuqlar (haqiqiy faoliyatdan hisoblanadi, soxtalashtirib bo'lmaydi).
- **Maxfiylik tuzatildi:** sharhlarda endi email prefiksi emas, foydalanuvchi nomi ko'rsatiladi.

### Admin panel (to'liq qayta yozildi)
- Dashboard, o'yinlar / yangiliklar / roadmap / jamoa CRUD (uz/ru/en maydonlar), skrinshot va cover, media manager (egasiz rasmlarni topish), sharh va izohlarni moderatsiya, xabarlar (filtr bilan), foydalanuvchilar (bloklash), faoliyat tarixi, qidiruv va filtrlar.
- Admin huquqi **serverdan** tekshiriladi (faqat admin o'qiy oladigan kolleksiyani o'qish orqali), frontend ro'yxati faqat tugma uchun.

### Xavfsizlik
- `firestore.rules` qayta yozildi: maydonlar ro'yxati (`hasOnly`), uzunlik chegaralari, bloklangan foydalanuvchi yozolmaydi va blokni o'zi olib tashlay olmaydi, kontaktlar `created == request.time`, statistika faqat +1.
- Barcha foydalanuvchi matni `esc()` orqali chiqariladi; havolalar `safeUrl()` bilan tekshiriladi; YouTube faqat `youtube-nocookie` va ID regex bilan.
- Xavfsizlik sarlavhalari (`vercel.json`), CSP (hozircha Report-Only).

### Tarjimalar
- Qo'lda matn-almashtirish tizimi o'rniga kalit asosidagi tizim (`js/dict.js`, ~380 kalit × 3 til), til `localStorage` va `?lang=` bilan saqlanadi. Kontent uchun `*_ru`, `*_en` maydonlari (bo'sh bo'lsa o'zbekcha ko'rsatiladi). Test tarjimalarning to'liqligini tekshiradi.

### SEO / texnik
- Barcha URL'lar `pixelcore-delta.vercel.app` ga o'tkazildi (canonical, OG, Twitter, JSON-LD, robots, sitemap). Dinamik `/sitemap.xml` (`api/sitemap.js`), hreflang.
- Service Worker qayta yozildi: versiyali kesh, offline sahifa, yangilanishni aniqlash ("Yangi versiya tayyor"), o'rnatish tugmasi. Manifest: maskable ikonka, shortcuts.
- Cookie sozlamalari (zarur / statistika), ixtiyoriy tashriflar hisoblagichi.
- Global qidiruv (`Ctrl+K` yoki `/`).

### Olib tashlandi (o'rniga yangisi bor)
`script.js`, `app.js`, `admin.js` (ildizda), eski `i18n.js`, eski statik `sitemap.xml`, eski `SETUP.md`, `pixelcore.code-workspace`. `.git`, `__MACOSX`, `.DS_Store` arxivga kiritilmadi. **Hech qanday Firebase ma'lumoti o'chirilmagan.**
