// А1в: кэш ИИ — family_id, срок и картинки в хранилище. Роутер на MemoryStore; SupabaseStore — на фейковом клиенте.
import { describe, expect, it, vi } from "vitest";
import { CACHE_FILE_BUCKET, cacheFilePath, joinFile, readFileRef, splitFile } from "./cache-files";
import { CACHE_TTL_DAYS, cacheExpiresAt } from "./config";
import { createRouter } from "./router";
import { SupabaseStore } from "@/lib/db/ai/supabase";
import { MemoryStore } from "./store";
import type { AiProvider, AiStep } from "./types";

const translateInput = { text_ru: "Я родился в Уштобе.", title: "Начало", quote: "Я родился" };
const okOutput = { text_ko: "나는 우슈토베에서 태어났다.", title_ko: "시작", quote_ko: "나는 태어났다" };
const prompt = async () => ({ text: "prompt", version: "v1" });
const DAY = 86_400_000;

function provider(): AiProvider {
  return {
    name: "gemini",
    isConfigured: () => true,
    supports: (s: AiStep) => s !== "illustrate",
    call: vi.fn(async () => ({ output: okOutput, usage: { inputTokens: 1, outputTokens: 1 } })),
  };
}

function setup(now = new Date("2026-12-09T12:00:00Z")) {
  const store = new MemoryStore();
  const clock = { t: now };
  store.now = () => clock.t;
  const gemini = provider();
  const router = createRouter({ store, providers: { gemini }, mode: () => "auto", loadPrompt: prompt, now: () => clock.t });
  return { store, router, gemini, clock };
}

describe("А1в: семья и срок записи кэша", () => {
  it("с familyId: запись получает family_id и срок 30 дней; без семьи — без срока", async () => {
    const { store, router, clock } = setup();
    await router.run("translate", translateInput, { familyId: "fam-1" });
    await router.run("translate", { ...translateInput, title: "Общий" });
    const [withFam, shared] = [...store.cacheMeta.values()];
    expect(withFam).toEqual({ familyId: "fam-1", expiresAt: new Date(clock.t.getTime() + CACHE_TTL_DAYS * DAY) });
    expect(shared).toEqual({ familyId: null, expiresAt: null });
    expect(CACHE_TTL_DAYS).toBe(30);
  });

  it("истёкшая запись — промах кэша: ответ запрашивается заново и срок продлевается", async () => {
    const { router, gemini, clock, store } = setup();
    await router.run("translate", translateInput, { familyId: "fam-1" });
    clock.t = new Date(clock.t.getTime() + 29 * DAY);
    expect((await router.runWithMeta("translate", translateInput, { familyId: "fam-1" })).cached).toBe(true);
    clock.t = new Date(clock.t.getTime() + 2 * DAY); // 31 день с записи
    const again = await router.runWithMeta("translate", translateInput, { familyId: "fam-1" });
    expect(again.cached).toBe(false);
    expect(gemini.call).toHaveBeenCalledTimes(2);
    expect([...store.cacheMeta.values()][0]!.expiresAt!.getTime()).toBe(clock.t.getTime() + CACHE_TTL_DAYS * DAY);
  });

  it("запись той же строки без семьи не снимает семью и срок (строгое побеждает)", async () => {
    const { router, store } = setup();
    await router.run("translate", translateInput, { familyId: "fam-1" });
    await router.run("translate", translateInput, { noCache: true });
    expect([...store.cacheMeta.values()][0]).toMatchObject({ familyId: "fam-1" });
    expect([...store.cacheMeta.values()][0]!.expiresAt).not.toBeNull();
  });

  it("cacheExpiresAt: нет семьи — null", () => {
    expect(cacheExpiresAt(undefined, new Date())).toBeNull();
    expect(cacheExpiresAt("f", new Date(0))!.getTime()).toBe(30 * DAY);
  });
});

