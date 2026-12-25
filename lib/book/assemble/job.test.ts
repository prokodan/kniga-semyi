// Волна 3a: шаги главы на сервере (runChapterUnit) с базой-заглушкой и ИИ по сценарию — связка между главами (§3.7),
// глава «мало слов» без модели (#530), перевод главы, которую выпустил человек. Полировка языков: обратный перевод главы
// (#494), глава из казахского оригинала (#495), «Наказ внукам» на языках книги (#548). Ключи и сеть не нужны.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
// 2C-4: сборщик глав v2 — единственный путь: ОТК попарно, куски по главам (#677), литературная запись, повтор структуры KR
// и пропущенное рассказчиком — у всех, флаги книги не читаются. labs семьи решают только языки (lang_kk, lang_change,
// third_lang — chapterLangs). FLAGS_ON=none — как Production: флаги v2+ включены, остальные (third_lang) решают labs.
vi.stubEnv("FLAGS_ON", "none");
// Л2b-1: ступени лестницы языков (app_settings.lang_stages) — в памяти теста, а не в базе
const stagesHolder = vi.hoisted(() => ({ settings: new Map<string, string>() }));
vi.mock("@/lib/db/staff", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/staff")>()),
  platformStore: () => ({
    getSetting: async (k: string) => stagesHolder.settings.get(k) ?? null,
    setSetting: async (k: string, v: string) => void stagesHolder.settings.set(k, v),
    setRegionDefault: async () => undefined,
  }),
}));

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { readyChapters } from "@/lib/book/chapters";
import { behestView, readBehest } from "@/lib/book/level/behest";
import { NO_LINK, linkHash } from "@/lib/book/level/link";
import { LINK_FORMAT_NOTE } from "@/lib/book/level/link-run";
import { canShowAnyway, canShowAsStories, isMainRow } from "@/lib/book/level/review";
import { SupabaseBookRepo } from "@/lib/db/book";
import type { BookChapter } from "@/lib/types";
import { linkDueBlocks, type LinkRow } from "@/lib/book/level/link-due";
import { BLOCKS } from "@/content/questions/blocks";
import { JudgeUnratedError, SECOND_JUDGE_BAND, judgeChapter, nearThreshold, runAssemble } from "./chapter";
import { isPolished } from "./polish";
import { COHERENCE_MIN } from "./checks";
import { assembleInput, sourceHash } from "./source";
import { KIM_LOVE, KIM_TALKER, KIM_WORK, KIM_YOUTH, type TalkerStory } from "./multi-topic.fixture";
import { VERA } from "./standalone.fixture";
import { V1084_FATHER_WORK, V1084_OWN_WORK } from "./q1.fixture";
import { SPINE, resolveBankV2 } from "@/content/questions/spine";

import { ASSEMBLE_DELAY_MS, ASSEMBLE_STALE_MS, UNRATED_STATUS, chapterLangs, dueChapters, loadChapterSource, loadSource, runChapterUnit, unpolishPatch, unratedLabel, unratedPause, type ChapterKey } from "./job";
import { needsTranslationReview, readBack } from "./back";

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
        // 1D: как Postgres — NOT NULL проверяется у строки вставки ДО ON CONFLICT: upsert «только scores» по готовой
        // главе падает (source_hash без значения по умолчанию), даже когда строка есть
        const required = table === "book_chapters" ? ["family_id", "storyteller_id", "block", "source_hash"] : [];
        const missing = required.find((k) => row[k] === undefined || row[k] === null);
        if (missing) return { error: { message: `null value in column "${missing}" of relation "${table}" violates not-null constraint` } };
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

type BackReply = { meaning: number; flags: { ko: string; back_ru: string; ru: string; issue: string; severity: "major" | "minor" }[] } | "down";

function setup(
  o: {
    langs?: string[];
    link?: string[];
    plain?: boolean;
    judge?: ("ok" | "empty" | "format" | number)[];
    stories?: Row[];
    back?: BackReply[];
    confirm?: ("agree" | "dispute")[];
    labs?: string[];
    pairwise?: ("A" | "B" | "tie" | "format")[];
    /** #677 C.5: ответ шага align по входу (по умолчанию — слов нет) */
    align?: (input: Record<string, unknown>) => unknown;
    /** #852: свой ответ шага translate (по умолчанию — заглушка «абзац в абзац») */
    translate?: (input: Record<string, unknown>) => unknown;
    /** Чат D: ответ шага polish по тексту главы (по умолчанию — тот же текст) */
    polish?: (text: string) => string;
    /** Чат D: расхождения судьи фактов (по умолчанию — нет) */
    polishIssues?: { kind: string; original: string; polished: string; detail: string }[];
    /** W2: исправления судьи фактов (restored) */
    polishRestored?: { original: string; polished: string; story: string; detail: string }[];
    /** W2: сборщик «искажает» текст истории (по умолчанию — текст как есть) */
    assemble?: (text: string) => string;
    /** Л3a (#1334): языки рассказа рассказчицы (storytellers.spoken_langs) */
    spoken?: string[];
  } = {},
) {
  const judgeScript = [...(o.judge ?? [])];
  const pairScript = [...(o.pairwise ?? [])];
  const { db, tables } = fakeDb({
    families: [{ id: FAM, source: "family", labs: o.labs ?? [], book_langs: o.langs ?? ["ru"], culture_packs: ["kz"] }],
    storytellers: [{ id: ST, family_id: FAM, name: "Сәуле", gender: "f", ...(o.spoken ? { spoken_langs: o.spoken } : {}) }],
    stories: o.stories ?? [story("s1", "roots", "roots-01", o.plain ? ROOTS_PLAIN : ROOTS), story("s2", "childhood", "childhood-01", o.plain ? CHILD_PLAIN : CHILD)],
    family_entities: [],
    story_texts: [],
    book_chapters: [],
  });
  const calls: { step: string; link: boolean; note?: string; lang?: string; from?: string; avoid?: string[]; confirm?: boolean; text?: string; noCache?: boolean; questions?: string[]; to?: string; polish?: boolean }[] = [];
  const judged: { original: string; polished: string; stories?: string[] }[] = [];
  const backs = [...(o.back ?? [])];
  const confirms = [...(o.confirm ?? [])];
  const links = [...(o.link ?? ["Так мы и жили на краю города, а потом началась моя школа."])];
  const run = async (step: string, input: Record<string, unknown>, opts?: { avoidModels?: string[]; noCache?: boolean }) => {
    calls.push({ step, link: Boolean(input.link), ...(opts?.noCache ? { noCache: true } : {}), ...(step === "translate" ? { to: String(input.to ?? "ko") } : {}), ...(step === "assemble" && !input.link ? { questions: (input.stories as { question: string }[]).map((x) => x.question) } : {}), ...(step === "judge" && input.coherence ? { questions: (input.coherence as { chapters: { stories: { question: string }[] }[] }).chapters[0]!.stories.map((x) => x.question) } : {}), ...(step === "judge_pairwise" && input.pairwise ? { questions: (input.pairwise as { stories: { question: string }[] }).stories.map((x) => x.question) } : {}), ...(input.polish ? { polish: true } : {}), ...(input.retry_note ? { note: String(input.retry_note) } : {}), ...(input.lang ? { lang: String(input.lang) } : {}), ...(input.from ? { from: String(input.from) } : {}), ...(opts?.avoidModels ? { avoid: opts.avoidModels } : {}), ...(input.confirm ? { confirm: true } : {}), ...(step === "translate" ? { text: String(input.text_ru) } : {}) });
    // #567: второй взгляд на major — по своему сценарию (по умолчанию соглашается)
    if (step === "back_translate" && input.confirm) {
      const agree = (confirms.shift() ?? "agree") === "agree";
      return { chapters: (input.chapters as { id: string; text_ru: string; text_ko: string }[]).map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: agree ? 3 : 5, flags: agree ? [{ ko: c.text_ko.slice(0, 20), back_ru: "", ru: "", issue: "согласна", severity: "major" }] : [] })) };
    }
    // #494: обратный перевод — по сценарию (по умолчанию «смысл 5, флажков нет»)
    if (step === "back_translate") {
      const reply = backs.shift() ?? { meaning: 5, flags: [] };
      if (reply === "down") throw new AiUnavailableError("back_translate", [{ provider: "gemini", model: "flash", reason: "квота" }]);
      return { chapters: (input.chapters as { id: string; text_ru: string }[]).map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: reply.meaning, flags: reply.flags })) };
    }
    if (step === "assemble" && input.link) return { parts: [{ stories: ["s1"], text: links.shift() ?? "Теперь про школу.", ladder: false }], epigraph: "", subtitle: "" };
    if (step === "assemble") {
      const stories = input.stories as { id: string; text: string; title: string }[];
      return { parts: stories.map((s) => ({ stories: [s.id], text: (o.assemble ?? ((x: string) => x))(s.text), ladder: false })), epigraph: "", subtitle: stories[0]!.title };
    }
    // чат D: судья фактов литературной записи — шаг judge_pairwise с полем polish
    if ((step === "judge" || step === "judge_pairwise") && input.polish) {
      judged.push(input.polish as (typeof judged)[number]);
      return { scores: [], polish: { issues: o.polishIssues ?? [], restored: o.polishRestored ?? [], comment: "сверено" } };
    }
    if (step === "judge_pairwise") {
      // ОТК: попарный судья по сценарию — буква победителя для каждого захода (A/B, потом B/A).
      // #609: это отдельный шаг ИИ judge_pairwise (свой маршрут: gpt-5.4 → gpt-5.4-mini), рубрика — шаг judge
      const w = pairScript.shift() ?? "tie";
      if (w === "format") throw new AiUnavailableError("judge_pairwise", [{ provider: "openai", model: "mock-judge", reason: "error: неверный формат: pairwise.winner" }]);
      return { scores: [], pairwise: { winner: w, axes: { coherence: w, order: "tie", voice: "tie", repeats: w }, reason: w === "tie" ? "читаются одинаково" : `${w} связнее` } };
    }
    if (step === "polish") return { text: (o.polish ?? ((x: string) => x))(String(input.text)) };
    if (step === "judge") {
      const id = (input.coherence as { chapters: { id: string }[] }).chapters[0]!.id;
      const mode = judgeScript.shift() ?? "ok";
      if (mode === "empty") return { scores: [] };
      if (mode === "format") throw new AiUnavailableError("judge", [{ provider: "openai", model: "mock-judge", reason: "error: неверный формат: coherence.0.seams" }]);
      // #569: число в сценарии — оценка по всем осям (средняя равна ему)
      const v = typeof mode === "number" ? mode : 4;
      return { scores: [], coherence: [{ id, seams: v, flow: v, order: v, consistency: v, repeats: v, comment: typeof mode === "number" ? `оценка ${v}` : "ровно" }] };
    }
    if (step === "translate" && o.translate) return o.translate(input);
    if (step === "translate") return { text_ko: (input.text_ru as string).split(/\n{2,}/).map((_, i) => (i ? `Бұл ${i + 1}-ші абзац еді.` : "Солай тұрдық, сосын мектебім басталды.")).join("\n\n"), title_ko: "", quote_ko: "", names: [] };
    if (step === "align") return (o.align ?? (() => ({ text: "", words: [] })))(input);
    throw new Error(`не ждали шага ${step}`);
  };
  const ai = { run, runWithMeta: async (step: string, input: Record<string, unknown>, opts?: { avoidModels?: string[]; noCache?: boolean }) => ({ output: await run(step, input, opts), model: `mock-${step}`, provider: "mock", cached: false }) } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
  const key = (block: string): ChapterKey => ({ familyId: FAM, storytellerId: ST, block: block as ChapterKey["block"] });
  /** Все шаги главы подряд, как цепочка /api/cron/assemble */
  const drive = async (block: string) => {
    const units: string[] = [];
    let also: ChapterKey | undefined;
    for (let i = 0; i < 16; i++) {
      const res = await runChapterUnit(db, ai, key(block));
      units.push(`${res.unit}:${res.status}`);
      also = res.also ?? also;
      if (!res.more) break;
    }
    return { units, also };
  };
  const chapter = (block: string, lang = "ru") => tables.book_chapters!.find((r) => r.block === block && r.lang === lang) as unknown as BookChapter | undefined;
  return { db, tables, calls, drive, chapter, key, ai, judgeScript, judged };
}

describe("runChapterUnit: связка между главами (волна 3a)", () => {
  it("первая глава — без связки; вторая — со связкой, проверенной кодом; текст главы не меняется", async () => {
    const t = setup();
    const roots = await t.drive("roots");
    expect(roots.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "polish", "polish", "link", "—"]);
    expect(t.chapter("roots")).toMatchObject({ status: "ready", link: null, link_hash: NO_LINK });

    const child = await t.drive("childhood");
    expect(child.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "polish", "polish", "link", "—"]);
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
    expect(child.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "polish", "polish", "translate", "back", "link", "link", "—"]);
    expect(t.chapter("childhood", "kk")).toMatchObject({ status: "ready", link: "Солай тұрдық, сосын мектебім басталды.", link_hash: t.chapter("childhood")!.link_hash });
    // «Корни» вернули к рассказам — у «Детства» связки быть не может
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "roots" && r.lang === "ru")!, { status: "rejected", checks: [{ check: "coherence", severity: "fail", detail: "…" }] });
    await t.drive("childhood");
    expect(t.chapter("childhood")).toMatchObject({ link: null, link_hash: NO_LINK });
    expect(t.chapter("childhood", "kk")).toMatchObject({ link: null, link_hash: NO_LINK });
  });
});

