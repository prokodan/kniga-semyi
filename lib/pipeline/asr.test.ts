// #418 (флаг spoken_mixed): смешанная речь kz / ua. RU+KR (general + koryo, без kz / ua) — вход transcribe и ключ
// ai_cache байт в байт как до #418, при любом положении флага; kz / ua — слова пакетов, transcribe.mixed.md,
// словарь семьи из слов пакетов, глава без «[неразборчиво]».
import path from "node:path";
import { describe, expect, it } from "vitest";
import { UA_PACK } from "@/content/packs/ua/pack";
import { loadPrompt, promptPath, promptVariant } from "@/lib/ai/prompts";
import { transcribeModelBody } from "@/lib/ai/providers/gemini";
import { inputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { nameHints } from "@/lib/interview/names";
import type { SpokenLang, Story } from "@/lib/types";
import { ASR_CASES, asrCasesLine, checkAsrCase } from "@/eval/asr-cases";
import { dictionaryWords, dropUnclear, dropUnclearShort, mixedInput, packAsrWords, wordsInText } from "./asr";
import { entitiesFromChapter } from "./entities";
import { MemoryPipelineRepo } from "./repo";
import { edit } from "./steps/edit";
import { transcribe } from "./steps/transcribe";

function story(over: Partial<Story> = {}): Story {
  const now = new Date().toISOString();
  return {
    id: "story-1",
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: "childhood-01",
    block: "childhood",
    audio_url: "fam-1/story-1.webm",
    duration_sec: 300,
    transcript: null,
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
    created_at: now,
    updated_at: now,
    ...over,
  };
}

async function runTranscribe(opts: { packs: string[]; spoken?: SpokenLang[]; mixedOn: boolean; spokenKkOn?: boolean }) {
  const repo = new MemoryPipelineRepo();
  repo.names.set("st-1", "Ким Анна");
  repo.audio.set("fam-1/story-1.webm", { data: Buffer.from("fake-audio-bytes"), mimeType: "audio/webm;codecs=opus" });
  repo.packs.set("fam-1", opts.packs);
  repo.mixedOn = opts.mixedOn;
  repo.spokenKkOn = opts.spokenKkOn ?? true;
  if (opts.spoken) repo.spoken.set("st-1", opts.spoken);
  repo.nameHints = async () => nameHints({ storytellerName: "Ким Анна" }, opts.packs);
  const inputs: AiInput<"transcribe">[] = [];
  const ai = {
    async run<S extends AiStep>(_step: S, input: AiInput<S>): Promise<AiOutput<S>> {
      inputs.push(input as AiInput<"transcribe">);
      return { text: "Мы жили в Уштабе.", language: "ru" } as unknown as AiOutput<S>;
    },
  };
  const patch = await transcribe({ story: story(), ai, repo, bank: { get: () => undefined } as never });
  return { input: inputs[0]!, patch };
}

/** Ключ ai_cache — ровно как в lib/ai/router.ts: sha256(шаг | версия промпта | вход после схемы). */
async function cacheKey(input: AiInput<"transcribe">): Promise<string> {
  const parsed = inputSchemas.transcribe.parse(input);
  const prompt = await loadPrompt("transcribe", promptVariant("transcribe", parsed));
  return sha256(`transcribe|${prompt.version}|${stableStringify(parsed)}`);
}

describe("смешанная речь (#418, флаг spoken_mixed)", () => {
  it("RU+KR (general + koryo, без kz / ua): вход transcribe и ключ ai_cache не меняются при включённом флаге", async () => {
    for (const spoken of [undefined, ["ru"], ["ru", "koryo"]] as (SpokenLang[] | undefined)[]) {
      for (const packs of [["general", "koryo"], ["general"]]) {
        const off = await runTranscribe({ packs, spoken, mixedOn: false });
        const on = await runTranscribe({ packs, spoken, mixedOn: true });
        expect(JSON.stringify(on.input)).toBe(JSON.stringify(off.input));
        expect(await cacheKey(on.input)).toBe(await cacheKey(off.input));
        expect(path.basename(promptPath("transcribe", undefined, promptVariant("transcribe", on.input)))).toBe("transcribe.md");
        expect(on.patch).toEqual(off.patch);
      }
    }
    expect(mixedInput(["general", "koryo"], null, ["Уштобе"])).toBeNull();
    expect(packAsrWords(["general", "koryo"])).toEqual([]);
    expect(dictionaryWords(["general", "koryo"])).toEqual([]);
  });

  it("А5: слова турецкого слоя — только рассказу по-турецки у семьи с турецкими традициями", () => {
    const tr = { languageHint: "tr" as const, spokenLangs: ["tr" as const], hints: ["Ayşe"], reconcile: ["Ayşe"] };
    const got = mixedInput(["general", "tr"], tr, undefined);
    expect(got).toMatchObject({ languageHint: "tr", spokenLangs: ["tr"], reconcile: ["Ayşe"] });
    expect(got!.hints[0]).toBe("Ayşe");
    expect(got!.hints).toEqual(expect.arrayContaining(["bayram", "kına gecesi", "sarma"]));
    // реалий соседей по СССР у турецкой семьи нет
    expect(got!.hints.some((h) => /[а-яё]/i.test(h))).toBe(false);
    // кореец в Турции: рассказ по-турецки, традиции корейские — без турецких слов; турецкие традиции с рассказом по-русски — вход прежний
    expect(mixedInput(["general", "koryo"], tr, undefined)).toBeNull();
    expect(mixedInput(["general", "tr"], null, ["Анна"])).toBeNull();
  });

  it("флаг выключен у семьи с kz / ua — вход как до #418", async () => {
    const off = await runTranscribe({ packs: ["general", "kz", "ua"], mixedOn: false });
    expect(off.input.languageHint).toBe("ru");
    expect(off.input.hints).toEqual(nameHints({ storytellerName: "Ким Анна" }, ["general", "kz", "ua"]));
  });

  it("kz без kk в языке рассказа: transcribe.mixed.md, слова пакета казахскими буквами, семья первой, сверка — прежняя", async () => {
    const { input, patch } = await runTranscribe({ packs: ["general", "kz"], spoken: ["ru"], mixedOn: true });
    expect(input.languageHint).toBe("mixed");
    expect(input.spokenLangs).toBeUndefined();
    expect(path.basename(promptPath("transcribe", undefined, promptVariant("transcribe", input)))).toBe("transcribe.mixed.md");
    expect(input.hints?.[0]).toBe("Ким Анна");
    for (const w of ["Жалайыр", "Ұлы жүз", "жеті ата", "көке", "нағашы", "текемет", "шаньги", "Тамбов"]) expect(input.hints, w).toContain(w);
    expect(input.hints).not.toContain("нагашы"); // русское написание казахского слова — нет
    expect(input.hints!.length).toBeLessThanOrEqual(150);
    expect(patch.transcript).toBe("Мы жили в Уштобе.");
  });

  it("kz + ua с ru+kk (spoken_kk): transcribe.kk.md, украинские и казахские слова в подсказках", async () => {
    const { input } = await runTranscribe({ packs: ["general", "kz", "ua"], spoken: ["ru", "kk"], mixedOn: true });
    expect(input.spokenLangs).toEqual(["ru", "kk"]);
    expect(path.basename(promptPath("transcribe", undefined, promptVariant("transcribe", input)))).toBe("transcribe.kk.md");
    for (const w of ["мамо", "тато", "бабуся", "Святвечір", "щедрівки", "ене", "көке"]) expect(input.hints, w).toContain(w);
    for (const w of ["мамо", "тато", "ене"]) expect(input.hints!.slice(0, 45), w).toContain(w);
  });

  it("ua: базовые слова только как подсказка модели (asr), не в hints пакета (сверка и переспрос их не видят), вопросы #281 не тронуты", () => {
    for (const w of ["бабуся", "мамо", "тато", "вареники", "кутя", "рушник", "Святвечер", "щедровки"]) expect(UA_PACK.asr, w).toContain(w);
    expect(UA_PACK.hints).toBeUndefined();
    // Л2d (#1309): каркас заполнен — переформулировки и Голодомор (add); asr — по-прежнему только подсказка модели
    expect(UA_PACK.ops.filter((o) => o.op === "add").map((o) => (o.op === "add" ? o.question.id : ""))).toEqual(["hardship-ua-01"]);
    expect(nameHints({}, ["general", "ua"])).not.toContain("мамо");
  });

  it("Gemini: mixed без spokenLangs — про казахские и украинские буквы; RU+KR — прежняя инструкция", () => {
    const text = (b: unknown) => (b as { contents: { parts: { text?: string }[] }[] }).contents[0]!.parts[0]!.text!;
    expect(text(transcribeModelBody({ mimeType: "audio/webm", audioBase64: "AA", languageHint: "mixed" }))).toMatch(/украинские — по-украински/);
    expect(text(transcribeModelBody({ mimeType: "audio/webm", audioBase64: "AA", languageHint: "ru" }))).toMatch(/корё мар/);
  });

  it("словарь семьи: слова пакетов из готовой главы — в словарь (шаньги дальше пишутся так же), родство — нет", () => {
    const words = dictionaryWords(["general", "kz", "ua"]);
    expect(words).toContain("шаньги");
    expect(words).not.toContain("мамо");
    expect(words).not.toContain("көке");
    expect(wordsInText("Мама пекла шаньги. Под текеметом тесто, наш род — Жалайыр, Ұлы жүз.", words)).toEqual(
      expect.arrayContaining(["шаньги", "текемет", "Жалайыр", "Ұлы жүз"]),
    );
    expect(wordsInText("Пошли в хату", ["хата"])).toEqual(["хата"]);
    expect(wordsInText("кутузов", ["кутя"])).toEqual([]); // у короткой основы окончание не длиннее 2 букв
    expect(wordsInText("шахта", ["хата"])).toEqual([]);
    const ch = { text_ru: "Мама пекла шаньги к празднику.", facts: [] };
    expect(entitiesFromChapter(ch)).toEqual([]); // без флага — как раньше
    expect(entitiesFromChapter(ch, words)).toEqual([{ kind: "word", name_ru: "шаньги", description: null }]);
  });

  it("«[неразборчиво]»: предложение выпадает, пустой абзац — тоже, всё выпало бы — только пометка; заголовок / цитата", () => {
    const t = "На праздники ездили в Караганду. Там жила [неразборчиво] тётя Валя. Пекли шаньги.\n\n[неразборчиво] пели.\n\nПотом вернулись.";
    const r = dropUnclear(t);
    expect(r.text).toBe("На праздники ездили в Караганду. Пекли шаньги.\n\nПотом вернулись.");
    expect(r.dropped).toBe(2);
    expect(dropUnclear("[неразборчиво] пели.").text).toBe("пели.");
    expect(dropUnclear("Без пометок.")).toEqual({ text: "Без пометок.", dropped: 0 });
    expect(dropUnclearShort("Праздники в [неразборчиво]", "title")).toBe("Праздники в");
    expect(dropUnclearShort("«Мы [неразборчиво] пели»", "quote")).toBeNull();
    expect(dropUnclearShort("Тополь", "title")).toBe("Тополь");
  });

  it("edit: «[неразборчиво]» не попадает в главу при любом spoken_mixed (edit v2 — единственный путь, 2C-3); вход edit тот же", async () => {
    const out = { text_ru: "Ездили в Караганду. Там [неразборчиво] пели.", title: "Праздники", quote: "Там [неразборчиво] пели", facts: [] };
    async function runEdit(mixedOn: boolean) {
      const repo = new MemoryPipelineRepo();
      repo.names.set("st-1", "Николай");
      repo.mixedOn = mixedOn;
      const inputs: unknown[] = [];
      const ai = {
        async run<S extends AiStep>(_s: S, input: AiInput<S>): Promise<AiOutput<S>> {
          inputs.push(input);
          return out as unknown as AiOutput<S>;
        },
      };
      const bank = { get: () => undefined } as never;
      const patch = await edit({ story: story({ transcript: "Ездили в Караганду. Там […] пели.", status: "editing" }), ai, repo, bank });
      return { patch, input: inputs[0] };
    }
    const on = await runEdit(true);
    const off = await runEdit(false);
    expect(on.input).toEqual(off.input);
    expect(on.patch.text_ru).toBe("Ездили в Караганду.");
    expect(on.patch.quote).toBeNull();
    expect(off.patch.text_ru).toBe("Ездили в Караганду.");
  });

  it("eval: кейсы таблицы #418 — слово семьи сохранено во всех", () => {
    for (const c of ASR_CASES) expect(checkAsrCase(c), c.id).toEqual({ id: c.id, ok: true, missing: [] });
    expect(asrCasesLine()).toMatch(/^🟢 .* 23 из 23$/); // Л2d: + 4 кейса uk и 2 кейса en; ТР2: + 4 кейса tr
  });
});
