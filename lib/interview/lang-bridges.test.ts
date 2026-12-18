// Л2a (флаг interview_lang_full, #1279): мостик и уточнение модели — на языке вопросов. Реплика модели на нужном языке
// звучит как есть; по-русски или вперемешку — шаблон каталога (сторож inLang); сбой ИИ — шаблон, как раньше.
// Тексты — вымышленные.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { createInterview } from "./engine";
import { CATALOG, inLang, type PhraseLang } from "./phrases";
import { MemoryInterviewRepo } from "./repo";

type Lang = Exclude<PhraseLang, "ru">;

/** Вымышленные реплики «модели» на каждом языке. */
const SAID: Record<Lang, { bridge: string; followup: string }> = {
  kk: { bridge: "Ауыл туралы айтып бергеніңізге рахмет.", followup: "Сонда Сіз неше жаста едіңіз?" },
  ko: { bridge: "마을 이야기를 들려주셔서 고마워요.", followup: "그때 몇 살이셨어요?" },
  en: { bridge: "Thank you for telling me about the village.", followup: "How old were you then?" },
  uk: { bridge: "Дякую, що розповіли про село.", followup: "А скільки вам тоді було років?" },
  tr: { bridge: "Köyü anlattığınız için teşekkür ederim.", followup: "O zaman kaç yaşındaydınız?" },
};

function setup(lang: Lang, reply: "own" | "ru" | "mixed" | "down") {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const inputs: { step: AiStep; lang?: string }[] = [];
  const pick = (own: string, ru: string) => (reply === "own" ? own : reply === "ru" ? ru : `${own} ${ru}`);
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      if (step === "next_question" || step === "completeness") inputs.push({ step, lang: (input as { lang?: string }).lang });
      if (reply === "down" && (step === "next_question" || step === "completeness")) throw new AiUnavailableError(step, [{ provider: "test", model: "test", reason: "недоступен" }]);
      const out = (await router.run(step, input, o)) as Record<string, unknown>;
      if (step === "next_question") out.bridge = pick(SAID[lang].bridge, "Спасибо, что рассказали про село.");
      if (step === "completeness") {
        if (out.followup) out.followup = pick(SAID[lang].followup, "А сколько вам тогда было лет?");
        if (out.next && typeof out.next === "object") (out.next as { bridge: string }).bridge = pick(SAID[lang].bridge, "Спасибо, что рассказали про село.");
      }
      return out as AiOutput<S>;
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.names.set("st-1", "Тест");
  repo.cards.set("st-1", { gender: "f", birthYear: 1950 });
  const interview = createInterview({ ai, repo, questionLang: async () => lang });
  return { interview, inputs };
}

/** Несколько ходов: короткие ответы (уточнения) и «пропустить» (переходы с мостиком). */
async function talk(interview: ReturnType<typeof setup>["interview"]) {
  const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
  const said: string[] = [];
  for (let i = 0; i < 12; i++) {
    const r = i % 3 === 2 ? await interview.skip(s.sessionId, "skip", { token: "tok-1" }) : await interview.submitAnswer(s.sessionId, { text: "Иә, болды." }, { token: "tok-1" });
    const o = r as { bridge?: string; text?: string; type: string };
    if (r.type === "followup" && o.text) said.push(o.text);
    if (o.bridge) said.push(o.bridge);
    if (r.type === "finished") break;
  }
  return said;
}

const CATALOG_TEXTS = (lang: Lang) => CATALOG.map((p) => p.text[lang]);

