// П2 (docs/v3/PRINT.md §5): файл тиража для типографии. С «Принят» и до 14 дней после доставки; каждое открытие — строка print_access до
// выдачи. Чужой заказ, закрытый шаг, нет файла — одно и то же 404 без подробностей.
import { NextResponse } from "next/server";
import { AuthzError, authzStatus, requirePartner } from "@/lib/authz/server";
import { isPartnerId } from "@/lib/print/partners";
import { handOutFile } from "@/lib/print/partner/files";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "cache-control": "private, no-store" };
const no = (status: number) => NextResponse.json({ error: status === 401 ? "login" : status === 503 ? "later" : "not_found" }, { status, headers: NO_STORE });

const CHUNK = 256 * 1024;
/** Потоком, а не одним куском: у готового ответа функции Vercel предел 4,5 МБ, а блок книги с фото бывает больше. */
function stream(body: Uint8Array): ReadableStream<Uint8Array> {
  let at = 0;
  return new ReadableStream({
    pull(c) {
      if (at >= body.byteLength) return c.close();
      c.enqueue(body.slice(at, (at += CHUNK)));
    },
  });
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; part: string }> }) {
  const { id, part } = await params;
  try {
    const { actor, partner } = await requirePartner("print_file");
    if (!isPartnerId(id) || (part !== "block" && part !== "cover")) return no(404);
    const file = await handOutFile(id, part, { partnerId: partner.id, actor: actor.accountId ?? "?" });
    if (!file) return no(404);
    return new Response(stream(file.body), {
      headers: {
        ...NO_STORE,
        "content-type": "application/pdf",
        "content-length": String(file.body.byteLength),
        "content-disposition": `attachment; filename="${file.name}"`,
        "x-content-type-options": "nosniff",
      },
    });
  } catch (e) {
    if (e instanceof AuthzError) return no(authzStatus(e));
    console.error("[print] файл:", e instanceof Error ? e.name : "ошибка");
    return no(503);
  }
}
