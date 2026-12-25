// Д2a (#1196, флаг design_v3): главная v3 (components/site/v3/HomeV3.tsx, макет docs/design/v3/source/Home.html).
// Только факты продукта (docs/design/v3/README.md §0.3): без цифр, которых нет в коде; кнопки, которые были на главной, —
// со старыми ключами (site.*, home.*), чтобы опись e2e/ui-inventory совпала.
export const homeV3 = {
  "v3home.nav.how": "Как это работает",
  "v3home.nav.languages": "Языки",

  "v3home.hero.eyebrow": "Семейные истории голосом",
  "v3home.hero.title": "Голос старших — в книге, которую",
  "v3home.hero.accent": "передают дальше",
  "v3home.hero.lead":
    "Бабушка или дедушка рассказывают на своём языке — так, как привыкли говорить дома. Мы собираем главы от первого лица, переводим книгу на язык внуков и ставим QR-коды, по которым звучит живой голос.",
  "v3home.hero.how": "Как это работает",
  "v3home.hero.spoken": "Языки:",
  "v3home.hero.telling": "Рассказывает",
  "v3home.hero.rec": "Запись",
  "v3home.hero.story": "Рассказ",
  "v3home.hero.book": "Книга",
  "v3home.hero.quotes": "Пример рассказа",

  "v3home.how.eyebrow": "Как это работает",
  "v3home.how.title": "Из голоса — в главу, из главы — в книгу",
  "v3home.how.lead":
    "Книгу собираем из рассказанного. Имена, даты и места сверяем с записями, а семья может всё поправить.",
  "v3home.how.question": "Вопрос: «{q}»",
  "v3home.how.chapter": "Глава {n} · {block}",
  "v3home.how.voice": "голос",
  "v3home.how.1.title": "1. Голос",
  "v3home.how.1.text": "Мягкие вопросы на телефоне. Рассказчик отвечает голосом — на своём языке, можно вперемешку.",
  "v3home.how.2.title": "2. Глава",
  "v3home.how.2.text": "Из ответов — связная глава от первого лица. Семья поправляет имена и даты прямо в тексте.",
  "v3home.how.3.title": "3. Книга",
  "v3home.how.3.text": "Книга на одном или нескольких языках, QR-код у каждой главы — и внуки слышат живой голос.",

  "v3home.langs.title": "Языки",
  "v3home.langs.on": "включён",

  "v3home.book.eyebrow": "Что внутри книги",
  "v3home.book.title": "Вся жизнь — от корней до слов внукам",
  "v3home.book.photo": "Книга в льняной обложке",
  "v3home.book.cover": "Семья [фамилия]",
  "v3home.book.1.title": "Главы от первого лица",
  "v3home.book.1.text": "Корни, детство, юность, работа, любовь и семья, трудные времена, традиции.",
  "v3home.book.2.title": "QR-код с голосом",
  "v3home.book.2.text": "У каждой главы — запись рассказчика.",
  "v3home.book.3.title": "Древо семьи",
  "v3home.book.3.text": "Имена из рассказов — на одной странице.",
  "v3home.book.4.title": "Наказ внукам",
  "v3home.book.4.text": "Слова, обращённые к детям и внукам, — дословно.",

  "v3home.privacy.eyebrow": "Приватность",
  "v3home.privacy.title": "Истории принадлежат семье",
  "v3home.privacy.enc.title": "Шифрование ключом семьи",
  "v3home.privacy.enc.text": "Записи голоса и фотографии хранятся зашифрованными ключом вашей книги.",
  "v3home.privacy.link.title": "Видят только свои",
  "v3home.privacy.link.text": "Книгу открывают те, кому семья отправила ссылку или приглашение. QR-код из книги открывает голос только своей главы.",
  "v3home.privacy.consent.title": "Голос — только с согласия",
  "v3home.privacy.consent.text": "Рассказчик соглашается до первой записи. Мы не создаём «цифровых двойников».",

  "v3home.price.eyebrow": "Цены",
  "v3home.price.line": "Первая глава — бесплатно, книга от {price}",
  "v3home.price.free": "Первая глава — бесплатно",
  "v3home.centers.eyebrow": "Для центров и общин",
  "v3home.centers.title": "Живой архив голосов общины",
  "v3home.centers.text": "Кабинет, киоск-полка и скидка для семей.",
  "v3home.centers.link": "Для центров",

  "v3home.final.title": "Начните с одной истории",
} as const;
