// Чат D (#850, флаг chapter_polish): «литературная запись» главы — строго по фактам, свободно по форме.
//
// Глава, которую сборщик показывает главой, — склейка надиктованного: «А…», «Ну…», повторы, разорванные перечни. Шаг ИИ
// polish (prompts/polish.md) переписывает её письменной речью; ответ НЕ принимается на слово:
//   1) проверки кодом (checkPolish): каждое число и дата, каждое имя собственное, каждая «цитата» — из исходной главы;
//      длина 70–105 % исходной; подзаголовки и лесенка предков — те же; слова семьи на месте; рассказ от первого лица;
//   2) судья фактов — шаг judge с полем `polish` (prompts/judge-polish.md), другая модель (avoidModels): 0 расхождений.
// W2: источник фактов — исходные рассказы главы (stories text_ru раздела + перенесённые куски), не только собранная глава:
// сборщик мог исказить рассказ («Папа строгий… Вставал рано» → «А папа ранний был»), и запись, вернувшая слова рассказа, —
// исправление, а не «новый факт». Код и судья сверяют с главой И с рассказами; исправления — в checks («запись исправила
// расхождение с рассказом: …»).
// Что-то не прошло — остаётся исходная глава, причина — в checks. Исходная глава хранится всегда (scores.polish.source):
// откат и сравнение. Без базы и server-only: сервер (job.ts) и eval (eval/otk/run.ts) зовут одно и то же.
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import type { BookChapter } from "@/lib/types";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { JudgeUnratedError } from "./chapter";
import { readerText, type ChapterCaption, type ChapterParagraph, type Composed } from "./checks";
import { fold, tokens } from "./metrics";
import { chapterTitle, familyVocabulary, sourceTitle, familyWordsIn, type ChapterSource } from "./source";

type Ai = Pick<AiRouter, "run"> & Partial<Pick<AiRouter, "runWithMeta">>;
type RunOpts = Parameters<AiRouter["run"]>[2];

/** Пороги — в спецификации ОТК (lib/otk/spec.ts), здесь только имена. */
export const POLISH_LENGTH_MIN: number = OTK_THRESHOLDS.polish.lengthMin;
export const POLISH_LENGTH_MAX: number = OTK_THRESHOLDS.polish.lengthMax;

/** Правила проверки кодом — имя в причине отказа. */
export type PolishRule = "empty" | "numbers" | "names" | "quotes" | "length" | "ladder" | "captions" | "words" | "person" | "judge";

export interface PolishIssue {
  rule: PolishRule;
  detail: string;
}

/** Глава так, как её хранит book_chapters и читает читатель: абзацы, подзаголовки по номеру абзаца. */
export type ChapterBody = Pick<Composed, "paragraphs" | "captions">;

export interface PolishFacts {
  issues: NonNullable<AiOutput<"judge">["polish"]>["issues"];
  comment: string;
  model: string;
  /** W2: где запись исправила главу в сторону рассказа (судья — `restored`, код — расхождение судьи с опорой в рассказе) */
  restored?: string[];
}

/** Источник записи: глава собрана из этих рассказов (W2) — их тексты сверяются вместе с главой. */
export type PolishSource = Pick<ChapterSource, "block" | "storytellerName" | "gender" | "entities"> & Partial<Pick<ChapterSource, "stories">>;

/** Тексты исходных рассказов главы: истории раздела и перенесённые куски (SourceStory.text — то, из чего собрана глава). */
export const storyTexts = (src: Partial<Pick<ChapterSource, "stories">>): string[] => (src.stories ?? []).map((s) => s.text.trim()).filter(Boolean);

