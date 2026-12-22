// Ф1 (#1620, решение Данила 20.12, флаг audiobook_v1): версии аудиокниги. Без базы (память процесса): порт А1, сборка A на
// заглушке синтеза (тоны) и настоящем ffmpeg, уборка прежней версии. Без имён и текстов семей.
//   • переозвучка: прежняя «Книга вслух» слушается и скачивается, новая собирается рядом (vN) и подменяет только целиком готовой;
//   • возврат переозвучки до подтверждения — прежняя версия снова «готово», счётчик переозвучек — прежний;
//   • новая упала — прежняя слушается, «Повторить» доступен; ссылка родных и QR — те же после подмены;
//   • файлы прежней версии — задание через 7 дней, удаляются только те, что новая версия не взяла себе;
//   • B: пересборка сторожем — то же правило версий; #1622: разрешили голос родного — пересборка A без подтверждения.
import { spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const io = vi.hoisted(() => ({ files: null as unknown, jobs: [] as { kind: string; key?: string; payload?: Record<string, unknown> }[] }));
vi.mock("@/lib/db/storage/server", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/storage/server")>()),
  objectStoreFor: () => io.files,
}));
vi.mock("@/lib/jobs/client", async (orig) => ({
  ...(await orig<typeof import("@/lib/jobs/client")>()),
  enqueueJob: async (spec: { kind: string; key?: string; payload?: Record<string, unknown> }) => (io.jobs.push(spec), "queued" as const),
}));
import { EDITION_PROFILES } from "@/content/editions";
import { audiobookListenUrl, verifyAudiobookListen } from "@/lib/book/qr";
import { audiobookStore } from "@/lib/db/audiobook";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { makeAudio } from "@/lib/media/audiobook-fixtures";
import { findFfmpeg, resetFfmpegForTests, scratchDir } from "@/lib/media/ffmpeg";
// paid() подгружает сборку книги по требованию (`await import`): под нагрузкой первая загрузка шла дольше 5 с и роняла первый тест (#1707) —
// грузим её вместе с файлом, до тестов
import "@/lib/book/build";
import * as a1 from "./index";
import { buildStepA, type BuildADeps, type StepAResult } from "./build-a";
import { MemoryAudiobookStore } from "./store";
import { sweepAudiobooks } from "./sweep";
import { planTrackA, type SourceSection } from "./text";
import { AUDIOBOOK_BUCKET, bookPath, chapterPaths, RETIRE_AFTER_MS, retirePaths, servedVersion, versionPatch, type AudiobookChapter, type AudiobookRow } from "./types";
import { isRetirePayload, retireSpec, retireVersion } from "./versions";

const FLAGS = "audiobook_v1,book_editions";
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", FLAGS);
  io.files = new MemoryObjectStore();
  io.jobs = [];
});

const files = () => io.files as MemoryObjectStore;
const store = () => audiobookStore()!;
const fam = () => crypto.randomUUID();
const put = (path: string) => files().put(AUDIOBOOK_BUCKET, path, new Uint8Array([1, 2, 3]), { contentType: "audio/mp4" });

/** Готовая версия ver строки: главы ids, файлы глав и .m4b в хранилище. */
async function readyVer(familyId: string, id: string, ids: string[], ver = 0): Promise<AudiobookChapter[]> {
  const r = (await store().get(familyId, id))!;
  const chapters = ids.map((cid, i) => ({ n: i + 1, id: cid, blocks: [cid], items: 1, done: true, duration_sec: 10, ...chapterPaths(familyId, r.lang, r.track, i + 1, ver) }));
  for (const c of chapters) await Promise.all([put(c.m4a), put(c.mp3)]);
  await put(bookPath(familyId, r.lang, r.track, ver));
  await store().update(familyId, id, { status: "ready", ver, chapters, chapters_total: chapters.length, chapters_done: chapters.length, duration_sec: 10 * chapters.length, ready_at: new Date().toISOString(), confirmed_at: r.confirmed_at ?? new Date().toISOString() }, [r.status]);
  return chapters;
}

/** Строка A, оплачена и подтверждена, первичная готова (версия 0). */
async function readyA(familyId: string, edition: "standard" | "full" = "standard") {
  const v = await a1.create({ familyId, track: "A", lang: "ru", edition });
  await a1.paid(familyId, v.id);
  await a1.confirm(familyId, v.id);
  const chapters = await readyVer(familyId, v.id, ["childhood", "youth"]);
  return { id: v.id, chapters };
}

