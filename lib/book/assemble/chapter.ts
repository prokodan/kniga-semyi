// #447 (docs/v2/BOOK_ASSEMBLER.md §3.4–3.5): один заход сборки главы и оценка «Связности». Без базы: сервер
// (lib/book/assemble/job.ts) и eval (eval/assembler.ts) вызывают одно и то же.
//   runAssemble — вызов шага assemble с повтором при «неверном формате» / «ответ не JSON» (#643, #576 п. 2);
//   assembleOnce — шаг ИИ assemble (ai_cache по хэшу входа — в роутере) → compose → проверки кодом;
//   assembleWithRetry — то же + ОДИН повтор с замечанием проверок (eval; сервер делает повтор отдельным заходом);
//   judgeChapter — отдельная модель-оценщик (шаг judge, eval/judge.coherence.md): видит главу и пары «вопрос → ответ».
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import { COHERENCE_MIN, checkChapter, compose, readerText, type ChapterChecks, type ChapterLang, type Composed } from "./checks";
import { OTK_THRESHOLDS, otkThresholdsFor, type BookVersion } from "@/lib/otk/spec";
import { isChapterLang } from "./lang-rules";
import type { ChapterOrigin } from "./origin";
import { assembleInput, orderStories, sourceTitle, speakerSource, type ChapterSource } from "./source";

type Ai = Pick<AiRouter, "run">;
/** Оценщику полезно знать, какая модель ответила (runWithMeta): ответившую не по формату исключаем из следующего захода. */
type JudgeAi = Ai & Partial<Pick<AiRouter, "runWithMeta">>;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface Assembled {
  composed: Composed;
  checks: ChapterChecks;
  /** Сколько заходов модели сделано (1 или 2) */
  attempts: number;
}

/**
 * #495: глава из оригинала на языке рассказа. `lang: "kk"` — тексты историй в src казахские (lib/book/assemble/origin.ts):
 * модель получает дополнение prompts/assemble.kk.md и складывает главу по-казахски; проверки кодом — те же (они сверяют
 * главу с текстами и ответами src, на каком бы языке те ни были). Нет поля — русская глава, вход и ключ кэша прежние.
 */
export type OriginSource = ChapterSource & {
  /** Язык оригинала главы (Л2b-1: любой язык книги); не ru — модель получает prompts/assemble.<lang>.md (Л2b-2) */
  lang?: ChapterOrigin;
  /**
   * Л2b-2: проверять главу правилами ЕЁ языка (lib/book/assemble/lang-rules.ts), а не русскими. Нет поля — как раньше:
   * русские правила на любом тексте (так казахская глава #495 идёт в проде). Конвейер ставит его за флагом book_any_lang.
   */
  langRules?: boolean;
};

/** Сбой формата шага assemble: ответ не прошёл схему («неверный формат: … too_big …») или вовсе не JSON. */
const ASSEMBLE_BAD_FORMAT = /неверный формат|не JSON/i;

/**
 * #643 / #576 п. 2: шаг assemble (сборка главы и связка между главами) ответил не по формату — это ещё не сбой шага.
 * Тот же приём, что у оценщика (#527, judgeChapter) и попарного судьи (judgeOrder в lib/otk/pairwise.ts):
 *   1) вызов как есть; 2) ОДИН повтор мимо кэша; 3) следующая модель маршрута assemble — без моделей, ответивших не по
 *   формату (роутер и сам идёт по маршруту дальше; этот заход нужен, когда маршрут сужен или модель осталась одна).
 * `formatNote` — замечание о форме ответа для повтора (вход retry_note; у связки — «в stories номер истории, а не текст»):
 * вход повтора тогда другой, у него свой ключ ai_cache — читать кэш можно (сбойный ответ в кэш не попадает), и прогон
 * eval «из кэша» остаётся воспроизводимым (#605). Без замечания вход тот же — повтор идёт мимо кэша.
 * Не помогло — уходит ошибка со сбоем формата: сервер пишет «ИИ недоступен — повторит таймер», eval — «сбой ИИ» (не отказ
 * главе). Лимит, таймаут, бюджет, «не хватило времени шага» — не формат: AiUnavailableError уходит вызывающему сразу.
 */
export async function runAssemble(ai: Ai, input: AiInput<"assemble">, opts?: RunOpts, o: { formatNote?: string } = {}): Promise<AiOutput<"assemble">> {
  const bad: string[] = [];
  let failed: AiUnavailableError | null = null;
  const note = o.formatNote?.trim();
  const noted: AiInput<"assemble"> = note ? { ...input, retry_note: [input.retry_note, note].filter(Boolean).join("\n").slice(0, 1200) } : input;
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break; // кто ответил не по формату — неизвестно: исключать некого
    const ro: RunOpts = { ...opts, ...(round > 1 && !note ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      return await ai.run("assemble", round > 1 ? noted : input, ro);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => ASSEMBLE_BAD_FORMAT.test(a.reason));
      // других моделей в маршруте нет (или на них не хватило времени) — итог захода: сбой формата, а не «все исключены»
      if (!format.length) throw failed && round > 1 ? failed : e;
      failed = e;
      for (const a of format) if (a.model && !bad.includes(a.model)) bad.push(a.model);
    }
  }
  throw failed ?? new AiUnavailableError("assemble", []);
}

