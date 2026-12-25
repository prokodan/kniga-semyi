// В2b (#1485): голос родного для плеера и QR книги — /api/voices/audio/<семья>/<id>?s=<подпись>. Без токена семьи: подпись
// (LISTEN_SECRET, ключ voice:<семья>:<id>) открывает только этот голос, неверная — 404. Файл семьи расшифровывается сервером.
import { bookDeleting, enterFamilyRegion, voiceAudio, voiceSigOk } from "@/lib/voices/server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ familyId: string; id: string }> };

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

export async function GET(req: Request, { params }: Ctx) {
  const { familyId, id } = await params;
  if (!voiceSigOk(familyId, id, new URL(req.url).searchParams.get("s"))) return notFound();
  try {
    await enterFamilyRegion(familyId);
    if (await bookDeleting(familyId)) return notFound(); // #1912: и сам файл — тоже
    const a = await voiceAudio(familyId, id);
    if (!a) return notFound();
    return new Response(a.bytes as unknown as BodyInit, {
      headers: { "content-type": a.mime, "content-length": String(a.bytes.byteLength), "cache-control": "private, max-age=3600", "x-robots-tag": "noindex" },
    });
  } catch (e) {
    console.warn(`[voices] голос не отдался — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
    return notFound();
  }
}
