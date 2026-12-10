// S1а, Р12: перенос оплаченных демо-заказов (demo_orders) в orders + entitlements. План — ./payments-backfill.plan.ts.
// Идемпотентно: ключ заказа legacy:<id>, права — unique (order_id, sku); повтор запуска ничего не дублирует.
// По умолчанию dry run (только план). Запись — PB_APPLY=1. Только нужные семьи — PB_FAMILIES=c3dc4316,a95cf79f (начала id).
// База — через хранилище lib/db/payments (ADR 0001), без прямых запросов в скрипте. Отчёт — без имён и токенов.
//
//   NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npx tsx scripts/payments-backfill.ts            # dry run
//   NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… PB_APPLY=1 npx tsx scripts/payments-backfill.ts # запись
// Без локальных ключей: Actions → payments-backfill (target, families, apply; по умолчанию staging и dry run).
// Прод — только Данил (строка запуска — в PR и docs/v3/PAYMENTS.md §7а). Сначала staging. Backfill — ДО включения payments_v2.
import { createClient } from "@supabase/supabase-js";
import { SupabasePaymentsStore } from "@/lib/db/payments/supabase";
import { planBackfill, planReport } from "./payments-backfill.plan";

const URL_ = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const APPLY = process.env.PB_APPLY === "1";
const ONLY = (process.env.PB_FAMILIES ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter((s) => /^[0-9a-f-]{4,36}$/.test(s));

async function main() {
  if (!URL_ || !KEY) throw new Error("нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  const store = new SupabasePaymentsStore(createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  const host = new URL(URL_).host.split(".")[0];
  console.log(`payments-backfill · ${process.env.PB_TARGET ? `${process.env.PB_TARGET} · ` : ""}проект ${host} · ${APPLY ? "ЗАПИСЬ" : "dry run"}${ONLY.length ? ` · семьи ${ONLY.join(", ")}` : ""}`);
  const plan = planBackfill(await store.legacyAll(), ONLY);
  for (const line of planReport(plan)) console.log(line);
  if (!APPLY) {
    console.log("dry run: ничего не записано. Запись — PB_APPLY=1.");
    return;
  }
  let created = 0;
  let existed = 0;
  for (const p of plan) {
    const { order, created: isNew } = await store.insertOrder(p.order);
    if (isNew) created++;
    else existed++;
    await store.grant(p.grants.map((g) => ({ ...g, order_id: order.id })));
  }
  console.log(`готово: заказов создано ${created}, уже были ${existed}; права выданы (повторы пропущены)`);
}

main().catch((e) => {
  console.error("payments-backfill:", e instanceof Error ? e.message : e);
  process.exit(1);
});
