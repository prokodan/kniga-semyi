// А3-6: область voice — контрактный тест «память = Kysely (PGlite)» для VoiceStore (настройки, фразы и захват синтеза, библиотека,
// слова семьи, замер) и особенности пути SQL: захват одним запросом, jsonb только через json(), NULL в audio, колонки stages
// до миграции, файлы через порт ObjectStore, мелкие чтения. Все миграции прогоняются в PGlite (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { json, type Db } from "@/lib/db/sql/core";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryVoiceStore, type ClipRow, type LibraryRow, type VoiceStore, type WordRow } from "@/lib/voice/store";
import { SqlVoiceReads, SqlVoiceStore } from "./sql";

vi.mock("server-only", () => ({}));
const files = new MemoryObjectStore();
vi.mock("../storage/server", () => ({ objectStore: () => files, objectStoreOrNull: () => files }));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clip = (o: Partial<ClipRow> = {}): ClipRow => ({ hash: randomUUID().replace(/-/g, ""), kind: "library", text: "Привет", synth_text: "Привет", voice: "Kore", style: "warm", model: "m1", take: 0, status: "pending", ...o });
const lib = (o: Partial<LibraryRow> = {}): LibraryRow => ({ text_key: randomUUID(), spec_key: "spec-a", text: "Фраза", kind: "question", ref: null, takes: ["h1"], round: 1, chosen: null, ...o });
const word = (familyId: string, key: string, o: Partial<WordRow> = {}): WordRow => ({ family_id: familyId, word: key, word_key: key, lang: "ru", say: key, source: "rule", ...o });

type World = { store: VoiceStore; family(words?: { kind: "person" | "place" | "word"; name: string }[]): Promise<string> };

