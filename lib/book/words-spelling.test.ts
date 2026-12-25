// #1963: правка слова в словаре имён («кукси» → «куксу») видна и в «Словах нашей семьи»: на экране книги, под главой и в PDF.
// Семьи вымышленные, хранилище книги — в памяти.
import { beforeEach, describe, expect, it, vi } from "vitest";

const repo = vi.hoisted(() => ({ now: null as unknown }));
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
vi.mock("@/lib/db/book", () => ({ bookRepoOrNull: () => repo.now, bookRepoFor: () => repo.now }));
import { MemoryBookRepo } from "@/lib/db/book/memory";
import { familySpeller } from "@/lib/spelling";
import { saveSpelling } from "@/lib/spelling/store";
import type { BookChapter } from "@/lib/types";
import { chapterFamilyWords, composeInput, getBookLevel, loadSource, spelled } from "./build";
import { familyWords } from "./level/words";

const RU = "Омани варила кукси на праздник. Кукси ели всей семьёй, а потом пели.";
let mem: MemoryBookRepo;
let F: string;

beforeEach(async () => {
  mem = new MemoryBookRepo();
  repo.now = mem;
  F = crypto.randomUUID();
  const ST = crypto.randomUUID();
  mem.t.families.push({ id: F, name: "Книга", labs: [], source: "family", book_langs: ["ru"], culture_packs: ["koryo"] });
  mem.t.storytellers.push({ id: ST, family_id: F, name: "Вера Цой", name_ko: null, birth_year: 1948, created_at: "2026-12-01T00:00:00Z" });
  mem.t.stories.push({ id: crypto.randomUUID(), family_id: F, storyteller_id: ST, block: "traditions", status: "ready", title: "Праздник", text_ru: RU, facts: [], followups: [], parent_story_id: null, created_at: "2026-12-02T00:00:00Z", updated_at: "2026-12-02T00:00:00Z" });
  await mem.upsertChapter({ familyId: F, storytellerId: ST, block: "traditions" }, "ru", { source_hash: "h1", status: "ready", text: RU } as Partial<BookChapter>);
});

const pdfWords = async () => {
  const { src, spell } = await spelled((await loadSource(F))!);
  const { input } = await composeInput(src, spell, F, { origin: "https://kniga.example", title: "Книга", elder: undefined });
  return (input.inserts?.words ?? []).map((w) => w.word);
};

describe("#1963: словарь имён и «Слова нашей семьи»", () => {
  it("правок нет — как было: «кукси» везде", async () => {
    expect((await getBookLevel(F))!.words.words.map((w) => w.word)).toEqual(["омани", "кукси"]);
    expect(await pdfWords()).toEqual(["омани", "кукси"]);
  });

  it("«кукси» → «куксу»: экран книги, слова под главой и PDF — «куксу», старого слова нет", async () => {
    await saveSpelling(F, { entity_id: null, source: "names", from_ru: "кукси", to_ru: "куксу" });
    expect((await getBookLevel(F))!.words.words.map((w) => w.word)).toEqual(["омани", "куксу"]);
    expect(await pdfWords()).toEqual(["омани", "куксу"]);
    const shown = (await familySpeller({ familyId: F })).text(RU, "ru");
    expect(shown).toContain("варила куксу");
    expect((await chapterFamilyWords({ id: F, culture_packs: ["koryo"] }, [shown])).map((w) => w.word)).toEqual(["омани", "куксу"]);
  });

  it("новое написание далеко от прежнего («кукси» → «гуксу»): слово со значением не пропадает", async () => {
    await saveSpelling(F, { entity_id: null, source: "names", from_ru: "кукси", to_ru: "гуксу" });
    const words = (await getBookLevel(F))!.words.words;
    expect(words.map((w) => w.word)).toEqual(["омани", "гуксу"]);
    expect(words[1]!.meaning).toContain("лапша");
    expect(await pdfWords()).toEqual(["омани", "гуксу"]);
  });

  it("слово семьи с её пояснением после правки — одной строкой, без пары из глоссария", async () => {
    await saveSpelling(F, { entity_id: null, source: "names", from_ru: "кукси", to_ru: "куксу" });
    mem.t.family_entities.push({ id: crypto.randomUUID(), family_id: F, kind: "word", name_ru: "куксу", description: "лапша нашей омани", created_at: "2026-12-02T00:00:00Z" });
    const words = (await getBookLevel(F))!.words.words;
    expect(words.map((w) => [w.word, w.meaning])).toEqual([["омани", expect.any(String)], ["куксу", "лапша нашей омани"]]);
  });

  it("две формы глоссария на одном месте: показываем ту, что стоит в тексте", () => {
    expect(familyWords({ texts: ["Варили куксу."], packs: ["koryo"], entities: [] }).words.map((w) => w.word)).toEqual(["куксу"]);
    expect(familyWords({ texts: ["Варили кукси."], packs: ["koryo"], entities: [] }).words.map((w) => w.word)).toEqual(["кукси"]);
  });
});
