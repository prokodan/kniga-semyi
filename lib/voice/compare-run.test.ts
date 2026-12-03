// Чат V: проба «голос через Vertex звучит площе» — пять фраз × три вида запроса, пробные дубли рядом с прежними.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { pcmToWav } from "@/lib/ai/providers/wav";
import { comparePairs, compareReport, parseCompareSetting, providerLabel } from "./compare";
import { RETRY_FAILED_MS, runCompare, type CompareSynth } from "./compare-run";
import { libraryTexts } from "./library-texts";
import { MemoryVoiceStore, type LibraryRow } from "./store";
import { chooseTake, generateLibraryBatch, libraryView, resetVoiceCaches } from "./synth";

const SR = 24_000;
/** Голос-заглушка: тон 200 Гц, пауза, тон — WAV 16 бит */
function wav(sec = 1.2): Buffer {
  const n = Math.round(sec * SR);
  const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const on = t < sec * 0.4 || t > sec * 0.7;
    pcm.writeInt16LE(on ? Math.round(9000 * Math.sin(2 * Math.PI * 200 * t)) : 0, i * 2);
  }
  return pcmToWav(pcm, { sampleRate: SR, channels: 1, bitsPerSample: 16 });
}

let store: MemoryVoiceStore;
let calls: { schema: string; text: string; model: string }[];
const synth: CompareSynth = async (o) => {
  calls.push({ schema: o.schema, text: o.text, model: o.model });
  return { ok: true, wav: wav(), error: null };
};

/** Библиотека из заглушки ИИ: у каждой фразы три готовых дубля (как «прежний ключ» — провайдер mock). */
async function seedLibrary() {
  for (let i = 0; i < 80; i++) if ((await generateLibraryBatch({ maxTexts: 40 }, store)).remaining === 0) break;
}

beforeEach(() => {
  store = new MemoryVoiceStore();
  calls = [];
  resetVoiceCaches();
});

