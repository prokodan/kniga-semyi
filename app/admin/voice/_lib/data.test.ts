// #2065: кнопка «Обработать старые файлы» — только пока такие записи есть.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { AUDIO_VERSION } from "@/lib/voice/audio";
import { hasOldFiles } from "./data";

describe("#2065: старые файлы до студийной обработки", () => {
  it("нет ни одного — кнопки нет; есть или базу не прочитать — есть", async () => {
    const ask: [number, number][] = [];
    const store = (n: number) => ({ staleClips: async (v: number, limit: number) => (ask.push([v, limit]), Array(n).fill({}) as never) });
    expect(await hasOldFiles(store(0))).toBe(false);
    expect(await hasOldFiles(store(1))).toBe(true);
    expect(ask).toEqual([[AUDIO_VERSION, 1], [AUDIO_VERSION, 1]]);
    expect(await hasOldFiles({ staleClips: () => Promise.reject(new Error("db")) })).toBe(true);
  });
});
