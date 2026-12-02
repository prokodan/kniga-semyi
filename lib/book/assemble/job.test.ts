// Волна 3a: шаги главы на сервере (runChapterUnit) с базой-заглушкой и ИИ по сценарию — связка между главами (§3.7),
// глава «мало слов» без модели (#530), перевод главы, которую выпустил человек. Ключи и сеть не нужны.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { readyChapters } from "@/lib/book/chapters";
import { NO_LINK, linkHash } from "@/lib/book/level/link";
import type { BookChapter } from "@/lib/types";
import { linkDueBlocks, type LinkRow } from "@/lib/book/level/link-due";
import { BLOCKS } from "@/content/questions/blocks";
import { JudgeUnratedError, judgeChapter } from "./chapter";
import { ASSEMBLE_STALE_MS, UNRATED_STATUS, dueChapters, runChapterUnit, unratedPause, type ChapterKey } from "./job";

const FAM = "d2b1c47f-e5af-40de-97ca-1fa3db27ccb2";
const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
type Row = Record<string, unknown>;

/** Заглушка Supabase: таблицы в памяти; select / eq / is / in / upsert / update / delete — как их зовёт job.ts. */
function fakeDb(tables: Record<string, Row[]>) {
  let n = 0;
  let clock = Date.parse("2026-12-01T10:00:00Z");
  const from = (table: string) => {
    const all = (tables[table] ??= []);
    const filters: ((r: Row) => boolean)[] = [];
    let op: "select" | "delete" | "update" = "select";
    let patch: Row = {};
    const pick = () => all.filter((r) => filters.every((f) => f(r)));
    const exec = () => {
      const rows = pick();
      if (op === "delete") for (const r of rows) all.splice(all.indexOf(r), 1);
      if (op === "update") for (const r of rows) Object.assign(r, patch, { updated_at: new Date((clock += 1000)).toISOString() });
      return { data: op === "select" ? rows.map((r) => ({ ...r })) : null, error: null };
    };
    const q = {
      select: () => q,
      eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
      is: (k: string, v: unknown) => (filters.push((r) => (r[k] ?? null) === v), q),
      in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
      gt: (k: string, v: string) => (filters.push((r) => String(r[k] ?? "") > v), q),
      not: (k: string, _op: string, v: unknown) => (filters.push((r) => (r[k] ?? null) !== v), q),
      order: () => q,
      limit: () => q,
      delete: () => ((op = "delete"), q),
      update: (p: Row) => ((op = "update"), (patch = p), q),
      maybeSingle: async () => ({ data: pick()[0] ? { ...pick()[0] } : null, error: null }),
      upsert: async (row: Row, o: { onConflict: string }) => {
        const keys = o.onConflict.split(",");
        const found = all.find((r) => keys.every((k) => r[k] === row[k]));
        const at = new Date((clock += 1000)).toISOString();
        if (found) Object.assign(found, row, { updated_at: at });
        else all.push({ id: `row-${(n += 1)}`, captions: [], checks: [], gaps: [], scores: {}, story_order: [], attempts: 0, status: "assembling", created_at: at, updated_at: at, ...row });
        return { error: null };
      },
      then: (ok: (v: { data: Row[] | null; error: null }) => unknown) => Promise.resolve(exec()).then(ok),
    };
    return q;
  };
  return { db: { from } as unknown as SupabaseClient, tables };
}

const story = (id: string, block: string, question_id: string, text: string, o: Row = {}): Row => ({
  id,
  family_id: FAM,
  storyteller_id: ST,
  parent_story_id: null,
  block,
  question_id,
  status: "ready",
  transcript: text,
  text_ru: text,
  title: `Заголовок ${id}`,
  quote: "",
  facts: [],
  followups: [],
  created_at: `2026-11-30T10:0${id.slice(-1)}:00Z`,
  updated_at: "2026-11-30T11:00:00Z",
  ...o,
});

