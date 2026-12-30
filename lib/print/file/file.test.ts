// П5 (docs/v3/PRINT.md §8): жизнь файла для типографии — заказ сборки, повтор после сбоя, подтверждение, правка книги, удаление книги.
import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { PrintBook } from "@/lib/book/pdf/print";
import type { BookInput } from "@/lib/book/pdf/model";
import { collectFamilyFiles, executeFamilyDeletion, type FamilyDeleteRows } from "@/lib/db/family-delete/core";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { MemoryPrintFiles } from "@/lib/db/print/files/memory";
import { newPrintMemory, type PrintMemory } from "@/lib/db/print/memory";
import { MemoryPrintOrders } from "@/lib/db/print/orders/memory";
import { isEncryptedHead, streamBytes } from "@/lib/db/storage/crypto";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes } from "@/lib/db/storage/types";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { jobRegistry } from "@/lib/jobs/registry";
import { tickBudgetMs } from "@/lib/hosting";
import { DEFAULT_FILE_SPEC, type PrintFileSpec } from "../types";
import { fileJobs } from "../jobs/file";
import { PrintFileService, STUCK_MS, type FileDeps } from "./core";
import { payCheck } from "./pay-check";
import { printFiles } from "./index";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const PAGES = { total: 20, bw: 17, color: 2, photo: 1, blank: 2 };

let m: PrintMemory;
let inner: MemoryObjectStore;
let files: EncryptedObjectStore;
let keys: FamilyKeys;
/** Книга, требования и часы теста */
let world: { text: string | null; spec: PrintFileSpec; now: number; fail: number; onRender: () => Promise<void>; scheduled: string[]; renders: string[] };
let service: PrintFileService;

beforeEach(() => {
  m = newPrintMemory();
  inner = new MemoryObjectStore();
  keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
  files = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: true, baseUrl: "https://app.test" });
  world = { text: "первая", spec: DEFAULT_FILE_SPEC, now: Date.parse("2026-12-31T06:00:00Z"), fail: 0, onRender: async () => undefined, scheduled: [], renders: [] };
  const deps: FileDeps = {
    store: new MemoryPrintFiles(m),
    book: async () => (world.text === null ? null : { hash: Buffer.from(world.text).toString("hex"), lang: "ru+kk" }),
    input: async () => (world.text === null ? null : ({ title: world.text } as BookInput)),
    async render(input, _spec, number) {
      if (world.fail-- > 0) throw new Error("вёрстка упала");
      await world.onRender();
      world.renders.push(number);
      return { block: Buffer.from(`блок: ${input.title}`), cover: Buffer.from(`обложка: ${input.title}`), pages: PAGES, spineMm: 1.8, photos: 2, photosSmall: 1, lost: 0, ms: 5 } satisfies PrintBook;
    },
    spec: async () => world.spec,
    files: {
      put: async (p, body) => void (await files.put("books", p, body, { contentType: "application/pdf", upsert: true })),
      get: async (p) => (await getBytes(files, "books", p))?.bytes ?? null,
      remove: async (p) => void (await files.delete("books", p)),
    },
    schedule: async (id) => void world.scheduled.push(id),
    now: () => new Date((world.now += 1)),
  };
  service = new PrintFileService(deps);
});

const build = async (o: { last?: boolean } = {}) => {
  const f = await service.request(FAM, "standard");
  await service.build(f.id, { last: o.last ?? false });
  return f.id;
};
const read = async (id: string, part: "block" | "cover" = "block") => {
  const f = await service.open(id, part);
  return f && { name: f.name, text: Buffer.from(f.body).toString() };
};

