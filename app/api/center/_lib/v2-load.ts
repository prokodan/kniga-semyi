import "server-only";
// #587 «Киоск на v2»: данные книги 2.0 для кабинета центра — только семьи киоска со сборщиком книги (флаг
// book_assembler: из labs семьи или окружения). Нет таких семей — ни одного лишнего запроса после списка семей, кабинет v1.
// Любая ошибка чтения глав / рецептов — пусто: кабинет открывается, семья показывается рассказами, как раньше.
import { getBookLevel } from "@/lib/book/build";
import { chapterListenPath } from "@/lib/book/qr";
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { BookChapter, Family, Story, Storyteller } from "@/lib/types";
import { buildV2Family, type CenterV2Family, type V2Input, type V2Recipe } from "./v2";

type FamilyPick = Pick<Family, "id" | "access_token" | "source" | "is_demo"> & { labs?: string[] | null };
type StPick = Pick<Storyteller, "id" | "family_id" | "created_at">;
type StoryPick = Pick<Story, "family_id" | "block" | "status" | "parent_story_id" | "storyteller_id">;

const ctxOf = (f: FamilyPick) => ({ familyId: f.id, labs: f.labs ?? null });

/** Семья со сборщиком книги — показываем v2. */
export function isV2Family(f: FamilyPick): boolean {
  return f.source === "kiosk" && flag("book_assembler", ctxOf(f));
}

async function recipesOf(familyId: string): Promise<V2Recipe[]> {
  const level = await getBookLevel(familyId).catch(() => null);
  return (level?.recipeCards ?? []).map((r) => ({ storyId: r.storyId, dish: r.dish, cook: r.cook, ingredients: r.ingredients, steps: r.steps }));
}

interface Rows {
  families: FamilyPick[];
  storytellers: StPick[];
  stories: StoryPick[];
  chapters: BookChapter[];
}

async function rows(ids: readonly string[] | null): Promise<Rows> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const families = [...(store.families?.values() ?? [])].filter((f) => (ids ? ids.includes(f.id) : true) && isV2Family(f));
    const keep = new Set(families.map((f) => f.id));
    return structuredClone({
      families,
      storytellers: [...(store.storytellers?.values() ?? [])].filter((s) => keep.has(s.family_id)),
      stories: [...(store.stories?.values() ?? [])].filter((s) => keep.has(s.family_id)),
      chapters: [], // глав сборщика без базы нет — разделы показываются рассказами
    });
  }
  // "*": labs — колонка из миграции #223 (как в lib/interview)
  let q = db.from("families").select("*").eq("source", "kiosk");
  if (ids) q = q.in("id", [...ids]);
  const fam = await q.limit(2000);
  if (fam.error) throw new Error(`книга 2.0: семьи — ${fam.error.message}`);
  const families = ((fam.data ?? []) as FamilyPick[]).filter(isV2Family);
  const keep = families.map((f) => f.id);
  if (keep.length === 0) return { families, storytellers: [], stories: [], chapters: [] };
  const [st, stories, chapters] = await Promise.all([
    db.from("storytellers").select("id, family_id, created_at").in("family_id", keep),
    db.from("stories").select("family_id, block, status, parent_story_id, storyteller_id").in("family_id", keep).limit(10_000),
    db.from("book_chapters").select("*").in("family_id", keep).limit(10_000),
  ]);
  if (st.error) throw new Error(`книга 2.0: рассказчики — ${st.error.message}`);
  if (stories.error) throw new Error(`книга 2.0: истории — ${stories.error.message}`);
  if (chapters.error) console.warn("[center] книга 2.0: главы сборщика не прочитаны —", chapters.error.message);
  return {
    families,
    storytellers: (st.data ?? []) as StPick[],
    stories: (stories.data ?? []) as StoryPick[],
    chapters: chapters.error ? [] : ((chapters.data ?? []) as BookChapter[]),
  };
}

/**
 * Книга 2.0 семей киоска: id семьи → главы-разделы со статусами, рецепты (details), древо. Семьи без book_assembler в
 * ответ не попадают. ids — только эти семьи (архив); null — все семьи киоска.
 */
export async function loadCenterV2(opts: { ids?: readonly string[] | null; details?: boolean } = {}): Promise<Map<string, CenterV2Family>> {
  const out = new Map<string, CenterV2Family>();
  if (opts.ids && opts.ids.length === 0) return out;
  const r = await rows(opts.ids ?? null);
  await Promise.all(
    r.families.map(async (f) => {
      const st = r.storytellers.filter((s) => s.family_id === f.id).sort((a, b) => a.created_at.localeCompare(b.created_at))[0] ?? null;
      const input: V2Input = {
        familyId: f.id,
        storytellerId: st?.id ?? null,
        tree: flag("family_tree", ctxOf(f)),
        token: f.access_token,
        stories: r.stories.filter((s) => s.family_id === f.id),
        rows: r.chapters.filter((c) => c.family_id === f.id),
        recipes: opts.details && flag("family_recipe", ctxOf(f)) ? await recipesOf(f.id) : [],
        listen: (storytellerId, block) => chapterListenPath(storytellerId, block),
      };
      out.set(f.id, buildV2Family(input));
    }),
  );
  return out;
}
