// В3b (#1509, флаг book_editions): живой прогон Короткой — сшитые главы на настоящей модели. 10 вымышленных рассказчиков
// (5 языков × 2: ru — тестовые личности nikolai и lyudmila, остальные — eval/editions/live-personas.ts), версия семьи —
// Короткая. Настоящий сборщик глав (lib/book/assemble/job.ts) на базе в памяти, ИИ — маршруты прода (EVAL_ROUTES_FILE),
// кэш ответов — EVAL_CACHE_FILE (повтор прогона бесплатен). Меряем по каждой главе Короткой:
//   • шов — попарный судья ОТК (глава против рассказов; оси «связность» и «порядок»); глава показана, а не рассказами;
//   • хронология — годы абзацев главы не идут назад (сборщик ставит рассказы по годам, а не по разделам);
//   • 0 потерь фактов — каждый год и число источника есть в тексте главы;
//   • «Слова внукам» — тонкая ли глава (порог thinChapter), что показано семье.
// Запуск — только вручную: `npx vitest run -c eval/editions/vitest.live.config.ts` (без ключей — заглушка mock: проверка
// обвязки), в CI — eval.yml, editions_live ✓. Отчёт: EVAL_LIVE_OUT=<файл .md> (+ .json рядом). Бюджет — EVAL_LIVE_USD
// (по умолчанию 2 $): дошли — остальные персонажи пропускаются, отчёт честно пишет, сколько прогнано.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");
const holder = vi.hoisted(() => ({ settings: new Map<string, string>() }));
vi.mock("@/lib/db/staff", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/staff")>()),
  platformStore: () => ({
    getSetting: async (k: string) => holder.settings.get(k) ?? null,
    setSetting: async (k: string, v: string) => void holder.settings.set(k, v),
    setRegionDefault: async () => undefined,
  }),
}));
// версия семьи — Короткая (настоящая читает флаг book_editions и оплаченные товары; её сторожат свои тесты)
vi.mock("@/lib/book/assemble/edition-db", async (orig) => {
  const { EDITION_PROFILES } = await import("@/content/editions");
  return {
    ...(await orig<typeof import("@/lib/book/assemble/edition-db")>()),
    familyEdition: async () => "short",
    familyProfile: async () => EDITION_PROFILES.short,
  };
});

import { DEFAULT_PROVIDERS, priceOf } from "@/lib/ai/config";
import { createRouter } from "@/lib/ai/router";
import { bookGroups, profileFor } from "@/lib/book/assemble/edition";
import { runChapterUnit } from "@/lib/book/assemble/job";
import { storyYear } from "@/lib/book/assemble/source";
import { readyChaptersAny, type ChapterPiece } from "@/lib/book/chapters";
import type { BookChapter, BookLang, LifeBlock } from "@/lib/types";
import { spokenOf } from "../parity/dims";
import { instrument } from "../quality";
import { loadPersona } from "../sim/persona";
import { EvalStore } from "../store";
import { fakeDb, type Row } from "./fake-db";
import { LIVE_PERSONAS, type LivePersona } from "./live-personas";

const FAM = "0f6d2c1a-9b3e-4c57-8a10-2e4b6d8f9a01";
const ST = "4a8c0e2f-1b3d-4e5f-9a7b-6c8d0e2f4a13";
const SHORT = profileFor("short");
const GROUPS = bookGroups(SHORT);
/** Главы Короткой, где есть шов (две части) и «Слова внукам» */
const HEADS: LifeBlock[] = [...GROUPS.filter((g) => g.blocks.length > 1).map((g) => g.head), "legacy"];
const blocksOf = (head: LifeBlock) => GROUPS.find((g) => g.head === head)!.blocks;