describe("сборка в фоне", () => {
  it("запрос ставит задание и сразу отвечает; дважды — одна сборка; готовый файл — с числом страниц", async () => {
    const a = await service.request(FAM, "standard");
    expect(a).toMatchObject({ status: "queued", pages: null, stale: false });
    expect((await service.request(FAM, "standard")).id).toBe(a.id);
    expect(new Set(world.scheduled)).toEqual(new Set([a.id]));
    await service.build(a.id, { last: false });
    expect(await service.build(a.id, { last: false })).toEqual({ skipped: "done" });
    expect(world.renders).toEqual([a.id.slice(0, 8)]); // в файле — номер, не имя
    expect(await service.current(FAM, "standard")).toMatchObject({ id: a.id, status: "ready", pages: PAGES, spineMm: 1.8, photosSmall: 1, confirmedAt: null, stale: false });
    world.scheduled.length = 0;
    expect(await service.request(FAM, "standard")).toMatchObject({ id: a.id, status: "ready" });
    expect(world.scheduled).toEqual([]);
  });

  it("сбой — повтор собирает тот же файл; последняя неудача — «не собрался», новый запрос начинает заново", async () => {
    world.fail = 1;
    const a = await service.request(FAM, "standard");
    await expect(service.build(a.id, { last: false })).rejects.toThrow("вёрстка упала");
    expect((await service.byId(a.id))?.status).toBe("building");
    await service.build(a.id, { last: false });
    expect((await service.byId(a.id))?.status).toBe("ready");

    world.text = "вторая";
    world.fail = 1;
    const b = await service.request(FAM, "standard");
    await expect(service.build(b.id, { last: true })).rejects.toThrow();
    expect((await service.current(FAM, "standard"))?.status).toBe("failed");
    expect((await service.request(FAM, "standard")).id).not.toBe(b.id);
  });

  it("задание потерялось — не ждём вечно", async () => {
    const a = await service.request(FAM, "standard");
    world.now += STUCK_MS + 1000;
    expect((await service.current(FAM, "standard"))?.status).toBe("failed");
    const b = await service.request(FAM, "standard");
    expect(b).toMatchObject({ status: "queued" });
    expect(b.id).not.toBe(a.id);
  });

  it("задание print.file — за флагом печати, помещается в тик, чужой ввод не берёт", async () => {
    const def = jobRegistry(() => memoryJobStore()).get("print.file")!;
    expect(def.timeoutMs).toBeLessThanOrEqual(tickBudgetMs({ VERCEL: "1" }));
    vi.stubEnv("FLAGS_ON", "none");
    expect(def.enabled!()).toBe(false);
    expect(printFiles()).toBeNull(); // флаг выключен — файлов печати нет
    vi.unstubAllEnvs();
    expect(await fileJobs()[0]!.run({ file: "../../x" }, {} as never)).toEqual({ note: { skipped: "payload" } });
  });
});

describe("подтверждённый файл", () => {
  it("книгу поправили — прежний файл устарел, подтвердить его нельзя; вернули как было — снова годится", async () => {
    const a = await build();
    expect(await service.confirm(FAM, a, "a1")).toBe(true);
    world.text = "вторая";
    expect(await service.current(FAM, "standard")).toMatchObject({ id: a, stale: true });
    expect(await service.byId(a)).toMatchObject({ stale: true });
    const b = await build();
    expect(await service.confirm(FAM, b, "a1")).toBe(true);
    expect(await service.confirm("9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b", b, "a1")).toBe(false);
    expect(await read(a)).toMatchObject({ text: "блок: первая" });
    expect(await read(b)).toMatchObject({ text: "блок: вторая" });
    world.text = "первая";
    expect(await service.current(FAM, "standard")).toMatchObject({ id: a, stale: false });
    expect(await service.confirm(FAM, b, "a1")).toBe(false);
  });

  it("другие требования типографии — нужен новый файл", async () => {
    const a = await build();
    world.spec = { ...DEFAULT_FILE_SPEC, pageMultiple: 16 };
    expect(await service.confirm(FAM, a, "a1")).toBe(false);
    expect(await service.byId(a)).toMatchObject({ stale: true });
  });

  it("файл заказа не меняется и не удаляется после правок книги; в имени — номер заказа", async () => {
    const a = await build();
    await service.confirm(FAM, a, "a1");
    const orders = new MemoryPrintOrders(m, async () => true);
    const { order } = await orders.create({ source: "family", orderId: crypto.randomUUID(), familyId: FAM, country: "KZ", kind: "standard", copies: 1, file: { id: a, pages: 20, bw: 17, color: 2, photo: 1 } });
    for (const text of ["вторая", "третья", "четвёртая"]) {
      world.text = text;
      world.now += 40 * 24 * 3_600_000;
      await build();
    }
    expect(await read(a)).toEqual({ name: `${order.number}-block.pdf`, text: "блок: первая" });
    expect(await read(a, "cover")).toEqual({ name: `${order.number}-cover.pdf`, text: "обложка: первая" });
    expect(await service.byId(a)).toMatchObject({ status: "ready", stale: false });
    // ненужные прежние файлы убраны: остались файл заказа и последний
    const left = await collectFamilyFiles(files, rows(), FAM);
    expect(left.files.books).toHaveLength(4);
  });
});

