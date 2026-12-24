import "server-only";
// Ц2: заготовка. Тело run пишет Ц7 (docs/v3/CENTERS.md §14.3); имя, расписание и строка в docs/JOBS.md — уже здесь, реестр не трогаем.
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
        return { note: { skipped: "soon" } };
      },
    },
  ];
}
