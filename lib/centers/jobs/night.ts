import "server-only";
// Ц4 (docs/v3/CENTERS.md §3.2 org_days, §9): день, который забыли закончить, в 03:00 по времени центра закрывается сам. «Показ» и «Чтение» при
// этом идут дальше: меняется только день, режим планшета прежний. Сейчас записывают — не закрываем, следующий запуск через час.
// Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function nightJobs(): JobDef[] {
  return [
    {
      name: "centers.night",
      description: "В 03:00 по времени центра закрываются дни, которые забыли закончить",
      schedule: "7 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const [{ tabletStore }, { stillRecording }, { onlyOpen }] = await Promise.all([import("@/lib/db/centers/kiosk"), import("../kiosk/day"), import("../shown")]);
        const store = tabletStore();
        if (!store) return { note: { skipped: "off" } };
        const now = new Date();
        let closed = 0;
        let recording = 0;
        for (const d of await onlyOpen(await store.dueDays(now), (x) => x.orgId)) {
          if (stillRecording({ family_id: d.familyId, last_seen_at: d.lastSeenAt }, now)) recording++;
          else if (await store.closeDay(d.orgId, d.tabletId, "night", { kind: "job" })) closed++;
        }
        return { note: { closed, recording } };
      },
    },
  ];
}
