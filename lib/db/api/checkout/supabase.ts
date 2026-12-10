import "server-only";
// А3б: прежний адаптер DemoOrderStore на supabase-js — перенесён из app/api/checkout/orders.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SaveDemoOrder } from "@/lib/payments";
import type { DemoOrder, Uuid } from "@/lib/types";
import { normalizeExtras, sameExtras, type DemoOrderStore } from "./core";

export class SupabaseDemoOrderStore implements DemoOrderStore {
  constructor(private db: SupabaseClient) {}

  save: SaveDemoOrder = async (row) => {
    const { data, error } = await this.db
      .from("demo_orders")
      .insert({ ...row, extras: normalizeExtras(row.extras) })
      .select("id")
      .single();
    if (error) throw new Error(`demo_orders insert: ${error.message}`);
    return (data as { id: Uuid }).id;
  };

  async findPaid(familyId: Uuid, product: DemoOrder["product"], extras: string[]) {
    const { data, error } = await this.db
      .from("demo_orders")
      .select("*")
      .eq("family_id", familyId)
      .eq("status", "paid_demo")
      .eq("product", product)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error(`demo_orders select: ${error.message}`);
    return ((data ?? []) as DemoOrder[]).find((o) => sameExtras(o.extras ?? [], extras)) ?? null;
  }

  async latestPaid(familyId: Uuid) {
    const { data, error } = await this.db
      .from("demo_orders")
      .select("*")
      .eq("family_id", familyId)
      .eq("status", "paid_demo")
      .in("product", ["digital", "print"]) // #306: докупленный язык (product = "lang") — не заказ книги
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(`demo_orders select: ${error.message}`);
    return (data as DemoOrder | null) ?? null;
  }
}

