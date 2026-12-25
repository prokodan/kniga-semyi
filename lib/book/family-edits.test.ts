// #1959: правка главы семьёй печатается — PDF собирается с тем же текстом, что на экране, у обычных книг (ru и ru + ko), у
// каждого рассказчика; экран книги говорит «главы обновились». Семьи вымышленные, хранилище книги — в памяти.
import { beforeEach, describe, expect, it, vi } from "vitest";

const repo = vi.hoisted(() => ({ now: null as unknown }));
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
vi.mock("@/lib/db/book", () => ({ bookRepoOrNull: () => repo.now, bookRepoFor: () => repo.now }));
import { MemoryBookRepo } from "@/lib/db/book/memory";
import { NO_SPELLING } from "@/lib/spelling";
import type { BookChapter, Family, LifeBlock, Storyteller } from "@/lib/types";
import { composeInput, getBookView, type BookSource } from "./build";
import { chapterParas, paraHash } from "./assemble/manual";
import { readyChaptersAny } from "./chapters";
import { withManual } from "./manual-show";

const F = "11111111-1111-4111-8111-111111111111";
const ST = "22222222-2222-4222-8222-222222222222";
const RU = ["Дом стоял у самой реки.", "Утром пахло хлебом.", "Мы ходили в школу пешком."].join("\n\n");
const KO = ["집은 강가에 있었다.", "아침에는 빵 냄새가 났다.", "우리는 걸어서 학교에 다녔다."].join("\n\n");
const FIX = "Утром пахло пирогами.";
const FIX_KO = "아침에는 파이 냄새가 났다.";

const edit = (text: string, origin: string, paragraph = 1) => [{ paragraph, text, origin: paraHash(chapterParas(origin)[paragraph]!), at: "2026-12-24T00:00:00Z" }];
let mem: MemoryBookRepo;

async function chapter(lang: "ru" | "ko", text: string, block: LifeBlock = "childhood", storytellerId = ST) {
  await mem.upsertChapter({ familyId: F, storytellerId, block }, lang, { source_hash: "h1", status: "ready", title: "Дом у реки", text, story_order: [], captions: [], scores: {}, checks: [], gaps: [] } as Partial<BookChapter>);
}

const teller = { id: ST, family_id: F, name: "Вера Лоскутова", name_ko: null, birth_year: 1948, created_at: "2026-12-01T00:00:00Z" } as Storyteller;
const source = (langs: string[]): BookSource =>
  ({ family: { id: F, name: "Книга семьи Лоскутовых", labs: [], source: "family", book_langs: langs, culture_packs: [] } as unknown as Family, storyteller: teller, stories: [], texts: [] }) as unknown as BookSource;

async function printed(langs: string[], lang: "ru" | "ko", block: LifeBlock = "childhood") {
  const { input, assembled } = await composeInput(source(langs), NO_SPELLING, F, { origin: "https://kniga.example", title: "Книга", elder: undefined });
  const t = input.sections?.find((s) => s.block === block)?.texts[lang];
  return { text: (t?.pieces ?? []).map((p) => (p.kind === "ladder" ? p.lines.join(" ") : p.text)), assembled };
}

beforeEach(() => {
  mem = new MemoryBookRepo();
  repo.now = mem;
});

describe("#1959: правка главы семьёй — в PDF", () => {
  it("книга ru: в печать идёт исправленный абзац, остальные абзацы прежние", async () => {
    await chapter("ru", RU);
    expect((await printed(["ru"], "ru")).text).toContain("Утром пахло хлебом.");
    await mem.saveChapterManual({ familyId: F, storytellerId: ST, block: "childhood" }, "ru", edit(FIX, RU));
    expect((await printed(["ru"], "ru")).text).toEqual(["Дом стоял у самой реки.", FIX, "Мы ходили в школу пешком."]);
  });

  it("книга ru + ko: правки обоих языков, текст тот же, что на экране", async () => {
    await chapter("ru", RU);
    await chapter("ko", KO);
    const k = { familyId: F, storytellerId: ST, block: "childhood" as const };
    await mem.saveChapterManual(k, "ko", edit(FIX_KO, RU));
    await mem.saveChapterManual(k, "ru", edit("Мы бегали в школу.", RU, 2));
    const manual = await mem.chapterManual(k);
    const screen = readyChaptersAny(await mem.chapterRows(F), ST, ["ru", "ko"], (r, mains) => withManual(manual, r, mains)).get("childhood")!;
    for (const lang of ["ru", "ko"] as const) expect((await printed(["ru", "ko"], lang)).text).toEqual(screen.texts[lang]!.pieces.map((p) => (p.kind === "ladder" ? p.lines.join(" ") : p.text)));
    expect((await printed(["ru", "ko"], "ko")).text).toContain(FIX_KO);
    expect((await printed(["ru", "ko"], "ru")).text).toContain("Мы бегали в школу.");
  });

  it("правка одной главы не трогает другую, правка без главы — ничего", async () => {
    await chapter("ru", RU);
    await chapter("ru", RU, "youth");
    await mem.saveChapterManual({ familyId: F, storytellerId: ST, block: "youth" }, "ru", edit(FIX, RU));
    expect((await printed(["ru"], "ru")).text).toContain("Утром пахло хлебом.");
    expect((await printed(["ru"], "ru", "youth")).text).toContain(FIX);
  });

  it("подпись состава: без правок прежняя, с правкой — новая (экран книги: «Главы обновились — пересоберите книгу»)", async () => {
    await chapter("ru", RU);
    const before = (await printed(["ru"], "ru")).assembled;
    await mem.saveChapterManual({ familyId: F, storytellerId: ST, block: "childhood" }, "ru", edit(FIX, RU));
    const after = (await printed(["ru"], "ru")).assembled;
    expect(after).not.toBe(before);

    mem.t.families.push({ id: F, name: "Книга", labs: [], source: "family", book_langs: ["ru"], culture_packs: [] });
    mem.t.storytellers.push({ ...teller } as unknown as Record<string, unknown>);
    const book = { id: "b1", family_id: F, status: "ready", title: "Книга", pdf_url: "x.pdf", page_count: 16, error: null, built_at: "2026-12-23T00:00:00Z", created_at: "2026-12-23T00:00:00Z", updated_at: "2026-12-23T00:00:00Z" };
    mem.t.books.push({ ...book, cover: { assembled: before } });
    expect((await getBookView(F)).chapters_updated).toBe(true); // PDF со старым текстом
    mem.t.books[0]!.cover = { assembled: after };
    expect((await getBookView(F)).chapters_updated).toBe(false); // пересобрали
  });
});