export interface PolishOutcome {
  /** true — запись прошла все проверки и заменяет главу */
  applied: boolean;
  /** Отредактированная глава (кандидат — даже если не применена: для сравнения в eval и в /admin/chapters) */
  polished: (ChapterBody & { text: string }) | null;
  issues: PolishIssue[];
  /** Слов записи / слов исходной главы */
  lengthRatio: number | null;
  facts: PolishFacts | null;
  /** Модель редактуры (без « (кэш)») */
  model: string;
  /** W2: исправления главы в сторону рассказа (числа и имена кодом, места — судьёй) — в checks */
  restored?: string[];
}

// ---------------- разметка ----------------

/** Текст главы в разметке readerText → абзацы и подзаголовки. Подзаголовок берёт пункт костяка у исходного с тем же текстом. */
export function parseBody(text: string, known: readonly ChapterCaption[] = []): ChapterBody & { text: string } {
  const paragraphs: ChapterParagraph[] = [];
  const captions: ChapterCaption[] = [];
  let pending: string | null = null;
  for (const raw of text.replace(/\r/g, "").split(/\n{2,}/)) {
    const block = raw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n");
    if (!block) continue;
    const head = /^#{1,6}\s+(.+)$/.exec(block.split("\n")[0]!);
    if (head) {
      pending = head[1]!.trim();
      const rest = block.split("\n").slice(1).join("\n").trim();
      if (!rest) continue;
      paragraphs.push({ text: rest, ladder: rest.includes("\n"), stories: [] });
    } else paragraphs.push({ text: block, ladder: block.includes("\n"), stories: [] });
    if (pending !== null) {
      captions.push({ paragraph: paragraphs.length - 1, text: pending, item: known.find((c) => c.text === pending)?.item ?? "" });
      pending = null;
    }
  }
  return { paragraphs, captions, text: paragraphs.map((p) => p.text).join("\n\n") };
}

// ---------------- вход шага ----------------

/** Вход шага polish: глава так, как её читает читатель, слова семьи и написание имён из словаря семьи. */
export function polishInput(src: Pick<ChapterSource, "block" | "storytellerName" | "gender" | "entities"> & Partial<Pick<ChapterSource, "title">>, chapter: ChapterBody, retryNote?: string): AiInput<"polish"> {
  const text = readerText(chapter);
  const words = [...familyWordsIn(text, familyVocabulary(src)).values()].slice(0, 120);
  const spellings = [...new Set(src.entities.filter((e) => e.kind === "person" || e.kind === "place").map((e) => e.name_ru.trim()).filter((n) => n && namesIn(n).some((w) => fold(text).includes(fold(w)))))].slice(0, 80);
  return {
    storytellerName: src.storytellerName,
    gender: src.gender,
    block: src.block,
    chapterTitle: sourceTitle(src),
    text,
    ...(words.length ? { familyWords: words } : {}),
    ...(spellings.length ? { spellings } : {}),
    ...(retryNote?.trim() ? { retry_note: retryNote.trim().slice(0, 1500) } : {}),
  };
}

/** Замечание к повтору: причины отказа прошлой попытки — по строке, как их понял код и судья фактов. */
export function polishRetryNote(issues: readonly PolishIssue[]): string {
  return issues
    .slice(0, 10)
    .map((i) => `• ${i.detail}`)
    .join("\n")
    .slice(0, 1500);
}

// ---------------- проверки кодом ----------------

