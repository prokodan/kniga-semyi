// #578: генерация библиотеки на сервере — пачками, с продолжением с места, повтор упавшего дубля ≤ 2 раз, голос не меняется.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError } from "@/lib/ai/types";
import { getLibraryJob, JOB_KEY, jobView, MAX_RETRIES, progressOf, runLibraryBatch, startLibraryJob, stopLibraryJob, type LibraryJob } from "./library-job";
import { libraryTexts } from "./library-texts";
import { specKey } from "./settings";
import { MemoryVoiceStore, type Bucket } from "./store";
import { currentSpec, libraryTakeHashes, libraryView, planSpeech, resetVoiceCaches } from "./synth";

const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;

/** Хранилище, в котором итоговый файл некоторых дублей не кладётся (синтез «падает») */
class FlakyStore extends MemoryVoiceStore {
  failing = new Set<string>();
  tries = new Map<string, number>();
  /**
   * Ошибка — обычный сбой (Error) или отказ роутера ИИ по лимиту провайдера (AiUnavailableError). С хвоста А1в в
   * voice_clips.error пишется код (`errorText`), а не текст исключения — поэтому лимит задаём настоящим исключением роутера.
   */
  error: Error = new Error("хранилище не ответило");
  async upload(bucket: Bucket, path: string, bytes: Buffer, mime: string) {
    const hash = /([0-9a-f]{64})\.mp3$/.exec(path)?.[1];
    if (hash && this.failing.has(hash)) {
      this.tries.set(hash, (this.tries.get(hash) ?? 0) + 1);
      throw this.error;
    }
    return super.upload(bucket, path, bytes, mime);
  }
}

const TEXTS = libraryTexts();
const A = TEXTS.find((t) => t.kind === "question")!;
const B = TEXTS.find((t) => t.kind === "ack")!;
const C = TEXTS.find((t) => t.kind === "filler")!;
const ONLY = [A.key, B.key, C.key];
const noSleep = async () => {};

let store: FlakyStore;
beforeEach(() => {
  store = new FlakyStore();
  resetVoiceCaches();
});

