// #893 (флаг record_loop): персонализированный вопрос без выдуманных фактов — проверка без ИИ.
//
// Модель вплетает в вопрос детали из сказанного («Каким был дом, в котором вы жили в Алма-Ате?»). Ошибка #893 — деталь
// есть в рассказе, но о другом: дом был в Кызылорде, а Алма-Ата — город переезда. Поэтому мало найти факт где-то в
// ответах: он должен прозвучать вместе с темой вопроса (половина значимых слов вопроса) — в том же предложении
// рассказчика или в следующих за ним, пока не названо другое место (unsupportedFacts).
// Слоты, вопросы банка и имя рассказчика — известное без привязки: факт из них достаточно найти.
//
// Факт — слово с заглавной буквы не в начале предложения (место, имя), число цифрами или словом («в шестидесятом году»,
// «трое детей»). Сравнение по основе слова (ё → е, без дефиса, без окончания) — простое, без зависимостей. Ложные
// срабатывания допустимы: откат к вопросу банка безопасен.
import { deepenTail, isDeepening, type Ask } from "./spine";

export interface FactSources {
  /** Сказанное рассказчиком (ответы, цитата углубления): факт — в одном предложении с темой вопроса */
  said: readonly string[];
  /** Известное без привязки (слоты, вопросы банка, имя рассказчика): факт достаточно найти */
  known: readonly string[];
}

const norm = (w: string) => w.toLowerCase().replace(/ё/g, "е");
const WORD = /[\p{L}\d]+(?:-[\p{L}\d]+)*/gu;

/** «Вы», «Ваш…» с заглавной посреди фразы — вежливость, а не имя. */
const POLITE = /^(вы|вас|вам|вами|ваш\p{L}*)$/u;

/** Слова вопроса, которые темы не задают. */
const STOP = new Set(
  (
    "вы вас вам вами ваш ваша ваше ваши вашей вашего вашему вашим ваших вашу мы нас нам наш он она оно они его ее их ему ей им " +
    "это эта этот эти этого этой том тот та те тех той там туда тут тогда когда как какой какая какое какие каким какой каких " +
    "каком какую кто кого кому что чем чего где куда откуда почему зачем ли же бы был была было были быть есть будет " +
    "который которая которое которые котором которой которых которую еще уже тоже также очень самый самое самая больше всего " +
    "все всех всем свой своя свое свои своих своей себя себе или для про при над под без после перед потом сейчас время " +
    "можете могли могли бы хотите может можно помните помнится запомнилось запомнился запомнилась запомнились вспомнить " +
    "расскажите рассказывали рассказали расскажете подробнее особенно немного год году года годы годах лет"
  ).split(" "),
);
/** Части слов — служебные для темы (вспомнить, рассказ…). */
const STOP_STEM = /^(расска|вспом|помн|запом|назов|подроб)/u;

// ---------------- числа ----------------

const UNITS: [RegExp, number][] = [
  [/^(два|две|двух|двум|двумя|двое|двоих)$/u, 2],
  [/^(три|трех|трем|тремя|трое|троих)$/u, 3],
  [/^(четыре|четырех|четырем|четырьмя|четверо|четверых)$/u, 4],
  [/^(пять|пяти|пятью|пятеро|пятерых)$/u, 5],
  [/^(шесть|шести|шестью|шестеро|шестерых)$/u, 6],
  // «семью» — ещё и «семья»: не число
  [/^(семь|семи|семеро|семерых)$/u, 7],
  [/^(восемь|восьми|восемью)$/u, 8],
  [/^(девять|девяти|девятью)$/u, 9],
  [/^(десять|десяти|десятью)$/u, 10],
];
const TEENS: [RegExp, number][] = [
  [/^одиннадцат/u, 11], [/^двенадцат/u, 12], [/^тринадцат/u, 13], [/^четырнадцат/u, 14], [/^пятнадцат/u, 15],
  [/^шестнадцат/u, 16], [/^семнадцат/u, 17], [/^восемнадцат/u, 18], [/^девятнадцат/u, 19],
];
const TENS: [RegExp, number][] = [
  [/^двадцат/u, 20], [/^тридцат/u, 30], [/^сорок(а|ов|овой|овом|овых|овые|овую|овым)?$/u, 40], [/^(пятьдесят|пятидесят)/u, 50],
  [/^(шестьдесят|шестидесят)/u, 60], [/^(семьдесят|семидесят)/u, 70], [/^(восемьдесят|восьмидесят)/u, 80], [/^девяност/u, 90],
];
/** Единицы порядковые — только после десятков («шестьдесят пятом»). */
const ORD_UNITS: [RegExp, number][] = [
  [/^перв/u, 1], [/^втор/u, 2], [/^трет/u, 3], [/^четверт/u, 4], [/^пят(ый|ого|ом|ому|ой|ая|ую|ые|ых)$/u, 5],
  [/^шест(ой|ого|ом|ому|ая|ую|ые|ых)$/u, 6], [/^седьм/u, 7], [/^восьм(ой|ого|ом|ому|ая|ую|ые|ых)$/u, 8], [/^девят(ый|ого|ом|ому|ая|ую|ые|ых)$/u, 9],
];
const hit = (table: [RegExp, number][], w: string) => table.find(([re]) => re.test(w))?.[1] ?? null;

