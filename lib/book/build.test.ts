import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import type { Story } from "@/lib/types";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { BookBusyError, bookPdf, buildBook, countBookSections, getBookView, markBookOutdated } from "./build";
import { DEMO_STORIES } from "./pdf/demo";

async function demoFamily(chapters = DEMO_STORIES.length) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Книга семьи Ким",
    gift_date: null,
    contact: null,
    storyteller: { name: "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
  });
  for (let i = 0; i < chapters; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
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
  // неготовая глава и ответ на уточнение — в книгу не попадают
  const any = [...store.stories.values()].find((s) => s.family_id === family.id);
  if (any) {
    store.stories.set(`${family.id}-x1`, { ...any, id: `${family.id}-x1`, status: "editing" });
    store.stories.set(`${family.id}-x2`, { ...any, id: `${family.id}-x2`, parent_story_id: any.id });
  }
  return family;
}

describe("buildBook (память, без Supabase)", () => {
  it("draft → ready, PDF доступен, page_count записан", async () => {
    const family = await demoFamily();
    expect((await getBookView(family.id)).status).toBe("draft");
    expect((await getBookView(family.id)).chapters_ready).toBe(7);

    const r = await buildBook(family.id, { origin: "https://kniga.example" });
    expect(r.status).toBe("ready");
    expect(r.chapters).toBe(7);
    expect(r.page_count).toBeGreaterThanOrEqual(16);

    const view = await getBookView(family.id);
    expect(view).toEqual(expect.objectContaining({ status: "ready", has_pdf: true, page_count: r.page_count, title: "Книга семьи Ким" }));
    const file = await bookPdf(family.id);
    expect(file && "pdf" in file && file.pdf.subarray(0, 5).toString()).toBe("%PDF-");

    // #104: правка словаря имён → книга устарела, PDF остаётся доступен
    expect(view.outdated).toBe(false);
    await markBookOutdated(family.id);
    expect(await getBookView(family.id)).toEqual(expect.objectContaining({ status: "draft", has_pdf: true, outdated: true }));
  });

  it("без готовых глав — failed с понятной ошибкой", async () => {
    const family = await demoFamily(0);
    const r = await buildBook(family.id, { origin: "https://kniga.example" });
    expect(r.status).toBe("failed");
    expect(r.error).toMatch(/нет готовых глав/);
    expect((await getBookView(family.id)).status).toBe("failed");
  });

  it("10 глав с длинными текстами укладываются в лимит функции (60 с) с большим запасом", async () => {
    const store = getFamilyStore() as MemoryFamilyStore;
    const family = await demoFamily(10);
    for (const s of store.stories.values()) {
      if (s.family_id !== family.id) continue;
      s.text_ru = Array.from({ length: 6 }, () => s.text_ru).join("\n");
      s.text_ko = Array.from({ length: 6 }, () => s.text_ko).join("\n");
    }
    const r = await buildBook(family.id, { origin: "https://kniga.example" });
    expect(r.status).toBe("ready");
    expect(r.stories).toBe(10); // #623: рассказов 10; глав с флагом book_assembler — по разделам (тест ниже)
    expect(r.ms).toBeLessThan(20_000);
    expect(r.bytes).toBeLessThan(1_500_000);
    console.info(`[book] 10 длинных глав: ${r.page_count} стр., ${Math.round(r.bytes / 1024)} КБ, ${r.ms} мс`);
  }, 60_000);

  it("пока идёт сборка — «занято»; повисшая больше 2 минут — снова можно", async () => {
    const family = await demoFamily(1);
    await buildBook(family.id, { origin: "https://kniga.example" });
    const mem = (globalThis as { __bookMemory?: Map<string, { book: { status: string; updated_at: string } }> }).__bookMemory!;
    const entry = mem.get(family.id)!;
    entry.book.status = "building";
    entry.book.updated_at = new Date().toISOString();
    await expect(buildBook(family.id, { origin: "https://kniga.example" })).rejects.toBeInstanceOf(BookBusyError);
    entry.book.updated_at = new Date(Date.now() - 3 * 60 * 1000).toISOString();
    expect((await getBookView(family.id)).status).toBe("failed");
    expect((await buildBook(family.id, { origin: "https://kniga.example" })).status).toBe("ready");
  });
});

