import "server-only";
// #201: строки для админки «Семьи» — база через порт lib/db/admin (А3-7: Kysely или supabase-js) или память сервера в локальном режиме.
// А1е: имя читается, но наружу выходит только у демо и раскрытых семей — решает buildAdminFamilies (./families.ts).
// А1б: открытый токен из базы не читаем (его там и не будет после переноса) — демо и раскрытым семьям ссылку даёт
// serviceLinkToken (ссылка киоска / поддержки, отзывается «Перевыпустить ссылку»). В логи — никогда.
import { adminFamilies } from "@/lib/db/admin";
import type { AdminFamiliesDb } from "@/lib/db/admin";
import { getFamilyStore, serviceLinkToken, type MemoryFamilyStore } from "@/lib/db/access";
import { canSeeFamily } from "@/lib/privacy/label";
import { clearLabOff, toggleLab } from "@/lib/flags/core";
import type { FlagName } from "@/lib/flags/registry";
import type { Book } from "@/lib/types";
import type { AdminFamilyRows, BookPick, FamilyPick, OrderPick, OrderV2Pick, SpinePick, StoryPick, UsagePick } from "./families";
import { paymentsStore } from "@/lib/db/payments";
import { paymentsV2 } from "@/lib/payments/server";
import { AKNC } from "@/lib/centers/ids";
import { centerOf } from "@/lib/centers/books";
import { centersOn } from "@/lib/centers/on";
import { centerStore } from "@/lib/db/centers";

/**
 * #446: костяк сессий (sessions.state.spine) — только у семей, чьё интервью шло с флагом book_assembler. Ошибка (нет
 * колонки, фильтр по jsonb не сработал) — пусто: админка открывается, просто без «пробелов».
 */
async function loadSpines(db: AdminFamiliesDb): Promise<SpinePick[]> {
  try {
    return await db.spines();
  } catch (e) {
    console.warn("[admin/families] костяк сессий:", e instanceof Error ? e.message : e);
    return [];
  }
}

/** Ошибка про колонку labs (migrate ещё не прошёл) — понятным текстом; остальное — как есть. */
const labsError = (e: unknown): Error => {
  const m = e instanceof Error ? e.message : String(e);
  return new Error(/labs/.test(m) ? "колонки families.labs ещё нет — дождитесь workflow migrate" : m);
};

/** Ц1 (centers_v1): где книга — у какого центра. Флаг выключен или таблицы не прочитались — поля нет, решает прежний source. */
async function withPlaces(families: FamilyPick[]): Promise<FamilyPick[]> {
  const store = centersOn() ? centerStore() : null;
  if (!store) return families;
  try {
    const rows = await store.rowsOf(families.map((f) => f.id));
    const orgOf = (f: FamilyPick) => centerOf({ source: f.source, archive_consent: false }, rows.get(f.id))?.orgId ?? null;
    const label = new Map<string, string>();
    for (const id of new Set(families.map(orgOf)))
      if (id) label.set(id, id === AKNC ? "киоск АКНЦ" : `центр «${(await store.org(id))?.name ?? id}»`);
    return families.map((f) => ({ ...f, place: label.get(orgOf(f) ?? "") ?? null }));
  } catch (e) {
    console.warn("[admin/families] центры:", e instanceof Error ? e.message.slice(0, 120) : e);
    return families;
  }
}

type MemoryGlobals = {
  __bookMemory?: Map<string, { book: Book }>;
  __demoOrderStore?: { orders: OrderPick[] };
};

