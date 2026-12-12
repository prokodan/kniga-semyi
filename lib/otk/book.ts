// ОТК, уровень книги (docs/v2/QUALITY_OTK.md §5; BOOK_ASSEMBLER §3.7–3.8, #548): оценщик ВСЕЙ книги.
//   • читается ли как одна книга — рубрика 1–5 отдельной моделью (шаг judge, prompts/judge-book.md);
//   • связки между главами без новых фактов — кодом, СВОЕЙ проверкой (не той, что пропускала связку при сборке);
//   • противоречия найдены — посев: год события сдвигаем в другой главе и смотрим, поймала ли сверка;
//   • вставки дословны — фразы «Наказа внукам» стоят в рассказах знак в знак, слова вставки стоят в тексте книги.
// Чистые функции (кроме judgeBook) без базы: их зовут eval (eval/otk/run.ts) и «Паспорт книги» в /admin/chapters.
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput } from "@/lib/ai/types";
import { fold, splitSentences, tokens } from "@/lib/book/assemble/metrics";
import type { BookLevel } from "@/lib/book/level";
import { isVerbatim } from "@/lib/book/level/behest";
import { factConflicts, type ConflictStory } from "@/lib/book/level/conflicts";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import type { OtkBook } from "./result";

type Ai = Pick<AiRouter, "run">;
type RunOpts = Parameters<AiRouter["run"]>[2];

// ---------------- связки без новых фактов ----------------

const stem = (w: string) => fold(w).slice(0, 5);

/**
 * Что в связке новое относительно сказанного в двух главах: числа и годы цифрами, имена и места (слово с заглавной не
 * в начале фразы). Независимая сверка: checkLink сборщика проверяет больше (слова, лицо, длину) — здесь только факты.
 */
export function linkNewFacts(link: string, sources: string): string[] {
  const known = new Set(tokens(sources).map((t) => t.slice(0, 5)));
  const digits = new Set(sources.match(/\d+/g) ?? []);
  const out: string[] = [];
  for (const d of link.match(/\d+/g) ?? []) if (!digits.has(d)) out.push(d);
  for (const sentence of splitSentences(link)) {
    const words = sentence.match(/[\p{L}]+/gu) ?? [];
    words.forEach((w, i) => {
      if (i === 0 || w.length < 3 || !/^\p{Lu}/u.test(w)) return;
      if (!known.has(stem(w))) out.push(w);
    });
  }
  return [...new Set(out)];
}

export interface LinkToCheck {
  block: LifeBlock;
  /** Показанная связка; null — главы без связки (нарушить нечего) */
  link: string | null;
  /** Слова рассказчика в двух главах и тексты обеих глав */
  sources: string;
  /** Q3 (#1162): текст главы, перед которой стоит связка — для проверки «повторяет начало главы»; нет — не проверяем */
  chapterText?: string;
}

/**
 * Q3 (#1162): связка повторяет начало своей главы — с первой фразой главы у неё общий кусок от четырёх слов подряд или
 * почти вся связка (≥ 60 % слов от четырёх букв, их ≥ 3) — слова первой фразы. Своя сверка, не checkLink сборщика.
 */
