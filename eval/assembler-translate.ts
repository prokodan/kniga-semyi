// eval сборщика, полировка языков (флаг book_assembler): перевод главы ЦЕЛИКОМ и его проверка — колонка «перевод
// главы: смысл 1–5, флажки major» (#494), имена по словарю семьи (#529), «Наказ внукам» на языках книги (#548).
//
// Те же функции, что в продукте: translateChapter (lib/book/assemble/translate.ts — правила без ИИ, имена по словарю,
// один повтор), backTranslateChapter (lib/book/assemble/back.ts — обратный перевод другой моделью), translateBehest
// (lib/book/level/behest-run.ts). Переводит роутер историй (Flash-Lite), обратный перевод — роутер оценщика (другая
// модель: gpt-5.4-mini или Flash прода), как в продукте «проверяет не та модель, что переводила».
// #567 (решение Данила 02.12): как в продукте — второй взгляд на major (confirm), до 2 раундов повтора только абзацев с
// замечаниями, каждый раунд следующей моделью маршрута translate; глава «показана главой» (held = false), только если
// прошла правила и обратный перевод после повторов не нашёл major и смысл > порога (TRANSLATION_POLICY).
//
// Словарь семьи, как в продукте: написания из перевода историй (симулятор с корейским — SimResult.names); у личностей
// по таблицам историй на корейский не переводим — словарь пополняется написаниями из перевода первых глав (guardSpelling
// не даёт запомнить искажённое, «Гешка» → 겐시). Казахских написаний в eval нет — у KZ-глав проверяется только смысл.
import { AiUnavailableError } from "@/lib/ai/types";
import type { AiRouter, RunResult } from "@/lib/ai/router";
import { existsSync, readFileSync } from "node:fs";
import { backNote, backTranslateChapter, backWeight, type ChapterBack } from "@/lib/book/assemble/back";
import { readerText } from "@/lib/book/assemble/chapter";
import type { Composed } from "@/lib/book/assemble/checks";
import { chapterTitle } from "@/lib/book/assemble/source";
import { translateChapter, type ChapterTranslation } from "@/lib/book/assemble/translate";
import { TRANSLATION_POLICY } from "@/lib/book/assemble/translate-policy";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { translateBehest } from "@/lib/book/level/behest-run";
import { guardSpelling } from "@/lib/pipeline/name-dict";
import { validKo, type NamePair } from "@/lib/pipeline/names";
import type { BookLang, LifeBlock } from "@/lib/types";
import { SimBudgetError } from "./sim/budget";
import { deriveEvalSteps } from "./store";

type Run = Pick<AiRouter, "run">;
type Lang = Exclude<BookLang, "ru">;

export interface ChapterLangResult {
  block: LifeBlock;
  lang: Lang;
  /** Перевод прошёл правила без ИИ (нет флажков major, абзацев столько же) */
  ok: boolean;
  attempts: number;
  /** Флажки major правил без ИИ, оставшиеся после повтора */
  ruleMajor: string[];
  /** Смысл по обратному переводу 1–5; null — обратный перевод не состоялся */
  meaning: number | null;
  /** Флажки major обратного перевода (фрагмент — что не так) */
  backMajor: string[];
  backMinor: number;
  /** Имя названо в оригинале, а словарного написания в переводе нет (#529) */
  nameErrors: string[];
  /** Глава в /admin/chapters была бы помечена «проверить перевод» */
  review: boolean;
  /** #494: был повтор перевода по замечанию обратного перевода; first — флажки major первой попытки */
  retried?: { firstMajor: number; firstMeaning: number | null; kept: "first" | "second" };
  /** #567: сколько раундов повтора по обратному переводу было (до TRANSLATION_POLICY.paragraphAttempts) */
  rounds?: number;
  /**
   * #567: перевод главой НЕ показывается (как translationHeld в продукте): после повторов остался major обратного
   * перевода (подтверждённый вторым взглядом) или смысл ≤ порога. Не прошёл правила (ok = false) — тоже не показывается.
   */
  held?: boolean;
  /** #567: major обратного перевода, с которым второй взгляд не согласился, — «спорно» */
  disputed?: string[];
  /** #567: второй повтор не состоялся — кончился лимит вызовов eval (в продукте лимита нет) */
  budgetCut?: boolean;
  /**
   * #600: повтор перевода был нужен (major или смысл ≤ порога), но не состоялся — причина: «ИИ недоступен …» со списком
   * моделей и почему каждая не подошла, или лимит вызовов прогона. Раньше AiUnavailableError повтора глоталась молча, и
   * в отчёте стояло «повторов 0» без объяснения.
   */
  retryError?: string;
  /** Текст перевода, если флажки major остались, — для разбора в отчёте (до 1200 знаков) */
  text?: string;
  error?: string;
}

