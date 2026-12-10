import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const holder = vi.hoisted(() => ({ store: null as unknown, queued: [] as { kind: string; key?: string; payload?: Record<string, unknown> }[], enqueue: "queued" as "queued" | "duplicate" | false }));
vi.mock("@/lib/db/storage/server", () => ({ objectStoreOrNull: () => holder.store }));
vi.mock("@/lib/jobs/client", () => ({
  enqueueJob: vi.fn(async (spec: { kind: string; key?: string; payload?: Record<string, unknown> }) => {
    if (holder.enqueue) holder.queued.push(spec);
    return holder.enqueue;
  }),
}));
vi.mock("./pdf/render", async (orig) => {
  const m = await orig<typeof import("./pdf/render")>();
  return { ...m, renderBook: vi.fn(m.renderBook) };
});

import type { Story } from "@/lib/types";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { BUCKETS } from "@/lib/db";
import { bookInputHash, bookProgress, buildStalled, PDF_LAYOUT_VERSION, queueBookPdf, runBookPdf, type PdfRun, type PdfStep } from "./background";
import { bookPdf, getBookView, latestBook } from "./build";
import { DEMO_BOOK, DEMO_STORIES } from "./pdf/demo";
import { renderBook } from "./pdf/render";

const render = vi.mocked(renderBook);

async function demoFamily(chapters = 3) {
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
  return { family, store };
}

const run = (over: Partial<PdfRun> = {}): PdfRun => ({ now: () => Date.now(), deadline: Date.now() + 50_000, attempt: 1, maxAttempts: 3, origin: "https://kniga.example", ...over });

/** Прогнать цепочку так, как её ведёт очередь: этап за этапом, then → следующий запуск. Возвращает пройденные этапы и ход после каждого. */
async function drive(familyId: string, first: PdfStep = "chapters", over: Partial<PdfRun> = {}) {
  const steps: PdfStep[] = [];
  const pcts: number[] = [];
  let step: PdfStep | null = first;
  while (step) {
    steps.push(step);
    const r = await runBookPdf(familyId, step, run(over));
    pcts.push(bookProgress(await latestBook(familyId)).pct);
    step = r.next;
  }
  return { steps, pcts };
}

beforeEach(() => {
  render.mockClear();
  holder.queued.length = 0;
  holder.enqueue = "queued";
  holder.store = null;
});