describe("#578 серверная генерация библиотеки", () => {
  it("пачка в пределах своего времени, следующая продолжает с места: готовые дубли заново не синтезируются", async () => {
    const before = ttsCalls();
    // часы: новые дубли пачка начинает только «первые 28 с» — после первого же круга время вышло
    let t = Date.now() /* от настоящего времени: хранилище теста ставит отметки по настоящим часам (#645) */;
    const first = await runLibraryBatch({ only: ONLY, start: true, by: "workflow", now: () => (t += 10_000), sleep: noSleep }, store);
    expect(first.more).toBe(true);
    expect(first.job.status).toBe("running");
    expect(first.batch.synthesized).toBeGreaterThan(0);
    expect(first.batch.synthesized).toBeLessThan(9);
    expect(first.job.takesReady).toBe(first.batch.synthesized);

    let last = first;
    for (let i = 0; i < 10 && last.more; i++) {
      t += 120_000; // следующая пачка — позже (аренда прошлой пачки истекла бы и сама)
      last = await runLibraryBatch({ only: ONLY, now: () => (t += 10_000), sleep: noSleep }, store);
    }
    expect(last.job).toMatchObject({ status: "done", total: 3, ready: 3, failed: 0, remaining: 0, takesReady: 9, takesFailed: 0, by: "workflow" });
    expect(ttsCalls() - before).toBe(9); // ни одного дубля дважды
    expect(last.job.synthesized).toBe(9);
    expect(last.job.seconds).toBeGreaterThan(0);

    // ещё один вызов без «start» — ничего не синтезирует
    const again = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(again).toMatchObject({ more: false, busy: false, batch: { synthesized: 0 } });
    expect(ttsCalls() - before).toBe(9);

    // библиотека — публичный бакет, строки с тремя дублями, выбор не тронут
    const rows = (await store.listLibrary(specKey(await currentSpec(store)))).filter((r) => ONLY.includes(r.text_key));
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.takes.length === 3 && r.chosen === null)).toBe(true);
    const clips = [...store.clips.values()];
    expect(clips.every((c) => c.kind === "library" && c.status === "ready" && c.public && store.files.has(`public:${c.path}`))).toBe(true);
  });

  it(`упавший дубль повторяется не больше ${MAX_RETRIES} раз; остальное готово; новый запуск даёт попытки заново`, async () => {
    const spec = await currentSpec(store);
    const bad = libraryTakeHashes(B.text, spec, 0)[1]!;
    store.failing.add(bad);
    let r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    for (let i = 0; i < 8 && r.more; i++) r = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(store.tries.get(bad)).toBe(MAX_RETRIES + 1); // первый раз + 2 повтора
    expect(r.job).toMatchObject({ status: "failed", ready: 2, failed: 1, remaining: 0, takesReady: 8, takesFailed: 1 });
    expect(r.job.message).toContain("Не синтезировались");
    expect(r.job.last_error).toBe("internal: Error"); // хвост А1в: код, без текста исключения

    // без нового запуска упавший дубль больше не трогаем
    await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(store.tries.get(bad)).toBe(MAX_RETRIES + 1);

    // новый запуск (кнопка / workflow): провайдер ожил — дубль досинтезируется, остальные не трогаем
    store.failing.clear();
    const before = ttsCalls();
    r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    expect(r.job).toMatchObject({ status: "done", ready: 3, failed: 0, takesReady: 9 });
    expect(ttsCalls() - before).toBe(1);
  });

  it("падения в пачке → backoff; три падения за пачку — новые дубли в ней не начинаем", async () => {
    const spec = await currentSpec(store);
    for (const t of [A, B, C]) for (const h of libraryTakeHashes(t.text, spec, 0)) store.failing.add(h);
    const r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    expect(r.backoffMs).toBe(15_000);
    expect(r.batch.failed).toBe(3); // по одному: третье падение — и новых не берём
    expect(r.more).toBe(true);
  });

  it("лимит провайдера в минуту (429) — не падение дубля: попытки не тратятся, пачка сразу стоп, следующая — через минуту", async () => {
    const spec = await currentSpec(store);
    const all = [A, B, C].flatMap((t) => libraryTakeHashes(t.text, spec, 0));
    for (const h of all) store.failing.add(h);
    // текст ошибки — как на staging 02.12 (6 дублей так «упали» при генерации из вкладки)
    store.error = new AiUnavailableError("tts", [
      { provider: "gemini", model: "gemini-3.8-flash-tts", reason: "остывает после 429/таймаута" },
      { provider: "gemini", model: "gemini-3.8-flash-tts", reason: "rate_limited: 429 rate limited" },
    ]);
    let r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    expect(r.batch).toMatchObject({ synthesized: 0, failed: 0 });
    expect(r.batch.limited).toBe(1); // первый же отказ — и стоп
    expect(r.job.pace_ms).toBe(9000); // темп реже: 6 с × 1,5
    expect(r.backoffMs).toBe(60_000);
    expect(r.more).toBe(true);
    expect(r.job.attempts).toEqual({}); // попытки дублей целы
    expect(r.job.last_error).toContain("rate_limited"); // хвост А1в: код причины, не текст ответа провайдера

    // минута прошла, лимит отпустил — те же дубли синтезируются, ни один не считается упавшим
    store.failing.clear();
    for (let i = 0; i < 8 && r.more; i++) r = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(r.job).toMatchObject({ status: "done", ready: 3, failed: 0, takesReady: 9, takesFailed: 0 });
  });

  it("дубли идут по одному, не чаще темпа; чистая пачка — темп чуть чаще", async () => {
    let t = Date.now() /* от настоящего времени: хранилище теста ставит отметки по настоящим часам (#645) */;
    const naps: number[] = [];
    const starts: number[] = [];
    const orig = store.claimClip.bind(store);
    store.claimClip = async (row, stale) => (starts.push(t), orig(row, stale)); // когда начат синтез каждого дубля
    const r = await runLibraryBatch(
      {
        only: [A.key],
        start: true,
        paceMs: 6000, // как с настоящим провайдером (с заглушкой ИИ по умолчанию пауз нет)
        now: () => (t += 500), // каждое обращение к часам — полсекунды «работы»
        sleep: async (ms) => {
          naps.push(ms);
          t += ms;
        },
      },
      store,
    );
    expect(r.batch).toMatchObject({ synthesized: 3, failed: 0, limited: 0 });
    expect(starts).toHaveLength(3); // ни одного параллельного: следующий — после предыдущего
    for (let i = 1; i < starts.length; i++) expect(starts[i]! - starts[i - 1]!).toBeGreaterThanOrEqual(6000);
    expect(naps.length).toBe(2);
    expect(r.job.pace_ms).toBe(5400); // 6 с × 0,9
  });

  it("#632: озвучку обслуживает Vertex — шаг между стартами 2,5 с вместо 6 с, быстрее 1 с не бывает; отказ по лимиту — так же реже", async () => {
    // чистая пачка: 2,5 с × 0,9
    let r = await runLibraryBatch({ only: [A.key], start: true, vertex: true, sleep: noSleep }, store);
    expect(r.batch).toMatchObject({ synthesized: 3, failed: 0, limited: 0 });
    expect(r.job.pace_ms).toBe(2250);
    // без Vertex тот же запуск стартует с 6 с
    r = await runLibraryBatch({ only: [B.key], start: true, vertex: false, sleep: noSleep }, store);
    expect(r.job.pace_ms).toBe(5400);

    // нижняя граница: шаг уже 1 с — чаще не становится
    const job = (await store.getSetting(JOB_KEY)) as LibraryJob;
    await store.setSetting(JOB_KEY, { ...job, status: "running", pace_ms: 1000, batch_started_at: null });
    r = await runLibraryBatch({ only: [C.key], vertex: true, sleep: noSleep }, store);
    expect(r.batch.synthesized).toBe(3);
    expect(r.job.pace_ms).toBe(1000);
  });

  it("#632: Vertex ответил 429 — шаг × 1,5 от быстрого темпа, попытки дублей целы", async () => {
    const spec = await currentSpec(store);
    for (const h of libraryTakeHashes(A.text, spec, 0)) store.failing.add(h);
    store.error = new AiUnavailableError("tts", [
      { provider: "vertex", model: "gemini-3.8-flash-tts", reason: "rate_limited: HTTP 429: RESOURCE_EXHAUSTED Quota exceeded" },
      { provider: "gemini", model: "gemini-3.8-flash-tts", reason: "rate_limited: 429 rate limited" },
    ]);
    const r = await runLibraryBatch({ only: [A.key], start: true, vertex: true, sleep: noSleep }, store);
    expect(r.batch).toMatchObject({ synthesized: 0, failed: 0, limited: 1 });
    expect(r.job.pace_ms).toBe(3750);
    expect(r.backoffMs).toBe(60_000);
    expect(r.job.attempts).toEqual({});
  });

  it("лимит не отпускает пять пачек подряд — запуск останавливается с причиной, а не помечает всю библиотеку упавшей", async () => {
    const spec = await currentSpec(store);
    for (const t of [A, B, C]) for (const h of libraryTakeHashes(t.text, spec, 0)) store.failing.add(h);
    store.error = new AiUnavailableError("tts", [{ provider: "gemini", model: "gemini-3.8-flash-tts", reason: "rate_limited: 429 rate limited" }]);
    let r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    let n = 1;
    for (; n < 10 && r.more; n++) r = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(n).toBe(5);
    expect(r.job).toMatchObject({ status: "stalled", failed: 0, takesFailed: 0, remaining: 3 });
    expect(r.job.message).toContain("429");
  });

  it("идёт пачка — вторая не начинается (кнопка и workflow одновременно)", async () => {
    const now = Date.now();
    const job = await startLibraryJob("admin", store, now);
    await store.setSetting(JOB_KEY, { ...job, batch_started_at: new Date(now).toISOString() } satisfies LibraryJob);
    const before = ttsCalls();
    const r = await runLibraryBatch({ only: ONLY, now: () => now + 5_000, sleep: noSleep }, store);
    expect(r).toMatchObject({ busy: true, more: true, batch: { synthesized: 0 } });
    expect(ttsCalls()).toBe(before);
    // пачка умерла (функция упала): аренда истекла — следующая работает
    const later = await runLibraryBatch({ only: ONLY, now: () => now + 61_000, sleep: noSleep }, store);
    expect(later.busy).toBe(false);
  });

  it("голос сменили посреди запуска — запуск останавливается, другим голосом ничего не синтезируется", async () => {
    let t = Date.now() /* от настоящего времени: хранилище теста ставит отметки по настоящим часам (#645) */;
    const first = await runLibraryBatch({ only: ONLY, start: true, now: () => (t += 10_000), sleep: noSleep }, store);
    expect(first.more).toBe(true);
    await store.setSetting("voice", { model: "gemini-3.8-flash-tts", voice: "Gacrux", style: (await currentSpec(store)).style });
    const before = ttsCalls();
    const r = await runLibraryBatch({ only: ONLY, now: () => (t += 200_000), sleep: noSleep }, store);
    expect(r.more).toBe(false);
    expect(r.job.status).toBe("stopped");
    expect(r.job.message).toContain("сменили");
    expect(ttsCalls()).toBe(before);
    expect([...store.clips.values()].every((c) => c.voice === first.job.voice)).toBe(true);
    // для нового голоса запуска ещё не было
    expect((await jobView(await getLibraryJob(store), store)).status).toBe("none");
  });

  it("«Остановить» — следующая пачка не начинается; «Запустить» — продолжает", async () => {
    let t = Date.now() /* от настоящего времени: хранилище теста ставит отметки по настоящим часам (#645) */;
    await runLibraryBatch({ only: ONLY, start: true, now: () => (t += 10_000), sleep: noSleep }, store);
    expect((await stopLibraryJob(store))?.status).toBe("stopped");
    const before = ttsCalls();
    const r = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(r.more).toBe(false);
    expect(ttsCalls()).toBe(before);
    const go = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    expect(go.job.status).toBe("done");
  });

  it("фраза со старым текстом (её поменяли в банке) остаётся в базе, но её не запрашивают и не считают", async () => {
    const spec = await currentSpec(store);
    const key = specKey(spec);
    const oldTakes = libraryTakeHashes("Не первыми, отказ — без уточнений.", spec, 0);
    await store.upsertLibrary([{ text_key: "old-text-key", spec_key: key, text: "Не первыми, отказ — без уточнений.", kind: "gentle", ref: "H5", takes: oldTakes, round: 0, chosen: 1 }]);
    for (const h of oldTakes) {
      await store.claimClip({ hash: h, kind: "library", text: "x", synth_text: "x", voice: spec.voice, style: spec.style, model: spec.model, take: 0, status: "pending" }, 0);
      await store.updateClip(h, { status: "ready", path: `clips/${h.slice(0, 2)}/${h}.mp3`, public: true });
    }
    const r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    expect(r.job).toMatchObject({ status: "done", total: 3, ready: 3 }); // старая фраза в счёт не идёт
    // в списке админки её нет, строка в базе цела (не удаляем)
    expect((await libraryView(store)).items.some((i) => i.key === "old-text-key")).toBe(false);
    expect((await store.listLibrary(key)).some((x) => x.text_key === "old-text-key" && x.chosen === 1)).toBe(true);
    // интервью её не запросит: в плане озвучки — только дубли фраз из кода
    const plan = await planSpeech(A.text, {}, store);
    const playing = (await store.listLibrary(key)).find((x) => x.text_key === A.key)!.takes[0]!;
    expect(plan.parts).toHaveLength(1);
    expect(plan.parts[0]).toMatchObject({ kind: "library", text: A.text });
    expect(store.files.has(`public:clips/${playing.slice(0, 2)}/${playing}.mp3`)).toBe(true);
    // старый текст, если его всё же произнести, — живой синтез (в библиотеке кода его нет), а не старые дубли
    const old = await planSpeech("Не первыми, отказ — без уточнений.", { waitMs: 0 }, store);
    expect(old.parts.every((p) => p.kind === "live")).toBe(true);
  });

  it("прогресс: готово / упало / осталось по состоянию базы и счётчику падений", async () => {
    const spec = await currentSpec(store);
    const { items } = await libraryView(store);
    const three = items.filter((i) => ONLY.includes(i.key));
    const h = (i: number) => libraryTakeHashes(three[i]!.text, spec, 0);
    const ready = (hash: string) => [hash, { hash, status: "ready" }] as const;
    const clips = new Map<string, never>([...h(0).map(ready), ready(h(1)[0]!), ready(h(1)[2]!)] as never);
    const attempts = { [h(1)[1]!.slice(0, 16)]: MAX_RETRIES + 1, [h(2)[0]!.slice(0, 16)]: MAX_RETRIES };
    expect(progressOf(three, clips, attempts, spec)).toEqual({ total: 3, ready: 1, full: 1, playable: 2, failed: 1, remaining: 1, takesTotal: 9, takesReady: 5, takesFailed: 1 });
    // запуск «по одному дублю»: считаем только первый дубль каждой фразы
    expect(progressOf(three, clips, attempts, spec, 1)).toEqual({ total: 3, ready: 2, full: 1, playable: 2, failed: 0, remaining: 1, takesTotal: 3, takesReady: 2, takesFailed: 0 });
  });

  it("сначала первый дубль КАЖДОЙ фразы, потом вторые и третьи; запуск «по одному дублю» оставляет остальное на потом", async () => {
    const spec = await currentSpec(store);
    const order: string[] = [];
    const orig = store.claimClip.bind(store);
    store.claimClip = async (row, stale) => (order.push(row.hash), orig(row, stale));
    const first = (t: typeof A) => libraryTakeHashes(t.text, spec, 0)[0]!;

    // суточный лимит провайдера: запуск только первых дублей — все фразы зазвучали за 3 вызова, а не за 9
    const before = ttsCalls();
    let r = await runLibraryBatch({ only: ONLY, start: true, takes: 1, by: "workflow", sleep: noSleep }, store);
    expect(ttsCalls() - before).toBe(3);
    expect(new Set(order)).toEqual(new Set([A, B, C].map(first)));
    expect(r.more).toBe(false);
    expect(r.job).toMatchObject({ status: "done", takes: 1, ready: 3, playable: 3, full: 0, remaining: 0, takesTotal: 3, takesReady: 3 });
    expect(r.job.message).toContain("по 1 дубл.");
    // продолжение без «start» ничего не досинтезирует — остаток лимита остаётся живому интервью
    await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(ttsCalls() - before).toBe(3);

    // полный запуск: сначала вторые дубли всех фраз, потом третьи
    order.length = 0;
    r = await runLibraryBatch({ only: ONLY, start: true, sleep: noSleep }, store);
    for (let i = 0; i < 6 && r.more; i++) r = await runLibraryBatch({ only: ONLY, sleep: noSleep }, store);
    expect(r.job).toMatchObject({ status: "done", takes: 3, ready: 3, full: 3, playable: 3 });
    const idx = (h: string) => [A, B, C].map((t) => libraryTakeHashes(t.text, spec, 0).indexOf(h)).find((i) => i >= 0)!;
    expect(order.map(idx)).toEqual([1, 1, 1, 2, 2, 2]);
  });
});
