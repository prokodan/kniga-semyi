import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { BookLang } from "@/lib/types";
import { isNativeTranslatePair, type AiStep } from "./types";
import { sha256 } from "./util";
import { EDITION_PROFILES } from "@/content/editions";

/** В3b: русские названия глав версий из нескольких разделов («Детство и юность»…) — признак объединённой главы для сборки. */
const MERGED_CHAPTER_TITLES: ReadonlySet<string> = new Set(
  Object.values(EDITION_PROFILES).flatMap((p) => p.chapters.filter((c) => c.blocks.length > 1).map((c) => c.title.ru)),
);

// Промпты лежат в prompts/<step>.md — их правит Влад без агента (V1).
// Версия промпта входит в ключ кэша: правка промпта = новый результат, старый кэш не мешает.
// Исключение — шаги оценки качества (I11): их промпты лежат рядом с eval, в eval/<step>.md.

/** Шаги, чьи промпты живут в eval/ (оценка качества, в продуктовый конвейер не входят). */
export const EVAL_PROMPT_STEPS: readonly AiStep[] = ["judge", "back_translate"];

/**
 * #230: перевод — свой промпт на каждый язык книги: prompts/translate.<to>.md (ru → ko — translate.ko.md, бывший
 * translate.md без изменений текста, поэтому версия и кэш прежние). #231: ru → kk — translate.kk.md, kk → ru —
 * translate.ru.md; какой взять — по `to` из входа (promptVariant).
 * Нет translate.<to>.md (дерево «до» в eval собрано из промптов базовой ветки) — prompts/translate.md.
 */
export const DEFAULT_TRANSLATE_TO = "ko";

/**
 * Вариант промпта по входу шага: перевод — язык `to` (нет — ko, как до v2); completeness с `next` (#105 п. 1,
 * флаг lang_kk) — completeness.next.md; transcribe с kk в `spokenLangs` (#300) — transcribe.kk.md, с uk / en (Л2d) — transcribe.uk.md / transcribe.en.md, с ko (Л9b) — transcribe.ko.md, mixed без spokenLangs (#418) — transcribe.mixed.md; judge с `golden` (#256) — eval/judge.golden.md; judge с `coherence` (#425) — eval/judge.coherence.md; judge с `tale` (#541) — eval/judge.tale.md; next_question / completeness со `spine` (#446, флаг book_assembler) — next_question.v2.md, completeness.v2.md, completeness.nextv2.md. undefined — обычный prompts/<step>.md (версия и кэш как раньше).
 */
