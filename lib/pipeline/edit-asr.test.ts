// Флаг asr_v2 (чат B): редактор исправляет очевидные ошибки распознавания — блок prompts/edit.asr.md дописывается к
// prompts/edit.v2.md только при флаге. Флаг выключен — вход, промпт и ключ ai_cache edit v2 байт в байт прежние.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDIT_ASR_CASES, addedWords, asrInputOff, asrInputOn, checkAsrEditCase, editAsrMark, renderEditAsrCases, runEditAsrCases } from "@/eval/edit-asr-cases";
import { loadPrompt, promptAddenda, promptVariant } from "@/lib/ai/prompts";
import { inputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { FLAGS } from "@/lib/flags/registry";
import type { FollowUp, Story } from "@/lib/types";
import { asrUnsureForEdit, withAsrFix } from "./edit-v2";
import { MemoryPipelineRepo } from "./repo";
import { edit } from "./steps/edit";

const now = "2026-12-05T00:00:00.000Z";
function story(over: Omit<Partial<Story>, "asr_unsure"> & { asr_unsure?: unknown } = {}): Story {
  return {
    id: "story-1",
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: "roots-03",
    block: "roots",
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
    status: "editing",
    error: null,
    sort_order: null,
    created_at: now,
    updated_at: now,
    ...over,
  } as Story;
}

/** Ключ ai_cache — ровно как в lib/ai/router.ts: sha256(шаг | версия промпта с дополнениями | вход после схемы). */
async function cacheKey(input: AiInput<"edit">) {
  const parsed = inputSchemas.edit.parse(input);
  const prompt = await loadPrompt("edit", promptVariant("edit", parsed), promptAddenda("edit", parsed));
  return { version: prompt.version, key: sha256(`edit|${prompt.version}|${stableStringify(parsed)}`), input: sha256(stableStringify(parsed)), text: prompt.text };
}

const MAIN = "Көке на полуторке работал, зерно возил. Уезжал в пять утра. Там […] пел.";
const FOLLOWUPS: FollowUp[] = [
  { question: "Сколько вам было лет?", answer: "Лет шесть-семь, до школы ещё." },
  { question: "Как его звали?", answer: "Ахмет Жақсыбекұлы." },
];
const MODEL_OUT: AiOutput<"edit"> = { text_ru: "Көке на полуторке работал, зерно возил.", title: "Көке и полуторка", quote: "Көке на полуторке работал, зерно возил.", facts: [] };

async function runEdit(opts: { assembler: boolean; asr: boolean; transcript?: string; unsure?: unknown; withMethod?: boolean }) {
  const repo = new MemoryPipelineRepo();
  repo.names.set("st-1", "Сәуле");
  repo.bookAssemblerOn = opts.assembler;
  repo.asrV2On = opts.asr;
  repo.mixedOn = false;
  if (opts.withMethod === false) (repo as { asrV2?: unknown }).asrV2 = undefined;
  const inputs: AiInput<"edit">[] = [];
  const ai = {
    async run<S extends AiStep>(_s: S, input: AiInput<S>): Promise<AiOutput<S>> {
      inputs.push(input as AiInput<"edit">);
      return structuredClone(MODEL_OUT) as unknown as AiOutput<S>;
    },
  };
  const bank = { get: (id: string) => (id === "roots-03" ? { ru: "А каким был ваш папа? Что вы о нём помните?" } : undefined) } as never;
  await edit({ story: story({ transcript: opts.transcript ?? MAIN, followups: structuredClone(FOLLOWUPS), ...(opts.unsure !== undefined ? { asr_unsure: opts.unsure } : {}) }), ai, repo, bank });
  return inputs[0]!;
}

describe("asr_v2: редактор и ошибки распознавания", () => {
  it("флаг в реестре, в Production выключен", () => {
    expect(FLAGS.asr_v2).toBeDefined();
    expect((FLAGS.asr_v2 as { everyone?: boolean }).everyone).toBeUndefined();
  });

  it("флаг выключен: вход edit v2, prompts/edit.v2.md и ключ ai_cache — как до asr_v2", async () => {
    // Числа сняты кодом main (9f7a92c, до этой правки) на этой же истории. Меняется prompts/edit.v2.md — меняются версия и
    // ключ (так и задумано: правка промпта = новый результат), вход остаётся прежним.
    for (const withMethod of [true, false]) {
      const input = await runEdit({ assembler: true, asr: false, withMethod, unsure: [{ heard: "Көке", suggestion: "", reason: "", sentence: "" }] });
      expect(input).not.toHaveProperty("asr_unsure");
      expect(promptAddenda("edit", input)).toEqual([]);
      const k = await cacheKey(input);
      expect(k.input).toBe("8ac0c2c16ce40bfa6d5958c72ec2aa9ed01b4db0ea23f1097fad6c2e569ae3b0");
      expect(k.version).toBe("5187718fb1eb");
      expect(k.key).toBe("bd36eb219327006d7685caf95f8ac8bd987eebe5f7dac1eada5fc731bf7e07b9");
      expect(k.text).toBe(readFileSync(path.join(process.cwd(), "prompts", "edit.v2.md"), "utf8"));
    }
  });

  it("флаг включён: asr_unsure во входе (хотя бы []), к edit.v2.md дописан edit.asr.md, ключ кэша другой", async () => {
    const off = await runEdit({ assembler: true, asr: false });
    const on = await runEdit({ assembler: true, asr: true });
    expect(on).toEqual({ ...off, asr_unsure: [] });
    expect(promptVariant("edit", on)).toBe("v2");
    expect(promptAddenda("edit", on)).toEqual(["asr"]);
    const [a, b] = [await cacheKey(off), await cacheKey(on)];
    expect(b.key).not.toBe(a.key);
    expect(b.version).not.toBe(a.version);
    const block = readFileSync(path.join(process.cwd(), "prompts", "edit.asr.md"), "utf8");
    expect(b.text).toBe(`${a.text}\n\n${block}`);
    for (const rule of ["в тридцать седьмом веке", "бригадил бригадиром", "на Рисе", "в Торнике", "hints или entities", "Не уверен — оставь как записано", "asr_unsure"]) {
      expect(block).toContain(rule);
    }
  });

  it("asr_v2 без book_assembler — редактура v1 как раньше: поля нет, промпт edit.md без дополнений", async () => {
    const off = await runEdit({ assembler: false, asr: false });
    const on = await runEdit({ assembler: false, asr: true, unsure: [{ heard: "Көке", suggestion: "кока", reason: "", sentence: "" }] });
    expect(on).toEqual(off);
    expect(promptVariant("edit", on)).toBeUndefined();
    expect(promptAddenda("edit", on)).toEqual([]);
    // поле без пар followups (не edit v2) дополнения не включает
    expect(promptAddenda("edit", { ...on, asr_unsure: [] })).toEqual([]);
  });

  it("stories.asr_unsure → подсказки: только места из текста редактора, без повторов и мусора, ≤ 5", async () => {
    const unsure = [
      { heard: "полуторке", suggestion: "полуторке", reason: "неразборчиво", sentence: "Көке на полуторке работал, зерно возил." },
      { heard: "ПОЛУТОРКЕ", suggestion: "", reason: "", sentence: "" },
      { heard: "Софрос", suggestion: "совхоз", reason: "нет в тексте", sentence: "" },
      { heard: "Жақсыбекұлы", suggestion: "", reason: "имя из ответа на уточнение" },
      { heard: "", suggestion: "x" },
      "мусор",
      null,
    ];
    const on = await runEdit({ assembler: true, asr: true, unsure });
    expect(on.asr_unsure).toEqual([
      { heard: "полуторке", suggestion: "полуторке", reason: "неразборчиво", sentence: "Көке на полуторке работал, зерно возил." },
      { heard: "Жақсыбекұлы", suggestion: "", reason: "имя из ответа на уточнение", sentence: "" },
    ]);
    expect(() => inputSchemas.edit.parse(on)).not.toThrow();
    expect(asrUnsureForEdit(null, ["а"])).toEqual([]);
    expect(asrUnsureForEdit("строка", ["а"])).toEqual([]);
    const many = Array.from({ length: 9 }, (_, i) => ({ heard: `слово${i}`, suggestion: "x".repeat(500), reason: "", sentence: "" }));
    const cut = asrUnsureForEdit(many, [many.map((m) => m.heard).join(" ")]);
    expect(cut).toHaveLength(5);
    expect(cut[0]!.suggestion).toHaveLength(120);
    expect(withAsrFix({ transcript: "а", storytellerName: "", questionText: "", block: null, followups: [] }, undefined).asr_unsure).toEqual([]);
  });

  it("кейсы eval: вход «до» — edit v2 без поля, «после» — с asr_unsure; оба проходят схему", () => {
    expect(EDIT_ASR_CASES.filter((c) => c.kind === "fix").length).toBeGreaterThanOrEqual(4);
    expect(EDIT_ASR_CASES.filter((c) => c.kind === "keep").length).toBeGreaterThanOrEqual(3);
    expect(new Set(EDIT_ASR_CASES.map((c) => c.id)).size).toBe(EDIT_ASR_CASES.length);
    for (const c of EDIT_ASR_CASES) {
      const off = asrInputOff(c);
      const on = asrInputOn(c);
      expect(off).not.toHaveProperty("asr_unsure");
      expect(on).toEqual({ ...off, asr_unsure: c.unsure ?? [] }); // подсказки кейса — из его же текста
      expect(() => inputSchemas.edit.parse(on)).not.toThrow();
      expect(promptAddenda("edit", off)).toEqual([]);
      expect(promptAddenda("edit", on)).toEqual(["asr"]);
      // сама расшифровка кейса: fix — правило нарушено (ошибка на месте), keep — всё цело
      const raw = checkAsrEditCase(c, { text_ru: [c.answer, ...(c.followups ?? []).map((f) => f.answer)].join(" "), title: "Заголовок" });
      if (c.kind === "fix") expect(raw.misses.length, c.id).toBeGreaterThan(0);
      else expect(raw.misses, c.id).toEqual([]);
    }
  });

  it("проверки кейсов: исправлено / не тронуто / слово в facts / дописано", () => {
    const by = (id: string) => EDIT_ASR_CASES.find((c) => c.id === id)!;
    const vek = by("asr-vek-god");
    expect(checkAsrEditCase(vek, { text_ru: "Родился я на Дальнем Востоке, в Посьете. В тридцать седьмом году нас переселили в Казахстан, мне три года было. Привезли в Уштобе, в голую степь.", title: "Голая степь" }).misses).toEqual([]);
    const ris = by("asr-brigadir-ris");
    const bad = checkAsrEditCase(ris, { text_ru: "Аппади в колхозе работал. Он был бригадиром на Рисе.", title: "Аппади", facts: [{ type: "place", value: "Рис" }] });
    expect(bad.misses).toEqual(["нет: «на рисе» со строчной", "есть: «на Рисе» как место", "facts: «Рис»"]);
    const name = by("keep-unsure-name");
    expect(checkAsrEditCase(name, { text_ru: "Соседку нашу звали Евгения. Она нас в войну подкармливала.", title: "Соседка" }).misses).toEqual(["нет: «Евстолия»", "есть: «Евгения» — догадка расшифровки", "дописано: евгения"]);
    const dialect = by("keep-dialect");
    expect(checkAsrEditCase(dialect, { text_ru: "Мы работали с малых лет. Мать недавно вспоминала: холодно было в избе, есть нечего, одна картошка.", title: "Картошка" }).misses).toEqual(["нет: «робили»", "нет: «намедни»", "нет: «студёно»", "нет: «исть»", "есть: диалектное слово заменено обычным", "дописано: работали, недавно, холодно"]);
    // «ничего не выдумывает»: слово, которого не было ни в рассказе, ни в вопросах; исправление ослышки и связка — не в счёт
    expect(checkAsrEditCase(ris, { text_ru: "Аппади в колхозе работал. Он был бригадиром, на рисе. Двадцать человек у него было в подчинении.", title: "Аппади" }).misses).toEqual(["дописано: подчинении"]);
    expect(checkAsrEditCase(ris, { text_ru: "Аппади в колхозе работал, с утра до ночи в поле. Он был бригадиром, на рисе. Двадцать человек у него было. Домой приходил — сразу спать.", title: "Аппади" }).misses).toEqual([]);
    for (const c of EDIT_ASR_CASES) expect(addedWords(c, [c.answer, ...(c.followups ?? []).map((f) => f.answer)].join(" ")), c.id).toEqual([]);
  });

  it("прогон и блок комментария: 🔴 — только когда с флагом фактов потеряно больше; mock — ⚪", async () => {
    const fixed: Record<string, string> = { "asr-vek-god": "Родился я на Дальнем Востоке, в Посьете. В тридцать седьмом году нас переселили в Казахстан. Привезли в Уштобе, в голую степь." };
    const ai = (lose: boolean) => ({
      async run<S extends AiStep>(_s: S, input: AiInput<S>): Promise<AiOutput<S>> {
        const i = input as AiInput<"edit">;
        const c = EDIT_ASR_CASES.find((x) => x.answer === i.transcript)!;
        const said = [i.transcript, ...(i.followups ?? []).map((f) => f.answer)].join(" ");
        const text_ru = i.asr_unsure ? (lose ? "Было дело." : (fixed[c.id] ?? said)) : said;
        return { text_ru, title: "Заголовок", quote: null, facts: [] } as unknown as AiOutput<S>;
      },
    });
    const good = await runEditAsrCases(ai(false), { real: true });
    expect(good.rows).toHaveLength(EDIT_ASR_CASES.length);
    expect(good.errors).toEqual([]);
    expect(good.rows.find((r) => r.id === "asr-vek-god")!.on.misses).toEqual([]);
    expect(editAsrMark(good)).toBe("🟡"); // остальные fix-кейсы заглушка не исправила — правило, не факты
    const block = renderEditAsrCases(good);
    expect(block).toContain("флаг asr_v2");
    expect(block).toContain("| asr-vek-god |");
    expect(block).not.toContain("🔴");
    const lost = await runEditAsrCases(ai(true), { real: true });
    expect(editAsrMark(lost)).toBe("🔴");
    expect(renderEditAsrCases({ ...lost, real: false })).toContain("⚪");
    expect(renderEditAsrCases({ ...lost, real: false })).not.toContain("🔴");
  });
});
