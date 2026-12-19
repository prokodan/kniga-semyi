// #762 «Пересинтезировать только их»: фразы с «чужим» играющим дублем получают новый раунд, остальные не трогаются.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
// П4 (#1607): тест проверяет механику пересинтеза, а не размер библиотеки. Раньше он синтезировал заглушкой всю студийную
// библиотеку (1308 фраз × 3 дубля ≈ 3900 клипов, ~4,5 мс на клип) дважды — ≈ 17 с на тест локально и больше 30 с в CI под
// нагрузкой: с турецким и заставками аудиокниги (ТР4, А1) время подошло к пределу. Теперь — первые 60 фраз настоящей
// библиотеки (ru, разные виды); всё остальное в synth / library-job — настоящее.
vi.mock("./library-texts", async (orig) => {
  const real = await orig<typeof import("./library-texts")>();
  const head = real.libraryTexts().slice(0, 60); // = LIB_SIZE (vi.mock поднимается выше объявлений)
  return { ...real, libraryTexts: () => head };
});
const LIB_SIZE = 60;

import { jobView, runLibraryBatch, startLibraryJob, ttsFirstProvider } from "./library-job";
import { MemoryVoiceStore } from "./store";
import { generateLibraryBatch, libraryView, nextRoundFor, resetVoiceCaches } from "./synth";
import { voiceUnity } from "./unity";

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});

const unityNow = async () => {
  const view = await libraryView(store);
  return { view, unity: voiceUnity(view.items, view.spec, await ttsFirstProvider(view.spec.model)) };
};

// Л2f: тяжёлый прогон генерации библиотеки в PGlite — на 2 ядрах чата превышал 5 с vitest по умолчанию; таймауты явные (3-й аргумент it).
describe("#762 единый голос: пересинтез только отличающихся фраз", () => {
  it("библиотека из одного пути — ✓; два дубля «прежним ключом» — ✗ с этими фразами; после пересинтеза — снова ✓", async () => {
    for (let i = 0; i < 80; i++) if ((await generateLibraryBatch({ maxTexts: 40 }, store)).remaining === 0) break;
    const first = await unityNow();
    expect(first.unity).toMatchObject({ ok: true, missing: 0, provider: "mock" });
    expect(first.unity.checked).toBe(first.view.items.length);
    expect(first.view.items).toHaveLength(LIB_SIZE);

    // играющие дубли двух фраз сделаны другим путём (как дубли до Vertex); у третьей «чужой» — не играющий дубль
    const [a, b, c] = first.view.items;
    const other = (hash: string) => store.clips.set(hash, { ...store.clips.get(hash)!, audio: { provider: "gemini" } });
    other(a!.row!.takes[0]!);
    await store.upsertLibrary([{ ...b!.row!, chosen: 2 }]);
    other(b!.row!.takes[2]!);
    other(c!.row!.takes[1]!);
    resetVoiceCaches();
    const bad = await unityNow();
    expect(bad.unity.ok).toBe(false);
    expect(bad.unity.mismatched.map((m) => [m.key, m.take])).toEqual([[a!.key, 1], [b!.key, 3]]);

    const untouched = JSON.stringify([...store.library.values()].filter((r) => r.text_key !== a!.key && r.text_key !== b!.key));
    expect(await nextRoundFor(bad.unity.mismatched.map((m) => m.key), store)).toBe(2);
    // новый раунд: другие хэши, выбор сброшен; остальные строки — как были
    const rowA = [...store.library.values()].find((r) => r.text_key === a!.key)!;
    const rowB = [...store.library.values()].find((r) => r.text_key === b!.key)!;
    expect(rowA).toMatchObject({ round: 1, chosen: null });
    expect(rowB).toMatchObject({ round: 1, chosen: null });
    expect(rowA.takes.some((h) => a!.row!.takes.includes(h))).toBe(false);
    expect(JSON.stringify([...store.library.values()].filter((r) => r.text_key !== a!.key && r.text_key !== b!.key))).toBe(untouched);

    // пока новые дубли не готовы — фразы без дубля (живой синтез), не нарушение
    expect((await unityNow()).unity).toMatchObject({ ok: true, missing: 2 });
    // генерация досинтезирует только их
    const r = await generateLibraryBatch({ maxTexts: 40 }, store);
    expect(r.remaining).toBe(0);
    expect((await unityNow()).unity).toMatchObject({ ok: true, missing: 0 });
    expect(await nextRoundFor([], store)).toBe(0);
    expect(await nextRoundFor(["нет-такой-фразы"], store)).toBe(0);
  }, 60_000);
});

describe("баг 04.12: ход пересинтеза — по его фразам (focus), без перезагрузки страницы", () => {
  it("запуск помнит фразы пересинтеза; jobView отдаёт «готово N из M» по ним; пачки focus не теряют", async () => {
    for (let i = 0; i < 80; i++) if ((await generateLibraryBatch({ maxTexts: 40 }, store)).remaining === 0) break;
    const { view } = await unityNow();
    const keys = view.items.slice(0, 2).map((it) => it.key);
    expect(await nextRoundFor(keys, store)).toBe(2);

    const job = await startLibraryJob("admin", store, Date.now(), undefined, keys);
    expect(job.focus).toEqual(keys);
    expect((await jobView(job, store)).focus).toEqual({ total: 2, ready: 0, failed: 0, remaining: 2, takesFailed: 0 });

    let r = await runLibraryBatch({ sleep: async () => {} }, store);
    for (let i = 0; i < 10 && r.more; i++) r = await runLibraryBatch({ sleep: async () => {}, now: () => Date.now() + (i + 1) * 120_000 }, store);
    expect(r.job.focus).toEqual(keys);
    expect((await jobView(r.job, store)).focus).toEqual({ total: 2, ready: 2, failed: 0, remaining: 0, takesFailed: 0 });
  }, 30_000);

  it("пересинтез во время идущего запуска — focus добавляется к нему, запуск не начинается заново", async () => {
    const t = Date.now();
    const first = await startLibraryJob("admin", store, t);
    expect(first.focus).toBeUndefined();
    const keys = (await libraryView(store)).items.slice(0, 1).map((it) => it.key);
    const again = await startLibraryJob("admin", store, t + 1000, undefined, keys);
    expect(again.started_at).toBe(first.started_at);
    expect(again.focus).toEqual(keys);
  }, 30_000);
});