export interface BehestLangResult {
  lang: Lang;
  total: number;
  translated: number;
  reasons: string[];
  error?: string;
}

export interface TranslateRun {
  chapters: ChapterLangResult[];
  behest: BehestLangResult[];
  /** Словарь семьи (ru → ko) после прогона: из историй и первых глав */
  dictionary: NamePair[];
  aiCalls: number;
}

/** backTranslate зовёт runWithMeta; бюджет eval умеет только run — модель в отчёте берём из своего роутера. */
function withMeta(ai: Run): Pick<AiRouter, "runWithMeta"> {
  return {
    runWithMeta: (async (step, input, opts) => ({ output: await ai.run(step, input, opts), provider: "cache", model: "eval", cached: false, attempts: [] }) as RunResult<typeof step>) as AiRouter["runWithMeta"],
  };
}

const learn = (dict: NamePair[], names: readonly NamePair[]) => {
  for (const n of names) {
    const ko = validKo(n.ko);
    if (!ko || !n.ru.trim() || dict.some((d) => d.ru.toLowerCase() === n.ru.toLowerCase())) continue;
    dict.push({ ru: n.ru, ko: guardSpelling(n.ru, ko).ko });
  }
};

export interface TranslateEvalInput {
  /** Собранные главы, прошедшие проверки (их и увидит читатель), в порядке книги */
  chapters: { block: LifeBlock; composed: Composed }[];
  /** Языки перевода (второй язык книги и докупленные) */
  langs: readonly Lang[];
  /** Словарь из перевода историй (симулятор) */
  dictionary: readonly NamePair[];
  /** Фразы «Наказа внукам» (дословно, по-русски) */
  behest: readonly string[];
  translateAi: Run;
  backAi: Run;
  /**
   * #600: роутер ПОВТОРА перевода — с полным маршрутом translate прода (Flash-Lite → Flash → gpt-5.4-mini), как у семьи.
   * Роутер историй eval (`translateAi`) знает только Flash-Lite и работает в режиме gemini: с avoidModels = [Flash-Lite]
   * у него не оставалось ни одной модели — повтор «следующей моделью» падал с «ИИ недоступен» до живого вызова.
   * Не задан — повтор идёт через `translateAi` (mock, тесты).
   */
  retryAi?: Run;
  /** #600: модели маршрута translate по порядку — для avoidModels повтора; не заданы — из EVAL_ROUTES_FILE */
  ladder?: readonly string[];
  /** Считает вызовы обоих роутеров (бюджет eval) */
  calls: () => number;
}

/**
 * #615 / #600: лимит вызовов eval на перевод глав — из политики перевода, а не «по два на главу». Раньше лимит обратного
 * перевода был «глав × языков + 4»: первый проход (обратный перевод + второй взгляд на major) у книги из семи глав съедал
 * его целиком (7 + 5 = 12 из 12), и повторы абзацев обрывались бы на «лимит eval», даже когда модель есть.
 * Перевод: первая попытка — до 3 вызовов (правила, имена), каждый раунд повтора — до 3. Обратный перевод: проверка +
 * второй взгляд на major — на первую попытку и на каждый раунд. Плюс «Наказ внукам» (4).
 */
export function translateBudget(chapters: number, langs: number, rounds: number = TRANSLATION_POLICY.paragraphAttempts): { translate: number; back: number } {
  const units = Math.max(1, chapters) * Math.max(1, langs) * (1 + rounds);
  return { translate: units * 3 + 4, back: units * 2 + 4 };
}

/**
 * #567: модели маршрута translate по порядку (Flash-Lite → Flash → gpt-5.4-mini) — для повтора следующей моделью, как в
 * продукте. Маршруты прода eval читает из EVAL_ROUTES_FILE; нет файла (mock, тесты) — без смены модели.
 */
function translateLadder(): string[] {
  const file = process.env.EVAL_ROUTES_FILE?.trim();
  if (!file || !existsSync(file)) return [];
  try {
    const routes = deriveEvalSteps(JSON.parse(readFileSync(file, "utf8")) as Parameters<typeof deriveEvalSteps>[0]);
    return (routes.translate ?? []).map((r) => r.model).filter(Boolean);
  } catch {
    return [];
  }
}