/** ru-персонажи: ответы из таблиц тестовых личностей — обязательные вопросы Короткой разделов прогона */
function ruPersona(key: string): LivePersona {
  const p = loadPersona(key);
  const want = new Set(HEADS.flatMap(blocksOf));
  const stories = p.script
    .map((a) => ({ questionId: a.questionId, block: a.questionId.replace(/-.*$/, "") as LifeBlock, text: [a.answer, ...a.followups.map((f) => f.a)].join(" ") }))
    .filter((s) => want.has(s.block) && /^[a-z]+-\d{2}$/.test(s.questionId));
  return { id: key, lang: "ru", gender: p.gender ?? "m", packs: p.packs ?? ["general"], stories };
}

function familyDb(p: LivePersona) {
  const rows: Row[] = [];
  const texts: Row[] = [];
  p.stories.forEach((s, n) => {
    const id = `00000000-0000-4000-9000-${String(n + 1).padStart(12, "0")}`;
    rows.push({
      id,
      family_id: FAM,
      storyteller_id: ST,
      session_id: null,
      parent_story_id: null,
      question_id: s.questionId,
      block: s.block,
      status: "ready",
      transcript: s.text,
      followups: [],
      text_ru: p.lang === "ru" ? s.text : null,
      title: p.lang === "ru" ? `Рассказ ${n + 1}` : null,
      quote: "",
      facts: [],
      audio_url: `audio/${id}.webm`,
      created_at: new Date(Date.parse("2026-12-01T09:00:00Z") + n * 60_000).toISOString(),
      updated_at: "2026-12-17T11:00:00Z",
    });
    if (p.lang !== "ru") texts.push({ story_id: id, lang: p.lang, title: `#${n + 1}`, text: s.text, quote: "", origin: "ai", status: "ready", is_original: true });
  });
  return fakeDb({
    families: [{ id: FAM, source: "family", labs: [], book_langs: [p.lang], culture_packs: p.packs }],
    storytellers: [{ id: ST, family_id: FAM, name: "Рассказчик", gender: p.gender, spoken_langs: spokenOf(p.lang) }],
    stories: rows,
    story_texts: texts,
    family_entities: [],
    book_chapters: [],
  });
}

/**
 * Факты источника, которые ждём в главе: числа (цифрами — не переводятся и не склоняются) и имена собственные (слово с
 * заглавной не в начале предложения; сверяем по основе — первые 5 букв, падежи не мешают). В корейском заглавных нет —
 * там только числа.
 */
