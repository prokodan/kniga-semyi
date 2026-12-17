// #578: перенос озвучки staging → прод — план (что переносим, что нет) и строки для прода. Сеть — в scripts/voice-promote.ts.
import { describe, expect, it } from "vitest";
import { clipHash, DEFAULT_STYLE, specKey, takeNumbers, type VoiceChoice } from "../lib/voice/settings";
import type { ClipRow, LibraryRow } from "../lib/voice/store";
import { planPromote, playingHash, prodClip, prodRow, reportMd } from "./voice-promote.plan";

const GACRUX: VoiceChoice = { model: "gemini-3.8-flash-tts", voice: "Gacrux", style: DEFAULT_STYLE };
const KEY = specKey(GACRUX);
const V = 3;

const TEXTS = [
  { key: "k-q1", kind: "question", ref: "A1", text: "Где вы родились?" },
  { key: "k-q2", kind: "question", ref: "A2", text: "Кем работали ваши родители?" },
  { key: "k-ack", kind: "ack", ref: "ack:1", text: "Спасибо." },
  { key: "k-fill", kind: "filler", ref: "filler:1", text: "Хорошо… минуточку." },
];

function row(t: (typeof TEXTS)[number], chosen: number | null, round = 0): LibraryRow {
  return { text_key: t.key, spec_key: KEY, text: t.text, kind: t.kind as LibraryRow["kind"], ref: t.ref, takes: takeNumbers(round).map((n) => clipHash(t.text, GACRUX, n)), round, chosen };
}

function clip(hash: string, p: Partial<ClipRow> = {}): ClipRow {
  return {
    hash,
    kind: "library",
    text: "т",
    synth_text: "т",
    voice: "Gacrux",
    style: DEFAULT_STYLE,
    model: "gemini-3.8-flash-tts",
    used_model: "gemini-3.8-flash-tts",
    take: 0,
    path: `clips/${hash.slice(0, 2)}/${hash}.mp3`,
    mime: "audio/mpeg",
    bytes: 40_000,
    duration_ms: 5000,
    status: "ready",
    public: true,
    orig_path: `orig/${hash.slice(0, 2)}/${hash}.wav`,
    audio_version: V,
    audio: { outLufs: -16.2, synthMs: 5300 },
    family_id: null,
    created_at: "2026-12-02T10:00:00Z",
    ...p,
  };
}

const ready = (rows: LibraryRow[]) => new Map(rows.flatMap((r) => r.takes.map((h) => [h, clip(h)] as const)));

