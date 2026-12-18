// В3b (#1505, флаг book_editions): замер для оценок стены оплаты — страницы PDF и минуты записи по версиям книги.
// Персонажи eval версий (eval/editions/personas.ts, вымышленные) проходят настоящее интервью (ИИ mock) по каждой версии,
// главы собирает настоящий сборщик (ИИ по сценарию, дословно), книгу печатает настоящий PDF (lib/book/pdf/render.ts):
//   • страницы — renderBook русской книги персонажа (обложка, оглавление, «Корни», главы версии, допы Полной: «Внуки
//     спрашивают» и «Голоса семьи»); книга на других языках — тот же объём слов, страниц ±;
//   • минуты записи — из длины ответов всех 5 языков: слова ответа и уточнений / темп речи + время на вопрос (прослушать
//     и собраться с мыслью) — коэффициенты ниже, одной строкой каждый.
// Запуск — вручную: `EVAL_MEASURE=1 npx vitest run -c eval/editions/vitest.live.config.ts` (ключи не нужны). Отчёт —
// EVAL_MEASURE_OUT=<файл .md>. Итог замера переносится руками в EDITION_ESTIMATES (content/editions.ts) — стена читает её.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");
const holder = vi.hoisted(() => ({ edition: null as null | "short" | "standard" | "full", settings: new Map<string, string>() }));
vi.mock("@/lib/db/staff", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/staff")>()),
  platformStore: () => ({
    getSetting: async (k: string) => holder.settings.get(k) ?? null,
    setSetting: async (k: string, v: string) => void holder.settings.set(k, v),
    setRegionDefault: async () => undefined,
  }),
}));
vi.mock("@/lib/book/assemble/edition-db", async (orig) => {
  const { EDITION_PROFILES } = await import("@/content/editions");
  return {
    ...(await orig<typeof import("@/lib/book/assemble/edition-db")>()),
    familyEdition: async () => holder.edition,
    familyProfile: async () => (holder.edition ? EDITION_PROFILES[holder.edition] : null),
  };
});

import { EDITION_PROFILES, EDITIONS, type Edition } from "@/content/editions";
import { isKinAnswer } from "@/content/questions/kin";
import { editionRows, foldBlock, hasMerged, mergedTitles, profileFor } from "@/lib/book/assemble/edition";
import { readyChaptersAny } from "@/lib/book/chapters";
import { kinPages, type KinForBook } from "@/lib/book/level/kin";
import type { BookStory, SectionInput } from "@/lib/book/pdf/model";
import { renderBook } from "@/lib/book/pdf/render";
import type { BookChapter, LifeBlock, Story } from "@/lib/types";
import { EDITION_PERSONAS, type EditionPersona } from "./personas";
import { assembleAll, faithfulAi, familyDb, interview, kinRowId, ST, storyText } from "./run";

/** Темп речи пожилого рассказчика, слов в минуту (корейский и казахский — слова длиннее, темп ниже). */
const WPM: Record<string, number> = { ru: 110, uk: 110, en: 130, kk: 95, ko: 95 };
/** Прослушать основной вопрос и собраться с мыслью, мин */
const MIN_PER_QUESTION = 0.5;
/** Прослушать уточнение, мин */
const MIN_PER_FOLLOWUP = 0.25;

const wordsOf = (t: string) => t.split(/\s+/).filter(Boolean).length;

interface Measure {
  edition: Edition;
  lang: string;
  questions: number;
  followups: number;
  words: number;
  minutes: number;
  pages: number | null;
}