describe("#643 / #576: шаг assemble ответил не по формату — повтор и следующая модель, а не сбой шага", () => {
  const TOO_BIG = 'error: неверный формат: [\n  {\n    "origin": "string",\n    "code": "too_big",\n    "maximum": 8,\n    "inclusive": true,\n    "path';
  type Fail = "format" | "json" | "quota";
  /** Роутер-заглушка: вызовы шага assemble, выбранные `pick`, отвечают по сценарию (сбой или «ok» — как обычно). */
  function scripted(t: ReturnType<typeof setup>, pick: (input: Record<string, unknown>) => boolean, script: (Fail | "ok")[]) {
    const seen: { note?: string; noCache: boolean; avoid: string[] }[] = [];
    const left = [...script];
    type Meta = (step: string, input: Record<string, unknown>, opts?: { avoidModels?: string[]; noCache?: boolean }) => Promise<unknown>;
    const inner = t.ai as unknown as { runWithMeta: Meta };
    const runWithMeta: Meta = async (step, input, opts) => {
      if (step !== "assemble" || !pick(input)) return inner.runWithMeta(step, input, opts);
      seen.push({ ...(input.retry_note ? { note: String(input.retry_note) } : {}), noCache: Boolean(opts?.noCache), avoid: [...(opts?.avoidModels ?? [])] });
      const mode = left.shift() ?? "ok";
      const model = ["lite", "flash", "mini"].find((m) => !(opts?.avoidModels ?? []).includes(m));
      if (!model) throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "lite", reason: "исключена вызовом (не та же модель, что на прошлом шаге)" }]);
      if (mode === "format") throw new AiUnavailableError("assemble", [{ provider: "gemini", model, reason: TOO_BIG }]);
      if (mode === "json") throw new AiUnavailableError("assemble", [{ provider: "gemini", model, reason: "error: ответ не JSON" }]);
      if (mode === "quota") throw new AiUnavailableError("assemble", [{ provider: "gemini", model, reason: "rate_limited: HTTP 429" }]);
      return inner.runWithMeta(step, input, opts);
    };
    const ai = { run: async (...a: Parameters<Meta>) => ((await runWithMeta(...a)) as { output: unknown }).output, runWithMeta } as unknown as typeof t.ai;
    return { ai, seen };
  }
  const isLink = (input: Record<string, unknown>) => Boolean(input.link);
  const toLink = async (t: ReturnType<typeof setup>) => {
    await t.drive("roots");
    for (let i = 0; i < 4; i++) await runChapterUnit(t.db, t.ai, t.key("childhood")); // сборка, оценка и литературная запись (два захода) — дальше шаг связки
  };

  it("связка: «неверный формат: too_big» — один повтор с замечанием о форме ответа, связка готова за тот же заход", async () => {
    const t = setup();
    await toLink(t);
    const s = scripted(t, isLink, ["format"]);
    expect(await runChapterUnit(t.db, s.ai, t.key("childhood"))).toMatchObject({ unit: "link", status: "связка готова" });
    expect(s.seen).toHaveLength(2);
    expect(s.seen[0]).toEqual({ noCache: false, avoid: [] });
    // вход повтора другой (замечание о форме) — свой ключ ai_cache, читать кэш можно: прогон eval «из кэша» воспроизводим
    expect(s.seen[1]).toEqual({ note: LINK_FORMAT_NOTE, noCache: false, avoid: [] });
    expect(t.chapter("childhood")).toMatchObject({ link: "Так мы и жили на краю города, а потом началась моя школа." });
  });

  it("связка: повтор тоже не по формату — третий заход без модели, ответившей не по формату (следующая модель маршрута assemble)", async () => {
    const t = setup();
    await toLink(t);
    const s = scripted(t, isLink, ["format", "format"]);
    expect(await runChapterUnit(t.db, s.ai, t.key("childhood"))).toMatchObject({ unit: "link", status: "связка готова" });
    expect(s.seen.map((x) => x.avoid)).toEqual([[], [], ["lite"]]);
    expect(s.seen[2]!.note).toBe(LINK_FORMAT_NOTE);
  });

  it("связка: не ответил никто — «ИИ недоступен — повторит таймер» (сбой формата, а не «все модели исключены»), связка не записана", async () => {
    const t = setup();
    await toLink(t);
    const s = scripted(t, isLink, ["format", "format", "format", "format"]);
    const res = await runChapterUnit(t.db, s.ai, t.key("childhood"));
    expect(res).toMatchObject({ status: "ИИ недоступен — повторит таймер" });
    expect(res.note).toMatch(/bad_format/); // хвост А1в: код причины, не текст исключения
    expect(s.seen).toHaveLength(3);
    expect(t.chapter("childhood")!.link_hash ?? null).toBeNull(); // шаг связки повторит таймер (#548)
  });

  it("связка: лимит и таймаут — не формат: повтора нет", async () => {
    const t = setup();
    await toLink(t);
    const s = scripted(t, isLink, ["quota"]);
    expect(await runChapterUnit(t.db, s.ai, t.key("childhood"))).toMatchObject({ status: "ИИ недоступен — повторит таймер" });
    expect(s.seen).toHaveLength(1);
  });

  it("сборка главы: «ответ не JSON» — один повтор мимо кэша (вход тот же), потом следующая модель; глава собрана за тот же заход", async () => {
    const t = setup();
    const once = scripted(t, (i) => !isLink(i), ["json"]);
    expect(await runChapterUnit(t.db, once.ai, t.key("roots"))).toMatchObject({ unit: "assemble", status: "checking" });
    expect(once.seen).toEqual([{ noCache: false, avoid: [] }, { noCache: true, avoid: [] }]);

    const t2 = setup();
    const twice = scripted(t2, (i) => !isLink(i), ["json", "format"]);
    expect(await runChapterUnit(t2.db, twice.ai, t2.key("roots"))).toMatchObject({ unit: "assemble", status: "checking" });
    expect(twice.seen).toEqual([{ noCache: false, avoid: [] }, { noCache: true, avoid: [] }, { noCache: true, avoid: ["lite"] }]);
    expect(t2.chapter("roots")).toMatchObject({ status: "checking", text: ROOTS });
  });

  it("runAssemble: модели вызывающего остаются исключёнными; не формат после сбоя формата — уходит сбой формата", async () => {
    const calls: { avoid: string[]; noCache: boolean }[] = [];
    const ai = {
      run: async (_step: string, _input: unknown, opts?: { avoidModels?: string[]; noCache?: boolean }) => {
        calls.push({ avoid: [...(opts?.avoidModels ?? [])], noCache: Boolean(opts?.noCache) });
        if (calls.length < 3) throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "lite", reason: "error: ответ не JSON" }]);
        throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "lite", reason: "исключена вызовом" }, { provider: "openai", model: "mini", reason: "не хватило времени шага" }]);
      },
    } as unknown as Pick<AiRouter, "run">;
    const input = assembleInput({ block: "roots", storytellerName: "Сәуле", gender: "f", packs: ["kz"], stories: [], entities: [], birthYear: null });
    await expect(runAssemble(ai, { ...input, stories: [{ id: "s1", question: "", title: "", text: "Текст", quote: "" }] }, { avoidModels: ["judge-model"] })).rejects.toThrow(/не JSON/);
    expect(calls).toEqual([
      { avoid: ["judge-model"], noCache: false },
      { avoid: ["judge-model"], noCache: true },
      { avoid: ["judge-model", "lite"], noCache: true },
    ]);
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
  // 2C-4: оценщик — только попарный (ОТК); «не по формату» — его сценарий
  const pairCalls = (t: ReturnType<typeof setup>) => t.calls.filter((c) => c.step === "judge_pairwise" && !c.polish).length;

  it("повтор один раз: первый ответ не по формату, второй — оценка → глава решена за тот же заход", async () => {
    const t = setup({ pairwise: ["format", "A", "B"] });
    const { units } = await t.drive("roots");
    expect(units.slice(0, 2)).toEqual(["assemble:checking", "judge:checking"]); // дальше — литературная запись
    expect(pairCalls(t)).toBe(3);
    expect(t.chapter("roots")).toMatchObject({ status: "ready" });
    expect((t.chapter("roots")!.scores as { judge_unrated?: unknown }).judge_unrated).toBeUndefined();
  });

  it("не ответил никто: статус остаётся «ждёт оценщика» с пометкой «не оценено», отказа нет; таймер повторит после паузы", async () => {
    const t = setup({ pairwise: ["format", "format", "format"] });
    const { units } = await t.drive("roots");
    expect(units).toEqual(["assemble:checking", `judge:${UNRATED_STATUS}`]);
    // оценка → один повтор → следующая модель маршрута (без ответившей не по формату): три вызова, не больше
    expect(pairCalls(t)).toBe(3);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("checking");
    expect(row.checks.filter((c) => c.severity === "fail")).toEqual([]);
    expect(row.checks.find((c) => c.check === "coherence")).toMatchObject({ severity: "info", detail: expect.stringContaining("не оценено") });
    expect((row.scores as { judge_unrated: { tries: number } }).judge_unrated.tries).toBe(1);

    // сразу же второй заход — пауза: модель не зовём
    expect(await runChapterUnit(t.db, t.ai, t.key("roots"))).toMatchObject({ unit: "—", status: UNRATED_STATUS, more: false });
    expect(pairCalls(t)).toBe(3);
    // и таймер её в паузу не берёт; после паузы — берёт (вторая история раздела «Детство» — не про эту главу)
    t.tables.stories!.splice(1, 1);
    const now = Date.parse(row.updated_at) + ASSEMBLE_STALE_MS + 1;
    const stored = t.tables.book_chapters!.find((r) => r.block === "roots")!;
    const unrated = (stored.scores as { judge_unrated: { at: string; tries: number } }).judge_unrated;
    unrated.at = new Date(now - unratedPause(1) + 60_000).toISOString();
    expect(await dueChapters(t.db, now)).toEqual([]);
    unrated.at = new Date(now - unratedPause(1) - 1).toISOString();
    expect(await dueChapters(t.db, now)).toEqual([t.key("roots")]);

    // оценщик ответил — глава решена «главой» (дальше литературная запись), пометка снята
    vi.useFakeTimers({ now });
    try {
      expect(await runChapterUnit(t.db, t.ai, t.key("roots"))).toMatchObject({ unit: "judge", status: "checking" });
    } finally {
      vi.useRealTimers();
    }
    const done = t.chapter("roots")!;
    expect((done.scores as { judge_unrated?: unknown }).judge_unrated).toBeUndefined();
    expect((done.scores as { pairwise: { verdict: string } }).pairwise.verdict).toBe("tie");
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
    // цепочка главы «Детство» оборвалась после оценщика и литературной записи: глава готова, шаг связки не запускался
    for (let i = 0; i < 4; i++) await runChapterUnit(t.db, t.ai, t.key("childhood"));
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
    for (let i = 0; i < 4; i++) await runChapterUnit(t.db, t.ai, t.key("childhood"));
    const down = { ...t.ai, runWithMeta: async () => { throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "x", reason: "timeout" }]); } } as unknown as typeof t.ai;
    expect(await runChapterUnit(t.db, down, t.key("childhood"))).toMatchObject({ status: "ИИ недоступен — повторит таймер" });
    for (const s of t.tables.stories!) s.updated_at = "2026-11-01T00:00:00Z";
    expect(await dueChapters(t.db, Date.parse(t.chapter("childhood")!.updated_at) + ASSEMBLE_STALE_MS + 1)).toEqual([t.key("childhood")]);
  });
});

// ---------------- полировка языков ----------------

