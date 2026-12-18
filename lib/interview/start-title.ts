// Новый /start (флаг start_v2, решение Данила 01.12): название книги подсказываем из имени или фамилии рассказчика.
// Фамилия узнаётся → «Книга семьи Ивановых» (корейские фамилии корё-сарам не склоняются → «Книга семьи Ким»);
// иначе — «<Как зовут в семье> — книга семьи». Чистая функция: её зовут форма и тесты.
// Л8b (A-06, #1399): правила заголовка по умолчанию на пяти языках книги — здесь же, одним модулем (тесты — start-title.test.ts).
// Фамилия хранится в именительной форме (surnameBase), заголовок собирается правилом языка книги (familyTitle), а не языка
// интерфейса: ru — «Книга семьи Ахметовых» (как раньше, байт в байт), kk — «Ахметовтар отбасы», en — «The Smith Family»,
// uk — «Родина Ахметових», ko — «김씨 가족» (корейские фамилии корё-сарам). Нет фамилии — «<имя> — …» шаблоном языка книги.
import { translate } from "@/lib/i18n/translate";
import type { BookLang } from "@/lib/types";

/** Короткие фамилии корё-сарам (не склоняются). Только как часть имени из нескольких слов. */
const KORYO_SURNAMES = new Set(["ким", "ли", "пак", "цой", "тен", "тян", "хан", "югай", "шин", "хегай", "нам", "огай", "тигай", "хван", "кан", "пан", "лим", "чен", "де", "ни"]);

/** Имена на -ин / -ина / -ов, которые легко принять за фамилию. */
const NOT_SURNAMES = new Set([
  "галина", "ирина", "марина", "полина", "алина", "кристина", "карина", "валентина", "нина", "регина", "арина", "ангелина",
  "каролина", "зарина", "мадина", "амина", "альбина", "раина", "антонина", "дина", "лина", "екатерина", "сабина",
  "эвелина", "аделина", "фаина", "розалина", "алтын",
  "валентин", "константин", "вениамин", "яков", "лев", "марьям",
]);

/** Родство и обращения — не фамилия и не имя («бабушка», «әже», «дедушка»…). */
const KIN = new Set([
  "бабушка", "дедушка", "прабабушка", "прадедушка", "баба", "деда", "дед", "мама", "папа", "тётя", "тетя", "дядя", "әже", "ата", "апа", "аға", "әжем", "атам", "ажека", "бабуля", "дедуля",
  // ТР1: турецкие слова родства («Babaanne Fatma Yılmaz» → фамилия Yılmaz)
  "anne", "baba", "dede", "nine", "babaanne", "anneanne", "büyükanne", "büyükbaba", "teyze", "hala", "amca", "dayı", "abla", "ağabey", "abi", "annem", "babam", "dedem", "ninem",
]);

const cap = (s: string) => (s ? s[0]!.toLocaleUpperCase("ru") + s.slice(1) : s);

/** Фамилия во множественном числе родительного падежа («Ивановых») или null. */
export function surnamePlural(word: string): string | null {
  const w = word.trim();
  const low = w.toLocaleLowerCase("ru");
  // [Л9a] #1434: фамилия может начинаться с казахской буквы (Әлиев, Қасымов, Ұлықбеков) — на всех языках, и на ru тоже
  if (w.length < 4 || NOT_SURNAMES.has(low) || !/^[А-ЯЁӘҒҚҢӨҰҮҺІA-Z]/u.test(w)) return null;
  if (/(ов|ев|ёв|ин|ын)$/.test(low)) return `${w}ых`;
  if (/(ова|ева|ёва|ина|ына)$/.test(low)) return `${w.slice(0, -1)}ых`;
  if (/(ский|цкий)$/.test(low)) return `${w.slice(0, -2)}их`;
  if (/(ская|цкая)$/.test(low)) return `${w.slice(0, -2)}их`;
  return null;
}

/** Фамилия в именительной форме мужского рода — общая для семьи («Ахметова» → «Ахметов», «Ковальская» → «Ковальский»). */
export function surnameBase(word: string): string | null {
  const plural = surnamePlural(word);
  return plural ? baseOfPlural(plural) : null;
}

