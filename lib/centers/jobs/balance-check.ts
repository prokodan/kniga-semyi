import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.2): остаток центра обязан равняться сумме его журнала. Не сошлось — сигнал команде: сколько, без названий.
// Ничего не чинит сам. Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function balanceCheckJobs(): JobDef[] {
  return [
    {
      name: "centers.balance_check",
      description: "Сверка: сумма журнала баланса равна остатку; не сошлось — сигнал команде в бот, без имён",
      schedule: "23 22 * * *",
      catchUpMs: 20 * 3600_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const { requireMoneyStore } = await import("@/lib/db/centers/money");
        const bad = await requireMoneyStore().mismatches();
        if (bad > 0) {
          const { sendAccessAlert } = await import("@/lib/privacy/server");
          await sendAccessAlert(`Баланс центров: не сходится с журналом, остатков — ${bad}. Списания и новые книги проверьте вручную: docs/status/Ц7.md.`);
        }
        return { note: { mismatches: bad } };
      },
    },
  ];
}