const ROOTS = "Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города, сразу за ним арык и поля. Әже с нами жила, она домом командовала.";
const CHILD = "В школу я пошла в пятьдесят шестом. Школа была казахская, на краю города. Учительница меня любила и хвалила. После уроков мы с подругами бежали на арык, а вечером я помогала әже по дому.";

// без годов: перевод-заглушка годы не переносит, а проверка перевода (kk-check) их ждёт
const ROOTS_PLAIN = "Родилась я в Үштөбе, весной. Жили мы в саман үй, на краю города, сразу за ним арык и поля. Әже с нами жила, она домом командовала, а көке возил зерно на полуторке.";
const CHILD_PLAIN = "В школу я пошла рано. Школа была казахская, на краю города. Учительница меня любила и хвалила. После уроков мы с подругами бежали на арык, а вечером я помогала әже по дому.";

function setup(o: { langs?: string[]; link?: string[]; plain?: boolean; judge?: ("ok" | "empty" | "format")[] } = {}) {
  const judgeScript = [...(o.judge ?? [])];
  const { db, tables } = fakeDb({
    families: [{ id: FAM, labs: ["book_assembler"], book_langs: o.langs ?? ["ru"], culture_packs: ["kz"] }],
    storytellers: [{ id: ST, family_id: FAM, name: "Сәуле", gender: "f" }],
    stories: [story("s1", "roots", "roots-01", o.plain ? ROOTS_PLAIN : ROOTS), story("s2", "childhood", "childhood-01", o.plain ? CHILD_PLAIN : CHILD)],
    family_entities: [],
    story_texts: [],
    book_chapters: [],
  });
  const calls: { step: string; link: boolean; note?: string }[] = [];
  const links = [...(o.link ?? ["Так мы и жили на краю города, а потом началась моя школа."])];
  const run = async (step: string, input: Record<string, unknown>) => {
    calls.push({ step, link: Boolean(input.link), ...(input.retry_note ? { note: String(input.retry_note) } : {}) });
    if (step === "assemble" && input.link) return { parts: [{ stories: ["s1"], text: links.shift() ?? "Теперь про школу.", ladder: false }], epigraph: "", subtitle: "" };
    if (step === "assemble") {
      const stories = input.stories as { id: string; text: string; title: string }[];
      return { parts: stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: stories[0]!.title };
    }
    if (step === "judge") {
      const id = (input.coherence as { chapters: { id: string }[] }).chapters[0]!.id;
      const mode = judgeScript.shift() ?? "ok";
      if (mode === "empty") return { scores: [] };
      if (mode === "format") throw new AiUnavailableError("judge", [{ provider: "openai", model: "mock-judge", reason: "error: неверный формат: coherence.0.seams" }]);
      return { scores: [], coherence: [{ id, seams: 4, flow: 4, order: 4, consistency: 4, repeats: 4, comment: "ровно" }] };
    }
    if (step === "translate") return { text_ko: (input.text_ru as string).split(/\n{2,}/).map((_, i) => (i ? `Бұл ${i + 1}-ші абзац еді.` : "Солай тұрдық, сосын мектебім басталды.")).join("\n\n"), title_ko: "", quote_ko: "", names: [] };
    throw new Error(`не ждали шага ${step}`);
  };
  const ai = { run, runWithMeta: async (step: string, input: Record<string, unknown>) => ({ output: await run(step, input), model: `mock-${step}`, cached: false }) } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
  const key = (block: string): ChapterKey => ({ familyId: FAM, storytellerId: ST, block: block as ChapterKey["block"] });
  /** Все шаги главы подряд, как цепочка /api/cron/assemble */
  const drive = async (block: string) => {
    const units: string[] = [];
    let also: ChapterKey | undefined;
    for (let i = 0; i < 12; i++) {
      const res = await runChapterUnit(db, ai, key(block));
      units.push(`${res.unit}:${res.status}`);
      also = res.also ?? also;
      if (!res.more) break;
    }
    return { units, also };
  };
  const chapter = (block: string, lang = "ru") => tables.book_chapters!.find((r) => r.block === block && r.lang === lang) as unknown as BookChapter | undefined;
  return { db, tables, calls, drive, chapter, key, ai, judgeScript };
}