/**
 * Л2b-2 (флаг book_any_lang): глава на языке рассказа складывается из слов рассказчика, а не из текста редактора, —
 * ответы на уточнения стоят в истории своими абзацами, часто обрывками («Четверо дітей.», «Four of us.», «다섯이었다.»).
 * Чтобы модель могла достроить такой ответ словами вопроса (правило 4 промпта) и поставить его к своей фразе, вопросы
 * уточнений дописываются к `question` истории (до 400 знаков). Только при правилах языка (langRules): русская глава и
 * казахская глава #495 без флага — вход и ключ ai_cache прежние.
 */
export function withFollowupQuestions(input: AiInput<"assemble">, src: Pick<ChapterSource, "stories" | "birthYear">): AiInput<"assemble"> {
  const ordered = orderStories(src.stories, src.birthYear);
  return {
    ...input,
    stories: input.stories.map((st, i) => {
      const asked = (ordered[i]?.followups ?? []).map((f) => f.question.trim()).filter(Boolean);
      if (!asked.length) return st;
      return { ...st, question: `${st.question} (уточнения интервьюера к этой истории, по порядку: ${asked.map((q) => `«${q}»`).join("; ")})`.slice(0, 400) };
    }),
  };
}

export async function assembleOnce(ai: Ai, given: OriginSource, retryNote?: string | null, opts?: RunOpts): Promise<Omit<Assembled, "attempts">> {
  // Л2b-1: глава на любом языке рассказа — поле lang (kk — как было; ko / en / uk — дополнение prompts/assemble.<lang>.md, Л2b-2)
  const lang = given.lang && given.lang !== "ru" ? given.lang : undefined;
  // Л2b-2: правила проверок — языка главы, если вызывающий просит (langRules, за флагом book_any_lang); иначе русские, как раньше
  const rules: ChapterLang = given.langRules && isChapterLang(lang) ? lang : "ru";
  // Л4a: при правилах языка история, которую редактор исказил (год словами → цифры, слово семьи «нормализовано», ответ на
  // уточнение переведён или пропал), идёт в сборку и в проверки словами рассказчика (source.ts → speakerSource). ru — как было.
  const src = rules === "ru" ? given : speakerSource(given, rules);
  const input = assembleInput(src, retryNote ?? undefined);
  const out = await runAssemble(ai, lang ? { ...(rules === "ru" ? input : withFollowupQuestions(input, src)), lang } : input, opts);
  const composed = compose(src, out, rules);
  return { composed, checks: checkChapter(src, composed, rules) };
}

export async function assembleWithRetry(ai: Ai, src: OriginSource, opts?: RunOpts): Promise<Assembled> {
  const first = await assembleOnce(ai, src, null, opts);
  if (first.checks.ok || !first.checks.retryNote) return { ...first, attempts: 1 };
  const second = await assembleOnce(ai, src, first.checks.retryNote, opts);
  // повтор хуже первой попытки не берём
  const fails = (a: { checks: ChapterChecks }) => a.checks.issues.filter((i) => i.severity === "fail").length;
  return { ...(second.checks.ok || fails(second) <= fails(first) ? second : first), attempts: 2 };
}

export interface Coherence {
  seams: number;
  flow: number;
  order: number;
  consistency: number;
  repeats: number;
  comment: string;
  avg: number;
  /** #569: средние каждой из оценок, если их было две (глава у порога); оси и avg тогда — средние двух */
  runs?: number[];
}

/** Вход оценщика: глава так, как её читает читатель, и её истории с уточнениями «вопрос → ответ» (как судья в #463). */
export function coherenceInput(src: Pick<ChapterSource, "block" | "stories" | "birthYear"> & Partial<Pick<ChapterSource, "title">>, text: string) {
  return {
    storytellerName: "",
    manner: "",
    chapters: [],
    coherence: {
      chapters: [
        {
          id: src.block,
          title: sourceTitle(src),
          text,
          stories: orderStories(src.stories, src.birthYear)
            .slice(0, 20)
            .map((s) => ({
              id: s.id,
              question: s.question,
              answer: s.answers[0] ?? "",
              followups: s.followups.slice(0, 8).map((f) => ({ question: f.question, answer: f.answer })),
            })),
        },
      ],
    },
  };
}

/**
 * #527: глава НЕ ОЦЕНЕНА — оценщик ответил не по формату (или без оценки связности), и повтор со следующей моделью
 * маршрута не помог. Это не отказ главе: текст оценён не был. Сервер оставляет главу «ждёт оценщика» и повторяет по
 * таймеру (lib/book/assemble/job.ts), eval пишет «не оценено» отдельно от отклонённых.
 */
export class JudgeUnratedError extends AiUnavailableError {
  constructor(attempts: ConstructorParameters<typeof AiUnavailableError>[1]) {
    super("judge", attempts);
    this.name = "JudgeUnratedError";
  }
}

