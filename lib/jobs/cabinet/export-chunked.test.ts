// А2д (jobs_heavy, #1006): «Экспорт книги» частями по тикам — на памяти с ВИРТУАЛЬНЫМ временем (задержка на запрос, скорость
// чтения и записи считаются в «миллисекундах теста», настоящих секунд нет). Проверяем логику: части, прогресс, повтор, склейка,
// предел, прямой проход и что каждый шаг укладывается в бюджет. Скорости — допущения теста, не замер; замер — на staging (PR).
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { ExportData, SqlCabinetStore } from "@/lib/db/cabinet/sql";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes, ObjectStoreError, type ComposeOptions, type ObjectStore, type PutOptions, type StoredObject } from "@/lib/db/storage/types";
import { cleanWork, ExportTooBig, exportProgress, exportRunning, manifestPath, partPath, runExportChunked, workDir, type ExportRun, type ExportStep } from "./export-chunked";
import { failExport, runExportHeavy } from "./export-job";
import { exportView } from "./export-view";
import { EXPORT_BUCKET, exportPath } from "./service";
import { crc32, unzipStore } from "./zip";

vi.mock("server-only", () => ({}));

const FAM = "11111111-2222-3333-4444-555555555555";
const MB = 1024 * 1024;
const BUDGET = 50_000;

/** Хранилище в памяти, у которого время идёт: запрос — latencyMs, байты — по скорости чтения / записи. */
class SlowStore extends MemoryObjectStore {
  gets = 0;
  /** Пути, которые читали через get (части архива — `…/work/part-NNN.bin`). */
  read: string[] = [];
  puts: string[] = [];
  /** #1049: хранилище умеет серверную склейку (S3); по умолчанию нет — как Supabase и шифрование файлов семьи (прежний путь). */
  composeBps: number | null = null;
  composed: string[][] = [];
  failCompose: Error | null = null;
  failPutOnce: ((path: string) => boolean) | null = null;
  constructor(
    readonly clock: { t: number },
    readonly o: { latencyMs: number; readBps: number; writeBps: number },
  ) {
    super();
  }
  override async get(bucket: string, p: string, opts?: { range?: [number, number] }): Promise<StoredObject | null> {
    const obj = await super.get(bucket, p, opts);
    this.clock.t += this.o.latencyMs;
    this.gets++;
    this.read.push(p);
    if (!obj) return null;
    const reader = obj.body.getReader();
    const { clock, o } = this;
    return {
      ...obj,
      body: new ReadableStream<Uint8Array>({
        async pull(c) {
          const r = await reader.read();
          if (r.done) c.close();
          else {
            clock.t += (r.value.length / o.readBps) * 1000;
            c.enqueue(r.value);
          }
        },
        cancel: () => reader.cancel(),
      }),
    };
  }
  override async compose(bucket: string, sources: string[], to: string, o: ComposeOptions): Promise<boolean> {
    if (this.composeBps === null) return false;
    if (this.failCompose) throw this.failCompose;
    const total = (await Promise.all(sources.map((x) => this.head(bucket, x)))).reduce((n, i) => n + (i?.size ?? 0), 0);
    this.clock.t += this.o.latencyMs * (2 + sources.length) + (total / this.composeBps) * 1000; // копирует само хранилище, не мы
    this.composed.push(sources);
    return super.compose(bucket, sources, to, o);
  }
  override async putStream(bucket: string, p: string, body: ReadableStream<Uint8Array>, o: PutOptions): Promise<void> {
    this.puts.push(p);
    const chunks: Uint8Array[] = [];
    let n = 0;
    const reader = body.getReader();
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      this.clock.t += (r.value.length / this.o.writeBps) * 1000;
      chunks.push(r.value);
      n += r.value.length;
      if (this.failPutOnce?.(p) && n > 3 * MB) {
        this.failPutOnce = null;
        await reader.cancel().catch(() => undefined);
        throw new Error("сеть оборвалась");
      }
    }
    const all = new Uint8Array(n);
    let at = 0;
    for (const c of chunks) {
      all.set(c, at);
      at += c.length;
    }
    await this.put(bucket, p, all, o);
  }
}

const bytesFor = (i: number, size: number) => {
  const b = new Uint8Array(size).fill((i * 37 + 11) & 255);
  new DataView(b.buffer).setUint32(0, i, true); // метка файла
  return b;
};