/** Количественные числительные и порядковые — по основе (падеж меняться может, число — нет). «Один» не считаем: это и «один раз». */
const NUMERAL_BASES = [
  "дв", "тр", "четыр", "пят", "шест", "сем", "восем", "девят", "десят", "одиннадцат", "двенадцат", "тринадцат", "четырнадцат",
  "пятнадцат", "шестнадцат", "семнадцат", "восемнадцат", "девятнадцат", "двадцат", "тридцат", "сорок", "пятьдесят", "шестьдесят",
  "семьдесят", "восемьдесят", "девяност", "сто", "двест", "трист", "четырест", "пятьсот", "шестьсот", "семьсот", "восемьсот",
  "девятьсот", "тысяч", "миллион", "полтор", "перв", "втор", "трет", "четверт", "шест", "седьм", "восьм", "девят", "сотн", "сороков", "пятидесят",
  "шестидесят", "семидесят", "восьмидесят", "девяност",
];
const NUMERAL_ENDINGS = ["", "а", "е", "и", "у", "ь", "я", "ю", "ью", "ем", "ём", "ём", "ой", "ый", "ий", "ая", "ое", "ые", "ого", "ому", "ым", "ом", "ую", "ых", "ыми", "ух", "ум", "умя", "ое", "оих", "оим", "ох", "ёх", "ех", "емя", "ьмя", "еро", "ерых", "ерым", "ери", "ам", "ами", "ах", "ью", "ьдесят"];
const NUMERAL_WORDS = new Map<string, string>();
for (const b of NUMERAL_BASES) for (const e of b === "сто" ? ["", "а"] : NUMERAL_ENDINGS) if (!NUMERAL_WORDS.has(fold(b + e))) NUMERAL_WORDS.set(fold(b + e), fold(b));
// совпали с числительным по форме, а значат другое (или почти всегда другое): «семью» — и «7», и «семья»
for (const w of ["семью", "семя", "шест", "втор", "тру", "тре", "двой", "трой"]) NUMERAL_WORDS.delete(w);

/** Числа текста: цифры как написаны и числительные по основе. */
export function numbersIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of text.matchAll(/\d+/g)) out.add(m[0]);
  for (const t of tokens(text)) {
    const base = NUMERAL_WORDS.get(t);
    if (base) out.add(`#${base}`);
  }
  return out;
}