export async function translateAssembled(o: TranslateEvalInput): Promise<TranslateRun> {
  const dict: NamePair[] = [...o.dictionary];
  const chapters: ChapterLangResult[] = [];
  const behest: BehestLangResult[] = [];
  const back = withMeta(o.backAi);
  const meta = withMeta(o.translateAi);
  for (const lang of o.langs) {
    // #567: как в продукте (job.ts): сначала все главы — перевод и обратный перевод со вторым взглядом на major, потом
    // повторы (до TRANSLATION_POLICY.paragraphAttempts раундов: только абзацы с замечаниями, каждый раунд — следующей
    // моделью маршрута translate). Так лимит вызовов eval съедает только повторы, а не первые переводы глав.
    // lastNote / stop (#633) — как в продукте (job.ts): замечание прошлого раунда и «повтор не прошёл правила — дальше не повторяем»
    type Live = { res: ChapterLangResult; block: LifeBlock; composed: Composed; required: NamePair[]; textRu: string; t: ChapterTranslation; b: ChapterBack | null; first: ChapterBack | null; lastNote?: string; stop?: boolean };
    const live: Live[] = [];
    for (const { block, composed } of o.chapters) {
      const required = lang === "ko" ? dict : [];
      const base: ChapterLangResult = { block, lang, ok: false, attempts: 0, ruleMajor: [], meaning: null, backMajor: [], backMinor: 0, nameErrors: [], review: false };
      try {
        const t = await translateChapter(o.translateAi, { lang, block, chapter: composed, names: required, required: [...required] });
        if (lang === "ko") learn(dict, t.names);
        const res: ChapterLangResult = {
          ...base,
          ok: t.ok,
          attempts: t.attempts,
          ruleMajor: t.flags.filter((f) => f.severity === "major").map((f) => `${f.rule}: ${f.detail}`.slice(0, 200)),
          nameErrors: t.nameErrors.map((e) => `${e.ru} → ${e.ko}`),
          held: !t.ok,
        };
        chapters.push(res);
        // как в продукте: обратный перевод — только у перевода, прошедшего правила (иначе читатель видит переводы историй)
        if (!t.ok) continue;
        const textRu = readerText(composed);
        try {
          const b = await backTranslateChapter(back, { id: block, lang, textRu, text: t.text, quote: t.epigraph, confirm: TRANSLATION_POLICY.confirmMajor });
          live.push({ res, block, composed, required: [...required], textRu, t, b, first: b });
        } catch (e) {
          if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
          res.error = `обратный перевод: ${e.message.slice(0, 120)}`;
        }
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        chapters.push({ ...base, held: true, error: `перевод «${chapterTitle(block)}»: ${e.message.slice(0, 120)}` });
      }
    }
    const ladder = o.ladder?.length ? [...o.ladder] : translateLadder();
    const retryAi = o.retryAi ?? o.translateAi;
    for (let round = 1; round <= TRANSLATION_POLICY.paragraphAttempts; round++) {
      for (const c of live) {
        if (!c.b || !c.b.review || c.res.budgetCut || c.stop) continue;
        const note = backNote(c.b);
        if (!note) continue;
        try {
          const avoid = TRANSLATION_POLICY.escalateModel ? ladder.slice(0, round) : [];
          // #633, как в продукте (backRetryOf в job.ts): прошлый раунд не принят — лучшая попытка и замечание прежние, вход
          // повтора тот же. Ключ кэша моделей не знает: раунд получал из кэша ответ прошлого раунда, а не перевод следующей
          // моделью. Такой раунд — мимо кэша (сбой формата у него запоминается отдельно — withFailureReplay).
          const repeat = round >= 2 && c.lastNote === note;
          c.lastNote = note;
          const t2 = await translateChapter(
            retryAi,
            { lang, block: c.block, chapter: c.composed, names: c.required, required: c.required, hint: note, previous: { title: c.t.title, text: c.t.text, captions: c.t.captions, epigraph: c.t.epigraph } },
            avoid.length || repeat ? { ...(avoid.length ? { avoidModels: avoid } : {}), ...(repeat ? { noCache: true } : {}) } : undefined,
          );
          c.res.attempts += t2.attempts;
          c.res.retried = { firstMajor: c.first!.major.length, firstMeaning: c.first!.meaning, kept: c.res.retried?.kept ?? "first" };
          c.res.rounds = round;
          delete c.res.retryError;
          // как в продукте: повтор не прошёл правила — остаётся лучшая попытка, дальше не повторяем
          if (!t2.ok) {
            c.stop = true;
            continue;
          }
          const b2 = await backTranslateChapter(back, { id: c.block, lang, textRu: c.textRu, text: t2.text, quote: t2.epigraph, confirm: TRANSLATION_POLICY.confirmMajor });
          if (backWeight(b2) <= backWeight(c.b)) {
            c.t = t2;
            c.b = b2;
            c.res.retried.kept = "second";
            c.res.nameErrors = t2.nameErrors.map((e) => `${e.ru} → ${e.ko}`);
          }
        } catch (e) {
          // #600: причина неудачного повтора — в результат главы и в лог (раньше глоталась молча)
          if (e instanceof SimBudgetError) {
            c.res.budgetCut = true;
            c.res.retryError = `раунд ${round}: ${e.message}`.slice(0, 300);
          } else if (e instanceof AiUnavailableError) {
            c.res.retryError = `раунд ${round}: ${e.message}`.slice(0, 300);
          } else throw e;
          console.log(`[перевод главы] ${lang} «${chapterTitle(c.block)}»: повтор не состоялся — ${c.res.retryError}`);
        }
      }
    }
    for (const c of live) {
      const b = c.b!;
      Object.assign(c.res, {
        meaning: b.meaning,
        backMajor: b.major.map((f) => `${f.issue}${f.fragment ? ` («${f.fragment}»)` : ""}`.slice(0, 240)),
        backMinor: b.minor,
        disputed: b.disputed.map((f) => `${f.issue}${f.fragment ? ` («${f.fragment}»)` : ""}`.slice(0, 240)),
        review: b.review || c.res.nameErrors.length > 0,
        held: b.review,
        ...(b.major.length || b.review ? { text: c.t.text.slice(0, 1200) } : {}),
      });
    }
    // #567: доля глав, показанных главой, — строкой в лог (отчёт не меняем: его перестраивает чат Q)
    for (const r of chapters.filter((x) => x.lang === lang))
      console.log(
        `[перевод главы] ${lang} «${chapterTitle(r.block)}»: ${r.held === false ? "ГЛАВОЙ" : "рассказами"} · правила ${r.ok ? "ок" : "нет"} · смысл ${r.meaning ?? "—"} · major ${r.backMajor.length} · спорно ${r.disputed?.length ?? 0} · повторов ${r.rounds ?? 0}${r.retried ? ` (было: смысл ${r.retried.firstMeaning ?? "—"}, major ${r.retried.firstMajor}; осталась ${r.retried.kept === "second" ? "новая" : "первая"} попытка)` : ""}${r.budgetCut ? " · лимит eval" : ""}${r.retryError ? ` · повтор не состоялся: ${r.retryError.slice(0, 160)}` : ""}${r.nameErrors.length ? ` · имена не по словарю: ${r.nameErrors.slice(0, 3).join(", ")}` : ""}${r.error ? ` · ${r.error}` : ""}`,
      );
    // #615: причины «рассказами» — в лог (артефакт из песочницы агента не скачать, лог — да)
    for (const r of chapters.filter((x) => x.lang === lang && x.held !== false))
      for (const m of [...r.ruleMajor.map((x) => `правила: ${x}`), ...r.backMajor.map((x) => `major: ${x}`), ...(r.disputed ?? []).slice(0, 2).map((x) => `спорно: ${x}`)].slice(0, 5))
        console.log(`[перевод главы] ${lang} «${chapterTitle(r.block)}» — ${m.slice(0, 220)}`);
    if (!o.behest.length) continue;
    try {
      const required = lang === "ko" ? dict : [];
      // обратный перевод «Наказа» — тоже другой моделью: шаг back_translate уходит в роутер оценщика
      const mixed: Pick<AiRouter, "run" | "runWithMeta"> = {
        run: o.translateAi.run,
        runWithMeta: ((step, input, opts) => (step === "back_translate" ? back.runWithMeta(step, input, opts) : meta.runWithMeta(step, input, opts))) as AiRouter["runWithMeta"],
      };
      const b = await translateBehest(mixed, { phrases: o.behest, from: "ru", lang, names: required, required });
      behest.push({ lang, total: o.behest.length, translated: b.texts.filter(Boolean).length, reasons: b.reasons });
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      behest.push({ lang, total: o.behest.length, translated: 0, reasons: [], error: e.message.slice(0, 120) });
    }
  }
  return { chapters, behest, dictionary: dict, aiCalls: o.calls() };
}