export function linkEchoesChapter(link: string, chapterText: string): boolean {
  const firstSentence = splitSentences(chapterText.split(/\n{2,}/).map((p) => p.trim()).find((p) => p && !/^#{1,6}\s/.test(p)) ?? "")[0] ?? "";
  if (!firstSentence) return false;
  const a = tokens(link).map((t) => t.slice(0, 5));
  const b = ` ${tokens(firstSentence).map((t) => t.slice(0, 5)).join(" ")} `;
  for (let i = 0; i + 4 <= a.length; i++) if (b.includes(` ${a.slice(i, i + 4).join(" ")} `)) return true;
  const long = [...new Set(a.filter((t) => t.length >= 4))];
  const shared = long.filter((t) => b.includes(` ${t}`));
  return shared.length >= 3 && shared.length / long.length >= 0.6;
}

/** Q3 (#1162): связка объявляет тему голосом ведущего: «Теперь про…», «А дальше у меня про…», «Расскажу о…». */
export const linkSoundsLikeHost = (link: string) =>
  /(?<![\p{L}])(?:теперь|дальше|далее)\s+(?:[\p{L}]+\s+){0,2}(?:про|о|об|обо)\s|(?<![\p{L}])(?:расскажу|перейд[её]м|поговорим)(?![\p{L}])|^что\s+касается\s/iu.test(fold(link));

export function linksCheck(links: readonly LinkToCheck[]): OtkBook["links"] {
  const violations: string[] = [];
  const echo: string[] = [];
  const host: string[] = [];
  for (const l of links) {
    if (!l.link) continue;
    const extra = linkNewFacts(l.link, l.sources);
    if (extra.length) violations.push(`${l.block}: ${extra.slice(0, 5).join(", ")}`);
    if (l.chapterText !== undefined && linkEchoesChapter(l.link, l.chapterText)) echo.push(l.block);
    if (linkSoundsLikeHost(l.link)) host.push(l.block);
  }
  return { total: links.length, made: links.filter((l) => l.link).length, violations, echo, host };
}

// ---------------- противоречия: посев ----------------

/** Слова даты: факт из одних таких слов («летом 1958 года», «январь 1951 года») — дата, а не событие; сеять нечего. */
const DATE_WORD = /^(январ|феврал|март|апрел|ма[йяе]|июн|июл|август|сентябр|октябр|ноябр|декабр|весн|лет[оа]|осен|зим|год|нача|конц|серед|десят|двадцат|тридцат|сорок|пятидесят|шестидесят|семидесят|восьмидесят|девяност|нулев)/;
/** Факт называет событие: есть хотя бы одно слово от четырёх букв, которое не про дату. */
export const isEvent = (value: string) => tokens(value).some((t) => t.length >= 4 && !/^\d+$/.test(t) && !DATE_WORD.test(t));

/** Сколько посевов на книгу: по одному событию из первых разделов, где есть факт с годом. */
export const CONFLICT_SEEDS = 3;
/** На сколько сдвигаем год посева (сверка событий ловит любой сдвиг; людей с годом — только 1–2). */
const SEED_SHIFT = 3;

/**
 * Посев противоречия: берём факт-событие с годом и кладём его же с другим годом в историю ДРУГОГО раздела. Сверка
 * (factConflicts) должна показать пару с посеянной историей. Доля найденных — насколько правило «то же событие, разные
 * годы» ловит то, для чего написано; сама книга при этом не меняется.
 */
export function seededConflicts(stories: readonly ConflictStory[], seeds = CONFLICT_SEEDS): { seeded: number; seededFound: number; missed: string[] } {
  const own = stories.filter((s): s is ConflictStory & { block: LifeBlock } => !!s.block);
  const picked: { story: ConflictStory & { block: LifeBlock }; fact: ConflictStory["facts"][number] }[] = [];
  const usedBlocks = new Set<LifeBlock>();
  for (const s of own) {
    if (picked.length >= seeds || usedBlocks.has(s.block)) continue;
    const fact = (s.facts ?? []).find((f) => (f.type === "event" || f.type === "date") && typeof f.year === "number" && f.year >= 1800 && f.year <= 2100 && isEvent(f.value ?? ""));
    if (!fact) continue;
    picked.push({ story: s, fact });
    usedBlocks.add(s.block);
  }
  let found = 0;
  const missed: string[] = [];
  picked.forEach((p, i) => {
    const other = LIFE_BLOCKS.find((b) => b !== p.story.block)!;
    const seed: ConflictStory = { id: `otk-seed-${i}`, block: other, title: "посев ОТК", facts: [{ ...p.fact, year: (p.fact.year as number) + SEED_SHIFT }] };
    const hit = factConflicts([...own, seed], 500).some((c) => c.a.storyId === seed.id || c.b.storyId === seed.id);
    if (hit) found += 1;
    else missed.push(p.fact.value.trim().slice(0, 80));
  });
  return { seeded: picked.length, seededFound: found, missed };
}

// ---------------- вставки дословны ----------------

const squash = (s: string) => fold(s).replace(/\s+/g, " ");

export function insertsCheck(level: Pick<BookLevel, "words" | "behest">, o: { bookText: string; legacyTexts: readonly string[] }): OtkBook["inserts"] & { notVerbatim: string[] } {
  const legacy = o.legacyTexts.join("\n\n");
  const notVerbatim = level.behest.filter((p) => !isVerbatim(p.text, legacy)).map((p) => p.text.slice(0, 80));
  // только буквы и цифры: «шеше», шеше — и (шеше) — одно слово
  const text = ` ${squash(o.bookText).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  // слово вставки стоит в тексте книги (в любой форме: сверяем начало слова — «кукси» ← «куксу»)
  const inText = (word: string) => {
    const w = squash(word).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const head = w.length > 4 ? w.slice(0, w.length - 1) : w;
    return text.includes(` ${head}`);
  };
  const missingInText = level.words.words.filter((w) => !inText(w.word)).map((w) => w.word);
  return {
    behest: level.behest.length,
    behestVerbatim: level.behest.length - notVerbatim.length,
    words: level.words.words.length,
    wordsInText: level.words.words.length - missingInText.length,
    missingWords: level.words.missing.length,
    notVerbatim: [...notVerbatim, ...missingInText],
  };
}

// ---------------- читается как книга ----------------

export interface BookChapterText {
  block: LifeBlock;
  title: string;
  /** Связка перед главой (пусто — нет) */
  link: string;
  text: string;
  /** Раздел показан главой (true) или рассказами (false) */
  assembled: boolean;
}

/** Не больше стольких знаков главы уходит судье книги: ему важны ход и стыки, а не каждая фраза. */
const BOOK_CHAPTER_CHARS = 5000;

export function bookInput(chapters: readonly BookChapterText[]): AiInput<"judge"> {
  return {
    storytellerName: "",
    manner: "",
    chapters: [],
    book: {
      chapters: chapters.slice(0, 8).map((c) => ({
        id: c.block,
        title: c.title,
        link: c.link,
        // длинную главу режем посередине: начало и конец — там стыки с соседними главами
        text: c.text.length > BOOK_CHAPTER_CHARS ? `${c.text.slice(0, BOOK_CHAPTER_CHARS * 0.6)}\n\n[…]\n\n${c.text.slice(-BOOK_CHAPTER_CHARS * 0.4)}` : c.text,
        assembled: c.assembled,
      })),
    },
  };
}

/** Оценка «читается как одна книга»; null — судья не дал оценку (сбой — вызывающий пишет в ошибки, книгу это не роняет). */
export async function judgeBook(ai: Ai, chapters: readonly BookChapterText[], opts?: RunOpts): Promise<NonNullable<OtkBook["readable"]> | null> {
  if (chapters.length < 2) return null; // одна глава — не книга: оценивать «сквозной ход» не на чем
  const b = (await ai.run("judge", bookInput(chapters), opts)).book;
  if (!b) return null;
  return { thread: b.thread, transitions: b.transitions, repeats: b.repeats, voice: b.voice, avg: (b.thread + b.transitions + b.repeats + b.voice) / 4, comment: b.comment };
}