export function promptVariant(step: AiStep, input: unknown): string | undefined {
  const o = (input && typeof input === "object" ? input : {}) as { to?: unknown; next?: unknown; golden?: unknown; coherence?: unknown; spokenLangs?: unknown };
  // #300 (флаг spoken_kk): рассказ с казахским — prompts/transcribe.kk.md; ru + корё мар — transcribe.md, как раньше
  if (step === "transcribe" && Array.isArray(o.spokenLangs) && o.spokenLangs.includes("kk")) return "kk";
  // Л2d (флаги spoken_en / spoken_uk): рассказ по-украински / по-английски — prompts/transcribe.uk.md / transcribe.en.md
  if (step === "transcribe" && Array.isArray(o.spokenLangs) && o.spokenLangs.includes("uk")) return "uk";
  if (step === "transcribe" && Array.isArray(o.spokenLangs) && o.spokenLangs.includes("en")) return "en";
  // Л9b (#1423, флаг spoken_ko): рассказ по-корейски («По-корейски» на /start) — prompts/transcribe.ko.md. Корё мар (koryo) —
  // не ko: ru + корё мар — transcribe.md, версия и кэш прежние (тест)
  if (step === "transcribe" && Array.isArray(o.spokenLangs) && o.spokenLangs.includes("ko")) return "ko";
  // Л3b (#1328): подсказка en / uk без spokenLangs (например, «Нас понимают?» носителя) — те же промпты языка
  const hint = (o as { languageHint?: unknown }).languageHint;
  if (step === "transcribe" && !Array.isArray(o.spokenLangs) && (hint === "en" || hint === "uk")) return hint;
  // #418 (флаг spoken_mixed): пакеты kz / ua без kk в языке рассказа — languageHint mixed → prompts/transcribe.mixed.md.
  // RU+KR никогда не шлёт mixed без spokenLangs — у него transcribe.md, версия и кэш прежние (тест).
  if (step === "transcribe" && (o as { languageHint?: unknown }).languageHint === "mixed" && !Array.isArray(o.spokenLangs)) return "mixed";
  if (step === "translate") return typeof o.to === "string" ? o.to : DEFAULT_TRANSLATE_TO;
  // #446 (флаг book_assembler): интервью по костяку — spine во входе → свои промпты; без spine — версия и кэш прежние (тест)
  const spine = (o as { spine?: unknown }).spine;
  const nextSpine = (o.next && typeof o.next === "object" ? (o.next as { spine?: unknown }).spine : undefined) ?? undefined;
  if (step === "next_question" && spine) return "v2";
  if (step === "completeness" && (spine || nextSpine)) return o.next ? "nextv2" : "v2";
  if (step === "completeness" && o.next) return "next";
  // #494 (флаг book_assembler): обратный перевод казахской главы — eval/back_translate.kk.md; без lang — back_translate.md, версия и кэш прежние (тест)
  // #567 «б» п. 5: второй взгляд на major обратного перевода — eval/back_translate.confirm.md (ko и kk одним промптом)
  if (step === "back_translate" && (o as { confirm?: unknown }).confirm === true) return "confirm";
  if (step === "back_translate" && (o as { lang?: unknown }).lang === "kk") return "kk";
  if (step === "judge" && o.golden) return "golden"; // #256: eval/judge.golden.md
  if (step === "judge" && o.coherence) return "coherence"; // #425: eval/judge.coherence.md
  if (step === "judge" && (o as { tale?: unknown }).tale) return "tale"; // #541: eval/judge.tale.md — сюжет «Сказки 2.0»
  // ОТК (docs/v2/QUALITY_OTK.md): попарное сравнение и оценщик книги — prompts/judge-pairwise.md, prompts/judge-book.md
  if (step === "judge" && (o as { pairwise?: unknown }).pairwise) return "pairwise";
  if (step === "judge" && (o as { book?: unknown }).book) return "book";
  // чат D (флаг chapter_polish): судья фактов литературной записи — prompts/judge-polish.md
  if ((step === "judge" || step === "judge_pairwise") && (o as { polish?: unknown }).polish) return "polish";
  // #426 (флаг book_assembler): пары «уточнение → ответ» — prompts/edit.v2.md; без пар — edit.md, версия и кэш прежние (тест)
  if (step === "edit" && Array.isArray((o as { followups?: unknown }).followups)) return "v2";
  // волна 3a (флаг book_assembler): связка между главами — prompts/assemble.link.md; без link — assemble.md, версия и кэш прежние (тест)
  if (step === "assemble" && (o as { link?: unknown }).link) return "link";
  return undefined;
}

/**
 * #447 (флаг book_assembler): дополнения к промпту — отдельные файлы prompts/<step>.<имя>.md, которые дописываются к
 * основному промпту шага (один основной промпт на язык правит Влад, дополнение — правила режима). Перевод главы сборщика
 * целиком (`chapter`) — translate.chapter.md; повтор перевода на корейский по замечанию проверок (`retry_note`, #468) —
 * translate.retry.md (у казахского retry_note описан в самом translate.kk.md). Без этих полей дополнений нет: текст
 * промпта, версия и ключ ai_cache прежние (тест).
 */
