// Л2a (флаг interview_lang_full, #1279): сторож языка реплики модели. Мостик и уточнение модель пишет сразу на языке
// вопросов (prompts/<шаг>.<язык>.md), но модель иногда отвечает по-русски или смешивает языки — такая реплика не звучит,
// вместо неё — шаблон каталога (как до Л2a). Грубо, но бесплатно и без ИИ: по буквам и служебным словам каждого
// предложения. Имена, места и слова семьи в чужой графике («Уштобе» в корейской фразе) — допустимы.
import type { PhraseLang } from "./types";

/** Буквы: хангыль, латиница, кириллица; казахские и украинские — отдельные приметы. */
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/u;
const LATIN = /[a-z]/i;
const CYRILLIC = /[Ѐ-ӿ]/u;
/** Буквы казахского алфавита, которых нет ни в русском, ни в украинском (і есть и в украинском — её не берём). */
const KK_ONLY = /[әғқңөұүһ]/iu;
/** Буквы украинского алфавита, которых нет в русском (і — и в казахском: решает отсутствие KK_ONLY). */
const UK_LETTERS = /[іїєґ]/iu;
/** Русские буквы, которых нет в украинском (ы, э, ё, ъ) — примета русского предложения (в казахском ы и э есть — там не берём). */
const RU_ONLY_LETTERS = /[ыэёъ]/iu;
/** Слова из RU_WORDS, которые так же пишутся и по-украински, — не примета русского в украинской фразе. */
const RU_UK_SHARED = new Set([
  "в", "з", "і", "а", "на", "за", "по", "у", "о", "к", "так", "про", "же", "давайте", "тепло", "рада", "все", "до", "із",
  "ваш", "ваша", "ваше", "ваши", "вашим", "вашей", "вашего", "вашем", "мене", "но",
]);

/** Служебные слова, которые бывают только в русском (ни в казахском, ни в украинском так не пишут). */
const RU_WORDS = new Set([
  "спасибо", "что", "это", "этом", "этого", "эта", "эти", "вы", "вас", "вам", "вами", "ваш", "ваша", "ваше", "ваши", "вашей",
  "вашего", "вашем", "очень", "когда", "где", "как", "про", "было", "была", "были", "был", "тоже", "ещё", "еще", "мне", "меня",
  "он", "она", "они", "мы", "тогда", "всё", "все", "или", "уже", "рассказали", "расскажите", "помните", "сколько", "лет",
  "какой", "какая", "какие", "кто", "чем", "тот", "так", "и", "в", "с", "о", "об", "у", "к", "из", "на", "за", "по", "же", "ли",
  "бы", "но", "а", "если", "можно", "давайте", "хорошо", "здорово", "тепло", "рада", "приятно",
]);
/** Казахские служебные и частые слова (без казахских букв они тоже бывают: «рахмет», «мен», «туралы»). */
const KK_WORDS = new Set([
  "рахмет", "сіз", "сізге", "сізді", "сіздің", "туралы", "және", "мен", "бен", "пен", "еді", "болды", "ғой", "енді", "қазір",
  "жақсы", "бұл", "осы", "сол", "ол", "кім", "қай", "қашан", "қайда", "неше", "жаста", "ме", "ма", "ба", "бе", "па", "пе",
  "айтып", "бердіңіз", "екен", "әлде", "сонда", "сосын", "тағы", "өте", "керек", "бір", "болса", "шамамен", "жоқ", "иә",
  "балалық", "мектепте", "минут", "секунд", "тарау", "тарауы", "жиналды", "болады",
]);
/**
 * ТР2 (#1540): турецкий пишется латиницей, как английский. Приметы турецкого — буквы, которых нет в английском
 * (ç ğ ı ş ö ü İ), и частые служебные слова; примета английского в «турецкой» реплике — его служебные слова.
 */
const TR_LETTERS = /[çğışöüİ]/u;
const TR_WORDS = new Set([
  "ve", "bir", "bu", "şu", "o", "ne", "mi", "mı", "mu", "mü", "da", "de", "ile", "için", "gibi", "çok", "daha", "sonra", "önce",
  "siz", "sizin", "size", "sizi", "teşekkür", "ederim", "evet", "hayır", "peki", "hangi", "nerede", "nasıl", "kim", "kaç", "yıl",
  "yılında", "anlatır", "misiniz", "musunuz", "hatırlıyor", "ki", "ama", "şimdi", "biraz", "hatırladığınız", "konuşalım",
]);
const EN_WORDS = new Set([
  "the", "and", "you", "your", "what", "where", "when", "was", "were", "is", "are", "of", "to", "in", "it", "that", "this", "with",
  "for", "about", "thank", "tell", "me", "do", "did", "how", "who", "remember", "let's", "please",
]);

/** Украинские служебные слова, которых нет в русском. */
const UK_WORDS = new Set([
  "дякую", "що", "це", "ви", "вам", "вас", "вами", "ваш", "ваша", "вашого", "вашої", "дуже", "коли", "де", "було", "була", "був", "були",
  "тоді", "теж", "ще", "мені", "він", "вона", "вони", "ми", "або", "але", "чи", "вже", "як", "скільки", "років", "розповіли",
  "розкажіть", "пам'ятаєте", "й", "із", "до", "якою", "який", "яка", "яке", "які", "хто", "добре", "щиро", "якщо", "можна",
  "хочеться", "зараз", "хвилинку", "хвилину", "хвилиночку", "наступне", "питання", "спитаю", "записую", "тепер", "розмову",
]);

