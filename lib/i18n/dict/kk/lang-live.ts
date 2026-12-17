// Л2f (#1298): смена языка на лету (Л1d) — перевод казахский, на «Сіз». Полный словарь по ключам ru.
// Перевод не вычитан носителем — слой ui в реестре beta; вычитка вместе с #1176.
import type { langLive as RU } from "../ru/lang-live";

export const langLive: Record<keyof typeof RU, string> = {
  "lang.live.chip": "Сұрақтар: {lang}",
  "lang.live.chipAria": "Сұрақтар тілін өзгерту. Қазір: {lang}",
  "lang.live.name.ru": "орыс тілі",
  "lang.live.name.kk": "қазақ тілі",
  "lang.live.name.en": "ағылшын тілі",
  "lang.live.name.uk": "украин тілі",
  "lang.live.sheet.title": "Қай тілде сұрайық?",
  "lang.live.sheet.lead": "Келесі сұрақтан бастап өзгереді. Жазылғаны сол күйінде қалады.",
  "lang.live.textOnly": "сұрақтар мәтінмен беріледі",
  "lang.live.saving": "Сақтап жатырмыз…",
  "lang.live.saved": "Дайын: келесі сұрақтан бастап — {lang}.",
  "lang.live.error": "Тілді өзгерту мүмкін болмады. Қайта көріңізші.",
  "lang.site.button": "Сайт тілі: {lang}",
  "lang.site.sheet.title": "Сайт тілі",
  "lang.site.sheet.lead": "Осы құрылғыда бірден өзгереді. Кітапқа және сұрақтардың дауысына әсер етпейді.",
  "lang.site.error": "Тілді өзгерту мүмкін болмады. Қайта көріңізші.",
  // Л2d (флаг book_any_lang): «Добавить язык» на странице семьи — чипы и лист с поиском (макет LangAdd)
  "lang.add.title": "Кітап тілдері",
  "lang.add.lead": "Қосылған тіл — бүкіл кітаптың тағы бір нұсқасы: экранда, PDF-те және баспада.",
  "lang.add.open": "+ Тіл қосу",
  "lang.add.spokenMark": "әңгіме",
  "lang.add.sheet": "Кітапқа тіл қосу",
  "lang.add.search": "Тілді табу",
  "lang.add.recommended": "Отбасыңызға ұсынамыз",
  "lang.add.all": "Барлық тілдер",
  "lang.add.can": "қосуға болады",
  "lang.add.soon": "жақында",
  "lang.add.why.spoken": "әңгіме тілі",
  "lang.add.why.culture": "отбасы дәстүрлері",
  "lang.add.none": "Мұндай тіл әзірге жоқ",
  "lang.add.done": "Дайын",
  "lang.add.close": "Жабу",
  "lang.add.add": "{lang} тілін {price} қосу",
};
