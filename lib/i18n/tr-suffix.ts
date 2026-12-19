/**
 * ТР2 (#1540, решение Данила 19.12): турецкие падежные суффиксы после имени собственного — через апостроф, по гармонии
 * гласных и озвончению: «Ahmet'in», «Ayşe'ye», «Mehmet'e», «Kızılorda'da», «1960'ta». Образец — корейские частицы
 * (`lib/i18n/ko-josa.ts`) и казахские аффиксы. Чистые функции без зависимостей: шаблоны интервью (каталог фраз, `fillTr`),
 * словарь имён («Проверьте слово», переименование во всех формах — `TR_CASES`, `splitTrSuffix`) и заголовки.
 *
 * В шаблоне пишем суффикс любой формой падежа после апострофа — `{name}'in`, `{home}'da`, `{name}'e`; `fillTr` подставит
 * слово и сам выберет нужную форму. Апостроф — прямой «'» или типографский «’».
 */

/** Падеж (с суффиксом через апостроф у имени собственного). */
export type TrCase = "gen" | "dat" | "loc" | "abl" | "acc" | "ins" | "rel";

/** Все формы суффикса падежа — для поиска в тексте и для разбора поправки. Длинные — первыми. */
export const TR_CASES: Readonly<Record<TrCase, readonly string[]>> = {
  rel: ["daki", "deki", "taki", "teki"],
  abl: ["dan", "den", "tan", "ten"],
  ins: ["yla", "yle", "la", "le"],
  gen: ["nın", "nin", "nun", "nün", "ın", "in", "un", "ün"],
  loc: ["da", "de", "ta", "te"],
  acc: ["yı", "yi", "yu", "yü", "ı", "i", "u", "ü"],
  dat: ["ya", "ye", "a", "e"],
};

const ALL_FORMS: readonly [string, TrCase][] = (Object.entries(TR_CASES) as [TrCase, readonly string[]][])
  .flatMap(([c, forms]) => forms.map((f) => [f, c] as [string, TrCase]))
  .sort((a, b) => b[0].length - a[0].length);

const BACK = new Set(["a", "ı", "o", "u"]);
const VOWELS = new Set(["a", "e", "ı", "i", "o", "ö", "u", "ü"]);
/** Глухие согласные (fıstıkçı şahap): после них d → t. */
const VOICELESS = new Set(["f", "s", "t", "k", "ç", "ş", "h", "p"]);

/** Кириллица и другие латинские буквы — к ближайшему турецкому звуку (имя из русской семьи: «Сан Ир», «Тен»). */
const TRANSLIT: Readonly<Record<string, string>> = {
  а: "a", о: "o", у: "u", ы: "ı", э: "e", е: "e", ё: "o", и: "i", ю: "u", я: "a", і: "i", ї: "i", є: "e", ә: "e", ө: "ö", ү: "ü", ұ: "u",
  к: "k", п: "p", т: "t", с: "s", ф: "f", х: "h", ш: "ş", щ: "ş", ч: "ç", ц: "s", қ: "k", һ: "h",
  â: "a", î: "i", û: "u", é: "e", ë: "e", á: "a", ó: "o", ú: "u", ä: "e",
};

/** Слово по-турецки читается: последний гласный и последний звук. Цифры — по турецкому чтению числа. */
interface Sound {
  /** последний гласный (a e ı i o ö u ü) */
  vowel: string;
  /** слово кончается на гласный */
  endsVowel: boolean;
  /** последний звук глухой (для d/t) */
  voiceless: boolean;
}

/** Чтение числа по последним цифрам: 1941 → «bir», 1960 → «altmış», 100 → «yüz», 2000 → «bin». */
const DIGIT_WORD = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS_WORD = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
function numberWord(digits: string): string {
  const n = digits.replace(/^0+(?=\d)/, "");
  if (n === "0") return "sıfır";
  if (/000$/.test(n)) return n.length > 6 && /000000$/.test(n) ? "milyon" : "bin";
  if (/00$/.test(n)) return "yüz";
  const last = Number(n.slice(-1));
  if (last !== 0) return DIGIT_WORD[last]!;
  return TENS_WORD[Number(n.slice(-2, -1))]!;
}