describe("#578 перенос staging → прод: план", () => {
  it("переносим голос, строки с выбором Данила и все готовые дубли; играющий дубль помечен", () => {
    const rows = [row(TEXTS[0]!, 2), row(TEXTS[1]!, null), row(TEXTS[2]!, 0), row(TEXTS[3]!, 1, 1)];
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: null, texts: TEXTS, rows, clips: ready(rows), audioVersion: V });
    expect(plan).toMatchObject({ noChoice: false, sameVoice: false, prodChoice: null, specKey: KEY, chosenByEar: 3, defaultFirst: 1, outdated: 0, sparesMissing: 0 });
    expect(plan.choice).toEqual(GACRUX);
    expect(plan.rows).toHaveLength(4);
    expect(plan.files).toHaveLength(12);
    // играет выбранный дубль (а без выбора — первый) — как lib/voice/synth.ts
    const playing = plan.files.filter((f) => f.playing).map((f) => f.hash);
    expect(playing).toEqual([rows[0]!.takes[2], rows[1]!.takes[0], rows[2]!.takes[0], rows[3]!.takes[1]]);
    expect(playingHash(rows[3]!)).toBe(clipHash(TEXTS[3]!.text, GACRUX, 4)); // раунд 1 («синтезировать заново»), дубль 2
    expect(plan.missing).toEqual([]);
  });

  it("хэш дубля одинаков в обеих базах: путь файла в проде — тот же, что в staging", () => {
    const rows = [row(TEXTS[0]!, 1)];
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: GACRUX, texts: TEXTS.slice(0, 1), rows, clips: ready(rows), audioVersion: V });
    expect(plan.sameVoice).toBe(true);
    const h = clipHash(TEXTS[0]!.text, GACRUX, 1);
    expect(plan.files.find((f) => f.playing)).toMatchObject({ hash: h, path: `clips/${h.slice(0, 2)}/${h}.mp3`, bytes: 40_000 });
  });

  it("не готово в staging — в отчёт, а не в прод: нет строки, дубль упал, старая обработка; запасной дубль не мешает", () => {
    const rows = [row(TEXTS[0]!, 1), row(TEXTS[1]!, null), row(TEXTS[2]!, 2)];
    const clips = ready(rows);
    clips.set(rows[0]!.takes[1]!, clip(rows[0]!.takes[1]!, { status: "failed", path: null })); // выбранный дубль упал
    clips.set(rows[1]!.takes[0]!, clip(rows[1]!.takes[0]!, { audio_version: V - 1 })); // играющий — старой обработки
    clips.delete(rows[2]!.takes[0]!); // запасной дубль не синтезирован — выбранный (3-й) готов
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: null, texts: TEXTS, rows, clips, audioVersion: V });
    expect(plan.rows.map((r) => r.text_key)).toEqual(["k-ack"]);
    expect(plan.files).toHaveLength(2);
    expect(plan.sparesMissing).toBe(1);
    expect(plan.missing).toEqual([
      { key: "k-q1", kind: "question", ref: "A1", why: "дубль не готов" },
      { key: "k-q2", kind: "question", ref: "A2", why: "старая обработка" },
      { key: "k-fill", kind: "filler", ref: "filler:1", why: "нет строки" },
    ]);
  });

  it("фразы со старым текстом и библиотека другого голоса не переносятся", () => {
    const old: LibraryRow = { ...row(TEXTS[0]!, 1), text_key: "k-old", text: "Не первыми, отказ — без уточнений." };
    const other: LibraryRow = { ...row(TEXTS[1]!, 0), spec_key: specKey({ ...GACRUX, voice: "Sulafat" }) };
    const rows = [row(TEXTS[0]!, null), old, other];
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: { ...GACRUX, voice: "Sulafat" }, texts: TEXTS.slice(0, 2), rows, clips: ready(rows), audioVersion: V });
    expect(plan.rows.map((r) => r.text_key)).toEqual(["k-q1"]);
    expect(plan.outdated).toBe(1);
    expect(plan.sameVoice).toBe(false);
    expect(plan.prodChoice?.voice).toBe("Sulafat");
    expect(plan.missing.map((m) => m.key)).toEqual(["k-q2"]);
  });

  it("голос в staging не выбран — переносить нечего", () => {
    const plan = planPromote({ stagingVoice: null, prodVoice: null, texts: TEXTS, rows: [], clips: new Map(), audioVersion: V });
    expect(plan.noChoice).toBe(true);
    expect(reportMd(plan, { apply: false, files: null })).toContain("голос не выбран");
  });

  it("строки для прода — как в staging, без оригинала провайдера и без семьи", () => {
    const r = row(TEXTS[0]!, 2);
    const c = clip(r.takes[2]!, { family_id: "11111111-1111-4111-8111-111111111111" });
    const now = "2026-12-04T09:00:00.000Z";
    expect(prodClip(c, now)).toEqual({ ...c, orig_path: null, family_id: null, error: null, updated_at: now });
    expect(prodRow({ ...r, updated_at: "x" }, now)).toEqual({ ...r, updated_at: now });
  });

  it("отчёт — числами, без текстов фраз", () => {
    const rows = [row(TEXTS[0]!, 2), row(TEXTS[1]!, null)];
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: null, texts: TEXTS, rows, clips: ready(rows), audioVersion: V });
    const md = reportMd(plan, { apply: false, files: { same: 0, differ: 0, absent: 6, bytes: 240_000 } });
    expect(md).toContain("dry run — ничего не записано");
    expect(md).toContain("**Gacrux** · gemini-3.8-flash-tts");
    expect(md).toContain("**2 из 4** (выбрано на слух: 1, первым дублем по умолчанию: 1)");
    expect(md).toContain("нет: 6");
    expect(md).toContain("Не готово в staging: 2 фраз");
    expect(md).not.toContain("Где вы родились");
    const done = reportMd(plan, { apply: true, files: { same: 6, differ: 0, absent: 0, bytes: 240_000 }, verified: { ok: 2, total: 2 } });
    expect(done).toContain("🟢 перенесено");
    expect(done).toContain("**2 из 2**");
  });

  it("Л3b: по выбору — «старые тексты» не считаем, голос прода не меняется (в отчёте — выбор)", () => {
    const old: LibraryRow = { ...row(TEXTS[0]!, 1), text_key: "k-old", text: "Старый текст." };
    const rows = [row(TEXTS[2]!, 0), old];
    const plan = planPromote({ stagingVoice: GACRUX, prodVoice: GACRUX, texts: [TEXTS[2]!], rows, clips: ready(rows), audioVersion: V, selective: true });
    expect(plan).toMatchObject({ selective: true, outdated: 0, sameVoice: true });
    expect(plan.rows.map((r) => r.text_key)).toEqual(["k-ack"]);
    const md = reportMd(plan, { apply: false, files: null, selection: "id фраз: 1 (ack:1)" });
    expect(md).toContain("| Выбор | id фраз: 1 (ack:1) |");
    const other = planPromote({ stagingVoice: GACRUX, prodVoice: { ...GACRUX, voice: "Sulafat" }, texts: [TEXTS[2]!], rows, clips: ready(rows), audioVersion: V, selective: true });
    expect(reportMd(other, { apply: false, files: null })).toContain("перенос по выбору голос не меняет");
  });
});
