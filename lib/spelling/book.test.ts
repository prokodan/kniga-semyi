// Чат U: PDF книги собирается с правками имён семьи (без пересборки глав и без ИИ). Память, без Supabase;
// текст PDF читаем mupdf (WASM).
import * as mupdf from "mupdf";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import type { Story } from "@/lib/types";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { bookPdf, buildBook } from "@/lib/book/build";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { familySpeller } from "./index";
import { saveSpelling } from "./store";

async function family(): Promise<string> {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Книга семьи Тен",
    gift_date: null,
    contact: null,
    storyteller: { name: "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
  });
  const d = DEMO_STORIES[0]!;
  const story: Story = {
    ...d,
    id: crypto.randomUUID(),
    family_id: family.id,
    storyteller_id: storyteller.id,
    session_id: null,
    question_id: null,
    audio_url: null,
    duration_sec: 300,
    title: "Учительница",
    quote: "Галю Тэнг я увидел в шестьдесят третьем.",
    text_ru: "В шестьдесят третьем увидел Галю Тэнг, учительницу. С Галей Тэнг мы прожили сорок лет, и Күлшатты тоже позвали.",
    title_ko: "선생님",
    quote_ko: "갈랴 텡을 처음 봤다.",
    text_ko: "1963년에 갈랴 텡을 처음 봤다. 갈랴 텡과 사십 년을 함께 살았다.",
    transcript: "…",
    facts: [],
    followups: [],
    error: null,
    updated_at: d.created_at,
  };
  store.stories.set(story.id, story);
  return family.id;
}

async function pdfText(familyId: string): Promise<string> {
  const file = await bookPdf(familyId);
  if (!file || !("pdf" in file)) throw new Error("нет PDF");
  const doc = mupdf.Document.openDocument(new Uint8Array(file.pdf), "application/pdf");
  let text = "";
  for (let i = 0; i < doc.countPages(); i++) text += doc.loadPage(i).toStructuredText("preserve-whitespace").asText();
  return text.replace(/[\s­-]+/g, "");
}

afterEach(() => vi.unstubAllEnvs());

describe("PDF книги с правками имён (name_spelling)", () => {
  it("правка «Галя Тэнг → Галя Тен», «갈랴 텡 → 갈랴 텐», «Күлшат → Күләш»: PDF собран с новым написанием, тексты в базе прежние", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const id = await family();
    await saveSpelling(id, { entity_id: null, source: "tree", from_ru: "Галя Тэнг", to_ru: "Галя Тен", from_ko: "갈랴 텡", to_ko: "갈랴 텐" });
    await saveSpelling(id, { entity_id: null, source: "names", from_ru: "Күлшат", to_ru: "Күләш" });
    expect((await buildBook(id, { origin: "https://kniga.example" })).status).toBe("ready");
    const text = await pdfText(id);
    expect(text).toContain("ГалюТен");
    expect(text).toContain("СГалейТен");
    expect(text).toContain("Күләшты");
    expect(text).not.toContain("Тэнг");
    expect(text).toContain("갈랴텐을");
    expect(text).not.toContain("텡");
    // в базе — как было
    const store = getFamilyStore() as MemoryFamilyStore;
    expect([...store.stories.values()].find((s) => s.family_id === id)!.text_ru).toContain("Галю Тэнг");
  }, 60_000);
});

describe("П3 (#1474): откат book_any_lang — правки имён в оригинале на языке рассказа применяются", () => {
  it("флаг выключен: оригинал kk — формы по правилам языка; перевод и русский — прежней заменой", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const id = await family();
    await saveSpelling(id, { entity_id: null, source: "names", from_ru: "Асан", to_ru: "Әлібек" });
    const sp = await familySpeller({ familyId: id, labs: [] });
    expect(sp.native).toBeTypeOf("function");
    expect(sp.native!("Асанға хат жаздым.", "kk")).toBe("Әлібекке хат жаздым.");
    // русский текст и перевод — тем же путём, что и до П3 (text)
    expect(sp.native!("Письмо Асану.", "ru")).toBe(sp.text("Письмо Асану.", "ru"));
  });
});