/** Семья: один PDF и n записей по sizeMb каждая (+ главы и древо в памяти). */
async function seed(store: ObjectStore, o: { audio: number; audioMb: number; pdfMb: number }): Promise<ExportData> {
  await store.put("books", `${FAM}/kniga-1.pdf`, bytesFor(0, o.pdfMb * MB), { contentType: "application/pdf" });
  const stories: ExportData["stories"] = [];
  for (let i = 1; i <= o.audio; i++) {
    await store.put("audio", `${FAM}/s${i}.m4a`, bytesFor(i, o.audioMb * MB), { contentType: "audio/mp4" });
    stories.push({ id: `st-${i}`, storyteller_id: "t1", block: "childhood", audio_url: `${FAM}/s${i}.m4a`, created_at: `2026-12-01T10:${String(i).padStart(2, "0")}:00Z`, sort_order: i });
  }
  // чужой файл в строке своей семьи — в архив не попадает
  stories.push({ id: "st-x", storyteller_id: "t1", block: "x", audio_url: `99999999-0000-0000-0000-000000000000/other.m4a`, created_at: "2026-12-02T10:00:00Z", sort_order: 999 });
  return {
    family: { id: FAM, created_at: "2026-11-01T00:00:00Z", book_langs: ["ru", "ko"] },
    storytellers: [{ id: "t1", name: "Рассказчик", name_ko: null, birth_year: 1940, death_year: null, birth_place: null }],
    books: [{ id: "b1", title: "Книга", pdf_url: `${FAM}/kniga-1.pdf`, status: "ready", built_at: "2026-12-01T00:00:00Z" }],
    chapters: [{ storyteller_id: "t1", block: "roots", lang: "ru", title: "Корни", text: "Текст главы.", epigraph: null, status: "ready" }],
    stories,
    entities: [],
    relations: [],
  };
}

function runner(store: SlowStore, data: ExportData, o: { maxBytes?: number; attempt?: number } = {}) {
  return async (runId: string): Promise<{ step: ExportStep; ms: number }> => {
    const started = store.clock.t;
    const run: ExportRun = { now: () => store.clock.t, deadline: started + BUDGET, attempt: o.attempt ?? 1, maxBytes: o.maxBytes ?? 400 * MB, at: new Date("2026-12-10T09:00:00Z") };
    const step = await runExportChunked({ files: store, loadData: async () => data }, FAM, runId, run);
    return { step, ms: store.clock.t - started };
  };
}

async function unzipFinal(store: ObjectStore) {
  const f = await getBytes(store, EXPORT_BUCKET, exportPath(FAM));
  expect(f).not.toBeNull();
  return { bytes: f!.bytes, entries: unzipStore(f!.bytes) };
}

