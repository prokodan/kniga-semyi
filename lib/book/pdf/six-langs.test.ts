// [Ф-контроль]: рассказ на каждом из шести языков доходит до PDF книги на этом же языке — одной цепочкой, без пропусков между
// шагами: расшифровка → текст истории (конвейер) → глава книги → файл PDF. Флаги — как на запуске: book_any_lang и lang_tr
// включены, book_native_lang выключен (казахский редактируется на своём языке, остальные — через русский, лестница языков).
// Экраны того же пути до оплаты — e2e/lang-path.center.spec.ts; пары языков и вставки — any.test.ts. ИИ — заглушка, тексты вымышлены.
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import type { BookChapter, BookLang, Story } from "@/lib/types";
import { createPipeline } from "@/lib/pipeline/engine";
import { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import { readyChaptersAny } from "../chapters";
import { storyTextIn } from "../texts";
import { DEMO_BOOK } from "./demo";
import { renderBook } from "./render";

/** Один рассказ на шести языках: `mark` — слова, по которым узнаём его в PDF; `roots` — название главы. */
const TOLD: Record<BookLang, { title: string; text: string; mark: string; roots: string }> = {
  ru: { title: "Дом у реки", mark: "Соседи пели песни", roots: "Корни", text: "Мы жили в большом доме у реки. Соседи пели песни до самой ночи, а мы слушали их и смеялись. Весной вокруг цвели сады." },
  kk: { title: "Өзен жағасындағы үй", mark: "Көршілер ән айтатын", roots: "Тамырлар", text: "Біз өзен жағасындағы үлкен үйде тұрдық. Көршілер ән айтатын, біз тыңдап күлетін едік. Көктемде айналада бақтар гүлдейтін, бәрі өте әдемі болатын." },
  ko: { title: "강가의 집", mark: "이웃들은 노래를 불렀다", roots: "뿌리", text: "우리는 강가의 큰 집에서 살았다. 이웃들은 노래를 불렀다. 우리는 그 노래를 들으며 함께 웃었다. 봄이 되면 집 둘레에 꽃이 가득 피었고 마을은 참 아름다웠다." },
  en: { title: "The House by the River", mark: "The neighbours sang songs", roots: "Roots", text: "We lived in a big house by the river. The neighbours sang songs late into the night, and we listened to them and laughed. In spring the gardens were in bloom." },
  uk: { title: "Хата біля річки", mark: "Сусіди співали пісень", roots: "Коріння", text: "Ми жили у великій хаті біля річки. Сусіди співали пісень до самої ночі, а ми слухали їх і сміялися. Навесні довкола цвіли сади, і було дуже гарно." },
  tr: { title: "Nehir kenarındaki ev", mark: "Komşular şarkı söylerdi", roots: "Kökler", text: "Nehir kenarında büyük bir evde yaşıyorduk. Komşular şarkı söylerdi, biz de onları dinler ve gülerdik. İlkbaharda çevredeki bahçeler çiçek açardı, her yer çok güzeldi." },
};
const LANGS = Object.keys(TOLD) as BookLang[];
const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const NOW = "2026-12-26T00:00:00Z";

const told = (lang: BookLang): Story => ({
  id: "s-1", family_id: "fam-1", storyteller_id: ST, session_id: null, parent_story_id: null, question_id: "q-1", block: "roots",
  audio_url: null, duration_sec: null, transcript: TOLD[lang].text, text_ru: null, text_ko: null, title: null, title_ko: null,
  quote: null, quote_ko: null, facts: [], followups: [], status: "uploaded", error: null, sort_order: null, created_at: NOW, updated_at: NOW,
});

/** Редактор пишет на языке `lang` входа (без него — по-русски), переводчик — на языке назначения. */
const ai = {
  run: (async (step: AiStep, input: AiInput<AiStep>) => {
    if (step === "edit") {
      const t = TOLD[((input as { lang?: BookLang }).lang ?? "ru") as BookLang];
      return { text_ru: t.text, title: t.title, quote: "", facts: [] } satisfies AiOutput<"edit">;
    }
    if (step === "translate") {
      const t = TOLD[(input as AiInput<"translate">).to ?? "ko"];
      return { text_ko: t.text, title_ko: t.title, quote_ko: "", names: [] } as AiOutput<"translate">;
    }
    throw new Error(`шаг ${step} не ждали`);
  }) as never,
};

const chapterRow = (patch: Partial<BookChapter>): BookChapter =>
  ({
    id: crypto.randomUUID(), family_id: "fam-1", storyteller_id: ST, block: "roots", lang: "ru", title: null, text: "", captions: [], epigraph: null,
    story_order: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id),
    source_hash: "h1", scores: {}, checks: [], gaps: [], status: "ready", error: null, attempts: 1, created_at: NOW, updated_at: NOW,
    ...patch,
  }) as BookChapter;

