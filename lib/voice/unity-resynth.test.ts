// #762 «Пересинтезировать только их»: фразы с «чужим» играющим дублем получают новый раунд, остальные не трогаются.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { ttsFirstProvider } from "./library-job";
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

describe("#762 единый голос: пересинтез только отличающихся фраз", () => {
  it("библиотека из одного пути — ✓; два дубля «прежним ключом» — ✗ с этими фразами; после пересинтеза — снова ✓", async () => {
    for (let i = 0; i < 80; i++) if ((await generateLibraryBatch({ maxTexts: 40 }, store)).remaining === 0) break;
    const first = await unityNow();
    expect(first.unity).toMatchObject({ ok: true, missing: 0, provider: "mock" });
    expect(first.unity.checked).toBe(first.view.items.length);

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
  });
});