/** Обратно из русской формы «Ахметовых» / «Ковальских» — именительная; не похоже на фамилию — null. */
export function baseOfPlural(plural: string): string | null {
  const w = plural.trim();
  const low = w.toLocaleLowerCase("ru");
  if (/(ов|ев|ёв|ин|ын)ых$/.test(low)) return w.slice(0, -2);
  if (/(ск|цк)их$/.test(low)) return `${w.slice(0, -2)}ий`;
  return null;
}

/** Корейские фамилии корё-сарам хангылем — для заголовка корейской книги. Нет в списке — фамилии по-корейски не пишем. */
const KORYO_HANGUL: Readonly<Record<string, string>> = {
  ким: "김", ли: "이", пак: "박", цой: "최", хан: "한", югай: "유", шин: "신", хегай: "허", нам: "남", огай: "오", хван: "황", кан: "강", лим: "임",
};

const KK_BACK = /[аоұы]/;
const KK_VOWEL = /[аәеёиоөуұүыіэюя]/;
/** Казахское окончание множественного числа после основы: -лар / -лер, -дар / -дер, -тар / -тер (сингармонизм по последней гласной). */
export function kkPlural(base: string): string {
  const low = base.toLocaleLowerCase("kk");
  const lastVowel = [...low].reverse().find((c) => KK_VOWEL.test(c)) ?? "а";
  const back = KK_BACK.test(lastVowel) || lastVowel === "я" || lastVowel === "ё" || lastVowel === "ю";
  const last = low.at(-1) ?? "";
  const head = KK_VOWEL.test(last) || /[рйу]/.test(last) ? "л" : /[лмнңжз]/.test(last) ? "д" : "т";
  return `${base}${head}${back ? "ар" : "ер"}`;
}

/** base — именительная форма; ru — русская форма «Ахметовых», как её дал прежний /start (байт в байт). */
type Surname = { base: string; koryo: boolean; latin: boolean; ru?: string };

