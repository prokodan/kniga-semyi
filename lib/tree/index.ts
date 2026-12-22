import "server-only";
// #235 древо семьи: собрать (без ИИ), разложить, править. Флаг family_tree проверяют вызывающие (страница, PDF).
import { applyPlan, planIsEmpty, planTree, type TreeSource } from "./build";
import { layoutTree, type LayoutOptions, type TreeModel } from "./layout";
import { applyPlanToRepo, getTreeRepo, type TreeRepo } from "./repo";
export { entityPhotoPath } from "./repo";
import { createTreeEditor } from "./edit";
import { saveSpelling } from "@/lib/spelling/store";
import { treeFlags } from "./flags";
import { bookRepoOrNull } from "@/lib/db/book";
import { withNativeTexts } from "@/lib/book/texts";

export { TreeConflictError } from "./repo";
export { TreeEditError, type PlaceRole } from "./edit";
export type { LayoutOptions, TreeModel, TreeNode } from "./layout";

/**
 * Древо семьи. write — дописать в базу то, что автоматика нашла нового (идемпотентно, без ИИ): так древо
 * догоняет каждую новую главу и уже готовые семьи без backfill. Сбой записи — древо всё равно показывается.
 */
export async function loadTree(
  familyId: string,
  opts: { write?: boolean; viewer?: string | null; repo?: TreeRepo; layout?: LayoutOptions } = {},
): Promise<{ model: TreeModel; source: TreeSource }> {
  const repo = opts.repo ?? getTreeRepo();
  const src = withFlags(await withNativeChapters(await repo.load(familyId)));
  const plan = planTree(src);
  if (opts.write && !planIsEmpty(plan)) {
    try {
      await applyPlanToRepo(repo, familyId, plan);
    } catch (e) {
      console.warn(`[tree] ${familyId}: не записали автосборку — ${e instanceof Error ? e.message : e}`);
    }
  }
  const merged = applyPlan(src, plan);
  return { model: layoutTree(merged, plan.claims, opts.viewer, opts.layout), source: merged };
}

/**
 * Флаги древа — здесь, а не у каждого вызывающего: экран, правки, PDF, сказка и сборка главы должны видеть одно и то же древо.
 * kin_phrases (Р1в, #1688) — составное родство, tree_order (Р1г, #1689) — постоянный порядок в ряду.
 */
function withFlags(src: TreeSource): TreeSource {
  if (!src.family) return src;
  return { ...src, ...treeFlags(src.familyId, src.family) };
}

/**
 * Л6a (#1382, флаг book_any_lang): главы на языке рассказа (колонки text_ru пусты, оригинал — story_texts, Л4e) — с текстом
 * (русский перевод или оригинал: withNativeTexts), чтобы древо видело в них обращения («апам», «мама») и ответы о супруге.
 * Такая глава бывает только у семьи с флагом (её делает шаг edit Л4e), поэтому отдельной проверки флага здесь нет. Без
 * базы, без таких глав или сбой чтения — как было.
 */
async function withNativeChapters(src: TreeSource): Promise<TreeSource> {
  const empty = src.chapters.filter((c) => !c.text_ru?.trim()).map((c) => c.id);
  const books = bookRepoOrNull();
  if (!empty.length || !books) return src;
  try {
    return { ...src, chapters: withNativeTexts(src.chapters, await books.storyTexts(empty)) };
  } catch (e) {
    console.warn(`[tree] ${src.familyId.slice(0, 8)}: тексты на языке рассказа — ${e instanceof Error ? e.message : e}`);
    return src;
  }
}

/** spelling — флаг name_spelling включён семье: новое имя человека древа — замена «было → стало» при показе глав (чат U). */
export function treeEditor(repo: TreeRepo = getTreeRepo(), opts: { spelling?: boolean } = {}) {
  return createTreeEditor({
    repo,
    load: async (familyId) => (await loadTree(familyId, { write: true, repo })).source,
    ...(opts.spelling ? { recordSpelling: (familyId: string, row: Parameters<typeof saveSpelling>[1]) => saveSpelling(familyId, row) } : {}),
  });
}