/** Числа текста (по словам, уже нормализованным) и индексы слов-чисел. «тысяча девятьсот» — без значения (год — по десяткам). */
function numbersOf(words: readonly string[]): { values: number[]; at: Set<number> } {
  const values: number[] = [];
  const at = new Set<number>();
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (/^\d+$/.test(w)) {
      values.push(Number(w));
      at.add(i);
      continue;
    }
    if (/^(тысяч|девятьсот|девятисот|сто)$/u.test(w) || /^тысяч/u.test(w)) {
      if (/^(тысяч|девятьсот|девятисот)/u.test(w)) at.add(i);
      continue;
    }
    const tens = hit(TENS, w);
    if (tens !== null) {
      at.add(i);
      const next = words[i + 1];
      const unit = next ? (hit(UNITS, next) ?? hit(ORD_UNITS, next)) : null;
      if (unit !== null && unit < 10) {
        values.push(tens + unit);
        at.add(i + 1);
        i++;
      } else values.push(tens);
      continue;
    }
    const v = hit(TEENS, w) ?? hit(UNITS, w);
    if (v !== null) {
      values.push(v);
      at.add(i);
    }
  }
  return { values, at };
}
/** Год 1960 совпадает и с «шестидесятым» (60), и с 1960. */
const numberKeys = (n: number) => (n >= 1000 ? [n, n % 100] : [n]);

// ---------------- основы ----------------

/** Основа имени или места: без дефиса и окончания («Кызылорде» → «кызылор», «Алма-Ату» → «алмаа»). */
function nameStem(w: string): string {
  const t = norm(w).replace(/-/g, "");
  const n = t.length <= 4 ? Math.max(3, t.length - 1) : t.length === 5 ? 4 : t.length - 2;
  return t.slice(0, Math.min(n, t.length));
}
/** Основа слова темы («дома» → «дом», «переехали» → «перее»). */
const topicStem = (w: string) => w.slice(0, Math.max(3, Math.min(5, w.length - 2)));

const stemIn = (stem: string, token: string) => token.startsWith(stem);
/** Имя или место в слове текста: по основе в обе стороны («Алма-Ату» ↔ «Алма-Ате»); слова короче 3 букв («а», «в») — нет. */
const nameIn = (fact: string, token: string) => {
  const t = token.replace(/-/g, "");
  if (t.length < 3) return false;
  return stemIn(nameStem(fact), t) || stemIn(nameStem(token), norm(fact).replace(/-/g, ""));
};

interface Sentence {
  words: string[];
  numbers: Set<number>;
  /** Слова с заглавной не в начале предложения — имена и места этого предложения */
  names: string[];
}
function sentencesOf(text: string): Sentence[] {
  return text
    .split(/(?<=[.!?…;])\s+|\n+/u)
    .map((s) => {
      const raw = s.match(WORD) ?? [];
      const words = raw.map(norm);
      const names = raw.filter((w, i) => i > 0 && /^\p{Lu}/u.test(w) && !POLITE.test(norm(w)));
      return { words, numbers: new Set(numbersOf(words).values.flatMap(numberKeys)), names };
    })
    .filter((s) => s.words.length > 0);
}

export interface QuestionFact {
  kind: "name" | "number";
  /** Слово с заглавной (как в вопросе) или значение числа */
  value: string;
}