describe("runChapterUnit: связка между главами (волна 3a)", () => {
  it("первая глава — без связки; вторая — со связкой, проверенной кодом; текст главы не меняется", async () => {
    const t = setup();
    const roots = await t.drive("roots");
    expect(roots.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "link", "—"]);
    expect(t.chapter("roots")).toMatchObject({ status: "ready", link: null, link_hash: NO_LINK });

    const child = await t.drive("childhood");
    expect(child.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "link", "—"]);
    const row = t.chapter("childhood")!;
    expect(row).toMatchObject({ status: "ready", link: "Так мы и жили на краю города, а потом началась моя школа.", link_hash: linkHash(t.chapter("roots")!.source_hash, row.source_hash, "roots") });
    expect(row.text).toBe(CHILD);
    expect((row.scores as { link?: object }).link).toMatchObject({ ok: true, attempts: 1, previous: "roots" });
    // читатель видит связку первым абзацем
    const shown = readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("childhood")!;
    expect(shown.texts.ru.pieces[0]).toEqual({ kind: "para", text: "Так мы и жили на краю города, а потом началась моя школа." });
    // повторный заход ничего не делает и модель не зовёт
    const before = t.calls.length;
    expect((await t.drive("childhood")).units).toEqual(["—:готово"]);
    expect(t.calls.length).toBe(before);
  });

  it("связка не прошла проверки дважды — глава готова БЕЗ связки, причина записана", async () => {
    const t = setup({ link: ["Потом мы уехали в Алма-Ату.", "Теперь про школу."] });
    await t.drive("roots");
    await t.drive("childhood");
    const row = t.chapter("childhood")!;
    expect(row).toMatchObject({ status: "ready", link: null });
    expect(row.link_hash).toBe(linkHash(t.chapter("roots")!.source_hash, row.source_hash, "roots")); // не пересобираем на каждый заход
    expect((row.scores as { link: { ok: boolean; reasons: string[]; attempts: number } }).link).toMatchObject({ ok: false, attempts: 2 });
    expect(t.calls.filter((c) => c.link)).toHaveLength(2);
    expect(t.calls.filter((c) => c.link)[1]!.note).toMatch(/имя или место/);
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("childhood")!.texts.ru.link ?? null).toBeNull();
  });

  it("предыдущая глава пересобрана — следующей главе пора пересобрать связку (also)", async () => {
    const link = "Так мы и жили на краю города, а потом началась моя школа.";
    const t = setup({ link: [link, link] });
    await t.drive("roots");
    await t.drive("childhood");
    // семья поправила историю «Корней»
    Object.assign(t.tables.stories!.find((s) => s.id === "s1")!, { text_ru: `${ROOTS} Тополь тот до сих пор стоит.`, transcript: `${ROOTS} Тополь тот до сих пор стоит.` });
    const roots = await t.drive("roots");
    expect(roots.also).toEqual({ familyId: FAM, storytellerId: ST, block: "childhood" });
    // до пересборки связки старая не показывается
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("childhood")!.texts.ru.link ?? null).toBeNull();
    const child = await t.drive("childhood");
    expect(child.units[0]).toMatch(/^link:/);
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("childhood")!.texts.ru.link).toBeTruthy();
  });

  it("перед главой рассказы (предыдущая отклонена) — связки нет; перевод связки — тем же переводом главы", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true });
    await t.drive("roots");
    const child = await t.drive("childhood");
    expect(child.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "translate", "link", "link", "—"]);
    expect(t.chapter("childhood", "kk")).toMatchObject({ status: "ready", link: "Солай тұрдық, сосын мектебім басталды.", link_hash: t.chapter("childhood")!.link_hash });
    // «Корни» вернули к рассказам — у «Детства» связки быть не может
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "roots" && r.lang === "ru")!, { status: "rejected", checks: [{ check: "coherence", severity: "fail", detail: "…" }] });
    await t.drive("childhood");
    expect(t.chapter("childhood")).toMatchObject({ link: null, link_hash: NO_LINK });
    expect(t.chapter("childhood", "kk")).toMatchObject({ link: null, link_hash: NO_LINK });
  });
});

