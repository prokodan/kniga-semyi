// Л4e (#1323, флаг book_any_lang): история на языке рассказа без русского посредника — редактор пишет на языке рассказа,
// переводы — с оригинала по одному на язык книги, русский — только если он в книге. Без флага / русский рассказ / язык
// ниже ступени — прежний путь через русский, те же вызовы ИИ (байт в байт). Хранилище в памяти, ИИ — заглушка.
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { promptAddenda } from "@/lib/ai/prompts";
import { storyLang, storyNeedsCheck, storyOriginal, storyTextFor, textHash } from "@/lib/book/texts";
import type { BookLang, Story } from "@/lib/types";
import { createPipeline } from "./engine";
import { nativeStoryLang, type NativeStoryCtx } from "./native";
import { MemoryPipelineRepo } from "./repo";
import type { StoredStages } from "@/lib/book/assemble/native-stage";

const KK = "Мен он тоғызыншы жылы ауылда тудым. Әкем колхозда жұмыс істеді, анам мектепте бала оқытты. Біз үлкен үйде тұрдық, бәрі бірге болдық.";
const EN = "I was born in a small town by the river in nineteen fifty. My father worked at the mill and my mother kept the house and the garden.";
const RU = "Я родился в маленьком городе у реки. Отец работал на мельнице, а мама вела дом и огород, мы жили все вместе.";

function story(id: string, transcript: string): Story {
  const at = new Date(Date.UTC(2026, 11, 17, 10, 0)).toISOString();
  return {
    id,
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: `q-${id}`,
    block: "childhood",
    audio_url: null,
    duration_sec: null,
    transcript,
    text_ru: null,
    text_ko: null,
    title: null,
    title_ko: null,
    quote: null,
    quote_ko: null,
    facts: [],
    followups: [],
    status: "uploaded",
    error: null,
    sort_order: null,
    created_at: at,
    updated_at: at,
  };
}

type Call = { step: AiStep; input: Record<string, unknown> };

/** Заглушка ИИ: редактор возвращает расшифровку как есть (на её языке), переводчик — «[from→to] текст». */
function stubAi(calls: Call[]) {
  return {
    run: (async (step: AiStep, input: AiInput<AiStep>) => {
      calls.push({ step, input: input as Record<string, unknown> });
      if (step === "edit") {
        const i = input as AiInput<"edit">;
        return { text_ru: i.transcript, title: "Заголовок", quote: "", facts: [] } satisfies AiOutput<"edit">;
      }
      if (step === "translate") {
        const i = input as AiInput<"translate">;
        const tag = `[${i.from ?? "ru"}→${i.to ?? "ko"}]`;
        return { text_ko: `${tag} ${i.text_ru}`, title_ko: `${tag} ${i.title}`, quote_ko: "", names: [] } as AiOutput<"translate">;
      }
      throw new Error(`шаг ${step} не ждали`);
    }) as never,
  };
}

function setup(o: { langs: BookLang[]; transcript: string; ctx?: Partial<NativeStoryCtx> | null; stages?: StoredStages }) {
  const calls: Call[] = [];
  const repo = new MemoryPipelineRepo();
  repo.bookLangs.set("fam-1", o.langs);
  repo.add(story("s-1", o.transcript));
  const ctx: NativeStoryCtx | null =
    o.ctx === null ? null : { any: true, pilot: false, stages: o.stages ?? {}, langs: o.langs, spoken: null, ...(o.ctx ?? {}) };
  const pipeline = createPipeline({ ai: stubAi(calls), repo, native: async () => ctx });
  const rows = () => repo.texts.get("s-1") ?? [];
  return { pipeline, repo, calls, rows };
}

const on = (lang: string): StoredStages => ({ [lang]: { book_native: "on", updated_by: "t", updated_at: "2026-12-17" } });

