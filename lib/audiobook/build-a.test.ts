// А2 (#1553): сборка дорожки A на фикстурах — заглушка синтеза (тоны вместо речи), настоящий ffmpeg, хранилище файлов с
// шифрованием ключом семьи. Подтверждение семьи обязательно, голос по полу и фиксируется, кэш абзацев (повтор и правка
// абзаца — синтез только нового), пауза бюджета / квоты / отказа провайдера без смены голоса, −16 LUFS, метки .m4b.
import { spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { isEncryptedHead } from "@/lib/db/storage/crypto";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { readBytes } from "@/lib/db/storage/types";
import { makeAudio } from "@/lib/media/audiobook-fixtures";
import { measureLufs, mp4Duration } from "@/lib/media/audiobook";
import { findFfmpeg, resetFfmpegForTests, runFfmpeg, scratchDir } from "@/lib/media/ffmpeg";
import { buildStepA, failPauseMs, NarratorUnavailableError, PARA_FAIL_MAX, paraHash, type BuildADeps, type StepAResult } from "./build-a";
import type { Gate } from "./budget";
import { WAIT_BOOK_MS } from "./build-b";
import { chapterLabel } from "./intro";
import { NARRATOR_MODEL, parseVoice } from "./narrator";
import { MemoryAudiobookStore } from "./store";
import { appendExtraA } from "./extra";
import { planTrackA, type SourceSection } from "./text";
import { bookPath, isAudiobookPath, paraPath } from "./types";

function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
const withFfmpeg = it.skipIf(!process.env.CI && !hasFfmpegSync());

const FAM = randomUUID();
const std = EDITION_PROFILES.standard.chapters;
const [c1, c2] = [std[0]!, std[1]!];

let bin = "";
let dir = "";
const wavCache = new Map<string, Uint8Array>();

beforeAll(async () => {
  resetFfmpegForTests();
  bin = (await findFfmpeg()) ?? "";
  dir = await scratchDir("ab-build-a-test");
}, 30_000);
afterAll(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
});

function setup() {
  const inner = new MemoryObjectStore();
  const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
  const files = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: true });
  return { inner, files, store: new MemoryAudiobookStore() };
}
const rawHead = async (inner: MemoryObjectStore, path: string) => readBytes((await inner.get("audio", path, { range: [0, 3] }))!);

const sec = (paras: string[]): SourceSection => ({ title: null, pieces: paras.map((text) => ({ kind: "para" as const, text })) });

/** Книга: глава 1 — два абзаца (второй с долгой паузой в «речи»), глава 2 — один тихий абзац. */
function book(over: Partial<Record<"p1" | "p2" | "p3", string>> = {}) {
  return new Map<string, SourceSection[]>([
    [c1.blocks[0]!, [sec([over.p1 ?? "Первый абзац о детстве.", over.p2 ?? "Второй абзац с паузой."])]],
    [c2.blocks[0]!, [sec([over.p3 ?? "Тихий абзац."])]],
  ]);
}

/** Заглушка синтеза: 1 с тона на кусок; «паузой» — тон, 4 с тишины, тон; «Тихий» — тихо (громкость выровняется). */
function fakeSynth(log: { text: string; voice: string; model: string }[], fail?: { left: number; code: string }): BuildADeps["synth"] {
  return async (text, v) => {
    if (fail && fail.left > 0) {
      fail.left--;
      throw new NarratorUnavailableError(fail.code);
    }
    log.push({ text, voice: v.voice, model: v.model });
    const kind = /паузой/.test(text) ? "pause" : /Тихий/.test(text) ? "quiet" : "plain";
    if (!wavCache.has(kind)) {
      const f = join(dir, `${kind}.wav`);
      await makeAudio(bin, f, kind === "pause" ? [{ tone: 300, sec: 1 }, { silence: 4 }, { tone: 300, sec: 1 }] : [{ tone: 400, sec: 1, ...(kind === "quiet" ? { gain: 0.04 } : {}) }]);
      wavCache.set(kind, new Uint8Array(await readFile(f)));
    }
    return { wav: wavCache.get(kind)!, durationSec: kind === "pause" ? 6 : 1, paid: true, model: v.model };
  };
}

