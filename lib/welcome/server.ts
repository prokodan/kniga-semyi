import "server-only";
// Чат G3 (флаг welcome_intro, #840): приветствие рассказчика — состояние на сервере (families.welcome_autoplayed_at,
// welcome_done_at: рассказчик может открыть ссылку с другого телефона) и голос. Синтез — тем же путём, что вопросы интервью
// (lib/voice/synth.ts → planSpeech: роутер ИИ, шаг tts, выбранный голос, кэш voice_clips + бакет voice по хэшу текста,
// произношение имён — словарь семьи). В тексте имя рассказчика — синтез на семью.
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, MemoryFamilyStore, type FamilyView } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { planSpeech, prepareSpeech } from "@/lib/voice/synth";
import { shouldAutoplay, showWelcome } from "./rules";
import { welcomeText, type WelcomeText } from "./text";

export interface WelcomeState {
  /** Флаг welcome_intro у семьи */
  on: boolean;
  /** Показать экран приветствия перед первым вопросом */
  show: boolean;
  /** Автозапуск голоса в этот заход */
  autoplay: boolean;
  text: WelcomeText;
}

export function welcomeOn(view: FamilyView): boolean {
  return flag("welcome_intro", { familyId: view.family.id, labs: view.family.labs ?? null });
}

/** Решение по семье. Флаг выключен — show: false, остальное не читается. */
export function welcomeState(view: FamilyView): WelcomeState {
  const on = welcomeOn(view);
  return {
    on,
    show: showWelcome({ on, stories: view.stories.length, doneAt: view.family.welcome_done_at }),
    autoplay: shouldAutoplay(view.family.welcome_autoplayed_at),
    text: welcomeText(view.storyteller?.name),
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
  const db = getDbOrNull();
  if (db) {
    const { error } = await db.from("families").update({ [col]: at }).eq("id", familyId).is(col, null);
    if (error) throw new Error(`welcome ${what}: ${error.message}`);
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
  const plan = await planSpeech(welcomeText(view.storyteller?.name).spoken, { familyId: view.family.id, waitMs });
  return { urls: plan.urls, failed: plan.parts.some((p) => p.failed), background: plan.background };
}

/** Синтез заранее (страница книги, в after()): к нажатию «Записать первый рассказ» звук уже готов. Ошибки — только в лог. */
export async function prepareWelcomeVoice(view: FamilyView): Promise<void> {
  await prepareSpeech(welcomeText(view.storyteller?.name).spoken, view.family.id);
}
