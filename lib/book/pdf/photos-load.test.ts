// Ф3 (#2170): фото семьи → вход книги. Флаг выключен — хранилище фото не читаем, вход и хэш прежние; фото добавили, подписали или убрали —
// экран книги зовёт пересобрать; версии книги и перевод описания на второй язык. Сервер без базы, семьи вымышленные.
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Edition } from "@/content/editions";
import type { Story } from "@/lib/types";

const m = vi.hoisted(() => ({ edition: null as string | null, reads: 0, broken: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/book/assemble/edition-db", async (orig) => ({ ...(await orig<object>()), familyEdition: async () => m.edition as Edition | null }));
vi.mock("@/lib/db/book-photos", async (orig) => {
  const real = await orig<typeof import("@/lib/db/book-photos")>();
  return {
    ...real,
    bookPhotoStore: () => {
      m.reads++;
      if (m.broken) throw new Error("база недоступна");
      return real.bookPhotoStore();
    },
  };
});

import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { resetPrintMemory } from "@/lib/db/print/memory";
import { saveCaption } from "@/lib/photos/caption";
import { photosOnFor, removePhoto, savePhoto } from "@/lib/photos/server";
import { bookInputHash } from "../background";
import { bookHead, bookPdf, buildBook, composeInput, getBookView, latestBook, loadSource, spelled } from "../build";
import { DEMO_STORIES } from "./demo";
import { bookPhotos, photosSignature, placeOf, splitPhotos, translatePhotoCaptions, withPhotos } from "./photos-load";
import { pageTexts, printedPhotos, squash } from "./photos.fixture";
import { samplePhoto } from "./print/samples.fixture";

const origin = "https://kniga.example";
const picture = async (w: number, h: number) => new Uint8Array(await samplePhoto(w, h));

async function demoFamily() {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({ name: "Книга семьи Ким", gift_date: null, contact: null, storyteller: { name: "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" }, photo: null });
  for (const d of DEMO_STORIES.slice(0, 3)) {
    const id = crypto.randomUUID();
    store.stories.set(id, { ...d, id, family_id: family.id, storyteller_id: storyteller.id, session_id: null, question_id: null, audio_url: null, duration_sec: 300, transcript: d.text_ru, facts: [], followups: [], error: null, updated_at: d.created_at } as Story);
  }
  return family;
}
async function input(id: string) {
  const { src, spell } = await spelled((await loadSource(id))!);
  return composeInput(src, spell, id, { origin, ...bookHead(src, await latestBook(id)) });
}
const pdfOf = async (id: string) => {
  const f = await bookPdf(id);
  if (!f || !("pdf" in f)) throw new Error("нет PDF");
  return Buffer.from(f.pdf);
};

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "design_v3,book_photos_v1");
  Object.assign(m, { edition: null, reads: 0, broken: false });
  resetPrintMemory();
});

describe("место фото → глава книги", () => {
  it("«Короткая»: объединённая глава — её первый раздел; «Полная»: два раздела; незнакомое место — нигде", () => {
    expect(placeOf("childhood_youth", "short")).toBe("childhood");
    expect([placeOf("roots", null), placeOf("youth", "standard"), placeOf("work", "full")]).toEqual(["roots", "youth", "work"]);
    expect([placeOf("grandkids_ask", "full"), placeOf("family_voices", "full"), placeOf("nowhere", "full")]).toEqual(["kin", "voices", null]);
  });

  it("подпись фото рядом с подписью глав: без фото строка прежняя", () => {
    expect([withPhotos("a|b", ""), withPhotos(null, "")]).toEqual(["a|b", null]);
    expect(splitPhotos("a|b")).toEqual({ chapters: "a|b", photos: "" });
    expect(splitPhotos(null)).toEqual({ chapters: null, photos: "" });
    expect(splitPhotos(withPhotos("a|b", "f0"))).toEqual({ chapters: "a|b", photos: "f0" });
    expect(splitPhotos(withPhotos(null, "f0"))).toEqual({ chapters: null, photos: "f0" });
    expect(photosSignature([])).toBe("");
  });
});

