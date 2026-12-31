// Ф2 (#2169, флаг photo_story_v1): GET ?story=<id рассказа> — что стало с рассказом о снимке: рассказ, подпись или ничего; и другие фото той же
// главы — семья выбирает, какое печатать (PATCH /api/photos/:id). Конвейер решает сам; ручка доделывает, если тот шаг оборвался.
import { after } from "next/server";
import { translateCaption } from "@/lib/photos/caption";
import { photoStoryState, settlePhotoStory } from "@/lib/photos/story/server";
import { familyToken, ok, requireFamily } from "../../_family/http";
import { photoId, photosError } from "../../photos/_lib/common";
import { photoStoryGate } from "../_lib/gate";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { family } = await requireFamily(familyToken(req, null), "read");
    await photoStoryGate(family);
    const id = photoId((await params).id);
    const story = new URL(req.url).searchParams.get("story") ?? "";
    let now = await photoStoryState(family, id, story);
    if (now.state !== "none" && now.state !== "caption") {
      const { caption } = await settlePhotoStory(story);
      if (caption) after(() => translateCaption(caption.family, caption.id, Date.now() + 45_000).catch(() => undefined));
      now = await photoStoryState(family, id, story);
    }
    return ok(now);
  } catch (e) {
    return photosError(e);
  }
}