describe("runChapterUnit: обратный перевод главы целиком (#494)", () => {
  it("перевод ждёт проверки (checking), потом ready; проверяет не та модель, что переводила", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true });
    const key = { familyId: FAM, storytellerId: ST, block: "roots" as const };
    const units: string[] = [];
    for (let i = 0; i < 5; i++) units.push((await runChapterUnit(t.db, t.ai, key)).unit);
    expect(units).toEqual(["assemble", "judge", "polish", "polish", "translate:kk"]);
    // до обратного перевода главы на казахском семья не видит
    expect(t.chapter("roots", "kk")).toMatchObject({ status: "checking" });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")?.texts.kk).toBeUndefined();
    const back = await runChapterUnit(t.db, t.ai, key);
    expect(back).toMatchObject({ unit: "back:kk", status: "ready", more: true });
    const call = t.calls.find((c) => c.step === "back_translate")!;
    expect(call).toMatchObject({ lang: "kk", avoid: ["mock-translate"] });
    const row = t.chapter("roots", "kk")!;
    expect(row.status).toBe("ready");
    expect(readBack(row.scores)).toMatchObject({ meaning: 5, review: false, major: [] });
    expect(needsTranslationReview(row)).toBe(false);
  });

  it("флажок major — один повтор перевода с замечанием; помог — глава без пометки", async () => {
    const major = { meaning: 4, flags: [{ ko: "Солай тұрдық", back_ru: "Так мы стояли", ru: "Жили мы", issue: "«жили» передано как «стояли»", severity: "major" as const }] };
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [major, { meaning: 5, flags: [] }] });
    const res = await t.drive("roots");
    expect(res.units.map((u) => u.split(":").slice(0, 2).join(":"))).toEqual(["assemble:checking", "judge:checking", "polish:checking", "polish:ready", "translate:kk", "back:kk", "translate:kk", "back:kk", "link:ready", "—:готово"].map((u) => u.replace("link:ready", res.units[8]!.split(":").slice(0, 2).join(":"))));
    const translates = t.calls.filter((c) => c.step === "translate");
    expect(translates).toHaveLength(2);
    expect(translates[1]!.note).toMatch(/обратным переводом нашла расхождения.*«жили» передано как «стояли»/);
    const row = t.chapter("roots", "kk")!;
    expect(row.status).toBe("ready");
    expect(readBack(row.scores)).toMatchObject({ meaning: 5, review: false });
    expect(needsTranslationReview(row)).toBe(false);
  });

  it("повтор не помог — пометка «проверить перевод», перевод главой не показываем (вариант «г»: рассказы), русская глава — да; повтор хуже — первая попытка", async () => {
    const major = (issue: string) => ({ meaning: 4, flags: [{ ko: "Солай", back_ru: "Так", ru: "Жили", issue, severity: "major" as const }] });
    const worse = { meaning: 3, flags: [major("раз").flags[0]!, major("два").flags[0]!] };
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [major("одно"), worse, worse] });
    await t.drive("roots");
    const row = t.chapter("roots", "kk")!;
    expect(row.status).toBe("ready");
    // вторая попытка хуже (два major, смысл 3) — осталась первая с её флажком
    expect(readBack(row.scores)).toMatchObject({ meaning: 4, review: true });
    expect(readBack(row.scores)!.major.map((f) => f.issue)).toEqual([expect.stringMatching(/^одно/)]);
    expect(row.checks.filter((c) => c.check === "back").map((c) => c.detail)).toEqual([expect.stringContaining("одно")]);
    expect(needsTranslationReview(row)).toBe(true);
    const shown = readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots");
    expect(shown?.texts.ru).toBeTruthy();
    expect(shown?.texts.kk).toBeUndefined();
    // повторов — TRANSLATION_POLICY.paragraphAttempts (2), каждый — только абзац с замечанием, следующей моделью
    const translates = t.calls.filter((c) => c.step === "translate");
    expect(translates).toHaveLength(3);
    // повтор — один абзац (тот, где фрагмент), с замечанием про этот абзац; остальной текст главы сохранён
    for (const c of translates.slice(1)) {
      expect(c.text).not.toContain("\n\n");
      expect(c.note).toMatch(/В этом абзаце: «Солай» — /);
    }
    expect(translates[2]!.avoid).toEqual(["mock-translate"]); // модели прошлых попыток (в заглушке — одна)
    expect(translates[1]!.avoid).toEqual(["mock-translate"]);
    expect(t.calls.filter((c) => c.step === "back_translate" && !c.confirm)).toHaveLength(3);
  });

  it("#633: первый раунд повтора не принят — второй идёт мимо кэша и без моделей прошлых раундов (доходит до третьей модели маршрута)", async () => {
    // смысл 3 без флажков → замечание «вся глава»; первый раунд хуже (смысл 2) — лучшая попытка и замечание прежние,
    // вход второго раунда тот же, что у первого. Роутер-заглушка — как настоящий: кэш по входу (моделей в ключе нет),
    // маршрут translate из трёх моделей.
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [{ meaning: 3, flags: [] }, { meaning: 2, flags: [] }, { meaning: 5, flags: [] }] });
    const route = ["tr-1", "tr-2", "tr-3"];
    const cache = new Map<string, unknown>();
    const made: { model: string; noCache: boolean; avoid: string[]; note: boolean }[] = [];
    type Meta = (step: string, input: Record<string, unknown>, opts?: { avoidModels?: string[]; noCache?: boolean }) => Promise<{ output: unknown; provider: string; model: string; cached: boolean; attempts: never[] }>;
    const inner = t.ai as unknown as { run: (...a: Parameters<Meta>) => Promise<unknown>; runWithMeta: Meta };
    const runWithMeta: Meta = async (step, input, opts) => {
      if (step !== "translate") return inner.runWithMeta(step, input, opts);
      const k = JSON.stringify(input);
      const seen = { noCache: Boolean(opts?.noCache), avoid: [...(opts?.avoidModels ?? [])], note: Boolean(input.retry_note) };
      if (!opts?.noCache && cache.has(k)) {
        made.push({ model: "cache", ...seen });
        return { output: cache.get(k), provider: "cache", model: "cache", cached: true, attempts: [] };
      }
      const model = route.find((m) => !seen.avoid.includes(m));
      if (!model) throw new AiUnavailableError("translate", route.map((m) => ({ provider: "mock", model: m, reason: "исключена вызовом" })));
      const output = await inner.run(step, input, opts);
      cache.set(k, output);
      made.push({ model, ...seen });
      return { output, provider: "mock", model, cached: false, attempts: [] };
    };
    const ai = { run: async (...a: Parameters<Meta>) => (await runWithMeta(...a)).output, runWithMeta } as unknown as typeof t.ai;
    const units: string[] = [];
    for (let i = 0; i < 16; i++) {
      const res = await runChapterUnit(t.db, ai, t.key("roots"));
      units.push(res.unit);
      if (!res.more) break;
    }
    expect(units.slice(0, 10)).toEqual(["assemble", "judge", "polish", "polish", "translate:kk", "back:kk", "translate:kk", "back:kk", "translate:kk", "back:kk"]);
    expect(made).toEqual([
      { model: "tr-1", noCache: false, avoid: [], note: false },
      { model: "tr-2", noCache: false, avoid: ["tr-1"], note: true },
      // раньше здесь был ответ из кэша (model: "cache") — раунд вхолостую
      { model: "tr-3", noCache: true, avoid: ["tr-1", "tr-2"], note: true },
    ]);
    const row = t.chapter("roots", "kk")!;
    expect(row.status).toBe("ready");
    expect(readBack(row.scores)).toMatchObject({ meaning: 5, review: false });
    expect((row.scores as { models?: { translate?: string } }).models?.translate).toBe("tr-3");
    expect(row.scores).not.toHaveProperty("backNoteUsed"); // служебное поле повтора в готовой строке не остаётся
    expect(needsTranslationReview(row)).toBe(false);
  });

  it("#633: раунд принят (замечание другое) — следующий раунд обычный, кэш читается", async () => {
    const major = (issue: string) => ({ meaning: 4, flags: [{ ko: "Солай", back_ru: "Так", ru: "Жили", issue, severity: "major" as const }] });
    // второй перевод не хуже первого (тот же вес) — он становится лучшей попыткой, замечание меняется: вход третьего другой
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [major("одно"), major("другое"), { meaning: 5, flags: [] }] });
    await t.drive("roots");
    const translates = t.calls.filter((c) => c.step === "translate");
    expect(translates).toHaveLength(3);
    expect(translates.map((c) => Boolean(c.noCache))).toEqual([false, false, false]);
    expect(translates[1]!.note).toContain("одно");
    expect(translates[2]!.note).toContain("другое");
  });

  it("смысл ≤ 3 без флажков — тоже «проверить перевод»", async () => {
    // у казахской проверки смысл ≤ 3 — сам по себе major: один повтор; не помог — пометка
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [{ meaning: 3, flags: [] }, { meaning: 3, flags: [] }, { meaning: 3, flags: [] }] });
    await t.drive("roots");
    expect(needsTranslationReview(t.chapter("roots", "kk")!)).toBe(true);
    expect(t.chapter("roots", "kk")!.status).toBe("ready");
  });

  it("#567: второй взгляд не согласен с major — «спорно», без повтора; перевод показываем главой", async () => {
    const major = { meaning: 4, flags: [{ ko: "Солай тұрдық", back_ru: "Так мы стояли", ru: "Жили мы", issue: "«жили» → «стояли»", severity: "major" as const }] };
    const t = setup({ langs: ["ru", "kk"], plain: true, back: [major], confirm: ["dispute"] });
    await t.drive("roots");
    const row = t.chapter("roots", "kk")!;
    expect(readBack(row.scores)).toMatchObject({ meaning: 4, review: false, major: [], disputed: [expect.objectContaining({ issue: expect.stringMatching(/^«жили» → «стояли»/) })] });
    expect(row.checks.map((c) => c.check)).toContain("back:disputed");
    expect(t.calls.filter((c) => c.step === "translate")).toHaveLength(1);
    expect(t.calls.find((c) => c.confirm)).toMatchObject({ lang: "kk", avoid: ["mock-translate"] });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")?.texts.kk).toBeTruthy();
  });

  it("проверка не ответила: первый раз — ждём таймер, второй — показываем без неё и пишем причину", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true, back: ["down", "down"] });
    const first = await t.drive("roots");
    expect(first.units.at(-1)).toMatch(/^back:kk:ИИ недоступен/);
    expect(t.chapter("roots", "kk")).toMatchObject({ status: "checking" });
    const second = await t.drive("roots");
    expect(second.units[0]).toMatch(/^back:kk:ready — без обратного перевода/);
    const row = t.chapter("roots", "kk")!;
    expect(row.status).toBe("ready");
    expect(readBack(row.scores)).toMatchObject({ review: false, meaning: null });
    expect(readBack(row.scores)!.error).toBeTruthy();
  });

  it("книга только на русском — обратного перевода нет", async () => {
    const t = setup();
    await t.drive("roots");
    expect(t.calls.some((c) => c.step === "back_translate")).toBe(false);
  });
});

const flat = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const KK_ROOTS = "Мен Жуалы ауданындағы ауылда дүниеге келдім. Әкем Әбен колхозда малшы болды, апам Бибігүл текемет пен сырмақ тоқитын. Нағашы атам Тұрар ақын еді, тойларда ән салатын. Біз бес бала едік, мен үлкені болдым.";
const KK_ROOTS_RU = "Я родилась в ауле Жуалинского района. Отец Әбен был пастухом в колхозе, мама Бибігүл ткала текемет и сырмақ. Дед по матери Тұрар был акыном, пел на тоях. Нас было пятеро детей, я старшая.";

describe("runChapterUnit: рассказ по-казахски — глава из оригинала (#495)", () => {
  const stories = () => [story("s1", "roots", "roots-01", KK_ROOTS_RU, { transcript: KK_ROOTS })];

  it("главная строка — казахская, собрана из слов рассказчика; русская — перевод kk → ru; показ не меняется", async () => {
    const t = setup({ langs: ["kk", "ru"], stories: stories() });
    const res = await t.drive("roots");
    expect(res.units.map((u) => u.split(":").slice(0, 2).join(":"))).toEqual(["assemble:checking", "judge:ready", "translate:ru", "—:готово"]);
    // сборщик получил казахский текст и пометку языка, а не русскую версию
    const asm = t.calls.find((c) => c.step === "assemble")!;
    expect(asm.lang).toBe("kk");
    const kk = t.chapter("roots", "kk")!;
    // слова рассказчика — те же (абзац с тремя именами код делит между предложениями, слова не меняются)
    expect(kk.status).toBe("ready");
    expect(flat(kk.text)).toBe(KK_ROOTS);
    expect((kk.scores as { voice: { share: number }; origin: string }).origin).toBe("kk");
    // «Голос» посчитан по казахским ответам
    expect((kk.scores as { voice: { share: number; sentences: number } }).voice).toMatchObject({ share: 1 });
    expect((kk.scores as { voice: { sentences: number } }).voice.sentences).toBeGreaterThan(0);
    // русская глава — перевод казахской (kk → ru), обратным переводом не проверяется
    expect(t.calls.find((c) => c.step === "translate")).toMatchObject({ from: "kk" });
    expect(t.calls.some((c) => c.step === "back_translate")).toBe(false);
    const ru = t.chapter("roots", "ru")!;
    expect(ru).toMatchObject({ status: "ready", source_hash: kk.source_hash });
    const shown = readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")!;
    expect(shown.texts.ru).toBeTruthy();
    expect(shown.texts.kk?.pieces.map((p) => (p.kind === "para" ? p.text : "")).join(" ")).toBe(KK_ROOTS);
    // повторный заход ничего не делает
    const before = t.calls.length;
    expect((await t.drive("roots")).units).toEqual(["—:готово"]);
    expect(t.calls.length).toBe(before);
  });

  it("решение человека — на казахской главной строке: «показывать рассказами» убирает главу, перевод её не обходит", async () => {
    const t = setup({ langs: ["kk", "ru"], stories: stories() });
    await t.drive("roots");
    const kk = t.chapter("roots", "kk")!;
    expect(isMainRow(kk)).toBe(true);
    expect(isMainRow(t.chapter("roots", "ru")!)).toBe(false);
    expect(canShowAsStories(kk)).toBe(true);
    expect(canShowAsStories(t.chapter("roots", "ru")!)).toBe(false);
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "roots" && r.lang === "kk")!, { review: { show: "stories", by: "Данил", at: "2026-12-02T08:00:00Z", hash: kk.source_hash } });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")).toBeUndefined();
  });

  it("казахская глава без готового русского перевода — читатель видит рассказы", async () => {
    const t = setup({ langs: ["kk", "ru"], stories: stories() });
    await t.drive("roots");
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "roots" && r.lang === "ru")!, { status: "failed" });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).get("roots")).toBeUndefined();
  });

  it("книга ru,kk с рассказом по-русски (с казахскими словами) — как сейчас: главная строка русская, язык сборщику не передаём", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true });
    await t.drive("roots");
    expect(t.calls.find((c) => c.step === "assemble")!.lang).toBeUndefined();
    expect(t.chapter("roots", "ru")).toMatchObject({ status: "ready", text: ROOTS_PLAIN });
    expect((t.chapter("roots", "ru")!.scores as { origin?: string }).origin).toBeUndefined();
  });

  it("рассказ стал казахским после пересборки — прежняя русская главная строка не остаётся", async () => {
    const t = setup({ langs: ["ru", "kk"], plain: true });
    await t.drive("roots");
    t.tables.stories!.splice(0, t.tables.stories!.length, ...stories());
    await t.drive("roots");
    expect(t.chapter("roots", "kk")!.status).toBe("ready");
    expect(flat(t.chapter("roots", "kk")!.text)).toBe(KK_ROOTS);
    expect(t.chapter("roots", "ru")!.source_hash).toBe(t.chapter("roots", "kk")!.source_hash);
  });
});

const LEGACY_1 = "Вот что я скажу напоследок. Берегите друг друга, держитесь вместе. Родной язык не забывайте. Мы так жили, и вы так живите.";
const LEGACY_2 = "Дом наш стоял на краю города. Я часто вспоминаю тот дом и сад. Приезжайте чаще, пока мы живы. Больше мне ничего не надо, только это.";

