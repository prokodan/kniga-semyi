import "server-only";
// Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» на сервере — состояние (lib/interview/recipe.ts), отметки семьи
// и карточки рецептов. Ответы — обычные истории рассказчика (голос шифруется и хранится как у остальных записей:
// /api/upload-url → /api/stories, files_enc), question_id = recipe-<n>-<пункт>[-more]; в главы, древо, словарь и сказки
// они не идут (isRecipeAnswer). Отметки «начат / пропущен пункт» и карточка после ИИ — family_decisions, kind = recipe_v2,
// key = <рассказчик>:<n>; решение «Не печатать» и перевод — как у прежнего рецепта (kind = recipe, key = id истории-ключа).
import { ai } from "@/lib/ai";
import { stableStringify, sha256 } from "@/lib/ai/util";
import { RECIPE_ITEMS, isRecipeAnswer, type RecipeItem } from "@/content/questions/recipe";
import { extractRecipe, recipeSourceText, type ExtractReason, type RecipeSource } from "@/lib/book/level/recipe-extract";
import type { FamilyRecipe } from "@/lib/book/level/recipe";
import type { AssembleLang } from "@/lib/book/assemble/lang-rules";
export { recipeLangOf, recipeLangs } from "@/lib/book/level/recipe-extract";
import { loadDecisions, saveDecision, type StoredDecision } from "@/lib/decisions/store";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { interviewRepo } from "@/lib/db/interview";
import type { Story } from "@/lib/types";
import { recipeFlow, type RecipeAnswerRow, type RecipeFlowState, type RecipeMark, type RecipeProgress } from "./recipe";

/** Версия правил карточки: меняется — сохранённые карточки считаются устаревшими (новый вызов ИИ, кэш по входу). */
const EXTRACT_VERSION = 1;

/** Что хранится о рецепте n рассказчика (family_decisions.payload, kind = recipe_v2). */
export interface StoredVoiceRecipe extends RecipeMark {
  /** Карточка после ИИ и проверок: hash — из каких ответов; recipe = null — карточки нет (reason) */
  extracted?: { hash: string; recipe: FamilyRecipe | null; reason: ExtractReason; confidence: number };
}

/** Рецепт блока для книги: карточка, номер и чей голос звучит по QR. */
export interface VoiceRecipe extends FamilyRecipe {
  n: number;
  voiceStoryId: string;
  /** Л3a (#1334, флаг book_any_lang): язык карточки (слова рассказчика), если это не русский */
  lang?: AssembleLang;
}


export const markKey = (storytellerId: string, n: number) => `${storytellerId}:${n}`;

function readMark(payload: unknown): StoredVoiceRecipe {
  if (!payload || typeof payload !== "object") return {};
  const o = payload as Record<string, unknown>;
  const skipped = Array.isArray(o.skipped) ? o.skipped.filter((x): x is RecipeItem => (RECIPE_ITEMS as readonly string[]).includes(x as string)) : [];
  const ex = o.extracted as StoredVoiceRecipe["extracted"] | undefined;
  return {
    ...(o.started === true ? { started: true } : {}),
    ...(skipped.length ? { skipped } : {}),
    ...(ex && typeof ex === "object" && typeof ex.hash === "string" ? { extracted: ex } : {}),
  };
}

/** Отметки рецептов рассказчика по номеру. */
export function marksOf(stored: readonly Pick<StoredDecision, "kind" | "key" | "payload">[], storytellerId: string): Record<number, StoredVoiceRecipe> {
  const out: Record<number, StoredVoiceRecipe> = {};
  for (const d of stored) {
    if (d.kind !== "recipe_v2" || !d.key.startsWith(`${storytellerId}:`)) continue;
    const n = Number(d.key.slice(storytellerId.length + 1));
    if (Number.isInteger(n) && n >= 1) out[n] = readMark(d.payload);
  }
  return out;
}

/** История семьи, как её отдаёт страница семьи (сводка без расшифровки). */
export type StoryRef = Pick<Story, "id" | "storyteller_id" | "question_id">;

/**
 * Ответы блока рассказчика с расшифровкой: сводка семьи (FamilyView.stories) расшифровки не несёт — дочитываем
 * только ответы блока (их не больше 3 × 8). База — репозиторий интервью; без базы — память процесса.
 */
export async function recipeRows(stories: readonly StoryRef[], storytellerId: string): Promise<RecipeAnswerRow[]> {
  const ids = stories.filter((s) => s.storyteller_id === storytellerId && isRecipeAnswer(s.question_id)).map((s) => s.id);
  if (!ids.length) return [];
  const db = interviewRepo();
  const store = db ? null : getFamilyStore();
  const full = db ? await Promise.all(ids.map((id) => db.getStory(id))) : ids.map((id) => (store instanceof MemoryFamilyStore ? (store.stories.get(id) ?? null) : null));
  // created_at: база через Kysely отдаёт Date, supabase-js и память — строку; порядок ответов — по ISO-строке
  return full
    .filter((s): s is Story => Boolean(s))
    .map((s) => ({ id: s.id, question_id: s.question_id, transcript: s.transcript, status: s.status, created_at: isoOf(s.created_at as unknown) }));
}