/**
 * Какой файл отдают плеер и скачивание. Срок ссылки (`exp`, секунды) — не файл: между двумя чтениями секунда могла смениться,
 * и сравнение целых ссылок мигало (#1707).
 */
const filePath = (url: string | null | undefined) => url?.replace(/([?&])exp=\d+/, "$1exp=") ?? null;
const urlPaths = async (familyId: string, id: string) => {
  const u = (await a1.urls(familyId, id))!;
  return { book: filePath(u.book), chapters: u.chapters.map((c) => filePath(c.m4a)) };
};

describe("Ф1 #1620 · переозвучка: прежняя версия на месте", () => {
  it("после покупки переозвучки плеер и скачивание — прежняя версия целиком; новая — рядом (ver 1)", async () => {
    const f = fam();
    const { id, chapters } = await readyA(f);
    const before = await urlPaths(f, id);
    expect(before.book).toContain("/a/book.m4b");

    const v = await a1.redo(f, id);
    expect(v).toMatchObject({ status: "awaiting_confirm", listen: { previous: true, complete: true, edition: "standard" } });
    const row = (await store().get(f, id))!;
    expect(row.ver).toBe(1);
    expect(row.live?.ver).toBe(0);
    expect(row.chapters).toEqual([]);
    expect(await urlPaths(f, id)).toEqual(before);
    expect((await a1.chapters(f, id)).map((c) => c.id)).toEqual(chapters.map((c) => c.id));
  });

  it("возврат переозвучки до подтверждения — полный: новая не собирается, прежняя снова «готово», счётчик и подтверждение прежние", async () => {
    const f = fam();
    const { id } = await readyA(f);
    const confirmedAt = (await store().get(f, id))!.confirmed_at;
    const before = await urlPaths(f, id);
    await a1.redo(f, id);
    expect(await a1.narratorStarted(f, { lang: "ru", redo: true })).toBe(false); // переозвучку вернуть можно
    expect(await a1.stopRefunded(f, { lang: "ru", tracks: ["A"], redo: true })).toBe(1);
    const row = (await store().get(f, id))!;
    expect(row).toMatchObject({ status: "ready", ver: 0, live: null, redo_count: 0, confirmed_at: confirmedAt, error: null });
    expect(await urlPaths(f, id)).toEqual(before);
    expect(await a1.narratorStarted(f, { lang: "ru" })).toBe(true); // исходный заказ возврат не открывает
    // следующую переозвучку можно купить заново — версия снова рядом
    await a1.redo(f, id);
    expect((await store().get(f, id))!).toMatchObject({ status: "awaiting_confirm", ver: 1, redo_count: 1 });
  });

  it("прежней версии нет (первичная упала) — возврат переозвучки как раньше: остановка без бесплатного повтора", async () => {
    const f = fam();
    const v = await a1.create({ familyId: f, track: "A", lang: "ru" });
    await a1.paid(f, v.id);
    await a1.confirm(f, v.id);
    await store().update(f, v.id, { status: "failed", error: "synth:bad_output" });
    await a1.redo(f, v.id);
    expect((await store().get(f, v.id))!.live ?? null).toBeNull();
    await a1.stopRefunded(f, { redo: true });
    expect(await a1.get(f, v.id)).toMatchObject({ status: "failed", error: a1.REDO_REFUNDED });
  });

  it("новая версия упала — прежняя слушается и скачивается, «Повторить» доступен и не трогает прежнюю", async () => {
    const f = fam();
    const { id } = await readyA(f);
    const before = await urlPaths(f, id);
    await a1.redo(f, id);
    await a1.confirm(f, id);
    await store().update(f, id, { status: "failed", error: "synth:bad_output" }, ["queued"]);
    const v = (await a1.get(f, id))!;
    expect(v).toMatchObject({ status: "failed", listen: { previous: true, complete: true } });
    expect(a1.retryable({ status: v.status, error: v.error })).toBe(true);
    expect(await urlPaths(f, id)).toEqual(before);
    await a1.retry(f, id);
    const row = (await store().get(f, id))!;
    expect(row).toMatchObject({ status: "queued", ver: 1 });
    expect(row.live?.ver).toBe(0);
    expect(await urlPaths(f, id)).toEqual(before);
  });

  it("полный возврат аудиокниги во время новой версии — доступа нет ни к новой, ни к прежней", async () => {
    const f = fam();
    const { id } = await readyA(f);
    await a1.redo(f, id);
    await a1.stopRefunded(f, {});
    expect(await a1.urls(f, id)).toBeNull();
  });
});