/** Удаление книги без строк в базе: проверяем файлы. */
function rows(): FamilyDeleteRows {
  return {
    stories: async () => [], otherPaths: async () => [], voiceClips: async () => [], cacheRefs: async () => [], deleteVoiceClips: async () => undefined, deleteAiCache: async () => undefined,
    detachAiUsage: async () => undefined, anonymizeOrders: async () => undefined, deleteFamily: async () => 1, destroyFamilyKeys: (id) => keys.destroy(id),
  };
}

describe("файлы в папке семьи", () => {
  it("зашифрованы ключом семьи; удалили книгу — удалились и они", async () => {
    const a = await build();
    const path = `${FAM}/print/${a}/block.pdf`;
    const raw = await inner.get("books", path);
    expect(isEncryptedHead((await streamBytes(raw!.body)).slice(0, 4))).toBe(true);
    expect((await collectFamilyFiles(files, rows(), FAM)).files.books.sort()).toEqual([path, `${FAM}/print/${a}/cover.pdf`]);
    await executeFamilyDeletion(files, rows(), FAM, await collectFamilyFiles(files, rows(), FAM));
    expect(await inner.get("books", path)).toBeNull();
    expect(await inner.get("books", `${FAM}/print/${a}/cover.pdf`)).toBeNull();
  });

  it("книгу удалили, пока файл собирался, — в хранилище ничего не осталось", async () => {
    const a = await service.request(FAM, "standard");
    world.onRender = async () => void (m.print_files.length = 0);
    expect(await service.build(a.id, { last: false })).toEqual({ skipped: "gone" });
    expect(await inner.get("books", `${FAM}/print/${a.id}/block.pdf`)).toBeNull();
    world.text = null;
    await expect(service.request(FAM, "standard")).rejects.toThrow("книги нет");
  });
});

describe("можно ли брать деньги", () => {
  const file = { id: "f", kind: "standard" as const, status: "ready" as const, pages: PAGES, spineMm: 1.8, photosSmall: 2, confirmedAt: "2026-12-31T06:00:00Z", stale: false };
  it.each([
    ["нет файла", null, null, "missing"],
    ["собирается", { ...file, status: "building" as const, pages: null }, null, "building"],
    ["не собрался", { ...file, status: "failed" as const }, null, "failed"],
    ["книга изменилась", { ...file, stale: true }, null, "stale"],
    ["страниц мало", file, { min: 24, max: 300 }, "few_pages"],
    ["страниц много", file, { min: 4, max: 19 }, "many_pages"],
    ["не подтвердили", { ...file, confirmedAt: null }, { min: 20, max: 20 }, "unconfirmed"],
    ["всё готово", file, { min: 20, max: 20 }, null],
  ])("%s", (_, f, limits, stop) => {
    expect(payCheck(f, limits)).toEqual({ stop, smallPhotos: f ? 2 : 0 });
  });
});