describe("book.pdf: этапы и прогресс (память)", () => {
  it("главы → вёрстка → сохранение; прогресс растёт, книга готова, PDF отдаётся", async () => {
    const { family } = await demoFamily();
    const q = await queueBookPdf(family.id, "https://kniga.example");
    expect(q.state).toBe("queued");
    expect(q.progress).toEqual(expect.objectContaining({ active: true, stage: "queued", pct: 0 }));
    expect(holder.queued).toEqual([{ kind: "book.pdf", key: `book.pdf:${family.id}`, payload: { family: family.id, step: "chapters" }, maxAttempts: 3 }]);
    expect((await getBookView(family.id)).status).toBe("building");

    const { steps, pcts } = await drive(family.id);
    expect(steps).toEqual(["chapters", "layout", "save"]);
    expect(pcts.slice(0, 2)).toEqual([20, 85]); // после сохранения сборка закончена — progress.active = false
    expect(pcts[2]).toBe(0);
    expect(render).toHaveBeenCalledTimes(1);

    const view = await getBookView(family.id);
    expect(view).toEqual(expect.objectContaining({ status: "ready", has_pdf: true, error: null, progress: expect.objectContaining({ active: false }) }));
    expect(view.page_count).toBeGreaterThan(0);
    const file = await bookPdf(family.id);
    expect(file && "pdf" in file && file.pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const book = await latestBook(family.id);
    expect((book?.cover as { build?: unknown }).build).toBeUndefined();
    expect(typeof (book?.cover as { pdfHash?: unknown }).pdfHash).toBe("string");
  });

  it("повтор с тем же составом не верстает заново; книга снова «готова»", async () => {
    const { family } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    expect(render).toHaveBeenCalledTimes(1);
    const first = await latestBook(family.id);

    await queueBookPdf(family.id, "https://kniga.example");
    const { steps } = await drive(family.id);
    expect(steps).toEqual(["chapters"]); // на первом же этапе: хэш совпал, PDF на месте
    expect(render).toHaveBeenCalledTimes(1);
    const again = await latestBook(family.id);
    expect(again?.status).toBe("ready");
    expect(again?.pdf_url).toBe(first?.pdf_url);
    expect((again?.cover as { pdfHash?: string }).pdfHash).toBe((first?.cover as { pdfHash?: string }).pdfHash);
  });

  it("новая глава меняет состав — вёрстка заново", async () => {
    const { family, store } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    const hash1 = ((await latestBook(family.id))?.cover as { pdfHash: string }).pdfHash;

    const any = [...store.stories.values()].find((s) => s.family_id === family.id)!;
    store.stories.set("new-1", { ...any, id: "new-1", title: "Другая глава", created_at: "2026-12-01T10:00:00Z" });
    await queueBookPdf(family.id, "https://kniga.example");
    const { steps } = await drive(family.id);
    expect(steps).toEqual(["chapters", "layout", "save"]);
    expect(render).toHaveBeenCalledTimes(2);
    expect(((await latestBook(family.id))?.cover as { pdfHash: string }).pdfHash).not.toBe(hash1);
  });

  it("запуск, пока сборка идёт, — duplicate без второго задания", async () => {
    const { family } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    holder.queued.length = 0;
    const again = await queueBookPdf(family.id, "https://kniga.example");
    expect(again.state).toBe("duplicate");
    expect(again.progress.active).toBe(true);
    expect(holder.queued).toHaveLength(0);
  });

  it("очереди нет (enqueue → false) — inline, строка книги как была", async () => {
    const { family } = await demoFamily();
    holder.enqueue = false;
    const q = await queueBookPdf(family.id, "https://kniga.example");
    expect(q.state).toBe("inline");
    expect((await getBookView(family.id)).status).toBe("draft");
  });

  it("сбой этапа: повтор по backoff, на последней попытке — failed с тёплым текстом, прежний PDF остаётся", async () => {
    const { family } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    const before = await latestBook(family.id);

    const { store } = { store: getFamilyStore() as MemoryFamilyStore };
    const any = [...store.stories.values()].find((s) => s.family_id === family.id)!;
    store.stories.set("new-2", { ...any, id: "new-2", title: "Ещё глава", created_at: "2026-12-02T10:00:00Z" });
    await queueBookPdf(family.id, "https://kniga.example");
    await runBookPdf(family.id, "chapters", run());
    render.mockRejectedValueOnce(new Error("секретный текст рассказа"));
    await expect(runBookPdf(family.id, "layout", run({ attempt: 1 }))).rejects.toThrow();
    expect((await getBookView(family.id)).status).toBe("building"); // ещё повторится

    render.mockRejectedValueOnce(new Error("секретный текст рассказа"));
    await expect(runBookPdf(family.id, "layout", run({ attempt: 3 }))).rejects.toThrow();
    const view = await getBookView(family.id);
    expect(view.status).toBe("failed");
    expect(view.error).toMatch(/Не получилось собрать книгу/);
    expect(view.error).not.toMatch(/секретный/);
    expect(view.has_pdf).toBe(true);
    expect((await latestBook(family.id))?.pdf_url).toBe(before?.pdf_url);
  });

  it("зависшая сборка (нет движения > 15 мин) — failed на экране, кнопка снова доступна", async () => {
    const { family } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    const book = await latestBook(family.id);
    const later = Date.now() + 16 * 60_000;
    expect(bookProgress(book, later).active).toBe(false);
    expect(buildStalled(book, later)).toBe(true);
    expect(bookProgress(book).active).toBe(true);
  });

  it("глава без семьи — failed, без исключения", async () => {
    const r = await runBookPdf(crypto.randomUUID(), "chapters", run());
    expect(r).toEqual({ note: { skipped: "no_family" }, next: null });
  });
});

describe("book.pdf: хранилище, имя по хэшу, склейка этапов", () => {
  it("PDF — в хранилище под именем-хэшем; повтор не пишет второй; старый файл убирается", async () => {
    holder.store = new MemoryObjectStore();
    const store = holder.store as MemoryObjectStore;
    const { family, store: fam } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    const b1 = await latestBook(family.id);
    expect(b1?.pdf_url).toMatch(new RegExp(`^${family.id}/kniga-[0-9a-f]{24}\\.pdf$`));
    expect(await store.head(BUCKETS.books, b1!.pdf_url!)).not.toBeNull();

    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    expect(render).toHaveBeenCalledTimes(1);

    const any = [...fam.stories.values()].find((s) => s.family_id === family.id)!;
    fam.stories.set("new-3", { ...any, id: "new-3", title: "Новая глава", created_at: "2026-12-03T10:00:00Z" });
    await queueBookPdf(family.id, "https://kniga.example");
    await drive(family.id);
    const b2 = await latestBook(family.id);
    expect(b2?.pdf_url).not.toBe(b1?.pdf_url);
    await new Promise((r) => setTimeout(r, 10));
    expect(await store.head(BUCKETS.books, b1!.pdf_url!)).toBeNull();
    expect(await store.head(BUCKETS.books, b2!.pdf_url!)).not.toBeNull();
  });

  it("повтор «вёрстки» после сбоя между этапами берёт готовый PDF из хранилища", async () => {
    holder.store = new MemoryObjectStore();
    const { family } = await demoFamily();
    await queueBookPdf(family.id, "https://kniga.example");
    await runBookPdf(family.id, "chapters", run());
    await runBookPdf(family.id, "layout", run());
    expect(render).toHaveBeenCalledTimes(1);
    const r = await runBookPdf(family.id, "layout", run()); // задание упало до отметки done и пошло по второму кругу
    expect(r.note).toEqual(expect.objectContaining({ reused: 1 }));
    expect(render).toHaveBeenCalledTimes(1);
  });

  it("большой бюджет (контейнер): этапы склеиваются в одном запуске; на Vercel — по этапу", async () => {
    const a = await demoFamily();
    await queueBookPdf(a.family.id, "https://kniga.example");
    const r = await runBookPdf(a.family.id, "chapters", run({ deadline: Date.now() + 10 * 60_000 }));
    expect(r.next).toBeNull();
    expect((await getBookView(a.family.id)).status).toBe("ready");

    const b = await demoFamily();
    await queueBookPdf(b.family.id, "https://kniga.example");
    const r2 = await runBookPdf(b.family.id, "chapters", run({ deadline: Date.now() + 50_000 }));
    expect(r2.next).toBe("layout");
  });
});

describe("хэш состава", () => {
  const base = () => ({ ...DEMO_BOOK, voiceUrl: (id: string) => `https://x/listen/${id}` });

  it("стабилен; фото — по байтам; дата сборки не влияет; ссылки голосов и текст влияют", () => {
    const h = bookInputHash(base());
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(bookInputHash(base())).toBe(h);
    expect(bookInputHash({ ...base(), builtAt: new Date() })).toBe(h);
    expect(bookInputHash({ ...base(), photo: Buffer.from("a") })).not.toBe(bookInputHash({ ...base(), photo: Buffer.from("b") }));
    expect(bookInputHash({ ...base(), photo: Buffer.from("a") })).toBe(bookInputHash({ ...base(), photo: Buffer.from("a") }));
    expect(bookInputHash({ ...base(), voiceUrl: (id) => `https://y/listen/${id}` })).not.toBe(h);
    expect(bookInputHash({ ...base(), title: "Другое название" })).not.toBe(h);
    expect(PDF_LAYOUT_VERSION).toBeGreaterThan(0);
  });
});