export function promptAddenda(step: AiStep, input: unknown): string[] {
  // asr_v2 (флаг asr_v2): у живой расшифровки есть context (вопрос, конец прошлого ответа) → к prompts/transcribe*.md
  // дописывается prompts/transcribe.context.md. Без context — промпт, версия и ключ ai_cache прежние (тест).
  if (step === "transcribe") {
    const c = (input as { context?: { question?: unknown; prev?: unknown } } | null)?.context;
    return c && (typeof c.question === "string" || typeof c.prev === "string") ? ["context"] : [];
  }
  // #470 (флаг little_story): у сказки есть явные поля (grandchildren — хотя бы []) → к prompts/tale.md дописывается
  // prompts/tale.little.md («История для самых маленьких»: все внуки, пол, финал по выбору, внешность, портрет на страницу).
  // Сказка 1.0 этих полей не шлёт — промпт, версия и ключ ai_cache прежние (тест).
  // Л9b (#1431, решение Данила 18.12): сказка у книги без русского — `lang` во входе (не ru) → в конце prompts/<шаг>.<lang>.md
  // (tale, tale_v2, tale_plan): пиши на языке книги. Без поля — промпт, версия и ключ ai_cache прежние (тест).
  if (step === "tale" || step === "tale_v2" || step === "tale_plan") {
    const lang = (input as { lang?: unknown } | null)?.lang;
    const own = typeof lang === "string" && lang !== "ru" && /^[a-z]{2}$/.test(lang) && existsSync(path.join(process.cwd(), "prompts", `${step}.${lang}.md`)) ? [lang] : [];
    if (step !== "tale") return own;
    return [...(Array.isArray((input as { grandchildren?: unknown } | null)?.grandchildren) ? ["little"] : []), ...own];
  }
  // #495 (флаг book_assembler): глава из казахского оригинала (`lang: "kk"`) → к prompts/assemble.md дописывается
  // prompts/assemble.kk.md. Без поля — промпт, версия и ключ ai_cache сборки прежние (тест).
  // Л2b-1 (флаг book_any_lang): глава на другом языке рассказа (en, uk, ko) — prompts/assemble.<lang>.md, если он есть
  // (правила языков сборки — Л2b-2); файла нет — основной промпт без дополнения.
  // В3b (#1509, флаг book_editions): глава Короткой из двух разделов (chapterTitle — русское название объединённой главы,
  // lib/book/assemble/job.ts) → сразу после основного промпта prompts/assemble.merged.md (правило стыка разделов). Стандарт,
  // Полная и семьи без версии — промпт, версия и ключ ai_cache прежние (тест).
  if (step === "assemble") {
    const a = (input ?? {}) as { lang?: unknown; chapterTitle?: unknown };
    const merged = typeof a.chapterTitle === "string" && MERGED_CHAPTER_TITLES.has(a.chapterTitle) ? ["merged"] : [];
    const lang = a.lang;
    if (lang === "kk") return [...merged, "kk"];
    return [...merged, ...(typeof lang === "string" && /^[a-z]{2}$/.test(lang) && existsSync(path.join(process.cwd(), "prompts", `assemble.${lang}.md`)) ? [lang] : [])];
  }
  // Л2a (флаг interview_lang_full, #1279): язык вопросов ≠ ru → к промпту next_question / completeness (любого варианта)
  // дописывается prompts/<шаг>.<lang>.md: мостик и уточнение — сразу на языке рассказа. Без поля (ru) — промпт, версия и
  // ключ ai_cache прежние (тест).
  if (step === "next_question" || step === "completeness") {
    const lang = (input as { lang?: unknown } | null)?.lang;
    return lang === "kk" || lang === "ko" || lang === "en" || lang === "uk" ? [lang] : [];
  }
  // Флаг asr_v2: во входе edit есть asr_unsure (хотя бы []) → к prompts/edit.v2.md дописывается prompts/edit.asr.md
  // (ошибки распознавания по смыслу). Только у edit v2 (пары followups). Без поля — промпт, версия и ключ ai_cache прежние (тест).
  // Л4e (#1323, флаг book_any_lang): во входе edit есть lang (не ru) → в конце prompts/edit.native.md — история на языке
  // рассказа, без перевода на русский. Без поля — промпт, версия и ключ ai_cache прежние (тест).
  if (step === "edit") {
    const e = (input && typeof input === "object" ? input : {}) as { followups?: unknown; asr_unsure?: unknown; lang?: unknown };
    const out = Array.isArray(e.followups) && Array.isArray(e.asr_unsure) ? ["asr"] : [];
    return typeof e.lang === "string" && e.lang !== "ru" ? [...out, "native"] : out;
  }
  if (step !== "translate") return [];
  const o = (input && typeof input === "object" ? input : {}) as { from?: unknown; to?: unknown; chapter?: unknown; retry_note?: unknown };
  const out: string[] = [];
  // Л2b-1 (#1307): пара не из «родных» промпта (ru → ko, ru → kk, kk → ru) — «с какого / на какой» (translate.pair.md)
  if (typeof o.from === "string" && typeof o.to === "string" && !isNativeTranslatePair(o.from as BookLang, o.to as BookLang)) out.push("pair");
  if (o.chapter === true) out.push("chapter");
  if (typeof o.retry_note === "string" && (o.to === undefined || o.to === "ko")) out.push("retry");
  return out;
}