describe("runChapterUnit: #530 и решение человека", () => {
  it("рассказчик отвечает одним-двумя словами — глава отклонена без единого вызова модели", async () => {
    const t = setup();
    t.tables.stories!.length = 0;
    t.tables.stories!.push(story("s1", "roots", "roots-01", "Родился в Кзыл-Орде.", { transcript: "В Кзыл-Орде." }), story("s2", "roots", "roots-02", "Братьев не было.", { transcript: "Не было." }));
    const res = await t.drive("roots");
    expect(res.units).toEqual(["assemble:rejected"]);
    expect(t.calls).toEqual([]);
    expect(t.chapter("roots")).toMatchObject({ status: "rejected", text: null, attempts: 0 });
    expect(t.chapter("roots")!.checks[0]).toMatchObject({ check: "structure", severity: "fail" });
  });

  it("главу, которую человек выпустил («Всё равно показать главой»), переводим как готовую", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true });
    await t.drive("roots");
    const ru = t.tables.book_chapters!.find((r) => r.block === "roots" && r.lang === "ru")!;
    t.tables.book_chapters!.splice(0, t.tables.book_chapters!.length, ru);
    Object.assign(ru, { status: "rejected", checks: [{ check: "voice", severity: "fail", detail: "голос 50 %" }] });
    expect((await t.drive("roots")).units).toEqual(["—:rejected"]); // по умолчанию ничего не меняется
    Object.assign(ru, { review: { show: "chapter", by: "Данил", at: "2026-12-02T08:00:00Z", hash: ru.source_hash } });
    const res = await t.drive("roots");
    expect(res.units[0]).toMatch(/^translate:kk/);
    expect(t.chapter("roots", "kk")).toMatchObject({ status: "ready" });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")?.texts.kk).toBeTruthy();
  });
});