async function measure(p: EditionPersona, e: Edition, withPdf: boolean): Promise<Measure> {
  holder.edition = e;
  const run = await interview(p, e);
  const main = run.stories.filter((s) => !s.parent_story_id && s.question_id);
  const words = main.reduce((n, s) => n + wordsOf(storyText(s)), 0);
  const followups = [...run.followups.values()].reduce((n, x) => n + x, 0);
  const minutes = words / (WPM[p.lang] ?? 110) + main.length * MIN_PER_QUESTION + followups * MIN_PER_FOLLOWUP;
  let pages: number | null = null;
  if (withPdf) {
    const { db, tables } = familyDb(p, run.stories);
    await assembleAll(db, faithfulAi(), e);
    const rows = (tables.book_chapters ?? []) as unknown as BookChapter[];
    const shown = readyChaptersAny(editionRows(rows, profileFor(e)), ST, ["ru"]);
    const voiceUrl = (id: string) => `https://example.test/listen/${id}`;
    const sections: SectionInput[] = [...shown.values()].map((ch) => ({ block: ch.block as LifeBlock, texts: ch.texts as SectionInput["texts"], storyOrder: ch.storyOrder, voiceUrl: voiceUrl(ch.block) }));
    const stories: BookStory[] = ((tables.stories ?? []) as unknown as Story[])
      .filter((s) => !isKinAnswer(s.question_id) && s.status === "ready")
      .map((s) => foldBlock(EDITION_PROFILES[e], s))
      .map((s) => ({ id: s.id, block: s.block, title: s.title, title_ko: null, quote: "", quote_ko: null, text_ru: s.text_ru, text_ko: null, sort_order: null, created_at: s.created_at, status: "ready", parent_story_id: null }));
    const full = EDITION_PROFILES[e].newChapters.includes("grandkids_ask");
    const kin: KinForBook[] = full
      ? p.kin.map((k, j) => ({ id: kinRowId(j), text: k.text, by: k.by, age: k.age, status: "active", answerStoryId: run.kinAnswered.find(([id]) => id === kinRowId(j))?.[1] ?? null, createdAt: `2026-12-1${j}T10:00:00Z` }))
      : [];
    const kinAsks = kinPages(kin, (tables.stories ?? []) as unknown as Story[], ST, voiceUrl);
    const voices = EDITION_PROFILES[e].newChapters.includes("family_voices")
      ? { title: "Голоса семьи", lead: "", qrLabel: "Голос", voices: p.voices.slice(0, 3).map((v, n) => ({ id: `v${n}`, text: v.text, signature: `${v.name}, ${v.relation}`, voiceUrl: voiceUrl(`v${n}`) })) }
      : null;
    const book = await renderBook({
      title: "Книга семьи",
      storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1930, death_year: null, birth_place: null },
      photo: null,
      stories,
      voiceUrl,
      gender: p.gender === "f" ? "f" : "m",
      langs: ["ru"],
      sections,
      // как lib/book/build.ts: рассказы вошедших разделов — в главе «головы», названия объединённых глав версии
      ...(hasMerged(EDITION_PROFILES[e]) ? { chapterTitles: mergedTitles(EDITION_PROFILES[e]) } : {}),
      inserts: { words: [], behest: null, ...(kinAsks.length ? { kinAsks } : {}), ...(voices ? { familyVoices: voices } : {}) },
    } as never);
    pages = book.pageCount;
    if (process.env.EVAL_MEASURE_DEBUG) console.log(e, { sections: sections.length, rendered: book.sections, chapters: book.chapters, stories: book.stories, statuses: rows.filter((r) => r.lang === "ru").map((r) => `${r.block}:${r.status}`).join(" ") });
  }
  return { edition: e, lang: p.lang, questions: main.length, followups, words, minutes, pages };
}

const ru = (x: number, d = 0) => x.toFixed(d).replace(".", ",");

describe.runIf(process.env.EVAL_MEASURE === "1")("В3b · замер страниц и минут по версиям (#1505)", () => {
  it("страницы PDF и минуты записи персонажей eval", { timeout: 30 * 60_000 }, async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const out: Measure[] = [];
    for (const e of EDITIONS) for (const p of EDITION_PERSONAS) out.push(await measure(p, e, p.lang === "ru"));
    const lines = [
      "| Версия | Язык | Вопросов | Уточнений | Слов в ответах | Минут записи | Страниц PDF (ru) |",
      "|---|---|---|---|---|---|---|",
      ...out.map((m) => `| ${m.edition} | ${m.lang} | ${m.questions} | ${m.followups} | ${m.words} | ${ru(m.minutes)} | ${m.pages ?? "—"} |`),
      "",
      "| Версия | Минут: мин–макс по языкам | Страниц PDF |",
      "|---|---|---|",
      ...EDITIONS.map((e) => {
        const ms = out.filter((m) => m.edition === e);
        const mins = ms.map((m) => m.minutes);
        return `| ${e} | ${ru(Math.min(...mins))}–${ru(Math.max(...mins))} | ${ms.find((m) => m.pages !== null)?.pages ?? "—"} |`;
      }),
    ];
    const md = lines.join("\n") + "\n";
    console.log(md);
    const file = process.env.EVAL_MEASURE_OUT?.trim();
    if (file) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, md, "utf8");
    }
    expect(out.length).toBe(EDITIONS.length * EDITION_PERSONAS.length);
  });
});