/** Факты вопроса и слова его темы (основы значимых слов, кроме фактов). */
export function questionFacts(text: string): { facts: QuestionFact[]; topic: string[] } {
  const facts: QuestionFact[] = [];
  const topic = new Set<string>();
  for (const sentence of text.replace(/\s+/g, " ").split(/(?<=[.!?…:;«"(—])\s*/u)) {
    const raw = [...sentence.matchAll(WORD)].map((m) => m[0]);
    const words = raw.map(norm);
    const nums = numbersOf(words);
    for (const v of nums.values) facts.push({ kind: "number", value: String(v) });
    raw.forEach((w, i) => {
      if (nums.at.has(i)) return;
      const lw = words[i]!;
      // с заглавной не в начале предложения — имя или место
      if (i > 0 && /^\p{Lu}/u.test(w) && !POLITE.test(lw)) {
        facts.push({ kind: "name", value: w });
        return;
      }
      if (lw.length < 3 || STOP.has(lw) || STOP_STEM.test(lw) || /^\d/.test(lw)) return;
      topic.add(topicStem(lw));
    });
  }
  return { facts, topic: [...topic] };
}

/**
 * Сколько фактов вопроса без опоры: не найдены в известном и не прозвучали ни в одном предложении рассказчика вместе
 * с темой вопроса (не меньше половины её слов). 0 — вопрос можно задавать.
 */
export function unsupportedFacts(question: string, sources: FactSources): number {
  const { facts, topic } = questionFacts(question);
  if (facts.length === 0) return 0;
  const known = sources.known.flatMap(sentencesOf);
  const said = sources.said.map(sentencesOf);
  const need = Math.ceil(topic.length / 2);
  const has = (s: Sentence, f: QuestionFact) =>
    f.kind === "number" ? numberKeys(Number(f.value)).some((k) => s.numbers.has(k)) : s.words.some((t) => nameIn(f.value, t));
  /** Другое имя или число в предложении — там уже речь о другом месте или времени */
  const other = (s: Sentence, f: QuestionFact) =>
    f.kind === "number" ? [...s.numbers].some((k) => !numberKeys(Number(f.value)).includes(k)) : s.names.some((n) => !nameIn(f.value, norm(n)));
  /**
   * Где прозвучал факт: его предложение и до двух следующих, пока в следующем нет другого места / имени (у числа —
   * другого числа). Место открывает рассказ о себе, а не о том, что было до него: «Детство прошло в Кызылорде. Дом был
   * саманный.» — дом в Кызылорде; «Дом был саманный. Потом переехали в Алма-Ату.» — дом не в Алма-Ате.
   */
  const around = (text: Sentence[], i: number, f: QuestionFact): string[] => {
    const words = [...text[i]!.words];
    for (let j = i + 1; j <= i + 2 && j < text.length && !other(text[j]!, f) && !has(text[j]!, f); j++) words.push(...text[j]!.words);
    return words;
  };
  const topicHits = (words: readonly string[]) => topic.filter((stem) => words.some((t) => stemIn(stem, t) || (t.length >= 3 && stem.startsWith(t)))).length;
  let bad = 0;
  for (const f of facts) {
    if (known.some((s) => has(s, f))) continue;
    if (said.some((text) => text.some((s, i) => has(s, f) && topicHits(around(text, i, f)) >= need))) continue;
    bad++;
  }
  return bad;
}

/**
 * Формулировка модели для этого вопроса выдумывает факты (у углубления проверяем только вопрос после цитаты — цитату
 * собирает код). null / пустой текст — проверять нечего.
 */
export function inventsFacts(ask: Ask, modelText: string | null | undefined, sources: FactSources): boolean {
  const text = isDeepening(ask) ? deepenTail(modelText) : (modelText ?? "").trim();
  if (!text) return false;
  return unsupportedFacts(text, sources) > 0;
}

/** Псевдоним семьи для лога: короткий хэш id (FNV-1a), без самого id. */
export function familyAlias(familyId: string | null | undefined): string {
  if (!familyId) return "—";
  let h = 0x811c9dc5;
  for (let i = 0; i < familyId.length; i++) {
    h ^= familyId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `f${(h >>> 0).toString(36)}`;
}
