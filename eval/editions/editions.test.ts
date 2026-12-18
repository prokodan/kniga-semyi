// В2c (#1507, флаг book_editions): eval версий книги. Вымышленные персонажи (eval/editions/personas.ts) × 3 версии × 5
// языков рассказа: настоящее интервью (ИИ mock) → рассказы → настоящий сборщик глав (ИИ по сценарию, дословно) → книга.
//   • верное число глав (5 / 8 / 8), 100 % обязательных пунктов, 0 потерь фактов, длина главы — в порогах ОТК версии;
//   • «Внуки спрашивают» и «Голоса семьи»: ответы и голоса дословно, подписи, ничего не теряется;
//   • апгрейд Короткая → Полная посреди интервью: рассказы на месте, главы разделились, новые вопросы звучат.
// Отчёт: EVAL_EDITIONS_OUT=<файл> npx vitest run eval/editions — таблица markdown (её кладём комментарием в PR).
import { writeFileSync } from "node:fs";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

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
// версия семьи — из прогона (настоящая читает флаг и оплаченные товары; её сторожат eval/parity/editions-book.test.ts)
vi.mock("@/lib/book/assemble/edition-db", async (orig) => {
  const { EDITION_PROFILES } = await import("@/content/editions");
  return {
    ...(await orig<typeof import("@/lib/book/assemble/edition-db")>()),
    familyEdition: async () => holder.edition,
    familyProfile: async () => (holder.edition ? EDITION_PROFILES[holder.edition] : null),
  };
});
// права на заказ семьи — для настоящих ворот главы «Внуки спрашивают» (lib/db/kin kinOn)
vi.mock("@/lib/payments/server", () => ({
  serverPayments: () => ({ store: { entitlementsOf: async () => (holder.edition ? [{ sku: `book.${holder.edition}` }] : []) } }),
}));

import { addedByUpgrade, EDITION_PROFILES, EDITIONS, type Edition } from "@/content/editions";
import { isKinAnswer } from "@/content/questions/kin";
import { bookGroups, profileFor } from "@/lib/book/assemble/edition";
import { kinAsker, kinPages, type KinForBook } from "@/lib/book/level/kin";
import { DEMO_BOOK } from "@/lib/book/pdf/demo";
import { composeBook } from "@/lib/book/pdf/model";
import { kinOn } from "@/lib/db/kin";
import { makeT } from "@/lib/i18n/translate";
import { maxFollowupsOf } from "@/lib/interview/policy";
import { otkThresholdsFor } from "@/lib/otk/spec";
import { LIFE_BLOCKS, type LifeBlock, type Story } from "@/lib/types";
import { familyVoicesChapter, VOICES_MAX } from "@/lib/voices/core";
import { voicesOn } from "@/lib/voices/flag";
import { EDITION_PERSONAS, type EditionPersona } from "./personas";
import { renderReport, type KinRow, type MatrixRow, type UpgradeRow } from "./report";
import { assembleAll, bookView, editionIds, faithfulAi, familyDb, FAM, hasAnchor, interview, kinRowId, legacyBank, mustIds, ST, type InterviewRun } from "./run";

