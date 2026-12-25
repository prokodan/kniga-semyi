// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.8 «Внукам», флаг book_assembler): вставка «Слова нашей семьи».
// В тексте глав слова семьи (әже, көке, аппади, омани, бесбармак…) остаются как их говорит рассказчик — без скобок и
// пояснений. Значения внуки читают во вставке. Слова — только те, что РЕАЛЬНО звучат в главах книги. Значения — только
// из словаря семьи (слово, которому семья сама написала пояснение на странице «Имена и слова») и из глоссария
// культурного пакета семьи (content/packs/*). ИИ значений не придумывает и код их не выводит: слово семьи, у которого
// значения нет ни там, ни там, во вставку не попадает — оно в списке «без значения» в /admin/chapters.
// Чистые функции, без сервера: их читают страница книги, PDF, админка и тесты.
import { CULTURE_PACKS, normalizePacks } from "@/content/packs";
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import type { BookLang, FamilyEntity } from "@/lib/types";
import { fold } from "../assemble/metrics";
import { HOME_WORDS } from "../assemble/source";
import { wordTr } from "./word-meanings";
import { isForm, low, wordsOf } from "./word-forms";
import { byAlphabet } from "./alphabet";

export interface FamilyWord {
  /** Слово, как оно стоит в словаре (не в падеже из текста): «әже», «бесбармак», «аппади» */
  word: string;
  /** Значение по-русски — из словаря семьи или глоссария пакета */
  meaning: string;
  /** Эквивалент на языке книги, если он есть в глоссарии: ko — «아버지» (глоссарий корё мар → 한국어) */
  equivalents: Partial<Record<Exclude<BookLang, "ru">, string>>;
  /**
   * #545: значение на языке части книги — kk по-казахски, ko по-корейски (поля meaning_kk / meaning_ko глоссария, черновик
   * на вычитку носителем). Нет значения на языке — читатель этой части видит русское (meaningIn).
   */
  meanings?: Partial<Record<Exclude<BookLang, "ru">, string>>;
  /** Откуда значение: family — словарь семьи, иначе id пакета (kz, koryo) */
  source: string;
}

export interface FamilyWords {
  /** Слова со значением — в порядке первого появления в книге */
  words: FamilyWord[];
  /** Слова семьи, которые звучат в книге, но значения для них нет: во вставку не идут, видны в /admin/chapters */
  missing: string[];
}

/** Заголовок вставки на языках книги — в ./word-forms (его читает и клиентская глава v3). */
export { WORDS_TITLE } from "./word-forms";

// ---------------- значение для читателя ----------------

/** Пометки для переводчика и проверок в значении глоссария — читателю их не показываем. */
const TECH = /[ㄱ-ㆎ가-힣一-鿿]|оригинал|о сво[её][мй]|не вместо|решение|#\d|(?<![\p{L}])kk(?![\p{L}])|так и пишется|→|не «|транслитерац|при первом упоминании/iu;

/**
 * Значение из глоссария → строка для читателя: без пометок переводчику («о своём — әкем», «не: 아버님», «решение
 * команды…») и без корейского / ханча в скобках. Слова значения не меняются — только выпадают служебные части.
 */
