// [Л7-аудит] Общий стенд тестов матрицы для конвейера истории: настоящий lib/pipeline/engine.ts на хранилище в памяти.
// ИИ — заглушка, которая отвечает на том языке, о котором её просят: редактор — на языке входа (lang), переводчик — тот
// же рассказ на языке назначения (параллельные образцы dims.ts). Так проверяется маршрут текстов в коде продукта.
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import type { StoredStages } from "@/lib/book/assemble/native-stage";
import { createPipeline } from "@/lib/pipeline/engine";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import type { NativeStoryCtx } from "@/lib/pipeline/native";
import { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import type { BookLang, Story } from "@/lib/types";
import { SAMPLES, hasTr, spokenOf, type StoryLang } from "./dims";

export function story(transcript: string): Story {
  const at = new Date(Date.UTC(2026, 11, 18, 10, 0)).toISOString();
  return {
    id: "s-1", family_id: "fam-1", storyteller_id: "st-1", session_id: null, parent_story_id: null, question_id: "q-1", block: "childhood",
    audio_url: null, duration_sec: null, transcript, text_ru: null, text_ko: null, title: null, title_ko: null, quote: null, quote_ko: null,
    facts: [], followups: [], status: "uploaded", error: null, sort_order: null, created_at: at, updated_at: at,
  } as Story;
}

export const TITLES: Record<StoryLang, string> = { ru: "Детство", kk: "Балалық шақ", ko: "어린 시절", en: "Childhood", uk: "Дитинство", tr: "Çocukluk" };

export type Call = { step: AiStep; from?: string; to?: string; lang?: string };

/** Заглушка ИИ: редактор пишет на языке входа (lang), переводчик отдаёт параллельный образец на языке назначения. */
export function stubAi(calls: Call[]) {
  return {
    run: (async (step: AiStep, input: AiInput<AiStep>) => {
      if (step === "edit") {
        const i = input as AiInput<"edit">;
        calls.push({ step, lang: i.lang ?? "ru" });
        return { text_ru: i.transcript, title: TITLES[(i.lang ?? "ru") as StoryLang], quote: "", facts: [] } satisfies AiOutput<"edit">;
      }
      if (step === "translate") {
        const i = input as AiInput<"translate">;
        const from = i.from ?? "ru";
        const to = i.to ?? "ko";
        calls.push({ step, from, to });
        // перевод образца — тот же рассказ на языке назначения (параллельные образцы dims.ts): сторожа перевода в коде
        // продукта (буквы языка, годы, имена) видят правдоподобный текст, а не пометку заглушки
        const out = SAMPLES[to as StoryLang];
        return { text_ko: out.text, title_ko: TITLES[to as StoryLang], quote_ko: "", names: [] } as AiOutput<"translate">;
      }
      throw new Error(`шаг ${step} не ждали`);
    }) as never,
  };
}

export const ALL_ON = Object.fromEntries((["kk", "ko", "en", "uk", "tr"] as const).map((l) => [l, { book_native: "on", updated_by: "audit", updated_at: "2026-12-18" }])) as StoredStages;

/**
 * Прогон истории через настоящий конвейер. `tr` — флаг lang_tr семьи (ТР4 #1547): по умолчанию включён, если в книге есть
 * турецкий (семья с tr его выбрала под флагом). Языки книги для сборки на языке рассказа — как в проде (lib/pipeline/index.ts):
 * effectiveBookLangs с флагами семьи; у наборов матрицы (1–2 разрешённых языка) это ровно o.langs.
 */
export async function run(o: { told: StoryLang; langs: readonly BookLang[]; any: boolean; tr?: boolean; stages?: StoredStages; transcript?: string; spoken?: readonly string[] | null }) {
  const calls: Call[] = [];
  const repo = new MemoryPipelineRepo();
  repo.bookLangs.set("fam-1", [...o.langs]);
  repo.bookAnyOn = o.any; // Л8a (A-01): хранилище видит book_any_lang семьи, как в проде (опция bookAny ← bookLangFlags)
  repo.langTrOn = o.tr ?? hasTr(o.langs); // ТР4: и lang_tr семьи (ТР3 #1529)
  repo.add(story(o.transcript ?? SAMPLES[o.told].text));
  const langs = effectiveBookLangs({ book_langs: [...o.langs] }, { kk: repo.langKkOn, any: o.any, tr: repo.langTrOn });
  const ctx: NativeStoryCtx = { any: o.any, pilot: false, stages: o.stages ?? ALL_ON, langs, spoken: o.spoken === undefined ? spokenOf(o.told) : o.spoken };
  const pipeline = createPipeline({ ai: stubAi(calls), repo, native: async () => (o.any ? ctx : null) });
  const r = await pipeline.processStory("s-1");
  const s = repo.stories.get("s-1")!;
  const rows = repo.texts.get("s-1") ?? [];
  /** Текст истории на языке: строка story_texts, у ru / ko — ещё и колонка */
  const textIn = (l: BookLang): string | null => rows.find((x) => x.lang === l)?.text ?? (l === "ru" ? s.text_ru : l === "ko" ? s.text_ko : null) ?? null;
  const translatedTo = calls.filter((c) => c.step === "translate").map((c) => c.to!);
  return { status: r.status, calls, rows, s, textIn, translatedTo, original: rows.find((x) => x.is_original)?.lang ?? "ru" };
}
