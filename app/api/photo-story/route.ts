// Ф2 (#2169, флаг photo_story_v1): снимок, о котором сейчас расскажут. POST — загрузить (право record: добавляет тот, кто записывает); место в
// книге появится вместе с рассказом (/api/stories, photoId). Ужат телефоном и проверен так же, как фото у глав (/api/photos).
import { apiT } from "@/app/api/_lib/t";
import { photoView, UPLOAD_MAX_BYTES } from "@/lib/photos/rules";
import { PhotosError } from "@/lib/photos/server";
import { savePhotoToTell } from "@/lib/photos/story/server";
import { familyToken, ok, requireFamily } from "../_family/http";
import { photosError } from "../photos/_lib/common";
import { photoStoryGate } from "./_lib/gate";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "record");
    await photoStoryGate(family);
    if (Number(req.headers.get("content-length") ?? 0) > UPLOAD_MAX_BYTES + 64_000) throw new PhotosError("too_big");
    const file = (await req.formData().catch(() => null))?.get("photo");
    if (!(file instanceof Blob)) throw new PhotosError("bad_photo");
    if (file.size > UPLOAD_MAX_BYTES) throw new PhotosError("too_big");
    const r = await savePhotoToTell(family, new Uint8Array(await file.arrayBuffer()));
    if (r === "many") return ok({ error: "many", message: (await apiT())("ps.err.many") }, 409);
    return ok({ photo: photoView(r.photo) }, r.repeated ? 200 : 201);
  } catch (e) {
    return photosError(e);
  }
}
