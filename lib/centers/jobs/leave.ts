import "server-only";
// Ц6 (docs/v3/CENTERS.md §7.5): раз в сутки — письма руководителям на 60-й и 83-й день, на 90-й книги закрываются (../leave.ts). Повтор
// безопасен. В заметке — только числа. Тяжёлые модули грузить внутри run: реестр читает каждый тик.
import type { JobDef } from "@/lib/jobs/types";
import { centersOn } from "../on";

export function leaveJobs(): JobDef[] {
  return [
    {
      name: "centers.leave",
      description: "Центр уходит: на 90-й день книги закрываются по правилам ухода",
      schedule: "31 20 * * *",
      catchUpMs: 20 * 3600_000,
      timeoutMs: 40_000,
      maxAttempts: 1,
      enabled: () => centersOn(),
      async run() {
        const { handoverStore } = await import("@/lib/db/centers/handover");
        if (!handoverStore()) return { note: { skipped: "off" } };
        return { note: await (await import("../leave")).leaveTick() };
      },
    },
  ];
}
