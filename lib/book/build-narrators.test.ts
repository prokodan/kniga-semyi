// Ф2 (#1614, флаг book_editions): сборка книги семьи с двумя рассказчиками (память, без Supabase). Решение Данила по #1537 —
// версия на книгу: главы второго рассказчика идут в ту же книгу своей частью «Рассказывает …». Флаг выключен — книга как
// раньше (рассказы второго — вперемешку, без частей).
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import * as mupdf from "mupdf";
import type { Story, Storyteller } from "@/lib/types";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { bookPdf, buildBook, getBookView } from "./build";
import { DEMO_STORIES } from "./pdf/demo";
import { offLab } from "@/lib/flags/core";

const SECOND = new Set(["childhood", "work", "traditions"]);

async function twoFamily(labs: string[]) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Книга семьи Ким",
    gift_date: null,
    contact: null,
    storyteller: { name: "Анна Ким", name_ko: null, birth_year: 1944, birth_place: "Кзыл-Орда" },
    photo: null,
  });
  store.families.set(family.id, { ...store.families.get(family.id)!, labs });
  const second: Storyteller = { ...storyteller, id: crypto.randomUUID(), name: "Иван Ким", name_ko: "김이반", birth_year: 1940, created_at: new Date(Date.parse(storyteller.created_at) + 1000).toISOString() };
  store.storytellers.set(second.id, second);
  for (const d of DEMO_STORIES) {
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: SECOND.has(d.block ?? "") ? second.id : storyteller.id,
      session_id: null,
      question_id: null,
      audio_url: null,
      duration_sec: 300,
      transcript: d.text_ru,
      facts: [],
      followups: [],
      error: null,
      updated_at: d.created_at,
    };
    store.stories.set(story.id, story);
  }
  return family;
}

async function pdfPages(familyId: string): Promise<string[]> {
  const file = await bookPdf(familyId);
  if (!file || !("pdf" in file)) throw new Error("нет PDF");
  const doc = mupdf.Document.openDocument(file.pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, " "));
  return out;
}

describe("Ф2 (#1614): книга семьи с двумя рассказчиками", () => {
  it("флаг book_editions: PDF частями «Рассказывает …», главы обоих; экран книги считает главы каждого", async () => {
    const family = await twoFamily(["book_editions"]);
    const view = await getBookView(family.id);
    expect(view.chapters_ready).toBe(7);
    expect(view.sections_ready).toBe(7);
    const r = await buildBook(family.id, { origin: "https://kniga.example" });
    expect(r.status).toBe("ready");
    expect(r.stories).toBe(7);
    const pages = await pdfPages(family.id);
    expect(pages[0]).toContain("Анна Ким и Иван Ким");
    const a = pages.findIndex((p, i) => i > 1 && p.includes("Рассказывает Анна Ким"));
    const b = pages.findIndex((p, i) => i > 1 && p.includes("Рассказывает Иван Ким"));
    expect(a).toBeGreaterThan(1);
    expect(b).toBeGreaterThan(a);
    const childhood = DEMO_STORIES.find((s) => s.block === "childhood")!.title!;
    const roots = DEMO_STORIES.find((s) => s.block === "roots")!.title!;
    expect(pages.slice(a, b).join(" ")).toContain(roots);
    expect(pages.slice(a, b).join(" ")).not.toContain(childhood);
    expect(pages.slice(b).join(" ")).toContain(childhood);
    expect(pages.at(-1)).toContain("Эту книгу рассказали Анна Ким и Иван Ким");
  }, 60_000);

  it("флаг выключен: книга без частей, как раньше", async () => {
    const family = await twoFamily([offLab("book_editions")]);
    await buildBook(family.id, { origin: "https://kniga.example" });
    const pages = await pdfPages(family.id);
    expect(pages.join(" ")).not.toContain("Рассказывает");
    expect(pages[0]).not.toContain("Иван Ким");
    expect((await getBookView(family.id)).sections_ready).toBe(7);
  }, 60_000);
});