describe("#623: одна цифра глав с флагом book_assembler — ответ сборки PDF и «после сборки» считают главы-разделы", () => {
  it("ответ сборки: с флагом chapters = главы-разделы (как sections_ready), stories = рассказы; без флага — как было", async () => {
    const blocks = new Set(DEMO_STORIES.map((d) => d.block)).size;
    try {
      vi.stubEnv("FLAGS_ON", "v1,book_assembler");
      const on = await demoFamily(10); // 10 рассказов в 7 разделах
      const view = await getBookView(on.id);
      const built = await buildBook(on.id, { origin: "https://kniga.example" });
      expect(built).toMatchObject({ status: "ready", chapters: blocks, stories: 10 });
      expect(built.chapters).toBe(view.sections_ready);
      expect(built.stories).toBe(view.chapters_ready);
      vi.stubEnv("FLAGS_ON", "v1"); // чат 2A: флаг выключен — откат v1 (none теперь = v2+)
      const off = await demoFamily(10);
      expect(await buildBook(off.id, { origin: "https://kniga.example" })).toMatchObject({ status: "ready", chapters: 10, stories: 10 });
    } finally {
      vi.unstubAllEnvs();
    }
  }, 60_000);

  it("после сборки записали два рассказа в один раздел: с флагом — 1 глава (2 рассказа), без флага — 2 главы", async () => {
    const store = getFamilyStore() as MemoryFamilyStore;
    try {
      vi.stubEnv("FLAGS_ON", "v1,book_assembler");
      const family = await demoFamily();
      await buildBook(family.id, { origin: "https://kniga.example" });
      expect(await getBookView(family.id)).toMatchObject({ added_since_build: 0, added_stories_since_build: 0 });
      const first = [...store.stories.values()].find((s) => s.family_id === family.id && s.status === "ready" && !s.parent_story_id)!;
      const later = new Date(Date.now() + 60_000).toISOString();
      for (const id of ["late-1", "late-2"]) store.stories.set(`${family.id}-${id}`, { ...first, id: `${family.id}-${id}`, created_at: later });
      expect(await getBookView(family.id)).toMatchObject({ added_since_build: 1, added_stories_since_build: 2 });
      vi.stubEnv("FLAGS_ON", "v1"); // чат 2A: флаг выключен — откат v1 (none теперь = v2+)
      expect(await getBookView(family.id)).toMatchObject({ added_since_build: 2, added_stories_since_build: null });
    } finally {
      vi.unstubAllEnvs();
    }
  }, 60_000);
});

describe("#558 «Готово для книги»: главы-разделы, как в оглавлении PDF (флаг book_assembler)", () => {
  it("раздел с любым числом рассказов — одна глава; рассказ без раздела — сам себе глава", () => {
    const s = (id: string, block: Story["block"]) => ({ id, block });
    expect(countBookSections([])).toBe(0);
    // пример из issue: «Корни» — 2 рассказа в главе + рассказ после сборки, «Детство» — 1 рассказ → 2 главы, 4 рассказа
    expect(countBookSections([s("a", "roots"), s("b", "roots"), s("c", "roots"), s("d", "childhood")])).toBe(2);
    expect(countBookSections([s("a", "roots"), s("b", null), s("c", null)])).toBe(3);
  });

  it("с флагом — sections_ready = число разделов демо-книги, chapters_ready (рассказы) прежний; без флага — null", async () => {
    const family = await demoFamily();
    const blocks = new Set(DEMO_STORIES.map((d) => d.block)).size;
    vi.stubEnv("FLAGS_ON", "v1,book_assembler");
    try {
      const on = await getBookView(family.id);
      expect(on.chapters_ready).toBe(7);
      expect(on.sections_ready).toBe(blocks);
      vi.stubEnv("FLAGS_ON", "v1"); // чат 2A: флаг выключен — откат v1 (none теперь = v2+)
      const off = await getBookView(family.id);
      expect(off.chapters_ready).toBe(7);
      expect(off.sections_ready).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
