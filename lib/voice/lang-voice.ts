import "server-only";
// Л4c (#1352, флаги interview_lang_full + spoken_en / spoken_uk; ТР4 — spoken_tr): голос вопросов на языке рассказа для экрана записи.
// Обобщение lib/voice/kk.ts: у ko / en / uk / tr вопрос уже приходит из движка на языке рассказа (engine.ts → speaker), его
// озвучивает /api/voice/speak — клипами библиотеки, где они есть, остальное живым синтезом (как у ru / kk, тот же порог
// ожидания). Здесь — чистое решение «на каком языке спрашивать» и ▶ образцы для листа «На каком языке спрашивать?».
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { questionLangOf } from "@/lib/interview/phrases/lang";
import type { PhraseLang } from "@/lib/interview/phrases";
import { bankQuestionsIn, voicedLangs, type LibraryLang } from "./library-texts";
import { ready } from "./kk";
import { libraryLinks } from "./synth";
import type { VoiceStore } from "./store-types";

/** Языки, на которых движок сам переводит вопрос (QuestionView.ru уже на языке рассказа), — голос как у ru. */
export const NATIVE_ASK_LANGS = ["ko", "en", "uk", "tr"] as const; // ТР4: tr — голосом, как en / uk
export type NativeAskLang = (typeof NATIVE_ASK_LANGS)[number];
export const isNativeAskLang = (l: string | null | undefined): l is NativeAskLang => (NATIVE_ASK_LANGS as readonly string[]).includes(l ?? "");
/**
 * ТР2 (#1540, флаг spoken_tr): языки, на которых движок уже спрашивает, но голоса ещё нет: вопросы, отклики и ожидания только
 * текстом (textOnly экрана записи), речь экрана остаётся ru, приглашение рецепта — по-русски. ТР4: tr получил голос — список
 * пуст; оставлен для следующего языка (сначала текстом, потом голосом).
 */
export const TEXT_ONLY_ASK_LANGS: readonly PhraseLang[] = [];
export const isTextOnlyAskLang = (l: string | null | undefined): l is PhraseLang => (TEXT_ONLY_ASK_LANGS as readonly string[]).includes(l ?? "");

type LangFlag = "interview_lang_full" | "spoken_kk" | "spoken_en" | "spoken_uk" | "spoken_ko" | "spoken_tr";

/**
 * Язык вопросов рассказчика на экране записи — то же решение, что у движка (lib/interview/index.ts → questionLang):
 * без interview_lang_full — ru; kk / en / uk / ko («По-корейски», Л9b #1423) — только при флаге языка рассказа;
 * корё мар целиком → ko без флага, как раньше; tr — при spoken_tr (ТР2; с ТР4 — голосом).
 */
export function recordAskLang(spoken: readonly string[] | null | undefined, on: (flag: LangFlag) => boolean): PhraseLang {
  if (!on("interview_lang_full")) return "ru";
  const koryo = Boolean(spoken?.includes("koryo"));
  return questionLangOf(spoken, (l) =>
    l === "kk" ? on("spoken_kk") : l === "en" ? on("spoken_en") : l === "uk" ? on("spoken_uk") : l === "ko" ? koryo || on("spoken_ko") : l === "tr" ? on("spoken_tr") : true,
  );
}

/**
 * Голос у языка вопросов есть: язык с голосом в реестре (слой «вопросы» ссылается на lib/voice/*). Нет — вопросы только
 * текстом (пометка «вопросы будут текстом»), как Л2d. `voiced` — для тестов.
 */
export function askVoiced(lang: PhraseLang, voiced: readonly string[] = voicedLangs()): boolean {
  return lang === "ru" || voiced.includes(lang);
}

/** Сколько первых вопросов банка пробуем на образец. */
const TRY = 5;
/** Сколько ждём хранилище голоса, мс: образец не должен задерживать экран. */
const WAIT_MS = 1_200;

/**
 * ▶ образцы голоса ko / en / uk / tr для листа языка вопросов: первый вопрос банка языка с готовым клипом библиотеки (только
 * то, что есть; живого синтеза ради образца нет). Нет клипа / нет хранилища / не успели — образца нет.
 */
export async function langVoiceSamples(langs: readonly LibraryLang[], store?: VoiceStore): Promise<Partial<Record<LibraryLang, string>>> {
  if (!langs.length) return {};
  try {
    const want = langs.map((l) => [l, bankQuestionsIn(l).slice(0, TRY).map((q) => q.text)] as const);
    const all = want.flatMap(([, texts]) => texts);
    const links = await Promise.race([libraryLinks(all, store), new Promise<never[]>((r) => setTimeout(() => r([]), WAIT_MS))]);
    const out: Partial<Record<LibraryLang, string>> = {};
    for (const [l, texts] of want) {
      const url = texts.map((t) => links.find((x) => x.text === t || t.startsWith(x.text))?.url).find(Boolean);
      if (url) out[l] = url;
    }
    return out;
  } catch {
    return {}; // образец — не повод ронять экран записи
  }
}

/** Языки блока «Рецепт семьи», у которых есть свои тексты (kk — lib/voice/kk.ts, ko — с Л3c). */
export type RecipeLang = "kk" | "ko";

/**
 * Блок «Рецепт семьи»: русская фраза экрана → фраза на языке рассказа, только где у всего текста готов клип библиотеки
 * (#1352: у ko клипы `ko:recipe-…` есть). Нет клипа — фраза звучит, как раньше, по-русски.
 */
export function recipeVoiceIn(lang: RecipeLang, store?: VoiceStore): Promise<Record<string, string>> {
  const lines = [...Object.values(RECIPE_QUESTIONS).map((q) => q.text), ...Object.values(RECIPE_PHRASES), ...Object.values(RECIPE_CLARIFY)];
  return ready(
    lines.flatMap((l) => (l[lang]?.trim() ? [[l.ru, l[lang].trim()] as const] : [])),
    store,
  );
}
