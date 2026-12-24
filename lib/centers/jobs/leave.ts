import "server-only";
// Ц2: заготовка. Тело run пишет Ц6 (docs/v3/CENTERS.md §14.3); имя, расписание и строка в docs/JOBS.md — уже здесь, реестр не трогаем.
// Тяжёлые модули грузить внутри run: реестр читает каждый тик.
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
        return { note: { skipped: "soon" } };
      },
    },
  ];
}
