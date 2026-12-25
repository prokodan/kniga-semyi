// #1964: два человека правят один абзац — сохранение по старому тексту не затирает чужую правку молча.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BookChapter } from "@/lib/types";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/authz/server", () => ({ familyForAction: async () => ({ family: { id: "f1", labs: null, source: "family" }, storyteller: { id: "s1" } }) }));
vi.mock("@/lib/source-flag", () => ({ flagFor: () => true }));
vi.mock("@/lib/book/chapter", () => ({ requestOrigin: async () => "http://localhost" }));
vi.mock("@/lib/book/assemble/refresh", () => ({ markAndFire: vi.fn() }));
const db = vi.hoisted(() => ({ manual: {} as Record<string, unknown>, rows: [] as unknown[] }));
vi.mock("@/lib/db/book", () => ({
  bookRepoOrNull: () => ({
    blockChapters: async () => db.rows,
    chapterManual: async () => db.manual,
    saveChapterManual: async (_k: unknown, lang: string, m: unknown) => void (db.manual[lang] = m),
  }),
}));

import { sectionEdit } from "@/lib/book/view/load-pure";
import { editParagraph } from "./actions";
import { PARAGRAPH_MAX } from "./paragraph";

const shown = () => sectionEdit(db.manual, db.rows as BookChapter[], ["ru"])[0]!.paras.map((p) => p.text);
const edit = (text: string, base?: string) => editParagraph({ token: "t", block: "roots", lang: "ru", paragraph: 1, text, ...(base === undefined ? {} : { base }) });

describe("ремонт 1Б: правка абзаца", () => {
  beforeEach(() => {
    db.manual = {};
    db.rows = [{ lang: "ru", status: "ready", source_hash: "h", text: "Первый.\n\nВторой.", scores: { origin: "ru" } }];
  });

  it("открыли вдвоём: первый сохранил, второй видит его текст и решает сам", async () => {
    const base = shown()[1]!;
    expect(await edit("Правка дочери.", base)).toEqual({ ok: true });
    expect(await edit("Правка сына.", base)).toEqual({ ok: false, reason: "elsewhere", current: "Правка дочери." });
    expect(shown()[1]).toBe("Правка дочери.");
    // «Сохранить мою» — уже от того текста, что показали
    expect(await edit("Правка сына.", "Правка дочери.")).toEqual({ ok: true });
    expect(shown()[1]).toBe("Правка сына.");
  });

  it("тот же текст ещё раз и лишние пробелы — не спор; старая страница без base — как раньше", async () => {
    expect(await edit("Правка.", " Второй. ")).toEqual({ ok: true });
    expect(await edit("Правка.", "Второй.")).toEqual({ ok: true });
    expect(await edit("Ещё правка.")).toEqual({ ok: true });
    expect(shown()[1]).toBe("Ещё правка.");
  });

  it("слишком длинный абзац сервер не сохраняет обрезанным", async () => {
    expect(await edit("я".repeat(PARAGRAPH_MAX + 1), "Второй.")).toEqual({ ok: false, reason: "bad" });
    expect(shown()[1]).toBe("Второй.");
  });
});