// ---------------- ворота и отчёт ----------------

export interface LangGate {
  name: string;
  ok: boolean;
  detail: string;
}

/** Личности, на которых снимается запрет #495 (`book_langs[0] = kk`): связность с флагом не хуже, чем без флага. */
export const KK_PERSONAS = ["saule", "kuljamal", "serik"] as const;
/** Порог смысла обратного перевода (среднее по главам языка). */
export const MEANING_MIN: number = OTK_THRESHOLDS.translationMeaningMin; // ОТК #599: число — в lib/otk/spec.ts

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export interface LangRunView {
  persona: string;
  name: string;
  translate?: TranslateRun;
}

/**
 * Ворота полировки языков: KR major = 0, имена по словарю = 0 ошибок, смысл обратного перевода ≥ 4 на каждом языке.
 * «KR major» — как строка «KR: флажки major» обычного eval: флажки major ОБРАТНОГО ПЕРЕВОДА корейских глав, которые
 * увидит читатель (перевод прошёл правила). Перевод главы, не прошедший правила без ИИ, читателю не показывается (он
 * видит переводы историй) — его флажки отдельной строкой, как «KR без ИИ: …» обычного eval. (Первый прогон PR #567
 * считал их вместе — 8; по этому определению там было 4.)
 */
export function langGates(runs: readonly LangRunView[]): LangGate[] {
  const all = runs.flatMap((r) => (r.translate?.chapters ?? []).map((c) => ({ ...c, persona: r.persona })));
  const ko = all.filter((c) => c.lang === "ko");
  const shown = ko.filter((c) => c.ok);
  const koMajor = shown.flatMap((c) => c.backMajor.map((m) => `${c.persona} «${chapterTitle(c.block)}»: ${m}`));
  const names = all.flatMap((c) => c.nameErrors.map((n) => `${c.persona} «${chapterTitle(c.block)}» (${c.lang}): ${n}`));
  const retried = ko.filter((c) => c.retried);
  const gates: LangGate[] = [
    {
      name: "KR major = 0 (обратный перевод корейских глав, которые увидит читатель)",
      ok: shown.length > 0 && koMajor.length === 0,
      detail: shown.length
        ? `${koMajor.length ? `${koMajor.length}: ${koMajor.slice(0, 4).join("; ")}` : "0"} (глав ${shown.length}; повтор по обратному переводу — ${retried.length}, помог — ${retried.filter((c) => c.retried!.kept === "second" && c.backMajor.length < c.retried!.firstMajor).length})`
        : "нет корейских глав, прошедших правила",
    },
    { name: "Имена по словарю семьи = 0 ошибок (#529)", ok: names.length === 0, detail: names.length ? names.slice(0, 6).join("; ") : "0" },
  ];
  for (const lang of ["ko", "kk"] as const) {
    const scored = all.filter((c) => c.lang === lang && c.meaning !== null).map((c) => c.meaning!);
    const m = mean(scored);
    if (!all.some((c) => c.lang === lang)) continue;
    gates.push({ name: `Смысл обратного перевода ≥ ${MEANING_MIN} (${lang === "ko" ? "корейский" : "казахский"}, среднее по главам)`, ok: m !== null && m >= MEANING_MIN, detail: m === null ? "оценок нет" : `${m.toFixed(2)} (мин. ${Math.min(...scored)}, глав ${scored.length})` });
  }
  const failed = all.filter((c) => c.error);
  if (failed.length) gates.push({ name: "Перевод и обратный перевод состоялись у всех глав", ok: false, detail: failed.slice(0, 4).map((c) => `${c.persona}: ${c.error}`).join("; ") });
  return gates;
}