describe("экспорт частями (jobs_heavy)", () => {
  it("книга 200 МБ собирается частями в нескольких тиках, прогресс растёт, шаг ≤ 50 с, итог — один ZIP", async () => {
    const clock = { t: 1_000_000 };
    // допущение теста: запрос 2 с, чтение и запись по 20 МБ/с — сбор ≈ 58 с (не влезает в один шаг), склейка ≈ 24 с (влезает)
    const store = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
    const data = await seed(store, { audio: 18, audioMb: 10, pdfMb: 20 }); // 200 МБ
    const step = runner(store, data);
    const run = crypto.randomUUID();

    const seen: { kind: string; ms: number; pct: number | null }[] = [];
    for (let i = 0; i < 12; i++) {
      const r = await step(run);
      const p = await exportProgress(store, FAM, clock.t);
      seen.push({ kind: r.step.kind, ms: r.ms, pct: p?.pct ?? null });
      if (r.step.kind === "done") break;
    }

    // несколько тиков: сбор ≥ 2 шагов + склейка; каждый ≤ бюджета шага
    expect(seen.filter((s) => s.kind === "continue").length).toBeGreaterThanOrEqual(2);
    expect(seen.at(-1)!.kind).toBe("done");
    for (const s of seen) expect(s.ms).toBeLessThanOrEqual(BUDGET);
    // прогресс не убывает и растёт; на склейке — 95; после «готово» манифеста нет
    const pcts = seen.map((s) => s.pct).filter((x): x is number => x !== null);
    expect(pcts.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < pcts.length; i++) expect(pcts[i]!).toBeGreaterThanOrEqual(pcts[i - 1]!);
    expect(pcts[0]!).toBeGreaterThan(0);
    expect(pcts.at(-1)!).toBe(95);
    expect(seen.at(-1)!.pct).toBeNull();

    // итог — один ZIP, целиком и без дублей; чужой файл не попал; CRC сошлись (unzipStore проверяет)
    const { bytes, entries } = await unzipFinal(store);
    const names = entries.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain("README.txt");
    expect(names).toContain("tree.json");
    expect(names).toContain("chapters/ru/01-roots.md");
    expect(names).toContain("book/kniga.pdf");
    expect(names.filter((n) => n.startsWith("audio/"))).toHaveLength(18);
    expect(names.some((n) => n.includes("other"))).toBe(false);
    expect(bytes.length).toBeGreaterThan(200 * MB);
    // содержимое — то же, что в хранилище
    const byName = new Map(entries.map((e) => [e.name, e.data]));
    expect(crc32(byName.get("book/kniga.pdf")!)).toBe(crc32(bytesFor(0, 20 * MB)));
    expect(crc32(byName.get("audio/18-childhood.m4a")!)).toBe(crc32(bytesFor(18, 10 * MB)));
    expect(byName.get("audio/07-childhood.m4a")!.length).toBe(10 * MB);

    // рабочие файлы убраны: ни манифеста, ни частей
    expect(await store.list(EXPORT_BUCKET, workDir(FAM))).toEqual([]);
    expect(await store.head(EXPORT_BUCKET, manifestPath(FAM))).toBeNull();
  }, 120_000);

  it("повтор не дублирует: чужой прогон — noop; обрыв посреди части — шаг повторяется с того же места без дублей", async () => {
    const clock = { t: 5_000_000 };
    const store = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
    const data = await seed(store, { audio: 12, audioMb: 6, pdfMb: 8 }); // 80 МБ: сбор ≈ 46 с — два шага
    const step = runner(store, data);
    const run = crypto.randomUUID();

    // обрыв сети в первой части: ничего не записано, манифеста нет — повтор начинает с плана и не оставляет следов
    store.failPutOnce = (p) => p === partPath(FAM, 0);
    await expect(step(run)).rejects.toThrow("сеть оборвалась");
    expect(await store.head(EXPORT_BUCKET, manifestPath(FAM))).toBeNull();

    const first = await step(run);
    expect(first.step.kind).toBe("continue");
    const m1 = await exportProgress(store, FAM, clock.t);
    expect(m1?.fresh).toBe(true);
    expect(await exportRunning(store, FAM, clock.t)).toBe(true);

    // повторный клик «Собрать архив»: другой прогон при живом манифесте — ничего не делает и ничего не портит
    const other = await step(crypto.randomUUID());
    expect(other.step.kind).toBe("noop");
    expect(await exportProgress(store, FAM, clock.t)).toEqual(m1);

    // обрыв при склейке — повтор того же шага; в итоге каждая запись ровно один раз
    store.failPutOnce = (p) => p === exportPath(FAM);
    let done: ExportStep | null = null;
    for (let i = 0; i < 6 && !done; i++) {
      try {
        const r = await step(run);
        if (r.step.kind === "done") done = r.step;
      } catch (e) {
        expect((e as Error).message).toContain("сеть оборвалась");
      }
    }
    expect(done?.kind).toBe("done");
    const { entries } = await unzipFinal(store);
    const names = entries.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((n) => n.startsWith("audio/"))).toHaveLength(12);
  }, 120_000);

  it("маленький архив — один поток прямо в архив, без частей и склейки; повторная попытка идёт частями", async () => {
    const clock = { t: 9_000_000 };
    const store = new SlowStore(clock, { latencyMs: 200, readBps: 40 * MB, writeBps: 40 * MB });
    const data = await seed(store, { audio: 3, audioMb: 1, pdfMb: 1 });
    const r = await runner(store, data)(crypto.randomUUID());
    expect(r.step.kind).toBe("done");
    expect(store.puts).toEqual([exportPath(FAM)]);
    const { entries } = await unzipFinal(store);
    expect(entries.map((e) => e.name)).toEqual(["README.txt", "chapters/ru/01-roots.md", "tree.json", "book/kniga.pdf", "audio/01-childhood.m4a", "audio/02-childhood.m4a", "audio/03-childhood.m4a"]);

    // попытка 2 (после сбоя) — по частям: шаг обязан продвигаться, а не повторять тот же прямой проход
    const store2 = new SlowStore({ t: 1 }, { latencyMs: 200, readBps: 40 * MB, writeBps: 40 * MB });
    const data2 = await seed(store2, { audio: 3, audioMb: 1, pdfMb: 1 });
    const r2 = await runner(store2, data2, { attempt: 2 })(crypto.randomUUID());
    expect(r2.step.kind).toBe("done");
    expect(store2.puts[0]).toBe(partPath(FAM, 0));
    expect(store2.puts.at(-1)).toBe(exportPath(FAM));
    expect((await unzipFinal(store2)).entries).toHaveLength(7);
  }, 60_000);

  it("больше предела — ExportTooBig на плане, ничего не записано", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    const data = await seed(store, { audio: 5, audioMb: 2, pdfMb: 2 }); // 12 МБ
    await expect(runner(store, data, { maxBytes: 8 * MB })(crypto.randomUUID())).rejects.toBeInstanceOf(ExportTooBig);
    expect(store.puts).toEqual([]);
    expect(await store.head(EXPORT_BUCKET, manifestPath(FAM))).toBeNull();
  });

  it("прямой проход не успел за шаг — обычная ошибка (повтор пойдёт частями), а не молчаливое зависание", async () => {
    // чтение 1 МБ/с: 60 МБ — это 60 с, а по скорости «по умолчанию» (3 МБ/с) прямой проход казался вполне успевающим
    const store = new SlowStore({ t: 20_000_000 }, { latencyMs: 0, readBps: 1 * MB, writeBps: 1000 * MB });
    const data = await seed(store, { audio: 5, audioMb: 10, pdfMb: 10 });
    const err = await runner(store, data)(crypto.randomUUID()).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(ExportTooBig);
    expect((err as Error).message).toContain("прямой проход");
  }, 60_000);

  it("склейка не успела за шаг — ExportTooBig (тёплое сообщение), а не вечный повтор", async () => {
    const clock = { t: 25_000_000 };
    // чтение медленнее, чем нужно для склейки за 50 с: 60 МБ при 1 МБ/с (сбор идёт частями, склейка читает те же байты)
    const store = new SlowStore(clock, { latencyMs: 0, readBps: 1 * MB, writeBps: 1000 * MB });
    const data = await seed(store, { audio: 5, audioMb: 10, pdfMb: 10 });
    const step = runner(store, data, { attempt: 2 });
    const run = crypto.randomUUID();
    let thrown: unknown = null;
    for (let i = 0; i < 10 && !thrown; i++) {
      try {
        const r = await step(run);
        if (r.step.kind === "done") break;
      } catch (e) {
        thrown = e;
      }
    }
    expect(thrown).toBeInstanceOf(ExportTooBig);
  }, 60_000);

  describe("серверная склейка (#1049): ObjectStore.compose", () => {
    it("хранилище умеет compose — части не читаются заново, архив тот же и валидный", async () => {
      const clock = { t: 40_000_000 };
      const store = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
      store.composeBps = 200 * MB;
      const data = await seed(store, { audio: 18, audioMb: 10, pdfMb: 20 }); // как в тесте на 200 МБ, где склейка потоком ≈ 24 с
      const step = runner(store, data);
      const run = crypto.randomUUID();
      let last: { step: ExportStep; ms: number } | null = null;
      for (let i = 0; i < 12 && last?.step.kind !== "done"; i++) last = await step(run);
      expect(last?.step.kind).toBe("done");
      expect(store.composed).toHaveLength(1);
      expect(store.composed[0]!.every((p) => p.startsWith(`${workDir(FAM)}/part-`))).toBe(true);
      // частей читать повторно не пришлось: ни один get не касался рабочих частей (при склейке потоком — каждая)
      expect(store.read.filter((p) => p.includes("/work/part-"))).toEqual([]);
      const { entries } = await unzipFinal(store);
      expect(entries.filter((e) => e.name.startsWith("audio/"))).toHaveLength(18);
      expect(new Set(entries.map((e) => e.name)).size).toBe(entries.length);
      expect((await store.list(EXPORT_BUCKET, workDir(FAM))).length).toBe(0); // рабочие файлы убраны
    }, 120_000);

    it("А4-3 (#1060): файлы семьи зашифрованы (files_enc) — склейка тоже серверная, без расшифровки: архив сборный (KSEF 2) и тот же", async () => {
      const clock = { t: 45_000_000 };
      const inner = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
      inner.composeBps = 200 * MB;
      const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
      const store = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: true });
      const data = await seed(store, { audio: 18, audioMb: 10, pdfMb: 20 });
      const run = crypto.randomUUID();
      let last: ExportStep | null = null;
      for (let i = 0; i < 12 && last?.kind !== "done"; i++) {
        const started = clock.t;
        const r: ExportRun = { now: () => clock.t, deadline: started + BUDGET, attempt: 1, maxBytes: 400 * MB, at: new Date("2026-12-10T09:00:00Z") };
        last = await runExportChunked({ files: store, loadData: async () => data }, FAM, run, r);
      }
      expect(last?.kind).toBe("done");
      expect(inner.composed).toHaveLength(1); // склеило хранилище
      const raw = await inner.get(EXPORT_BUCKET, exportPath(FAM), { range: [0, 4] });
      expect([...new Uint8Array(await new Response(raw!.body).arrayBuffer())]).toEqual([0x4b, 0x53, 0x45, 0x46, 2]); // KSEF, сборный
      const { entries } = await unzipFinal(store);
      expect(entries.filter((e) => e.name.startsWith("audio/"))).toHaveLength(18);
      expect((await inner.list(EXPORT_BUCKET, workDir(FAM))).length).toBe(0);
    }, 120_000);

    it("склейка потоком не влезала в шаг (ExportTooBig), а серверная — укладывается: тот же медленный канал, архив собран", async () => {
      const clock = { t: 50_000_000 };
      const store = new SlowStore(clock, { latencyMs: 0, readBps: 1 * MB, writeBps: 1000 * MB });
      store.composeBps = 500 * MB;
      const data = await seed(store, { audio: 5, audioMb: 10, pdfMb: 10 });
      const step = runner(store, data, { attempt: 2 });
      const run = crypto.randomUUID();
      let last: ExportStep | null = null;
      for (let i = 0; i < 10 && last?.kind !== "done"; i++) last = (await step(run)).step;
      expect(last?.kind).toBe("done");
      expect((await unzipFinal(store)).entries.filter((e) => e.name.startsWith("audio/"))).toHaveLength(5);
    }, 60_000);

    it("сбой compose: на первой попытке — исключение (повтор задания), на повторной — склейка потоком; результат тот же", async () => {
      const clock = { t: 60_000_000 };
      const store = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
      store.composeBps = 200 * MB;
      store.failCompose = new ObjectStoreError("NotImplemented", "compose");
      const data = await seed(store, { audio: 12, audioMb: 6, pdfMb: 8 });
      const run = crypto.randomUUID();
      // первая попытка: сбор проходит, на склейке — исключение (манифест и части на месте)
      let thrown: unknown = null;
      for (let i = 0; i < 8 && !thrown; i++) {
        try {
          if ((await runner(store, data)(run)).step.kind === "done") break;
        } catch (e) {
          thrown = e;
        }
      }
      expect(thrown).toBeInstanceOf(ObjectStoreError);
      expect(store.composed).toHaveLength(0);
      // повтор (attempt 2): серверная склейка не выходит — потоком; те же части, записи ровно по разу
      let last: ExportStep | null = null;
      for (let i = 0; i < 6 && last?.kind !== "done"; i++) last = (await runner(store, data, { attempt: 2 })(run)).step;
      expect(last?.kind).toBe("done");
      expect((await unzipFinal(store)).entries.filter((e) => e.name.startsWith("audio/"))).toHaveLength(12);
    }, 120_000);

    it("размер части не сошёлся с манифестом — ошибка до склейки (как у потока), цель не записана", async () => {
      const clock = { t: 70_000_000 };
      const store = new SlowStore(clock, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
      store.composeBps = 500 * MB;
      const data = await seed(store, { audio: 8, audioMb: 6, pdfMb: 4 });
      const run = crypto.randomUUID();
      const first = await runner(store, data)(run);
      if (first.step.kind === "done") return; // уместилось в один шаг — частей нет, проверять нечего
      await store.put(EXPORT_BUCKET, partPath(FAM, 0), new Uint8Array(10), { contentType: "application/octet-stream" }); // подменили часть
      let thrown: unknown = null;
      for (let i = 0; i < 6 && !thrown; i++) {
        try {
          if ((await runner(store, data)(run)).step.kind === "done") break;
        } catch (e) {
          thrown = e;
        }
      }
      expect(String(thrown)).toMatch(/повреждена/);
      expect(await store.head(EXPORT_BUCKET, exportPath(FAM))).toBeNull();
    }, 60_000);
  });

  it("брошенный прогон (манифест старше 45 мин) заменяется новым", async () => {
    const clock = { t: 30_000_000 };
    const store = new SlowStore(clock, { latencyMs: 2_000, readBps: 20 * MB, writeBps: 20 * MB });
    const data = await seed(store, { audio: 12, audioMb: 6, pdfMb: 8 });
    const step = runner(store, data);
    expect((await step(crypto.randomUUID())).step.kind).toBe("continue");
    clock.t += 46 * 60_000;
    expect(await exportRunning(store, FAM, clock.t)).toBe(false);
    const run2 = crypto.randomUUID();
    let last: ExportStep | null = null;
    for (let i = 0; i < 6 && last?.kind !== "done"; i++) last = (await step(run2)).step;
    expect(last?.kind).toBe("done");
    expect((await unzipFinal(store)).entries.filter((e) => e.name.startsWith("audio/"))).toHaveLength(12);
  }, 120_000);

  it("уборка рабочих файлов", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    await store.put(EXPORT_BUCKET, manifestPath(FAM), new Uint8Array(3), { contentType: "application/json" });
    await store.put(EXPORT_BUCKET, partPath(FAM, 0), new Uint8Array(3), { contentType: "application/octet-stream" });
    await store.put(EXPORT_BUCKET, partPath(FAM, 4), new Uint8Array(3), { contentType: "application/octet-stream" });
    await cleanWork(store, FAM);
    expect(await store.list(EXPORT_BUCKET, workDir(FAM))).toEqual([]);
  });
});