function contract(name: string, make: () => World) {
  describe(`VoiceStore: ${name}`, () => {
    let w: World;
    let s: VoiceStore;
    beforeEach(() => {
      w = make();
      s = w.store;
    });

    it("настройки: нет → null; запись и перезапись (значение любой формы)", async () => {
      const k = `k-${randomUUID()}`;
      expect(await s.getSetting(k)).toBeNull();
      await s.setSetting(k, { voice: "Kore", speed: 1.1 });
      expect(await s.getSetting(k)).toEqual({ voice: "Kore", speed: 1.1 });
      await s.setSetting(k, ["a", "b"]);
      expect(await s.getSetting(k)).toEqual(["a", "b"]);
      await s.setSetting(k, 0);
      expect(await s.getSetting(k)).toBe(0);
    });

    it("Г2 проверка дубля: нет итога — нет в ответе; запись и чтение отдельно от getClips", async () => {
      const c = clip();
      await s.claimClip(c, 60_000);
      await s.updateClip(c.hash, { status: "ready" });
      expect((await s.getChecks([c.hash])).size).toBe(0);
      await s.setCheck(c.hash, { check_status: "fail", check_score: null, check_note: "язык: ru вместо en · распознано: «Привет»" });
      expect((await s.getChecks([c.hash, "нет-такого"])).get(c.hash)).toEqual({ check_status: "fail", check_score: null, check_note: "язык: ru вместо en · распознано: «Привет»" });
      await s.setCheck(c.hash, { check_status: "ok", check_score: 4, check_note: "ok" });
      expect((await s.getChecks([c.hash])).get(c.hash)).toMatchObject({ check_status: "ok", check_score: 4 });
      expect((await s.getClips([c.hash])).get(c.hash)?.status).toBe("ready");
    });

    it("Г4 оценка «как носитель»: нет оценки — нет в ответе; запись и чтение (проблемы — jsonb) отдельно от getClips", async () => {
      const c = clip();
      await s.claimClip(c, 60_000);
      await s.updateClip(c.hash, { status: "ready" });
      expect((await s.getJudges([c.hash])).size).toBe(0);
      const j = { judge_native: 2, judge_lang: "en", judge_issues: [{ code: "accent" as const, note: "Russian r" }], judge_model: "gemini-3.6-flash", judged_at: "2026-12-20T00:00:00.000Z" };
      await s.setJudge(c.hash, j);
      const got = (await s.getJudges([c.hash, "нет-такого"])).get(c.hash)!;
      expect(got).toMatchObject({ judge_native: 2, judge_lang: "en", judge_issues: [{ code: "accent", note: "Russian r" }], judge_model: "gemini-3.6-flash" });
      expect(Date.parse(got.judged_at!)).toBe(Date.parse(j.judged_at));
      expect((await s.getClips([c.hash])).get(c.hash)?.status).toBe("ready");
    });

    it("фразы: захват один раз; готовая и свежая pending не перезахватываются; неудачная и зависшая — да", async () => {
      const c = clip();
      expect(await s.claimClip(c, 60_000)).toBe(true);
      expect(await s.claimClip(c, 60_000)).toBe(false); // свежая pending — синтезирует другой
      await s.updateClip(c.hash, { status: "failed", error: "сбой" });
      expect(await s.claimClip({ ...c, synth_text: "Привет!" }, 60_000)).toBe(true); // неудачная — перезахват
      expect((await s.getClips([c.hash])).get(c.hash)).toMatchObject({ status: "pending", error: null, synth_text: "Привет!" });
      await sleep(15);
      expect(await s.claimClip(c, 5)).toBe(true); // pending дольше staleMs — зависшая
      await s.updateClip(c.hash, { status: "ready", path: "p/a.mp3", mime: "audio/mpeg", bytes: 1234, duration_ms: 2500, used_model: "m1", audio_version: 2, audio: { synthMs: 900 } });
      expect(await s.claimClip(c, 0)).toBe(false); // готовая
      const got = (await s.getClips([c.hash, c.hash, "нет такого"])).get(c.hash)!;
      expect(got).toMatchObject({ hash: c.hash, kind: "library", status: "ready", path: "p/a.mp3", mime: "audio/mpeg", bytes: 1234, duration_ms: 2500, audio_version: 2, audio: { synthMs: 900 }, take: 0 });
      expect((await s.getClips([c.hash, "нет такого"])).size).toBe(1);
    });

    it("переобработка: готовые фразы со старой версией звука, старые первыми; audio: null сбрасывает данные", async () => {
      const a = clip();
      const b = clip();
      const fresh = clip();
      for (const [x, v] of [[a, 0], [b, 1], [fresh, 2]] as const) {
        await s.claimClip(x, 0);
        await s.updateClip(x.hash, { status: "ready", audio_version: v, audio: { synthMs: 10 } });
        await sleep(5);
      }
      const stale = (await s.staleClips(2, 100)).map((c) => c.hash).filter((h) => [a.hash, b.hash, fresh.hash].includes(h));
      expect(stale).toEqual([a.hash, b.hash]);
      await s.updateClip(a.hash, { audio: null });
      expect((await s.getClips([a.hash])).get(a.hash)!.audio ?? null).toBeNull();
    });

    it("библиотека: по spec_key; повторная запись обновляет те же колонки", async () => {
      const spec = `spec-${randomUUID()}`;
      const r1 = lib({ spec_key: spec, text: "Один", takes: ["a", "b"], ref: "q1" });
      const r2 = lib({ spec_key: spec, text: "Два" });
      await s.upsertLibrary([]);
      await s.upsertLibrary([r1, r2, lib({ spec_key: "other" })]);
      await s.upsertLibrary([{ ...r1, takes: ["a", "b", "c"], round: 2, chosen: 1 }]);
      const rows = (await s.listLibrary(spec)).sort((x, y) => y.text.localeCompare(x.text));
      expect(rows.map((r) => [r.text, r.takes, r.round, r.chosen, r.ref])).toEqual([["Один", ["a", "b", "c"], 2, 1, "q1"], ["Два", ["h1"], 1, null, null]]);
    });

    it("слова семьи: автоматика не перезаписывает ручную правку; ручная перезаписывает всё", async () => {
      const f = await w.family();
      await s.upsertWords([word(f, "алма", { say: "алмá" }), word(f, "бата")]);
      await s.upsertWords([word(f, "алма", { say: "ал-ма", source: "manual" })]);
      await s.upsertWords([word(f, "алма", { say: "авто", source: "ai" }), word(f, "бата", { say: "ба-та", source: "ai" })]);
      let rows = (await s.listWords(f)).sort((a, b) => a.word_key.localeCompare(b.word_key));
      expect(rows.map((r) => [r.word_key, r.say, r.source])).toEqual([["алма", "ал-ма", "manual"], ["бата", "ба-та", "ai"]]);
      await s.upsertWords([word(f, "алма", { say: "авто 2", source: "ai" })], { keepManual: false });
      rows = await s.listWords(f);
      expect(rows.find((r) => r.word_key === "алма")).toMatchObject({ say: "авто 2", source: "ai" });
      expect(await s.listWords(await w.family())).toEqual([]);
    });

    it("словарь семьи для голоса: вид и имя без пустых", async () => {
      const f = await w.family([{ kind: "person", name: "Анна" }, { kind: "place", name: "Алматы" }]);
      expect((await s.familyWords(f)).sort((a, b) => a.name.localeCompare(b.name))).toEqual([{ kind: "place", name: "Алматы" }, { kind: "person", name: "Анна" }]);
      expect(await s.familyWords(await w.family())).toEqual([]);
    });

    it("замер: события, доля по исходу, строки с этапами, время синтеза живых фраз", async () => {
      const f = await w.family();
      const ev = { family_id: f, kind: "live" as const, reason: null };
      await s.addEvent({ ...ev, outcome: "synth", wait_ms: 1200, filler: true, total_ms: 3000, stages: { upload: 100, question: 2500 } });
      await s.addEvent({ ...ev, outcome: "synth", wait_ms: 800, bridge_neutral: true });
      await s.addEvent({ ...ev, outcome: "browser", wait_ms: null, reason: "таймаут" });
      const stats = (await s.eventStats(1)).find((x) => x.outcome === "synth" && x.kind === "live")!;
      expect(stats.n).toBeGreaterThanOrEqual(2);
      const rows = (await s.eventRows(1)).filter((r) => r.reason === "таймаут" || r.wait_ms === 1200);
      expect(rows.find((r) => r.wait_ms === 1200)).toMatchObject({ outcome: "synth", kind: "live", filler: true, total_ms: 3000, stages: { upload: 100, question: 2500 } });
      expect(rows.find((r) => r.reason === "таймаут")).toMatchObject({ outcome: "browser", wait_ms: null });
      const live = clip({ kind: "live" });
      await s.claimClip(live, 0);
      await s.updateClip(live.hash, { status: "ready", audio: { synthMs: 1234 } });
      expect(await s.liveSynthMs(1)).toContain(1234);
    });
  });
}

