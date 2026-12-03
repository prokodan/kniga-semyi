import "server-only";
// #201: строки для админки «Семьи» — Supabase (service-ключ) постранично или память сервера в локальном режиме.
// Токены семей уходят только в ссылки страницы /admin/families (под ADMIN_PIN), в логи — никогда.
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { clearLabOff, toggleLab } from "@/lib/flags/core";
import type { FlagName } from "@/lib/flags/registry";
import type { Book } from "@/lib/types";
import type { AdminFamilyRows, BookPick, FamilyPick, OrderPick, SpinePick, StoryPick, UsagePick } from "./families";
import type { SpineState } from "@/lib/interview/spine";

/** Supabase отдаёт не больше 1000 строк за запрос (max_rows) — читаем страницами. */
const PAGE = 1000;
const MAX_PAGES = 50;

async function all<T>(db: SupabaseClient, table: string, columns: string, notNull?: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    let q = db.from(table).select(columns);
    if (notNull) q = q.not(notNull, "is", null);
    const { data, error } = await q.order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

/**
 * Расход ИИ на семью (#204): строки с family_id (сказка, картинки, next_question) или story_id.
 * До workflow migrate колонки family_id нет — читаем как раньше, только по story_id.
 */
async function loadUsage(db: SupabaseClient): Promise<UsagePick[]> {
  const probe = await db.from("ai_usage").select("family_id").limit(1);
  if (probe.error) return all<UsagePick>(db, "ai_usage", "story_id, cost_usd", "story_id");
  const out: UsagePick[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await db
      .from("ai_usage")
      .select("story_id, family_id, cost_usd")
      .or("story_id.not.is.null,family_id.not.is.null")
      .gt("cost_usd", 0)
      .order("created_at", { ascending: true })
      .range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw new Error(`ai_usage: ${error.message}`);
    const rows = (data ?? []) as UsagePick[];
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

/**
 * #446: костяк сессий (sessions.state.spine) — только у семей, чьё интервью шло с флагом book_assembler. Ошибка (нет
 * колонки, фильтр по jsonb не сработал) — пусто: админка открывается, просто без «пробелов».
 */
async function loadSpines(db: SupabaseClient): Promise<SpinePick[]> {
  try {
    const { data, error } = await db
      .from("sessions")
      .select("family_id, started_at, spine:state->spine")
      .not("state->spine", "is", null)
      .order("started_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as { family_id: string; started_at: string; spine: SpineState | null }[])
      .filter((r) => r.spine && typeof r.spine === "object")
      .map((r) => ({ family_id: r.family_id, started_at: r.started_at, spine: r.spine! }));
  } catch (e) {
    console.warn("[admin/families] костяк сессий:", e instanceof Error ? e.message : e);
    return [];
  }
}

type MemoryGlobals = {
  __bookMemory?: Map<string, { book: Book }>;
  __demoOrderStore?: { orders: OrderPick[] };
};

export async function loadAdminFamilyRows(): Promise<{ source: "supabase" | "memory"; rows: AdminFamilyRows }> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const g = globalThis as MemoryGlobals;
    return {
      source: "memory",
      rows: structuredClone({
        families: [...(store.families?.values() ?? [])] as FamilyPick[],
        stories: [...(store.stories?.values() ?? [])] as StoryPick[],
        books: [...(g.__bookMemory?.values() ?? [])].map(({ book }) => book) as BookPick[],
        orders: [...(g.__demoOrderStore?.orders ?? [])],
        usage: [] as UsagePick[],
      }),
    };
  }
  const [families, stories, books, orders, usage, spines] = await Promise.all([
    // "*", а не список колонок: labs (#223) появится после workflow migrate — до этого страница не должна падать
    all<FamilyPick>(db, "families", "*"),
    all<StoryPick>(db, "stories", "id, family_id, status, parent_story_id, question_id, block"),
    all<BookPick>(db, "books", "family_id, status, page_count, created_at"),
    all<OrderPick>(db, "demo_orders", "family_id, product, amount_kzt, extras, status, created_at"),
    loadUsage(db),
    loadSpines(db),
  ]);
  return { source: "supabase", rows: { families, stories, books, orders, usage, spines } };
}

/**
 * #223: включить / выключить флаг семье (families.labs). Только из server action под ADMIN_PIN.
 * Колонки ещё нет (migrate не прошёл) → понятная ошибка, ничего не меняется.
 */
export async function setFamilyLab(familyId: string, name: FlagName, on: boolean): Promise<string[]> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const f = store.families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    f.labs = toggleLab(f.labs, name, on);
    return f.labs;
  }
  const { data, error } = await db.from("families").select("labs").eq("id", familyId).maybeSingle();
  if (error) throw new Error(/labs/.test(error.message) ? "колонки families.labs ещё нет — дождитесь workflow migrate" : error.message);
  if (!data) throw new Error("семья не найдена");
  const labs = toggleLab((data as { labs: string[] | null }).labs, name, on);
  const up = await db.from("families").update({ labs }).eq("id", familyId);
  if (up.error) throw new Error(up.error.message);
  return labs;
}

/** Чат P4: снять у семьи запрет "!имя" (флаг снова решают окружение и labs). */
export async function clearFamilyLabOff(familyId: string, name: FlagName): Promise<string[]> {
  const labs = clearLabOff(await readFamilyLabs(familyId), name);
  await setFamilyLabs(familyId, labs);
  return labs;
}

async function readFamilyLabs(familyId: string): Promise<string[] | null> {
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    return f.labs ?? null;
  }
  const { data, error } = await db.from("families").select("labs").eq("id", familyId).maybeSingle();
  if (error) throw new Error(/labs/.test(error.message) ? "колонки families.labs ещё нет — дождитесь workflow migrate" : error.message);
  if (!data) throw new Error("семья не найдена");
  return (data as { labs: string[] | null }).labs;
}

/**
 * Чат P4: режим семьи — labs переписываются целиком одной операцией (один update). Только из server action под
 * ADMIN_PIN.
 */
export async function setFamilyLabs(familyId: string, labs: string[]): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    f.labs = [...labs];
    return;
  }
  const up = await db.from("families").update({ labs }).eq("id", familyId).select("id");
  if (up.error) throw new Error(/labs/.test(up.error.message) ? "колонки families.labs ещё нет — дождитесь workflow migrate" : up.error.message);
  if (!up.data?.length) throw new Error("семья не найдена");
}

/** Чат P4: что нужно знать о семье перед сменой режима — источник (основа v2), текущие labs и сколько у неё записей. */
export async function familyForMode(familyId: string): Promise<{ source: "family" | "kiosk"; labs: string[]; records: number }> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const f = store.families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    const records = [...(store.stories?.values() ?? [])].filter((s) => s.family_id === familyId).length;
    return { source: f.source === "kiosk" ? "kiosk" : "family", labs: [...(f.labs ?? [])], records };
  }
  // "*": labs / source — колонки миграций; до migrate запрос не должен падать
  const fam = await db.from("families").select("*").eq("id", familyId).maybeSingle();
  if (fam.error) throw new Error(fam.error.message);
  if (!fam.data) throw new Error("семья не найдена");
  const row = fam.data as { source?: string | null; labs?: string[] | null };
  const st = await db.from("stories").select("id", { count: "exact", head: true }).eq("family_id", familyId);
  if (st.error) throw new Error(`stories: ${st.error.message}`);
  return { source: row.source === "kiosk" ? "kiosk" : "family", labs: [...(row.labs ?? [])], records: st.count ?? 0 };
}
