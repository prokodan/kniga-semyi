import "server-only";
// 2А (#1910): строки print_deliveries — только шифртекст, что внутри, хранилище не знает (lib/payments/delivery-server.ts).
// Новая таблица без прежнего пути — только Kysely (SQL_AREAS.payments, prod: true); без базы — память процесса.
import { familyRegion } from "@/lib/db/region-scope";
import { getDbOrNullFor } from "@/lib/db";
import { sqlFor } from "@/lib/db/sql";
import type { DbOrTx } from "@/lib/db/sql/core";
import type { FamilyKeys } from "@/lib/db/keys";
import { rekeySealed } from "@/lib/db/keys/texts";
import { memoryPaymentsStore } from "./index";

export interface DeliveryRow {
  order_id: string;
  family_id: string;
  delivery_enc: string;
}

/**
 * Когда стирать без отметки оператора: заказ закрыт без печати раньше closedBefore; отправлен семье раньше shippedBefore;
 * #2052: часть денег вернули, книгу не отправили, и заказ не менялся с partlyBefore.
 */
export interface EraseBefore {
  closedBefore: string;
  shippedBefore: string;
  partlyBefore: string;
}

export interface DeliveryStore {
  /** Память процесса: значения не покидают процесс — только здесь допустим текст без ключа */
  readonly memory: boolean;
  put(row: DeliveryRow): Promise<void>;
  get(orderId: string): Promise<DeliveryRow | null>;
  /** Заказы, у которых адрес ещё хранится (новые первыми) */
  list(limit: number): Promise<DeliveryRow[]>;
  erase(orderId: string): Promise<boolean>;
  eraseStale(b: EraseBefore): Promise<number>;
}

/** Привязка шифртекста к семье и заказу (lib/payments/delivery-server.ts). */
export const deliveryAad = (o: { family_id: string; order_id: string }) => `print:${o.family_id.toLowerCase()}:${o.order_id.toLowerCase()}:delivery`;

const CLOSED = ["cancelled", "failed", "expired", "refunded"] as const;
const COLS = ["order_id", "family_id", "delivery_enc"] as const;

/** Наружу — код ошибки, без текста: в нём бывают значения строк. */
async function step<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`print_deliveries: ${(e as { code?: string }).code ?? "db"}`);
  }
}

export class SqlDeliveryStore implements DeliveryStore {
  readonly memory = false;
  constructor(private db: DbOrTx) {}

  async put(row: DeliveryRow) {
    await step(() =>
      this.db
        .insertInto("print_deliveries")
        .values(row)
        .onConflict((oc) => oc.column("order_id").doUpdateSet({ delivery_enc: row.delivery_enc, updated_at: new Date().toISOString() }))
        .execute(),
    );
  }

  get(orderId: string) {
    return step(async () => (await this.db.selectFrom("print_deliveries").select(COLS).where("order_id", "=", orderId).executeTakeFirst()) ?? null);
  }

  list(limit: number) {
    return step(() => this.db.selectFrom("print_deliveries").select(COLS).orderBy("created_at", "desc").limit(limit).execute());
  }

  erase(orderId: string) {
    return step(async () => (await this.db.deleteFrom("print_deliveries").where("order_id", "=", orderId).returning("order_id").execute()).length > 0);
  }

  /** #1774: адреса одной семьи. */
  ofFamily(familyId: string) {
    return step(() => this.db.selectFrom("print_deliveries").select(COLS).where("family_id", "=", familyId).execute());
  }

  /** #1774: новый шифртекст вместо прежнего; адрес успели поправить или стереть — не трогаем. */
  async reseal(row: DeliveryRow, next: string) {
    await step(() => this.db.updateTable("print_deliveries").set({ delivery_enc: next }).where("order_id", "=", row.order_id).where("delivery_enc", "=", row.delivery_enc).execute());
  }

  eraseStale(b: EraseBefore) {
    return step(
      async () =>
        (
          await this.db
            .deleteFrom("print_deliveries")
            .using("orders")
            .whereRef("orders.id", "=", "print_deliveries.order_id")
            .where((eb) =>
              eb.or([
                eb.and([eb("orders.status", "in", [...CLOSED]), eb("orders.updated_at", "<", b.closedBefore)]),
                eb.and([eb("orders.print_stage", "=", "shipped"), eb("orders.print_stage_at", "<", b.shippedBefore)]),
                eb.and([
                  eb("orders.status", "=", "partially_refunded"),
                  eb.or([eb("orders.print_stage", "is", null), eb("orders.print_stage", "<>", "shipped")]),
                  eb("orders.updated_at", "<", b.partlyBefore),
                ]),
              ]),
            )
            .returning("print_deliveries.order_id")
            .execute()
        ).length,
    );
  }
}

export class MemoryDeliveryStore implements DeliveryStore {
  readonly memory = true;
  rows = new Map<string, DeliveryRow>();

  async put(row: DeliveryRow) {
    this.rows.set(row.order_id, { ...row });
  }
  async get(orderId: string) {
    return this.rows.get(orderId) ?? null;
  }
  async list(limit: number) {
    return [...this.rows.values()].reverse().slice(0, limit);
  }
  async erase(orderId: string) {
    return this.rows.delete(orderId);
  }
  async eraseStale(b: EraseBefore) {
    let n = 0;
    for (const id of [...this.rows.keys()]) {
      const o = await memoryPaymentsStore().getOrder(id);
      const closed = o && (CLOSED as readonly string[]).includes(o.status) && o.updated_at < b.closedBefore;
      const shipped = o?.print_stage === "shipped" && (o.print_stage_at ?? "") < b.shippedBefore;
      const partly = o?.status === "partially_refunded" && o.print_stage !== "shipped" && o.updated_at < b.partlyBefore;
      if ((!o || closed || shipped || partly) && this.rows.delete(id)) n++;
    }
    return n;
  }
}

const g = globalThis as { __deliveriesMemory?: MemoryDeliveryStore };
export const memoryDeliveryStore = (): MemoryDeliveryStore => (g.__deliveriesMemory ??= new MemoryDeliveryStore());

/** null — база есть, а прямого подключения (DATABASE_URL) нет: адрес хранить негде, печать не продаём. */
export function deliveryStore(): DeliveryStore | null {
  const sql = sqlFor("payments", familyRegion());
  if (sql) return new SqlDeliveryStore(sql);
  return getDbOrNullFor(familyRegion()) ? null : memoryDeliveryStore();
}

/**
 * #1774: ротация ключа семьи — адреса печати переписать действующей версией. Сколько осталось под старой. hasDb — база у региона есть,
 * а прямого подключения нет: прочитать строки нечем, поэтому считаем «осталось» — ключ не удаляем.
 */
export async function deliveryRekey(region: string, keys: Pick<FamilyKeys, "forWrite" | "forRead">, familyId: string, version: number, hasDb: boolean): Promise<number> {
  const sql = sqlFor("payments", region);
  if (!sql) return hasDb ? 1 : 0;
  const store = new SqlDeliveryStore(sql);
  const rows = await store.ofFamily(familyId);
  return rekeySealed(
    rows.map((r) => ({ fields: [{ value: r.delivery_enc, aad: deliveryAad(r) }], save: ([next]: readonly string[]) => store.reseal(r, next!) })),
    familyId,
    version,
    keys,
  );
}