function pdfText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  let out = "";
  for (let i = 0; i < doc.countPages(); i++) out += doc.loadPage(i).toStructuredText("preserve-whitespace").asText();
  return glued(out);
}
/** Без пробелов и переносов: в вёрстке фраза может лечь на две строки. */
const glued = (s: string) => s.replace(/[\s\u00ad\u2010-]+/g, "");

describe("шесть языков: рассказ → глава → PDF на языке рассказа", () => {
  it.each(LANGS)("%s", async (lang) => {
    const repo = new MemoryPipelineRepo();
    Object.assign(repo, { langKkOn: true, bookAnyOn: true, langTrOn: true });
    repo.bookLangs.set("fam-1", [lang]);
    repo.add(told(lang));
    const pipeline = createPipeline({ ai, repo, native: async () => ({ any: true, pilot: false, stages: {}, langs: [lang], spoken: [lang] }) });
    expect(await pipeline.processStory("s-1")).toMatchObject({ status: "ready", error: null });

    const story = (await repo.getStory("s-1"))!;
    const texts = repo.texts.get("s-1") ?? [];
    const own = storyTextIn(story, texts, lang);
    expect(own?.text, "текст рассказа на языке книги").toContain(TOLD[lang].mark);

    const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
    const base = { ...DEMO_BOOK, voiceUrl, builtAt: new Date(NOW) };
    let input: Parameters<typeof renderBook>[0];
    if (lang === "ru") {
      // книга только на русском — прежний документ (anyView = false)
      const demo = DEMO_BOOK.stories.find((s) => s.block === "roots")!;
      input = { ...base, langs: ["ru"], stories: [{ ...demo, text_ru: story.text_ru, title: story.title, text_ko: null, title_ko: null, quote: null, quote_ko: null }] };
    } else {
      // глава: оригинал на языке рассказа либо служебный русский текст и перевод с него — как их пишет сборщик
      const rows = story.text_ru
        ? [chapterRow({ text: story.text_ru, title: story.title }), chapterRow({ lang, text: own!.text!, title: own!.title })]
        : [chapterRow({ lang, text: own!.text!, title: own!.title, scores: { origin: lang } as BookChapter["scores"] })];
      const chapter = readyChaptersAny(rows, ST, [lang]).get("roots")!;
      expect(Object.keys(chapter.texts)).toEqual([lang]);
      input = { ...base, any: { langs: [lang], sections: [{ block: chapter.block, texts: chapter.texts, storyOrder: chapter.storyOrder, voiceUrl: voiceUrl("chapter") }] } };
    }

    const r = await renderBook(input);
    const pdf = pdfText(r.pdf);
    expect(pdf).toContain(glued(TOLD[lang].mark));
    // Русская книга печатает разделы заглавными, книги на других языках — обычными буквами.
    expect(pdf.toLowerCase()).toContain(glued(TOLD[lang].roots).toLowerCase());
    for (const other of LANGS.filter((l) => l !== lang)) expect(pdf, `в книге на ${lang} нет рассказа на ${other}`).not.toContain(glued(TOLD[other].mark));
    expect(r.missingKorean).toEqual([]);
  }, 60_000);
});
