import "server-only";
// Ф2 (#2169, флаг photo_story_v1): рассказ по снимку. Снимок загружают до записи — он ждёт рассказа без главы (slot = null). Отправили рассказ —
// это обычная история (/api/stories): снимок получает её id и место её главы, в печать встаёт, если место свободно. После расшифровки settle
// решает, рассказ это, подпись или «не помню». Историю удалили — связь снимает база, снимок остаётся; удалили снимок — рассказ остаётся рассказом.
import type { LifeBlock } from "@/lib/types";
import { familyEdition } from "@/lib/book/assemble/edition-db";
import { getFamilyStore } from "@/lib/db/access";
import { bookPhotoStore } from "@/lib/db/book-photos";
import { interviewRepo } from "@/lib/db/interview";
import type { InterviewRepo } from "@/lib/interview/repo";
import { saveCaption } from "../caption";
import { photoStoryOn } from "../on";
import { photoView, type PhotoView } from "../rules";
import { familyPhotos, PhotosError, removePhoto, savePhoto, type PhotoFamily } from "../server";
import { slotInEdition } from "../slots";
import type { BookPhoto } from "../types";
import { photoAnswer, photoStoryBlocks, WAITING_MAX } from "./rules";

export const photoStoryFor = (f: PhotoFamily): boolean => photoStoryOn({ familyId: f.id, labs: [...(f.labs ?? [])] });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const short = (id: string) => id.slice(0, 8);
const why = (e: unknown) => (e instanceof Error ? e.message.slice(0, 120) : "ошибка");

/** Истории: база или память движка интервью (как в /api/stories). */
function stories(): InterviewRepo | null {
  return interviewRepo() ?? (globalThis as { __interviewMemoryRepo?: InterviewRepo }).__interviewMemoryRepo ?? null;
}
const storyOf = async (id: string | null) => (id && (!interviewRepo() || UUID.test(id)) ? ((await stories()?.getStory(id)) ?? null) : null);

const waits = (p: BookPhoto) => p.story_id === null && p.slot === null;

/** Снимки, о которых ещё не рассказали, старые первыми. */
export const waitingPhotos = async (familyId: string): Promise<PhotoView[]> => (await familyPhotos(familyId)).filter(waits).map(photoView);

/** Главы, в которые сейчас можно рассказать. */
export async function openBlocks(family: PhotoFamily): Promise<LifeBlock[]> {
  const repo = stories();
  return photoStoryBlocks(await familyEdition(family), (await repo?.bookPaid?.(family.id)) ?? true);
}

/** Снимок до рассказа. Такой уже ждёт — берём его (повтор загрузки); стоит в главе — говорим семье, как у фото глав. */
export async function savePhotoToTell(family: PhotoFamily, bytes: Uint8Array): Promise<{ photo: BookPhoto; repeated: boolean } | "many"> {
  const before = (await familyPhotos(family.id)).filter(waits);
  const r = await savePhoto({ family, bytes, slot: null });
  if (r.photo.story_id || r.photo.slot) throw new PhotosError("elsewhere");
  if (r.repeated || before.length < WAITING_MAX) return r;
  await removePhoto(family.id, r.photo.id);
  return "many";
}

/**
 * Рассказ отправлен: снимок получает его и встаёт в его главу. Снимка уже нет или о нём уже рассказали — рассказ остаётся обычным: голос
 * важнее связи. Повторный вызов ничего не меняет.
 */