/**
 * ОТК: варианты шага judge, чьи промпты — часть продукта (подфлаг judge_pairwise) и лежат в prompts/ как
 * `judge-<вариант>.md` (правит Влад, как остальные промпты продукта), а не рядом с eval.
 */
export const PRODUCT_JUDGE_VARIANTS: readonly string[] = ["pairwise", "book", "polish"];

export function promptPath(step: AiStep, root = process.cwd(), variant?: string): string {
  // ОТК #609: попарный судья — свой шаг (свой маршрут), промпт тот же, что был у варианта judge + pairwise
  // чат D (#850): судья фактов литературной записи идёт шагом judge_pairwise (маршрут gpt-5.4 → gpt-5.4-mini), промпт свой
  if (step === "judge_pairwise") return path.join(root, "prompts", variant === "polish" ? "judge-polish.md" : "judge-pairwise.md");
  if (step === "judge" && variant && PRODUCT_JUDGE_VARIANTS.includes(variant)) return path.join(root, "prompts", `judge-${variant}.md`);
  // Д8b (флаг family_recipe_v2): имя шага — с подчёркиванием (ai_routes, ai_usage), файл промпта — prompts/recipe.extract.md
  if (step === "recipe_extract") return path.join(root, "prompts", "recipe.extract.md");
  const dir = EVAL_PROMPT_STEPS.includes(step) ? "eval" : "prompts";
  const v = step === "translate" ? (variant ?? DEFAULT_TRANSLATE_TO) : variant;
  if (v && /^[a-z][a-z0-9]{1,11}$/.test(v)) {
    const byVariant = path.join(root, dir, `${step}.${v}.md`);
    if (existsSync(byVariant)) return byVariant;
  }
  return path.join(root, dir, `${step}.md`);
}

export interface LoadedPrompt {
  text: string;
  version: string;
}

const cache = new Map<string, LoadedPrompt>();

export async function loadPrompt(step: AiStep, variant?: string, addenda: readonly string[] = []): Promise<LoadedPrompt> {
  const key = `${step}:${variant ?? ""}:${addenda.join("+")}`;
  const hit = cache.get(key);
  if (hit && process.env.NODE_ENV === "production") return hit;
  let text = await readFile(promptPath(step, process.cwd(), variant), "utf8");
  // #447: дополнения режима — в конец основного промпта (нет дополнений — текст и версия байт в байт как раньше)
  for (const a of addenda) {
    if (!/^[a-z][a-z0-9]{1,11}$/.test(a)) continue;
    text += `\n\n${await readFile(path.join(process.cwd(), "prompts", `${step}.${a}.md`), "utf8")}`;
  }
  const loaded = { text, version: sha256(text).slice(0, 12) };
  cache.set(key, loaded);
  return loaded;
}
