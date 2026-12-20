// А3 (флаг audiobook_v1, #1552): «MP3 по главам» одним zip — потоком из хранилища (файлы расшифровываются ключом семьи на
// сервере, как у /api/media), без сборки архива в памяти. GET /api/families/:token/audiobook/:id/zip
// Только для готовой дорожки (status = ready). Имя архива и файлов — без имён семьи (приватность №1): «audiobook-ru-b.zip»,
// внутри «01 Глава 1. Детство.mp3». Права — requireFamily(token, "read"): скачать может тот, кто видит книгу (как PDF).
import { errorResponse, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { audiobookStore } from "@/lib/db/audiobook";
import { objectStoreFor } from "@/lib/db/storage/server";
import { AUDIOBOOK_BUCKET, servedVersion } from "@/lib/audiobook";
import { audiobookChapters, chapterLabel } from "@/lib/audiobook/intro";
import { isEdition } from "@/content/editions";
import { flagFor } from "@/lib/source-flag";
import { chapterFileName, zipStream } from "@/components/audiobook/zip";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const ID = /^[0-9a-z-]{8,64}$/i;

export async function GET(_req: Request, ctx: { params: Promise<{ token: string; id: string }> }) {
  const t = await apiT();
  try {
    const { token, id } = await ctx.params;
    const { family } = await requireFamily(token, "read");
    if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) throw new AccessError("not_found", t("api.abu.notFound"));
    if (!ID.test(id)) throw new AccessError("not_found", t("api.abu.notFound"));
    // Х1 (#1570): строка и файлы — в регионе данных семьи (раньше файлы брались из основного хранилища)
    const region = family.data_region ?? null;
    const row = await audiobookStore(region)?.get(family.id, id);
    if (!row) throw new AccessError("not_found", t("api.abu.notFound"));
    // Ф1 (#1620): новая версия ещё собирается — архив прежней готовой (её слушают все); после возврата — нет
    const v = servedVersion(row);
    if (!v.complete || (row.status === "failed" && row.error === "refunded")) throw new AccessError("bad_request", t("api.abu.notReady"));
    const list = audiobookChapters(isEdition(v.edition) ? v.edition : null);
    const files = objectStoreFor(region);
    const done = v.chapters.filter((c) => c.done && c.mp3).sort((a, b) => a.n - b.n);
    const width = String(done.length).length < 2 ? 2 : String(done.length).length;
    const body = zipStream(
      done.map((c) => {
        const ch = list.find((x) => x.id === c.id);
        return {
          name: chapterFileName(c.n, ch ? chapterLabel(ch, row.lang, c.n) : String(c.n), width),
          open: async () => (await files.get(AUDIOBOOK_BUCKET, c.mp3!))?.body ?? null,
          mtime: v.readyAt ? new Date(v.readyAt) : undefined,
        };
      }),
    );
    return new Response(body, {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="audiobook-${row.lang}-${row.track.toLowerCase()}.zip"`,
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
