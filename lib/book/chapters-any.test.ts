// Л2c (#1336, контракт Л2b-1): готовые главы книги на любом языке — главная строка (язык оригинала), служебная русская
// строка у книги без русского не показывается, раздел — главой, когда готов текст основного языка; ручные правки поверх.
import { describe, expect, it } from "vitest";
import type { BookChapter as ChapterRow } from "@/lib/types";
import { readyChapters, readyChaptersAny } from "./chapters";
import { withManual } from "./manual-show";
import { paraHash } from "./assemble/manual";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";

function row(patch: Partial<ChapterRow>): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block: "roots",
    lang: "ru",
    title: null,
    text: "Первый абзац.\n\nВторой абзац.",
    story_order: ["s1"],
    captions: [],
    epigraph: null,
    source_hash: "h1",
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-16T00:00:00Z",
    updated_at: "2026-12-16T00:00:00Z",
    ...patch,
  } as ChapterRow;
}

const kkNative = row({ lang: "kk", text: "Бірінші абзац.\n\nЕкінші абзац.", scores: { origin: "kk" } });
const enFromKk = row({ lang: "en", text: "First paragraph.\n\nSecond paragraph.", scores: { from: "kk" } });
const ruFromKk = row({ lang: "ru", scores: { from: "kk" } });

describe("Л2c: readyChaptersAny", () => {
  it("моно kk (глава на языке рассказа): текст kk, русского нигде нет", () => {
    const c = readyChaptersAny([kkNative], ST, ["kk"]).get("roots")!;
    expect(Object.keys(c.texts)).toEqual(["kk"]);
    expect(c.main).toBe("kk");
    // прежнее чтение такую главу не показывает (нет русского перевода) — поэтому нужна новая модель
    expect(readyChapters([kkNative], ST).size).toBe(0);
  });

  it("kk | en: оригинал kk и перевод kk → en; перевод ru той же сборки не показывается", () => {
    const c = readyChaptersAny([kkNative, enFromKk, ruFromKk], ST, ["kk", "en"]).get("roots")!;
    expect(Object.keys(c.texts).sort()).toEqual(["en", "kk"]);
  });

  it("сборка «через русский» (en моно): служебная русская строка — не текст книги, английский перевод — главный текст", () => {
    const ruMain = row({});
    const en = row({ lang: "en", text: "First.\n\nSecond." });
    const c = readyChaptersAny([ruMain, en], ST, ["en"]).get("roots")!;
    expect(Object.keys(c.texts)).toEqual(["en"]);
    // перевода на основной язык нет — раздел не главой (читают рассказы)
    expect(readyChaptersAny([ruMain], ST, ["en"]).size).toBe(0);
  });

  it("uk | ru: основной украинский — главой, только когда готов его текст; перевод прежней сборки не берём", () => {
    const ruMain = row({});
    const ukOld = row({ lang: "uk", source_hash: "old" });
    expect(readyChaptersAny([ruMain, ukOld], ST, ["uk", "ru"]).size).toBe(0);
    const uk = row({ lang: "uk", text: "Перший абзац.\n\nДругий абзац." });
    expect(Object.keys(readyChaptersAny([ruMain, uk], ST, ["uk", "ru"]).get("roots")!.texts).sort()).toEqual(["ru", "uk"]);
  });

  it("ru,ko — те же тексты, что у прежнего readyChapters", () => {
    const ru = row({});
    const ko = row({ lang: "ko", text: "첫 문단.\n\n둘째 문단." });
    const old = readyChapters([ru, ko], ST).get("roots")!;
    const now = readyChaptersAny([ru, ko], ST, ["ru", "ko"]).get("roots")!;
    expect(now.texts).toEqual(old.texts);
  });

  it("ручная правка семьи накладывается на абзац; оригинал изменился — та же правка (флажок считает показ)", () => {
    const manual = { kk: [{ paragraph: 1, text: "Түзетілген абзац.", origin: paraHash("Екінші абзац."), at: "2026-12-16T00:00:00Z" }] };
    const c = readyChaptersAny([kkNative], ST, ["kk"], (r, mains) => withManual(manual, r, mains)).get("roots")!;
    expect(c.texts.kk!.pieces.map((p) => (p.kind === "para" ? p.text : ""))).toEqual(["Бірінші абзац.", "Түзетілген абзац."]);
  });
});