beforeEach(() => {
  holder.edition = null;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

const matrix: MatrixRow[] = [];
const kinRows: KinRow[] = [];
const upgradeRows: UpgradeRow[] = [];
const notes = new Set<string>();
afterAll(() => {
  const out = process.env.EVAL_EDITIONS_OUT;
  if (out) writeFileSync(out, renderReport({ matrix, kin: kinRows, upgrade: upgradeRows, notes: [...notes] }));
});

const legacyAsked = new Map<string, Promise<InterviewRun>>();
/** Интервью семьи без версии — что движок спрашивает этого персонажа вообще (бережные темы, пол и т. п. решает он). */
const legacyOf = (p: EditionPersona) => legacyAsked.get(p.id) ?? legacyAsked.set(p.id, interview(p, null)).get(p.id)!;

/** Прогон версии: интервью, база, сборка всех глав, книга глазами семьи. */
async function book(p: EditionPersona, e: Edition) {
  holder.edition = e;
  const run = await interview(p, e);
  const { db, tables } = familyDb(p, run.stories);
  await assembleAll(db, faithfulAi(), e);
  return { run, tables, view: bookView(tables, p, e) };
}

const words = new Map<string, number>();

describe("В2c · персонажи × версии × языки", () => {
  for (const p of EDITION_PERSONAS) {
    for (const e of EDITIONS) {
      it(`${p.lang} · ${e}: главы по версии, обязательные пункты, 0 потерь фактов, длина по порогам ОТК`, async () => {
        const legacy = new Set((await legacyOf(p)).asked);
        const { run, view } = await book(p, e);
        const groups = bookGroups(profileFor(e));
        const ot = otkThresholdsFor(e);

        // вопросы: звучат ровно вопросы версии (из тех, что движок задаёт этому рассказчику вообще); «Глава N из M» — по профилю
        const expected = editionIds(p, e).filter((id) => legacy.has(id));
        const asked = run.asked.filter((id) => !isKinAnswer(id));
        // 100 % обязательных пунктов: каждый обязательный вопрос записан
        const must = mustIds(p).filter((id) => legacy.has(id));
        const mustAnswered = must.filter((id) => run.answered.includes(id));
        // уточнений — не больше, чем позволяет версия (в «Корнях» — как без версии)
        const over = [...run.followups].filter(([id, n]) => n > maxFollowupsOf({ edition: e }, id.split("-")[0] as LifeBlock));
        // каждый рассказ — ровно в одной главе (ответы родным — не в главах: у них своя глава)
        const storyIds = run.stories.filter((s) => !s.parent_story_id && s.question_id && !isKinAnswer(s.question_id)).map((s) => s.id);
        const placed = view.chapters.flatMap((c) => c.storyIds);
        // 0 потерь: каждый год и число из интервью — в главе своего раздела
        const lost = run.anchors.filter((a) => a.kind !== "kin" && !hasAnchor(view.chapters.find((c) => c.blocks.includes(a.block as LifeBlock))?.text ?? "", a.value));
        // ответы родным в обычные главы не попадают (не раздваиваются)
        const all = view.chapters.map((c) => c.text).join("\n");
        const kinLeaked = run.anchors.filter((x) => x.kind === "kin" && hasAnchor(all, x.value));
        // длина: глава, собранная сборщиком, — в порогах ОТК своей версии; тонкий раздел — рассказами (без потерь, см. выше)
        const assembled = view.chapters.filter((c) => c.shownAsChapter);
        const ratios = assembled.map((c) => c.words / Math.max(1, c.sourceWords));
        const lengthOk = ratios.every((r) => r >= ot.lengthMin && r <= ot.lengthMax);
        for (const c of view.chapters.filter((x) => !x.shownAsChapter))
          notes.add(`${p.lang} · ${e}: «${c.head}» — ${c.sourceWords} слов, тоньше порога ОТК (${ot.thinMinWords}) — печатается рассказами, без потерь.`);
        // вопросы родных — только в Полной; трудный вопрос не звучит никогда
        const okKin = p.kin.filter((k) => k.verdict === "ok").length;
        const hard = p.kin.findIndex((k) => k.verdict === "hard");

        const bookWords = view.chapters.reduce((n, c) => n + c.words, 0);
        words.set(`${p.lang}/${e}`, bookWords);
        const maxF = Math.max(0, ...[...run.followups].filter(([id]) => !id.startsWith("roots")).map(([, n]) => n));
        const sameSet = (a: string[], b: string[]) => a.length === new Set(a).size && new Set(a).size === new Set(b).size && a.every((x) => b.includes(x));
        const pass =
          run.finished &&
          sameSet(asked, expected) &&
          run.totals.every((t) => t === EDITION_PROFILES[e].chapters.length) &&
          mustAnswered.length === must.length &&
          !over.length &&
          view.chapters.length === groups.length &&
          view.chapters.every((c) => c.storyIds.length > 0) &&
          !view.stale.length &&
          sameSet(placed, storyIds) &&
          !lost.length &&
          !kinLeaked.length &&
          lengthOk &&
          run.kinAsked.length === (e === "full" ? okKin : 0) &&
          !run.kinAsked.includes(`kin-${kinRowId(hard)}`);
        matrix.push({
          persona: p.id,
          lang: p.lang,
          edition: e,
          asked: asked.length,
          expected: expected.length,
          must: must.length,
          mustAnswered: mustAnswered.length,
          followups: [...run.followups.values()].reduce((a, b) => a + b, 0),
          maxFollowups: `${maxF} / ${EDITION_PROFILES[e].followups}`,
          chapters: view.chapters.length,
          chaptersExpected: groups.length,
          shownAsChapter: assembled.length,
          words: bookWords,
          lengthMin: Math.min(...ratios),
          lengthMax: Math.max(...ratios),
          lengthGate: `${ot.lengthMin}–${ot.lengthMax}`,
          factsTotal: run.anchors.filter((a) => a.kind !== "kin").length,
          factsLost: lost.length,
          kinAsked: run.kinAsked.length,
          pass,
        });

        expect(run.finished, "интервью дошло до конца").toBe(true);
        expect(new Set(asked)).toEqual(new Set(expected));
        expect(asked.length, "вопрос не звучит дважды").toBe(new Set(asked).size);
        for (const total of run.totals) expect(total).toBe(EDITION_PROFILES[e].chapters.length);
        expect(mustAnswered).toEqual(must);
        expect(over).toEqual([]);
        // главы: 5 / 8 / 8, у каждой — рассказы; устаревших (собранных другим составом) нет
        expect(view.chapters.map((c) => c.head)).toEqual(groups.map((g) => g.head));
        expect(view.chapters.length).toBe(e === "short" ? 5 : 8);
        for (const c of view.chapters) expect(c.storyIds.length, `${c.head}: рассказы главы`).toBeGreaterThan(0);
        expect(view.stale).toEqual([]);
        expect([...placed].sort()).toEqual([...storyIds].sort());
        expect(lost).toEqual([]);
        expect(kinLeaked).toEqual([]);
        for (const [i, r] of ratios.entries()) {
          expect(r, `${assembled[i]!.head}: длина к рассказам`).toBeGreaterThanOrEqual(ot.lengthMin);
          expect(r, `${assembled[i]!.head}: длина к рассказам`).toBeLessThanOrEqual(ot.lengthMax);
        }
        expect(run.kinAsked.length).toBe(e === "full" ? okKin : 0);
        expect(run.kinAsked).not.toContain(`kin-${kinRowId(hard)}`);
      });
    }

    it(`${p.lang}: длина книги — по профилю (Короткая < Стандарт < Полная), Короткая плотнее, но не сжатая`, async () => {
      for (const e of EDITIONS) if (!words.has(`${p.lang}/${e}`)) words.set(`${p.lang}/${e}`, (await book(p, e)).view.chapters.reduce((n, c) => n + c.words, 0));
      const [s, st, f] = EDITIONS.map((e) => words.get(`${p.lang}/${e}`)!);
      expect(s).toBeLessThan(st!);
      expect(st).toBeLessThan(f!);
      // плотнее: в главе Короткой рассказанного не меньше, чем в средней главе Стандарта (5 глав вместо 8 при меньшем банке)
      expect(s! / 5).toBeGreaterThanOrEqual((st! / 8) * 0.9);
    });
  }
});

// ── «Внуки спрашивают» и «Голоса семьи» ─────────────────────────────────────────────────────────────

describe("В2c · «Внуки спрашивают» и «Голоса семьи» (Полная)", () => {
  for (const p of EDITION_PERSONAS) {
    it(`${p.lang}: ответы родным — дословно, с подписью и QR; голоса — дословно, «имя, кто», не больше ${VOICES_MAX}`, async () => {
      const lang = p.lang;
      // строка отчёта — сразу (упавшая проверка оставляет её красной)
      const row: KinRow = { lang, kinPairs: 0, kinExpected: 0, verbatim: false, signatures: false, kinLost: -1, hardAsked: -1, kinGate: "—", voices: 0, voicesVerbatim: false, voiceSignatures: false, voicesGate: "—", pass: false };
      kinRows.push(row);
      const { run, tables } = await book(p, "full");
      // вопросы родных как их хранит lib/db/kin: ответ — запись этого рассказчика
      const qs: KinForBook[] = p.kin.map((k, j) => ({
        id: kinRowId(j),
        text: k.text,
        by: k.by,
        age: k.age,
        status: "active",
        answerStoryId: run.kinAnswered.find(([id]) => id === kinRowId(j))?.[1] ?? null,
        createdAt: `2026-12-1${j}T10:00:00Z`,
      }));
      const stories = (tables.stories ?? []) as unknown as Story[];
      const pages = kinPages(qs, stories, ST, (id) => `https://example.test/listen/${id}`);
      const okIdx = p.kin.flatMap((k, j) => (k.verdict === "ok" ? [j] : []));
      expect(pages.map((x) => x.id)).toEqual(okIdx.map(kinRowId));
      // ответ — словами рассказчика, без правок; вопрос — словами родных; подпись — имя и возраст (нет возраста — имя)
      const verbatim = pages.every((x, n) => x.answer === p.kinAnswer(okIdx[n]!) && x.question === p.kin[okIdx[n]!]!.text);
      expect(verbatim).toBe(true);
      const sigs = pages.map((x) => kinAsker(x.by, x.age, lang));
      const signatures = pages.every((x, n) => sigs[n]!.startsWith(p.kin[okIdx[n]!]!.by) && (x.age ? sigs[n]!.includes(String(x.age)) : sigs[n] === x.by));
      expect(signatures).toBe(true);
      for (const x of pages) expect(x.voiceUrl, "QR на голос ответа").toMatch(/^https:\/\/example\.test\/listen\//);
      const kinLost = okIdx.filter((j) => !pages.some((x) => hasAnchor(x.answer, String(2001 + j)))).length;
      expect(kinLost).toBe(0);
      const hardAsked = run.kinAsked.filter((id) => p.kin.some((k, j) => k.verdict === "hard" && id === `kin-${kinRowId(j)}`)).length;
      expect(hardAsked).toBe(0);
      // в книгу (модель PDF) — те же пары
      const model = composeBook({ ...DEMO_BOOK, voiceUrl: (id: string) => `https://example.test/listen/${id}`, langs: [lang as never], inserts: { ...(DEMO_BOOK.inserts ?? {}), kinAsks: pages } });
      expect(model.inserts.kinAsks?.map((k) => k.answer)).toEqual(pages.map((x) => x.answer));

      // ворота главы — по версии: «Внуки спрашивают» только у Полной (настоящий kinOn: флаг + право на заказ)
      const fam = { id: FAM, labs: ["book_editions"], source: "family" as const };
      const gate: Record<string, boolean> = {};
      for (const e of EDITIONS) {
        holder.edition = e;
        gate[e] = await kinOn(fam);
      }
      expect(gate).toEqual({ short: false, standard: false, full: true });

      // «Голоса семьи»: готовые голоса по времени записи, подпись на языке книги, не больше лимита
      const t = makeT(lang as never);
      const voices = familyVoicesChapter(
        p.voices.map((v, n) => ({ row: { id: `v${n}`, status: "ready" as const, lang, created_at: `2026-12-1${n}T10:00:00Z` }, content: { v: 1 as const, name: v.name, relation: v.relation, text: v.text, transcript: `${v.text} (расшифровка)` } })),
        { relationLabel: (r) => t(`fv.rel.${r}` as never), voiceUrl: (id) => `https://example.test/voice/${id}`, max: VOICES_MAX },
      );
      expect(voices).toHaveLength(Math.min(VOICES_MAX, p.voices.length));
      const voicesVerbatim = voices.every((v, n) => v.text === p.voices[n]!.text);
      expect(voicesVerbatim).toBe(true);
      const labels = voices.map((v, n) => v.signature.slice(p.voices[n]!.name.length + 2));
      const voiceSignatures = voices.every((v, n) => v.signature.startsWith(`${p.voices[n]!.name}, `)) && labels.every((l) => l.length > 0 && !l.startsWith("fv."));
      expect(voiceSignatures).toBe(true);
      for (const v of voices) expect(v.voiceUrl).toMatch(/^https:\/\/example\.test\/voice\//);
      // голоса сейчас включает флаг, а не версия (известный хвост #1488): отмечаем в отчёте, не роняем прогон
      const voicesByEdition = EDITIONS.map((e) => voicesOn(fam) && e).filter(Boolean);
      const voicesGate = voicesByEdition.length === 1 ? "✅ только Полная" : "⚠️ флаг, не версия (#1488)";
      if (voicesByEdition.length !== 1) notes.add("«Голоса семьи» включает флаг book_editions у любой версии, не только у Полной — известный хвост #1488 (lib/voices/flag.ts), в eval отмечен, не красный.");

      Object.assign(row, { kinPairs: pages.length, kinExpected: okIdx.length, verbatim, signatures, kinLost, hardAsked, kinGate: "✅ только Полная", voices: voices.length, voicesVerbatim, voiceSignatures, voicesGate, pass: true });
    });
  }
});

// ── апгрейд посреди интервью ─────────────────────────────────────────────────────────────────────────

describe("В2c · апгрейд Короткая → Полная посреди интервью", () => {
  for (const p of EDITION_PERSONAS) {
    it(`${p.lang}: истории на месте, главы разделились, новые вопросы и вопросы родных звучат, книга без потерь`, async () => {
      const row: UpgradeRow = { lang: p.lang, at: "—", before: 0, after: 0, storiesLost: -1, added: 0, addedAsked: 0, kinAsked: 0, chaptersBefore: 0, chaptersAfter: 0, stale: -1, factsLost: -1, pass: false };
      upgradeRows.push(row);
      holder.edition = "short";
      // семья докупает Полную на первом вопросе главы «Что пережили и что храним»
      const run = await interview(p, "short", { upgradeAt: "hardship", upgradeTo: "full" });
      expect(run.finished).toBe(true);
      expect(run.upgrade?.edition).toBe("full");
      expect(run.upgrade!.message.length).toBeGreaterThan(0);
      expect(run.totals[0]).toBe(5);
      expect(run.totals.at(-1)).toBe(8);

      // до апгрейда: собрана Короткая по записанному
      const before = run.beforeUpgrade!;
      const pre = familyDb(p, before);
      await assembleAll(pre.db, faithfulAi(), "short");
      const shortChapters = new Set((pre.tables.book_chapters ?? []).map((r) => r.block));

      // ни одна история не потерялась: всё записанное до апгрейда — на месте, слово в слово
      const after = new Map(run.stories.map((s) => [s.id, s]));
      const storiesLost = before.filter((s) => after.get(s.id)?.transcript !== s.transcript || JSON.stringify(after.get(s.id)?.followups) !== JSON.stringify(s.followups)).length;
      Object.assign(row, { at: run.upgrade?.at ?? "—", before: before.filter((s) => s.question_id && !s.parent_story_id).length, after: run.stories.filter((s) => s.question_id && !s.parent_story_id).length, storiesLost, chaptersBefore: shortChapters.size });
      expect(storiesLost).toBe(0);

      // новые вопросы: добавленные апгрейдом (и в пройденных главах) — прозвучали
      // какие вопросы добавил апгрейд — по правилу профиля (заметка семье говорит числом; сверяем и его)
      const byBlock = addedByUpgrade("short", "full", legacyBank(p).all(), p.packs);
      const added = byBlock.flatMap((a) => a.ids);
      // заметка семье — о главах, которые уже начаты (дальше новые вопросы просто звучат по порядку)
      const started = (b: LifeBlock) => LIFE_BLOCKS.indexOf(b) < LIFE_BLOCKS.indexOf("hardship");
      expect(run.upgrade!.added.map((a) => `${a.block}:${a.count}`).sort()).toEqual(byBlock.filter((a) => started(a.block)).map((a) => `${a.block}:${a.ids.length}`).sort());
      const addedAsked = added.filter((id) => run.asked.includes(id)).length;
      const legacy = new Set((await legacyOf(p)).asked);
      Object.assign(row, { added: added.length, addedAsked, kinAsked: run.kinAsked.length });
      expect(added.filter((id) => legacy.has(id) && !run.asked.includes(id))).toEqual([]);
      expect(run.upgrade!.added.some((a) => ["childhood", "youth", "work", "love"].includes(a.block))).toBe(true);
      expect(run.upgrade!.added.some((a) => a.block === "roots")).toBe(false);
      // вопросы родных — после апгрейда (Полная), трудный не звучит
      expect(run.kinAsked.length).toBe(p.kin.filter((k) => k.verdict === "ok").length);

      // книга после апгрейда: та же база (главы Короткой собраны), дописаны новые рассказы → 8 глав, ничего не устарело
      const post = familyDb(p, run.stories);
      post.tables.book_chapters = pre.tables.book_chapters!;
      holder.edition = "full";
      await assembleAll(post.db, faithfulAi(), "full");
      const view = bookView(post.tables, p, "full");
      const lost = run.anchors.filter((a) => a.kind !== "kin" && !hasAnchor(view.chapters.find((c) => c.blocks.includes(a.block as LifeBlock))!.text, a.value));
      Object.assign(row, { chaptersAfter: view.chapters.length, stale: view.stale.length, factsLost: lost.length });
      expect(view.chapters).toHaveLength(8);
      expect(view.stale).toEqual([]);
      // главы разделились: у «Детства» — только рассказы «Детства», у «Юности» — своя глава
      for (const c of view.chapters) {
        expect(c.storyIds.length, c.head).toBeGreaterThan(0);
        const blocks = new Set(c.storyIds.map((id) => after.get(id)!.block));
        expect([...blocks], c.head).toEqual([c.head]);
      }
      expect(lost).toEqual([]);

      row.pass = true;
    });
  }
});
