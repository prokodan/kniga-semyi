// [Л9a] #1391: перевод истории с оригинала запоминает написания имён (как ru → ko #121 и ru → kk #298); у оригинала
// по-английски имя ответа переводчика («Tom») — под именем словаря («Том»). Хранилище в памяти, ИИ — заглушка.
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import type { BookLang, FamilyEntity, Story } from "@/lib/types";
import type { StoredStages } from "@/lib/book/assemble/native-stage";
import { createPipeline } from "./engine";
import { MemoryPipelineRepo } from "./repo";

const EN = "I was born in a small town by the river in 1950. My brother Tom worked at the mill and my mother kept the house.";

function story(transcript: string): Story {
  const at = new Date(Date.UTC(2026, 11, 18, 9, 0)).toISOString();
  return {
    id: "s-1", family_id: "fam-1", storyteller_id: "st-1", session_id: null, parent_story_id: null, question_id: "q-1", block: "childhood",
    audio_url: null, duration_sec: null, transcript, text_ru: null, text_ko: null, title: null, title_ko: null, quote: null, quote_ko: null,
    facts: [], followups: [], status: "uploaded", error: null, sort_order: null, created_at: at, updated_at: at,
  };
}

const entity = (id: string, name_ru: string): FamilyEntity =>
  ({ id, family_id: "fam-1", kind: "person", name_ru, name_ko: null, name_kk: null, description: null, story_ids: ["s-1"], source: "auto", updated_at: "2026-12-18" }) as unknown as FamilyEntity;

function run(langs: BookLang[], names: { ru: string; ko: string }[], text: (to: string) => string) {
  const repo = new MemoryPipelineRepo();
  repo.bookLangs.set("fam-1", langs);
  repo.add(story(EN));
  repo.entities = [entity("e-tom", "Том")];
  const ai = {
    run: (async (step: AiStep, input: AiInput<AiStep>) => {
      if (step === "edit") return { text_ru: (input as AiInput<"edit">).transcript, title: "Title", quote: "", facts: [] } satisfies AiOutput<"edit">;
      const i = input as AiInput<"translate">;
      return { text_ko: text(i.to ?? "ko"), title_ko: "", quote_ko: "", names } as AiOutput<"translate">;
    }) as never,
  };
  const stages: StoredStages = { en: { book_native: "on", updated_by: "t", updated_at: "2026-12-17" } };
  const pipeline = createPipeline({ ai, repo, native: async () => ({ any: true, pilot: false, stages, langs, spoken: null }) });
  return { pipeline, repo };
}

describe("#1391 перевод с оригинала запоминает написание имени", () => {
  it("en → ko: «Tom → 톰» от переводчика — в словарь семьи под «Том»", async () => {
    const { pipeline, repo } = run(["en", "ko"], [{ ru: "Tom", ko: "톰" }], () => "1950년에 강가의 작은 마을에서 태어났다. 형 톰은 방앗간에서 일했다.");
    expect((await pipeline.processStory("s-1")).status).toBe("ready");
    expect(repo.entities.find((e) => e.id === "e-tom")?.name_ko).toBe("톰");
  });

  it("en → kk: казахское написание из перевода — в name_kk", async () => {
    const { pipeline, repo } = run(["en", "kk"], [], () => "Мен 1950 жылы өзен жағасындағы шағын қалада тудым. Ағам Том диірменде жұмыс істеді.");
    expect((await pipeline.processStory("s-1")).status).toBe("ready");
    expect((repo.entities.find((e) => e.id === "e-tom") as unknown as { name_kk?: string }).name_kk).toBe("Том");
  });
});