/** Не ворота: переводы глав, не прошедшие правила без ИИ (читатель видит переводы историй), — по языкам. */
export function ruleNotes(runs: readonly LangRunView[]): string[] {
  const all = runs.flatMap((r) => (r.translate?.chapters ?? []).map((c) => ({ ...c, persona: r.persona })));
  const out: string[] = [];
  for (const lang of ["ko", "kk"] as const) {
    const cs = all.filter((c) => c.lang === lang && !c.error);
    const bad = cs.filter((c) => !c.ok);
    if (!cs.length) continue;
    const rules = new Map<string, number>();
    for (const c of bad) for (const r of new Set(c.ruleMajor.map((m) => m.split(":")[0]!))) rules.set(r, (rules.get(r) ?? 0) + 1);
    out.push(`- ${lang === "ko" ? "KR" : "KZ"} без ИИ: перевод главы не прошёл правила — ${bad.length} из ${cs.length} глав (читатель видит переводы историй)${rules.size ? `; правила: ${[...rules].map(([r, n]) => `${r} ×${n}`).join(", ")}` : ""}`);
  }
  return out;
}

const f2 = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));
const esc = (s: string) => s.replace(/\|/g, "/").replace(/\n/g, " ");

export function renderTranslateBlock(runs: readonly LangRunView[], extraGates: readonly LangGate[] = []): string[] {
  const withT = runs.filter((r) => r.translate && (r.translate.chapters.length || r.translate.behest.length));
  if (!withT.length && !extraGates.length) return [];
  const L: string[] = ["## Языки книги — перевод главы целиком (#494, #529, #495, #548)", ""];
  for (const g of [...langGates(runs), ...extraGates]) L.push(`- ${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
  L.push(...ruleNotes(runs));
  L.push("", "Перевод — роутер историй; обратный перевод — роутер оценщика (другая модель). Флажок major — в продукте не отказ, а пометка «проверить перевод» в /admin/chapters.", "");
  L.push("| Личность | Язык | Глав переведено | Перевод главы: смысл 1–5 (средн. · мин.) | Флажки major: правила · обратный перевод | Имена не по словарю | «Проверить перевод» | «Наказ»: переведено |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of withT) {
    const t = r.translate!;
    for (const lang of [...new Set([...t.chapters.map((c) => c.lang), ...t.behest.map((b) => b.lang)])]) {
      const cs = t.chapters.filter((c) => c.lang === lang);
      const scored = cs.filter((c) => c.meaning !== null).map((c) => c.meaning!);
      const b = t.behest.find((x) => x.lang === lang);
      L.push(
        `| ${r.name} (${r.persona}) | ${lang} | ${cs.filter((c) => c.ok).length} из ${cs.length} | ${f2(mean(scored))} · ${scored.length ? Math.min(...scored) : "—"} | ${cs.reduce((n, c) => n + c.ruleMajor.length, 0)} · ${cs.reduce((n, c) => n + c.backMajor.length, 0)} | ` +
          `${cs.reduce((n, c) => n + c.nameErrors.length, 0)} | ${cs.filter((c) => c.review).length} | ${b ? `${b.translated} из ${b.total}${b.error ? " ⚠️" : ""}` : "—"} |`,
      );
    }
  }
  L.push("");
  for (const r of withT) {
    const t = r.translate!;
    const notes = t.chapters.filter((c) => c.ruleMajor.length || c.backMajor.length || c.nameErrors.length || c.error);
    const reasons = t.behest.filter((b) => b.reasons.length || b.error);
    if (!notes.length && !reasons.length) continue;
    L.push(`<details><summary>${r.name} (${r.persona}) — замечания к переводу</summary>`, "");
    for (const c of notes) {
      L.push(`- «${chapterTitle(c.block)}» (${c.lang}, смысл ${c.meaning ?? "—"}, попыток ${c.attempts}${c.retried ? `; повтор по обратному переводу: было major ${c.retried.firstMajor}, смысл ${c.retried.firstMeaning ?? "—"} → осталась ${c.retried.kept === "second" ? "вторая" : "первая"} попытка` : ""}):`);
      for (const m of c.ruleMajor) L.push(`  - правило: ${esc(m)}`);
      for (const m of c.backMajor) L.push(`  - обратный перевод: ${esc(m)}`);
      for (const n of c.nameErrors) L.push(`  - имя не по словарю: ${esc(n)}`);
      if (c.error) L.push(`  - ⚠️ ${esc(c.error)}`);
      if (c.text && c.backMajor.length) L.push(`  - текст перевода: ${esc(c.text)}`);
    }
    for (const b of reasons) L.push(`- «Наказ» (${b.lang}): без перевода — ${esc([...b.reasons, ...(b.error ? [b.error] : [])].join("; "))}`);
    if (t.dictionary.length) L.push(`- Словарь семьи: ${t.dictionary.map((d) => `${d.ru} → ${d.ko}`).join(", ")}`);
    L.push("", "</details>", "");
  }
  return L;
}
