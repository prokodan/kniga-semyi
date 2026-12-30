import "server-only";
// Владелец — Ф1 (docs/v3/PRINT.md §9): уборка файлов снятых и недогруженных фото. От флага не зависит: выключили фото — хвосты всё равно
// убираем. Обычно убирать нечего: файлы уходят сразу при удалении (lib/photos/server.ts), здесь — то, что не вышло.
import type { JobDef } from "@/lib/jobs/types";

export const photoJobs = (): JobDef[] => [
  {
    name: "photos.sweep",
    description: "Ф1 (#2166, фото у глав): файлы и строки фото, которые семья убрала или не догрузила больше часа назад",
    schedule: "23 * * * *",
    timeoutMs: 40_000,
    maxAttempts: 1,
    async run(_p, ctx) {
      const { REGION_IDS } = await import("@/lib/regions/registry");
      const { bookPhotoStore } = await import("@/lib/db/book-photos");
      const { objectStoreFor } = await import("@/lib/db/storage/server");
      const { sweepPhotos } = await import("./server");
      let removed = 0;
      let failed = 0;
      for (const region of REGION_IDS) {
        let d: { rows: NonNullable<ReturnType<typeof bookPhotoStore>>; files: ReturnType<typeof objectStoreFor> } | null = null;
        try {
          const rows = bookPhotoStore(region);
          if (rows?.kind === "sql") d = { rows, files: objectStoreFor(region) };
        } catch {
          d = null; // регион не настроен
        }
        if (!d) continue;
        const r = await sweepPhotos({ ...d, now: ctx.now(), deadline: ctx.deadline - 5_000 });
        removed += r.removed;
        failed += r.failed;
      }
      if (removed || failed) console.log(`[jobs] фото: убрано ${removed}, не вышло ${failed}`);
      return { note: { removed, failed } };
    },
  },
];