describe("книга семьи с фото", () => {
  it("флаг фото или вид v3 выключен — хранилище не читаем, хэш состава прежний", async () => {
    const family = await demoFamily();
    const empty = await input(family.id);
    expect(empty.input).not.toHaveProperty("photos");
    await savePhoto({ family, bytes: await picture(600, 800), slot: "roots" });
    expect((await input(family.id)).input.photos).toHaveLength(1);
    for (const on of ["design_v3", "book_photos_v1"]) {
      vi.stubEnv("FLAGS_ON", on);
      m.reads = 0;
      const off = await input(family.id);
      expect(m.reads, on).toBe(0);
      expect(off.input).not.toHaveProperty("photos");
      expect(off.assembled).toBe(empty.assembled);
      if (on === "design_v3") expect(bookInputHash(off.input)).toBe(bookInputHash(empty.input));
    }
  });

  it("собрали с фото и описанием; описание сменили, фото убрали — экран зовёт пересобрать, пересобрали — больше нет", async () => {
    const family = await demoFamily();
    const { photo } = await savePhoto({ family, bytes: await picture(600, 800), slot: "roots" });
    await saveCaption(family, photo.id, "Дом у реки, 1957", "ru");
    const built = async () => {
      expect((await buildBook(family.id, { origin })).status).toBe("ready");
      expect((await getBookView(family.id)).chapters_updated).toBe(false);
      return pdfOf(family.id);
    };
    const one = await built();
    const [seen] = printedPhotos(one);
    expect(seen).toMatchObject({ w: 600, h: 800, whole: true });
    expect(pageTexts(one)[seen!.page]).toContain(squash("Дом у реки, 1957"));

    await saveCaption(family, photo.id, "Калитка и сад", "ru");
    expect((await getBookView(family.id)).chapters_updated).toBe(true);
    expect(pageTexts(await built()).join("")).toContain(squash("Калитка и сад"));

    await removePhoto(family.id, photo.id);
    expect((await getBookView(family.id)).chapters_updated).toBe(true);
    expect(printedPhotos(await built())).toEqual([]);

    // база фото не ответила: экран книги живёт, а сборка не выпускает книгу без фото молча
    m.broken = true;
    expect((await getBookView(family.id)).chapters_updated).toBe(false);
    await expect(input(family.id)).rejects.toThrow("недоступна");
  }, 120_000);

  it("второе фото главы в книгу не идёт; описания — на двух языках книги, без перевода — одно", async () => {
    const family = await demoFamily();
    const { photo } = await savePhoto({ family, bytes: await picture(600, 800), slot: "roots" });
    await savePhoto({ family, bytes: await picture(800, 600), slot: "roots" });
    await saveCaption(family, photo.id, "Дом у реки", "ru");
    const before = await bookPhotos(family, ["ru", "ko"]);
    expect(before.map((p) => [p.at, p.width, p.captions])).toEqual([["roots", 600, ["Дом у реки"]]]);
    await translatePhotoCaptions({ ...family, book_langs: ["ru", "ko"] }, ["ru", "ko"], Date.now() + 10_000);
    const [after] = await bookPhotos(family, ["ru", "ko"]);
    expect(after!.captions).toHaveLength(2);
    expect(after!.captions[0]).toBe("Дом у реки");
    expect(after!.captions[1]).toMatch(/\p{Script=Hangul}/u);
    expect((await sharp((await after!.load("print"))!).metadata()).width).toBe(600);
    expect(photosSignature([after!])).not.toBe(photosSignature(before));
  });

  it("версии книги: «Короткая» — фото объединённой главы, «Стандарт» — без разделов «Полной»", async () => {
    const family = await demoFamily();
    m.edition = "full";
    for (const [i, slot] of ["roots", "youth", "grandkids_ask", "family_voices"].entries()) await savePhoto({ family, bytes: await picture(400 + i * 20, 400), slot });
    expect((await bookPhotos(family, ["ru"])).map((p) => p.at)).toEqual(["roots", "youth", "kin", "voices"]);
    m.edition = "standard";
    expect((await bookPhotos(family, ["ru"])).map((p) => p.at)).toEqual(["roots", "youth"]);
    m.edition = "short";
    expect((await bookPhotos(family, ["ru"])).map((p) => p.at)).toEqual(["roots", "childhood"]);
  });

  it("чужой книге фото не достаётся", async () => {
    const [a, b] = [await demoFamily(), await demoFamily()];
    await savePhoto({ family: a, bytes: await picture(600, 800), slot: "roots" });
    expect(photosOnFor(b)).toBe(true);
    expect(await bookPhotos(b, ["ru"])).toEqual([]);
  });
});