describe("Ф1 #1620 · ссылка родных и QR не меняются при подмене", () => {
  it("та же подпись и тот же адрес (QR) до переозвучки, во время и после подмены", async () => {
    const f = fam();
    const { id } = await readyA(f);
    const url0 = audiobookListenUrl("https://x.test", f, "k".repeat(32), await a1.shareRev(f));
    const sig = new URL(url0).searchParams.get("s");
    await a1.redo(f, id);
    await a1.confirm(f, id);
    await readyVer(f, id, ["childhood", "youth"], 1);
    await store().update(f, id, { live: null });
    const url1 = audiobookListenUrl("https://x.test", f, "k".repeat(32), await a1.shareRev(f));
    expect(url1).toBe(url0);
    expect(verifyAudiobookListen(f, sig, "k".repeat(32), await a1.shareRev(f))).toBe(true);
  });
});

describe("Ф1 #1620 · уборка прежней версии через 7 дней", () => {
  const row = (f: string, ver: number, chapters: AudiobookChapter[], live: AudiobookRow["live"] = null) =>
    ({ family_id: f, lang: "ru", track: "B" as const, ver, chapters, live });
  const ch = (f: string, n: number, ver: number): AudiobookChapter => ({ n, id: `c${n}`, blocks: [], items: 1, done: true, duration_sec: 1, ...chapterPaths(f, "ru", "B", n, ver) });

  it("удаляются главы и .m4b прежней версии, кроме глав, которые новая оставила себе; кэш work/ не трогаем", () => {
    const f = fam();
    const old = { ver: 0, chapters: [ch(f, 1, 0), ch(f, 2, 0)], chapters_total: 2, chapters_done: 2, duration_sec: 2, ready_at: null, confirmed_at: null, edition: null, voice: null, redo_count: 0 };
    // новая версия: глава 1 не изменилась (прежний путь), глава 2 собрана заново в v1
    const paths = retirePaths(row(f, 1, [ch(f, 1, 0), ch(f, 2, 1)]), old);
    expect(paths.sort()).toEqual([chapterPaths(f, "ru", "B", 2, 0).m4a, chapterPaths(f, "ru", "B", 2, 0).mp3, bookPath(f, "ru", "B", 0)].sort());
    expect(paths.some((p) => p.includes("/work/") || p.includes("/v1/"))).toBe(false);
  });

  it("задание через 7 дней; при запуске удаляет только то, что строка уже не отдаёт", async () => {
    const f = fam();
    const s = new MemoryAudiobookStore();
    const fl = new MemoryObjectStore();
    const { row: r } = await s.ensure({ family_id: f, lang: "ru", track: "B", status: "ready" });
    const keep = ch(f, 1, 0);
    await s.update(f, r.id, { ver: 1, chapters: [keep, ch(f, 2, 1)] });
    const doomed = [chapterPaths(f, "ru", "B", 2, 0).m4a, bookPath(f, "ru", "B", 0)];
    for (const p of [...doomed, keep.m4a!]) await fl.put(AUDIOBOOK_BUCKET, p, new Uint8Array([1]), { contentType: "audio/mp4" });

    const now = Date.parse("2026-12-20T10:00:00Z");
    const spec = retireSpec("audiobook.build", `audiobook.build:${r.id}`, { family: f, id: r.id, ver: 0, retire: [...doomed, keep.m4a!] }, now);
    expect(spec.runAt).toBe(now + RETIRE_AFTER_MS);
    expect(RETIRE_AFTER_MS).toBe(7 * 24 * 60 * 60_000);
    expect(spec.key).toBe(`audiobook.build:${r.id}:retire:0`);
    expect(isRetirePayload(spec.payload!)).toBe(true);

    expect(await retireVersion({ store: s, files: fl }, spec.payload as never)).toEqual({ deleted: 2, kept: 1 });
    for (const p of doomed) expect(await fl.head(AUDIOBOOK_BUCKET, p)).toBeNull();
    expect(await fl.head(AUDIOBOOK_BUCKET, keep.m4a!)).not.toBeNull();
  });

  it("payload только с путями аудиокниги своей семьи и без кэша work/", () => {
    const f = fam();
    const base = { family: f, id: crypto.randomUUID(), ver: 0 };
    expect(isRetirePayload({ ...base, retire: [`${f}/audiobook/ru/a/ch-01.m4a`] })).toBe(true);
    expect(isRetirePayload({ ...base, retire: [`${fam()}/audiobook/ru/a/ch-01.m4a`] })).toBe(false);
    expect(isRetirePayload({ ...base, retire: [`${f}/audiobook/ru/a/work/p-0123456789abcdef.m4a`] })).toBe(false);
    expect(isRetirePayload({ ...base, retire: [`${f}/audiobook/../x`] })).toBe(false);
    expect(isRetirePayload({ ...base, ver: -1, retire: [] })).toBe(false);
  });
});