function isoOf(v: unknown): string {
  const d = v instanceof Date ? v : new Date(typeof v === "string" || typeof v === "number" ? v : NaN);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** Состояние блока для экрана записи. */
export async function recipeState(familyId: string, stories: readonly StoryRef[], storytellerId: string, o: { spokenRu?: boolean } = {}): Promise<RecipeFlowState & { rows: RecipeAnswerRow[] }> {
  const [stored, rows] = await Promise.all([loadDecisions(familyId).catch(() => [] as StoredDecision[]), recipeRows(stories, storytellerId)]);
  return { ...recipeFlow(rows, marksOf(stored, storytellerId), o), rows };
}

async function patchMark(familyId: string, storytellerId: string, n: number, fn: (m: StoredVoiceRecipe) => StoredVoiceRecipe): Promise<boolean> {
  const stored = await loadDecisions(familyId).catch(() => [] as StoredDecision[]);
  const cur = marksOf(stored, storytellerId)[n] ?? {};
  return saveDecision(familyId, "recipe_v2", markKey(storytellerId, n), { payload: fn(cur) as Record<string, unknown> });
}

/** «Записать рецепт» / «Записать ещё рецепт»: рецепт n начат. */
export const startRecipe = (familyId: string, storytellerId: string, n: number) => patchMark(familyId, storytellerId, n, (m) => ({ ...m, started: true }));

/** «Пропустить» вопрос рецепта (основной или уточнение). */
export const skipRecipeItem = (familyId: string, storytellerId: string, n: number, item: RecipeItem) =>
  patchMark(familyId, storytellerId, n, (m) => ({ ...m, started: true, skipped: [...new Set([...(m.skipped ?? []), item])] }));

/** Источник карточки из закрытого рецепта: ответы по существу (без отказов и пропусков). null — сказано слишком мало. */
export function recipeSource(p: RecipeProgress, lang?: AssembleLang): RecipeSource | null {
  if (!p.done || !p.answered) return null;
  const answers = p.items.filter((i) => i.status === "answered" && i.text.trim()).map((i) => ({ item: i.item, text: i.text }));
  if (!answers.length) return null;
  const ids = p.items.flatMap((i) => i.storyIds);
  const keyStoryId = p.items.find((i) => i.item === "dish")?.storyIds[0] ?? ids[0]!;
  const voiceStoryId = p.items.find((i) => i.item === "steps" && i.status === "answered")?.storyIds[0] ?? keyStoryId;
  return { n: p.n, keyStoryId, voiceStoryId, answers, ...(lang ? { lang } : {}) };
}

export const sourceHash = (src: RecipeSource): string => sha256(stableStringify({ v: EXTRACT_VERSION, text: recipeSourceText(src.answers), lang: src.lang ?? "ru" })).slice(0, 16);

/**
 * Карточки рецептов рассказчика для книги — только сохранённые (страница книги и PDF ИИ не зовут). `run` — разложить
 * закрытые рецепты, у которых карточки ещё нет или ответы поменялись (ручка блока после последнего ответа и толчок
 * страницы семьи); ИИ недоступен — попробуем при следующем толчке.
 */
export async function voiceRecipes(
  familyId: string,
  stories: readonly StoryRef[],
  storytellerId: string,
  /**
   * Л3a (#1334): lang — язык рассказа для карточки (recipeLangOf); нет — русский, как всегда. П3 (#1474): keptLang —
   * язык карточки, сохранённой при book_any_lang (recipeLangs): она показывается и после отката флага и не разбирается
   * заново по-русски.
   */
  o: { run?: boolean; spokenRu?: boolean; lang?: AssembleLang; keptLang?: AssembleLang } = {},
): Promise<VoiceRecipe[]> {
  const rows = await recipeRows(stories, storytellerId);
  if (!rows.length) return [];
  const stored = await loadDecisions(familyId).catch(() => [] as StoredDecision[]);
  const marks = marksOf(stored, storytellerId);
  const flow = recipeFlow(rows, marks, o.spokenRu === false ? { spokenRu: false } : {});
  const out: VoiceRecipe[] = [];
  for (const p of flow.recipes) {
    let src = recipeSource(p, o.lang);
    if (!src) continue;
    let hash = sourceHash(src);
    let ex = marks[p.n]?.extracted;
    if (!o.lang && o.keptLang && ex?.recipe && ex.hash !== hash) {
      const kept = recipeSource(p, o.keptLang)!;
      const keptHash = sourceHash(kept);
      if (ex.hash === keptHash) [src, hash] = [kept, keptHash];
    }
    if ((!ex || ex.hash !== hash || ex.reason === "unavailable") && o.run) {
      const got = await extractRecipe(ai, src, { familyId });
      ex = { hash, recipe: got.recipe, reason: got.reason, confidence: got.confidence };
      await patchMark(familyId, storytellerId, p.n, (m) => ({ ...m, extracted: ex }));
      // без текста рассказа: только номер рецепта и причина (приватность №1)
      if (!got.recipe) console.log(`[recipe_v2] ${familyId.slice(0, 8)}: рецепт ${p.n} без карточки — ${got.reason}${got.outside ? ` (${got.outside})` : ""}`);
    }
    if (ex?.hash === hash && ex.recipe) out.push({ ...ex.recipe, storyId: src.keyStoryId, n: p.n, voiceStoryId: src.voiceStoryId, ...(src.lang && src.lang !== "ru" ? { lang: src.lang } : {}) });
  }
  return out;
}

/** Ответ записан, но расшифровки ещё нет (экран подождёт и спросит ещё раз). */
export function transcriptPending(rows: readonly RecipeAnswerRow[], storyId: string): boolean {
  const s = rows.find((x) => x.id === storyId);
  return Boolean(s && !s.transcript?.trim() && s.status !== "failed" && s.status !== "skipped");
}