describe("runChapterUnit: «Наказ внукам» на языках книги (#548)", () => {
  const stories = () => [story("s1", "legacy", "legacy-01", LEGACY_1), story("s2", "legacy", "legacy-02", LEGACY_2)];

  it("фразы — дословно из историй; перевод — переводом главы, с обратным переводом; хранится у главы «Слова внукам»", async () => {
    const t = setup({ langs: ["ru", "kk"], stories: stories() });
    const res = await t.drive("legacy");
    expect(res.units.map((u) => u.split(":")[0])).toEqual(["assemble", "judge", "polish", "polish", "translate", "back", "link", "behest", "—"]);
    const stored = readBehest(t.chapter("legacy")!.scores)!;
    expect(stored.origin).toBe("ru");
    expect(stored.langs).toEqual(["kk"]);
    expect(stored.phrases.map((p) => p.text)).toEqual(["Берегите друг друга, держитесь вместе.", "Родной язык не забывайте.", "Приезжайте чаще, пока мы живы."]);
    for (const p of stored.phrases) {
      expect(LEGACY_1 + LEGACY_2).toContain(p.text);
      expect(p.tr.kk).toBeTruthy();
    }
    // обратный перевод звали дважды: глава и «Наказ»
    expect(t.calls.filter((c) => c.step === "back_translate")).toHaveLength(2);
    // повторный заход ничего не делает
    const before = t.calls.length;
    expect((await t.drive("legacy")).units).toEqual(["—:готово"]);
    expect(t.calls.length).toBe(before);
  });

  it("у фразы нет годного перевода — она остаётся только по-русски, вставка не пропадает", async () => {
    // 1-й ответ проверки — глава; 2-й — «Наказ»: major на фрагменте второй фразы
    const t = setup({ langs: ["ru", "kk"], stories: stories(), back: [{ meaning: 5, flags: [] }, { meaning: 4, flags: [{ ko: "Бұл 2-ші абзац еді.", back_ru: "Это был второй абзац", ru: "Родной язык не забывайте", issue: "смысл фразы потерян", severity: "major" }] }] });
    await t.drive("legacy");
    const stored = readBehest(t.chapter("legacy")!.scores)!;
    expect(stored.phrases.map((p) => Boolean(p.tr.kk))).toEqual([true, false, true]);
    const view = behestView(stored.phrases.map((p) => ({ text: p.text, storyId: p.storyId })), stored);
    expect(view.lang).toBe("ru");
    expect(view.phrases).toHaveLength(3);
    expect(view.phrases[1]!.tr.kk).toBeUndefined();
  });

  it("смысл обратного перевода ≤ 3 — годных переводов нет: весь «Наказ» только по-русски", async () => {
    const t = setup({ langs: ["ru", "kk"], stories: stories(), back: [{ meaning: 5, flags: [] }, { meaning: 2, flags: [] }] });
    await t.drive("legacy");
    const stored = readBehest(t.chapter("legacy")!.scores)!;
    expect(stored.langs).toEqual(["kk"]);
    expect(stored.phrases).toHaveLength(3);
    expect(stored.phrases.every((p) => !p.tr.kk)).toBe(true);
  });

  it("глава «Слова внукам» не собрана (мало слов) — «Наказ» всё равно переведён", async () => {
    const t = setup({ langs: ["ru", "kk"], stories: [story("s1", "legacy", "legacy-01", "Берегите друг друга, дети мои.", { transcript: "Берегите друг друга." })] });
    const res = await t.drive("legacy");
    expect(res.units[0]).toBe("assemble:rejected");
    expect(res.units[1]).toMatch(/^behest:kk/);
    expect(t.chapter("legacy")).toMatchObject({ status: "rejected" });
    const stored = readBehest(t.chapter("legacy")!.scores)!;
    expect(stored.phrases).toHaveLength(1);
    expect(stored.phrases[0]!.tr.kk).toBeTruthy();
  });

  it("книга только на русском и другие разделы — перевода «Наказа» нет", async () => {
    const one = setup({ stories: stories() });
    await one.drive("legacy");
    expect(readBehest(one.chapter("legacy")!.scores)).toBeNull();
    const other = setup({ langs: ["ru", "kk"], plain: true });
    await other.drive("roots");
    expect(readBehest(other.chapter("roots")!.scores)).toBeNull();
  });
});

describe("ОТК #599: показ главы решает попарное сравнение «глава против рассказов»", () => {
  const labs: string[] = [];
  const pairCalls = (t: ReturnType<typeof setup>) => t.calls.filter((c) => (c.step === "judge" || c.step === "judge_pairwise") && !c.polish).length;

  it("оба порядка за главу (A в порядке A/B, B в порядке B/A) — глава готова; два вызова судьи", async () => {
    const t = setup({ labs, pairwise: ["A", "B"] });
    const { units } = await t.drive("roots");
    expect(units.slice(0, 2)).toEqual(["assemble:checking", "judge:checking"]); // дальше — литературная запись
    expect(pairCalls(t)).toBe(2);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("ready");
    expect((row.scores as { pairwise: { verdict: string; agreed: boolean }; coherence?: unknown }).pairwise).toMatchObject({ verdict: "chapter", agreed: true });
    expect((row.scores as { coherence?: unknown }).coherence).toBeUndefined();
    expect(row.checks.find((c) => c.check === "pairwise")).toMatchObject({ severity: "info", detail: expect.stringContaining("лучше — глава") });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).has("roots")).toBe(true);
  });

  it("судья выбирает по месту (оба раза A) — порядки не согласны → «равно» → при чистых проверках кодом глава показывается", async () => {
    const t = setup({ labs, pairwise: ["A", "A"] });
    await t.drive("roots");
    const row = t.chapter("roots")!;
    expect(row.status).toBe("ready");
    expect((row.scores as { pairwise: { verdict: string; agreed: boolean } }).pairwise).toMatchObject({ verdict: "tie", agreed: false });
  });

  it("оба порядка за рассказы — раздел рассказами, пометка с причиной по осям; человек может «Всё равно показать главой»", async () => {
    const t = setup({ labs, pairwise: ["B", "A"] });
    const { units } = await t.drive("roots");
    expect(units).toEqual(["assemble:checking", "judge:rejected"]);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("rejected");
    expect(row.checks.filter((c) => c.severity === "fail").map((c) => c.check)).toEqual(["pairwise"]);
    expect(row.checks.find((c) => c.check === "pairwise")!.detail).toMatch(/лучше — рассказы.*связность: рассказы.*порядок: равно/);
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).has("roots")).toBe(false);
    expect(canShowAnyway(row)).toBe(true);
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "roots")!, { review: { show: "chapter", by: "Данил", at: "2026-12-02T10:00:00Z", hash: row.source_hash, was: "rejected" } });
    expect(readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST).has("roots")).toBe(true);
  });

  it("«неверный формат» — повтор и следующая модель; не ответил никто — «не оценено», а не отказ (как #527)", async () => {
    const ok = setup({ labs, pairwise: ["format", "A", "B"] });
    await ok.drive("roots");
    expect(ok.chapter("roots")).toMatchObject({ status: "ready" });
    expect(pairCalls(ok)).toBe(3);

    const t = setup({ labs, pairwise: ["format", "format", "format"] });
    const { units } = await t.drive("roots");
    expect(units).toEqual(["assemble:checking", `judge:${UNRATED_STATUS}`]);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("checking");
    expect(row.checks.filter((c) => c.severity === "fail")).toEqual([]);
    expect((row.scores as { judge_unrated: { tries: number } }).judge_unrated.tries).toBe(1);
  });
});

describe("#569: связность у порога — вторая оценка мимо кэша, решение по средней двух", () => {
  it("полоса — порог ± 0,2 включительно: 2,6 и 3,0 — в полосе, 2,4 и 3,2 — нет", () => {
    expect([COHERENCE_MIN, SECOND_JUDGE_BAND]).toEqual([2.8, 0.2]);
    expect([2.6, 2.8, 3.0].map(nearThreshold)).toEqual([true, true, true]);
    expect([2.4, 3.2, 4].map(nearThreshold)).toEqual([false, false, false]);
  });

  it("показ решает попарный судья — рубрики (и второй её оценки) в сборке нет", async () => {
    const t = setup({ pairwise: ["A", "B"], judge: [3, 2] });
    await t.drive("roots");
    expect(t.calls.filter((c) => c.step === "judge" && c.questions)).toEqual([]);
    expect(t.chapter("roots")).toMatchObject({ status: "ready" });
  });
});

describe("#570: ячейка статуса главы в /admin/chapters — «не оценено, попытка N, следующая через …»", () => {
  const at = "2026-12-02T10:00:00.000Z";
  const now = Date.parse(at);
  const row = (tries: number, status: BookChapter["status"] = "checking") => ({ status, scores: { judge_unrated: { at, tries, reason: "неверный формат" } } }) as unknown as Pick<BookChapter, "status" | "scores">;

  it("пауза — та же, что у таймера (unratedPause): 4 мин, 8, 16… до 2 ч", () => {
    expect(unratedLabel(row(1), now)).toBe("не оценено, попытка 1, следующая через 4 мин");
    expect(unratedLabel(row(2), now + 3 * 60_000)).toBe("не оценено, попытка 2, следующая через 5 мин");
    expect(unratedLabel(row(5), now)).toBe("не оценено, попытка 5, следующая через 1 ч 4 мин");
    expect(unratedLabel(row(9), now)).toBe("не оценено, попытка 9, следующая через 2 ч");
    expect(unratedPause(9)).toBe(2 * 60 * 60_000);
  });

  it("пауза вышла — «при следующем заходе таймера»; обычная глава — без подписи", () => {
    expect(unratedLabel(row(1), now + 5 * 60_000)).toBe("не оценено, попытка 1, следующая при следующем заходе таймера");
    expect(unratedLabel({ status: "checking", scores: {} } as unknown as BookChapter)).toBeNull();
    expect(unratedLabel(row(2, "ready"), now)).toBeNull();
  });

  it("после сбоя оценщика строка главы даёт эту подпись", async () => {
    const t = setup({ pairwise: ["format", "format", "format"] });
    await t.drive("roots");
    const r = t.chapter("roots")!;
    expect(unratedLabel(r, Date.parse((r.scores as { judge_unrated: { at: string } }).judge_unrated.at))).toBe("не оценено, попытка 1, следующая через 4 мин");
  });
});

describe("#552: вопрос во входе сборки и судьи — как он прозвучал в интервью (stories.question_text)", () => {
  const key = { familyId: FAM, storytellerId: ST, block: "roots" as const };
  const asked = "А где вы родились, Сәуле-апа? Где тогда жила семья?";

  it("поля нет или оно пустое — вопрос банка: вход assemble (и ключ ai_cache) тот же, что раньше", async () => {
    const plain = (await loadChapterSource(setup().db, key))!;
    const empty = (await loadChapterSource(setup({ stories: [story("s1", "roots", "roots-01", ROOTS, { question_text: null })] }).db, key))!;
    const blank = (await loadChapterSource(setup({ stories: [story("s1", "roots", "roots-01", ROOTS, { question_text: "  " })] }).db, key))!;
    expect(plain.src.stories[0]!.question).toMatch(/Где вы родились/);
    expect(plain.src.stories[0]!.bankQuestion).toBeUndefined();
    expect(JSON.stringify(assembleInput(empty.src))).toBe(JSON.stringify(assembleInput(plain.src)));
    expect(JSON.stringify(assembleInput(blank.src))).toBe(JSON.stringify(assembleInput(plain.src)));
    expect(Object.keys(empty.src.stories[0]!)).toEqual(Object.keys(plain.src.stories[0]!));
  });

  it("поле есть — сборщик и оценщик видят тот же вопрос, что слышал рассказчик; вопрос банка остаётся для сверки годов", async () => {
    const t = setup({ stories: [story("s1", "roots", "roots-01", ROOTS, { question_text: asked })] });
    const loaded = (await loadChapterSource(t.db, key))!;
    expect(loaded.src.stories[0]).toMatchObject({ question: asked, bankQuestion: expect.stringMatching(/Где вы родились/) });
    await t.drive("roots");
    expect(t.calls.find((c) => c.step === "assemble")!.questions).toEqual([asked]);
    expect(t.calls.find((c) => c.step === "judge_pairwise" && c.questions)!.questions).toEqual([asked]);
  });
});

describe("#514 (подфлаг third_lang): докупленный третий язык — глава переводится целиком на все языки книги", () => {
  const fam = (labs: string[], book_langs = ["ru", "kk", "ko"]) => ({ id: FAM, source: "family" as const, labs, book_langs });
  // lang_kk и lang_change — v2+, включены всем; у обычной семьи выключает их «!» в labs (киоск закрывает источник, 2C-5)
  const all = ["third_lang"];

  it("языки главы: без подфлага — базовая пара; с ним (и с lang_kk, lang_change) — ещё докупленный", () => {
    expect(chapterLangs(fam([]))).toEqual(["ru", "kk"]);
    expect(chapterLangs(fam(all))).toEqual(["ru", "kk", "ko"]);
    expect(chapterLangs(fam(["third_lang", "!lang_change"]))).toEqual(["ru", "kk"]);
    expect(chapterLangs(fam(["third_lang", "!lang_kk"]))).toEqual(["ru", "kk"]);
    // книга «только RU» + язык или пара без докупленного — как было
    expect(chapterLangs(fam(all, ["ru", "ko"]))).toEqual(["ru", "ko"]);
    expect(chapterLangs(fam(all, ["ru"]))).toEqual(["ru"]);
  });

  it("сборщик: с подфлагом глава переводится на казахский и на корейский; без него — только на казахский", async () => {
    const off = setup({ langs: ["ru", "kk", "ko"], plain: true, labs: [] });
    await off.drive("roots");
    expect([...new Set(off.calls.filter((c) => c.step === "translate").map((c) => c.to))]).toEqual(["kk"]);
    expect(off.chapter("roots", "ko")).toBeUndefined();

    const on = setup({ langs: ["ru", "kk", "ko"], plain: true, labs: all });
    await on.drive("roots");
    expect([...new Set(on.calls.filter((c) => c.step === "translate").map((c) => c.to))]).toEqual(["kk", "ko"]);
    expect(on.chapter("roots", "kk")).toMatchObject({ status: "ready" });
    expect(on.chapter("roots", "ko")).toBeDefined();
    // таймер: глава готова, а перевода на третий язык ещё нет — раздел снова в работе
    const ready = setup({ langs: ["ru", "kk", "ko"], plain: true, labs: [] });
    await ready.drive("roots");
    ready.tables.stories!.splice(1, 1);
    const now = Date.parse("2026-12-01T12:00:00Z");
    for (const r of ready.tables.stories!) r.updated_at = new Date(now - 60 * 60_000).toISOString();
    for (const r of ready.tables.book_chapters!) r.updated_at = new Date(now - 30 * 60_000).toISOString();
    expect(await dueChapters(ready.db, now)).toEqual([]);
    (ready.tables.families![0] as { labs: string[] }).labs = all;
    expect(await dueChapters(ready.db, now)).toEqual([{ familyId: FAM, storytellerId: ST, block: "roots" }]);
  });
});

