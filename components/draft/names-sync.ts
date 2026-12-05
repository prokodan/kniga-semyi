import "server-only";
// #412 (флаг family_review): правка имени в тексте главы попадает в словарь имён — и, как правка в словаре, в остальные
// главы (их перевод обновится в фоне). Флаг выключен — правка главы как раньше, словарь не трогаем.
import { bookOf, translateInBackground } from "@/app/api/families/[token]/entities/_lib";
import { requireFamily } from "@/app/api/_family/http";
import { entityService } from "@/lib/entities";
import { flag } from "@/lib/flags";
import { pipeline } from "@/lib/pipeline";
import type { DraftFields } from "./draft";
import { applyRenames, renamesFromDraft, type DraftRename } from "./names";

export interface DraftNames {
  /** Поля главы с новым написанием везде в этой главе */
  fields: DraftFields;
  renames: DraftRename[];
  /** После сохранения главы: переименовать записи словаря (замена в других главах + перевод в фоне) */
  apply(req: Request): Promise<string | null>;
}

/**
 * null — флаг выключен, глава ещё не готова или имена словаря не менялись. Ошибка (ссылка, база) — тоже null:
 * проверки ссылки и главы делает saveDraft, словарь правке главы не мешает.
 */
export async function planDraftNames(storyId: string, token: string, fields: DraftFields): Promise<DraftNames | null> {
  try {
    return await plan(storyId, token, fields);
  } catch (e) {
    console.warn("[draft] словарь:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function plan(storyId: string, token: string, fields: DraftFields): Promise<DraftNames | null> {
  const { family } = await requireFamily(token);
  if (!flag("family_review", { familyId: family.id, labs: family.labs ?? null })) return null;
  const before = await pipeline.view(storyId, { token });
  if (before.isFollowup || !before.text_ru) return null;
  const svc = entityService();
  const renames = renamesFromDraft({ title: before.title ?? "", quote: before.quote ?? "", text_ru: before.text_ru }, fields, await svc.list(family.id));
  if (!renames.length) return null;
  return {
    fields: applyRenames(fields, renames),
    renames,
    async apply(req) {
      const { langs, opts: book } = bookOf(family);
      // правка текста главы (/draft) — не правка древа / словаря: остальные главы — как раньше, без слоя name_spelling
      const opts = { ...book, spelling: false };
      const done: string[] = [];
      for (const r of renames) {
        try {
          const change = await svc.edit(family.id, r.id, { name_ru: r.to }, opts);
          translateInBackground(req, token, change, langs);
          const others = change.retranslate.filter((id) => id !== storyId).length;
          done.push(`«${r.from}» → «${r.to}»${others ? ` (ещё в ${others} ${others === 1 ? "главе" : "главах"})` : ""}`);
        } catch (e) {
          console.warn(`[draft] словарь «${r.from}» → «${r.to}»:`, (e as Error).message);
        }
      }
      return done.length ? `В словаре имён тоже поправили: ${done.join(", ")}.` : null;
    },
  };
}