const TRAIL = /[\s"'’“”«»()[\].,!?;:…-]+$/u;

/**
 * Х2 (#1573): имена с мягким «l» после «a» — суффикс переднего ряда: «Kemal'in», «Celal'e» (а не «Kemal'ın»). Один список
 * для интерфейса, интервью и словаря имён (`lib/book/names.ts` берёт суффиксы отсюда).
 */
export const TR_SOFT_L: ReadonlySet<string> = new Set(["kemal", "cemal", "celal", "bilal", "hilal", "iclal", "nihal", "ikbal", "helal", "celâl", "kemâl"]);

/** Названия букв (аббревиатура читается по буквам: ABD → «a-be-de», THY → «te-he-ye»). */
const LETTER_NAME: Readonly<Record<string, string>> = {
  b: "be", c: "ce", ç: "çe", d: "de", f: "fe", g: "ge", ğ: "ge", h: "he", j: "je", k: "ke", l: "le", m: "me", n: "ne", p: "pe",
  r: "re", s: "se", ş: "şe", t: "te", v: "ve", y: "ye", z: "ze", w: "ve", x: "iks", q: "kü",
};

/**
 * Х2 (#1573): аббревиатура — 2–4 прописные буквы, последняя согласная: читается по буквам, суффикс — по названию последней
 * буквы («ABD'nin», «ABD'de», «THY'nin», «AKP'ye»). Кончается на гласную (NATO) — читается словом, как обычно.
 */
function abbrevTail(w: string): string | null {
  if (!/^\p{Lu}{2,4}$/u.test(w) || w !== w.toLocaleUpperCase("tr")) return null;
  const last = [...w.toLocaleLowerCase("tr")].at(-1)!;
  return LETTER_NAME[last] ?? null;
}

function soundOf(word: string): Sound | null {
  let w = word.replace(TRAIL, "");
  const num = w.match(/(\d+)$/);
  if (num) w = numberWord(num[1]!);
  const tail = w.split(/[\s-]/).at(-1) ?? w;
  const abbr = abbrevTail(tail);
  if (abbr) w = abbr;
  const letters = [...w.toLocaleLowerCase("tr")].map((ch) => TRANSLIT[ch] ?? ch).filter((ch) => /\p{L}/u.test(ch));
  if (!letters.length) return null;
  if (!abbr && TR_SOFT_L.has(tail.toLocaleLowerCase("tr"))) {
    const last = letters[letters.length - 1]!;
    return { vowel: "e", endsVowel: false, voiceless: VOICELESS.has(last) };
  }
  const vowel = [...letters].reverse().find((ch) => VOWELS.has(ch));
  if (!vowel) return null; // аббревиатура без гласных (THY) — читаем буквами, это редкость: суффикс не трогаем
  const last = letters[letters.length - 1]!;
  return { vowel, endsVowel: VOWELS.has(last), voiceless: VOICELESS.has(last) };
}

/** Двоичная гармония: a / e. */
const two = (s: Sound) => (BACK.has(s.vowel) ? "a" : "e");
/** Четверная гармония: ı / i / u / ü. */
const four = (s: Sound) => ({ a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" })[s.vowel] ?? "i";

/** Нужная форма суффикса падежа после слова. Не знаем, как читается слово, — `null`. */
export function trSuffix(word: string, kase: TrCase): string | null {
  const s = soundOf(word);
  if (!s) return null;
  const d = s.voiceless ? "t" : "d";
  switch (kase) {
    case "gen":
      return (s.endsVowel ? "n" : "") + four(s) + "n";
    case "dat":
      return (s.endsVowel ? "y" : "") + two(s);
    case "acc":
      return (s.endsVowel ? "y" : "") + four(s);
    case "loc":
      return d + two(s);
    case "abl":
      return d + two(s) + "n";
    case "ins":
      return (s.endsVowel ? "y" : "") + "l" + two(s);
    case "rel":
      return d + two(s) + "ki";
  }
}

/** Слово + апостроф + суффикс: `trCase("Ahmet", "gen")` → «Ahmet'in», `trCase("Ayşe", "dat")` → «Ayşe'ye». */
export function trCase(word: string, kase: TrCase): string {
  const suf = trSuffix(word, kase);
  return suf === null ? word : `${word}'${suf}`;
}

/** Какой это падеж по форме суффикса («nin» → gen, «ta» → loc). */
export function caseOfSuffix(suffix: string): TrCase | null {
  const s = suffix.toLocaleLowerCase("tr");
  return ALL_FORMS.find(([f]) => f === s)?.[1] ?? null;
}

const QUESTION_AFTER = /^(\s)(mı|mi|mu|mü)(?![\p{L}])/u;

const SUFFIX_AFTER = new RegExp(`^(['’])(${ALL_FORMS.map(([f]) => f).join("|")})(?![\\p{L}])`, "u");

/**
 * Подставить `{var}` в турецкий шаблон и поправить суффикс сразу после подстановки: «{name}'in» с «Ayşe» → «Ayşe'nin»,
 * «{home}'da» с «Kızılorda» → «Kızılorda'da», с «Almatı» → «Almatı'da», с «Taşkent» → «Taşkent'te». Подстановка без
 * апострофа после неё — как есть. Неизвестная подстановка → `missing(k)` (по умолчанию оставляем `{k}`).
 */
export function fillTr(
  template: string,
  vars: Readonly<Record<string, string>>,
  missing: (k: string) => string = (k) => `{${k}}`,
): string {
  let out = "";
  let i = 0;
  const re = /\{(\w+)\}/g;
  for (let m = re.exec(template); m; m = re.exec(template)) {
    out += template.slice(i, m.index);
    const v = vars[m[1]!];
    const value = v === undefined ? missing(m[1]!) : v;
    out += value;
    i = m.index + m[0].length;
    if (v === undefined) continue;
    let word = value;
    const sm = template.slice(i).match(SUFFIX_AFTER);
    if (sm) {
      const kase = caseOfSuffix(sm[2]!);
      const suf = kase ? trSuffix(value, kase) : null;
      out += sm[1] + (suf ?? sm[2]!);
      word = value + (suf ?? sm[2]!);
      i += sm[0].length;
    }
    // вопросительная частица после подстановки — тоже по гармонии: «Taşkent'te mi», «Bursa'da mı»
    const qm = template.slice(i).match(QUESTION_AFTER);
    if (qm) {
      const s = soundOf(word);
      out += qm[1] + "m" + (s ? four(s) : qm[2]!.slice(1));
      i += qm[0].length;
    }
    re.lastIndex = i;
  }
  return out + template.slice(i);
}

/**
 * Разбор слова из рассказа или поправки: «Ahmet'in» → { base: «Ahmet», suffix: «in», kase: «gen» }. Без апострофа —
 * слово целиком (суффикс к имени без апострофа не отрезаем: «Erkin» — имя, а не «Erk» + «in»).
 */
export function splitTrSuffix(word: string): { base: string; suffix: string; kase: TrCase | null } {
  const m = word.match(/^(.+?)['’](\p{L}+)$/u);
  if (!m) return { base: word, suffix: "", kase: null };
  return { base: m[1]!, suffix: m[2]!, kase: caseOfSuffix(m[2]!) };
}

/**
 * Регулярка-хвост для поиска имени во всех формах в турецком тексте (переименование в словаре имён): после имени —
 * необязательный апостроф с любым падежным суффиксом. Пример: new RegExp(`${esc(name)}${TR_SUFFIX_TAIL}`, "gu").
 */
export const TR_SUFFIX_TAIL = `(?:['’](?:${ALL_FORMS.map(([f]) => f).join("|")}))?(?![\\p{L}])`;

/** Переименовать «from» → «to» во всех формах турецкого текста, суффиксы — по гармонии нового имени. */
export function renameTr(text: string, from: string, to: string): string {
  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![\\p{L}])${esc}(?:(['’])(${ALL_FORMS.map(([f]) => f).join("|")}))?(?![\\p{L}])`, "gu");
  return text.replace(re, (_m, apos: string | undefined, suf: string | undefined) => {
    if (!suf) return to;
    const kase = caseOfSuffix(suf);
    const next = kase ? trSuffix(to, kase) : null;
    return `${to}${apos}${next ?? suf}`;
  });
}