describe("Ф1 #1620 · дорожка B — то же правило версий", () => {
  it("сторож пересобирает готовую B после новых ответов — прежняя версия в live, новая рядом", async () => {
    const s = new MemoryAudiobookStore();
    const f = fam();
    const { row } = await s.ensure({ family_id: f, lang: "ru", track: "B", status: "ready" });
    await s.update(f, row.id, { chapters: [{ n: 1, id: "childhood", blocks: ["childhood"], items: 1, done: true, duration_sec: 5, m4a: "x.m4a", mp3: "x.mp3", sig: "old" }], chapters_total: 1, chapters_done: 1 });
    const later = Date.now() + 7 * 60 * 60_000;
    const r = await sweepAudiobooks({
      store: s,
      region: null,
      now: later,
      flagOn: async () => true,
      // новый ответ в главе — отпечаток главы другой
      plan: async () => ({ lang: "ru", answers: 1, chapters: [{ n: 1, id: "childhood", label: "Глава 1. Детство", blocks: ["childhood"], intro: [], items: [{ storyId: crypto.randomUUID(), lang: "ru", question: [], answers: [] }] }] }),
      enqueue: async () => "queued",
      jobKind: "audiobook.build",
      jobKey: (id) => `audiobook.build:${id}`,
      clipReady: async () => true,
    });
    expect(r.refreshed).toBe(1);
    const after = (await s.get(f, row.id))!;
    expect(after).toMatchObject({ status: "queued", ver: 1 });
    expect(after.live?.chapters[0]?.m4a).toBe("x.m4a");
    expect(servedVersion(after)).toMatchObject({ previous: true, complete: true, ver: 0 });
  });

  it("пересборка из «готово» — версия рядом; уже идёт новая версия — прежняя не перезаписывается", () => {
    const r = { status: "ready", ver: 2, live: null, chapters: [], chapters_total: 0, chapters_done: 0, duration_sec: 1, ready_at: null, confirmed_at: null, edition: null, voice: null, redo_count: 0 } as unknown as AudiobookRow;
    expect(versionPatch(r)).toMatchObject({ ver: 3, live: { ver: 2 } });
    expect(versionPatch({ ...r, status: "building" })).toEqual({});
    expect(versionPatch({ ...r, live: { ...a1.liveOf(r), ver: 1 } })).toEqual({});
  });
});

describe("Ф1 #1622 · разрешили голос родного — пересборка «Книги вслух»", () => {
  it("Полная, готовая A — в очередь без повторного подтверждения, готовые главы на месте, прежняя версия слушается", async () => {
    const f = fam();
    const { id } = await readyA(f, "full");
    const confirmedAt = (await store().get(f, id))!.confirmed_at;
    expect(await a1.voicesChanged(f)).toBe(1);
    const row = (await store().get(f, id))!;
    expect(row).toMatchObject({ status: "queued", confirmed_at: confirmedAt, ver: 1, redo_count: 0 });
    expect(row.chapters.filter((c) => c.done)).toHaveLength(2); // сборка по отпечаткам заново соберёт только изменённые главы
    expect(io.jobs.map((j) => j.key)).toContain(`audiobook.build:${id}`);
    expect(servedVersion(row).previous).toBe(true);
  });

  it("версия без главы «Голоса семьи», дорожка ждёт проверки или уже в очереди — ничего", async () => {
    const f = fam();
    await readyA(f, "standard");
    expect(await a1.voicesChanged(f)).toBe(0);
    const g = fam();
    const v = await a1.create({ familyId: g, track: "A", lang: "ru", edition: "full" });
    await a1.paid(g, v.id);
    expect(await a1.voicesChanged(g)).toBe(0);
    expect((await a1.get(g, v.id))!.status).toBe("awaiting_confirm");
  });
});

// ── Сборка на настоящем ffmpeg: подмена только после полной готовности ───────────────────────────────────────────────
function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
const withFfmpeg = it.skipIf(!process.env.CI && !hasFfmpegSync());

