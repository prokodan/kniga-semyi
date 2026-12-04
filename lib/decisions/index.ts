import "server-only";
// #414 п. 6 (флаг family_review): «семья подтвердила» на сервере. Один вход для всех видов решений. Волна 5 (чат E, #452,
// флаг book_assembler): блок «Решения» на странице семьи добавил свои виды сюда — decideByFamily: противоречие между
// главами, расхождение с анкетой, неразборчивое место («оставить как есть» / «вернуть вопрос»), «Рецепт семьи»
// (печатать / не печатать) и показ главы (главой / рассказами — то же правило и то же поле, что в /admin/chapters).
// Текст книги эти решения не меняют.
import type { ProfileConflict, ProfileField } from "@/lib/book/level/profile";
import { planReview } from "@/lib/book/level/review";
import { getDbOrNull } from "@/lib/db";
import { entityService } from "@/lib/entities";
import type { BookChapter } from "@/lib/types";
import { CHOICES_BY_KIND, FAMILY_BY, type DecisionChoice, type DecisionKind, type DecisionRef } from "./shared";
import { saveDecision } from "./store";

export type { DecisionRef } from "./shared";
export { CONFIRMED_LABEL, ENTITY_CONFIRM_LABEL } from "./shared";

export interface Confirmed {
  ref: DecisionRef;
  /** Подтверждённое — как его теперь показывать (запись словаря и т. п.) */
  value: unknown;
}

/** Семья подтвердила: отметить «проверено семьёй» без правки. Повтор — без ошибки (уже подтверждено). */
export async function confirmByFamily(familyId: string, ref: DecisionRef): Promise<Confirmed> {
  switch (ref.type) {
    case "entity":
      return { ref, value: await entityService().confirm(familyId, ref.id) };
    default:
      // «подтвердить» вопрос блока «Решения» = оставить как есть
      return { ref, value: await decideByFamily(familyId, { type: ref.type, id: ref.id }, "keep") };
  }
}

export interface Decided {
  ok: boolean;
  /** Что сказать семье */
  message: string;
  /** Решение о показе главы поменялось — главе нужен шаг сборщика (перевод, связка) */
  chapter?: Pick<BookChapter, "family_id" | "storyteller_id" | "block">;
}

const KEY = /^[0-9a-f-]{8,64}$/i;

const DONE: Readonly<Record<DecisionChoice, string>> = {
  keep: "Оставили как есть.",
  reopen: "Вернули вопрос.",
  show: "Рецепт будет в книге — пересоберите PDF, чтобы он появился.",
  hide: "Рецепт в книгу не пойдёт — пересоберите PDF, чтобы он исчез.",
  stories: "",
  chapter: "",
  reset: "",
  story: "",
};

/** Решение семьи по вопросу блока «Решения». Недопустимый ответ ничего не меняет. */
export async function decideByFamily(familyId: string, ref: { type: DecisionKind; id: string }, choice: DecisionChoice): Promise<Decided> {
  if (!KEY.test(ref.id) || !CHOICES_BY_KIND[ref.type]?.includes(choice)) return { ok: false, message: "Не поняли ответ — обновите страницу и попробуйте ещё раз." };
  if (ref.type === "chapter") return decideChapter(familyId, ref.id, choice);
  // «Как в рассказе» правит анкету, а не решение: нужен сам вопрос (applyProfileFromStory)
  if (choice === "story") return { ok: false, message: "Не поняли ответ — обновите страницу и попробуйте ещё раз." };
  // «вернуть вопрос» и «печатать рецепт» (так по умолчанию) — снять решение
  const saved = await saveDecision(familyId, ref.type, ref.id, { choice: choice === "reopen" || choice === "show" ? null : choice });
  return saved ? { ok: true, message: DONE[choice] } : { ok: false, message: "Пока не получилось сохранить. Попробуйте ещё раз чуть позже." };
}

/** Показ главы: то же правило, что у команды в /admin/chapters (planReview), и то же поле book_chapters.review. */
async function decideChapter(familyId: string, id: string, choice: DecisionChoice): Promise<Decided> {
  const db = getDbOrNull();
  if (!db) return { ok: false, message: "Пока не получилось сохранить. Попробуйте ещё раз чуть позже." };
  const found = await db.from("book_chapters").select("*").eq("id", id).eq("family_id", familyId).maybeSingle();
  if (found.error || !found.data) return { ok: false, message: "Не нашли эту главу — обновите страницу." };
  const row = found.data as BookChapter;
  const plan = planReview(row, choice, FAMILY_BY);
  if (!plan.ok) return { ok: false, message: plan.message };
  const upd = await db.from("book_chapters").update({ review: plan.review }).eq("id", id).eq("family_id", familyId);
  if (upd.error) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}/${row.block}: показ главы — ${upd.error.message}`);
    return { ok: false, message: "Пока не получилось сохранить. Попробуйте ещё раз чуть позже." };
  }
  console.log(`[decisions] ${familyId.slice(0, 8)}/${row.block}: семья — ${choice}`);
  const message = choice === "reset" ? "Вернули, как было." : plan.message;
  return { ok: true, message, chapter: { family_id: row.family_id, storyteller_id: row.storyteller_id, block: row.block } };
}

/** U1 (#770): поля анкеты, которые «Как в рассказе» может поправить сама — год и место рождения (storytellers). */
export const STORY_FIXABLE: readonly ProfileField[] = ["birth_year", "birth_place"];

/**
 * U1 (#770, флаг book_nav): «Как в рассказе» — анкета рассказчика берёт значение из рассказа (год или место рождения).
 * Вопрос после этого исчезает сам: анкета и рассказ совпали. Обложка книги — из анкеты, поэтому книга пересоберётся.
 * Имена родителей правятся на древе (там «Исправить»), сюда не идут.
 */
export async function applyProfileFromStory(familyId: string, storytellerId: string, c: ProfileConflict): Promise<Decided> {
  if (!STORY_FIXABLE.includes(c.field)) return { ok: false, message: "Это поправьте на древе семьи." };
  const db = getDbOrNull();
  if (!db) return { ok: false, message: "Пока не получилось сохранить. Попробуйте ещё раз чуть позже." };
  const year = Number(c.story.value);
  const patch = c.field === "birth_year" ? (Number.isInteger(year) && year >= 1880 && year <= 2030 ? { birth_year: year } : null) : { birth_place: c.story.value.trim().slice(0, 120) };
  if (!patch) return { ok: false, message: "Не поняли год — поправьте анкету вручную." };
  const upd = await db.from("storytellers").update(patch).eq("id", storytellerId).eq("family_id", familyId);
  if (upd.error) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}: анкета по рассказу — ${upd.error.message}`);
    return { ok: false, message: "Пока не получилось сохранить. Попробуйте ещё раз чуть позже." };
  }
  console.log(`[decisions] ${familyId.slice(0, 8)}: анкета ${c.field} — как в рассказе`);
  return { ok: true, message: "Готово — книга пересоберётся." };
}