export async function linkPhotoStory(family: PhotoFamily, a: { photoId: string; storyId: string; storytellerId: string; block: LifeBlock | null; ask: string }): Promise<boolean> {
  const s = bookPhotoStore();
  if (!s || !a.block || !UUID.test(a.photoId) || !photoStoryFor(family)) return false;
  try {
    const p = await s.get(family.id, a.photoId);
    if (!p) return false;
    if (p.story_id === a.storyId) return true;
    const told = await storyOf(p.story_id);
    if (told && told.status !== "skipped") return false;
    if ((await storyOf(a.storyId))?.status === "skipped") return false; // повтор отправки, а рассказ уже стал подписью
    await stories()?.updateStory(a.storyId, { question_text: a.ask });
    await s.patch(family.id, p.id, { story_id: a.storyId, storyteller_id: a.storytellerId });
    const slot = slotInEdition(a.block, await familyEdition(family));
    if (slot !== p.slot) await s.place(family.id, p.id, slot, "fill");
    return true;
  } catch (e) {
    console.warn(`[photo-story] ${short(family.id)}: снимок не связался с рассказом — ${why(e)}`);
    return false;
  }
}

/**
 * Запись расшифрована: рассказ, подпись или ничего. true — историю дальше не собираем (она помечена пропущенной, запись цела). Зовёт шаг
 * конвейера сразу после расшифровки; не по снимку — выходит, ничего не меняя. caption — кому потом перевести подпись.
 */
export async function settlePhotoStory(storyId: string): Promise<{ stop: boolean; caption?: { family: Parameters<typeof saveCaption>[0]; id: string } }> {
  const story = await storyOf(storyId);
  // ответы интервью, рецепта и родных — всегда с вопросом банка или разговором; у рассказа по снимку их нет
  if (!story || story.question_id || story.session_id || story.parent_story_id) return { stop: false };
  const s = bookPhotoStore();
  const p = (await s?.list(story.family_id))?.find((x) => x.story_id === storyId);
  if (!s || !p) return { stop: false };
  const skipped = story.status === "skipped";
  if (!skipped && (story.text_ru || story.status === "ready" || story.transcript === null)) return { stop: false };
  const view = await getFamilyStore().getFamilyById(story.family_id);
  if (!view) return { stop: false };
  const alone = !view.stories.some((x) => x.id !== storyId && x.block === story.block && x.storyteller_id === story.storyteller_id && !x.parent_story_id && x.status !== "skipped");
  const kind = photoAnswer(story.transcript, alone);
  if (kind === "story") {
    // конвейер сам не стал делать главу (повтор рассказа): снимок остаётся в главе, но уже без рассказа
    if (skipped) await s.patch(p.family_id, p.id, { story_id: null });
    return { stop: skipped };
  }
  const named = kind === "caption" && !p.caption;
  if (named) await saveCaption(view.family, p.id, story.transcript, view.storyteller?.spoken_langs?.[0] ?? null);
  if (!skipped) await stories()?.updateStory(storyId, { status: "skipped" });
  if (kind === "none" && !p.caption) await s.place(p.family_id, p.id, null, "keep");
  await s.patch(p.family_id, p.id, { story_id: null });
  return { stop: true, ...(named ? { caption: { family: view.family, id: p.id } } : {}) };
}

/** Что стало с рассказом: ещё слушаем, рассказ, подпись или ничего. others — фото той же главы: какое печатать, выбирает семья. */
export interface PhotoStoryState {
  state: "pending" | "story" | "caption" | "none";
  photo: PhotoView;
  others: PhotoView[];
}

export async function photoStoryState(family: PhotoFamily, photoId: string, storyId: string): Promise<PhotoStoryState> {
  const photos = await familyPhotos(family.id);
  const p = photos.find((x) => x.id === photoId);
  const story = await storyOf(storyId);
  if (!p || story?.family_id !== family.id) throw new PhotosError("not_found");
  const edition = await familyEdition(family);
  const at = (x: BookPhoto) => (x.slot ? slotInEdition(x.slot, edition) : null);
  const others = at(p) ? photos.filter((x) => x.id !== p.id && at(x) === at(p)).map(photoView) : [];
  const kind = photoAnswer(story.transcript, true);
  const state =
    story.status === "failed"
      ? "story" // расшифровка не удалась: рассказ сохранён, повторит конвейер, как у любой истории
      : story.transcript === null || (story.status === "skipped" && p.story_id === story.id)
        ? "pending"
        : story.status === "skipped"
          ? kind
          : "story";
  return { state, photo: photoView(p), others };
}