describe("#677 M2: куски ответа по своим главам", () => {
  const row = (s: TalkerStory, o: Row = {}) =>
    story(s.id, s.block, s.question_id, s.text_ru, { transcript: s.transcript, facts: s.facts, touched: s.touched, title: `Заголовок ${s.block}`, ...o });
  const kim = (o: { touched?: boolean } = {}) => KIM_TALKER.map((s) => row(s, o.touched === false ? { touched: null } : {}));
  const KEY = (block: string) => ({ familyId: FAM, storytellerId: ST, block: block as ChapterKey["block"] });


  it("#715: отметка экскурсии в уточнении (excursion_item) доходит до раскладки; у уточнений без отметки вид источника прежний", async () => {
    const answer = "В шестьдесят втором пришёл я в совхоз «Ленинский путь» агрономом, дали мне третье отделение. Бригадир Цой меня в первый день за шиворот из чека вытащил.";
    const text_ru = `${KIM_YOUTH.text_ru.split("\n\n").slice(0, 2).join("\n\n")}\n\nВ шестьдесят втором я пришёл в совхоз «Ленинский путь» агрономом, мне дали третье отделение. В первый день бригадир Цой вытащил меня из чека за шиворот.`;
    const rows = (mark: boolean) =>
      KIM_TALKER.map((s) => (s.id === KIM_YOUTH.id ? row(s, { touched: null, text_ru, followups: [{ question: "А чем вы там занимались?", answer, ...(mark ? { excursion_item: "W1" } : {}) }] }) : row(s, { touched: null })));
    const marked = (await loadChapterSource(setup({ stories: rows(true) }).db, KEY("work")))!;
    expect(marked.fragments!.in).toMatchObject([{ storyId: KIM_YOUTH.id, block: "youth", items: ["W1"] }]);
    // без отметки и без разметки переносить нечего — как до #715
    const bare = (await loadChapterSource(setup({ stories: rows(false) }).db, KEY("work")))!;
    expect(bare.fragments).toBeUndefined();
  });

  it("#2012: шаг сборки помнит правило раскладки; глава из одних чужих кусков после возврата кусков домой снимается с показа", async () => {
    const t = setup({ stories: VERA.stories.map((s) => story(s.id, s.block, s.questionId!, s.text, { touched: s.touched, created_at: s.createdAt })) });
    // до правила: «Юность» собрана из одного чужого куска
    const old = (await loadSource(new SupabaseBookRepo(t.db), KEY("youth"), { placed: "all" }))!;
    expect(old.src.stories.map((s) => s.id)).toEqual(["v-childhood-2"]);
    const legacy = { in: old.fragments!.in, out: old.fragments!.out, kept: old.fragments!.kept };
    t.tables.book_chapters!.push({ id: "y", family_id: FAM, storyteller_id: ST, block: "youth", lang: "ru", status: "ready", text: "Глава", source_hash: sourceHash(old.src), scores: { fragments: legacy }, checks: [], captions: [], gaps: [], attempts: 1, story_order: [] });
    // сама не меняется: тот же хэш — шаг её не трогает
    await t.drive("youth");
    expect(t.chapter("youth")).toMatchObject({ text: "Глава" });
    // запустили пересборку по списку: пометка снята, хэш пуст
    Object.assign(t.tables.book_chapters!.find((r) => r.block === "youth")!, { source_hash: "", status: "assembling", attempts: 0, scores: { fragments: { ...legacy, rule: 2 } } });
    await t.drive("youth");
    expect(t.chapter("youth")).toMatchObject({ status: "rejected", text: null });
    await t.drive("childhood");
    expect((t.chapter("childhood")!.scores as { fragments: { rule: number; out: unknown[]; kept: unknown[] } }).fragments).toMatchObject({ rule: 2, out: [] });
  });

  it("кусок «Юности» о работе агрономом уходит в главу «Работа», в «Юности» его нет; полный рассказ в stories не тронут", async () => {
    const t = setup({ stories: kim() });
    const youth = (await loadChapterSource(t.db, KEY("youth")))!;
    expect(youth.src.stories.map((s) => s.text).join(" ")).not.toMatch(/агрономом|Галю/);
    expect(youth.fragments!.out.map((p) => [p.block, p.items])).toEqual([
      ["work", ["W1", "W3"]],
      ["love", ["L1"]],
    ]);
    await t.drive("youth");
    await t.drive("work");
    // «Юность» без двух кусков — три фразы: глава «мало слов» (рассказами), но и в её строке видно, что унесено
    expect(t.chapter("youth")).toMatchObject({ status: "rejected" });
    expect((t.chapter("youth")!.scores as { fragments: { out: { block: string }[] } }).fragments.out.map((p) => p.block)).toEqual(["work", "love"]);
    expect(t.chapter("work")!.text).toMatch(/В шестьдесят втором пришёл агрономом в совхоз/);
    expect((t.chapter("work")!.scores as { fragments: { in: { storyId: string; block: string }[] } }).fragments.in).toEqual([
      { storyId: KIM_YOUTH.id, block: "youth", items: ["W1", "W3"], sentences: [3], spans: [{ index: 0, from: KIM_YOUTH.transcript.indexOf("В шестьдесят втором"), to: KIM_YOUTH.transcript.indexOf(" А в шестьдесят третьем") }], seconds: [null] },
    ]);
    // ссылка на исходный рассказ: его id — в порядке историй главы (рассказ в «Рассказах» своего раздела)
    expect(t.chapter("work")!.story_order).toContain(KIM_YOUTH.id);
    // вход модели «Работы» — вопрос банка пункта куска, а не вопрос «Юности»
    expect(t.calls.filter((c) => c.step === "assemble").at(-1)!.questions).toContain(new Map(resolveBankV2(["kz"], "ru").map((q) => [q.id, q.ru])).get("work-01"));
    // строки stories не меняются: полный рассказ и аудио — в «Рассказах»
    expect(t.tables.stories!.find((r) => r.id === KIM_YOUTH.id)!.text_ru).toBe(KIM_YOUTH.text_ru);
  });

  it("#735: раздел без своих рассказов — глава из одних кусков; таймер будит такой раздел, хотя главы у него ещё нет", async () => {
    const now = Date.parse("2026-12-03T12:00:00Z");
    const at = (m: number) => new Date(now - m * 60_000).toISOString();
    // интервью пропустило «Работу» и «Любовь»: о них сказано только в «Юности»
    const rows = kim().filter((r) => r.block !== "work" && r.block !== "love");
    const t = setup({ stories: rows });
    const work = (await loadChapterSource(t.db, KEY("work")))!;
    expect(work.src.stories.map((s) => s.id)).toEqual([KIM_YOUTH.id]);
    expect(work.src.stories[0]!.text).toMatch(/агрономом в совхоз/);
    expect(work.fragments!.in.map((p) => p.block)).toEqual(["youth"]);
    // таймер. «Корни» и «Трудные времена» собраны давно; рассказ «Юности» готов полчаса назад. Пока «Юность» не
    // собрана, куда уйдут её куски, неизвестно — будим её одну: разделы без рассказов не занимают заход таймера впустую
    for (const b of ["roots", "hardship"]) await t.drive(b);
    for (const r of t.tables.book_chapters!) r.updated_at = at(60);
    for (const r of t.tables.stories!) r.updated_at = at(120);
    t.tables.stories!.find((r) => r.id === KIM_YOUTH.id)!.updated_at = at(30);
    expect((await dueChapters(t.db, now)).map((k) => k.block)).toEqual(["youth"]);
    await t.drive("youth");
    for (const r of t.tables.book_chapters!) r.updated_at = at(20);
    // «Юность» собрана, в её строке записано, что куски ушли в «Работу» и «Любовь», — будим оба раздела без рассказов
    expect((await dueChapters(t.db, now)).map((k) => k.block).sort()).toEqual(["love", "work"]);
    await t.drive("work");
    for (const r of t.tables.book_chapters!) r.updated_at = at(10);
    // у «Работы» теперь есть строка главы — больше не будим; «Любовь» ещё ждёт
    expect((await dueChapters(t.db, now)).map((k) => k.block)).toEqual(["love"]);
    // строка главы «Работа» есть: одна фраза — «мало слов», показ рассказами, но кусок записан (страница покажет его в разделе)
    expect(t.chapter("work")).toMatchObject({ status: "rejected", story_order: [KIM_YOUTH.id] });
    expect((t.chapter("work")!.scores as { fragments: { in: { storyId: string }[] } }).fragments.in.map((p) => p.storyId)).toEqual([KIM_YOUTH.id]);
  });

  it("ответ на экскурсию (уточнение со своей записью) тоже размечен: его кусок уходит в свою главу", async () => {
    const answer = "В армии служил в Чите, три года, танкистом. Вернулся в пятьдесят девятом.";
    const ex: TalkerStory = {
      ...KIM_WORK,
      id: "11111111-0000-4000-8000-000000000010",
      block: "work",
      question_id: "work-01",
      transcript: "Агрономом я сорок лет проработал, в совхозе.",
      text_ru: "Агрономом я сорок лет проработал, в совхозе. В армии я служил в Чите три года, танкистом. Вернулся в пятьдесят девятом.",
      followups: [{ question: "Вы упомянули армию — где служили?", answer }],
      touched: null,
    };
    const youthOwn: TalkerStory = { ...KIM_LOVE, id: "11111111-0000-4000-8000-000000000011", block: "youth", question_id: "youth-04", transcript: "Учился в сельхозинституте.", text_ru: "Учился я в сельхозинституте." };
    const child = { ...story("11111111-0000-4000-8000-000000000012", "work", "work-01", "", { transcript: answer, parent_story_id: ex.id, status: "ready" }), touched: [{ item: "Y6", level: "full", missing: [], cue: "служил в Чите", quote: { start: "В армии служил в Чите", end: "Вернулся в пятьдесят девятом" } }] };
    const t = setup({ stories: [row(ex, { followups: ex.followups }), row(youthOwn), child] });
    const work = (await loadChapterSource(t.db, KEY("work")))!;
    expect(work.src.stories[0]!.text).toBe("Агрономом я сорок лет проработал, в совхозе.");
    const youth = (await loadChapterSource(t.db, KEY("youth")))!;
    expect(youth.src.stories.find((s) => s.id === ex.id)).toMatchObject({ questionId: "youth-06", text: "В армии я служил в Чите три года, танкистом. Вернулся в пятьдесят девятом.", from: { block: "work", items: ["Y6"] } });
  });

  it("таймер: изменился рассказ с куском — будит и главу, куда кусок уходит; первый свой рассказ в разделе будит главу, откуда кусок можно унести", async () => {
    const now = Date.parse("2026-12-03T12:00:00Z");
    const t = setup({ stories: kim() });
    for (const b of ["roots", "youth", "work", "love", "hardship"]) await t.drive(b);
    const at = (m: number) => new Date(now - m * 60_000).toISOString();
    for (const r of t.tables.book_chapters!) r.updated_at = at(60);
    for (const r of t.tables.stories!) r.updated_at = at(120);
    expect(await dueChapters(t.db, now)).toEqual([]);
    // рассказ «Юности» поправили (полчаса назад): «Юность», «Работа» и «Любовь»
    t.tables.stories!.find((r) => r.id === KIM_YOUTH.id)!.updated_at = at(30);
    expect((await dueChapters(t.db, now)).map((k) => k.block).sort()).toEqual(["love", "work", "youth"]);
    t.tables.stories!.find((r) => r.id === KIM_YOUTH.id)!.updated_at = at(120);
    // новый рассказ в «Трудных временах» — будит и «Корни» (кусок о переезде 1937 года)
    // (заглушка базы не сортирует — свежий рассказ ставим первым, как order(updated_at desc))
    t.tables.stories!.unshift(story("11111111-0000-4000-8000-000000000020", "hardship", "hardship-06", "В девяностые зарплату рисом давали.", { updated_at: at(30) }));
    expect((await dueChapters(t.db, now)).map((k) => k.block).sort()).toEqual(["hardship", "roots"]);
  });

  it("#656: связку не на чем строить (модели понадобилось место, которого рассказчик не называл) — пробел вида «связка» в gaps", async () => {
    const fail = ["Потом мы уехали в Алма-Ату.", "Потом мы переехали в Алма-Ату."];
    const on = setup({ link: fail });
    await on.drive("roots");
    await on.drive("childhood");
    const gaps = on.chapter("childhood")!.gaps as (BookChapter["gaps"][number] & { kind?: string; missing?: string[]; at?: string; previous?: string })[];
    const link = gaps.filter((g) => g.kind === "link");
    expect(link).toEqual([
      expect.objectContaining({ item: "link:childhood", kind: "link", missing: ["place"], at: "C1", previous: "roots", questions: ["childhood-01"], title: expect.stringMatching(/не на чем строить.*место перехода/) }),
    ]);
    // нынешнее интервью читает из gaps только пункты костяка — запись «link:…» ни одному пункту не соответствует
    expect(SPINE.some((i) => i.id === link[0]!.item)).toBe(false);

    // связка построилась — пробела нет
    const ok = setup();
    await ok.drive("roots");
    await ok.drive("childhood");
    expect((ok.chapter("childhood")!.gaps as { kind?: string }[]).some((g) => g.kind === "link")).toBe(false);
  });

  it("вторая очередь: секунды куска — шаг align фоном, когда глава готова; повтор не зовёт модель; без секунд — весь рассказ", async () => {
    const audio = "fam/youth.webm";
    const words = (KIM_YOUTH.transcript.match(/[\p{L}\p{N}]+/gu) ?? []).map((word, k) => ({ word, start: 0.3 + k * 0.5, end: 0.7 + k * 0.5 }));
    const seen: string[] = [];
    const t = setup({
      stories: kim().map((r) => (r.id === KIM_YOUTH.id ? { ...r, audio_url: audio, duration_sec: 40 } : r)),
      align: (input) => (seen.push(Buffer.from(String(input.audioBase64), "base64").toString()), { text: "", words }),
    });
    (t.db as unknown as { storage: unknown }).storage = { from: () => ({ download: async (path: string) => ({ data: new Blob([path], { type: "audio/webm" }), error: null }) }) };
    const run = await t.drive("work");
    expect(run.units.map((u) => u.split(":")[0])).toContain("align");
    expect(seen).toEqual([audio]);
    const piece = (t.chapter("work")!.scores as { fragments: { in: { seconds: unknown[] }[] } }).fragments.in[0]!;
    const first = words.findIndex((w, k) => w.word === "В" && words[k + 1]?.word === "шестьдесят");
    const last = words.findIndex((w) => w.word === "утонул");
    expect(piece.seconds).toEqual([{ index: 0, audio, startSec: Math.round((words[first]!.start - 0.15) * 100) / 100, endSec: Math.round((words[last]!.end + 0.35) * 100) / 100 }]);
    // повторный заход: секунды уже есть — ни скачивания, ни модели
    const before = t.calls.length;
    expect((await t.drive("work")).units).toEqual(["—:готово"]);
    expect(t.calls.length).toBe(before);
    expect(seen).toHaveLength(1);
  });

  it("#691: запись частями — метки слов по файлу той части, где кусок; секунды — от начала её файла, с номером части", async () => {
    const cutAt = KIM_YOUTH.transcript.indexOf("В шестьдесят втором");
    const texts = [KIM_YOUTH.transcript.slice(0, cutAt).trim(), KIM_YOUTH.transcript.slice(cutAt)];
    const audio_parts = texts.map((transcript, index) => ({ index, audio_url: `fam/youth-${index}.webm`, duration_sec: index ? 22 : 300, transcript, status: "ready" }));
    const wordsOf = (text: string) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).map((word, k) => ({ word, start: 0.3 + k * 0.5, end: 0.7 + k * 0.5 }));
    const seen: string[] = [];
    const t = setup({
      stories: kim().map((r) => (r.id === KIM_YOUTH.id ? { ...r, audio_url: "fam/youth-0.webm", duration_sec: 322, audio_parts } : r)),
      align: (input) => {
        const path = Buffer.from(String(input.audioBase64), "base64").toString();
        seen.push(path);
        return { text: "", words: wordsOf(texts[path.endsWith("-1.webm") ? 1 : 0]!) };
      },
    });
    (t.db as unknown as { storage: unknown }).storage = { from: () => ({ download: async (path: string) => ({ data: new Blob([path], { type: "audio/webm" }), error: null }) }) };
    await t.drive("work");
    // первая часть (5 минут) модели не отдаётся: куска в ней нет
    expect(seen).toEqual(["fam/youth-1.webm"]);
    const piece = (t.chapter("work")!.scores as { fragments: { in: { seconds: unknown[] }[] } }).fragments.in[0]!;
    const words = wordsOf(texts[1]!);
    const last = words.findIndex((w) => w.word === "утонул");
    expect(piece.seconds).toEqual([{ index: 0, audio: "fam/youth-1.webm", part: 1, startSec: Math.round((words[0]!.start - 0.15) * 100) / 100, endSec: Math.round((words[last]!.end + 0.35) * 100) / 100 }]);
  });
});

