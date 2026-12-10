/* PixelCore 3.1 — bot matnlari 3 tilda (uz / ru / en). Fayl "_" bilan boshlangani uchun Vercel uni endpoint qilmaydi.
   Standart til — o'zbekcha: Telegram tili (language_code) uz/ru/en dan boshqa bo'lsa yoki yo'q bo'lsa ham o'zbekcha chiqadi.
   Tilni foydalanuvchi /lang bilan o'zgartiradi (tg_users/<chatId>.lang), u til_code'dan ustun. Admin xabarlari doim o'zbekcha. */
const LANGS = ["uz", "ru", "en"];
const pickLang = function (code) { const c = String(code || "").slice(0, 2).toLowerCase(); return LANGS.indexOf(c) >= 0 ? c : "uz"; };
const LANG_NAMES = { uz: "🇺🇿 O'zbekcha", ru: "🇷🇺 Русский", en: "🇬🇧 English" };

// [uz, ru, en]
const S = {
  start: ["👋 PixelCore Studio'ga xuş kelibsiz!\n\nBu yerda öyinlarimiz va yangiliklarni körişingiz, şuningdek xizmatlarimizga buyurtma berişingiz mumkin:\n🌐 sayt • 🤖 Telegram bot • 📊 taqdimot • ✍️ maqola • 📝 test • 📄 hujjat\n\nPastdagi tugmalardan birini tanlang 👇",
    "👋 Добро пожаловать в PixelCore Studio!\n\nЗдесь можно смотреть наши игры и новости, а также заказать услуги:\n🌐 сайт • 🤖 Telegram-бот • 📊 презентация • ✍️ статья • 📝 тест • 📄 документ\n\nВыберите кнопку ниже 👇",
    "👋 Welcome to PixelCore Studio!\n\nHere you can browse our games and news, and order our services:\n🌐 website • 🤖 Telegram bot • 📊 presentation • ✍️ article • 📝 test • 📄 document\n\nPick a button below 👇"],
  help: ["ℹ️ Buyruqlar:\n/start — bosh menyu\n/help — yordam\n/games — öyinlar katalogi\n/download — öyinni yuklab oliş\n/services — xizmatlar\n/order — buyurtma berish\n/settings — bildirishnoma sozlamalari\n/lang — tilni tanlash\n/invite — do'stni taklif qiliş\n/portfolio — portfolio\n/contact — aloqa\n/about — PixelCore Studio haqida\n/stop — yangiliklar obunasini bekor qiliş\n/id — Telegram ID'ingiz",
    "ℹ️ Команды:\n/start — главное меню\n/help — помощь\n/games — каталог игр\n/download — скачать игру\n/services — услуги\n/order — заказать\n/settings — настройки уведомлений\n/lang — выбор языка\n/invite — пригласить друга\n/portfolio — портфолио\n/contact — контакты\n/about — о PixelCore Studio\n/stop — отписаться от новостей\n/id — ваш Telegram ID",
    "ℹ️ Commands:\n/start — main menu\n/help — help\n/games — games catalog\n/download — download a game\n/services — services\n/order — place an order\n/settings — notification settings\n/lang — choose language\n/invite — invite a friend\n/portfolio — portfolio\n/contact — contact\n/about — about PixelCore Studio\n/stop — unsubscribe from news\n/id — your Telegram ID"],
  svcHead: ["💼 <b>Xizmatlarimiz va narxlar</b>", "💼 <b>Наши услуги и цены</b>", "💼 <b>Our services and prices</b>"],
  svcFoot: ["📩 Buyurtma berişdan oldin narx va muddatni kelişib olamiz. Murojaat uçun pastdagi tugmalardan birini tanlang 👇",
    "📩 Перед заказом мы согласуем цену и сроки. Для обращения выберите кнопку ниже 👇",
    "📩 Before an order we agree on the price and deadline. Pick a button below to get in touch 👇"],
  from: ["{n} söm'dan", "от {n} сум", "from {n} UZS"],
  bOpen: ["🎮 Ilovani oçiş", "🎮 Открыть приложение", "🎮 Open the app"],
  bSrv: ["🛠 Barcha xizmatlar va narxlar", "🛠 Все услуги и цены", "🛠 All services and prices"],
  bGames: ["🕹 O'yinlar katalogi", "🕹 Каталог игр", "🕹 Games catalog"],
  bSub: ["🔔 Yangiliklarga obuna", "🔔 Подписка на новости", "🔔 Subscribe to news"],
  bAdmin: ["💬 Adminga yozing", "💬 Написать админу", "💬 Message the admin"],
  bOrder: ["🛒 Buyurtma beriş", "🛒 Сделать заказ", "🛒 Place an order"],
  bForm: ["📝 Buyurtma formasi (sayt)", "📝 Форма заказа (сайт)", "📝 Order form (site)"],
  bChan: ["📣 Telegram kanal", "📣 Telegram-канал", "📣 Telegram channel"],
  bBack: ["⬅️ Orqaga", "⬅️ Назад", "⬅️ Back"],
  pickSvc: ["🛒 Qaysi xizmatga buyurtma bermoqchisiz?", "🛒 Какую услугу хотите заказать?", "🛒 Which service would you like to order?"],
  orderPrefix: ["📝 Buyurtma: ", "📝 Заказ: ", "📝 Order: "],
  q1: ["1/4. Ismingizni yozing:", "1/4. Напишите ваше имя:", "1/4. Enter your name:"],
  ph: ["Ismingiz", "Ваше имя", "Your name"],
  q2: ["2/4. Qaysi xizmat kerak? (masalan: sayt, mobil o'yin, Telegram bot)", "2/4. Какая услуга нужна? (например: сайт, мобильная игра, Telegram-бот)", "2/4. Which service do you need? (e.g. website, mobile game, Telegram bot)"],
  q3: ["3/4. Loyiha haqida qisqacha ma'lumot bering:", "3/4. Кратко опишите проект:", "3/4. Briefly describe the project:"],
  q4: ["4/4. Bog'lanish uchun Telegram username yoki boshqa aloqa ma'lumotini yuboring:", "4/4. Отправьте Telegram username или другой контакт для связи:", "4/4. Send your Telegram username or another contact:"],
  lenErr: ["Iltimos, 2–1000 belgi oralig'ida javob yuboring.", "Пожалуйста, ответьте от 2 до 1000 символов.", "Please reply with 2 to 1000 characters."],
  descErr: ["Tavsif 3 dan 2000 belgigacha bo'lsin. Qaytadan yozing.", "Описание — от 3 до 2000 символов. Напишите ещё раз.", "The description must be 3 to 2000 characters. Please write it again."],
  orderOk: ["✅ Buyurtmangiz qabul qilindi. Tez orada siz bilan bog'lanamiz!", "✅ Ваш заказ принят. Скоро свяжемся с вами!", "✅ Your order was received. We will contact you soon!"],
  orderNoAdmin: ["Buyurtma qabul qiliş hozircha sozlanmagan. Adminga yozing: ", "Приём заказов пока не настроен. Напишите админу: ", "Order intake is not set up yet. Message the admin: "],
  orderFail: ["⚠️ Yuborib bo'lmadi. Iltimos, adminga yozing: ", "⚠️ Не удалось отправить. Пожалуйста, напишите админу: ", "⚠️ Could not send. Please message the admin: "],
  subOn: ["🔔 Obuna bo'ldingiz. Bekor qiliş: /stop", "🔔 Вы подписались. Отписка: /stop", "🔔 You are subscribed. To unsubscribe: /stop"],
  subOff: ["🔕 Yangiliklar obunasi bekor qilindi.", "🔕 Подписка на новости отменена.", "🔕 News subscription cancelled."],
  subNA: ["Obuna hozircha mavjud emas.", "Подписка пока недоступна.", "Subscription is not available yet."],
  err: ["Xatolik. Keyinroq urinib ko'ring.", "Ошибка. Попробуйте позже.", "Error. Please try again later."],
  yourId: ["Sizning Telegram ID'ingiz: ", "Ваш Telegram ID: ", "Your Telegram ID: "],
  about: ["🚀 PixelCore Studio — mustaqil o'yin va dasturiy mahsulotlar studiyasi.", "🚀 PixelCore Studio — независимая студия игр и программных продуктов.", "🚀 PixelCore Studio — an independent studio of games and software products."],
  portfolio: ["🎮 Portfolio va loyihalar: ", "🎮 Портфолио и проекты: ", "🎮 Portfolio and projects: "],
  web: ["🌐 Web loyiha: ", "🌐 Веб-проект: ", "🌐 Web project: "],
  contact: ["📩 Aloqa: ", "📩 Контакты: ", "📩 Contact: "],
  langAsk: ["🌐 Tilni tanlang:", "🌐 Выберите язык:", "🌐 Choose a language:"],
  langSet: ["✅ Til o'zgartirildi: O'zbekcha", "✅ Язык изменён: Русский", "✅ Language changed: English"],
  footer: ["— /stop: obunani bekor qiliş", "— /stop: отписаться", "— /stop: unsubscribe"],
  setHead: ["⚙️ <b>Bildirishnoma sozlamalari</b>\n\nQaysi xabarlarni olmoqchisiz? Tugmani bossangiz yoqiladi yoki o'chadi.", "⚙️ <b>Настройки уведомлений</b>\n\nКакие сообщения вы хотите получать? Нажатие кнопки включает или выключает.", "⚙️ <b>Notification settings</b>\n\nWhich messages do you want? Tap a button to turn it on or off."],
  tMaster: ["Obuna", "Подписка", "Subscription"], tG: ["Yangi o'yinlar", "Новые игры", "New games"], tN: ["Yangiliklar", "Новости", "News"], tA: ["E'lonlar", "Объявления", "Announcements"],
  gamesHead: ["🕹 <b>O'yinlarimiz</b>\n\nBirini tanlang — Mini App'da ochiladi. 📤 — do'stga yuborish.", "🕹 <b>Наши игры</b>\n\nВыберите игру — она откроется в Mini App. 📤 — отправить другу.", "🕹 <b>Our games</b>\n\nPick one — it opens in the Mini App. 📤 — send to a friend."],
  gamesNone: ["Hozircha o'yinlar ro'yxati mavjud emas.", "Список игр пока недоступен.", "The games list is not available yet."],
  invite: ["🤝 <b>Do'stni taklif qiling</b>\n\nSizning havolangiz:\n{link}\n\nDo'stingiz shu havola orqali Mini App'ga birinchi marta kirsa, profilingizdagi hisobga qo'shiladi.", "🤝 <b>Пригласите друга</b>\n\nВаша ссылка:\n{link}\n\nКогда друг впервые откроет Mini App по этой ссылке, он будет засчитан в вашем профиле.", "🤝 <b>Invite a friend</b>\n\nYour link:\n{link}\n\nWhen a friend opens the Mini App through it for the first time, they are counted in your profile."],
  replyHead: ["💬 <b>Studiya sharhingizga javob berdi</b>", "💬 <b>Студия ответила на ваш отзыв</b>", "💬 <b>The studio replied to your review</b>"],
  ideaHead: ["💡 <b>G'oyangiz holati o'zgardi</b>", "💡 <b>Статус вашей идеи изменился</b>", "💡 <b>Your idea's status changed</b>"],
  ist_planned: ["📅 Rejaga qo'shildi", "📅 Добавлена в планы", "📅 Planned"], ist_doing: ["🛠 Ishlanmoqda", "🛠 В работе", "🛠 In progress"],
  ist_done: ["✅ Amalga oshirildi", "✅ Реализована", "✅ Done"], ist_rejected: ["❌ Hozircha rad etildi", "❌ Пока отклонена", "❌ Declined for now"],
  openIt: ["Ochish", "Открыть", "Open"],
  slow: ["⏳ Biroz sekinroq, iltimos.", "⏳ Помедленнее, пожалуйста.", "⏳ Please slow down a little."],
  dlHead: ["⬇️ <b>Yuklab olish</b>\n\nO'yinni tanlang — rasmiy havolalar chiqadi.", "⬇️ <b>Скачать</b>\n\nВыберите игру — появятся официальные ссылки.", "⬇️ <b>Download</b>\n\nPick a game to get the official links."],
  dlNone: ["Hozircha yuklab olish uchun o'yin yo'q.", "Пока нет игр для скачивания.", "No games available to download yet."],
  dlPick: ["Platformani tanlang:", "Выберите платформу:", "Choose a platform:"],
  dlNew: ["Nima yangi", "Что нового", "What's new"],
  dlPage: ["📄 O'yin sahifasi", "📄 Страница игры", "📄 Game page"],
  inlineOpen: ["🎮 Mini App'da ochish", "🎮 Открыть в Mini App", "🎮 Open in the Mini App"],
  inlineDesc: ["PixelCore Studio o'yini", "Игра PixelCore Studio", "A PixelCore Studio game"],
};
const STATUS_LBL = { "Chiqarilgan": ["✅ Chiqdi", "✅ Вышла", "✅ Released"], "Ishlab chiqilmoqda": ["🛠 Ishlab chiqilmoqda", "🛠 В разработке", "🛠 In development"], "Tez orada": ["⏳ Tez orada", "⏳ Скоро", "⏳ Coming soon"] };
// Xizmatlar: [nom, tavsif, birlik] — uz matnlari api/bot.js dagi PRICES bilan bir xil
const SERVICES = [
  [["Veb-sayt yaratiş", "Biznesingiz, xizmatingiz yoki şaxsiy loyihangiz uçun oddiy, çiroyli va tez işlaydigan sayt.", ""], ["Создание сайта", "Простой, красивый и быстрый сайт для вашего бизнеса, услуги или личного проекта.", ""], ["Website creation", "A simple, good-looking and fast website for your business, service or personal project.", ""]],
  [["Telegram bot yaratiş", "Mijozlar bilan işlaşni osonlaştiradigan bot: savollarga javob beriş, buyurtma qabul qiliş.", ""], ["Создание Telegram-бота", "Бот, упрощающий работу с клиентами: ответы на вопросы, приём заказов.", ""], ["Telegram bot creation", "A bot that makes working with customers easier: answering questions, taking orders.", ""]],
  [["Taqdimot (prezentatsiya)", "Biznes, öqiş yoki tadbir uçun çiroyli va tuşunarli slaydlar.", "1 slayd"], ["Презентация", "Красивые и понятные слайды для бизнеса, учёбы или мероприятия.", "1 слайд"], ["Presentation", "Clear and good-looking slides for business, study or an event.", "1 slide"]],
  [["Maqola va matn yoziş", "Sayt, ijtimoiy tarmoq va bloglar uçun maqolalar, postlar va tavsiflar.", "1000 belgi"], ["Статьи и тексты", "Статьи, посты и описания для сайтов, соцсетей и блогов.", "1000 знаков"], ["Articles and copywriting", "Articles, posts and descriptions for websites, social media and blogs.", "1000 characters"]],
  [["Test va savollar tuziş", "Dars, kurs yoki tanlov uçun test savollari: javob variantlari va töğri javoblar bilan.", "1 savol"], ["Составление тестов", "Тестовые вопросы для урока, курса или конкурса: с вариантами и правильными ответами.", "1 вопрос"], ["Tests and questions", "Test questions for a lesson, course or contest: with answer options and correct answers.", "1 question"]],
  [["Hujjat işlari", "Rezyume, ariza, hisobot va boşqa hujjatlarni tayyorlaş va rasmiylaştiriş.", "1 hujjat"], ["Работа с документами", "Подготовка и оформление резюме, заявлений, отчётов и других документов.", "1 документ"], ["Document work", "Preparing and formatting resumes, applications, reports and other documents.", "1 document"]],
];
const COMMANDS = [
  ["start", ["Bosh menyu", "Главное меню", "Main menu"]], ["download", ["O'yinni yuklab olish", "Скачать игру", "Download a game"]], ["games", ["O'yinlar katalogi", "Каталог игр", "Games catalog"]],
  ["services", ["Xizmatlar va narxlar", "Услуги и цены", "Services and prices"]], ["order", ["Buyurtma berish", "Сделать заказ", "Place an order"]],
  ["settings", ["Bildirishnoma sozlamalari", "Настройки уведомлений", "Notification settings"]], ["lang", ["Tilni tanlash", "Выбор языка", "Choose language"]],
  ["invite", ["Do'stni taklif qilish", "Пригласить друга", "Invite a friend"]], ["contact", ["Aloqa", "Контакты", "Contact"]],
  ["about", ["Studiya haqida", "О студии", "About the studio"]], ["help", ["Yordam", "Помощь", "Help"]], ["stop", ["Obunani bekor qilish", "Отписаться", "Unsubscribe"]],
];
function tr(lang, key, vars) {
  const row = S[key]; if (!row) return "";
  let s = row[Math.max(0, LANGS.indexOf(lang))] || row[0];
  if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
  return s;
}
const li = function (lang) { return Math.max(0, LANGS.indexOf(lang)); };
module.exports = { LANGS, LANG_NAMES, pickLang, tr, S, SERVICES, STATUS_LBL, COMMANDS, li };