describe("архив читается обычными распаковщиками (запись с data descriptor)", () => {
  it("python zipfile / unzip -t: целый, CRC сошлись", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    const data = await seed(store, { audio: 4, audioMb: 3, pdfMb: 2 });
    // попытка 2: части и склейка — самый длинный путь
    await runner(store, data, { attempt: 2 })(crypto.randomUUID());
    const f = await getBytes(store, EXPORT_BUCKET, exportPath(FAM));
    const dir = mkdtempSync(path.join(tmpdir(), "zipcheck-"));
    try {
      const file = path.join(dir, "a.zip");
      writeFileSync(file, f!.bytes);
      let out = "";
      try {
        out = execFileSync("python3", ["-I", "-c", "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); bad=z.testzip(); print('OK' if bad is None else 'BAD '+bad, len(z.namelist()))", file], { encoding: "utf8" });
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "ENOENT") return; // нет python3 — проверка не для этой машины
        throw e;
      }
      expect(out.trim()).toBe("OK 8"); // README, глава, древо, PDF и 4 записи
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});

describe("задание family.export (heavy): предел, «не получилось», письмо", () => {
  const mk = (store: SlowStore, data: ExportData | null) => {
    const calls: string[] = [];
    const deps = {
      files: store,
      store: {
        exportData: async () => data,
        markExportReady: async () => void calls.push("ready"),
        markExportFailed: async (_id: string, _at: Date, reason: string) => void calls.push(`failed:${reason}`),
      } as unknown as SqlCabinetStore,
      mail: {
        deletionScheduled: async () => undefined,
        exportReady: async () => void calls.push("mail:ready"),
        exportFailed: async (_id: string, p: { reason: string }) => void calls.push(`mail:failed:${p.reason}`),
      },
      now: () => new Date("2026-12-10T09:00:00Z"),
    };
    return { deps, calls };
  };

  it("готово: метка «готов» и письмо", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    const data = await seed(store, { audio: 2, audioMb: 1, pdfMb: 1 });
    const { deps, calls } = mk(store, data);
    const r = await runExportHeavy(deps, FAM, { run: crypto.randomUUID() }, { now: () => store.clock.t, deadline: store.clock.t + BUDGET, attempt: 1, maxAttempts: 3 });
    expect(r.next).toBeNull();
    expect(calls).toEqual(["ready", "mail:ready"]);
    expect(r.note).toMatchObject({ files: 6 }); // README, глава, древо, PDF и 2 записи
  });

  it("больше предела: не ошибка задания (не повторять), в кабинете «не получилось: слишком большая», письмо, рабочих файлов нет", async () => {
    vi.stubEnv("EXPORT_MAX_BYTES", String(1 * MB));
    try {
      const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
      const data = await seed(store, { audio: 2, audioMb: 2, pdfMb: 2 });
      const { deps, calls } = mk(store, data);
      const r = await runExportHeavy(deps, FAM, { run: crypto.randomUUID() }, { now: () => store.clock.t, deadline: store.clock.t + BUDGET, attempt: 1, maxAttempts: 3 });
      expect(r.next).toBeNull();
      expect(r.note).toMatchObject({ failed: "too_big", limit_mb: 1 });
      expect(calls).toEqual(["failed:too_big", "mail:failed:too_big"]);
      expect(store.puts).toEqual([]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("сбой: пока есть попытки — исключение (повтор), на последней — «не получилось» и письмо", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    const data = await seed(store, { audio: 2, audioMb: 1, pdfMb: 1 });
    store.failPutOnce = (p) => p === exportPath(FAM);
    const { deps, calls } = mk(store, data);
    const ctx = { now: () => store.clock.t, deadline: store.clock.t + BUDGET, maxAttempts: 3 };
    await expect(runExportHeavy(deps, FAM, { run: crypto.randomUUID() }, { ...ctx, attempt: 1 })).rejects.toThrow("сеть оборвалась");
    expect(calls).toEqual([]); // не окончательно: кабинет по-прежнему «собираем»
    store.failPutOnce = (p) => p === partPath(FAM, 0) || p === exportPath(FAM);
    await expect(runExportHeavy(deps, FAM, { run: crypto.randomUUID() }, { ...ctx, attempt: 3 })).rejects.toThrow("сеть оборвалась");
    expect(calls).toEqual(["failed:failed", "mail:failed:failed"]);
  });

  it("failExport убирает рабочие файлы", async () => {
    const store = new SlowStore({ t: 1 }, { latencyMs: 0, readBps: 100 * MB, writeBps: 100 * MB });
    await store.put(EXPORT_BUCKET, manifestPath(FAM), new Uint8Array(3), { contentType: "application/json" });
    const { deps } = mk(store, null);
    await failExport(deps, FAM, "failed");
    expect(await store.head(EXPORT_BUCKET, manifestPath(FAM))).toBeNull();
  });
});

describe("что видит кабинет (exportView)", () => {
  const base = { requestedAt: "2026-12-10T09:00:00Z", readyAt: null, failedAt: null, failedReason: null } as const;
  const at = Date.parse("2026-12-10T09:05:00Z");
  const progress = { stage: "collect", pct: 40, done: 4, total: 10, bytesDone: 1, bytesTotal: 2, fresh: true } as const;

  it("нет запроса или уже готов — ничего", () => {
    expect(exportView(null, null, at).kind).toBe("idle");
    expect(exportView({ ...base, requestedAt: null }, null, at).kind).toBe("idle");
    expect(exportView({ ...base, readyAt: "2026-12-10T09:03:00Z" }, null, at).kind).toBe("idle");
  });
  it("идёт: с процентами (манифест жив) и без (маленький архив одним шагом)", () => {
    expect(exportView(base, progress, at)).toEqual({ kind: "pending", pct: 40, done: 4, total: 10 });
    expect(exportView(base, null, at)).toEqual({ kind: "pending", pct: null, done: null, total: null });
  });
  it("не получилось: из базы (код причины) и «завис» — запрос старше 45 мин и ни манифеста, ни результата", () => {
    expect(exportView({ ...base, failedAt: "2026-12-10T09:02:00Z", failedReason: "too_big" }, null, at)).toEqual({ kind: "failed", reason: "too_big" });
    expect(exportView({ ...base, failedAt: "2026-12-10T09:02:00Z", failedReason: null }, null, at)).toEqual({ kind: "failed", reason: "failed" });
    expect(exportView(base, null, Date.parse("2026-12-10T10:00:00Z"))).toEqual({ kind: "failed", reason: "stalled" });
    // живой манифест — не «завис», даже если запрос давний
    expect(exportView(base, progress, Date.parse("2026-12-10T10:00:00Z")).kind).toBe("pending");
  });
});
