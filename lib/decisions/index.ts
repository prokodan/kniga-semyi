import { translate, type Key, type Vars } from "@/lib/i18n/translate";
import "server-only";
// #414 п. 6 (флаг family_review): «семья подтвердила» на сервере. Один вход для всех видов решений. Волна 5 (чат E, #452,
// флаг book_assembler): блок «Решения» на странице семьи добавил свои виды сюда — decideByFamily: противоречие между
// главами, расхождение с анкетой, неразборчивое место («оставить как есть» / «вернуть вопрос»), «Рецепт семьи»
// (печатать / не печатать) и показ главы (главой / рассказами — то же правило и то же поле, что в /admin/chapters).
// Текст книги эти решения не меняют.
import type { ProfileConflict, ProfileField } from "@/lib/book/level/profile";
import { planReview } from "@/lib/book/level/review";
import { decisionsDb, type DecisionsDb } from "@/lib/db/decisions";
import { entityService } from "@/lib/entities";
import { treeEditor } from "@/lib/tree";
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
  /** Что сказать семье (по-русски, как было) */
  message: string;
  /** Ф2 (#1450): то же на языке интерфейса — ключ словаря (tl.dec.*); нет — только message */
  i18n?: { key: Key; vars?: Vars };
  /** Решение о показе главы поменялось — главе нужен шаг сборщика (перевод, связка) */
  chapter?: Pick<BookChapter, "family_id" | "storyteller_id" | "block">;
}

const KEY = /^[0-9a-f-]{8,64}$/i;

const DONE: Readonly<Partial<Record<DecisionChoice, Key>>> = {
  keep: "tl.dec.done.keep",
  reopen: "tl.dec.done.reopen",
  show: "tl.dec.done.show",
  hide: "tl.dec.done.hide",
};

/** Ответ семье: русский текст (как было) и ключ словаря для языка интерфейса. */
const say = (ok: boolean, key: Key, vars?: Vars): Decided => ({ ok, message: translate("ru", key, vars), i18n: vars ? { key, vars } : { key } });

/** Решение семьи по вопросу блока «Решения». Недопустимый ответ ничего не меняет. */
export async function decideByFamily(familyId: string, ref: { type: DecisionKind; id: string }, choice: DecisionChoice): Promise<Decided> {
  if (!KEY.test(ref.id) || !CHOICES_BY_KIND[ref.type]?.includes(choice)) return say(false, "tl.dec.err.answer");
  if (ref.type === "chapter") return decideChapter(familyId, ref.id, choice);
  // «Как в рассказе» правит анкету, а не решение: нужен сам вопрос (applyProfileFromStory)
  // «Проверьте слово» меняет текст рассказа — своё действие (applyWordCheck), не общее решение
  if (choice === "story" || ref.type === "asr") return say(false, "tl.dec.err.answer");
  // «вернуть вопрос» и «печатать рецепт» (так по умолчанию) — снять решение
  const saved = await saveDecision(familyId, ref.type, ref.id, { choice: choice === "reopen" || choice === "show" ? null : choice });
  const done = DONE[choice];
  return saved ? (done ? say(true, done) : { ok: true, message: "" }) : say(false, "tl.dec.err.later");
}

