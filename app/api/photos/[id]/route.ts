// Ф1 (#2166, флаг book_photos_v1): одно фото. GET ?v=screen|print — сам снимок, расшифрованный сервером (право read; прямой ссылки на файл нет,
// токен — в заголовке, в адрес картинки не попадает). PATCH — описание или «печатать это», DELETE — убрать (право edit).
import { after } from "next/server";
import { saveCaption, translateCaption } from "@/lib/photos/caption";
import { photoView } from "@/lib/photos/rules";
import { photoBytes, PhotosError, printPhoto, removePhoto } from "@/lib/photos/server";
import { familyToken, ok, readJson, requireFamily } from "../../_family/http";
import { photoId, photosError, photosGate } from "../_lib/common";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "read");
    await photosGate(family);
    const size = new URL(req.url).searchParams.get("v") === "print" ? "print" : "screen";
    const bytes = await photoBytes(family.id, photoId((await params).id), size);
    if (!bytes) throw new PhotosError("not_found");
    return new Response(bytes as BodyInit, {
      headers: { "content-type": "image/jpeg", "content-length": String(bytes.length), "cache-control": "private, no-store", "x-content-type-options": "nosniff" },
    });
  } catch (e) {
    return photosError(e);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "edit");
    await photosGate(family);
    const id = photoId((await params).id);
    const body = await readJson(req);
    if (body?.print === true) {
      await printPhoto(family, id);
      return ok({ ok: true });
    }
    if (!body || !("caption" in body)) return ok({ error: "bad_request" }, 400);
    const photo = await saveCaption(family, id, body.caption, typeof body.lang === "string" ? body.lang.slice(0, 2) : null);
    // перевод на языки книги — после ответа: семья не ждёт
    if (photo.caption) after(() => translateCaption(family, id, Date.now() + 45_000).catch(() => undefined));
    return ok({ photo: photoView(photo) });
  } catch (e) {
    return photosError(e);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "edit");
    await photosGate(family);
    await removePhoto(family.id, photoId((await params).id));
    return ok({ ok: true });
  } catch (e) {
    return photosError(e);
  }
}
