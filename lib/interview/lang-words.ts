// [Л8c] A-12 (#1404): пороги в словах (короткий ответ 15, длинный рассказ 25, оригинал главы 12) откалиброваны на русском.
// Один и тот же рассказ на пяти языках — разное число слов (образцы матрицы eval/parity/dims.ts SAMPLES: ru 29, uk 28,
// kk 23, ko 19, en 37): казахский агглютинативный, в корейском слово — 어절 с частицами, в английском много служебных слов.
// Поэтому слова приводим к «русским» коэффициентом языка и сравниваем с прежними порогами. Одна функция для интервью
// (policy.ts, multi.ts) и сборки (lib/book/assemble/origin.ts — подключает Л8d). Русский — коэффициент 1: ru-путь байт в байт.

export type WordLang = "ru" | "kk" | "ko" | "en" | "uk" | "tr";

/**
 * Сколько «русских слов» в одном слове языка. Откалибровано на параллельных образцах матрицы (ru 29 / слов языка):
 * kk 29/23 ≈ 1.26, ko 29/19 ≈ 1.53, en 29/37 ≈ 0.78, uk 29/28 ≈ 1.04 — округлено до 0.05, uk = ru (разница в одно слово —
 * в пределах шума, а украинский текст без і / ї / є / ґ от русского не отличить). ТР2 (#1540): tr 29/23 ≈ 1.26 → 1.25 —
 * турецкий агглютинативный, как казахский (суффиксы падежей и лица — часть слова: «Uştobe'de», «yaşardık»). Пересчитать —
 * при новых образцах.
 */
export const WORD_RATIO: Readonly<Record<WordLang, number>> = { ru: 1, uk: 1, kk: 1.25, ko: 1.5, en: 0.8, tr: 1.25 };

/** Число слов языка `lang` → в «русских словах» для порогов. Русский и неизвестный язык — как есть. */
export function wordsFor(count: number, lang: string | null | undefined): number {
  const r = WORD_RATIO[(lang ?? "ru") as WordLang] ?? 1;
  return r === 1 ? count : Math.round(count * r);
}

