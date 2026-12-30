// Ф1 (#2166, флаг book_photos_v1): фото у глав. Только семья, которой открыта книга (requireFamily): ни Род, ни центр без разрешения, ни
// гостевая ссылка голоса сюда не проходят. GET — фото книги (право read), POST — добавить одно (право edit). Снимок уже ужат телефоном;
// сервер проверяет его заново и сам делает оба файла (lib/photos/image.ts).
import { photoView, UPLOAD_MAX_BYTES } from "@/lib/photos/rules";
import { familyPhotos, PhotosError, savePhoto } from "@/lib/photos/server";
import { familyToken, ok, requireFamily } from "../_family/http";
import { photosError, photosGate } from "./_lib/common";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "read");
    await photosGate(family);
    return ok({ photos: (await familyPhotos(family.id)).map(photoView) });
  } catch (e) {
    return photosError(e);
  }
}

export async function POST(req: Request) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "edit");
    await photosGate(family);
    if (Number(req.headers.get("content-length") ?? 0) > UPLOAD_MAX_BYTES + 64_000) throw new PhotosError("too_big");
    const form = await req.formData().catch(() => null);
    const file = form?.get("photo");
    const slot = form?.get("slot");
    if (!(file instanceof Blob)) throw new PhotosError("bad_photo");
    if (typeof slot !== "string") throw new PhotosError("slot");
    if (file.size > UPLOAD_MAX_BYTES) throw new PhotosError("too_big");
    const { photo, repeated } = await savePhoto({ family, slot, bytes: new Uint8Array(await file.arrayBuffer()) });
    return ok({ photo: photoView(photo) }, repeated ? 200 : 201);
  } catch (e) {
    return photosError(e);
  }
}