contract("память", () => {
  const store = new MemoryVoiceStore();
  return {
    store,
    async family(words = []) {
      const id = randomUUID();
      if (words.length) store.entities.set(id, words);
      return id;
    },
  };
});

contract("Kysely (PGlite)", () => ({
  store: new SqlVoiceStore(db),
  async family(words = []) {
    const f = await db.insertInto("families").values({ name: "Семья В." }).returning("id").executeTakeFirstOrThrow();
    for (const w of words) await db.insertInto("family_entities").values({ family_id: f.id, kind: w.kind, name_ru: w.name }).execute();
    return f.id;
  },
}));

describe("SqlVoiceStore: особенности пути SQL", () => {
  it("захват фразы — один запрос: два параллельных захвата одного хэша дают ровно один выигрыш", async () => {
    const s = new SqlVoiceStore(db);
    const c = clip();
    const got = await Promise.all([s.claimClip(c, 60_000), s.claimClip(c, 60_000), s.claimClip(c, 60_000)]);
    expect(got.filter(Boolean)).toHaveLength(1);
  });

  it("audio: null — настоящий NULL, не jsonb 'null'; настройка со значением null читается как null", async () => {
    const s = new SqlVoiceStore(db);
    const c = clip();
    await s.claimClip({ ...c, audio: { synthMs: 5 } }, 0);
    await s.updateClip(c.hash, { audio: null });
    const r = await pg.query<{ is_null: boolean }>("select audio is null as is_null from voice_clips where hash = $1", [c.hash]);
    expect(r.rows[0]!.is_null).toBe(true);
    await s.setSetting("nullable", null);
    expect(await s.getSetting("nullable")).toBeNull();
  });

  it("ошибка базы — «voice_clips: …»", async () => {
    const s = new SqlVoiceStore(db);
    await expect(s.updateClip("x", { bytes: "не число" as never })).rejects.toThrow(/^voice_clips: /);
  });

  it("замер до миграции: колонки stages нет — событие пишется без этапов, строки читаются без них", async () => {
    const s = new SqlVoiceStore(db);
    await pg.exec("alter table voice_events drop column stages");
    try {
      await s.addEvent({ family_id: null, outcome: "synth", kind: "library", wait_ms: 321, reason: null, stages: { upload: 1 } });
      const rows = await s.eventRows(1);
      const r = rows.find((x) => x.wait_ms === 321)!;
      expect(r).toMatchObject({ outcome: "synth", kind: "library" });
      expect(r.stages).toBeUndefined();
    } finally {
      await pg.exec("alter table voice_events add column stages jsonb");
    }
  });

  it("файлы: загрузка и выдача через порт ObjectStore — публичный бакет постоянной ссылкой, приватный — подписанной", async () => {
    const s = new SqlVoiceStore(db);
    await s.upload("private", "a/1.wav", Buffer.from("RIFF"), "audio/wav");
    await s.upload("public", "a/1.mp3", Buffer.from("ID3"), "audio/mpeg");
    expect((await s.download("private", "a/1.wav")).toString()).toBe("RIFF");
    await expect(s.download("private", "a/нет.wav")).rejects.toThrow(/нет файла/);
    const urls = await s.urls([{ bucket: "private", path: "a/1.wav" }, { bucket: "public", path: "a/1.mp3" }]);
    expect(urls.get("a/1.wav")).toMatch(/^memory:\/\//);
    expect(urls.get("a/1.mp3")).toBeTruthy();
  });
});

describe("SqlVoiceReads: мелкие чтения", () => {
  it("расшифровка истории, сессия, имя семьи, расход tts без семьи", async () => {
    const r = new SqlVoiceReads(db);
    const f = await db.insertInto("families").values({ name: "Семья Ч." }).returning("id").executeTakeFirstOrThrow();
    const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Р." }).returning("id").executeTakeFirstOrThrow();
    const story = await db.insertInto("stories").values({ family_id: f.id, storyteller_id: st.id, transcript: "Слова." }).returning("id").executeTakeFirstOrThrow();
    expect(await r.storyTranscript(story.id)).toEqual({ family_id: f.id, transcript: "Слова." });
    expect(await r.storyTranscript(randomUUID())).toBeNull();
    const sess = await db.insertInto("sessions").values({ family_id: f.id, storyteller_id: st.id, state: json({ current_question_id: "q1" }) }).returning("id").executeTakeFirstOrThrow();
    expect(await r.sessionBrief(sess.id)).toEqual({ id: sess.id, family_id: f.id, state: { current_question_id: "q1" }, ended_at: null });
    expect(await r.familyName(f.id)).toBe("Семья Ч.");
    expect(await r.familyName(randomUUID())).toBeNull();
    const since = new Date(Date.now() - 1000).toISOString();
    await db.insertInto("ai_usage").values([
      { step: "tts", provider: "gemini", model: "m", status: "ok", cost_usd: "0.0125" },
      { step: "tts", provider: "gemini", model: "m", status: "ok", cost_usd: 0.5 },
      { step: "tts", provider: "gemini", model: "m", status: "error", cost_usd: 9 },
      { step: "tts", provider: "gemini", model: "m", status: "ok", cost_usd: 7, family_id: f.id },
      { step: "edit", provider: "gemini", model: "m", status: "ok", cost_usd: 3 },
    ]).execute();
    expect(await r.ttsUsageUsd(since)).toBeCloseTo(0.5125, 6);
    expect(await r.ttsUsageUsd(new Date(Date.now() + 60_000).toISOString())).toBe(0);
  });
});