export function readerMeaning(raw: string | null | undefined): string {
  let s = (raw ?? "").replace(/;?\s*не:.*$/u, "");
  s = s.replace(/\s*\(([^()]*)\)/g, (m, inner: string) => (TECH.test(inner) ? "" : m));
  s = s
    .split(/;\s*/)
    .filter((part) => part.trim() && !TECH.test(part))
    .join("; ");
  return s
    .replace(/\s+([,;.:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s,;:—–-]+$/u, "")
    .trim();
}

/**
 * #545: значение слова для читателя части книги на языке `lang`. Нет значения на этом языке — русское: слово во вставке
 * остаётся, а не пропадает. `own` — значение действительно на языке части (для пометки lang у текста).
 */
export function meaningIn(w: Pick<FamilyWord, "meaning" | "meanings">, lang: BookLang): { text: string; lang: BookLang; own: boolean } {
  const t = lang === "ru" ? undefined : w.meanings?.[lang]?.trim();
  return t ? { text: t, lang, own: true } : { text: w.meaning, lang: "ru", own: lang === "ru" };
}

/**
 * #545: строка слова для части книги на языке `l` (под русским значением). ko: эквивалент и значение по-корейски
 * («아버지», «국수 — 고려인식 차가운 국수…»); kk: значение по-казахски; en: написание латиницей и значение
 * («beshbarmak — boiled meat…», Л4b #1347); uk: значение по-украински; tr (ТР3) — как en («beşbarmak — geniş hamur…»). Ни того, ни другого — null: читатель этой части
 * видит русское значение (слово не пропадает), а книга без русского — слова без строки не печатает.
 */
export function wordLine(w: Pick<FamilyWord, "equivalents" | "meanings">, l: Exclude<BookLang, "ru">): string | null {
  const own = w.meanings?.[l]?.trim();
  // ТР3: tr — как en: написание латиницей (турецкими буквами) и значение («beşbarmak — geniş hamur…»)
  const eq = l === "ko" || l === "en" || l === "tr" ? w.equivalents[l]?.trim() : undefined;
  // en / tr: одно написание без значения — не пояснение
  if ((l === "en" || l === "tr") && !own) return null;
  if (eq && own) return own === eq || own.startsWith(eq) || own.includes(`(${eq})`) ? own : `${eq} — ${own}`;
  return own || eq || null;
}

// ---------------- поиск слова в тексте ----------------

// Сравнение форм (low, wordsOf, isForm) — в ./word-forms: его же читает разметка главы v3 в браузере.

/** Где слово (одно или несколько слов подряд) первый раз стоит в тексте: номер слова или −1. */
export function findWord(textWords: readonly string[], term: string): number {
  const parts = wordsOf(term);
  if (!parts.length) return -1;
  for (let i = 0; i + parts.length <= textWords.length; i++) if (parts.every((p, j) => isForm(textWords[i + j]!, p))) return i;
  return -1;
}

export { markFamilyWords, type WordSegment } from "./word-forms";

// ---------------- словарь ----------------

interface Candidate {
  /** Как показать слово */
  word: string;
  /** Формы, по которым ищем его в тексте (включая само слово) — в нижнем регистре, «ё» как «е» */
  forms: string[];
  /** Как показать форму: «коре мар» → «корё мар» (нет — как в forms) */
  labels?: Record<string, string>;
  meaning: string;
  equivalents: FamilyWord["equivalents"];
  meanings: NonNullable<FamilyWord["meanings"]>;
  source: string;
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

/** Русское написание казахского слова («бесбармак», «баурсак», «кумыс») — близко к казахскому; «бабушка» для «әже» — нет. */
const isSpelling = (ru: string, kk: string) => {
  const a = fold(ru);
  const b = fold(kk);
  // та же первая буква и почти те же остальные: «мама» для «ана» — перевод, а не написание
  return a.length >= 3 && a[0] === b[0] && a.split(" ").length === b.split(" ").length && distance(a, b) <= Math.max(1, Math.floor(a.length / 4));
};

const hasKazakhLetter = (s: string) => /[әғқңөұүһі]/i.test(s);
const koEquivalent = (ko: string | undefined) => (ko ?? "").replace(/\([^)]*\)/g, "").trim();

/**
 * Слова, которые совпадают с обычными русскими («той» — «в той комнате», «пап» — «у пап и мам») или слишком коротки:
 * из глоссария их не берём — только если семья сама внесла слово в свой словарь.
 */
const AMBIGUOUS = new Set(["той", "пап", "паб", "хе", "хве", "ана", "дом", "чек"]);

/** Форма для поиска → как её показать: с «ё» и в том регистре, в каком слово стоит в глоссарии («корё мар», «Наурыз»). */
const labelsOf = (raw: readonly string[]): Record<string, string> => Object.fromEntries(raw.map((r) => [low(r), r.trim()]));

/** Слова глоссариев пакетов семьи — то, что можно пояснить внукам (родство, быт, праздники, корё мар). */
function glossaryCandidates(packs: readonly string[]): Candidate[] {
  const out: Candidate[] = [];
  const ids = normalizePacks(packs);
  if (ids.includes("kz")) {
    for (const t of KZ_GLOSSARY) {
      // топонимы и советские реалии по-русски («колхоз», «школа») — не слова семьи; «қара қағаз» — слово семьи
      if (t.section === "place" || (t.section === "soviet" && !hasKazakhLetter(t.kk))) continue;
      const meaning = readerMeaning(t.meaning);
      if (!meaning) continue;
      // «аул — аул, село»: значение начинается с самого слова — пояснять нечего
      const raw = [t.kk, ...t.ru.filter((r) => isSpelling(r, t.kk))];
      const forms = [...new Set(raw.map(low))].filter((f) => !AMBIGUOUS.has(f) && low(meaning).split(/[\s,;]+/)[0] !== f);
      const kk = t.meaning_kk?.trim();
      const tr = wordTr(`kz:${t.kk}`); // Л4b (#1347): en / uk
      if (forms.length) out.push({ word: forms[0]!, forms, labels: labelsOf(raw), meaning, equivalents: tr.equivalents, meanings: { ...tr.meanings, ...(kk ? { kk } : {}) }, source: "kz" });
    }
  }
  if (ids.includes("koryo")) {
    for (const t of KORYO_GLOSSARY) {
      if (t.section !== "koryo") continue;
      const meaning = readerMeaning(t.note);
      if (!meaning) continue;
      const raw = t.ru.map((r) => r.replace(/\*$/, ""));
      const forms = raw.map(low).filter((f) => f.length >= 3 && !AMBIGUOUS.has(f));
      if (!forms.length) continue;
      const ko = koEquivalent(t.ko[0]);
      const own = t.meaning_ko?.trim();
      const tr = wordTr(`koryo:${raw[0]}`); // Л4b (#1347): en / uk
      out.push({ word: forms[0]!, forms, labels: labelsOf(raw), meaning, equivalents: { ...tr.equivalents, ...(ko ? { ko } : {}) }, meanings: { ...tr.meanings, ...(own ? { ko: own } : {}) }, source: "koryo" });
    }
  }
  // слова пакетов из pack.glossary.words (если пакет держит глоссарий так) — на будущее: ua (#281)
  for (const id of ids) {
    if (id === "kz" || id === "koryo") continue;
    for (const w of CULTURE_PACKS[id]?.glossary?.words ?? []) {
      const meaning = readerMeaning(w.meaning);
      const form = low(w.term);
      if (meaning && form.length >= 3 && !AMBIGUOUS.has(form)) out.push({ word: form, forms: [form], meaning, equivalents: {}, meanings: {}, source: id });
    }
  }
  return out;
}

/** Притяжательная форма домашнего слова → само слово: «апам» → «апа» (значение ищем у него). */
const BASE: Readonly<Record<string, string>> = { апам: "апа", көкем: "көке", анам: "ана", әкем: "әке", әжем: "әже", атам: "ата", нағашым: "нағашы" };

/** Слова семьи без глоссария, о которых стоит знать, что значения нет: домашние слова родства и подсказки пакетов. */
function familyWordList(packs: readonly string[]): string[] {
  const out = new Set<string>();
  for (const w of Object.values(HOME_WORDS).flat()) out.add(BASE[w] ?? w);
  for (const id of normalizePacks(packs)) for (const w of CULTURE_PACKS[id]?.asr ?? []) if (/^\p{Ll}/u.test(w)) out.add(low(w));
  return [...out].filter((w) => w.length >= 3 && !AMBIGUOUS.has(w));
}

export interface FamilyWordsInput {
  /** Русские тексты книги: главы и истории, как их читает читатель */
  texts: readonly string[];
  /** Культурные пакеты семьи (families.culture_packs) */
  packs: readonly string[];
  /** Словарь семьи (family_entities) */
  entities: readonly Pick<FamilyEntity, "kind" | "name_ru" | "description">[];
  /**
   * Л6a (#1382, флаг book_any_lang): язык текстов — истории на языке рассказа. Слова самого этого языка в его тексте —
   * обычные слова, не «слова семьи»: у kk — глоссарий пакета kz и казахские домашние слова родства, у uk — пакет ua и
   * украинские, у tr (ТР3) — пакет tr и турецкие домашние обращения. Слова словаря семьи и корё мар остаются. Нет — русский текст, как было.
   */
  lang?: BookLang;
  /**
   * #1963: правки словаря имён семьи («кукси» → «куксу», lib/spelling): слово ищем и показываем в новом написании — тексты
   * сюда приходят уже с ним. Нет — без правок.
   */
  spell?: (text: string) => string;
}

/** #1963: слово глоссария или словаря с правками семьи — ищем и по новому написанию, показываем только новое. */
function respelled(c: Candidate, spell: (text: string) => string): Candidate {
  const labels: Record<string, string> = {};
  const forms: string[] = [];
  for (const f of c.forms) {
    const shown = spell(c.labels?.[f] ?? f);
    const next = low(shown);
    for (const x of [next, f]) if (!forms.includes(x)) forms.push(x);
    labels[f] = shown;
    labels[next] = shown;
  }
  return { ...c, word: spell(c.word), forms, labels, meaning: spell(c.meaning) };
}

/** Л6a: пакет, чьи слова — обычные слова языка (казахский глоссарий в казахском тексте не поясняем). */
const NATIVE_PACK: Partial<Record<BookLang, string>> = { kk: "kz", uk: "ua", tr: "tr" };
/** Л6a: домашние слова родства, которые в тексте этого языка — просто слова языка. */
const NATIVE_HOME: Partial<Record<BookLang, ReadonlySet<string>>> = {
  kk: new Set(["апа", "апам", "ана", "анам", "ене", "көке", "көкем", "әке", "әкем", "әже", "әжем", "ата", "атам", "нағашы", "нағашым", "інім", "сіңлім", "қарындасым", "ағай", "аға", "апай", "тәте", "жеңге", "немере", "немерелер", "шөбере"]),
  uk: new Set(["мамо", "тато", "бабуся", "бабуня", "дідусь"]),
  // ТР3: турецкие домашние обращения — слова языка, не «слова семьи» (в нижнем регистре, как low)
  tr: new Set(["anneciğim", "anneanne", "babaanne", "babacığım", "nine", "ninem", "nineciğim", "dede", "dedem", "dedeciğim", "abi", "abim", "abla", "ablam", "teyze", "teyzem", "hala", "halam", "amca", "amcam", "dayı", "dayım"]),
};

/**
 * «Слова нашей семьи»: слова семьи, которые звучат в текстах книги, со значением. Первым смотрим словарь семьи (её
 * пояснение важнее глоссария), потом глоссарий пакетов. Многословное слово («нағашы ата») закрывает свои части: «ата»
 * отдельной строкой появится, только если стоит в книге и сама по себе — здесь это не различаем, поэтому часть
 * многословного слова, найденная только внутри него, не показываем.
 */
export function familyWords(input: FamilyWordsInput): FamilyWords {
  const text = wordsOf(input.texts.join("\n"));
  if (!text.length) return { words: [], missing: [] };
  const ownPack = input.lang ? NATIVE_PACK[input.lang] : undefined;
  const ownHome = input.lang ? NATIVE_HOME[input.lang] : undefined;
  const packWords = ownPack ? glossaryCandidates(input.packs).filter((c) => c.source !== ownPack) : glossaryCandidates(input.packs);
  const glossary = input.spell ? packWords.map((c) => respelled(c, input.spell!)) : packWords;
  const byForm = new Map<string, Candidate>();
  for (const c of glossary) for (const f of c.forms) if (!byForm.has(f)) byForm.set(f, c);

  const candidates: Candidate[] = [];
  const unexplained: string[] = [];
  // 1. словарь семьи: её пояснение; нет пояснения — значение глоссария для этого слова; нет и его — «без значения»
  for (const e of input.entities) {
    if (e.kind !== "word") continue;
    const word = low(e.name_ru.trim());
    if (word.length < 2) continue;
    const own = e.description?.trim();
    const known = byForm.get(word) ?? byForm.get(BASE[word] ?? "");
    // своё пояснение семьи — по-русски; значение глоссария на другом языке могло бы ему противоречить — его не берём
    if (own) candidates.push({ word, forms: [word], labels: { [word]: e.name_ru.trim() }, meaning: own.replace(/\s+/g, " "), equivalents: known?.equivalents ?? {}, meanings: {}, source: "family" });
    else if (!known) unexplained.push(word);
  }
  // 2. глоссарий пакетов семьи
  candidates.push(...glossary);
  // 3. домашние слова и подсказки пакетов без значения
  for (const w of familyWordList(ownPack ? normalizePacks(input.packs).filter((id) => id !== ownPack) : input.packs)) if (!byForm.has(w) && !candidates.some((c) => c.forms.includes(w)) && !ownHome?.has(w)) unexplained.push(w);

  // длинные слова — первыми: «нағашы ата» занимает свои слова, и «ата» внутри него отдельно не считается
  const taken = new Set<number>();
  const found: { c: Candidate; at: number }[] = [];
  const seenWord = new Set<string>();
  const order = [...candidates].sort((a, b) => Math.max(...b.forms.map((f) => f.split(" ").length)) - Math.max(...a.forms.map((f) => f.split(" ").length)));
  for (const c of order) {
    if (seenWord.has(c.word)) continue;
    let best = -1;
    let size = 1;
    // показываем то написание, которое стоит в книге («бесбармак», а не «бесбармақ», если рассказчик говорит так)
    let shown = c.word;
    for (const form of c.forms) {
      const parts = wordsOf(form);
      for (let i = 0; i + parts.length <= text.length; i++) {
        if (!parts.every((p, j) => isForm(text[i + j]!, p))) continue;
        if (parts.length === 1 && taken.has(i)) continue; // слово стоит только внутри многословного
        // #1963: одно место — две формы глоссария («кукси» и «куксу»): берём ту, что стоит в тексте буква в букву;
        // «апам» при показанном «апа» — то же слово с окончанием, начальная форма остаётся
        const exact = i === best && parts.length === size && !form.startsWith(shown) && parts.every((p, j) => text[i + j] === p);
        if (best < 0 || i < best || exact) {
          best = i;
          size = parts.length;
          shown = form;
        }
        break;
      }
    }
    if (best < 0) continue;
    if (size > 1) for (let k = 0; k < size; k++) taken.add(best + k);
    // все вхождения многословного слова закрывают свои части
    if (size > 1) {
      for (const form of c.forms) {
        const parts = wordsOf(form);
        if (parts.length < 2) continue;
        for (let i = 0; i + parts.length <= text.length; i++) if (parts.every((p, j) => isForm(text[i + j]!, p))) for (let k = 0; k < parts.length; k++) taken.add(i + k);
      }
    }
    if (seenWord.has(shown)) continue;
    seenWord.add(c.word);
    seenWord.add(shown);
    found.push({ c: { ...c, word: c.labels?.[shown] ?? shown }, at: best });
  }
  const words = found.sort((a, b) => a.at - b.at).map(({ c }) => ({ word: c.word, meaning: c.meaning, equivalents: c.equivalents, meanings: c.meanings, source: c.source }));
  const explained = new Set(words.map((w) => w.word));
  const missing = [...new Set(unexplained)].filter((w) => !explained.has(w) && findWord(text, w) >= 0).sort(byAlphabet(input.lang));
  return { words, missing };
}