// #852: корейская глава с одним лишним абзацем — повтор структуры KR (бывший флаг kr_structure_retry, 2C-4: у всех)
describe("runChapterUnit: повтор структуры корейской главы (#852)", () => {
  const KO = ["나는 봄에 우슈토베에서 태어났다. 우리는 도시 끝에 있는 흙벽돌집에서 살았다.", "할머니가 우리와 함께 사셨고 집안일을 도맡으셨다."];
  const translate = () => ({ text_ko: KO.join("\n\n"), title_ko: "", quote_ko: "", names: [] });

  it("повтор с числом абзацев, потом склейка без ИИ: перевод идёт дальше, на обратный перевод", async () => {
    const t = setup({ langs: ["ru", "ko"], plain: true, translate });
    await t.drive("roots");
    const ko = t.chapter("roots", "ko")!;
    expect(ko.status).toBe("ready");
    expect(ko.text).toBe(KO.join(" "));
    expect(ko.checks.some((c) => c.check === "structure")).toBe(false);
    expect(ko.checks.find((c) => c.check === "fixed" && c.detail.startsWith("структура:"))?.detail).toBe("структура: абзацы 1 и 2 перевода склеены без ИИ (было 2, в оригинале 1)");
    const notes = t.calls.filter((c) => c.step === "translate").map((c) => c.note);
    expect(notes).toHaveLength(2);
    expect(notes[1]).toMatch(/^В оригинале ровно 1 абз\. — в переводе должно быть ровно 1 абз\., в прошлой попытке получилось 2\./);
  });
});

