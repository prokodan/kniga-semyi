import "server-only";
// Ц6 (docs/v3/CENTERS.md §7.3): раз в час — коды с вышедшим сроком гаснут; центр неделю не отвечает семье — письмо руководителям; молчит
// 30 дней — передача заканчивается, человеку уходит письмо. Пометка о письме — в журнале центра, поэтому повтор второго письма не шлёт.
// Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function handoverJobs(): JobDef[] {
  return [
    {
      name: "centers.handover",
      description: "Передачи с истёкшим сроком гаснут; письма о передаче, если не ушли сразу",
      schedule: "13 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const [{ handoverStore }, { tellCenter, tellOver }, { CENTER }] = await Promise.all([import("@/lib/db/centers/handover"), import("../handover"), import("../settings")]);
        const store = handoverStore();
        if (!store) return { note: { skipped: "off" } };
        const now = Date.now();
        const before = (days: number) => new Date(now - days * 86_400_000).toISOString();
        const s = await store.sweep(new Date(now).toISOString(), before(CENTER.handover.remindDays), before(CENTER.handover.endDays));
        let mailed = 0;
        for (const h of s.remind) mailed += await tellCenter(h.orgId, "take_wait", "").catch(() => 0);
        for (const h of s.ended) mailed += (await tellOver(h, "").catch(() => false)) ? 1 : 0;
        return { note: { expired: s.expired, ended: s.ended.length, remind: s.remind.length, mailed } };
      },
    },
  ];
}