describe("#527: оценщик ответил не по формату — глава «не оценена», а не отклонена", () => {
  it("повтор один раз: первый ответ не по формату, второй — оценка → глава готова за тот же заход", async () => {
    const t = setup({ judge: ["format", "ok"] });
    const { units } = await t.drive("roots");
    expect(units.slice(0, 2)).toEqual(["assemble:checking", "judge:ready"]);
    expect(t.calls.filter((c) => c.step === "judge")).toHaveLength(2);
    expect(t.chapter("roots")).toMatchObject({ status: "ready" });
    expect((t.chapter("roots")!.scores as { judge_unrated?: unknown }).judge_unrated).toBeUndefined();
  });

  it("не ответил никто: статус остаётся «ждёт оценщика» с пометкой «не оценено», отказа нет; таймер повторит после паузы", async () => {
    const t = setup({ judge: ["empty", "format", "empty"] });
    const { units } = await t.drive("roots");
    expect(units).toEqual(["assemble:checking", `judge:${UNRATED_STATUS}`]);
    // оценка → один повтор → следующая модель маршрута (без ответившей не по формату): три вызова, не больше
    expect(t.calls.filter((c) => c.step === "judge")).toHaveLength(3);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("checking");
    expect(row.checks.filter((c) => c.severity === "fail")).toEqual([]);
    expect(row.checks.find((c) => c.check === "coherence")).toMatchObject({ severity: "info", detail: expect.stringContaining("не оценено") });
    expect((row.scores as { judge_unrated: { tries: number } }).judge_unrated.tries).toBe(1);

    // сразу же второй заход — пауза: модель не зовём
    expect(await runChapterUnit(t.db, t.ai, t.key("roots"))).toMatchObject({ unit: "—", status: UNRATED_STATUS, more: false });
    expect(t.calls.filter((c) => c.step === "judge")).toHaveLength(3);
    // и таймер её в паузу не берёт; после паузы — берёт (вторая история раздела «Детство» — не про эту главу)
    t.tables.stories!.splice(1, 1);
    const now = Date.parse(row.updated_at) + ASSEMBLE_STALE_MS + 1;
    const stored = t.tables.book_chapters!.find((r) => r.block === "roots")!;
    const unrated = (stored.scores as { judge_unrated: { at: string; tries: number } }).judge_unrated;
    unrated.at = new Date(now - unratedPause(1) + 60_000).toISOString();
    expect(await dueChapters(t.db, now)).toEqual([]);
    unrated.at = new Date(now - unratedPause(1) - 1).toISOString();
    expect(await dueChapters(t.db, now)).toEqual([t.key("roots")]);

    // оценщик ответил — глава готова, пометка снята
    vi.useFakeTimers({ now });
    try {
      expect(await runChapterUnit(t.db, t.ai, t.key("roots"))).toMatchObject({ unit: "judge", status: "ready" });
    } finally {
      vi.useRealTimers();
    }
    const done = t.chapter("roots")!;
    expect(done.status).toBe("ready");
    expect((done.scores as { judge_unrated?: unknown; coherence?: { avg: number } }).judge_unrated).toBeUndefined();
    expect((done.scores as { coherence: { avg: number } }).coherence.avg).toBe(4);
  });

  it("пауза растёт: 4 мин, 8, 16… не больше двух часов", () => {
    expect([1, 2, 3, 20].map((n) => unratedPause(n) / 60_000)).toEqual([4, 8, 16, 120]);
  });

  it("judgeChapter: третий заход — без модели, ответившей не по формату, и без модели сборки; лимит и таймаут — не формат", async () => {
    const src = { block: "roots" as const, stories: [] };
    const seen: { noCache?: boolean; avoidModels?: readonly string[] }[] = [];
    const bad = {
      run: async () => ({ scores: [] }),
      runWithMeta: async (_s: string, _i: unknown, o: { noCache?: boolean; avoidModels?: readonly string[] } = {}) => {
        seen.push({ noCache: o.noCache, avoidModels: o.avoidModels });
        return { output: { scores: [] }, provider: "openai", model: "gpt-5.4-mini", cached: false, attempts: [] };
      },
    } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
    await expect(judgeChapter(bad, src, "Текст главы.", { avoidModels: ["gemini-3.5-flash-lite"] })).rejects.toBeInstanceOf(JudgeUnratedError);
    expect(seen).toEqual([
      { noCache: undefined, avoidModels: ["gemini-3.5-flash-lite"] },
      { noCache: true, avoidModels: ["gemini-3.5-flash-lite"] },
      { noCache: true, avoidModels: ["gemini-3.5-flash-lite", "gpt-5.4-mini"] },
    ]);
    const limited = { run: async () => { throw new AiUnavailableError("judge", [{ provider: "openai", model: "gpt-5.4-mini", reason: "rate_limited: 429" }]); } } as unknown as Pick<AiRouter, "run">;
    const err = await judgeChapter(limited, src, "Текст главы.").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiUnavailableError);
    expect(err).not.toBeInstanceOf(JudgeUnratedError);
  });
});