describe("Ф1 #1620 · подмена только целиком готовой новой версией (ffmpeg)", () => {
  let bin = "";
  let dir = "";
  let wav: Uint8Array | null = null;
  beforeAll(async () => {
    resetFfmpegForTests();
    bin = (await findFfmpeg()) ?? "";
    dir = await scratchDir("ab-f1-test");
  }, 30_000);
  afterAll(async () => {
    if (dir) await rm(dir, { recursive: true, force: true });
  });

  const std = EDITION_PROFILES.standard.chapters;
  const sec = (paras: string[]): SourceSection => ({ title: null, pieces: paras.map((text) => ({ kind: "para" as const, text })) });
  const book = () =>
    new Map<string, SourceSection[]>([
      [std[0]!.blocks[0]!, [sec(["Первый абзац."])]],
      [std[1]!.blocks[0]!, [sec(["Второй абзац."])]],
    ]);

  withFfmpeg(
    "пока новая собирается, слушают прежнюю (её пути); готова целиком — подмена, прежние файлы — в уборку",
    async () => {
      const s = new MemoryAudiobookStore();
      const fl = new MemoryObjectStore();
      const F = fam();
      const d: BuildADeps = {
        store: s,
        files: fl,
        text: async (row) => ({ plan: planTrackA(std, book(), row.lang), gender: null, speak: (t) => t }),
        voice: async () => "Gacrux",
        synth: async (_t, v) => {
          if (!wav) {
            const f = join(dir, "tone.wav");
            await makeAudio(bin, f, [{ tone: 400, sec: 1 }]);
            wav = new Uint8Array(await readFile(f));
          }
          return { wav, durationSec: 1, paid: false, model: v.model };
        },
        budget: { check: async () => ({ ok: true }), spend: async () => undefined },
        now: () => Date.now(),
        deadline: Date.now() + 10 * 60_000,
        bin,
      };
      const run = async (id: string, each?: (r: StepAResult) => Promise<void>) => {
        for (let i = 0; i < 40; i++) {
          const r = await buildStepA(d, F, id);
          if (r.state !== "more") return r;
          await each?.(r);
        }
        throw new Error("сборка не закончилась");
      };
      const { row } = await s.ensure({ family_id: F, lang: "ru", track: "A", status: "queued" });
      await s.update(F, row.id, { confirmed_at: new Date().toISOString() });
      expect((await run(row.id)).state).toBe("ready");
      const v0 = (await s.get(F, row.id))!;
      expect(v0.ver ?? 0).toBe(0);
      const old = servedVersion(v0);
      expect(old.chapters.every((c) => c.m4a && !c.m4a.includes("/v1/"))).toBe(true);

      // переозвучка: новая версия рядом (как redo + confirm порта)
      await s.update(F, row.id, { ...versionPatch(v0), status: "queued", chapters: [], chapters_done: 0, chapters_total: 0, redo_count: 1 }, ["ready"]);
      let steps = 0;
      const last = await run(row.id, async () => {
        steps++;
        const mid = (await s.get(F, row.id))!;
        expect(mid.status).toBe("building");
        // до полной готовности — прежняя версия целиком, файлы на месте
        expect(servedVersion(mid)).toMatchObject({ previous: true, complete: true, ver: 0 });
        expect(servedVersion(mid).chapters.map((c) => c.m4a)).toEqual(old.chapters.map((c) => c.m4a));
        for (const c of old.chapters) expect(await fl.head(AUDIOBOOK_BUCKET, c.m4a!)).not.toBeNull();
      });
      expect(steps).toBeGreaterThan(0);
      expect(last.state).toBe("ready");
      const v1 = (await s.get(F, row.id))!;
      expect(v1).toMatchObject({ status: "ready", ver: 1, live: null });
      expect(v1.chapters.every((c) => c.m4a?.includes("/a/v1/ch-"))).toBe(true);
      expect(await fl.head(AUDIOBOOK_BUCKET, bookPath(F, "ru", "A", 1))).not.toBeNull();
      // прежние файлы — в уборку (через 7 дней), пока на месте
      const retire = "retire" in last ? (last.retire ?? []) : [];
      expect(retire.sort()).toEqual([...old.chapters.flatMap((c) => [c.m4a!, c.mp3!]), bookPath(F, "ru", "A", 0)].sort());
      for (const p of retire) expect(await fl.head(AUDIOBOOK_BUCKET, p)).not.toBeNull();
      expect(await retireVersion({ store: s, files: fl }, { family: F, id: row.id, ver: 0, retire })).toEqual({ deleted: retire.length, kept: 0 });
      for (const c of v1.chapters) expect(await fl.head(AUDIOBOOK_BUCKET, c.m4a!)).not.toBeNull();
    },
    120_000,
  );
});