const words = (s: string): string[] => (s.toLowerCase().replace(/[’ʼ`]/g, "'").match(/[\p{L}']+/gu) ?? []).map((w) => w.replace(/^'+|'+$/g, ""));

function letterShare(s: string, re: RegExp): number {
  const letters = [...s].filter((c) => /\p{L}/u.test(c));
  if (!letters.length) return 0;
  return letters.filter((c) => re.test(c)).length / letters.length;
}

/** Слова предложения: русские служебные и приметы своего языка (kk / uk). */
function counts(s: string, lang: "kk" | "uk") {
  const ws = words(s);
  const ru = lang === "kk" ? ws.filter((w) => RU_WORDS.has(w)).length : ws.filter((w) => RU_WORDS.has(w) && !UK_WORDS.has(w) && !RU_UK_SHARED.has(w)).length;
  const own = lang === "kk" ? ws.filter((w) => KK_ONLY.test(w) || KK_WORDS.has(w)).length : ws.filter((w) => UK_LETTERS.test(w) || UK_WORDS.has(w)).length;
  return { ws, ru, own };
}

/**
 * Реплика на языке `lang`. ko и en — по графике каждого предложения. kk и uk пишутся кириллицей, как русский: в реплике
 * целиком нужна хотя бы одна примета языка (буква или служебное слово), а русских служебных слов — нет (kk: ни одного
 * предложения, где русских больше одного или они без казахских примет; uk — ни одного «только русского» слова и букв ы э ё ъ).
 * Короткое предложение без примет («Бір минут.», «Так…») внутри реплики с приметами — можно.
 */
function replyIn(parts: readonly string[], lang: Exclude<PhraseLang, "ru">): boolean {
  const all = parts.join(" ");
  switch (lang) {
    case "ko":
      // хангыль — основа каждого предложения; имя или место кириллицей / латиницей внутри — можно
      return parts.every((s) => !words(s).length || letterShare(s, HANGUL) >= 0.5);
    case "en":
      return parts.every((s) => !words(s).length || (letterShare(s, LATIN) >= 0.7 && !words(s).some((w) => CYRILLIC.test(w) && RU_WORDS.has(w))));
    case "kk": {
      if (letterShare(all, CYRILLIC) < 0.7 || counts(all, "kk").own < 1) return false;
      return parts.every((s) => {
        const c = counts(s, "kk");
        return c.ru <= 1 && !(c.ru >= 1 && c.own === 0);
      });
    }
    case "uk": {
      if (letterShare(all, CYRILLIC) < 0.7 || KK_ONLY.test(all) || RU_ONLY_LETTERS.test(all)) return false;
      const c = counts(all, "uk");
      return c.own >= 1 && c.ru === 0;
    }
    case "tr": {
      // латиница в каждом предложении, ни одного русского слова; в реплике — хотя бы одна примета турецкого, а предложения,
      // где английских служебных слов больше одного и нет турецких примет, — не турецкие (модель ответила по-английски)
      if (!parts.every((s) => !words(s).length || (letterShare(s, LATIN_TR) >= 0.7 && !words(s).some((w) => CYRILLIC.test(w) && RU_WORDS.has(w))))) return false;
      if (trCounts(all).own < 1) return false;
      return parts.every((s) => {
        const c = trCounts(s);
        return !(c.en >= 2 && c.own === 0);
      });
    }
  }
}

/** Латиница вместе с турецкими буквами (LATIN — только a-z). */
const LATIN_TR = /[a-zçğışöüİâîû]/iu;

/** Слова предложения на tr: приметы турецкого и английские служебные слова. */
function trCounts(s: string): { own: number; en: number } {
  const ws = (s.toLocaleLowerCase("tr").replace(/[’ʼ`]/g, "'").match(/[\p{L}']+/gu) ?? []).map((w) => w.replace(/^'+|'+$/g, ""));
  const enWs = words(s);
  return {
    own: ws.filter((w) => TR_LETTERS.test(w) || TR_WORDS.has(w.split("'")[0]!)).length,
    en: enWs.filter((w) => EN_WORDS.has(w)).length,
  };
}

/** Предложения: по концу фразы (. ! ? … и корейские/китайские знаки), пустые — выкинуты. */
function sentencesOf(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?…。？！])\s+/u)
    .filter((s) => s.trim());
}

/**
 * Реплика модели целиком на языке `lang` — каждое предложение. ru — всегда да (сторож нужен только языкам ≠ ru).
 * Пустая — нет (звучать нечему — пусть звучит шаблон).
 */
export function inLang(text: string, lang: PhraseLang): boolean {
  if (lang === "ru") return true;
  const parts = sentencesOf(text);
  return parts.length > 0 && parts.some((s) => words(s).length > 0) && replyIn(parts, lang);
}

/**
 * Русские предложения в реплике на языке `lang` (для отчёта eval «0 русских фраз»): кириллица, русские служебные слова и ни
 * одной приметы своего языка. Для kk / uk — те же приметы, что у сторожа; для ko / en — любое предложение с русским словом.
 */
export function russianSentences(text: string, lang: Exclude<PhraseLang, "ru">): string[] {
  return sentencesOf(text).filter((s) => {
    const ws = words(s);
    if (lang === "ko" || lang === "en" || lang === "tr") return ws.some((w) => CYRILLIC.test(w) && RU_WORDS.has(w));
    const c = counts(s, lang);
    return c.ru >= 1 && c.own === 0;
  });
}
