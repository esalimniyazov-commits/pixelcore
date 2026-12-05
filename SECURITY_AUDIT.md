# SECURITY_AUDIT — PixelCore 3.0 (F3)

Sana: 2026-12-04. Qamrov: `firestore.rules`, `vercel.json` (CSP), `api/*`. **Cheklov:** qoidalar Firebase emulyatorida ishga tushirilmagan (sandbox'da yo'q); quyidagi xulosa qoidalarni qo'lda o'qishga asoslangan. Joylagach Rules Playground'da SETUP.md 3-bo'limidagi holatlarni tekshiring.

## Qilingan o'zgarishlar
| Mavzu | Holat |
|---|---|
| CSP | Report-Only o'rniga **majburiy** `Content-Security-Policy` (+ `frame-ancestors` Telegram Web). Manbalar avvalgi Report-Only ro'yxatidan olindi, `oauth.telegram.org` (Login Widget freymi), `blob:` (rasm), `worker/manifest/media` qo'shildi. Inline skript yo'q (tekshirildi: `onclick=`, `javascript:` yo'q); `unsafe-eval` yo'q — shuning uchun Login Widget "redirect" rejimida. Brauzer testida (11 sahifa) CSP buzilishi 0. **Haqiqiy Firebase/reCAPTCHA bilan sinalmagan** — qaytarish yo'li SETUP.md 3.0/5. |
| HSTS | `Strict-Transport-Security: max-age=63072000; includeSubDomains` |
| Telegram kirish | HMAC-SHA256 (bot tokeni), `timingSafeEqual`, 24 soatlik muddat, kelajak sanasi rad, bloklanganlarga token yo'q, IP bo'yicha tezlik chegarasi, `back` faqat o'z yo'li (open-redirect yo'q), token 5 daqiqalik URL fragmentida va darhol o'chiriladi |
| Yangi qoidalar | har biri `keys().hasOnly`, uzunlik chegaralari, id ↔ uid bog'lanishi (`<uid>_<gameId>` va h.k.); o'z sharhiga "foydali" ovoz yo'q; g'oya ovozi faqat `idea_votes` hujjati bilan bir paketda ±1 (`existsAfter`); `published`, `channel_posts` — faqat server yozadi |
| Markdown | avval to'liq HTML-escape, so'ng ruxsat etilgan belgilar; havola sxemalari oq ro'yxat (`https`, `mailto`, ichki); rasm faqat `https`/`data:image`. bir necha hujum holati (`<script>`, `javascript:`, atribut buzish, `data:` havola) `tests/v3.test.js` da |
| Server | `publish`: matnni klient emas, Firestore'dan oladi; bir holat ikki marta yuborilmaydi; cron `CRON_SECRET` bilan |

## App Check
Kodda App Check yoqilgan (reCAPTCHA Enterprise). **Enforcement (majburlash) — Firebase Console'da sizning qo'lingizda:** Firestore va Authentication uchun "Enforce" ni faqat avval "Metrics" da soxta so'rovlar ulushi past ekanini ko'rgach yoqing; noto'g'ri sozlangan reCAPTCHA kaliti yoqilgach butun bazani o'chirib qo'yadi. Men buni o'zgartirmadim.

## Siz bilishingiz kerak bo'lgan qoldiq xavflar (tuzatilmadi)
1. **Ommaviy yozuvli to'plamlar** (`contacts`, `errors`, `stats*`, `scores`): autentifikatsiyasiz yoki yengil yozish mumkin — hajm va maydon chegaralari bor, lekin spamni to'liq to'smaydi; App Check enforcement asosiy himoya.
2. **`errors`**: har brauzer sessiyada ≤3 ta yozadi; kimdir qo'lda ko'p yozishi mumkin (Spark kvotasi uchun xavf). Kerak bo'lsa qoidaga `request.time` bo'yicha cheklov emas, App Check bilan cheklang.
3. **`review_votes` / `news_reacts` o'qilishi ommaviy** — foydalanuvchi uid'lari ko'rinadi (ism emas). Hisoblagich uchun kerak.
4. **`publishAt`** — hiyla emas, faqat ko'rinishni yashiradi (SETUP.md).
5. **Telegram foydalanuvchisi `email`siz** — `isAdmin()` email talab qiladi, shuning uchun `tg_*` hisob hech qachon admin bo'la olmaydi (yaxshi), lekin email bilan bog'langan "hisobni birlashtirish" yo'q.
6. **Eski ildiz fayllari** (`script.js`, `app.js`, `admin.js`, `i18n.js`, `devlog.html`, `roadmap.html`, `pixelcore.code-workspace`) hozirgi `js/` strukturasiga tegishli emas; `roadmap.html` uchun tarjima kalitlari yo'qligi `check-i18n` ni 2.9 dayoq yiqitadi. **Tegmadim** (oldingi kelishuvga ko'ra). Istisno: ildizdagi eski `sitemap.xml` — qarang CHANGELOG F1.