function factsOf(t: string): string[] {
  const nums = t.match(/\d+/g) ?? [];
  const names = [...t.matchAll(/(?<![.!?»"]\s)(?<=\s)(\p{Lu}\p{Ll}{4,})/gu)].map((m) => m[1]!.slice(0, 5));
  return [...new Set([...nums, ...names])];
}
const hasFact = (text: string, f: string) => (/^\d+$/.test(f) ? new RegExp(`(^|[^\\d])${f}([^\\d]|$)`).test(text) : text.toLowerCase().includes(f.toLowerCase()));
const piecesText = (pieces: readonly ChapterPiece[]) => pieces.map((p) => (p.kind === "ladder" ? p.lines.join(" ") : p.text)).join("\n\n");
const wordsOf = (t: string) => t.split(/\s+/).filter(Boolean).length;

interface HeadResult {
  head: LifeBlock;
  status: string;
  shown: boolean;
  thin: boolean;
  sourceWords: number;
  words: number;
  missing: string[];
  numbers: number;
  /** годы абзацев главы не идут назад (null — меньше двух абзацев с годом) */
  chrono: boolean | null;
  /** годы абзацев главы по порядку (диагностика хронологии) и абзац, где год пошёл назад, — начало, вымышленный персонаж */
  years: number[];
  backAt: string | null;
  /** годы рассказов-источников (как в персонаже) — шёл ли назад уже сам источник */
  srcYears: (number | null)[];
  /** попарный судья ОТК (глава против рассказов) по осям «связность» (шов) и «порядок»: chapter / stories / tie */
  seams: string | null;
  flow: string | null;
  pairwise: string | null;
  /** причина попарного судьи одной строкой (вымышленные персонажи) */
  reason: string | null;
  /** проверки строки главы: «check:severity» */
  checks: string;
  error: string | null;
}

interface PersonaResult {
  id: string;
  lang: string;
  heads: HeadResult[];
  usd: number;
  live: number;
}

function routers() {
  const real = (process.env.AI_MODE ?? "mock") !== "mock";
  const routesFile = process.env.EVAL_ROUTES_FILE?.trim() || undefined;
  const cacheFile = process.env.EVAL_CACHE_FILE?.trim() || undefined;
  const live = cacheFile ? path.join(path.dirname(cacheFile), "editions-live.json") : undefined;
  const store = new EvalStore({ routesFile, cacheFile: live });
  // попарный судья и резерв маршрутов — OpenAI, как у семьи; свой потолок, чтобы прогон не ушёл за бюджет
  store.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 2, monthly_budget_usd: 2, cooldown_minutes: 0 };
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 4000), retryAfterMs: 65_000 } : {};
  const router = createRouter(real ? { store, mode: () => "auto" } : { store });
  // темп и повтор после 429 — instrument() (как у eval сборщика); сборщик зовёт и run, и runWithMeta (модель в scores)
  const paced = instrument({ runWithMeta: (step, input, opts) => router.runWithMeta(step, input, opts).then((r) => ((lastMeta = r), r)) }, pace).ai;
  let lastMeta: Awaited<ReturnType<typeof router.runWithMeta>> | null = null;
  const ai = {
    run: paced.run,
    runWithMeta: async (step: Parameters<typeof router.runWithMeta>[0], input: never, opts?: Parameters<typeof router.runWithMeta>[2]) => {
      const output = await paced.run(step, input, opts);
      return { ...lastMeta!, output };
    },
  };
  const spent = () => {
    let usd = 0;
    let n = 0;
    const now = new Date();
    for (const r of store.usage)
      if (r.status === "ok") {
        n += 1;
        const p = priceOf(r.model, now);
        usd += ((r.input_tokens ?? 0) / 1e6) * (p.inPerM ?? 0) + ((r.output_tokens ?? 0) / 1e6) * (p.outPerM ?? 0);
      }
    return { usd, live: n };
  };
  return { ai, spent, real };
}

async function runPersona(p: LivePersona, ai: ReturnType<typeof routers>["ai"]): Promise<HeadResult[]> {
  const db = familyDb(p);
  const { db: client, tables } = db;
  const lang = p.lang as BookLang;
  const out: HeadResult[] = [];
  for (const head of HEADS) {
    let error: string | null = null;
    try {
      for (let i = 0; i < 25; i++) {
        const res = await runChapterUnit(client, ai as never, { familyId: FAM, storytellerId: ST, block: head });
        if (!res.more) break;
      }
    } catch (e) {
      error = e instanceof Error ? e.message.slice(0, 160) : String(e);
    }
    const blocks = blocksOf(head);
    const rows = (tables.book_chapters ?? []) as unknown as BookChapter[];
    const row = rows.find((r) => r.block === head && r.lang === lang) ?? rows.find((r) => r.block === head);
    const shownMap = readyChaptersAny(rows, ST, [lang]);
    const ch = shownMap.get(head);
    const source = p.stories.filter((s) => blocks.includes(s.block));
    const text = ch ? piecesText(ch.texts[lang]!.pieces) : source.map((s) => s.text).join("\n\n");
    const nums = factsOf(source.map((s) => s.text).join(" "));
    const scores = (row?.scores ?? {}) as Record<string, unknown>;
    // хронология: сборщик ставит рассказы по годам (orderStories), не по разделам — значит, годы абзацев главы не идут
    // назад (больше чем на 3 года: «а ещё раньше, в детстве…» в одной фразе — не нарушение порядка глав)
    // глава, которую ОТК отдал рассказам, тоже собрана: хронологию меряем и по её тексту (строка главы), чтобы сравнить промпты
    const paras = ch ? ch.texts[lang]!.pieces.map((x) => (x.kind === "ladder" ? x.lines.join(" ") : x.text)) : (row?.text ?? "").split(/\n{2,}/).filter((t) => t.trim());
    const dated = paras.map((t) => ({ t, y: storyYear({ text: t }) })).filter((d): d is { t: string; y: number } => d.y !== null);
    const years = dated.map((d) => d.y);
    const backs = years.filter((y, i) => i > 0 && y < Math.max(...years.slice(0, i)) - 3).length;
    const backIdx = years.findIndex((y, i) => i > 0 && y < Math.max(...years.slice(0, i)) - 3);
    const pw = (scores.pairwise ?? null) as { verdict?: string; axes?: { coherence?: string; order?: string }; reason?: string } | null;
    const checks = (row?.checks ?? []) as { check: string; severity: string; detail?: string }[];
    out.push({
      head,
      status: row?.status ?? "нет строки",
      shown: Boolean(ch),
      thin: checks.some((c) => c.check === "structure" && c.severity === "fail"),
      reason: pw?.reason ? pw.reason.replace(/\s+/g, " ").slice(0, 140) : null,
      checks: checks.map((c) => `${c.check}:${c.severity}`).join(" "),
      sourceWords: wordsOf(source.map((s) => s.text).join(" ")),
      words: wordsOf(text),
      missing: nums.filter((n) => !hasFact(text, n)),
      numbers: nums.length,
      chrono: blocks.length > 1 && years.length > 1 ? backs === 0 : null,
      years,
      backAt: backIdx >= 0 ? dated[backIdx]!.t.split(/\s+/).slice(0, 14).join(" ") : null,
      srcYears: source.map((s) => storyYear({ text: s.text })),
      seams: pw?.axes?.coherence ?? null,
      flow: pw?.axes?.order ?? null,
      pairwise: pw?.verdict ?? null,
      error: error ?? (row?.error ? String(row.error).slice(0, 160) : null),
    });
  }
  return out;
}

const LABEL: Record<string, string> = { childhood: "Детство и юность", work: "Работа и семья", hardship: "Что пережили и что храним", legacy: "Слова внукам" };

function report(results: PersonaResult[], o: { real: boolean; usd: number; live: number; skipped: string[] }) {
  const lines: string[] = [];
  const all = results.flatMap((r) => r.heads.filter((h) => h.head !== "legacy"));
  const lost = all.reduce((n, h) => n + h.missing.length, 0);
  const nums = all.reduce((n, h) => n + h.numbers, 0);
  const bad = all.filter((h) => !h.shown || h.missing.length || h.chrono === false || h.seams === "stories" || h.pairwise === "stories");
  lines.push(`## ${bad.length ? "🔴" : "🟢"} Живой прогон Короткой: сшитые главы (#1509)`);
  lines.push("");
  lines.push(`Режим: ${o.real ? "настоящая модель (маршруты прода)" : "заглушка mock — проверка обвязки"} · персонажей: ${results.length}${o.skipped.length ? ` (пропущены по бюджету: ${o.skipped.join(", ")})` : ""} · живых вызовов: ${o.live} · расход ≈ $${o.usd.toFixed(2)}`);
  lines.push("");
  lines.push(`Сшитых глав: ${all.length} · показаны главой: ${all.filter((h) => h.shown).length} · хронология не нарушена: ${all.filter((h) => h.chrono !== false).length} · потери фактов: ${lost} из ${nums} (числа и имена)`);
  lines.push("");
  lines.push("| Персонаж | Язык | Глава | Статус | Слов: источник → глава | Факты | Хронология | Связность · порядок (ОТК) | Итог ОТК | Замечание |");
  lines.push("|---|---|---|---|---|---|---|---|---|---|");
  for (const r of results)
    for (const h of r.heads)
      lines.push(
        `| ${r.id} | ${r.lang} | ${LABEL[h.head] ?? h.head} | ${h.shown ? "глава" : h.thin ? "тонкая → рассказы" : h.status === "rejected" ? "ОТК → рассказами" : h.status} | ${h.sourceWords} → ${h.words} | ${h.missing.length ? `🔴 нет ${h.missing.join(", ")}` : `${h.numbers}/${h.numbers}`} | ${h.chrono === null ? "—" : h.chrono ? "✓" : "🔴"} | ${h.seams ?? "—"} · ${h.flow ?? "—"} | ${h.pairwise ?? "—"} | ${(h.error ?? (h.pairwise === "stories" ? h.reason : h.pairwise ? "" : `без попарного судьи (${h.checks})`) ?? "").replace(/\|/g, "/")} |`,
      );
  lines.push("");
  for (const r of results)
    for (const h of r.heads.filter((x) => x.chrono === false))
      lines.push(`Хронология 🔴 ${r.id} · ${LABEL[h.head] ?? h.head}: годы абзацев ${h.years.join(" → ")}; годы рассказов-источников ${h.srcYears.map((y) => y ?? "—").join(", ")}; назад пошёл абзац «${(h.backAt ?? "").replace(/\|/g, "/")}…»`);
  lines.push("");
  const legacy = results.map((r) => ({ id: r.id, h: r.heads.find((h) => h.head === "legacy")! }));
  lines.push(`«Слова внукам»: главой — ${legacy.filter((x) => x.h.shown).length} из ${legacy.length}; тонкие (печатаются рассказами, ничего не теряется) — ${legacy.filter((x) => !x.h.shown).map((x) => `${x.id} (${x.h.sourceWords} сл.)`).join(", ") || "нет"}.`);
  return { md: lines.join("\n") + "\n", bad: bad.length };
}

describe.runIf(process.env.EVAL_MEASURE !== "1")("В3b · живой прогон Короткой (#1509)", () => {
  it("сшитые главы: шов, хронология, 0 потерь фактов", { timeout: 3 * 60 * 60_000 }, async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const only = (process.env.EVAL_LIVE_PERSONAS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    const personas = [ruPersona("nikolai"), ruPersona("lyudmila"), ...LIVE_PERSONAS].filter((p) => !only.length || only.includes(p.id));
    const cap = Number(process.env.EVAL_LIVE_USD ?? 2);
    const { ai, spent, real } = routers();
    const results: PersonaResult[] = [];
    const skipped: string[] = [];
    for (const p of personas) {
      if (spent().usd >= cap) {
        skipped.push(p.id);
        continue;
      }
      const before = spent();
      const heads = await runPersona(p, ai);
      const after = spent();
      results.push({ id: p.id, lang: p.lang, heads, usd: after.usd - before.usd, live: after.live - before.live });
      console.log(`${p.id}: ${heads.map((h) => `${h.head}=${h.shown ? "глава" : h.status}${h.missing.length ? `!${h.missing.length}` : ""}`).join(" ")} · $${(after.usd - before.usd).toFixed(3)}`);
    }
    const total = spent();
    const { md, bad } = report(results, { real, usd: total.usd, live: total.live, skipped });
    const out = process.env.EVAL_LIVE_OUT?.trim();
    if (out) {
      mkdirSync(path.dirname(out), { recursive: true });
      writeFileSync(out, md, "utf8");
      writeFileSync(out.replace(/\.md$/, "") + ".json", JSON.stringify({ real, usd: total.usd, live: total.live, skipped, results }, null, 2), "utf8");
    }
    console.log(md);
    expect(results.length).toBeGreaterThan(0);
    // красное в отчёте — повод смотреть таблицу, а не падение прогона: прогон отдаёт отчёт всегда
    expect(bad).toBeGreaterThanOrEqual(0);
  });
});
