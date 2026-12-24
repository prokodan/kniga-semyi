import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.2): списание после первой главы и письмо «осталось мало книг» — один раз на порог. Повтор безопасен:
// каждое движение журнала имеет свой ключ. В заметке — только числа.
// Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function chargeJobs(): JobDef[] {
  return [
    {
      name: "centers.charge",
      description: "Баланс центра: книга готова (первая глава) — резерв становится списанием; повтор безопасен",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const { requireMoneyStore } = await import("@/lib/db/centers/money");
        const store = requireMoneyStore();
        const done = await store.charge(100);
        const low = await store.lowBalances();
        let mails = 0;
        if (low.length) {
          const { requireCenterStore } = await import("@/lib/db/centers");
          const { mailManagers } = await import("../money-mail");
          for (const l of low) {
            const org = await requireCenterStore().org(l.orgId);
            if (org) mails += await mailManagers(org, "balance_low", "/center/balance", { n: String(l.available) });
          }
        }
        return { note: { ...done, low: low.length, mails } };
      },
    },
  ];
}
