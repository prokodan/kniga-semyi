// #2051: «Создать» в проверках нажали ещё раз, потому что ответ потерялся, — вторая ссылка с тем же заданием не появляется, а на экране
// та же самая ссылка: первую никто не увидел, в базе только хэш.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryCheckStore } from "@/app/admin/quality/checks/_lib/repo";
import { MemoryReviewStore } from "./_lib/repo";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({ redirect: () => undefined }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "https://example.test" }));
vi.mock("../ai/_lib/session", () => ({ isLab: async () => true, isAdmin: async () => true }));
vi.mock("@/lib/flags", async (real) => ({ ...(await real<typeof import("@/lib/flags")>()), flag: () => true }));

import { createCheckAction } from "../quality/checks/actions";
import { newTaskAction } from "../languages/actions";
import { createLinkAction, createTaskAction } from "./actions";

const KEY = "0b7e6a52-3f0c-4a39-9a51-2f6f0b1c7d11";
const KEY2 = "5d0f6d0a-8b0e-4f5e-8a44-6b1f0a9c3e22";
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const g = globalThis as { __reviewMemory?: MemoryReviewStore; __checkMemory?: MemoryCheckStore };
beforeEach(() => {
  g.__reviewMemory = new MemoryReviewStore();
  g.__checkMemory = new MemoryCheckStore();
});
const idle = { kind: "idle" as const };
const made = async () => (await g.__reviewMemory!.links()).length + (await g.__checkMemory!.links()).length;

const CASES = [
  ["ссылка на набор", (fd: FormData) => createLinkAction(idle, fd), { pair: "ru-ko", mode: "texts", set: "SET", reviewer: "А. К.", days: "14" }],
  ["задание носителю", (fd: FormData) => createTaskAction(idle, fd), { lang: "kk", type: "phrases", size: "S", reviewer: "Айгерим К.", days: "14" }],
  ["своя ссылка", (fd: FormData) => createCheckAction(idle, fd), { pair: "ru-ko", kind: "text", ui_lang: "ko", item: "ITEM", reviewer: "Дана Ж.", days: "14" }],
  ["задание с экрана языка", (fd: FormData) => newTaskAction(idle, fd), { lang: "ko", type: "ui", reviewer: "Мин Хо" }],
  ["задание «Нас понимают?»", (fd: FormData) => newTaskAction(idle, fd), { lang: "ko", type: "asr", reviewer: "Мин Хо" }],
] as const;

async function fill(o: Record<string, string>): Promise<Record<string, string>> {
  const { REVIEW_SETS } = await import("./_lib/sets");
  const { loadMaterials } = await import("../quality/checks/_lib/store");
  const set = REVIEW_SETS.find((s) => s.mode === "texts" && s.pairs.includes("ru-ko") && s.items("ru-ko").length)!.id;
  const item = (await loadMaterials("ru-ko")).materials[0]!.id;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === "SET" ? set : v === "ITEM" ? item : v]));
}

describe("повтор отправки в проверках (#2051)", () => {
  it.each(CASES)("%s: та же отправка — та же ссылка, другое имя или форма открыта заново — новая", async (_n, act, fields) => {
    const f = await fill(fields);
    const a = await act(form({ ...f, repeat: KEY }));
    const b = await act(form({ ...f, repeat: KEY }));
    expect(a).toMatchObject({ kind: "ok", url: expect.stringMatching(/^https?:\/\/[^/]+\/review\/[A-Za-z0-9_-]{32}$/) });
    expect(b).toEqual(a);
    expect(await made()).toBe(1);
    expect(await act(form({ ...f, repeat: KEY, reviewer: "Б. Б." }))).not.toMatchObject({ url: (a as { url: string }).url });
    expect(await act(form({ ...f, repeat: KEY2 }))).not.toMatchObject({ url: (a as { url: string }).url });
    expect(await made()).toBe(3);
  });
});