describe("Л2a: сторож языка inLang", () => {
  it.each(Object.keys(SAID) as Lang[])("%s: свои реплики — да; русские и смешанные — нет", (lang) => {
    expect(inLang(SAID[lang].bridge, lang)).toBe(true);
    expect(inLang(SAID[lang].followup, lang)).toBe(true);
    expect(inLang("Спасибо, что рассказали про село.", lang)).toBe(false);
    expect(inLang("А сколько вам тогда было лет?", lang)).toBe(false);
    expect(inLang(`${SAID[lang].bridge} Спасибо, что рассказали про село.`, lang)).toBe(false);
    expect(inLang("", lang)).toBe(false);
  });

  it("чужой язык каталога — нет (kk ≠ uk ≠ ko ≠ en)", () => {
    expect(inLang(SAID.kk.followup, "uk")).toBe(false);
    expect(inLang(SAID.uk.followup, "kk")).toBe(false);
    expect(inLang(SAID.en.bridge, "ko")).toBe(false);
    expect(inLang(SAID.ko.bridge, "en")).toBe(false);
  });

  it("имя или место в чужой графике внутри фразы — можно", () => {
    expect(inLang("그때가 Уштобе였어요, 아니면 탈디코르간이었어요?", "ko")).toBe(true);
    expect(inLang("Was that still in Үштөбе?", "en")).toBe(true);
    expect(inLang("Рахмет, апа.", "kk")).toBe(true);
  });

  it("каталог фраз (уже вычитанные тексты) проходит сторож своего языка", () => {
    for (const lang of Object.keys(SAID) as Lang[]) {
      const texts = CATALOG.filter((p) => (p.kind === "neutral" || p.id.startsWith("followup:")) && !p.text.ru.includes("{")).map((p) => p.text[lang]);
      for (const t of texts) expect(inLang(t, lang), `${lang}: ${t}`).toBe(true);
    }
  });

  it("русские фразы каталога (от трёх слов) не проходят сторож ни одного языка", () => {
    const ru = CATALOG.filter((p) => p.kind !== "screen").map((p) => p.text.ru.replace(/\{\w+\}/g, "")).filter((t) => (t.match(/\p{L}+/gu) ?? []).length >= 3);
    expect(ru.length).toBeGreaterThan(50);
    for (const lang of Object.keys(SAID) as Lang[]) for (const t of ru) expect(inLang(t, lang), `${lang}: ${t}`).toBe(false);
  });

  it("ru — сторож не нужен: всегда да", () => {
    expect(inLang("Спасибо.", "ru")).toBe(true);
  });
});

describe("Л2a: мостик и уточнение модели на языке рассказа", () => {
  it.each(Object.keys(SAID) as Lang[])("%s: язык — во входе шагов; реплика модели на этом языке звучит как есть", async (lang) => {
    const { interview, inputs } = setup(lang, "own");
    const said = await talk(interview);
    expect(inputs.length).toBeGreaterThan(0);
    for (const i of inputs) expect(i.lang, i.step).toBe(lang);
    expect(said.some((t) => t.includes(SAID[lang].followup))).toBe(true);
    expect(said.some((t) => t.includes(SAID[lang].bridge))).toBe(true);
    for (const t of said) expect(t, `${lang}: русская реплика`).not.toMatch(/Спасибо, что|сколько вам/);
  });

  it.each(Object.keys(SAID) as Lang[])("%s: модель ответила по-русски или вперемешку — звучит шаблон каталога", async (lang) => {
    for (const reply of ["ru", "mixed"] as const) {
      const said = await talk(setup(lang, reply).interview);
      expect(said.length).toBeGreaterThan(0);
      for (const t of said) {
        expect(t, `${lang}/${reply}`).not.toMatch(/Спасибо, что|сколько вам/);
        expect(t, `${lang}/${reply}: смешанная реплика модели`).not.toContain(SAID[lang].bridge);
      }
      // уточнение — шаблон каталога на языке рассказа
      expect(said.some((t) => CATALOG_TEXTS(lang).includes(t)), `${lang}/${reply}`).toBe(true);
    }
  });

  it.each(Object.keys(SAID) as Lang[])("%s: ИИ недоступен — разговор идёт, без русских фраз", async (lang) => {
    const said = await talk(setup(lang, "down").interview);
    for (const t of said) expect(t, lang).not.toMatch(/Спасибо, что|сколько вам/);
  });
});