/** Показ главы: то же правило, что у команды в /admin/chapters (planReview), и то же поле book_chapters.review. */
async function decideChapter(familyId: string, id: string, choice: DecisionChoice): Promise<Decided> {
  const db = decisionsDb();
  if (!db) return say(false, "tl.dec.err.later");
  const row = await db.chapterRow(familyId, id);
  if (!row) return say(false, "tl.dec.err.chapter");
  const plan = planReview(row, choice, FAMILY_BY);
  if (!plan.ok) return { ok: false, message: plan.message, i18n: { key: "tl.dec.err.view" } };
  const failed = await db.setChapterReview(familyId, id, plan.review);
  if (failed) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}/${row.block}: показ главы — ${failed}`);
    return say(false, "tl.dec.err.later");
  }
  console.log(`[decisions] ${familyId.slice(0, 8)}/${row.block}: семья — ${choice}`);
  const message = choice === "reset" ? translate("ru", "tl.dec.done.reset") : plan.message;
  const key: Key = choice === "reset" ? "tl.dec.done.reset" : choice === "stories" ? "tl.dec.done.stories" : "tl.dec.done.chapter";
  return { ok: true, message, i18n: { key }, chapter: { family_id: row.family_id, storyteller_id: row.storyteller_id, block: row.block } };
}

/**
 * U1 (#770): поля анкеты, которые «Как в рассказе» может поправить сама — год и место рождения (storytellers);
 * #772 — имя мамы / папы, вписанное семьёй на древе (человек древа получает имя из рассказа).
 */
export const STORY_FIXABLE: readonly ProfileField[] = ["birth_year", "birth_place", "mother", "father"];

/**
 * U1 (#770, флаг book_nav): «Как в рассказе» — анкета рассказчика берёт значение из рассказа (год или место рождения).
 * Вопрос после этого исчезает сам: анкета и рассказ совпали. Обложка книги — из анкеты, поэтому книга пересоберётся.
 * #772: имя мамы / папы — переименовать человека древа, которого вписала семья, тем же редактором древа, что «Исправить»
 * на древе (treeEditor: тексты глав не меняются; такое имя уже есть у человека из рассказов — это он и есть, склеиваем).
 */
export async function applyProfileFromStory(familyId: string, storytellerId: string, c: ProfileConflict): Promise<Decided> {
  if (!STORY_FIXABLE.includes(c.field)) return say(false, "tl.dec.err.tree");
  const db = decisionsDb();
  if (!db) return say(false, "tl.dec.err.later");
  if (c.field === "mother" || c.field === "father") return renameParent(db, familyId, storytellerId, c);
  const year = Number(c.story.value);
  const patch = c.field === "birth_year" ? (Number.isInteger(year) && year >= 1880 && year <= 2030 ? { birth_year: year } : null) : { birth_place: c.story.value.trim().slice(0, 120) };
  if (!patch) return say(false, "tl.dec.err.year");
  const failedPatch = await db.setStorytellerProfile(familyId, storytellerId, patch);
  if (failedPatch) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}: анкета по рассказу — ${failedPatch}`);
    return say(false, "tl.dec.err.later");
  }
  console.log(`[decisions] ${familyId.slice(0, 8)}: анкета ${c.field} — как в рассказе`);
  return say(true, "tl.dec.done.rebuild");
}

/** #772: найти родителя рассказчика, которого вписала семья (то же, что читает анкета — lib/book/level/profile-db.ts). */
export async function parentEntityId(db: DecisionsDb, familyId: string, storytellerId: string, c: Pick<ProfileConflict, "field" | "profile">): Promise<string | null> {
  const me = await db.storytellerEntityId(familyId, storytellerId);
  if (!me) return null;
  const ids = await db.parentIds(familyId, me);
  if (!ids.length) return null;
  const ent = await db.entitiesByIds(familyId, ids);
  const gender = c.field === "mother" ? "f" : "m";
  const found = ent.find((e) => e.source === "family" && e.gender === gender && e.name_ru.trim() === c.profile.trim());
  return found?.id ?? null;
}

async function renameParent(db: DecisionsDb, familyId: string, storytellerId: string, c: ProfileConflict): Promise<Decided> {
  const name = c.story.value.trim().slice(0, 80);
  if (!name) return say(false, "tl.dec.err.name");
  try {
    const id = await parentEntityId(db, familyId, storytellerId, c);
    if (!id) return say(false, "tl.dec.err.person");
    await treeEditor().update(familyId, id, { name });
  } catch (e) {
    console.warn(`[decisions] ${familyId.slice(0, 8)}: имя на древе по рассказу — ${e instanceof Error ? e.message : e}`);
    return e instanceof Error && e.name === "TreeEditError" ? { ok: false, message: e.message } : say(false, "tl.dec.err.later");
  }
  console.log(`[decisions] ${familyId.slice(0, 8)}: древо ${c.field} — как в рассказе`);
  return say(true, "tl.dec.done.rebuild");
}
