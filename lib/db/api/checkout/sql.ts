import "server-only";
// А3б: DemoOrderStore на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что память и SupabaseDemoOrderStore.
// demo_orders.amount_kzt — int (число), extras — jsonb-массив: запись только через json() (§2 п. 5). Поля заказа перечислены явно.
import type { SaveDemoOrder } from "@/lib/payments";
import type { DemoOrder, Uuid } from "@/lib/types";
import { json, type DbOrTx } from "../../sql/core";
import { normalizeExtras, sameExtras, type DemoOrderStore } from "./core";

const COLS = ["id", "family_id", "product", "amount_kzt", "extras", "status", "provider", "created_at", "paid_at"] as const;

export class SqlDemoOrderStore implements DemoOrderStore {
  constructor(private db: DbOrTx) {}

  save: SaveDemoOrder = async (row) => {
    try {
      const saved = await this.db
        .insertInto("demo_orders")
        .values({
          family_id: row.family_id,
          product: row.product,
          amount_kzt: row.amount_kzt,
          extras: json(normalizeExtras(row.extras)),
          status: row.status,
          provider: row.provider,
          paid_at: row.paid_at,
        })
        .returning("id")
        .executeTakeFirstOrThrow();
      return saved.id as Uuid;
    } catch (e) {
      throw new Error(`demo_orders insert: ${e instanceof Error ? e.message : "нет данных"}`);
    }
  };

  async findPaid(familyId: Uuid, product: DemoOrder["product"], extras: string[]) {
    try {
      const rows = await this.db
        .selectFrom("demo_orders")
        .select(COLS)
        .where("family_id", "=", familyId)
        .where("status", "=", "paid_demo")
        .where("product", "=", product)
        .orderBy("created_at", "desc")
        .limit(20)
        .execute();
      return (rows as unknown as DemoOrder[]).find((o) => sameExtras(o.extras ?? [], extras)) ?? null;
    } catch (e) {
      throw new Error(`demo_orders select: ${e instanceof Error ? e.message : "нет данных"}`);
    }
  }

  async latestPaid(familyId: Uuid) {
    try {
      const row = await this.db
        .selectFrom("demo_orders")
        .select(COLS)
        .where("family_id", "=", familyId)
        .where("status", "=", "paid_demo")
        .where("product", "in", ["digital", "print"]) // #306: докупленный язык (product = "lang") — не заказ книги
        .orderBy("created_at", "desc")
        .limit(1)
        .executeTakeFirst();
      return (row as unknown as DemoOrder | undefined) ?? null;
    } catch (e) {
      throw new Error(`demo_orders select: ${e instanceof Error ? e.message : "нет данных"}`);
    }
  }
}