describe("#548 «таймер связок»: потерянный или упавший шаг связки повторяется таймером", () => {
  const ORDER = BLOCKS.map((b) => b.id);
  const row = (block: string, o: Partial<LinkRow> = {}): LinkRow => ({ block: block as LinkRow["block"], lang: "ru", status: "ready", source_hash: `h-${block}`, link_hash: null, link: null, review: null, ...o });

  it("linkDueBlocks: ключ связки не тот — пора; тот — нет; перевод отстал от русской главы — пора", () => {
    const want = linkHash("h-roots", "h-childhood", "roots");
    expect(linkDueBlocks([row("roots"), row("childhood")], ORDER)).toEqual(["roots", "childhood"]);
    expect(linkDueBlocks([row("roots", { link_hash: NO_LINK }), row("childhood", { link_hash: want, link: "Так и жили." })], ORDER)).toEqual([]);
    // предыдущая глава пересобрана — связка следующей устарела
    expect(linkDueBlocks([row("roots", { link_hash: NO_LINK, source_hash: "h-new" }), row("childhood", { link_hash: want, link: "Так и жили." })], ORDER)).toEqual(["childhood"]);
    // перед главой рассказы (предыдущая отклонена) — связки быть не должно
    expect(linkDueBlocks([row("roots", { status: "rejected" }), row("childhood", { link_hash: NO_LINK })], ORDER)).toEqual([]);
    expect(linkDueBlocks([row("roots", { status: "rejected" }), row("childhood", { link_hash: want, link: "Так и жили." })], ORDER)).toEqual(["childhood"]);
    // перевод главы готов, а связка в нём не переведена
    const kk = row("childhood", { lang: "kk", link_hash: null });
    expect(linkDueBlocks([row("roots", { link_hash: NO_LINK }), row("childhood", { link_hash: want, link: "Так и жили." }), kk], ORDER)).toEqual(["childhood"]);
    expect(linkDueBlocks([row("roots", { link_hash: NO_LINK }), row("childhood", { link_hash: want, link: "Так и жили." }), { ...kk, link_hash: want }], ORDER)).toEqual([]);
  });

  it("шаг связки потерялся (глава готова, связки нет) — dueChapters находит главу сам, шаг делает связку, больше не зовёт", async () => {
    const t = setup();
    await t.drive("roots");
    // цепочка главы «Детство» оборвалась после оценщика: глава готова, шаг связки не запускался
    for (let i = 0; i < 2; i++) await runChapterUnit(t.db, t.ai, t.key("childhood"));
    expect(t.chapter("childhood")).toMatchObject({ status: "ready" });
    expect(t.chapter("childhood")!.link_hash ?? null).toBeNull();
    const now = Date.parse(t.chapter("childhood")!.updated_at) + ASSEMBLE_STALE_MS + 1;
    // историй, готовых недавно, нет (они старше окна таймера) — главу находит только проверка связок
    for (const s of t.tables.stories!) s.updated_at = "2026-11-01T00:00:00Z";
    expect(await dueChapters(t.db, now)).toEqual([t.key("childhood")]);
    expect(await runChapterUnit(t.db, t.ai, t.key("childhood"))).toMatchObject({ unit: "link", status: "связка готова" });
    expect(t.chapter("childhood")!.link).toBeTruthy();
    expect(await dueChapters(t.db, Date.parse(t.chapter("childhood")!.updated_at) + ASSEMBLE_STALE_MS + 1)).toEqual([]);
  });

  it("ИИ недоступен на шаге связки — ничего не записано, таймер повторит", async () => {
    const t = setup();
    await t.drive("roots");
    for (let i = 0; i < 2; i++) await runChapterUnit(t.db, t.ai, t.key("childhood"));
    const down = { ...t.ai, runWithMeta: async () => { throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "x", reason: "timeout" }]); } } as unknown as typeof t.ai;
    expect(await runChapterUnit(t.db, down, t.key("childhood"))).toMatchObject({ status: "ИИ недоступен — повторит таймер" });
    for (const s of t.tables.stories!) s.updated_at = "2026-11-01T00:00:00Z";
    expect(await dueChapters(t.db, Date.parse(t.chapter("childhood")!.updated_at) + ASSEMBLE_STALE_MS + 1)).toEqual([t.key("childhood")]);
  });
});