describe("А1в: картинки — файл в хранилище, в строке кэша ссылка", () => {
  const png = Buffer.from("not-really-a-png-but-bytes").toString("base64");
  const out = { imageBase64: png, mimeType: "image/png" };

  it("splitFile / joinFile: base64 уходит из строки и возвращается из байтов файла", () => {
    const split = splitFile("illustrate", out)!;
    expect(split.rest).toEqual({ mimeType: "image/png" });
    expect(JSON.stringify(split.rest)).not.toContain(png);
    const row = { ...split.rest, _file: { bucket: "illustrations", path: "p.png", mimeType: "image/png" } };
    expect(readFileRef(row)).toEqual({ bucket: "illustrations", path: "p.png", mimeType: "image/png" });
    expect(joinFile("illustrate", row, Buffer.from(png, "base64"))).toEqual(out);
    expect(splitFile("translate", okOutput)).toBeNull();
    expect(splitFile("illustrate", { imageBase64: "", mimeType: "image/png" })).toBeNull();
  });

  it("путь: «<семья>/cache/<хэш>.<ext>», без семьи — «_shared/cache/…»", () => {
    expect(cacheFilePath("fam-1", "abc", "image/png")).toBe("fam-1/cache/abc.png");
    expect(cacheFilePath(undefined, "abc", "image/jpeg")).toBe("_shared/cache/abc.jpg");
    expect(cacheFilePath(null, "abc", "image/webp")).toBe("_shared/cache/abc.webp");
  });

  /** Минимальный фейк клиента Supabase: таблица ai_cache и бакеты в памяти. */
  function fakeDb() {
    const rows = new Map<string, Record<string, unknown>>();
    const files = new Map<string, Buffer>();
    const upserts: Record<string, unknown>[] = [];
    const db = {
      from: (table: string) => {
        if (table !== "ai_cache") throw new Error(`неожиданная таблица ${table}`);
        return {
          upsert: async (row: Record<string, unknown>) => {
            upserts.push(row);
            rows.set(row.input_hash as string, { ...(rows.get(row.input_hash as string) ?? {}), ...row });
            return { error: null };
          },
          select: () => ({
            eq: (_c: string, hash: string) => ({ maybeSingle: async () => ({ data: rows.get(hash) ?? null, error: null }) }),
          }),
        };
      },
      storage: {
        from: (bucket: string) => ({
          upload: async (path: string, body: Buffer) => {
            files.set(`${bucket}/${path}`, body);
            return { error: null };
          },
          download: async (path: string) => {
            const f = files.get(`${bucket}/${path}`);
            return f ? { data: new Blob([new Uint8Array(f)]), error: null } : { data: null, error: { message: "not found" } };
          },
        }),
      },
    };
    return { db, rows, files, upserts };
  }

  it("SupabaseStore: illustrate с семьёй — файл в illustrations/<семья>/cache, в базе нет base64, чтение собирает ответ", async () => {
    const { db, rows, files, upserts } = fakeDb();
    const store = new SupabaseStore(db as never);
    const exp = new Date("2027-01-08T00:00:00Z");
    await store.cacheSet("h1", "illustrate", "openai", "gpt-image-2", out, { familyId: "fam-1", expiresAt: exp });
    expect([...files.keys()]).toEqual([`${CACHE_FILE_BUCKET}/fam-1/cache/h1.png`]);
    const row = rows.get("h1")!;
    expect(JSON.stringify(row)).not.toContain(png);
    expect(row).toMatchObject({ family_id: "fam-1", expires_at: exp.toISOString(), output: { mimeType: "image/png", _file: { bucket: "illustrations", path: "fam-1/cache/h1.png" } } });
    expect(upserts).toHaveLength(1);
    expect(await store.cacheGet("h1")).toEqual(out);
  });

  it("SupabaseStore: без семьи — _shared/cache и без колонок семьи / срока; файл пропал — промах, а не ошибка", async () => {
    const { db, rows, files } = fakeDb();
    const store = new SupabaseStore(db as never);
    await store.cacheSet("h2", "illustrate", "openai", "gpt-image-2", out);
    expect([...files.keys()]).toEqual([`${CACHE_FILE_BUCKET}/_shared/cache/h2.png`]);
    expect(rows.get("h2")).not.toHaveProperty("family_id");
    expect(rows.get("h2")).not.toHaveProperty("expires_at");
    files.clear();
    expect(await store.cacheGet("h2")).toBeNull();
  });

  it("SupabaseStore: истёкшая строка не читается; обычный ответ (текст) лежит в строке как раньше", async () => {
    const { db, rows } = fakeDb();
    const store = new SupabaseStore(db as never);
    await store.cacheSet("h3", "translate", "gemini", "m", okOutput, { familyId: "fam-1", expiresAt: new Date(Date.now() - 1000) });
    expect(rows.get("h3")).toMatchObject({ output: okOutput });
    expect(await store.cacheGet("h3")).toBeNull();
    await store.cacheSet("h4", "translate", "gemini", "m", okOutput, { familyId: "fam-1", expiresAt: new Date(Date.now() + 60_000) });
    expect(await store.cacheGet("h4")).toEqual(okOutput);
  });

  it("SupabaseStore: файл не загрузился — в базу base64 не кладём (кэша нет)", async () => {
    const { db, rows } = fakeDb();
    (db.storage.from as unknown) = () => ({ upload: async () => ({ error: { message: "boom" } }) });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await new SupabaseStore(db as never).cacheSet("h5", "illustrate", "openai", "m", out, { familyId: "fam-1" });
    expect(rows.size).toBe(0);
    spy.mockRestore();
  });
});
