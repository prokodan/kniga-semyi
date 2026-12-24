import "server-only";
// К1 «Показ 2.0» (флаг kiosk_show_v2, #1145): книги для витрины зала. Отбор — двумя проверками: выборка из базы
// (show2Families: киоск с archive_consent + демо по списку) и чистый сторож show2Kind поверх неё (show2-core.ts).
// Главы — та же сборка, что у «▶ Показа» (buildShow, модель книги с аудиторией «киоск»: без голосов и ссылок с токеном),
// плюс казахский второй язык (RU | KZ). В лог — только счётчики, без имён и id семей.
import { buildShow, type ShowRows } from "./archive";
import { pickShow2, SHOW2_DEMO_IDS, toShowBooks, type Show2Kind } from "./show2-core";
import { loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import { loadViews } from "@/lib/book/view/audience";
import type { BookView } from "@/lib/book/view/types";
import { memoryRowsOf } from "@/lib/centers/memory-rows";
import { getDbOrNull } from "@/lib/db";
import { archiveDbSource } from "@/lib/db/api";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import type { ShowBook } from "@/components/kiosk/show2/types";

const pick = <T extends object, K extends keyof T>(o: T, keys: K[]) => Object.fromEntries(keys.map((k) => [k, o[k]])) as Pick<T, K>;

/** Ц4 (centers_v1): какие книги сейчас можно показывать залу — тот же отбор, что у показа, без глав. */
export async function loadShowIds(orgId: string): Promise<string[]> {
  const src = archiveDbSource();
  return src ? pickShow2(orgId, await src.show2Families(orgId, SHOW2_DEMO_IDS)).map((f) => f.id) : (await memoryShow(orgId)).map((f) => f.id);
}

/** Отбор без базы: npm run dev без ключей и тесты. */
async function memoryShow(orgId: string) {
  const all = [...((getFamilyStore() as Partial<MemoryFamilyStore>).families?.values() ?? [])];
  const marks = await memoryRowsOf(all.map((f) => f.id));
  return pickShow2(orgId, marks ? all.map((f) => ({ ...f, row: marks.get(f.id) ?? null })) : all);
}

async function rows(orgId: string): Promise<{ rows: ShowRows; kinds: Map<string, Show2Kind> }> {
  const src = archiveDbSource();
  if (!src) {
    // локальный режим без базы (npm run dev без ключей, тесты)
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const fams = await memoryShow(orgId);
    const ids = new Set(fams.map((f) => f.id));
    return {
      kinds: new Map(fams.map((f) => [f.id, f.kind])),
      rows: {
        families: fams.map((f) => pick(f, ["id", "name", "is_demo", "created_at"])),
        storytellers: [...(store.storytellers?.values() ?? [])]
          .filter((s) => ids.has(s.family_id))
          .map((s) => pick(s, ["id", "family_id", "name", "name_ko", "birth_year", "birth_place", "created_at"])),
        stories: [...(store.stories?.values() ?? [])]
          .filter((s) => ids.has(s.family_id) && s.status === "ready" && !s.parent_story_id)
          .map((s) => pick(s, ["id", "family_id", "storyteller_id", "block", "title", "title_ko", "quote", "quote_ko", "text_ru", "text_ko", "created_at"])),
      },
    };
  }
  const fams = pickShow2(orgId, await src.show2Families(orgId, SHOW2_DEMO_IDS)); // вторая проверка — сторож
  const kinds = new Map(fams.map((f) => [f.id, f.kind]));
  const families = fams.map((f) => pick(f, ["id", "name", "is_demo", "created_at"]));
  if (families.length === 0) return { kinds, rows: { families, storytellers: [], stories: [] } };
  const { storytellers, stories } = await src.showContent(orgId, families.map((f) => f.id));
  const db = getDbOrNull();
  const texts = db ? await loadStoryTexts(db, stories.map((s) => s.id)) : [];
  // Л6b (#1382): строки story_texts — и сырыми: у истории на языке рассказа текст только в них (buildShow)
  return { kinds, rows: { families, storytellers, stories: stories.map((s) => withStoryTexts(s, texts)), ...(texts.length ? { texts } : {}) } };
}

export async function loadShow2(orgId: string): Promise<ShowBook[]> {
  const { rows: r, kinds } = await rows(orgId);
  if (r.families.length === 0) return [];
  // модель книги киоска (связные главы, RU | KR / RU | KZ); не прочиталась — семья показывается рассказами
  const views = await loadViews(
    r.families.map((f) => f.id),
    { audience: "kiosk" },
  ).catch(() => new Map<string, BookView>());
  const books = toShowBooks(buildShow({ ...r, views }, { kk: true }), kinds);
  console.info(`[show2] книг: ${books.length} (демо ${books.filter((b) => b.kind === "demo").length}), глав: ${books.reduce((n, b) => n + b.chapters.length, 0)}`);
  return books;
}
