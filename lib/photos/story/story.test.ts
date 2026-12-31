// Ф2 (#2169): рассказ по снимку на памяти — рассказ, подпись, «не помню», вторая отправка, выбор печатного и удаление с обеих сторон.
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Edition } from "@/content/editions";
import type { LifeBlock, Story } from "@/lib/types";

const m = vi.hoisted(() => ({ edition: null as string | null, on: true, stories: new Map<string, Record<string, unknown>>(), family: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/book/assemble/edition-db", () => ({ familyEdition: async () => m.edition as Edition | null }));
vi.mock("../on", () => ({ bookPhotosOn: () => true, photoStoryOn: () => m.on }));
vi.mock("@/lib/db/interview", () => ({
  interviewRepo: () => ({
    getStory: async (id: string) => m.stories.get(id) ?? null,
    updateStory: async (id: string, p: object) => void m.stories.set(id, { ...m.stories.get(id), ...p }),
    bookPaid: async () => false,
  }),
}));
vi.mock("@/lib/db/access", async (real) => ({
  ...(await real<typeof import("@/lib/db/access")>()),
  getFamilyStore: () => ({ getFamilyById: async () => ({ family: m.family, storyteller: { spoken_langs: ["ru"] }, stories: [...m.stories.values()] }) }),
}));

import { bookPhotoStore } from "@/lib/db/book-photos";
import { resetPrintMemory } from "@/lib/db/print/memory";
import { photosForBook, printPhoto, removePhoto, savePhoto } from "../server";
import { photoAnswer, photoStoryBlocks } from "./rules";
import { linkPhotoStory, openBlocks, photoStoryState, savePhotoToTell, settlePhotoStory, waitingPhotos } from "./server";

const family = { id: "11111111-1111-4111-8111-111111111111", source: "family" as const, labs: null, book_langs: ["ru", "ko"] };
const stranger = { ...family, id: "22222222-2222-4222-8222-222222222222" };
const teller = "33333333-3333-4333-8333-333333333333";
const jpeg = async (tone: number) => new Uint8Array(await sharp({ create: { width: 400, height: 400, channels: 3, background: { r: tone * 20, g: 90, b: 60 } } }).jpeg().toBuffer());
const LONG =
  "Это наш дом у реки, мы тут жили всей семьёй после войны. Отец сам поставил крышу и печь, а мама сажала во дворе яблони. Весной вода подходила к самому порогу. Мы ходили к соседям по доскам и очень этим гордились.";

let n = 0;
/** Рассказ, каким его создаёт /api/stories: без вопроса и разговора. */
function story(over: Partial<Story> = {}): string {
  const id = `44444444-4444-4444-8444-${String(++n).padStart(12, "0")}`;
  m.stories.set(id, { id, family_id: family.id, storyteller_id: teller, block: "roots", question_id: null, session_id: null, parent_story_id: null, status: "uploaded", transcript: null, text_ru: null, ...over });
  return id;
}
const hear = (id: string, transcript: string) => void m.stories.set(id, { ...m.stories.get(id), transcript, status: "transcribing" });
const photo = async (id: string) => (await bookPhotoStore()!.get(family.id, id))!;
async function told(tone: number, transcript: string, block: LifeBlock = "roots") {
  const p = await savePhotoToTell(family, await jpeg(tone));
  if (p === "many") throw new Error("many");
  const id = story({ block });
  expect(await linkPhotoStory(family, { photoId: p.photo.id, storyId: id, storytellerId: teller, block, ask: "Расскажите, что на этом снимке?" })).toBe(true);
  hear(id, transcript);
  return { photo: p.photo.id, story: id };
}

beforeEach(() => {
  m.edition = null;
  m.on = true;
  m.stories.clear();
  m.family = family;
  resetPrintMemory();
});

describe("чем стал ответ о снимке", () => {
  it.each([
    [LONG, false, "story"],
    [LONG, true, "story"],
    ["Мама и тётя Аня в Уштобе", false, "caption"],
    ["Да, помню. Это было в Уштобе.", true, "caption"],
    // коротко, но глава уже есть — это ещё один рассказ; главы нет — подпись, а не пустая глава
    ["Это мой отец возле нашего старого дома, он там построил баню и сарай своими руками.", false, "story"],
    ["Это мой отец возле нашего старого дома, он там построил баню и сарай своими руками.", true, "caption"],
    ["Не помню.", true, "none"],
    ["Не хочу об этом говорить.", false, "none"],
    ["Есімде жоқ.", true, "none"],
    ["Не пам'ятаю.", true, "none"],
    ["", true, "none"],
    [null, true, "none"],
  ] as const)("%s (в главе пусто: %s) → %s", (text, alone, want) => expect(photoAnswer(text, alone)).toBe(want));

  it("длинное в подпись не режем", () => expect(photoAnswer(`${"слово".repeat(50)}`, true)).toBe("story"));

  it("главы: до оплаты — бесплатная, после — все", async () => {
    expect(photoStoryBlocks(null, false)).toEqual(["roots"]);
    expect(photoStoryBlocks("short", true)).toHaveLength(8);
    expect(await openBlocks(family)).toEqual(["roots"]);
  });
});

describe("снимок и рассказ", () => {
  it("снимок ждёт без главы; рассказали — связаны, снимок в главе и в печати, вопрос записан", async () => {
    const p = await savePhotoToTell(family, await jpeg(1));
    if (p === "many") throw new Error();
    expect([(await waitingPhotos(family.id)).map((x) => x.id), (await photosForBook(family)).slots.get("roots")?.print ?? null]).toEqual([[p.photo.id], null]);
    const id = story();
    const a = { photoId: p.photo.id, storyId: id, storytellerId: teller, block: "roots" as const, ask: "Вопрос?" };
    expect([await linkPhotoStory(family, a), await linkPhotoStory(family, a)]).toEqual([true, true]); // повтор отправки
    expect(await photo(p.photo.id)).toMatchObject({ story_id: id, storyteller_id: teller, slot: "roots", in_print: true });
    expect(m.stories.get(id)).toMatchObject({ question_text: "Вопрос?" });
    expect((await photoStoryState(family, p.photo.id, id)).state).toBe("pending");
    hear(id, LONG);
    expect(await settlePhotoStory(id)).toEqual({ stop: false });
    expect(await photoStoryState(family, p.photo.id, id)).toMatchObject({ state: "story", photo: { story: true }, others: [] });
    expect(await waitingPhotos(family.id)).toEqual([]);
  });

  it("несколько слов — подпись, истории в книге нет, снимок остаётся в главе; рассказали подробнее — рассказ", async () => {
    const t = await told(2, "Мама и тётя Аня в Уштобе");
    expect(await settlePhotoStory(t.story)).toMatchObject({ stop: true, caption: { id: t.photo } });
    expect(m.stories.get(t.story)).toMatchObject({ status: "skipped", transcript: "Мама и тётя Аня в Уштобе" });
    expect(await photo(t.photo)).toMatchObject({ caption: "Мама и тётя Аня в Уштобе", caption_lang: "ru", story_id: null, slot: "roots", in_print: true });
    expect((await photoStoryState(family, t.photo, t.story)).state).toBe("caption");
    expect(await settlePhotoStory(t.story)).toEqual({ stop: false }); // второй раз — ничего
    // запоздалый повтор отправки не возвращает пропущенный рассказ
    expect(await linkPhotoStory(family, { photoId: t.photo, storyId: t.story, storytellerId: teller, block: "roots", ask: "?" })).toBe(false);
    const more = story();
    expect(await linkPhotoStory(family, { photoId: t.photo, storyId: more, storytellerId: teller, block: "roots", ask: "?" })).toBe(true);
    hear(more, LONG);
    await settlePhotoStory(more);
    expect(await photo(t.photo)).toMatchObject({ caption: "Мама и тётя Аня в Уштобе", story_id: more, in_print: true });
  });

  it("«не помню» и тишина: снимок снова ждёт, в главе и в печати его нет", async () => {
    for (const [i, said] of ["Не помню.", ""].entries()) {
      const t = await told(3 + i, said);
      expect(await settlePhotoStory(t.story)).toEqual({ stop: true });
      expect(await photo(t.photo)).toMatchObject({ caption: null, story_id: null, slot: null, in_print: false });
      expect((await photoStoryState(family, t.photo, t.story)).state).toBe("none");
    }
    expect(await waitingPhotos(family.id)).toHaveLength(2);
  });

  it("в главе уже печатается фото — выбирает семья, второе остаётся при рассказе", async () => {
    const old = await savePhoto({ family, bytes: await jpeg(5), slot: "roots" });
    const t = await told(6, LONG);
    await settlePhotoStory(t.story);
    const now = await photoStoryState(family, t.photo, t.story);
    expect([now.photo.inPrint, now.others.map((p) => [p.id, p.inPrint])]).toEqual([false, [[old.photo.id, true]]]);
    await printPhoto(family, t.photo);
    const roots = (await photosForBook(family)).slots.get("roots")!;
    expect([roots.print?.id, roots.print?.story_id, roots.others.map((p) => p.id)]).toEqual([t.photo, t.story, [old.photo.id]]);
  });

  it("«Короткая»: детство — в объединённой главе", async () => {
    m.edition = "short";
    const t = await told(7, LONG, "childhood");
    expect((await photo(t.photo)).slot).toBe("childhood_youth");
  });

  it("снимок убрали — рассказ остаётся; ответы интервью, рецепт и чужая книга не задеты", async () => {
    const t = await told(8, LONG);
    await removePhoto(family.id, t.photo);
    expect(await settlePhotoStory(t.story)).toEqual({ stop: false });
    expect(m.stories.get(t.story)).toMatchObject({ status: "transcribing" });
    await expect(photoStoryState(family, t.photo, t.story)).rejects.toMatchObject({ code: "not_found" });

    const answer = story({ question_id: "roots-01", transcript: "Не помню." });
    expect(await settlePhotoStory(answer)).toEqual({ stop: false });
    const p = await savePhotoToTell(family, await jpeg(9));
    if (p === "many") throw new Error();
    expect(await linkPhotoStory(stranger, { photoId: p.photo.id, storyId: answer, storytellerId: teller, block: "roots", ask: "?" })).toBe(false);
    expect((await photo(p.photo.id)).story_id).toBeNull();
  });

  it("о снимке уже рассказали, снимок стоит в главе или ждут восемь — вторую загрузку не берём", async () => {
    const t = await told(10, LONG);
    await expect(savePhotoToTell(family, await jpeg(10))).rejects.toMatchObject({ code: "elsewhere" });
    const second = story();
    expect(await linkPhotoStory(family, { photoId: t.photo, storyId: second, storytellerId: teller, block: "roots", ask: "?" })).toBe(false);
    for (let i = 0; i < 8; i++) expect(await savePhotoToTell(family, await jpeg(i))).not.toBe("many");
    expect(await savePhotoToTell(family, await jpeg(11))).toBe("many");
    expect(await waitingPhotos(family.id)).toHaveLength(8);
    expect(await savePhotoToTell(family, await jpeg(0))).toMatchObject({ repeated: true });
  });

  it("флаг выключен — связи нет, рассказ обычный", async () => {
    const p = await savePhotoToTell(family, await jpeg(12));
    if (p === "many") throw new Error();
    m.on = false;
    const id = story();
    expect(await linkPhotoStory(family, { photoId: p.photo.id, storyId: id, storytellerId: teller, block: "roots", ask: "?" })).toBe(false);
    expect(m.stories.get(id)).not.toHaveProperty("question_text");
  });
});