function deps(s: ReturnType<typeof setup>, o: { log?: { text: string; voice: string; model: string }[]; gate?: () => Gate; text?: Map<string, SourceSection[]>; gender?: "f" | "m" | null; spent?: number[]; fail?: { left: number; code: string } } = {}): BuildADeps {
  const log = o.log ?? [];
  return {
    store: s.store,
    files: s.files,
    text: async (row) => ({ plan: planTrackA(std, o.text ?? book(), row.lang), gender: o.gender ?? null, speak: (t) => t.replace("Уштобе", "Уштобе́") }),
    voice: async (g) => (g === "m" ? "Charon" : "Gacrux"),
    synth: fakeSynth(log, o.fail),
    budget: { check: async () => (o.gate ? o.gate() : { ok: true }), spend: async (c) => void o.spent?.push(c.chars) },
    now: () => Date.now(),
    deadline: Date.now() + 10 * 60_000,
    bin,
  };
}

async function runAll(d: BuildADeps, id: string, max = 30): Promise<{ states: string[]; last: StepAResult }> {
  const states: string[] = [];
  for (let i = 0; i < max; i++) {
    const r = await buildStepA(d, FAM, id);
    states.push(r.state);
    if (r.state !== "more") return { states, last: r };
  }
  throw new Error("сборка не закончилась");
}

async function chapterMarks(file: string): Promise<{ start: number; title: string }[]> {
  const meta = `${file}.meta.txt`;
  await runFfmpeg(bin, ["-hide_banner", "-loglevel", "error", "-nostdin", "-i", file, "-f", "ffmetadata", "-y", meta], 30_000);
  const text = await readFile(meta, "utf8");
  return text
    .split("[CHAPTER]")
    .slice(1)
    .map((c) => {
      const tb = Number(/TIMEBASE=1\/(\d+)/.exec(c)?.[1] ?? 1000);
      return { start: Number(/START=(\d+)/.exec(c)?.[1]) / tb, title: /title=(.*)/.exec(c)?.[1]?.trim() ?? "" };
    });
}

async function confirmedRow(s: ReturnType<typeof setup>, lang = "ru") {
  const { row } = await s.store.ensure({ family_id: FAM, lang, track: "A", status: "queued" });
  await s.store.update(FAM, row.id, { confirmed_at: new Date().toISOString() });
  return row.id;
}

