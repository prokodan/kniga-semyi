// Ф1 (#2166, флаг book_photos_v1): надиктовать описание фото. Запись до минуты → текст в поле; сама запись не хранится. ИИ только расшифровывает,
// сохраняет описание семья (PATCH /api/photos/<id>).
import { DICTATE_MAX_BYTES } from "@/lib/photos/rules";
import { dictateCaption } from "@/lib/photos/caption";
import { PhotosError } from "@/lib/photos/server";
import { audioMime } from "@/lib/voices/core";
import { familyToken, ok, requireFamily } from "../../_family/http";
import { photosError, photosGate } from "../_lib/common";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "edit");
    await photosGate(family);
    if (Number(req.headers.get("content-length") ?? 0) > DICTATE_MAX_BYTES + 64_000) throw new PhotosError("bad_audio");
    const form = await req.formData().catch(() => null);
    const file = form?.get("audio");
    const mime = file instanceof Blob ? audioMime(file.type) : null;
    if (!(file instanceof Blob) || !mime || !file.size || file.size > DICTATE_MAX_BYTES) throw new PhotosError("bad_audio");
    const lang = form?.get("lang");
    const durationSec = Number(form?.get("durationSec"));
    const text = await dictateCaption(family.id, {
      audio: new Uint8Array(await file.arrayBuffer()),
      mime,
      durationSec: Number.isFinite(durationSec) ? durationSec : 10,
      hint: typeof lang === "string" ? lang.slice(0, 8) : null,
    });
    return ok({ text });
  } catch (e) {
    return photosError(e);
  }
}
