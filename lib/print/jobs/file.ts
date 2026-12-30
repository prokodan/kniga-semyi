import "server-only";
// П5 (docs/v3/PRINT.md §8): фоновая сборка файла для типографии.
import { heavyStepBudgetMs } from "@/lib/hosting";
import type { JobDef } from "@/lib/jobs/types";
import { printPartnersOn } from "../on";
import { FILE_MAX_ATTEMPTS } from "../file/core";

export const fileJobs = (): JobDef[] => [
  {
    name: "print.file",
    description: "П5 (флаг print_partners_v1): файл для типографии — блок и обложка из книги семьи, счёт страниц; готовый файл второй раз не собирается, на последней неудаче — «не собрался»",
    timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика, иначе задание не захватывается никогда (S3b)
    maxAttempts: FILE_MAX_ATTEMPTS,
    backoff: { baseMs: 60_000, capMs: 10 * 60_000 },
    enabled: printPartnersOn,
    async run(p, ctx) {
      if (typeof p.file !== "string" || !/^[0-9a-f-]{36}$/.test(p.file)) return { note: { skipped: "payload" } };
      const { runPrintFile } = await import("../file/server");
      return { note: await runPrintFile(p.file, { origin: ctx.origin, last: ctx.attempt >= FILE_MAX_ATTEMPTS }) };
    },
  },
];