/** Слова с заглавной не в начале предложения (имена собственные) — как написаны. */
function capitalsIn(text: string): { word: string; first: boolean }[] {
  const out: { word: string; first: boolean }[] = [];
  for (const m of text.matchAll(/[\p{L}][\p{L}\p{M}'-]*/gu)) {
    if (!/^\p{Lu}/u.test(m[0])) continue;
    let i = m.index;
    let line = false;
    while (i > 0 && /[\s«"„“(—–-]/.test(text[i - 1]!)) {
      if (text[i - 1] === "\n") line = true;
      i -= 1;
    }
    const before = i > 0 ? text[i - 1]! : "";
    out.push({ word: m[0], first: i === 0 || line || /[.!?…:#]/.test(before) });
  }
  return out;
}

const namesIn = (s: string) => s.match(/[\p{L}][\p{L}\p{M}'-]*/gu) ?? [];

/** Одно и то же слово имени в разных падежах: основа без двух последних букв (у коротких — без одной). */
export function sameName(a: string, b: string): boolean {
  const x = fold(a);
  const y = fold(b);
  if (x === y) return true;
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  const stem = short.length <= 3 ? short : short.slice(0, Math.max(3, short.length - 2));
  return long.startsWith(stem) && long.length - stem.length <= 4;
}

const quoteRe = /«([^«»]{2,})»|„([^„“]{2,})“|"([^"]{2,})"/gu;

/** Подряд ли идут слова цитаты в тексте (знаки препинания и регистр — не важны). */
function inOrder(needle: string[], hay: string[]): boolean {
  if (!needle.length) return true;
  for (let i = 0; i + needle.length <= hay.length; i++) if (needle.every((w, j) => hay[i + j] === w)) return true;
  return false;
}

const FIRST_PERSON = /(^|[^\p{L}])(я|мне|меня|мной|мною|мой|моя|моё|мое|мои|моего|моей|моих|моему|мы|нас|нам|нами|наш|наша|наше|наши|нашего|нашей|наших)(?![\p{L}])/iu;

/**
 * Проверки записи кодом, без ИИ. `extraNames` — написания из словаря семьи (единственная разрешённая правка имени).
 * Пустой список — запись прошла (судья фактов — отдельным шагом).
 */
export function checkPolish(original: ChapterBody, polished: ChapterBody & { text: string }, o: { familyWords?: readonly string[]; extraNames?: readonly string[]; stories?: readonly string[] } = {}): { issues: PolishIssue[]; lengthRatio: number | null; restored: string[] } {
  const issues: PolishIssue[] = [];
  const restored: string[] = [];
  const before = readerText(original);
  const after = readerText(polished);
  if (!polished.paragraphs.length || !tokens(after).length) return { issues: [{ rule: "empty", detail: "пустой ответ" }], lengthRatio: null, restored };
  // W2: исходные рассказы главы — тоже опора фактов (сборщик мог потерять или исказить число, имя, цитату)
  const told = (o.stories ?? []).join("\n\n");

  // числа и даты
  const nums = numbersIn(before);
  const toldNums = numbersIn(told);
  const freshNums = [...numbersIn(after)].filter((n) => !nums.has(n));
  const newNums = freshNums.filter((n) => !toldNums.has(n));
  const shown = (xs: string[]) => xs.map((n) => n.replace(/^#/, "")).slice(0, 6).join(", ");
  if (newNums.length) issues.push({ rule: "numbers", detail: `чисел и дат нет ни в исходной главе, ни в рассказах: ${shown(newNums)}` });
  const backNums = freshNums.filter((n) => toldNums.has(n));
  if (backNums.length) restored.push(`числа из рассказа, которых не было в главе: ${shown(backNums)}`);

  // имена собственные: слово с заглавной не в начале фразы — из исходной главы, рассказов (или написание из словаря семьи)
  const toldNames = [...capitalsIn(told).map((c) => c.word), ...namesIn(told).filter((w) => /^\p{Lu}/u.test(w))];
  const known = [...capitalsIn(before).map((c) => c.word), ...(o.extraNames ?? []).flatMap(namesIn), ...namesIn(before).filter((w) => /^\p{Lu}/u.test(w))];
  const afterCaps = capitalsIn(after);
  const midNames = new Set(afterCaps.filter((c) => !c.first).map((c) => fold(c.word)));
  const newNames = [
    ...new Set(
      afterCaps
        // в начале фразы заглавная ничего не значит — проверяем, только если то же слово стоит с заглавной и внутри фразы
        .filter((c) => !c.first || midNames.has(fold(c.word)))
        .map((c) => c.word)
        .filter((w) => !known.some((k) => sameName(k, w))),
    ),
  ];
  const strangers = newNames.filter((w) => !toldNames.some((k) => sameName(k, w)));
  if (strangers.length) issues.push({ rule: "names", detail: `имён и названий нет ни в исходной главе, ни в рассказах: ${strangers.slice(0, 6).join(", ")}` });
  const backNames = newNames.filter((w) => !strangers.includes(w));
  if (backNames.length) restored.push(`имена из рассказа, которых не было в главе: ${backNames.slice(0, 6).join(", ")}`);

  // «цитаты» — дословно (из главы или из рассказа)
  const hay = tokens(before);
  const toldHay = (o.stories ?? []).map((t) => tokens(t));
  const badQuotes = [...after.matchAll(quoteRe)].map((m) => (m[1] ?? m[2] ?? m[3] ?? "").trim()).filter((q) => !inOrder(tokens(q), hay) && !toldHay.some((h) => inOrder(tokens(q), h)));
  if (badQuotes.length) issues.push({ rule: "quotes", detail: `цитаты не дословно: ${badQuotes.slice(0, 3).map((q) => `«${q.slice(0, 80)}»`).join("; ")}` });

  // длина
  const lengthRatio = tokens(after).length / Math.max(1, tokens(before).length);
  if (lengthRatio < POLISH_LENGTH_MIN || lengthRatio > POLISH_LENGTH_MAX) issues.push({ rule: "length", detail: `длина ${Math.round(lengthRatio * 100)} % исходной (можно ${Math.round(POLISH_LENGTH_MIN * 100)}–${Math.round(POLISH_LENGTH_MAX * 100)} %)` });

  // лесенка предков — без изменений
  const norm = (p: string) => p.split("\n").map((l) => l.trim().replace(/\s+/g, " ")).join("\n");
  const ladders = new Set(polished.paragraphs.filter((p) => p.ladder).map((p) => norm(p.text)));
  const lostLadders = original.paragraphs.filter((p) => p.ladder && !ladders.has(norm(p.text)));
  if (lostLadders.length) issues.push({ rule: "ladder", detail: `лесенка предков изменена: «${lostLadders[0]!.text.split("\n")[0]!.slice(0, 60)}…»` });

  // подзаголовки — только исходные
  const caps = new Set(original.captions.map((c) => c.text.trim()));
  const newCaps = polished.captions.filter((c) => !caps.has(c.text.trim()));
  if (newCaps.length) issues.push({ rule: "captions", detail: `новые подзаголовки: ${newCaps.map((c) => `«${c.text}»`).slice(0, 3).join(", ")}` });

  // слова семьи и родства — на месте
  if (o.familyWords?.length) {
    const had = familyWordsIn(before, o.familyWords);
    const has = familyWordsIn(after, o.familyWords);
    const lost = [...had].filter(([k]) => !has.has(k)).map(([, w]) => w);
    if (lost.length) issues.push({ rule: "words", detail: `пропали слова семьи: ${lost.slice(0, 6).join(", ")}` });
  }

  // первое лицо
  if (FIRST_PERSON.test(before) && !FIRST_PERSON.test(after)) issues.push({ rule: "person", detail: "в записи нет первого лица рассказчика" });

  return { issues, lengthRatio, restored };
}

// ---------------- W2: опора в рассказе ----------------

/** Служебные слова, которые не несут факта: опору ищем только для содержательных. */
const NO_FACT = new Set("был была было были быть есть это этот эта эти тот того тому так такой такая там тут здесь всё все всех весь вся очень тоже также только даже уже ещё еще потом тогда когда если чтобы хотя пока него неё нее него них ним ней наш наша наше наши свой своя своё свои меня мне мной нас нам нами".split(" "));

/** Основа слова для сверки с рассказом: падеж и время меняются, основа — нет. */
const stem = (t: string) => (t.length <= 4 ? t : t.slice(0, 5));

/**
 * W2: держится ли цитата записи на рассказе — каждое содержательное слово (3+ букв, не служебное) есть в одном месте
 * рассказа: в одном предложении или в двух соседних (опора не собирается по словам из разных концов рассказа —
 * «мама погибла» не держится на «отец погиб… мама работала» из разных фраз).
 */
export function supportedByStory(quote: string, stories: readonly string[]): string | null {
  const words = [...new Set(tokens(quote).filter((t) => t.length >= 3 && !/^\d+$/.test(t) && !NO_FACT.has(t)).map(stem))];
  const nums = [...numbersIn(quote)];
  if (!words.length && !nums.length) return null;
  for (const story of stories) {
    const sentences = story.split(/(?<=[.!?…])\s+|\n+/).map((x) => x.trim()).filter(Boolean);
    for (let i = 0; i < sentences.length; i++) {
      const place = sentences.slice(i, i + 2).join(" ");
      const stems = new Set(tokens(place).map(stem));
      const have = numbersIn(place);
      if (words.every((w) => stems.has(w)) && nums.every((n) => have.has(n))) return place.slice(0, 160);
    }
  }
  return null;
}

/**
 * W2: ответ судьи → расхождения и исправления. `restored` судьи — исправления; «добавлено / изменено / придумано», у которых
 * цитата записи держится на рассказе (supportedByStory), — тоже исправления, а не «новый факт»: судья мог сверить только
 * с главой. «Потеряно» и «не от первого лица» — как сказал судья.
 */
export function reconcileFacts(out: NonNullable<AiOutput<"judge">["polish"]>, stories: readonly string[]): Pick<PolishFacts, "issues" | "restored"> {
  const restored = (out.restored ?? []).map((r) => restoredLine(r.original, r.polished, r.detail));
  const issues: PolishFacts["issues"] = [];
  for (const x of out.issues) {
    const told = stories.length && x.polished.trim() && (x.kind === "added" || x.kind === "changed" || x.kind === "invented") ? supportedByStory(x.polished, stories) : null;
    if (told) restored.push(restoredLine(x.original, x.polished, `есть в рассказе: «${told.slice(0, 100)}»`));
    else issues.push(x);
  }
  return { issues, restored };
}

const restoredLine = (original: string, polished: string, detail: string) =>
  `${original.trim() ? `«${original.trim().slice(0, 80)}» → ` : ""}«${polished.trim().slice(0, 80)}»${detail.trim() ? ` (${detail.trim().slice(0, 120)})` : ""}`;

/** Строка отчёта checks: где запись исправила главу в сторону рассказа (пусто — исправлений нет). */
export const restoredReport = (restored: readonly string[] | undefined) =>
  restored?.length ? `запись исправила расхождение с рассказом: ${restored.join("; ")}`.slice(0, 500) : "";

// ---------------- шаги ИИ ----------------

const BAD_FORMAT = /неверный формат|не JSON/i;

/** Шаг polish с повтором при «неверном формате» (как runAssemble, #643): повтор мимо кэша, потом без ответивших не по формату. */
async function runPolish(ai: Ai, input: AiInput<"polish">, opts?: RunOpts): Promise<{ text: string; model: string }> {
  const bad: string[] = [];
  let failed: AiUnavailableError | null = null;
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break;
    const o: RunOpts = { ...opts, ...(round > 1 ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      if (ai.runWithMeta) {
        const res = await ai.runWithMeta("polish", input, o);
        return { text: res.output.text, model: res.model };
      }
      return { text: (await ai.run("polish", input, o)).text, model: "" };
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => BAD_FORMAT.test(a.reason));
      if (!format.length) throw failed && round > 1 ? failed : e;
      failed = e;
      for (const a of format) if (a.model && !bad.includes(a.model)) bad.push(a.model);
    }
  }
  throw failed ?? new AiUnavailableError("polish", []);
}

/**
 * Судья фактов — шаг judge_pairwise (маршрут gpt-5.4 → gpt-5.4-mini, промпт prompts/judge-polish.md по полю `polish`):
 * прогон eval 05.12 на gpt-5.4-mini (шаг judge) — половина «расхождений» оказались ложными («факт сохранён», «год
 * перенесён из соседней фразы»), а gpt-5.4 втрое тише (#609).
 */
export const POLISH_JUDGE_STEP = "judge_pairwise" as const;

/** Вход судьи фактов: исходная глава и запись так, как их читает читатель. */
export function polishJudgeInput(block: ChapterSource["block"], original: string, polished: string, stories: readonly string[] = []): AiInput<"judge"> {
  const told = stories.map((t) => t.slice(0, 20_000)).slice(0, 40);
  return { storytellerName: "", manner: "", chapters: [], polish: { id: block, title: chapterTitle(block), original, polished, ...(told.length ? { stories: told } : {}) } };
}

/**
 * Судья фактов (POLISH_JUDGE_STEP, prompts/judge-polish.md). Страховки — как у оценщика связности (#527): «неверный формат» —
 * повтор мимо кэша, потом следующая модель маршрута без ответивших не по формату; не ответил никто — JudgeUnratedError.
 * `avoidModels` вызывающего — модель редактуры: судья ≠ редактор.
 */
export async function judgePolishFacts(ai: Ai, block: ChapterSource["block"], original: string, polished: string, opts?: RunOpts, stories: readonly string[] = []): Promise<PolishFacts> {
  const input = polishJudgeInput(block, original, polished, stories);
  const bad: string[] = [];
  const log: ConstructorParameters<typeof AiUnavailableError>[1] = [];
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break;
    const o: RunOpts = { ...opts, ...(round > 1 ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      const res = ai.runWithMeta ? await ai.runWithMeta(POLISH_JUDGE_STEP, input, o) : { output: await ai.run(POLISH_JUDGE_STEP, input, o), provider: "—", model: "" };
      const p = res.output.polish;
      if (p) return { ...reconcileFacts(p, stories), comment: p.comment, model: res.model };
      log.push({ provider: res.provider, model: res.model || "—", reason: "неверный формат: нет ответа судьи фактов" });
      if (res.model && res.model !== "cache" && !bad.includes(res.model)) bad.push(res.model);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => BAD_FORMAT.test(a.reason));
      if (!format.length && round === 3 && log.length) break;
      if (!format.length) throw e;
      log.push(...e.attempts);
      for (const a of format) if (!bad.includes(a.model)) bad.push(a.model);
    }
  }
  throw new JudgeUnratedError(log);
}

const KIND_RU: Record<PolishFacts["issues"][number]["kind"], string> = { lost: "потеряно", added: "добавлено", changed: "изменено", invented: "придумано", person: "не от первого лица" };

/** Расхождения судьи → причины отказа (пусто — 0 ❌). */
export function factIssues(f: Pick<PolishFacts, "issues">): PolishIssue[] {
  return f.issues.map((x) => ({ rule: "judge" as const, detail: `${KIND_RU[x.kind]}: ${x.detail || x.original || x.polished}`.slice(0, 200) }));
}

export const cleanModel = (m: string) => m.replace(" (кэш)", "");

/** Шаг 1 (сервер — отдельным заходом): запись моделью и проверки кодом. AiUnavailableError уходит вызывающему. */
export async function polishDraft(ai: Ai, src: PolishSource, chapter: ChapterBody, opts?: RunOpts, retryNote?: string): Promise<Omit<PolishOutcome, "applied" | "facts">> {
  const input = polishInput(src, chapter, retryNote);
  const out = await runPolish(ai, input, opts);
  const polished = parseBody(out.text, chapter.captions);
  const { issues, lengthRatio, restored } = checkPolish(chapter, polished, { familyWords: familyVocabulary(src), extraNames: input.spellings ?? [], stories: storyTexts(src) });
  return { polished, issues, lengthRatio, model: cleanModel(out.model), ...(restored.length ? { restored } : {}) };
}

/** Попыток записи: первая и один повтор с замечанием (как у сборки главы). */
export const POLISH_ATTEMPTS = 2;

/**
 * Весь путь одним вызовом (eval): запись → проверки кодом → судья фактов (если код пропустил); не прошло — ОДИН повтор
 * с замечанием (polishRetryNote). Судья недоступен — JudgeUnratedError / AiUnavailableError уходят вызывающему.
 */
export async function polishChapter(ai: Ai, judgeAi: Ai, src: PolishSource, chapter: ChapterBody, opts?: RunOpts): Promise<PolishOutcome & { attempts: number }> {
  let last: PolishOutcome | null = null;
  for (let attempt = 1; attempt <= POLISH_ATTEMPTS; attempt++) {
    const draft = await polishDraft(ai, src, chapter, opts, last ? polishRetryNote(last.issues) : undefined);
    if (draft.issues.length || !draft.polished) {
      last = { ...draft, applied: false, facts: null };
      continue;
    }
    const facts = await judgePolishFacts(judgeAi, src.block, readerText(chapter), readerText(draft.polished), { ...opts, ...(draft.model && draft.model !== "cache" && draft.model !== "mock" ? { avoidModels: [draft.model] } : {}) }, storyTexts(src));
    const issues = factIssues(facts);
    const restored = [...(draft.restored ?? []), ...(facts.restored ?? [])];
    last = { ...draft, issues, facts, applied: issues.length === 0, ...(restored.length ? { restored } : {}) };
    if (last.applied) return { ...last, attempts: attempt };
  }
  return { ...last!, attempts: POLISH_ATTEMPTS };
}

/** Причины одной строкой — для checks главы и отчёта. */
export const polishReasons = (issues: readonly PolishIssue[]) => issues.map((i) => `${i.rule}: ${i.detail}`).join("; ").slice(0, 480);

// ---------------- хранение (scores.polish) ----------------

/**
 * scores.polish главной строки: этап и всё, что нужно для отката и сравнения. Исходная глава (`source`) хранится всегда,
 * когда запись применена: text / captions строки — уже записи. `stage` — polish (ждёт модели) → judge (код прошёл, ждёт
 * судью фактов; кандидат — в `candidate`) → done (applied — да / нет, причины — в `issues` и в checks строки).
 */
export interface StoredPolish {
  stage: "polish" | "judge" | "done";
  /** Попытка записи: 1 или 2 (повтор с замечанием `note`) */
  attempt?: number;
  note?: string;
  /** source_hash главы, для которой запись */
  hash: string;
  applied?: boolean;
  candidate?: string;
  source?: { text: string | null; captions: BookChapter["captions"] };
  issues?: PolishIssue[];
  lengthRatio?: number | null;
  facts?: { issues: unknown[]; comment: string; model: string; restored?: string[] } | null;
  /** W2: исправления главы в сторону рассказа (код и судья) — строкой в checks */
  restored?: string[];
  models?: { polish?: string; judge?: string };
  judgeTries?: number;
  polishTries?: number;
}

export function readPolish(scores: BookChapter["scores"] | null | undefined): StoredPolish | null {
  const p = (scores as { polish?: StoredPolish } | null | undefined)?.polish;
  return p && typeof p === "object" && typeof p.stage === "string" && typeof p.hash === "string" ? p : null;
}

/** Запись применена к этой строке главы (для PDF и /admin/chapters). */
export const isPolished = (row: Pick<BookChapter, "scores" | "source_hash">) => {
  const p = readPolish(row.scores);
  return Boolean(p?.applied && p.stage === "done" && p.hash === row.source_hash);
};


// ---------------- eval: связки с новыми словами ----------------

/** Служебные слова и связки, которые запись вправе добавить: они не несут факта. */
const LINK_WORDS = new Set(
  "потом тогда после позже раньше сначала затем также тоже ещё еще уже вскоре однажды впоследствии через несколько годы годах время времена помню вспоминаю другое другой другая этого этому этот тому такой такая такие который которая которые которых когда пока между вместе всегда иногда часто только потому поэтому именно самый самая самое своей своих своим своего нашей наших нашим нашего моего моими моему всего всех всеми каждый каждая также кроме этого были было была были стали стало стала стал жили жила жил".split(" "),
);

/**
 * Фразы записи, где ≥ 2 содержательных слов (5+ букв, не связки) нет в исходной главе ни в какой форме (основа — первые
 * 5 букв). Это не отказ, а сигнал «посмотреть глазами»: так выглядят связки с новым содержанием. Цель eval — 0.
 */
export function newWordSentences(original: string, polished: string): string[] {
  const stems = new Set(tokens(original).map((t) => t.slice(0, 5)));
  const out: string[] = [];
  for (const sentence of polished.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean)) {
    if (/^#{1,6}\s/.test(sentence)) continue;
    const fresh = [...new Set(tokens(sentence).filter((t) => t.length >= 5 && !/^\d+$/.test(t) && !LINK_WORDS.has(t) && !stems.has(t.slice(0, 5))))];
    if (fresh.length >= 2) out.push(`${sentence.slice(0, 200)} [${fresh.slice(0, 4).join(", ")}]`);
  }
  return out;
}
