import "server-only";
// #235 древо семьи: собрать (без ИИ), разложить, править. Флаг family_tree проверяют вызывающие (страница, PDF).
import { applyPlan, planIsEmpty, planTree, type TreeSource } from "./build";
import { layoutTree, type LayoutOptions, type TreeModel } from "./layout";
import { applyPlanToRepo, getTreeRepo, type TreeRepo } from "./repo";
export { entityPhotoPath } from "./repo";
import { createTreeEditor } from "./edit";
import { saveSpelling } from "@/lib/spelling/store";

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
  const src = await repo.load(familyId);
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

/** spelling — флаг name_spelling включён семье: новое имя человека древа — замена «было → стало» при показе глав (чат U). */
export function treeEditor(repo: TreeRepo = getTreeRepo(), opts: { spelling?: boolean } = {}) {
  return createTreeEditor({
    repo,
    load: async (familyId) => (await loadTree(familyId, { write: true, repo })).source,
    ...(opts.spelling ? { recordSpelling: (familyId: string, row: Parameters<typeof saveSpelling>[1]) => saveSpelling(familyId, row) } : {}),
  });
}

