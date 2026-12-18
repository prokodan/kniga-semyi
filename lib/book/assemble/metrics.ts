// #447 (сборщик книги 2.0, docs/v2/BOOK_ASSEMBLER.md §3.5, §3.8): метрики главы без ИИ — «Перечень имён» и «Голос».
// Одни и те же функции считают eval (eval/assembler.ts, откуда они перенесены из #425 без изменений) и проверки главы в
// продукте (lib/book/assemble/checks.ts). Чистые функции, без сервера.
import { isShortList, LIST_LADDER_PEOPLE } from "./ladder";

// ---------------- нормализация ----------------

const KK_FOLD: Record<string, string> = { ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и", ё: "е" };

/**
 * Нижний регистр, казахские буквы → русские (Күләш ≈ Кулаш), ё → е: имена в главе и в ответах пишутся по-разному.
 * ТР2 (#1540): турецкая «İ» в toLowerCase даёт «i» + точку сверху (U+0307) — точку снимаем, иначе «İr» режется на два слова.
 */
export function fold(s: string): string {
  return s.toLowerCase().replace(/i\u0307/g, "i").replace(/[әғқңөұүһіё]/g, (c) => KK_FOLD[c] ?? c);
}

export function tokens(s: string): string[] {
  return fold(s).match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p && !/^#{1,6}\s/.test(p));
}

// ---------------- «Перечень имён» ----------------

/** Совпадение слова текста со словом имени: основа без последней буквы (падежи), не длиннее имени + 3 букв. */
function wordMatches(word: string, alias: string): boolean {
  if (alias.length <= 3) return word.startsWith(alias) && word.length <= alias.length + 2;
  const stem = alias.slice(0, alias.length - 1);
  return word.startsWith(stem) && word.length <= alias.length + 3;
}

/** Есть ли в токенах вариант имени (несколько слов — подряд). */
export function hasAlias(toks: string[], alias: string): boolean {
  const a = tokens(alias);
  if (!a.length) return false;
  for (let i = 0; i + a.length <= toks.length; i++) if (a.every((w, j) => wordMatches(toks[i + j]!, w))) return true;
  return false;
}

// ---------------- имя в тексте: с заглавной буквы (#750) ----------------

/** Слово текста как написано: low — как в tokens(), cap — с заглавной, first — первое слово предложения. */
interface RawWord {
  low: string;
  cap: boolean;
  first: boolean;
}

function rawWords(text: string): RawWord[] {
  const out: RawWord[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    let i = m.index;
    let quote = false;
    let line = false;
    while (i > 0 && /[\s«"„“(—–-]/.test(text[i - 1]!)) {
      if (text[i - 1] === "\n") line = true;
      if (/[«"„“]/.test(text[i - 1]!)) quote = true;
      i -= 1;
    }
    const before = i > 0 ? text[i - 1]! : "";
    const first = i === 0 || line || /[.!?…]/.test(before) || (quote && before === ":");
    out.push({ low: fold(m[0]), cap: /^\p{Lu}/u.test(m[0]), first });
  }
  return out;
}

/** «Светлая», «Верный» рядом с именем «Света», «Вера»: после основы — согласная и окончание прилагательного. */
const ADJECTIVE_TAIL = /[бвгджзклмнпрстфхцчшщ](ая|яя|ое|ее|ый|ий|ой|ые|ие|ую|юю|ого|его|ому|ему|ым|им|ых|их|ыми|ими)$/;

/** Первое слово предложения с заглавной всегда: имя «Света» в нём — не «Светлая ему память» и не «Свет в окне». */
function startsLikeName(word: string, alias: string): boolean {
  if (!/[ая]$/.test(alias) || alias.length <= 3) return true;
  const rest = word.slice(alias.length - 1);
  return rest !== "" && !ADJECTIVE_TAIL.test(rest);
}

/**
 * #750: есть ли в тексте вариант имени. То же сравнение, что hasAlias (основа и падежи), но имя, записанное с заглавной
 * буквы, узнаётся только у слова с заглавной: «светлая ему память» — не «Света», «с верой жили» — не «Вера», «розы у
 * дома» — не «Роза». В начале предложения заглавная ничего не значит — там слово не должно быть прилагательным или
 * голой основой имени. У имени из нескольких слов («баба Нюра») хватает одного слова с заглавной.
 */
function hasNameIn(words: readonly RawWord[], alias: string): boolean {
  const a = (alias.match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => ({ low: fold(w), cap: /^\p{Lu}/u.test(w) }));
  if (!a.length) return false;
  const anyCap = a.some((w) => w.cap);
  for (let i = 0; i + a.length <= words.length; i++) {
    if (!a.every((w, j) => wordMatches(words[i + j]!.low, w.low))) continue;
    if (!anyCap) return true;
    if (a.some((w, j) => w.cap && words[i + j]!.cap && (!words[i + j]!.first || startsLikeName(words[i + j]!.low, w.low)))) return true;
  }
  return false;
}

/** Узнаёт имена в одном куске текста: слова разбираются один раз. */
export function nameFinder(text: string): (alias: string) => boolean {
  const words = rawWords(text);
  return (alias) => hasNameIn(words, alias);
}

export function hasName(text: string, alias: string): boolean {
  return nameFinder(text)(alias);
}

export interface NamesMetric {
  paragraphs: number;
  /** Абзацев, где появились ≥ 3 новых человека главы */
  flagged: number;
  share: number;
  /** Больше всего новых людей в одном абзаце */
  maxNew: number;
  examples: { paragraph: string; people: string[] }[];
}

/**
 * Названные по имени (#501, решение Данила 01.12): вариант с заглавной буквы — имя («Күләш», «Ахмет Жақсыбекұлы»);
 * со строчной — роль или домашнее обращение («апа», «көке», «хальмони | бабушка»). Роли в «Перечне имён» не считаются:
 * человек без имени в списке выпадает, у человека с именем остаются только имена.
 */
export function namedOnly(people: readonly (readonly string[])[]): string[][] {
  return people.map((aliases) => aliases.filter((a) => /^\p{Lu}/u.test(a.trim()))).filter((aliases) => aliases.length > 0);
}

/**
 * «Перечень имён» (§3.8 «Люди»): новый человек — первое упоминание ПО ИМЕНИ в главе; абзац с ≥ 3 новыми — перечень.
 * Роли без имён («жили: омани, аппади, хальмони и я») людьми не считаются (#501).
 */
export function namesMetric(paragraphs: string[], allPeople: readonly (readonly string[])[], threshold = 3): NamesMetric {
  const people = namedOnly(allPeople);
  const seen = new Set<number>();
  let flagged = 0;
  let maxNew = 0;
  const examples: NamesMetric["examples"] = [];
  const hasPerson = personCounter(people);
  for (const p of paragraphs) {
    const inParagraph = nameFinder(p);
    const idx: number[] = [];
    people.forEach((aliases, i) => {
      if (seen.has(i)) return;
      if (aliases.some(inParagraph)) {
        seen.add(i);
        idx.push(i);
      }
    });
    // находка Данила 04.12: короткое перечисление внутри фразы («Нас четверо: Валя, старшая, я, Коля, Люба») — слова
    // рассказчика, а не абзац-перечень: его люди дальше уже не новые, но в счёт абзаца не идут (isShortList)
    const listed = new Set<number>();
    if (idx.length >= threshold && !p.includes("\n")) {
      for (const sentence of splitSentences(p)) {
        const inSentence = nameFinder(sentence);
        const here = idx.filter((i) => people[i]!.some(inSentence));
        if (here.length >= threshold && isShortEnumeration(sentence, hasPerson)) for (const i of here) listed.add(i);
      }
    }
    const fresh = idx.filter((i) => !listed.has(i)).map((i) => people[i]![0]!);
    maxNew = Math.max(maxNew, fresh.length);
    if (fresh.length >= threshold) {
      flagged += 1;
      if (examples.length < 3) examples.push({ paragraph: p.slice(0, 220), people: fresh });
    }
  }
  return { paragraphs: paragraphs.length, flagged, share: paragraphs.length ? flagged / paragraphs.length : 0, maxNew, examples };
}

/** Кусок перечисления: короткий (до трёх слов) — «Людмила», «дети», «семья моя». */
const ENUM_ITEM_WORDS = 3;

/**
 * #785 (решение Данила 04.12), F2: короткое перечисление — не абзац-перечень, и с хвостом фразы: «Во-первых, семья моя:
 * Людмила, дети, Ерланчик и Аннушка, на них глянешь — и жить хочется, түсінесің бе?». Чистый перечень — isShortList
 * (#782); иначе — во фразе меньше LIST_LADDER_PEOPLE названных по имени, и все они стоят в одной цепочке коротких кусков
 * через запятую / «и» (не меньше двух кусков с человеком; последний кусок может продолжаться: «…и Тимур уехали в город»).
 * Фраза-рассказ («Марат с Розой уехали к Тимуру в город») — не перечисление: люди в одном длинном куске.
 */
export function isShortEnumeration(sentence: string, hasPerson: (text: string) => number): boolean {
  if (isShortList(sentence, hasPerson)) return true;
  const total = hasPerson(sentence);
  if (total < 2 || total >= LIST_LADDER_PEOPLE) return false;
  const segs = sentence
    .split(/[,;:]\s+|\s[—–]\s|\s+(?:и|да)\s+/u)
    .map((x) => x.trim())
    .filter((x) => /[\p{L}]/u.test(x));
  const words = (x: string) => x.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? [];
  let people = 0;
  let withPerson = 0;
  for (const seg of segs) {
    const n = hasPerson(seg);
    const w = words(seg);
    if (w.length <= ENUM_ITEM_WORDS) {
      people += n;
      if (n) withPerson += 1;
      continue;
    }
    // длинный кусок: продолжение последнего в цепочке человека («Тимур уехали в город») — цепочку закрывает; иначе — рвёт
    if (withPerson >= 1 && n === 1 && hasPerson(w.slice(0, 2).join(" ")) === 1) {
      people += 1;
      withPerson += 1;
    }
    if (people >= total && withPerson >= 2) return true;
    people = 0;
    withPerson = 0;
  }
  return people >= total && withPerson >= 2;
}

/** Сколько людей из списка названо в куске текста — для разбора фразы-перечня (ladder.ts). */
const personCounter = (people: readonly (readonly string[])[]) => (text: string) => {
  const found = nameFinder(text);
  return people.filter((aliases) => aliases.some(found)).length;
};

/**
 * Абзац, где появляются ≥ threshold новых людей, названных по имени, делим МЕЖДУ предложениями: предложение, с которым
 * новых стало бы threshold, начинает новый абзац. Слова не меняются. «Новый» — первое упоминание в этом тексте. Одно
 * предложение с тремя именами так не делится (его не рвём). #501: история с флагом book_assembler — тоже текст для
 * читателя (отклонённую главу он видит историями), поэтому правило §3.8 действует и в ней.
 */
export function splitCrowdedText(text: string, allPeople: readonly (readonly string[])[], threshold = 3): { text: string; split: number } {
  const people = namedOnly(allPeople);
  if (!people.length) return { text, split: 0 };
  const seen = new Set<number>();
  const out: string[] = [];
  let split = 0;
  const hasPerson = personCounter(people);
  for (const p of splitParagraphs(text)) {
    let cur: string[] = [];
    let curNew = 0;
    for (const sentence of splitSentences(p)) {
      const found = nameFinder(sentence);
      const fresh = people.map((aliases, i) => (!seen.has(i) && aliases.some(found) ? i : -1)).filter((i) => i >= 0);
      // короткое перечисление внутри фразы — не перечень (namesMetric): абзац из-за него не делим
      if (fresh.length >= threshold && isShortList(sentence, hasPerson)) {
        cur.push(sentence.trim());
        for (const i of fresh) seen.add(i);
        continue;
      }
      if (cur.length && fresh.length && curNew + fresh.length >= threshold) {
        out.push(cur.join(" "));
        cur = [];
        curNew = 0;
        split += 1;
      }
      cur.push(sentence.trim());
      curNew += fresh.length;
      for (const i of fresh) seen.add(i);
    }
    if (cur.length) out.push(cur.join(" "));
  }
  return split ? { text: out.join("\n\n"), split } : { text, split: 0 };
}

// ---------------- «Голос» ----------------

const STEM = 5;

function lcs(a: string[], b: string[]): number {
  const dp = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j]!, dp[j - 1]!);
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

export interface VoiceMetric {
  sentences: number;
  verbatim: number;
  share: number;
  /** Слов в главе / слов в ответах рассказчика */
  lengthRatio: number;
}

/** Порог «почти дословно» для одного предложения: доля его слов (по основе, по порядку) в одной-двух фразах ответа. */
export const VERBATIM_SENTENCE = 0.75;
/** Короче — не считаем (междометия, «Все целы.»). */
const MIN_SENTENCE_WORDS = 4;

/** «Голос» (§3.5, §3.8): доля предложений главы, почти дословно взятых из ответов рассказчика. */
export function voiceMetric(chapterText: string, answers: string[], stemOf: (token: string) => string = (t) => t.slice(0, STEM)): VoiceMetric {
  // Л2b-2 (#1305): основа слова — по языку главы (lang-rules.ts): у корейского — без частицы и окончания, иначе стиль
  // речи («태어났어요» → «태어났다», решение 25.11) делал бы каждое сказуемое «чужим словом». Без аргумента — 5 букв, как раньше.
  const stemmed = (s: string) => tokens(s).map(stemOf);
  const src = answers.flatMap(splitSentences).map(stemmed);
  const windows = src.flatMap((s, i) => (i + 1 < src.length ? [s, [...s, ...src[i + 1]!]] : [s]));
  const sents = splitParagraphs(chapterText).flatMap(splitSentences).map(stemmed).filter((s) => s.length >= MIN_SENTENCE_WORDS);
  let verbatim = 0;
  for (const s of sents) {
    let best = 0;
    for (const w of windows) {
      if (w.length < s.length * 0.5) continue;
      best = Math.max(best, lcs(s, w) / s.length);
      if (best >= VERBATIM_SENTENCE) break;
    }
    if (best >= VERBATIM_SENTENCE) verbatim += 1;
  }
  const words = (t: string) => tokens(t).length;
  const srcWords = answers.reduce((n, a) => n + words(a), 0);
  return {
    sentences: sents.length,
    verbatim,
    share: sents.length ? verbatim / sents.length : 0,
    lengthRatio: srcWords ? splitParagraphs(chapterText).reduce((n, p) => n + words(p), 0) / srcWords : 0,
  };
}
