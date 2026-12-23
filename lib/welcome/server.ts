import "server-only";
// Чат G3 (#840): приветствие рассказчика — состояние на сервере (families.welcome_autoplayed_at,
// welcome_done_at: рассказчик может открыть ссылку с другого телефона) и голос. Синтез — тем же путём, что вопросы интервью
// (lib/voice/synth.ts → planSpeech: роутер ИИ, шаг tts, выбранный голос, кэш voice_clips + бакет voice по хэшу текста,
// произношение имён — словарь семьи). В тексте имя рассказчика — синтез на семью.
import { getFamilyStore, MemoryFamilyStore, type FamilyView } from "@/lib/db/access";
import { welcomeDb } from "@/lib/db/tails";
import { planSpeech, prepareSpeech } from "@/lib/voice/synth";
import type { StyleLang } from "@/lib/voice/settings";
import { getVoiceStore } from "@/lib/voice/store";
import { flagFor } from "@/lib/source-flag";
import { recordAskLang } from "@/lib/voice/lang-voice";
import type { Locale } from "@/lib/i18n/locales";
import { storyLocale } from "@/lib/i18n/story-locale";
import { shouldAutoplay, showWelcome } from "./rules";
import { welcomeText, welcomeTextIn, type WelcomeText } from "./text";

/**
 * З1 (решение Данила 20.12, флаг interview_lang_full): язык экранов рассказчика — язык рассказа (то же решение, что у
 * движка и экрана записи: recordAskLang с флагами семьи). null — флаг выключен: экраны на языке интерфейса, как раньше.
 */
export function storyLocaleFor(view: FamilyView): Locale | null {
  const ctx = { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source };
  const on = (f: Parameters<typeof flagFor>[0]) => flagFor(f, ctx);
  return storyLocale(recordAskLang(view.storyteller?.spoken_langs, on), on("interview_lang_full"));
}

/** Текст приветствия: при языке рассказа — на нём (ru — как было), без флага — русский, как раньше. */
function textFor(view: FamilyView): { text: WelcomeText; lang?: StyleLang } {
  const loc = storyLocaleFor(view);
  const text = loc ? welcomeTextIn(view.storyteller?.name, loc) : welcomeText(view.storyteller?.name);
  // голос: язык рассказа — синтез текста как есть, со стилем на этом языке (как вопросы этих языков); ru — прежним путём.
  // #1675: казахское приветствие — тоже по-казахски (loc бывает kk только при флагах interview_lang_full и spoken_kk)
  return loc && loc !== "ru" ? { text, lang: loc } : { text };
}

export interface WelcomeState {
  /** Показать экран приветствия перед первым вопросом */
  show: boolean;
  /** Автозапуск голоса в этот заход */
  autoplay: boolean;
  text: WelcomeText;
}

/** Решение по семье. */
export function welcomeState(view: FamilyView): WelcomeState {
  return {
    show: showWelcome({ stories: view.stories.length, doneAt: view.family.welcome_done_at }),
    autoplay: shouldAutoplay(view.family.welcome_autoplayed_at),
    text: textFor(view).text,
  };
}

export type WelcomeMark = "playing" | "done";
const COLUMN = { playing: "welcome_autoplayed_at", done: "welcome_done_at" } as const;

/**
 * Записать шаг: playing — звук приветствия реально пошёл (welcome_autoplayed_at), done — «К первому вопросу»
 * (welcome_done_at). Только первый раз: уже стоит — не перезаписываем.
 */
export async function markWelcome(familyId: string, what: WelcomeMark): Promise<void> {
  const col = COLUMN[what];
  const at = new Date().toISOString();
  const db = welcomeDb(); // А3-9: lib/db/tails (supabase-js или Kysely)
  if (db) {
    try {
      await db.markOnce(familyId, col, at);
    } catch (e) {
      throw new Error(`welcome ${what}: ${(e as Error).message}`);
    }
    return;
  }
  const store = getFamilyStore();
  if (store instanceof MemoryFamilyStore) {
    const f = store.families.get(familyId);
    if (f && !f[col]) f[col] = at;
  }
}

/** Ссылки на звук приветствия (по порядку) или null — ещё синтезируется; failed — синтез упал, ждать нечего. */
export async function welcomeVoice(view: FamilyView, waitMs: number): Promise<{ urls: string[] | null; failed: boolean; background: Promise<unknown>[] }> {
  const { text, lang } = textFor(view);
  const plan = await planSpeech(text.spoken, { familyId: view.family.id, waitMs, ...(lang ? { lang } : {}) });
  return { urls: plan.urls, failed: plan.parts.some((p) => p.failed), background: plan.background };
}

/** Синтез заранее (страница книги, в after()): к нажатию «Записать первый рассказ» звук уже готов. Ошибки — только в лог. */
export async function prepareWelcomeVoice(view: FamilyView): Promise<void> {
  const { text, lang } = textFor(view);
  await (lang ? prepareSpeech(text.spoken, view.family.id, getVoiceStore(), lang) : prepareSpeech(text.spoken, view.family.id));
}
