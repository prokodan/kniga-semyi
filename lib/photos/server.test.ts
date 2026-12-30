// Ф1 (#2166): сервис фото у глав на памяти — повтор загрузки, места версии книги, второе фото, подпись, удаление и уборка.
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Edition } from "@/content/editions";

const m = vi.hoisted(() => ({ edition: null as string | null }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/book/assemble/edition-db", () => ({ familyEdition: async () => m.edition as Edition | null }));

import { bookPhotoStore } from "@/lib/db/book-photos";
import { resetPrintMemory } from "@/lib/db/print/memory";
import { MemoryObjectStore } from "@/lib/db/storage";
import { saveCaption } from "./caption";
import { photoPaths } from "./rules";
import { familyPhotos, photoBytes, photosForBook, printPhoto, removePhoto, savePhoto, sweepPhotos, SWEEP_AFTER_MS } from "./server";

const family = { id: "11111111-1111-4111-8111-111111111111", source: "family" as const, labs: null, book_langs: ["ru", "ko"] };
const stranger = { ...family, id: "22222222-2222-4222-8222-222222222222" };
// шаг 20: соседние оттенки JPEG округляет в одни и те же байты
const jpeg = async (tone: number, side = 400) => new Uint8Array(await sharp({ create: { width: side, height: side, channels: 3, background: { r: tone * 20, g: 90, b: 60 } } }).jpeg().toBuffer());
const code = (c: string) => expect.objectContaining({ code: c });

beforeEach(() => {
  m.edition = null;
  resetPrintMemory();
});

describe("фото у глав", () => {
  it("ответ потерялся, телефон повторил — фото одно; файлы читаются, чужой книге их нет", async () => {
    const bytes = await jpeg(10);
    const a = await savePhoto({ family, bytes, slot: "roots" });
    const b = await savePhoto({ family, bytes, slot: "roots" });
    expect([a.repeated, b.repeated, b.photo.id === a.photo.id]).toEqual([false, true, true]);
    expect(await familyPhotos(family.id)).toHaveLength(1);
    for (const size of ["screen", "print"] as const) expect((await sharp((await photoBytes(family.id, a.photo.id, size))!).metadata()).format).toBe("jpeg");
    expect(await photoBytes(stranger.id, a.photo.id, "print")).toBeNull();
    await expect(removePhoto(stranger.id, a.photo.id)).rejects.toEqual(code("not_found"));
  });

  it("второе фото главы ждёт выбора семьи, третье не берём; тот же снимок в другую главу — говорим", async () => {
    const one = await savePhoto({ family, bytes: await jpeg(1), slot: "roots" });
    const two = await savePhoto({ family, bytes: await jpeg(2), slot: "roots" });
    expect([one.photo.in_print, two.photo.in_print]).toEqual([true, false]);
    await expect(savePhoto({ family, bytes: await jpeg(3), slot: "roots" })).rejects.toEqual(code("full"));
    await expect(savePhoto({ family, bytes: await jpeg(1), slot: "love" })).rejects.toEqual(code("elsewhere"));
    await printPhoto(family, two.photo.id);
    const roots = (await photosForBook(family)).slots.get("roots")!;
    expect([roots.print?.id, roots.others.map((p) => p.id)]).toEqual([two.photo.id, [one.photo.id]]);
    // печатное убрали — второе само в печать не встаёт: решает семья
    await removePhoto(family.id, two.photo.id);
    const after = (await photosForBook(family)).slots.get("roots")!;
    expect([after.print, after.others.length]).toEqual([null, 1]);
    expect(await photoBytes(family.id, two.photo.id, "print")).toBeNull();
  });

  it("места — из версии книги: у «Короткой» нет «Детства», у «Полной» есть «Голоса семьи»; книгу дополнили — фото переехало", async () => {
    m.edition = "short";
    expect((await photosForBook(family)).slots.size).toBe(5);
    await expect(savePhoto({ family, bytes: await jpeg(4), slot: "childhood" })).rejects.toEqual(code("slot"));
    const p = await savePhoto({ family, bytes: await jpeg(4), slot: "childhood_youth" });
    m.edition = "full";
    const full = await photosForBook(family);
    expect([full.slots.size, full.slots.get("childhood")?.print?.id]).toEqual([10, p.photo.id]);
    // печатное фото у главы по-прежнему одно
    const next = await savePhoto({ family, bytes: await jpeg(5), slot: "childhood" });
    expect(next.photo.in_print).toBe(false);
    expect((await savePhoto({ family, bytes: await jpeg(6), slot: "family_voices" })).photo.in_print).toBe(true);
    m.edition = "standard";
    expect((await photosForBook(family)).slots.size).toBe(8);
  });

  it("не снимок и слишком мелкий — отказ, строк не остаётся", async () => {
    await expect(savePhoto({ family, bytes: new TextEncoder().encode("ftypheic не картинка"), slot: "roots" })).rejects.toEqual(code("bad_photo"));
    await expect(savePhoto({ family, bytes: await jpeg(7, 90), slot: "roots" })).rejects.toEqual(code("too_small"));
    expect(await familyPhotos(family.id)).toEqual([]);
  });

  it("подпись: слова семьи без пустот, язык по буквам, длиннее 200 — отказ, пустая — убрать", async () => {
    const { photo } = await savePhoto({ family, bytes: await jpeg(8), slot: "roots" });
    expect(await saveCaption(family, photo.id, "  Дом у реки,\n 1957 ", "en")).toMatchObject({ caption: "Дом у реки, 1957", caption_lang: "ru", captions: {} });
    expect(await saveCaption(family, photo.id, "강가의 집", "ru")).toMatchObject({ caption_lang: "ko" });
    await expect(saveCaption(family, photo.id, "а".repeat(201), "ru")).rejects.toEqual(code("caption"));
    await expect(saveCaption(stranger, photo.id, "чужая", "ru")).rejects.toEqual(code("not_found"));
    expect(await saveCaption(family, photo.id, "  ", "ru")).toMatchObject({ caption: null, caption_lang: null });
  });

  it("загрузку оборвали между строкой и файлами — в книге её не видно, уборка доделывает; живое не трогает", async () => {
    const live = await savePhoto({ family, bytes: await jpeg(9), slot: "roots" });
    const id = "33333333-3333-4333-8333-333333333333";
    const at = photoPaths(family.id, id);
    const rows = bookPhotoStore()!;
    await rows.begin({ id, family_id: family.id, slot: "love", screen_path: at.screen, print_path: at.print, width: 400, height: 400, bytes: 1, sha256: "f".repeat(64) });
    const files = new MemoryObjectStore();
    await files.put("photos", at.screen, new Uint8Array([1]), { contentType: "image/jpeg" });
    expect((await familyPhotos(family.id)).map((p) => p.id)).toEqual([live.photo.id]);
    expect(await sweepPhotos({ rows, files, now: Date.now() })).toEqual({ removed: 0, failed: 0 }); // ещё может идти
    expect(await sweepPhotos({ rows, files, now: Date.now() + SWEEP_AFTER_MS + 60_000 })).toEqual({ removed: 1, failed: 0 });
    expect(await files.head("photos", at.screen)).toBeNull();
    expect(await familyPhotos(family.id)).toHaveLength(1);
  });
});