describe("Л4e: история на языке рассказа", () => {
  it("рассказ kk, книга kk — редактор на казахском, перевода нет, русского текста истории нигде нет", async () => {
    const { pipeline, repo, calls, rows } = setup({ langs: ["kk"], transcript: KK });
    const r = await pipeline.processStory("s-1");
    expect(r.status).toBe("ready");
    expect(calls.map((c) => c.step)).toEqual(["edit"]);
    expect(calls[0]!.input.lang).toBe("kk");
    expect(promptAddenda("edit", calls[0]!.input)).toContain("native");
    const s = repo.stories.get("s-1")!;
    expect([s.text_ru, s.title, s.quote, s.text_ko]).toEqual([null, null, null, null]);
    expect(rows().map((r) => r.lang)).toEqual(["kk"]);
    expect(rows()[0]).toMatchObject({ is_original: true, text: KK });
    const story1 = (await repo.getStory("s-1"))!;
    expect(storyLang(story1, rows())).toBe("kk");
    expect(storyOriginal(story1, rows())?.text).toBe(KK);
    expect(storyTextFor(story1, rows(), ["ru"])?.lang).toBe("kk"); // русского нет — показ оригинала, без круга kk → ru → kk
  });

  it("рассказ en, книга en,ru — ru = один перевод en → ru, корейского нет", async () => {
    const { pipeline, repo, calls, rows } = setup({ langs: ["en", "ru"], transcript: EN, stages: on("en") });
    expect((await pipeline.processStory("s-1")).status).toBe("ready");
    const tr = calls.filter((c) => c.step === "translate");
    expect(tr).toHaveLength(1);
    expect(tr[0]!.input).toMatchObject({ from: "en", to: "ru", text_ru: EN });
    expect(repo.stories.get("s-1")!.text_ru).toBeNull(); // колонка пуста: перевод — строкой story_texts
    const ru = rows().find((r) => r.lang === "ru")!;
    expect(ru).toMatchObject({ is_original: false, text: `[en→ru] ${EN}`, source_hash: textHash(EN) });
    expect(rows().map((r) => r.lang).sort()).toEqual(["en", "ru"]);
    // страница книги ru — перевод; оригинал — английский
    const s = (await repo.getStory("s-1"))!;
    expect(storyTextFor(s, rows(), ["ru"])?.text).toBe(`[en→ru] ${EN}`);
    expect(storyLang(s, rows())).toBe("en");
  });

  it("рассказ kk, книга ru,ko — два перевода с оригинала (kk → ru, kk → ko), без круга через русский", async () => {
    const { pipeline, calls, rows } = setup({ langs: ["ru", "ko"], transcript: KK });
    await pipeline.processStory("s-1");
    const tr = calls.filter((c) => c.step === "translate").map((c) => `${c.input.from}→${c.input.to}:${String(c.input.text_ru).slice(0, 10)}`);
    expect(tr).toEqual([`kk→ru:${KK.slice(0, 10)}`, `kk→ko:${KK.slice(0, 10)}`]);
    // в корейском кириллицы не бывает: заглушка вернула казахский текст — его транслитерирует защита #163
    expect(rows().find((r) => r.lang === "ko")?.text?.startsWith("[kk→ko] ")).toBe(true);
    expect(rows().find((r) => r.lang === "ru")?.text).toBe(`[kk→ru] ${KK}`);
  });

  it("старая семья ru,ko и русский рассказ — те же шаги и вызовы, что без Л4e (байт в байт)", async () => {
    const a = setup({ langs: ["ru", "ko"], transcript: RU });
    const b = setup({ langs: ["ru", "ko"], transcript: RU, ctx: null });
    await a.pipeline.processStory("s-1");
    await b.pipeline.processStory("s-1");
    expect(a.calls).toEqual(b.calls);
    expect(a.calls[0]!.input).not.toHaveProperty("lang");
    const row = (x: typeof a) => ({ ...x.repo.stories.get("s-1")!, updated_at: "" });
    expect(row(a)).toEqual(row(b));
    expect(a.rows()).toEqual(b.rows());
    expect(a.repo.stories.get("s-1")!.text_ru).toBe(RU);
  });

  it("без флага book_any_lang — казахский рассказ через русский, как до Л4e", async () => {
    const a = setup({ langs: ["ru", "kk"], transcript: KK, ctx: { any: false } });
    const b = setup({ langs: ["ru", "kk"], transcript: KK, ctx: null });
    await a.pipeline.processStory("s-1");
    await b.pipeline.processStory("s-1");
    expect(a.calls).toEqual(b.calls);
    expect(a.calls[0]!.input).not.toHaveProperty("lang");
    expect(a.rows().some((r) => r.is_original)).toBe(false);
  });

  it("язык ниже ступени on (en по умолчанию off) — путь через русский; pilot — только семье с book_native_lang", async () => {
    const off = setup({ langs: ["en", "ru"], transcript: EN });
    await off.pipeline.processStory("s-1");
    expect(off.calls[0]!.input).not.toHaveProperty("lang");
    const pilot = { en: { book_native: "pilot" as const, updated_by: "t", updated_at: "x" } };
    expect(nativeStoryLang({ transcript: EN, followups: [] }, { any: true, pilot: false, stages: pilot, langs: ["en"], spoken: null })).toBeNull();
    expect(nativeStoryLang({ transcript: EN, followups: [] }, { any: true, pilot: true, stages: pilot, langs: ["en"], spoken: null })).toBe("en");
  });

  it("пересборка с edit — оригинал и переводы заново; с перевода — оригинал остаётся", async () => {
    const { pipeline, calls, rows } = setup({ langs: ["kk", "ru"], transcript: KK });
    await pipeline.processStory("s-1");
    expect(calls.map((c) => c.step)).toEqual(["edit", "translate"]);
    await pipeline.rebuild("s-1", "translate");
    await pipeline.processStory("s-1");
    expect(calls.map((c) => c.step)).toEqual(["edit", "translate", "translate"]);
    expect(rows().find((r) => r.is_original)?.text).toBe(KK);
    await pipeline.rebuild("s-1", "edit");
    await pipeline.processStory("s-1");
    expect(calls.map((c) => c.step)).toEqual(["edit", "translate", "translate", "edit", "translate"]);
    expect(rows().map((r) => r.lang).sort()).toEqual(["kk", "ru"]);
  });

  it("#1322: правка семьи на языке перевода не перетирается; оригинал изменился — флажок «проверьте»", async () => {
    const { pipeline, repo, rows } = setup({ langs: ["kk", "ru"], transcript: KK });
    await pipeline.processStory("s-1");
    const s = (await repo.getStory("s-1"))!;
    // семья поправила русский перевод (как /api/stories/[id]/edit: origin family, хэш оригинала)
    repo.texts.set("s-1", rows().map((r) => (r.lang === "ru" ? { ...r, text: "Правка семьи", origin: "family" as const, source_hash: textHash(KK) } : r)));
    expect(storyNeedsCheck(s, rows(), "ru")).toBe(false);
    await pipeline.rebuild("s-1", "translate");
    await pipeline.processStory("s-1");
    expect(rows().find((r) => r.lang === "ru")?.text).toBe("Правка семьи");
    // оригинал поправили — правка перевода сохранена, но просит проверки
    repo.texts.set("s-1", rows().map((r) => (r.is_original ? { ...r, text: `${KK} Тағы бір сөйлем.` } : r)));
    expect(storyNeedsCheck(s, rows(), "ru")).toBe(true);
    expect(storyNeedsCheck(s, rows(), "kk")).toBe(false);
  });

  it("редактор исказил слова рассказчика (год словами → цифры) — текст истории словами рассказчика (правило Л4a)", async () => {
    const calls: Call[] = [];
    const repo = new MemoryPipelineRepo();
    repo.bookLangs.set("fam-1", ["kk"]);
    repo.add(story("s-1", KK));
    const ai = {
      run: (async (step: AiStep, input: AiInput<AiStep>) => {
        calls.push({ step, input: input as Record<string, unknown> });
        return { text_ru: KK.replace("он тоғызыншы жылы", "1919 жылы"), title: "Ауыл", quote: "", facts: [] };
      }) as never,
    };
    const pipeline = createPipeline({ ai, repo, native: async () => ({ any: true, pilot: false, stages: {}, langs: ["kk"], spoken: null }) });
    await pipeline.processStory("s-1");
    expect(repo.texts.get("s-1")?.find((r) => r.is_original)?.text).toBe(KK);
  });
});