describe("А2 сборка дорожки A (ffmpeg, шифрование)", () => {
  withFfmpeg("без подтверждения семьи синтез не запускается", async () => {
    const s = setup();
    const { row } = await s.store.ensure({ family_id: FAM, lang: "ru", track: "A", status: "queued" });
    const log: { text: string; voice: string; model: string }[] = [];
    expect(await buildStepA(deps(s, { log }), FAM, row.id)).toEqual({ state: "skipped", note: { why: "not_confirmed" } });
    expect(log).toHaveLength(0);
    expect((await s.store.get(FAM, row.id))!.status).toBe("queued");
  });

  withFfmpeg(
    "2 главы: заставки и абзацы диктора, паузы > 1,5 с ужаты, −16 LUFS, метки .m4b, шифртекст; голос по полу зафиксирован",
    async () => {
      const s = setup();
      const id = await confirmedRow(s);
      const log: { text: string; voice: string; model: string }[] = [];
      const spent: number[] = [];
      const r = await runAll(deps(s, { log, spent, gender: "m" }), id);
      expect(r.last.state).toBe("ready");
      const done = (await s.store.get(FAM, id))!;
      expect(done.status).toBe("ready");
      expect(parseVoice(done.voice)).toEqual({ model: NARRATOR_MODEL, voice: "Charon" });
      expect(new Set(log.map((l) => l.voice))).toEqual(new Set(["Charon"]));
      // заставка: «Текст читает диктор» только в начале, «Глава N.» и название — тем же голосом
      expect(log[0]!.text).toBe("Текст читает диктор.");
      expect(log.filter((l) => l.text === "Текст читает диктор.")).toHaveLength(1);
      expect(log.map((l) => l.text)).toContain("Глава 2.");
      expect(spent.length).toBe(log.length);
      // глава 1: 3 заставки по 1 с + 1 с + (1 + пауза 4→1,5 + 1) = 7,5 с и 5 зазоров по 0,6 с = 10,5 с (без обрезки — 13)
      const [a, b] = done.chapters;
      expect(a!.duration_sec!).toBeGreaterThan(9.8);
      expect(a!.duration_sec!).toBeLessThan(11.4);
      // глава 2: 2 заставки + тихий абзац = 3 с + 3 зазора = 4,8 с
      expect(b!.duration_sec!).toBeGreaterThan(4.2);
      expect(b!.duration_sec!).toBeLessThan(5.6);

      const paras = planTrackA(std, book(), "ru").chapters.flatMap((c) => c.paras);
      const v = { model: NARRATOR_MODEL, voice: "Charon" };
      for (const p of [a!.m4a!, a!.mp3!, b!.m4a!, b!.mp3!, bookPath(FAM, "ru", "A"), paraPath(FAM, "ru", paraHash(paras[0]!, v, "ru"))]) {
        expect(isAudiobookPath(FAM, p)).toBe(true);
        expect(p).toContain("/audiobook/ru/a/");
        expect(isEncryptedHead(await rawHead(s.inner, p))).toBe(true);
      }
      const m4b = join(dir, "book-a.m4b");
      await writeFile(m4b, await readBytes((await s.files.get("audio", bookPath(FAM, "ru", "A")))!));
      expect(Math.abs((await mp4Duration(m4b)) - (a!.duration_sec! + b!.duration_sec!))).toBeLessThan(0.6);
      const marks = await chapterMarks(m4b);
      expect(marks.map((m) => m.title)).toEqual([chapterLabel(c1, "ru", 1), chapterLabel(c2, "ru", 2)]);
      for (const c of [a!, b!]) {
        const f = join(dir, `a-ch-${c.n}.mp3`);
        await writeFile(f, await readBytes((await s.files.get("audio", c.mp3!))!));
        const lufs = await measureLufs(f, { timeoutMs: 30_000, bin });
        expect(Math.abs(lufs! + 16)).toBeLessThanOrEqual(1.5);
      }
    },
    120_000,
  );

  withFfmpeg(
    "переозвучка после правки абзаца — синтез только изменённого; голос книги прежний, даже если пол «сменился»",
    async () => {
      const s = setup();
      const id = await confirmedRow(s);
      const first: { text: string; voice: string; model: string }[] = [];
      expect((await runAll(deps(s, { log: first }), id)).last.state).toBe("ready");
      const before = first.length;
      // семья оплатила переозвучку (index.rebuild: главы заново, статус queued) и поправила один абзац
      await s.store.update(FAM, id, { status: "queued", chapters: [], chapters_total: 0, chapters_done: 0, redo_count: 1 });
      const again: { text: string; voice: string; model: string }[] = [];
      const r = await runAll(deps(s, { log: again, gender: "m", text: book({ p1: "Первый абзац о детстве, исправленный." }) }), id);
      expect(r.last.state).toBe("ready");
      expect(again.map((l) => l.text)).toEqual(["Первый абзац о детстве, исправленный."]);
      expect(again[0]!.voice).toBe("Gacrux"); // голос зафиксирован при первой сборке
      expect(before).toBeGreaterThan(5);
    },
    120_000,
  );

  withFfmpeg(
    "бюджет / квота / отказ провайдера — пауза (retryIn) без смены голоса и без сбоя; потом продолжение",
    async () => {
      const s = setup();
      const id = await confirmedRow(s);
      const log: { text: string; voice: string; model: string }[] = [];
      const paused = await buildStepA(deps(s, { log, gate: () => ({ ok: false, why: "budget", retryInMs: 3_600_000 }) }), FAM, id);
      expect(paused).toMatchObject({ state: "paused", retryInMs: 3_600_000, note: { pause: "budget" } });
      expect(log).toHaveLength(0);
      const fail = { left: 1, code: "rate_limited" };
      const p2 = await buildStepA(deps(s, { log, fail }), FAM, id);
      expect(p2).toMatchObject({ state: "paused", note: { pause: "rate_limited" } });
      expect((await s.store.get(FAM, id))!.status).toBe("building");
      const r = await runAll(deps(s, { log }), id);
      expect(r.last.state).toBe("ready");
      expect(new Set(log.map((l) => l.voice))).toEqual(new Set(["Gacrux"]));
    },
    120_000,
  );

  withFfmpeg("Х1 #1568: абзац упорно не синтезируется — паузы с растущим сроком, после лимита failed synth:bad_output", async () => {
    const s = setup();
    const id = await confirmedRow(s, "ru");
    const spent: number[] = [];
    const fail = { left: 100, code: "bad_output" };
    let d = deps(s, { fail, spent });
    const pauses: number[] = [];
    let last: StepAResult | null = null;
    for (let i = 0; i < 5; i++) {
      last = await buildStepA(d, FAM, id);
      if (last.state !== "paused") break;
      pauses.push(last.retryInMs);
      d = { ...d, fail: ("fail" in last && last.fail) || null };
    }
    expect(pauses).toEqual([failPauseMs(1), failPauseMs(2)]);
    expect(last).toMatchObject({ state: "failed" });
    const row = (await s.store.get(FAM, id))!;
    expect(row.status).toBe("failed");
    expect(row.error).toBe("synth:bad_output");
    // каждая неудачная попытка учтена в бюджете
    expect(spent).toHaveLength(PARA_FAIL_MAX.bad_output!);
  });

  withFfmpeg("Х1 #1567: текста на языке дорожки ещё нет — ждём книгу (queued, wait_book), без синтеза и без ошибки", async () => {
    const s = setup();
    const id = await confirmedRow(s, "ko");
    const log: { text: string; voice: string; model: string }[] = [];
    const r = await buildStepA(deps(s, { log, text: new Map() }), FAM, id);
    expect(r).toMatchObject({ state: "paused", retryInMs: WAIT_BOOK_MS, note: { why: "wait_book" } });
    expect(log).toHaveLength(0);
    const row = (await s.store.get(FAM, id))!;
    expect(row.status).toBe("queued");
    expect(row.error).toBe("wait_book");
  });
  withFfmpeg("Х1 #1574: Полная — «Внуки спрашивают» и «Голоса семьи»: вопрос и подпись читает диктор, живые записи звучат после них", async () => {
    const s = setup();
    const id = await confirmedRow(s);
    const kinId = randomUUID();
    const voiceId = randomUUID();
    const ans = `${FAM}/${kinId}/a.webm`;
    const voice = `${FAM}/voices/${voiceId}.webm`;
    for (const [path, tone] of [[ans, 500], [voice, 600]] as const) {
      const f = join(dir, `live-${tone}.webm`);
      await makeAudio(bin, f, [{ tone, sec: 2 }]);
      await s.files.put("audio", path, new Uint8Array(await readFile(f)), { contentType: "audio/webm", upsert: true });
    }
    const extra = {
      kin: [{ id: "q1", question: "Как вы познакомились", asker: "Аня, 9 лет", storyId: kinId, files: [{ path: ans, durationSec: 2 }, { path: `${FAM}/${kinId}/gone.webm`, durationSec: 1 }] }],
      voices: [{ id: voiceId, signature: "Аня, внучка", file: { path: voice, durationSec: 2 } }],
      titles: { grandkids_ask: "Внуки спрашивают", family_voices: "Голоса семьи" },
    };
    const log: { text: string; voice: string; model: string }[] = [];
    const base = deps(s, { log });
    const d: BuildADeps = { ...base, text: async (row) => { const t = await base.text(row); return { ...t, plan: appendExtraA(t.plan, "full", extra, row.lang) }; } };
    const { last } = await runAll(d, id);
    expect(last.state).toBe("ready");
    expect(log.map((l) => l.text)).toEqual(expect.arrayContaining(["Внуки спрашивают.", "Спрашивает Аня, 9 лет. Как вы познакомились.", "Голоса семьи.", "Аня, внучка."]));
    const row = (await s.store.get(FAM, id))!;
    const n = row.chapters!.length;
    expect(row.chapters!.slice(n - 2).map((c) => c.id)).toEqual(["grandkids_ask", "family_voices"]);
    // живая запись 2 с + фразы диктора: глава дольше двух секунд
    expect(row.chapters![n - 2]!.duration_sec!).toBeGreaterThan(2);
    expect(row.chapters![n - 1]!.duration_sec!).toBeGreaterThan(2);
  }, 60_000);
});

