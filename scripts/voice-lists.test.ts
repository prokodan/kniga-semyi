// П4: voice-library и voice-promote видят один и тот же список фраз — и все строки библиотеки staging.
// 19.12 voice-promote (kk, tr, dry run) писал «нет строки в staging» для 252 фраз, а voice-library отвечал «готово 1308 из 1308».
// Причина: чтение voice_library в скрипте переноса шло одним запросом supabase-js, а PostgREST отдаёт не больше 1000 строк
// (max-rows Supabase); в библиотеке staging их 1359 — последние вставленные (tr целиком и новые фразы kk) в ответ не попадали.
import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LIBRARY_PAGE, VoicePromoteDb } from "../lib/db/scripts/voice-promote";
import { SupabaseVoiceStore } from "../lib/db/voice/supabase";
import { libraryTexts } from "../lib/voice/library-texts";
import { parseSelection, selectTexts } from "../lib/voice/promote-select";
import type { LibraryRow } from "../lib/voice/store";
import { planPromote } from "./voice-promote.plan";

vi.mock("server-only", () => ({}));

/** Как PostgREST Supabase: фильтр eq, сортировка, range — и не больше 1000 строк в ответе. */
function postgrest(rows: readonly LibraryRow[], maxRows = 1000): SupabaseClient {
  const from = () => {
    let list = [...rows];
    let lo = 0;
    let hi = Infinity;
    const q = {
      select: () => q,
      eq: (col: keyof LibraryRow, v: unknown) => ((list = list.filter((r) => r[col] === v)), q),
      order: (col: keyof LibraryRow) => ((list = [...list].sort((a, b) => String(a[col]).localeCompare(String(b[col])))), q),
      range: (a: number, b: number) => ((lo = a), (hi = b), q),
      then: (ok: (v: { data: LibraryRow[]; error: null }) => unknown) => {
        const end = Math.min(hi + 1, lo + maxRows);
        return Promise.resolve({ data: list.slice(lo, end), error: null }).then(ok);
      },
    };
    return q;
  };
  return { from } as unknown as SupabaseClient;
}

const SPEC = "spec-stg";
const texts = libraryTexts();
const rowsOf = (n: number): LibraryRow[] =>
  texts.slice(0, n).map((t) => ({ text_key: t.key, spec_key: SPEC, text: t.text, kind: t.kind, ref: t.ref, takes: [`${t.key}-0`, `${t.key}-1`, `${t.key}-2`], round: 0, chosen: null }));

describe("П4: списки voice-library и voice-promote", () => {
  it("библиотека больше предела PostgREST (иначе этот тест ничего не сторожит)", () => {
    expect(texts.length).toBeGreaterThan(1000);
    expect(LIBRARY_PAGE).toBeLessThan(1000);
  });

  it("voice-promote с all берёт ровно те фразы, что генерирует voice-library (libraryTexts), в том же порядке", () => {
    const all = selectTexts(texts, parseSelection("all", ""));
    expect(all.texts.map((t) => t.key)).toEqual(texts.map((t) => t.key));
    // по языкам — тоже без потерь: сумма выборов по языкам = вся библиотека
    const byLang = ["ru", "kk", "ko", "en", "uk", "tr"].flatMap((l) => selectTexts(texts, parseSelection(l, "")).texts.map((t) => t.key));
    expect(new Set(byLang)).toEqual(new Set(texts.map((t) => t.key)));
    expect(byLang).toHaveLength(texts.length);
  });

  it("скрипт переноса читает все строки staging страницами: kk и tr — без «нет строки»", async () => {
    const rows = rowsOf(texts.length);
    const got = await new VoicePromoteDb(postgrest(rows)).library(SPEC);
    expect(got).toHaveLength(texts.length);
    const defaultKey = planPromote({ stagingVoice: null, prodVoice: null, texts: [], rows: [], clips: new Map(), audioVersion: 0 }).specKey;
    const picked = selectTexts(texts, parseSelection("kk,tr", "")).texts;
    const plan = planPromote({
      stagingVoice: null,
      prodVoice: null,
      texts: picked.map((t) => ({ key: t.key, kind: t.kind, ref: t.ref })),
      rows: got.map((r) => ({ ...r, spec_key: defaultKey })), // голос staging не важен: сверяем только наличие строк
      clips: new Map(),
      audioVersion: 0,
      selective: true,
    });
    // клипов в тесте нет — фразы «не готовы», но строка у каждой есть (19.12 было 252 «нет строки»)
    expect(plan.missing.filter((m) => m.why === "нет строки")).toEqual([]);
  });

  it("ровно на границе страниц и меньше одной страницы — без повторов и пропусков", async () => {
    for (const n of [1, LIBRARY_PAGE - 1, LIBRARY_PAGE, LIBRARY_PAGE + 1, 1000, 1001]) {
      const got = await new VoicePromoteDb(postgrest(rowsOf(n))).library(SPEC);
      expect(new Set(got.map((r) => r.text_key)).size).toBe(n);
    }
  });

  it("адаптер озвучки на supabase-js (без пути SQL) тоже видит всю библиотеку", async () => {
    const got = await new SupabaseVoiceStore(postgrest(rowsOf(texts.length))).listLibrary(SPEC);
    expect(got).toHaveLength(texts.length);
  });
});