export async function loadAdminFamilyRows(revealed: ReadonlySet<string> = new Set()): Promise<{ source: "supabase" | "memory"; rows: AdminFamilyRows }> {
  const db = adminFamilies();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const g = globalThis as MemoryGlobals;
    return {
      source: "memory",
      rows: structuredClone({
        families: await withPlaces([...(store.families?.values() ?? [])] as FamilyPick[]),
        stories: [...(store.stories?.values() ?? [])] as StoryPick[],
        books: [...(g.__bookMemory?.values() ?? [])].map(({ book }) => book) as BookPick[],
        orders: [...(g.__demoOrderStore?.orders ?? [])],
        usage: [] as UsagePick[],
        ...(await loadOrdersV2()),
      }),
    };
  }
  const [rawFamilies, stories, books, orders, usage, spines] = await Promise.all([
    db.families(),
    db.stories(),
    db.books(),
    db.orders(),
    db.usage(),
    loadSpines(db),
  ]);
  // А1б: колонку access_token отбрасываем; ссылка — только демо и раскрытым (serviceLinkToken), сбой — без ссылки
  const families = await Promise.all(
    rawFamilies.map(async (f): Promise<FamilyPick> => ({
      ...f,
      access_token: canSeeFamily(f, revealed) ? await serviceLinkToken(f.id).catch(() => null) : null,
    })),
  );
  return { source: "supabase", rows: { families: await withPlaces(families), stories, books, orders, usage, spines, ...(await loadOrdersV2()) } };
}

/**
 * #223: включить / выключить флаг семье (families.labs). Только из server action под ADMIN_PIN.
 * Колонки ещё нет (migrate не прошёл) → понятная ошибка, ничего не меняется.
 */
export async function setFamilyLab(familyId: string, name: FlagName, on: boolean): Promise<string[]> {
  const db = adminFamilies();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const f = store.families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    f.labs = toggleLab(f.labs, name, on);
    return f.labs;
  }
  const labs = toggleLab(await readFamilyLabs(familyId), name, on);
  try {
    await db.setLabs(familyId, labs);
  } catch (e) {
    throw new Error(e instanceof Error ? e.message : String(e));
  }
  return labs;
}

/** Чат P4: снять у семьи запрет "!имя" (флаг снова решают окружение и labs). */
export async function clearFamilyLabOff(familyId: string, name: FlagName): Promise<string[]> {
  const labs = clearLabOff(await readFamilyLabs(familyId), name);
  await setFamilyLabs(familyId, labs);
  return labs;
}

async function readFamilyLabs(familyId: string): Promise<string[] | null> {
  const db = adminFamilies();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    return f.labs ?? null;
  }
  let labs: string[] | null | undefined;
  try {
    labs = await db.labs(familyId);
  } catch (e) {
    throw labsError(e);
  }
  if (labs === undefined) throw new Error("семья не найдена");
  return labs;
}

/** labs переписываются целиком одной операцией (один update). Только из server action под ADMIN_PIN. */
async function setFamilyLabs(familyId: string, labs: string[]): Promise<void> {
  const db = adminFamilies();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId);
    if (!f) throw new Error("семья не найдена");
    f.labs = [...labs];
    return;
  }
  let found: boolean;
  try {
    found = await db.setLabs(familyId, labs);
  } catch (e) {
    throw labsError(e);
  }
  if (!found) throw new Error("семья не найдена");
}

/**
 * S1а (флаг payments_v2): заказы orders для «Цены книги» — через хранилище lib/db/payments (без ПД: позиции, суммы,
 * статусы). Без флага или до migrate (таблицы нет) — пусто: карточки показывают прежнюю строку из demo_orders.
 */
async function loadOrdersV2(): Promise<{ ordersV2?: OrderV2Pick[] }> {
  if (!paymentsV2()) return {};
  try {
    const rows = await paymentsStore().recentOrders(2000);
    return {
      ordersV2: rows.map((o) => ({
        id: o.id,
        number: o.number,
        family_id: o.family_id,
        mode: o.mode,
        status: o.status,
        items: o.items,
        amount_kzt: o.amount_kzt,
        refunded_kzt: o.refunded_kzt,
        discount_kzt: o.discount_kzt,
        discount_rule: o.discount_rule,
        created_at: o.created_at,
      })),
    };
  } catch (e) {
    console.warn("[admin/families] заказы orders:", e instanceof Error ? e.message : e);
    return {};
  }
}