describe("чат V: проба стиля на Vertex", () => {
  it("пять фраз × три варианта = 15 синтезов; пробные дубли — рядом с прежними, с подписью; повтор ничего не синтезирует", async () => {
    await seedLibrary();
    const rowsBefore = JSON.stringify([...store.library.values()]);

    const r = await runCompare({ synth }, store);
    expect(r).toMatchObject({ synthesized: 15, failed: 0, existed: 0, more: false });
    expect(calls).toHaveLength(15);
    expect(new Set(calls.map((c) => c.model))).toEqual(new Set(["gemini-3.8-flash-tts"])); // настоящая модель, не «mock:…»
    expect(calls.filter((c) => c.schema === "v38")).toHaveLength(5);
    expect(calls.filter((c) => c.schema === "legacy")).toHaveLength(5);
    expect(calls.filter((c) => c.schema === "v38-styled")).toHaveLength(5);
    expect(r.phrases.map((p) => p.role)).toEqual(["приветствие", "мостик", "бережный вопрос", "возврат «Продолжим разговор о …»", "длинный вопрос"]);
    expect(r.phrases[0]!.text).toContain("Здравствуйте!");
    expect(r.phrases[3]!.text).toContain("Продолжим разговор о");

    // у каждой фразы: три прежних дубля (замер — по оригиналу) и три пробных с замером
    for (const ph of r.phrases) {
      expect(ph.takes.map((t) => [t.n, t.group])).toEqual([[1, "before"], [2, "before"], [3, "before"], [4, "v38"], [5, "legacy"], [6, "v38-styled"]]);
      expect(ph.takes.filter((t) => t.playing).map((t) => t.n)).toEqual([1]);
      for (const t of ph.takes.slice(3)) expect(t.prosody).toMatchObject({ pauses: 1 });
    }
    expect(compareReport({ ...r, env: "staging" })).toContain("(в) Vertex v38 + стиль словами | 5 / 5 |");

    // библиотека не тронута: строки те же, выбранный дубль не изменился
    expect(JSON.stringify([...store.library.values()])).toBe(rowsBefore);
    expect(parseCompareSetting(await store.getSetting("compare"))?.phrases).toHaveLength(5);

    // /admin/voice: у пяти фраз шесть дублей, пробные подписаны; остальные фразы — как были
    const view = await libraryView(store);
    const probed = view.items.filter((it) => it.takes.length === 6);
    expect(probed.map((it) => it.key).sort()).toEqual(r.phrases.map((p) => p.key).sort());
    expect(probed[0]!.takes.slice(3).map((c) => providerLabel(c))).toEqual(["Vertex · проба: v38 — как сейчас", "Vertex · проба: legacy — стиль словами", "Vertex · проба: v38 + стиль словами"]);
    expect(probed[0]!.takes.slice(3).every((c) => c?.public && c.path)).toBe(true); // постоянная ссылка, как у библиотеки
    expect(view.items.filter((it) => it.takes.length !== 6).every((it) => it.takes.length === 3)).toBe(true);
    expect(comparePairs(view.items).slice(0, 5).map((p) => p.item.key).sort()).toEqual(r.phrases.map((p) => p.key).sort());
    // генерация библиотеки пробных дублей не видит
    expect((await libraryView(store, { probes: false })).items.every((it) => it.takes.length === 3)).toBe(true);
    expect((await generateLibraryBatch({}, store)).remaining).toBe(0);

    // повторный запуск: те же фразы, ни одного синтеза
    const again = await runCompare({ synth }, store);
    expect(again).toMatchObject({ synthesized: 0, failed: 0, existed: 15, more: false });
    expect(calls).toHaveLength(15);
    expect(again.phrases.map((p) => p.key)).toEqual(r.phrases.map((p) => p.key));
  });

  it("выбранный дубль остаётся выбранным, пробный выбрать нельзя", async () => {
    await seedLibrary();
    const first = await runCompare({ synth }, store);
    const key = first.phrases[0]!.key;
    expect(await chooseTake(key, 2, store)).toBe(true);
    expect(await chooseTake(key, 4, store)).toBe(false); // пробный дубль — не дубль библиотеки
    const again = await runCompare({ synth }, store);
    expect(again.phrases[0]!.takes.filter((t) => t.playing).map((t) => t.n)).toEqual([3]);
    const row = [...store.library.values()].find((x) => x.text_key === key) as LibraryRow;
    expect(row.chosen).toBe(2);
    expect(row.takes).toHaveLength(3);
  });

  it("вариант, который Vertex не принял, — «не вышло» с текстом ошибки; тот же запуск его не повторяет, следующий — повторит", async () => {
    await seedLibrary();
    let now = Date.parse("2026-12-04T00:00:00Z");
    vi.useFakeTimers({ now, toFake: ["Date"] });
    try {
      const picky: CompareSynth = async (o) => (o.schema === "legacy" ? { ok: false, wav: null, error: "INVALID_ARGUMENT speech_metadata обязателен" } : synth(o));
      const r = await runCompare({ synth: picky }, store);
      expect(r).toMatchObject({ synthesized: 10, failed: 5, more: false });
      const legacy = r.phrases[0]!.takes.find((t) => t.group === "legacy")!;
      expect(legacy).toMatchObject({ status: "failed", error: "INVALID_ARGUMENT speech_metadata обязателен", prosody: null });
      expect(compareReport({ ...r, env: "staging" })).toContain("не вышло: INVALID_ARGUMENT");

      // следующий вызов той же цепочки (через минуту): упавшие не трогаем — предел 15 синтезов за запуск
      vi.setSystemTime((now += 60_000));
      expect(await runCompare({ synth }, store)).toMatchObject({ synthesized: 0, failed: 0, existed: 10 });
      // новый запуск позже — досинтезирует только упавшие
      vi.setSystemTime((now += RETRY_FAILED_MS));
      calls = [];
      expect(await runCompare({ synth }, store)).toMatchObject({ synthesized: 5, failed: 0, existed: 10 });
      expect(calls.every((c) => c.schema === "legacy")).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("время функции вышло — новых синтезов не начинаем, more = звать ещё; следующий вызов продолжает с места", async () => {
    await seedLibrary();
    let t = 0;
    const slow: CompareSynth = async (o) => {
      t += 12_000; // каждый синтез «съедает» 12 с бюджета
      return synth(o);
    };
    const r = await runCompare({ synth: slow, budgetMs: 45_000, now: () => t }, store);
    expect(r.more).toBe(true);
    expect(r.synthesized).toBeGreaterThan(0);
    expect(r.synthesized).toBeLessThan(15);
    const rest = await runCompare({ synth }, store);
    expect(rest).toMatchObject({ existed: r.synthesized, synthesized: 15 - r.synthesized, more: false });
  });

  it("библиотеки ещё нет — пробные дубли синтезируются, но к карточкам не цепляются (номера прежних дублей не сдвигаем)", async () => {
    const r = await runCompare({ synth }, store);
    expect(r.synthesized).toBe(15);
    expect(r.phrases.every((p) => p.takes.length === 3 && p.takes.every((t) => t.status === "ready"))).toBe(true);
    expect((await libraryView(store)).items.every((it) => it.takes.length === 0)).toBe(true);
    expect(libraryTexts().length).toBeGreaterThan(100);
  });
});