const HANGUL = /[가-힣ᄀ-ᇿ㄰-㆏]/gu;
const LATIN = /\p{Script=Latin}/gu;
const CYR = /\p{Script=Cyrillic}/gu;
const UK_LETTERS = /[іїєґ]/iu;
/** ТР2 (#1540): слово латиницей с турецкой буквой (ç ğ ı ş ö ü İ) — примета турецкого. */
const TR_LETTER = /[çğışöüİÇĞŞÖÜ]/u;
/** Буквы казахской латиницы (2018 / 2021), которых в турецком нет: такой текст — не турецкий. Х2 (#1573): и q («turdıq»). */
const KK_LATIN_LETTER = /[äñūqáǵńóúýÄÑŪQÁǴŃÓÚÝ]/u;
/** Частые турецкие слова без турецких букв (и не английские). */
const TR_WORDS: ReadonlySet<string> = new Set(
  (
    "ve bir bu da de ile ama ben biz sen siz onlar o var yok evet sonra kadar daha en her ne nasıl neden zaman yine hep " +
    "annem babam anne baba dede nine abla amca dayı hala teyze kardeş okul ev evde köy köyde yaşında yılında yerde geldi gitti " +
    "oldu olarak oldum etti ettim derdi verdi aldı kaldı biraz sadece hem gibi diye"
  ).split(/\s+/),
);
/** Частые английские служебные слова — примета английского среди латиницы. */
const EN_WORDS: ReadonlySet<string> = new Set(
  "the and was were is are of to in on at my our we he she it that with for from had have this they his her i you a an".split(" "),
);
const LATIN_WORD = /\p{Script=Latin}[\p{Script=Latin}'’ʼ]*/gu;

/**
 * Латиница — турецкий или нет (ТР2, #1540): слов с турецкими буквами и частых турецких слов больше, чем английских
 * служебных, и нет букв казахской латиницы (ä ñ ū á ǵ ń ó ú ý). Сравнение в нижнем регистре только с локалью tr (İ → i).
 */
export function latinIsTurkish(text: string): boolean {
  if (KK_LATIN_LETTER.test(text)) return false;
  const words = (text.match(LATIN_WORD) ?? []).map((w) => w.toLocaleLowerCase("tr").replace(/['’ʼ].*$/u, ""));
  if (!words.length) return false;
  const tr = words.filter((w) => TR_LETTER.test(w) || TR_WORDS.has(w)).length;
  const en = (text.match(LATIN_WORD) ?? []).filter((w) => EN_WORDS.has(w.toLowerCase().replace(/['’ʼ].*$/u, ""))).length;
  return tr > 0 && tr > en;
}
const RU_LETTERS = /[ыэёъ]/iu;

/** Буква, которая бывает только в казахском (без «і» — она есть и в украинском). */
export const KK_ONLY_LETTER = /[әғқңөұүһ]/iu;
/** Частые казахские слова без казахских букв (и не русские): по ним узнаём казахскую фразу без «ә ғ қ ң ө ұ ү һ і» (#495). */
export const KK_WORDS: ReadonlySet<string> = new Set(
  (
    "мен сен ол сол мына осы олар бар жоқ еді екен емес деп деген дейді деді және бірақ содан сосын тағы ғой неге қалай қашан қайда " +
    "болды болған болып болатын келді келген кетті кеткен айтты берді алды қалды тұрды жүрді отыр жатыр жылы жылдары жаста жасымда " +
    "бала балам балалар апам атам анам туған тудым адам жер мал ауыл ауылда мектеп мектепте оқыдым жұмыс істедім жақсы жаман " +
    "үлкен кішкентай көп аз бәрі барлық сонда қазір бұрын кейде ешқашан әрқашан"
  ).split(/\s+/),
);
/**
 * [Л11a] #1463: казахская фраза — по доле слов, а не по наличию. Порог — тот же, что у казахского оригинала главы
 * (ORIGIN_KK_SHARE в lib/book/assemble/origin.ts, #495): казахская речь даёт 0,45–0,7, русская со вставками — 0,05–0,25.
 */
export const KK_TEXT_SHARE = 0.4;

const CYR_WORD = /\p{Script=Cyrillic}[\p{Script=Cyrillic}'’ʼ-]*/gu;

/**
 * Кириллические слова текста в нижнем регистре — без имён и мест: слово с большой буквы не в начале фразы («жила в
 * Үштөбе», «Апа Сауле») языка не задаёт, по нему русскую фразу казахской не считаем.
 */
function cyrWords(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(CYR_WORD)) {
    const at = m.index ?? 0;
    const initial = !text.slice(0, at).trim() || /[.!?…:;«"„—–-]\s*$/u.test(text.slice(0, at));
    if (!initial && /^\p{Lu}/u.test(m[0])) continue;
    out.push(m[0].toLowerCase());
  }
  return out;
}

/** Доля казахских слов среди кириллических: казахская буква, частое казахское слово; «і» — только если в тексте есть казахская буква. */
function kazakhWordShare(words: readonly string[]): number {
  if (!words.length) return 0;
  const kkText = words.some((w) => KK_ONLY_LETTER.test(w));
  return words.filter((w) => KK_ONLY_LETTER.test(w) || KK_WORDS.has(w) || (kkText && /і/u.test(w))).length / words.length;
}

/**
 * Язык текста по буквам — без ИИ: хангыль → ko; латиницы больше кириллицы → tr, если по словам он турецкий
 * (latinIsTurkish, ТР2), иначе en; кириллица — kk, если казахских слов
 * (буква ә ғ қ ң ө ұ ү һ или частое казахское слово) не меньше 40 % — имена и места с большой буквы не считаются (#1463);
 * uk, если слов с і ї є ґ больше, чем слов с ы э ё ъ; иначе ru. Русская фраза с казахскими словами родства и быта
 * («Апа пекла бауырсақ, а көке привозил қымыз…») — ru: коэффициент 1, пороги интервью прежние.
 */
export function textLang(text: string): WordLang {
  const ko = (text.match(HANGUL) ?? []).length;
  const lat = (text.match(LATIN) ?? []).length;
  const cyr = (text.match(CYR) ?? []).length;
  if (ko > 0 && ko >= lat && ko >= cyr) return "ko";
  if (lat > cyr) return latinIsTurkish(text) ? "tr" : "en";
  if (cyr === 0) return "ru";
  const words = cyrWords(text);
  if (kazakhWordShare(words) >= KK_TEXT_SHARE) return "kk";
  const all = text.toLowerCase().match(CYR_WORD) ?? [];
  const uk = all.filter((w) => UK_LETTERS.test(w)).length;
  if (uk > 0 && uk > all.filter((w) => RU_LETTERS.test(w)).length) return "uk";
  return "ru";
}
