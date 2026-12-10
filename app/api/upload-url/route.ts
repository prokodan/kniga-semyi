import { z } from "zod";
import { audioPath, findStoryteller, getFamilyStore } from "@/lib/db/access";
import { MEDIA_UPLOAD_PREFIX, UPLOAD_PART_BYTES } from "@/lib/db/storage/media";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../_family/http";

export const dynamic = "force-dynamic";

const Body = z.object({
  storytellerId: z.string().min(1),
  kind: z.enum(["story", "consent"]),
  mime: z.string().min(3).max(100),
});

// POST /api/upload-url — подписанная ссылка на загрузку аудио прямо в Storage (bucket audio),
// мимо тела функции Vercel. Тело: { token, storytellerId, kind: "story" | "consent", mime }.
// Ответ: { path, signedUrl } — браузер делает PUT файла на signedUrl, затем шлёт path в /api/stories
// или /api/consent. signedUrl = null — база не настроена (локально), загрузку пропускаем.
// А4-1 (флаг files_enc): signedUrl ведёт в приложение (/api/media/upload/…) — сервер шифрует запись ключом семьи;
// `chunkBytes` — файл больше этого клиент шлёт частями (тело функции Vercel ≤ 4,5 МБ). Без флага ответ прежний.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "record");
    const body = Body.parse(raw ?? {});
    const st = findStoryteller(view, body.storytellerId);
    const path = audioPath(view.family.id, st.id, body.kind, body.mime);
    const { signedUrl } = await getFamilyStore().signAudioUpload(path);
    const viaApp = Boolean(signedUrl?.includes(MEDIA_UPLOAD_PREFIX));
    return ok({ path, signedUrl, ...(viaApp ? { chunkBytes: UPLOAD_PART_BYTES } : {}) });
  } catch (e) {
    return errorResponse(e);
  }
}