describe("чат D (#850): литературная запись главы", () => {
  const labs: string[] = [];
  const POLISHED = "Родилась я в Үштөбе, весной, в сорок девятом году. Мы жили в саман үй на краю города, сразу за ним арык и поля. Әже жила с нами и командовала домом.";

  it("глава решена «главой» → запись → проверки кодом → судья фактов → ready с записью; исходная глава хранится", async () => {
    const t = setup({ labs, polish: () => POLISHED });
    const roots = await t.drive("roots");
    expect(roots.units.map((u) => u.split(":")[0]).slice(0, 4)).toEqual(["assemble", "judge", "polish", "polish"]);
    const row = t.chapter("roots")!;
    expect(row.status).toBe("ready");
    expect(row.text).toBe(POLISHED);
    const p = (row.scores as { polish: { applied: boolean; stage: string; source: { text: string }; models: { polish: string; judge: string } } }).polish;
    expect(p).toMatchObject({ applied: true, stage: "done", source: { text: ROOTS } });
    expect(isPolished(row)).toBe(true);
    expect(row.checks.find((c) => c.check === "polish")?.detail).toMatch(/применена/);
    // судья фактов — не та модель, что редактировала
    expect(t.calls.filter((c) => c.step === "judge_pairwise").at(-1)?.avoid).toEqual(["mock-polish"]);
    // откат — исходная глава
    expect(unpolishPatch(row)).toMatchObject({ text: ROOTS });
  });

  it("запись с новым числом — повтор с замечанием; снова не прошла — исходная глава, причина в checks, судью фактов не зовём", async () => {
    const t = setup({ labs, polish: () => POLISHED.replace("весной", "весной 1950 года") });
    await t.drive("roots");
    const row = t.chapter("roots")!;
    expect(row).toMatchObject({ status: "ready", text: ROOTS });
    expect(row.checks.find((c) => c.check === "polish")?.detail).toMatch(/не применена.*numbers.*1950/);
    const polishCalls = t.calls.filter((c) => c.step === "polish");
    expect(polishCalls).toHaveLength(2);
    expect(polishCalls[1]!.note).toMatch(/1950/);
    expect(t.calls.filter((c) => c.step === "judge_pairwise" && c.polish)).toHaveLength(0);
  });

  it("первая запись не прошла, повтор с замечанием прошёл — применена", async () => {
    let n = 0;
    const t = setup({ labs, polish: () => (n++ === 0 ? POLISHED.replace("весной", "весной 1950 года") : POLISHED) });
    await t.drive("roots");
    expect(t.chapter("roots")).toMatchObject({ status: "ready", text: POLISHED });
    expect((t.chapter("roots")!.scores as { polish: { attempt: number } }).polish.attempt).toBe(2);
  });

  it("судья фактов нашёл расхождение — исходная глава", async () => {
    const t = setup({ labs, polish: () => POLISHED, polishIssues: [{ kind: "invented", original: "", polished: "командовала домом строго, но справедливо", detail: "оценка" }] });
    await t.drive("roots");
    const row = t.chapter("roots")!;
    expect(row).toMatchObject({ status: "ready", text: ROOTS });
    expect(isPolished(row)).toBe(false);
    expect(row.checks.find((c) => c.check === "polish")?.detail).toMatch(/придумано/);
  });

  // W2, живой баг staging (семья 5b9735a8, «Корни»): сборщик исказил «Папа строгий… Вставал рано» в «А папа ранний был»,
  // запись вернула «строгий», а судья фактов, сверяя только с собранной главой, отклонил её как «новый факт»
  describe("W2: факты записи — против исходных рассказов, не только собранной главы", () => {
    const TAIL = " Жили мы в саман үй, на краю города, сразу за ним арык и поля. Әже с нами жила, она домом командовала. Летом мы с братом бегали на арык, а зимой сидели у печки и слушали әже.";
    const STORY = `Родилась я в Үштөбе, в сорок девятом году. Папа строгий… Вставал рано, но нас любил. Он бригадиром в колхозе работал, а мама дома с нами была.${TAIL}`;
    // расшифровка (слова рассказчика) — живая речь: из неё сборщик и взял «ну, значит», «ранний», «бригадил»
    const RAW = `Ну, значит, родилась я в Үштөбе, в сорок девятом году. Папа… строгий, ну ранний был, вставал рано, но нас любил. Бригадил был в колхозе, бригадиром, а мама дома с нами была.${TAIL}`;
    const DISTORT = () => `Ну, значит, родилась я в Үштөбе, в сорок девятом году. А папа ранний был, но нас любил. Он бригадил был в колхозе, а мама дома с нами была.${TAIL}`;
    const FIXED = `Родилась я в Үштөбе, в сорок девятом году. Папа был строгий, вставал рано, но нас любил. Он работал бригадиром в колхозе, а мама была дома с нами.${TAIL}`;
    // так ответил судья на staging: «строгий» — новый факт, «вставал рано» и «бригадиром» — изменено
    const LIVE_JUDGE = [
      { kind: "added", original: "", polished: "Папа был строгий", detail: "новый факт: строгий" },
      { kind: "changed", original: "А папа ранний был", polished: "вставал рано", detail: "«ранний» заменено на «вставал рано»" },
      { kind: "changed", original: "бригадил был", polished: "работал бригадиром", detail: "должность изменена" },
    ];
    const roots = (o: Parameters<typeof setup>[0] = {}) =>
      setup({ labs, stories: [story("s1", "roots", "roots-01", STORY, { transcript: RAW })], assemble: DISTORT, polish: () => FIXED, ...o });

    it("судья видит рассказы; «новый факт», который есть в рассказе, — исправление: запись принята, в checks — что исправлено", async () => {
      const t = roots({ polishIssues: LIVE_JUDGE });
      await t.drive("roots");
      const row = t.chapter("roots")!;
      expect(t.judged.at(-1)?.stories).toEqual([STORY]);
      expect(t.judged.at(-1)?.original).toMatch(/ранний/);
      expect(row.status).toBe("ready");
      expect(isPolished(row)).toBe(true);
      expect(row.text).toBe(FIXED);
      expect(row.text).toMatch(/строгий/);
      expect(row.text).toMatch(/вставал рано/);
      expect(row.text).not.toMatch(/ранний/);
      expect(row.text).not.toMatch(/Ну, значит|бригадил был/);
      const checks = row.checks.filter((c) => c.check === "polish").map((c) => c.detail);
      expect(checks[0]).toMatch(/применена/);
      expect(checks[1]).toMatch(/^запись исправила расхождение с рассказом: .*строгий.*вставал рано.*бригадиром/);
      expect((row.scores as { polish: { facts: { issues: unknown[] } } }).polish.facts.issues).toEqual([]);
      // повтора записи не было — приняли с первой попытки
      expect(t.calls.filter((c) => c.step === "polish")).toHaveLength(1);
    });

    it("судья сам отметил исправление (restored) — запись принята, исправление в checks", async () => {
      const t = roots({ polishRestored: [{ original: "А папа ранний был", polished: "Папа был строгий, вставал рано", story: "Папа строгий… Вставал рано", detail: "сборщик исказил характер отца" }] });
      await t.drive("roots");
      const row = t.chapter("roots")!;
      expect(isPolished(row)).toBe(true);
      expect(row.checks.filter((c) => c.check === "polish")[1]?.detail).toMatch(/запись исправила расхождение с рассказом: «А папа ранний был» → «Папа был строгий, вставал рано» \(сборщик исказил/);
    });

    it("контроль: новая дата — нет ни в главе, ни в рассказах — по-прежнему отказ", async () => {
      const t = roots({ polishIssues: LIVE_JUDGE, polish: () => FIXED.replace("вставал рано", "вставал рано, а в 1952 году ушёл на фронт") });
      await t.drive("roots");
      const row = t.chapter("roots")!;
      expect(isPolished(row)).toBe(false);
      expect(row.text).toMatch(/ранний/);
      expect(row.checks.find((c) => c.check === "polish")?.detail).toMatch(/не применена.*numbers.*1952/);
      expect(row.checks.some((c) => /исправила расхождение/.test(c.detail))).toBe(false);
    });

    it("контроль: судья нашёл новое событие, которого нет и в рассказе, — отказ", async () => {
      const t = roots({ polishIssues: [...LIVE_JUDGE, { kind: "added", original: "", polished: "папа часто ездил на охоту", detail: "новое событие" }] });
      await t.drive("roots");
      const row = t.chapter("roots")!;
      expect(isPolished(row)).toBe(false);
      expect(row.checks.find((c) => c.check === "polish")?.detail).toMatch(/не применена.*добавлено: новое событие/);
      expect(row.checks.find((c) => c.check === "polish")?.detail).not.toMatch(/строгий/);
    });
  });

  it("перевод — от записи", async () => {
    const t = setup({ labs: [...labs, "lang_kk"], langs: ["ru", "kk"], plain: true, polish: (x) => x.replace("Жили мы в саман үй", "Мы жили в саман үй") });
    await t.drive("roots");
    expect(t.chapter("roots")!.text).toMatch(/^Родилась я в Үштөбе, весной\. Мы жили в саман үй/);
    const tr = t.calls.find((c) => c.step === "translate");
    expect(tr?.text).toMatch(/Мы жили в саман үй/);
  });
});

import { memoryRefreshStore, refreshTick, REFRESH_WINDOW_MS } from "./refresh-core";

describe("чат T (флаг chapter_fast): очередь пересборки поверх runChapterUnit", () => {
  /** Заходы очереди, как /api/cron/assemble с refresh: true — захват, шаги одним runId, конец. */
  async function queueRun(t: ReturnType<typeof setup>, store: ReturnType<typeof memoryRefreshStore>, now: number) {
    let runId: string | null = null;
    const units: string[] = [];
    for (let i = 0; i < 16; i++) {
      const tick = await refreshTick(store, t.key("roots"), {
        runId,
        newRunId: () => `run-${now}`,
        now: () => now,
        step: async () => {
          const res = await runChapterUnit(t.db, t.ai, t.key("roots"));
          units.push(res.unit);
          return res;
        },
      });
      if (tick.kind !== "next") return { kind: tick.kind, units };
      runId = tick.runId;
    }
    throw new Error("цепочка не кончилась");
  }

  it("тот же sourceHash → сборки нет: правка, которая не поменяла рассказы, модель не зовёт", async () => {
    const t = setup();
    const store = memoryRefreshStore();
    const now = Date.parse("2026-12-05T10:00:00Z");
    await store.mark(t.key("roots"), "closed", 0, now);
    const first = await queueRun(t, store, now);
    expect(first.kind).toBe("done");
    expect(first.units[0]).toBe("assemble");
    expect(t.chapter("roots")).toMatchObject({ status: "ready" });
    const calls = t.calls.length;
    const hash = t.chapter("roots")!.source_hash;

    // «Решения»: показ не поменял рассказы раздела — отметка есть, заход есть, сборки и вызовов модели нет
    await store.mark(t.key("roots"), "decision", REFRESH_WINDOW_MS, now + 1000);
    const again = await queueRun(t, store, now + 1000 + REFRESH_WINDOW_MS);
    expect(again).toEqual({ kind: "done", units: ["—"] });
    expect(t.calls.length).toBe(calls);
    expect(t.chapter("roots")!.source_hash).toBe(hash);
    expect(await store.get(t.key("roots"))).toBeNull();
  });

  it("история раздела ещё в конвейере — очередь ждёт (waiting), а не бросает отметку", async () => {
    const t = setup({ stories: [story("s1", "roots", "roots-01", ROOTS, { status: "translating" })] });
    const store = memoryRefreshStore();
    const now = Date.parse("2026-12-05T10:00:00Z");
    await store.mark(t.key("roots"), "closed", 0, now);
    const res = await runChapterUnit(t.db, t.ai, t.key("roots"));
    expect(res).toMatchObject({ more: false, waiting: true });
    expect((await queueRun(t, store, now)).kind).toBe("parked");
    expect(await store.get(t.key("roots"))).not.toBeNull();
    expect(t.calls).toHaveLength(0);
  });
});

import { markTimer } from "./refresh-core";

describe("чат 1D: вечные записи chapter_refresh — цикл «пометка → сборка → запись удалена» с шагом align", () => {
  const AUDIO = "fam/youth.webm";
  const words = (KIM_YOUTH.transcript.match(/[\p{L}\p{N}]+/gu) ?? []).map((word, k) => ({ word, start: 0.3 + k * 0.5, end: 0.7 + k * 0.5 }));
  /** Раздел «Работа» с куском «Юности» (как демо-семьи прода): готовая глава, у куска — запись, шаг align нужен один раз. */
  function kimSetup() {
    const seen: string[] = [];
    const stories = KIM_TALKER.map((s) =>
      story(s.id, s.block, s.question_id, s.text_ru, { transcript: s.transcript, facts: s.facts, touched: s.touched, title: `Заголовок ${s.block}`, ...(s.id === KIM_YOUTH.id ? { audio_url: AUDIO, duration_sec: 40 } : {}) }),
    );
    const t = setup({ stories, align: () => (seen.push("align"), { text: "", words }) });
    (t.db as unknown as { storage: unknown }).storage = { from: () => ({ download: async (path: string) => ({ data: new Blob([path], { type: "audio/webm" }), error: null }) }) };
    return { t, seen };
  }
  /** Заходы очереди, как /api/cron/assemble с refresh: true: захват, шаги одним runId, конец (или ошибка шага). */
  async function queueRun(t: ReturnType<typeof setup>, store: ReturnType<typeof memoryRefreshStore>, block: string, now: number) {
    let runId: string | null = null;
    const units: string[] = [];
    for (let i = 0; i < 18; i++) {
      const tick = await refreshTick(store, t.key(block), {
        runId,
        newRunId: () => `run-${now}-${i}`,
        now: () => now,
        step: async () => {
          const res = await runChapterUnit(t.db, t.ai, t.key(block));
          units.push(res.unit);
          return res;
        },
      });
      if (tick.kind !== "next") return { kind: tick.kind, units };
      runId = tick.runId;
    }
    throw new Error("цепочка не кончилась");
  }
  const secondsOf = (t: ReturnType<typeof setup>) => (t.chapter("work")!.scores as { fragments: { in: { seconds?: unknown }[] } }).fragments.in[0]!.seconds;

  it("пометка → сборка (с align) → запись удалена; таймер снова — сборки нет, align не зовётся", async () => {
    const { t, seen } = kimSetup();
    const store = memoryRefreshStore();
    const now = Date.parse("2026-12-05T13:50:00Z");
    await markTimer(store, t.key("work"), now);
    const run = await queueRun(t, store, "work", now);
    expect(run.kind).toBe("done");
    expect(run.units.filter((u) => u === "align")).toHaveLength(1);
    expect(Array.isArray(secondsOf(t))).toBe(true);
    expect(await store.get(t.key("work"))).toBeNull();
    expect(seen).toHaveLength(1);

    // следующий заход таймера: входы не менялись — сборки нет, модели нет, запись снова удалена
    const calls = t.calls.length;
    await markTimer(store, t.key("work"), now + 5 * 60_000);
    expect(await queueRun(t, store, "work", now + 5 * 60_000)).toEqual({ kind: "done", units: ["—"] });
    expect(t.calls.length).toBe(calls);
    expect(seen).toHaveLength(1);
    expect(await store.get(t.key("work"))).toBeNull();
  });

  it("вечная запись как в проде (глава ready, у куска нет секунд, отметка с 05.12) — первый же заход закрывает её сборкой, не предохранителем", async () => {
    const { t, seen } = kimSetup();
    const store = memoryRefreshStore();
    const t0 = Date.parse("2026-12-05T13:50:00Z");
    // глава собрана, затем — состояние прода: секунды так и не записались
    await markTimer(store, t.key("work"), t0);
    await queueRun(t, store, "work", t0);
    const row = t.chapter("work")! as unknown as { scores: { fragments: { in: Record<string, unknown>[] } } };
    delete row.scores.fragments.in[0]!.seconds;
    // отметка висит двое суток, reasons = ["timer"]
    await store.mark(t.key("work"), "timer", 0, t0);
    const now = t0 + 44 * 60 * 60_000;
    const run = await queueRun(t, store, "work", now);
    expect(run).toEqual({ kind: "done", units: ["align", "—"] });
    expect(Array.isArray(secondsOf(t))).toBe(true);
    expect(await store.get(t.key("work"))).toBeNull();
    expect(seen).toHaveLength(2);
  });
});

describe("#964: история новее главы, хэш источника тот же — раздел не «пора» вечно", () => {
  it("«делать нечего» запоминает проверку: updated_at строки главы обгоняет историю, тексты и статус не меняются", async () => {
    const t = setup();
    await t.drive("roots");
    const before = { ...t.chapter("roots")! };
    expect(before.status).toBe("ready");
    // история тронута (updated_at новее главы), а её текст — тот же: хэш источника не меняется
    const storyAt = new Date(Date.parse(before.updated_at) + 500).toISOString();
    for (const s of t.tables.stories!) if (s.block === "roots") s.updated_at = storyAt;
    const now = Date.parse(storyAt) + ASSEMBLE_DELAY_MS + 1;
    const due = async () => (await dueChapters(t.db, now)).filter((k) => k.block === "roots");
    expect(await due()).toEqual([t.key("roots")]);
    const callsBefore = t.calls.length;
    expect(await runChapterUnit(t.db, t.ai, t.key("roots"))).toMatchObject({ unit: "—", more: false });
    expect(t.calls.length).toBe(callsBefore); // модели не звали
    const after = t.chapter("roots")!;
    expect(after.updated_at > before.updated_at).toBe(true);
    expect(after.updated_at > storyAt).toBe(true);
    expect(after).toMatchObject({ status: before.status, text: before.text, source_hash: before.source_hash, title: before.title, checks: before.checks, scores: before.scores });
    expect(await due()).toEqual([]);
  });

  it("история изменилась по-настоящему (другой хэш) — раздел снова «пора» и собирается заново", async () => {
    const t = setup();
    await t.drive("roots");
    const hash = t.chapter("roots")!.source_hash;
    for (const s of t.tables.stories!) if (s.block === "roots") Object.assign(s, { text_ru: `${ROOTS} Потом мы переехали.`, transcript: `${ROOTS} Потом мы переехали.`, updated_at: "2026-12-01T10:30:00.000Z" });
    const now = Date.parse("2026-12-01T10:30:00.000Z") + ASSEMBLE_DELAY_MS + 1;
    expect((await dueChapters(t.db, now)).filter((k) => k.block === "roots")).toEqual([t.key("roots")]);
    await t.drive("roots");
    expect(t.chapter("roots")!.source_hash).not.toBe(hash);
  });
});

// ---------------- Q2 (#1142): перенос по субъекту — таймер и раздел без рассказов ----------------

describe("Q2 (#1142, флаг assembler_q1): рассказ перенесён по субъекту — раздел-получатель и раздел без рассказов", () => {
  // «Работа и дело»: рассказ о работе отца (вопрос о самой рассказчице, пункт W1) уходит целиком в «Корни» (пункт «Папа»)
  const NOW = Date.parse("2026-11-30T12:00:00Z");
  const FATHER_MORE = " Отец вставал затемно, шёл на шахту пешком, три километра по снегу. Отец возвращался к ужину, усталый, и всё равно успевал починить нам крыльцо. Отец любил свою работу и никогда на неё не жаловался.";
  const father = () => story("w1", "work", "work-01", V1084_FATHER_WORK.text + FATHER_MORE);
  const own = () => story("w2", "work", "work-02", V1084_OWN_WORK.text);
  const shown = (t: ReturnType<typeof setup>) => readyChapters(t.tables.book_chapters as unknown as BookChapter[], ST);
  const flagOn = (t: ReturnType<typeof setup>, on: boolean) => {
    (t.tables.families![0] as { labs: string[] }).labs = on ? ["assembler_q1"] : [];
  };

  it("раздел-получатель будится сам: «Корни» без своих рассказов — по scores.fragments.out главы-источника; рассказ в «Работе» меняется — получатель «пора»", async () => {
    const t = setup({ stories: [father(), own()], labs: ["assembler_q1"] });
    await t.drive("work");
    expect(t.chapter("work")!.scores).toMatchObject({ fragments: { out: [{ storyId: "w1", block: "roots", items: ["R4"] }] } });
    // глава «Работа» собрана после рассказов, свои истории «Корней» — нет: раньше «Корни» ждали своего изменения или кнопки
    expect(await dueChapters(t.db, NOW)).toEqual([t.key("roots")]);
    // «Корни» собраны — получатель больше не «пора»; рассказ о работе отца теперь в их главе
    await t.drive("roots");
    expect(t.chapter("roots")!.scores).toMatchObject({ fragments: { in: [{ storyId: "w1", block: "work" }] } });
    expect(await dueChapters(t.db, NOW)).toEqual([]);
  });

  it("без флага у семьи таймер ничего не добавляет — как было", async () => {
    const t = setup({ stories: [father(), own()], labs: ["assembler_q1"] });
    await t.drive("work");
    flagOn(t, false);
    expect(await dueChapters(t.db, NOW)).toEqual([]);
  });

  it("все рассказы раздела ушли — прежняя глава не показывается, переводы удалены, повтор ничего не пишет; связка следующей главы — also", async () => {
    // «Работа»: готовая глава из одного рассказа о работе отца (флаг был выключен) + перевод; следующая за ней глава со связкой
    const t = setup({ stories: [father()], langs: ["ru", "kk"] });
    await t.drive("work");
    expect(t.chapter("work")).toMatchObject({ status: "ready" });
    expect(t.chapter("work", "kk")).toBeTruthy();
    expect(shown(t).has("work")).toBe(true);
    // следующая за «Работой» глава («Любовь и семья») готова и со связкой, построенной от «Работы»
    t.tables.book_chapters!.push({ id: "row-love", family_id: FAM, storyteller_id: ST, block: "love", lang: "ru", status: "ready", text: "Текст главы.", title: null, source_hash: "h-love", link: "Так мы и жили.", link_hash: "old", scores: {}, captions: [], checks: [], gaps: [], story_order: [], attempts: 0, updated_at: "2026-12-01T00:00:00Z" });
    flagOn(t, true);
    const res = await runChapterUnit(t.db, t.ai, t.key("work"));
    expect(res).toMatchObject({ unit: "assemble", status: "rejected", more: false, also: t.key("love") });
    expect(t.chapter("work")).toMatchObject({ status: "rejected", text: null, title: null, story_order: [] });
    expect(JSON.stringify(t.chapter("work")!.checks)).toContain("#1142");
    expect(t.chapter("work", "kk")).toBeUndefined();
    expect(shown(t).has("work")).toBe(false);
    // повтор: глава уже снята по этому источнику — строку не трогаем
    const at = t.chapter("work")!.updated_at;
    expect(await runChapterUnit(t.db, t.ai, t.key("work"))).toMatchObject({ status: "нет готовых историй" });
    expect(t.chapter("work")!.updated_at).toBe(at);
    // и таймер её больше не зовёт (глава собрана позже рассказа)
    expect((await dueChapters(t.db, NOW)).filter((k) => k.block === "work")).toEqual([]);
  });

  it("без флага пустой источник — как было: прежняя глава остаётся (шаг «нет готовых историй»)", async () => {
    const t = setup({ stories: [father()] });
    await t.drive("work");
    t.tables.stories!.length = 0;
    expect(await runChapterUnit(t.db, t.ai, t.key("work"))).toMatchObject({ status: "нет готовых историй" });
    expect(t.chapter("work")).toMatchObject({ status: "ready" });
    expect(shown(t).has("work")).toBe(true);
  });

  it("#1151: шаг сборки источника возвращает разделы-получатели (wake) — очередь будит их сразу; без флага — нет", async () => {
    const on = setup({ stories: [father(), own()], labs: ["assembler_q1"] });
    const first = await runChapterUnit(on.db, on.ai, on.key("work"));
    expect(first).toMatchObject({ unit: "assemble", wake: [on.key("roots")] });
    expect(on.chapter("work")!.scores).toMatchObject({ fragments: { out: [{ block: "roots" }] } });
    // следующие шаги той же главы (оценка и дальше) получателей не возвращают: будим один раз, когда перенос записан
    const again = await runChapterUnit(on.db, on.ai, on.key("work"));
    expect(again.unit).not.toBe("assemble");
    expect(again.wake).toBeUndefined();
    // у семьи без флага рассказ не переносится по субъекту — wake нет, поведение прежнее
    const off = setup({ stories: [father(), own()] });
    expect((await runChapterUnit(off.db, off.ai, off.key("work"))).wake).toBeUndefined();
    // флаг выключили после сборки — получатели не возвращаются
    flagOn(on, false);
    expect((await runChapterUnit(on.db, on.ai, on.key("work"))).wake).toBeUndefined();
  });

  it("#1151: раздел без рассказов (всё перенесено) тоже будит получателя вместе с also", async () => {
    const t = setup({ stories: [father()], langs: ["ru", "kk"] });
    await t.drive("work");
    t.tables.book_chapters!.push({ id: "row-love", family_id: FAM, storyteller_id: ST, block: "love", lang: "ru", status: "ready", text: "Текст главы.", title: null, source_hash: "h-love", link: "Так мы и жили.", link_hash: "old", scores: {}, captions: [], checks: [], gaps: [], story_order: [], attempts: 0, updated_at: "2026-12-01T00:00:00Z" });
    flagOn(t, true);
    const res = await runChapterUnit(t.db, t.ai, t.key("work"));
    expect(res).toMatchObject({ also: t.key("love"), wake: [t.key("roots")] });
  });

  it("раздела без глав и без рассказов нет — писать нечего", async () => {
    const t = setup({ stories: [father()], labs: ["assembler_q1"] });
    expect(await runChapterUnit(t.db, t.ai, t.key("work"))).toMatchObject({ status: "нет готовых историй" });
    expect(t.tables.book_chapters).toEqual([]);
  });
});

// ── Л2b-1 (#1307, флаг book_any_lang): глава на языке рассказа, книга на любом языке ─────────────────────────────
import { platformStore } from "@/lib/db/staff";
import { applyManual, chapterParas, originWithManual, paraHash, readManual } from "./manual";
import { resetLangStageMemo, setLangStage } from "./native-stage";

describe("Л2b-1: глава на языке рассказа, книга на любом языке (book_any_lang)", () => {
  const kkStories = () => [story("s1", "roots", "roots-01", KK_ROOTS_RU, { transcript: KK_ROOTS })];
  const ADMIN = { kind: "superadmin" as const, staffId: "staff-1", via: "staff" as const, grants: [] };
  const stage = async (lang: string, to: "off" | "eval" | "review" | "pilot" | "on") => {
    resetLangStageMemo();
    await setLangStage(ADMIN, lang, to, platformStore()!);
  };
  const reset = () => {
    stagesHolder.settings.clear();
    resetLangStageMemo();
  };

  it("моно kk (рассказ kk, книга только kk) — глава казахская, русского нигде нет: ни строки, ни перевода", async () => {
    reset();
    const t = setup({ langs: ["kk"], labs: ["book_any_lang"], stories: kkStories() });
    await t.drive("roots");
    expect(t.calls.find((c) => c.step === "assemble")!.lang).toBe("kk");
    expect(t.tables.book_chapters!.map((r) => r.lang)).toEqual(["kk"]);
    expect(flat(t.chapter("roots", "kk")!.text)).toBe(KK_ROOTS);
    expect(t.calls.filter((c) => c.step === "translate")).toEqual([]);
  });

  it("рассказ kk, книга только en — путь kk → en одним переводом, без русского", async () => {
    reset();
    const t = setup({ langs: ["en"], labs: ["book_any_lang"], stories: kkStories() });
    const res = await t.drive("roots");
    // Л3a (#1334): шаг связки идёт и у главы на языке рассказа (первой главе — «связки нет»)
    expect(res.units.map((u) => u.split(":").slice(0, 2).join(":"))).toEqual(["assemble:checking", "judge:ready", "translate:en", "link:связки нет — перед главой нет главы", "—:готово"]);
    const tr = t.calls.filter((c) => c.step === "translate");
    expect(tr).toHaveLength(1);
    expect(tr[0]).toMatchObject({ from: "kk", to: "en" });
    expect(flat(tr[0]!.text)).toBe(KK_ROOTS); // переводится казахский оригинал, а не русская версия
    expect(t.tables.book_chapters!.map((r) => r.lang).sort()).toEqual(["en", "kk"]);
    expect(t.chapter("roots", "en")).toMatchObject({ status: "ready" }); // обратного перевода у kk → en нет
    expect((t.chapter("roots", "en")!.scores as { from?: string }).from).toBe("kk");
    expect(t.calls.some((c) => c.step === "back_translate")).toBe(false);
  });

  it("рассказ kk, книга kk,ko — корейский переводится с казахского напрямую (без цепочки через русский)", async () => {
    reset();
    const t = setup({ langs: ["kk", "ko"], labs: ["book_any_lang"], stories: kkStories() });
    await t.drive("roots");
    expect(t.calls.filter((c) => c.step === "translate").map((c) => `${c.from}>${c.to}`)).toEqual(["kk>ko"]);
    expect(t.tables.book_chapters!.some((r) => r.lang === "ru")).toBe(false);
  });

  it("Л4e: история на языке рассказа (без text_ru, оригинал — строка is_original) — в главе её текст и заголовок, русского нет", async () => {
    reset();
    const own = `${KK_ROOTS} Жазда біз тауға шығатынбыз.`; // оригинал после редактора — не дословно ответ
    const t = setup({ langs: ["kk"], labs: ["book_any_lang"], stories: [story("s1", "roots", "roots-01", null as never, { transcript: KK_ROOTS, title: null })] });
    t.tables.story_texts!.push({ story_id: "s1", lang: "kk", title: "Ауылдағы бала кез", text: own, quote: "", origin: "ai", status: "ready", is_original: true });
    const loaded = (await loadChapterSource(t.db, t.key("roots")))!;
    expect(loaded.origin).toBe("kk");
    expect(loaded.src.stories.map((x) => [x.title, x.text])).toEqual([["Ауылдағы бала кез", own]]);
    await t.drive("roots");
    expect(t.tables.book_chapters!.map((r) => r.lang)).toEqual(["kk"]);
    expect(t.calls.filter((c) => c.step === "translate")).toEqual([]);
  });

  it("рассказ ru, книга ru,ko — как сейчас: с флагом и без — те же шаги, вызовы и тексты", async () => {
    reset();
    const off = setup({ langs: ["ru", "ko"], plain: true });
    const on = setup({ langs: ["ru", "ko"], plain: true, labs: ["book_any_lang"] });
    const a = await off.drive("roots");
    const b = await on.drive("roots");
    expect(b.units).toEqual(a.units);
    expect(on.calls).toEqual(off.calls);
    for (const lang of ["ru", "ko"]) {
      const [x, y] = [off.chapter("roots", lang)!, on.chapter("roots", lang)!];
      expect({ text: y.text, status: y.status, source_hash: y.source_hash }).toEqual({ text: x.text, status: x.status, source_hash: x.source_hash });
    }
  });

  it("флаг выключен — рассказ kk с книгой kk,ru как до Л2b-1 (#495): казахская главная строка, перевод kk → ru", async () => {
    reset();
    const t = setup({ langs: ["kk", "ru"], stories: kkStories() });
    await t.drive("roots");
    expect(t.calls.filter((c) => c.step === "translate").map((c) => `${c.from}>${c.to}`)).toEqual(["kk>ru"]);
  });

  it("лестница: kk откатили на off — глава через русский; вернули on — снова на казахском; pilot — только семье с book_native_lang", async () => {
    reset();
    await stage("kk", "off");
    const via = setup({ langs: ["kk", "ru"], labs: ["book_any_lang"], stories: kkStories() });
    await via.drive("roots");
    expect(via.calls.find((c) => c.step === "assemble")!.lang).toBeUndefined();
    expect((via.chapter("roots", "ru")!.scores as { origin?: string }).origin).toBeUndefined();
    // главная строка — русская (сборка из русской версии историй); казахская строка, если будет, — перевод ru → kk
    expect(via.tables.book_chapters!.find((r) => r.lang === "ru")).toBeTruthy();
    expect(via.calls.filter((c) => c.step === "translate").every((c) => (c.from ?? "ru") === "ru")).toBe(true);

    await stage("kk", "pilot");
    const noPilot = setup({ langs: ["kk", "ru"], labs: ["book_any_lang"], stories: kkStories() });
    await noPilot.drive("roots");
    expect(noPilot.calls.find((c) => c.step === "assemble")!.lang).toBeUndefined();
    const pilot = setup({ langs: ["kk", "ru"], labs: ["book_any_lang", "book_native_lang"], stories: kkStories() });
    await pilot.drive("roots");
    expect(pilot.calls.find((c) => c.step === "assemble")!.lang).toBe("kk");

    await stage("kk", "on");
    const back = setup({ langs: ["kk", "ru"], labs: ["book_any_lang"], stories: kkStories() });
    await back.drive("roots");
    expect(back.calls.find((c) => c.step === "assemble")!.lang).toBe("kk");
    reset();
  });

  it("ручные правки: пересборка и перевод их не перетирают; правка оригинала — перевод заново, ручной абзац перевода остаётся", async () => {
    reset();
    const t = setup({ langs: ["kk", "en"], labs: ["book_any_lang"], stories: kkStories() });
    await t.drive("roots");
    const kkRow = t.tables.book_chapters!.find((r) => r.lang === "kk")!;
    const enRow = t.tables.book_chapters!.find((r) => r.lang === "en")!;
    const kkParas = chapterParas(String(kkRow.text));
    // семья поправила первый абзац английской главы
    enRow.manual = [{ paragraph: 0, text: "My own words, fixed by the family.", origin: paraHash(kkParas[0]!), at: "2026-12-16T10:00:00Z" }];
    // и последний абзац казахского оригинала
    const last = kkParas.length - 1;
    kkRow.manual = [{ paragraph: last, text: "Біз бес бала едік, мен ең үлкені болдым.", origin: paraHash(kkParas[last]!), at: "2026-12-16T10:01:00Z" }];
    const translatesBefore = t.calls.filter((c) => c.step === "translate").length;
    await t.drive("roots");
    // правка оригинала → перевод заново (с правкой в тексте), колонки manual не тронуты
    const tr = t.calls.filter((c) => c.step === "translate");
    expect(tr.length).toBe(translatesBefore + 1);
    expect(tr.at(-1)!.text).toContain("мен ең үлкені болдым");
    expect(readManual(enRow.manual)).toHaveLength(1);
    expect(readManual(kkRow.manual)).toHaveLength(1);
    const shownEn = applyManual(chapterParas(String(enRow.text)), readManual(enRow.manual), originWithManual({ text: String(kkRow.text) }, readManual(kkRow.manual)));
    expect(shownEn[0]).toEqual({ text: "My own words, fixed by the family.", manual: true, check: false });
    // повторный заход ничего не переводит
    const n = t.calls.length;
    await t.drive("roots");
    expect(t.calls.length).toBe(n);

    // рассказ изменился — глава пересобрана; правки на месте, у правки перевода — флажок «проверьте» (абзац оригинала другой)
    const s1 = t.tables.stories!.find((x) => x.id === "s1")!;
    s1.transcript = KK_ROOTS.replace("Жуалы ауданындағы", "Талас ауданындағы");
    await t.drive("roots");
    expect(readManual(kkRow.manual)).toHaveLength(1);
    expect(readManual(enRow.manual)).toHaveLength(1);
    const shownAfter = applyManual(chapterParas(String(enRow.text)), readManual(enRow.manual), originWithManual({ text: String(kkRow.text) }, readManual(kkRow.manual)));
    expect(shownAfter[0]).toMatchObject({ text: "My own words, fixed by the family.", manual: true, check: true });
  });
});

// Л3a (#1334, флаг book_any_lang): глава с оригиналом не на русском — связка строится по строке оригинала и на его языке
const L3A_KK_CHILD = "Мен мектепке жеті жасымда бардым. Біздің мектеп қазақ мектебі еді, қала шетінде тұрды. Бірінші сыныпта бізде отыз бала оқыды, бәріміз бір партада екі-екіден отырдық. Мұғалімім мені жақсы көріп, мақтайтын. Сабақтан кейін құрбыларыммен арыққа жүгіретінбіз, кешке әжеме үй жұмысына көмектесетінмін.";

describe("Л3a: связка главы на языке рассказа (#1334)", () => {
  it("оригинал kk: связка — по казахской строке, вход шага на казахском (lang: kk)", async () => {
    const t = setup({
      langs: ["kk", "ru"],
      labs: ["book_any_lang"],
      spoken: ["kk"],
      link: ["Осылай тұрдық, сосын мектебім басталды.", "Осылай тұрдық, сосын мектебім басталды."],
      stories: [story("s1", "roots", "roots-01", KK_ROOTS_RU, { transcript: KK_ROOTS }), story("s2", "childhood", "childhood-01", CHILD_PLAIN, { transcript: L3A_KK_CHILD })],
    });
    const roots = await t.drive("roots");
    const child = await t.drive("childhood");
    const kk = t.chapter("childhood", "kk");
    expect(roots.units.at(-2)).toMatch(/^link:связки нет/);
    expect({ status: kk?.status, units: child.units }).toMatchObject({ status: "ready" });
    const linkCalls = t.calls.filter((c) => c.link);
    expect(linkCalls.length).toBeGreaterThan(0);
    expect(linkCalls.every((c) => c.lang === "kk")).toBe(true);
    expect(kk?.link_hash).toBe(linkHash(t.chapter("roots", "kk")!.source_hash, kk!.source_hash, "roots"));
  });
});