const BAD_FORMAT = /неверный формат/;

/**
 * Оценка «Связности» главы. #527: «неверный формат» главу не отклоняет —
 *   1) оценка; 2) ОДИН повтор (мимо кэша: в нём мог остаться ответ без оценки); 3) следующая модель маршрута judge —
 *   без моделей, ответивших не по формату, и без модели сборки (avoidModels вызывающего);
 *   не ответил никто — JudgeUnratedError («не оценено, повторить»).
 * Лимит, таймаут, бюджет, «не хватило времени шага» — не формат: AiUnavailableError уходит вызывающему как раньше.
 */
export async function judgeChapter(ai: JudgeAi, src: Pick<ChapterSource, "block" | "stories" | "birthYear">, text: string, opts?: RunOpts): Promise<Coherence> {
  const input = coherenceInput(src, text);
  const bad: string[] = [];
  const log: ConstructorParameters<typeof AiUnavailableError>[1] = [];
  for (const round of [1, 2, 3]) {
    if (round === 3 && !bad.length) break; // кто ответил не по формату — неизвестно: исключать некого
    const o: RunOpts = { ...opts, ...(round > 1 ? { noCache: true } : {}), ...(round === 3 ? { avoidModels: [...(opts?.avoidModels ?? []), ...bad] } : {}) };
    try {
      const res = ai.runWithMeta ? await ai.runWithMeta("judge", input, o) : { output: await ai.run("judge", input, o), provider: "—", model: "" };
      const c = res.output.coherence?.find((x) => x.id === src.block) ?? res.output.coherence?.[0];
      if (c) return { seams: c.seams, flow: c.flow, order: c.order, consistency: c.consistency, repeats: c.repeats, comment: c.comment, avg: (c.seams + c.flow + c.order + c.consistency + c.repeats) / 5 };
      log.push({ provider: res.provider, model: res.model || "—", reason: `неверный формат: нет оценки связности для «${sourceTitle(src)}»` });
      if (res.model && res.model !== "cache" && !bad.includes(res.model)) bad.push(res.model);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const format = e.attempts.filter((a) => BAD_FORMAT.test(a.reason));
      if (!format.length) throw e;
      log.push(...e.attempts);
      for (const a of format) if (!bad.includes(a.model)) bad.push(a.model);
    }
  }
  throw new JudgeUnratedError(log);
}

/** «Связность» не ниже порога; В3a (#1508): порог версии книги (Короткая — 3,0), без версии — общий COHERENCE_MIN. */
export const coherencePasses = (c: Pick<Coherence, "avg">, edition?: BookVersion | null) => c.avg >= (edition ? otkThresholdsFor(edition).coherenceMin : COHERENCE_MIN);

/**
 * #569: полуширина полосы у порога «Связности», где одна оценка решает почти случайно. Замер шума оценщика 02.12 (#527):
 * σ оценки одной главы 0,24, размах до 0,60; 1 глава из 6 в повторах оказывалась по обе стороны порога. Порог 2,8 →
 * полоса [2,6; 3,0]. Это не порог показа (он в спецификации ОТК — COHERENCE_MIN), а то, когда спросить оценщика ещё раз.
 */
export const SECOND_JUDGE_BAND: number = OTK_THRESHOLDS.secondJudgeBand; // #625: число — в спецификации ОТК (lib/otk/spec.ts)
export const nearThreshold = (avg: number) => Math.abs(avg - COHERENCE_MIN) <= SECOND_JUDGE_BAND + 1e-9;

/**
 * #569: оценка «Связности» для решения о показе. Средняя первой оценки в полосе у порога — глава оценивается второй раз
 * мимо кэша (тот же оценщик, те же страховки #527), решение — по средней двух: оси и avg — средние, runs — обе средние.
 * Вне полосы — одна оценка, как раньше. Цена второй оценки — ≈ $0,002 за главу. Вторая оценка не состоялась
 * (JudgeUnratedError, ИИ недоступен) — ошибка уходит вызывающему: глава ждёт таймера, первая оценка лежит в кэше.
 */
export async function judgeForDecision(ai: JudgeAi, src: Pick<ChapterSource, "block" | "stories" | "birthYear">, text: string, opts?: RunOpts): Promise<Coherence> {
  const first = await judgeChapter(ai, src, text, opts);
  if (!nearThreshold(first.avg)) return first;
  const second = await judgeChapter(ai, src, text, { ...opts, noCache: true });
  const mean = (a: number, b: number) => (a + b) / 2;
  return {
    seams: mean(first.seams, second.seams),
    flow: mean(first.flow, second.flow),
    order: mean(first.order, second.order),
    consistency: mean(first.consistency, second.consistency),
    repeats: mean(first.repeats, second.repeats),
    comment: first.comment === second.comment ? first.comment : `${first.comment} · вторая оценка: ${second.comment}`,
    avg: mean(first.avg, second.avg),
    runs: [first.avg, second.avg],
  };
}

export { readerText };
