// А1 (#1519): сборка дорожки B на фикстурах — настоящий ffmpeg, хранилище файлов с шифрованием ключом семьи.
// Две главы, несколько ответов (в т. ч. ответ частями и уточнение), пропавший и битый ответ: порядок, длительности,
// громкость −16 LUFS, метки глав .m4b, шифртекст в хранилище, повтор шага не чистит ответ заново.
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
import { buildStepB, chapterSig, chapterSkeleton, pathTag, WAIT_BOOK_MS, type BuildBDeps } from "./build-b";
import { chapterLabel, chapterTitleText } from "./intro";
import { appendExtraB } from "./extra";
import { planTrackB, type PlanStory } from "./plan";
import { MemoryAudiobookStore } from "./store";
import { bookPath, chapterPaths, isAudiobookPath, workPath } from "./types";

function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
const withFfmpeg = it.skipIf(!process.env.CI && !hasFfmpegSync());

const FAM = randomUUID();
const OTHER = randomUUID();
const S = { a: randomUUID(), b: randomUUID(), c: randomUUID(), gone: randomUUID(), bad: randomUUID() };
const rec = (story: string, name: string) => `${FAM}/${story}/${name}`;

let bin = "";
let dir = "";
const clips = new Map<string, Uint8Array>();

beforeAll(async () => {
  resetFfmpegForTests();
  bin = (await findFfmpeg()) ?? "";
  dir = await scratchDir("ab-build-test");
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

async function putFile(files: EncryptedObjectStore, path: string, local: string, type: string) {
  await files.put("audio", path, new Uint8Array(await readFile(local)), { contentType: type, upsert: true });
}

const std = EDITION_PROFILES.standard.chapters;
const roots = std.find((c) => c.blocks.includes("roots"))!;
const youth = std.find((c) => c.blocks.includes("youth"))!;

/** Рассказы: «Корни» — ответ a (2 с) и ответ b частями (1 с + 1 с) с уточнением (1 с); «Юность» — c (3 с), пропавший и битый. */
function stories(): PlanStory[] {
  const base = { sort_order: null, question_text: null, lang: "ru", followups: [] as PlanStory["followups"] };
  return [
    { ...base, id: S.b, block: "roots", sort_order: 2, created_at: "2026-12-01T10:00:00Z", question_id: "q-b", files: [{ path: rec(S.b, "p1.webm"), durationSec: 1 }, { path: rec(S.b, "p2.webm"), durationSec: 1 }], followups: [[{ path: rec(S.b, "f1.m4a"), durationSec: 1 }]] },
    { ...base, id: S.a, block: "roots", sort_order: 1, created_at: "2026-12-02T10:00:00Z", question_id: "q-a", files: [{ path: rec(S.a, "a.webm"), durationSec: 2 }] },
    { ...base, id: S.c, block: "youth", created_at: "2026-12-03T10:00:00Z", question_id: "q-c", files: [{ path: rec(S.c, "c.m4a"), durationSec: 3 }] },
    { ...base, id: S.gone, block: "youth", created_at: "2026-12-04T10:00:00Z", question_id: null, files: [{ path: rec(S.gone, "x.webm"), durationSec: 2 }] },
    { ...base, id: S.bad, block: "youth", created_at: "2026-12-05T10:00:00Z", question_id: null, files: [{ path: rec(S.bad, "y.webm"), durationSec: 2 }] },
  ];
}

const bank: Record<string, string> = { "q-a": "Вопрос А?", "q-b": "Вопрос Б?", "q-c": "Вопрос В?" };

function deps(s: ReturnType<typeof setup>, over: Partial<BuildBDeps> = {}): BuildBDeps {
  return {
    store: s.store,
    files: s.files,
    plan: async (row) => planTrackB(std, stories(), { bankText: (id) => bank[id] ?? null, lang: row.lang }),
    clip: async (texts) => {
      for (const t of texts) if (clips.has(t)) return clips.get(t)!;
      return null;
    },
    now: () => Date.now(),
    deadline: Date.now() + 10 * 60_000,
    bin,
    ...over,
  };
}

async function fixtures(s: ReturnType<typeof setup>) {
  const mk = async (name: string, spans: Parameters<typeof makeAudio>[2], o?: { noise?: boolean }) => {
    const f = join(dir, name);
    await makeAudio(bin, f, spans, o);
    return f;
  };
  await putFile(s.files, rec(S.a, "a.webm"), await mk("a.webm", [{ tone: 300, sec: 1 }, { silence: 4 }, { tone: 300, sec: 1 }], { noise: true }), "audio/webm");
  await putFile(s.files, rec(S.b, "p1.webm"), await mk("p1.webm", [{ tone: 400, sec: 1 }]), "audio/webm");
  await putFile(s.files, rec(S.b, "p2.webm"), await mk("p2.webm", [{ tone: 420, sec: 1 }]), "audio/webm");
  await putFile(s.files, rec(S.b, "f1.m4a"), await mk("f1.m4a", [{ tone: 440, sec: 1 }]), "audio/mp4");
  await putFile(s.files, rec(S.c, "c.m4a"), await mk("c.m4a", [{ tone: 500, sec: 3, gain: 0.05 }]), "audio/mp4"); // тихий ответ — громкость выровняется
  await s.files.put("audio", rec(S.bad, "y.webm"), new TextEncoder().encode("не звук"), { contentType: "audio/webm", upsert: true });
  // клипы библиотеки: заставки и вопросы (по 0,5 с)
  for (const t of ["Глава 1.", "Глава 2.", chapterTitleText(roots, "ru")!, chapterTitleText(youth, "ru")!, "Вопрос А?", "Вопрос Б?", "Вопрос В?"]) {
    if (clips.has(t)) continue;
    clips.set(t, new Uint8Array(await readFile(await mk(`clip-${clips.size}.mp3`, [{ tone: 800, sec: 0.5 }]))));
  }
}

async function runAll(d: BuildBDeps, id: string, max = 20) {
  const states: string[] = [];
  for (let i = 0; i < max; i++) {
    const r = await buildStepB(d, FAM, id);
    states.push(r.state);
    if (r.state !== "more") return { states, last: r };
  }
  throw new Error("сборка не закончилась");
}

async function chapterMarks(file: string): Promise<{ start: number; end: number; title: string }[]> {
  const meta = `${file}.meta.txt`;
  await runFfmpeg(bin, ["-hide_banner", "-loglevel", "error", "-nostdin", "-i", file, "-f", "ffmetadata", "-y", meta], 30_000);
  const text = await readFile(meta, "utf8");
  return text
    .split("[CHAPTER]")
    .slice(1)
    .map((c) => {
      const tb = Number(/TIMEBASE=1\/(\d+)/.exec(c)?.[1] ?? 1000);
      return { start: Number(/START=(\d+)/.exec(c)?.[1]) / tb, end: Number(/END=(\d+)/.exec(c)?.[1]) / tb, title: /title=(.*)/.exec(c)?.[1]?.trim() ?? "" };
    });
}

describe("А1 план дорожки B", () => {
  it("главы по версии книги, порядок по sort_order, части и уточнения подряд, вопросы — клипами по тексту", () => {
    const plan = planTrackB(std, stories(), { bankText: (id) => bank[id] ?? null, lang: "ru" });
    expect(plan.chapters.map((c) => [c.n, c.id])).toEqual([
      [1, roots.id],
      [2, youth.id],
    ]);
    expect(plan.chapters[0]!.intro).toEqual(["Глава 1.", chapterTitleText(roots, "ru")]);
    expect(plan.chapters[0]!.label).toBe(`Глава 1. ${chapterTitleText(roots, "ru")!.replace(/\.$/, "")}`);
    expect(plan.chapters[0]!.items.map((i) => i.storyId)).toEqual([S.a, S.b]);
    expect(plan.chapters[0]!.items[1]!.answers.map((a) => a.part)).toEqual([0, 1, 2]);
    expect(plan.chapters[0]!.items[0]!.question).toEqual(["Вопрос А?"]);
    expect(plan.answers).toBe(7);
  });

  it("скелет глав: тот же план — готовые главы остаются; другой — заново", () => {
    const plan = planTrackB(std, stories(), { bankText: () => null, lang: "ru" });
    const first = chapterSkeleton({ chapters: [] }, plan);
    expect(first.changed).toBe(true);
    const done = first.chapters.map((c, i) => (i === 0 ? { ...c, done: true } : c));
    expect(chapterSkeleton({ chapters: done }, plan)).toEqual({ chapters: done, changed: false });
    const fewer = planTrackB(std, stories().filter((s) => s.block === "roots"), { bankText: () => null, lang: "ru" });
    expect(chapterSkeleton({ chapters: done }, fewer).changed).toBe(true);
  });

  it("Х1 #1567: новый ответ в главе — заново только эта глава, остальные готовые остаются", () => {
    const plan = planTrackB(std, stories(), { bankText: () => null, lang: "ru" });
    const built = chapterSkeleton({ chapters: [] }, plan).chapters.map((c) => ({ ...c, done: true, m4a: `m${c.n}`, mp3: null, duration_sec: 10 }));
    expect(built.every((c) => c.sig === chapterSig(plan.chapters[built.indexOf(c)]!))).toBe(true);
    const grown = structuredClone(plan);
    grown.chapters[0]!.items[0]!.answers.push({ ...grown.chapters[0]!.items[0]!.answers[0]!, path: rec(S.a, "new.webm"), part: 9 });
    const next = chapterSkeleton({ chapters: built }, grown);
    expect(next.changed).toBe(true);
    expect(next.chapters[0]!.done).toBe(false);
    expect(next.chapters.slice(1)).toEqual(built.slice(1));
  });

  it("пути: папка семьи / audiobook / язык / дорожка; работа — по отпечатку пути записи", () => {
    expect(chapterPaths(FAM, "ru", "B", 2)).toEqual({ m4a: `${FAM}/audiobook/ru/b/ch-02.m4a`, mp3: `${FAM}/audiobook/ru/b/ch-02.mp3` });
    expect(bookPath(FAM, "ko", "A")).toBe(`${FAM}/audiobook/ko/a/book.m4b`);
    const w = workPath(FAM, "ru", S.a, 0, pathTag(rec(S.a, "a.webm")));
    expect(isAudiobookPath(FAM, w)).toBe(true);
    expect(isAudiobookPath(OTHER, w)).toBe(false);
    expect(workPath(FAM, "ru", S.a, 0, pathTag(rec(S.a, "b.webm")))).not.toBe(w);
    expect(() => workPath(FAM, "ru", "../x", 0, "abcdef")).toThrow();
  });
});

describe("А1 сборка дорожки B (ffmpeg, шифрование)", () => {
  withFfmpeg(
    "2 главы: порядок, длительности, −16 LUFS, метки .m4b, шифртекст; пропавший и битый ответ — пропуск со счётом",
    async () => {
      const s = setup();
      await fixtures(s);
      const { row } = await s.store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "queued" });

      // ещё не оплачено (ждёт оплаты) — шаг ничего не делает
      const other = await s.store.ensure({ family_id: FAM, lang: "kk", track: "B", status: "awaiting_payment" });
      expect((await buildStepB(deps(s), FAM, other.row.id)).state).toBe("skipped");
      // чужая семья — строки не видно
      expect((await buildStepB(deps(s), OTHER, row.id)).state).toBe("skipped");

      const r = await runAll(deps(s), row.id);
      expect(r.last.state).toBe("ready");
      const done = (await s.store.get(FAM, row.id))!;
      expect(done.status).toBe("ready");
      expect(done.chapters_total).toBe(2);
      expect(done.chapters_done).toBe(2);
      expect(done.ready_at).toBeTruthy();

      // глава 1: заставка 2×0,5 + [вопрос 0,5 + ответ a: 1 + пауза 4→1,5 + 1] + [вопрос 0,5 + 1 + 1 + 1] = 8,5 с
      // и 8 зазоров по 0,6 с = 13,3 с (пауза без обрезки дала бы 15,8)
      const [c1, c2] = done.chapters;
      expect(c1!.duration_sec!).toBeGreaterThan(12.6);
      expect(c1!.duration_sec!).toBeLessThan(14.2);
      // глава 2: заставка 1 + вопрос 0,5 + ответ 3 + 4 зазора = 6,9 с; пропавший и битый ответы пропущены
      expect(c2!.duration_sec!).toBeGreaterThan(6.3);
      expect(c2!.duration_sec!).toBeLessThan(7.6);
      expect(c1!.duration_sec!).toBeGreaterThan(c2!.duration_sec!);

      // файлы — шифртекст ключом семьи; через обёртку — звук
      for (const p of [c1!.m4a!, c1!.mp3!, c2!.m4a!, c2!.mp3!, bookPath(FAM, "ru", "B"), workPath(FAM, "ru", S.a, 0, pathTag(rec(S.a, "a.webm")))]) {
        expect(isAudiobookPath(FAM, p)).toBe(true);
        expect(isEncryptedHead(await rawHead(s.inner, p))).toBe(true);
      }
      const m4b = join(dir, "book.m4b");
      await writeFile(m4b, await readBytes((await s.files.get("audio", bookPath(FAM, "ru", "B")))!));
      const total = await mp4Duration(m4b);
      expect(Math.abs(total - (c1!.duration_sec! + c2!.duration_sec!))).toBeLessThan(0.6);
      expect(Math.abs(total - done.duration_sec!)).toBeLessThanOrEqual(1);

      const marks = await chapterMarks(m4b);
      expect(marks.map((m) => m.title)).toEqual([chapterLabel(roots, "ru", 1), chapterLabel(youth, "ru", 2)]);
      expect(marks[0]!.start).toBe(0);
      expect(Math.abs(marks[1]!.start - c1!.duration_sec!)).toBeLessThan(0.3);

      // громкость обеих глав (mp3) — −16 LUFS ± 1,5, хотя ответ главы 2 записан тихо
      for (const c of [c1!, c2!]) {
        const f = join(dir, `ch-${c.n}.mp3`);
        await writeFile(f, await readBytes((await s.files.get("audio", c.mp3!))!));
        const lufs = await measureLufs(f, { timeoutMs: 30_000, bin });
        expect(lufs).not.toBeNull();
        expect(Math.abs(lufs! + 16)).toBeLessThanOrEqual(1.5);
      }

      // пересборка той же книги: промежуточные файлы ответов — из кэша (новых чисток нет)
      await s.store.update(FAM, row.id, { status: "queued", chapters: [], chapters_done: 0, chapters_total: 0 }, ["ready"]);
      const again: Record<string, number | string>[] = [];
      for (let i = 0; i < 10; i++) {
        const st = await buildStepB(deps(s), FAM, row.id);
        again.push(st.note);
        if (st.state !== "more") break;
      }
      expect(again.reduce((a, n) => a + Number(n.cleaned ?? 0), 0)).toBe(0);
      expect((await s.store.get(FAM, row.id))!.status).toBe("ready");
    },
    180_000,
  );

  withFfmpeg(
    "срок шага: чистка останавливается и отдаёт «ещё», следующий шаг продолжает",
    async () => {
      const s = setup();
      await fixtures(s);
      const { row } = await s.store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "queued" });
      let t = Date.now();
      // срок — чуть больше резерва: успевает почистить один ответ и останавливается
      const d = () => deps(s, { now: () => t, deadline: t + 26_000 });
      const first = await buildStepB(d(), FAM, row.id);
      expect(first.state).toBe("more");
      expect(Number(first.note.cleaned)).toBeGreaterThanOrEqual(1);
      t += 1;
      const r = await runAll(deps(s), row.id, 30);
      expect(r.last.state).toBe("ready");
    },
    180_000,
  );

  it("Х1 #1567: ответов ещё нет — ждём книгу (queued, wait_book), не ошибка; дорожка A — не эта сборка", async () => {
    const s = setup();
    const { row } = await s.store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "queued" });
    const r = await buildStepB(deps(s, { plan: async () => ({ lang: "ru", chapters: [], answers: 0 }) }), FAM, row.id);
    expect(r).toEqual({ state: "paused", retryInMs: WAIT_BOOK_MS, note: { why: "wait_book" } });
    expect((await s.store.get(FAM, row.id))!).toMatchObject({ status: "queued", error: "wait_book" });
    const a = await s.store.ensure({ family_id: FAM, lang: "ru", track: "A", status: "queued" });
    expect((await buildStepB(deps(s), FAM, a.row.id)).state).toBe("skipped");
  });
  withFfmpeg("Х1 #1574: Полная — «Внуки спрашивают» и «Голоса семьи»: фраза диктора, затем живая запись; пауза бюджета фразы — пауза шага", async () => {
    const s = setup();
    await fixtures(s);
    const kinAns = rec(S.a, "kin.webm");
    const voice = `${FAM}/voices/${S.c}.webm`;
    await putFile(s.files, kinAns, join(dir, "p1.webm"), "audio/webm");
    await putFile(s.files, voice, join(dir, "p2.webm"), "audio/webm");
    const extra = {
      kin: [{ id: "q1", question: "Как вы познакомились", asker: "Аня, 9 лет", storyId: S.a, files: [{ path: kinAns, durationSec: 1 }] }],
      voices: [{ id: S.c, signature: "Аня, внучка", file: { path: voice, durationSec: 1 } }],
      titles: { grandkids_ask: "Внуки спрашивают", family_voices: "Голоса семьи" },
    };
    const sayFile = join(dir, "say.m4a");
    await makeAudio(bin, sayFile, [{ tone: 900, sec: 0.5 }]);
    const said: string[] = [];
    let pause = true;
    const d = deps(s, {
      plan: async (row) => appendExtraB(planTrackB(std, stories(), { bankText: (id) => bank[id] ?? null, lang: row.lang }), "full", extra, row.lang),
      say: async (_row, text) => {
        if (pause && text.startsWith("Спрашивает")) {
          pause = false;
          return { pauseMs: 60_000 };
        }
        const path = `${FAM}/say/${said.length}.m4a`;
        said.push(text);
        await putFile(s.files, path, sayFile, "audio/mp4");
        return { path };
      },
    });
    const { row } = await s.store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "queued" });
    const first = await runAll(d, row.id);
    expect(first.last).toMatchObject({ state: "paused", retryInMs: 60_000 });
    const { last } = await runAll(d, row.id);
    expect(last.state).toBe("ready");
    expect(said).toEqual(expect.arrayContaining(["Внуки спрашивают.", "Спрашивает Аня, 9 лет. Как вы познакомились.", "Голоса семьи.", "Аня, внучка."]));
    const done = (await s.store.get(FAM, row.id))!;
    expect(done.status).toBe("ready");
    expect(done.chapters!.map((c) => c.n)).toEqual([1, 2, 3, 4]);
    expect(done.chapters!.map((c) => c.id).slice(2)).toEqual(["grandkids_ask", "family_voices"]);
    expect(done.chapters![2]!.duration_sec!).toBeGreaterThan(1.2);
  }, 60_000);
});