const CYR = /^[А-ЯЁӘҒҚҢӨҰҮҺІЇЄҐ]/u;
const LAT = /^[A-Z][a-z'’-]+$/;
/** ТР1: латиница с турецкими буквами (Yılmaz, Öztürk, Şahin, Çelik, İnce) — для турецкой книги. */
const LAT_TR = /^[A-ZÇĞİÖŞÜ][a-zçğıöşüâîû'’-]+$/;

/** ТР1: кириллица → турецкая латиница для фамилии на обложке турецкой книги («Ахметов» → «Ahmetov», «Иванов» → «İvanov»). */
const TR_TRANSLIT: Readonly<Record<string, string>> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ç", ш: "ş", щ: "şç", ъ: "", ы: "ı", ь: "", э: "e", ю: "yu",
  я: "ya", ә: "e", ғ: "ğ", қ: "k", ң: "n", ө: "ö", ұ: "u", ү: "ü", һ: "h", і: "i", ї: "yi", є: "ye", ґ: "g",
};
export function trLatin(word: string): string {
  const low = [...word.toLocaleLowerCase("ru")].map((c) => TR_TRANSLIT[c] ?? c).join("");
  return low ? low[0]!.toLocaleUpperCase("tr") + low.slice(1) : low;
}

/** Фамилия из того, как рассказчика зовут в семье: корё-сарам, русская на -ов / -ин / -ский, латиница — последнее слово. */
function surnameOf(words: readonly string[]): Surname | null {
  if (words.length >= 2) {
    const koryo = words.find((w) => KORYO_SURNAMES.has(w.toLocaleLowerCase("ru")) && /^[А-ЯЁ]/.test(w));
    if (koryo) return { base: koryo, koryo: true, latin: false };
  }
  // фамилия чаще последняя («Мария Иванова») или первая («Иванова Мария») — отчество на -вна / -вич не подходит
  for (const w of words.length >= 2 ? [words[words.length - 1]!, words[0]!] : words) {
    const ru = surnamePlural(w);
    const base = ru ? baseOfPlural(ru) : null;
    if (ru && base) return { base, koryo: false, latin: false, ru };
  }
  const last = words[words.length - 1];
  if (words.length >= 2 && last && words.every((w) => LAT.test(w) || LAT_TR.test(w))) return { base: last, koryo: false, latin: true };
  return null;
}

/** Заголовок «семья <фамилия>» по правилам языка книги; фамилию на этом языке не собрать — null. */
function familyTitle(sn: Surname, lang: BookLang): string | null {
  const cyr = CYR.test(sn.base);
  const ru = sn.ru ?? (cyr && !sn.koryo ? surnamePlural(sn.base) : null);
  switch (lang) {
    case "ru":
      if (sn.koryo) return `Книга семьи ${sn.base}`;
      return ru ? `Книга семьи ${ru}` : null;
    case "kk":
      // корейская фамилия не склоняется и по-казахски: «Ким отбасы»; русская — множественным числом «Ахметовтар отбасы»
      if (sn.koryo) return `${sn.base} отбасы`;
      return cyr ? `${kkPlural(sn.base)} отбасы` : null;
    case "uk":
      if (sn.koryo) return `Родина ${sn.base}`;
      // украинская форма: «-ових» / «-ських» («Ахметових», «Ковальських»)
      return ru ? `Родина ${ru.replace(/ых$/u, "их").replace(/(с|ц)ких$/u, "$1ьких")}` : null;
    case "en":
      return sn.latin && LAT.test(sn.base) ? `The ${sn.base} Family` : null;
    case "tr":
      // ТР1: «<Фамилия> Ailesi» — латиница как написана (Yılmaz Ailesi); кириллица — турецкой латиницей в именительной
      // форме («Ахметова» → «Ahmetov Ailesi», «Ким» → «Kim Ailesi»)
      if (sn.latin) return `${sn.base} Ailesi`;
      return cyr ? `${trLatin(sn.base)} Ailesi` : null;
    case "ko": {
      const h = sn.koryo ? KORYO_HANGUL[sn.base.toLocaleLowerCase("ru")] : undefined;
      return h ? `${h}씨 가족` : null;
    }
  }
}

/** «<имя> — книга семьи» на языке книги (у ru — как раньше, с заглавной). */
function fromName(name: string, lang: BookLang): string {
  return lang === "ru" ? `${cap(name)} — книга семьи` : translate(lang, "start.title.fromName", { name });
}

/**
 * Подсказка названия книги по тому, как рассказчика зовут в семье, — на основном языке книги (по умолчанию ru, как раньше).
 * Фамилия ищется среди слов имени, кроме слов родства; одно слово без родства («Иванова») — тоже фамилия, если похоже.
 * Пустое имя — пустая строка.
 */
export function suggestBookTitle(storytellerName: string | null | undefined, lang: BookLang = "ru"): string {
  const name = (storytellerName ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  if (!name) return "";
  const words = name.split(" ").filter((w) => !KIN.has(w.toLocaleLowerCase("ru")));
  const sn = surnameOf(words);
  return (sn && familyTitle(sn, lang)) ?? fromName(name, lang);
}

/**
 * Русский заголовок по умолчанию прежнего /start («Книга семьи Ахметовых», «Книга семьи Ким», «Harold Smith — книга семьи»)
 * на языке книги — для обложки книги, созданной до Л8b. Свой заголовок семьи (не умолчание) → null.
 */
export function defaultTitleIn(title: string, lang: BookLang): string | null {
  const t = title.replace(/\s+/g, " ").trim();
  const plural = t.match(/^Книга семьи ([А-ЯЁӘҒҚҢӨҰҮҺІ][а-яёәғқңөұүһі-]+)$/u)?.[1];
  if (plural) {
    if (lang === "ru") return t;
    const koryo = KORYO_SURNAMES.has(plural.toLocaleLowerCase("ru"));
    const base = koryo ? plural : baseOfPlural(plural);
    if (!base) return null;
    return familyTitle({ base, koryo, latin: false, ...(koryo ? {} : { ru: plural }) }, lang);
  }
  const named = t.match(/^(.+?) — книга семьи$/u)?.[1];
  if (named) return lang === "ru" ? t : suggestBookTitle(named, lang);
  return null;
}
