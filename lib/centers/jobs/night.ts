import "server-only";
// Ц2: заготовка. Тело run пишет Ц4 (docs/v3/CENTERS.md §14.3); имя, расписание и строка в docs/JOBS.md — уже здесь, реестр не трогаем.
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
        return { note: { skipped: "soon" } };
      },
    },
  ];
}
