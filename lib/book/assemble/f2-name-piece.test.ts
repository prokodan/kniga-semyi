// F2 «Сборка: имя теряется, кусок не находится» (разбор красного ОТК 47304673319 и talkers 47304669585).
//   1. pak «Детство»: «Света Ли» в facts рассказа, «со Светой Ли» в главе — проверка считала имя потерянным (основа в 5 букв
//      падеж не узнаёт), глава уходила «рассказами». И наоборот: имя в рассказе только в косвенном падеже первым словом
//      фразы — факт не считался вовсе, и глава, потерявшая имя, проходила. Теперь — то же сравнение имён, что у «Перечня
//      имён» (nameFinder); глава, потерявшая имя, — проверка → повтор → «рассказами».
//   2. kim-talker «Юность»: кусок W1 «В шестьдесят втором агрономом в … в совхоз» — часть одного предложения текста после
//      редактора; раскладка его не находила («кусок не найден в тексте после редактора»), хотя текст на месте слово в слово.
import { describe, expect, it } from "vitest";
import { outputSchemas, type AiOutput } from "@/lib/ai/types";
import { assembleWithRetry } from "./chapter";
import { lostFacts } from "./checks";
import { cutStory, readTouched } from "./fragments";
import { hasName, isShortEnumeration, namesMetric } from "./metrics";
import { KIM_YOUTH } from "./multi-topic.fixture";
import type { ChapterSource, SourceStory } from "./source";

const story = (text: string, facts: SourceStory["facts"] = []) => ({ text, facts, answers: [text], title: "Детство", quote: "" });

// фразы рассказа pak из журнала «разбор красного» (вымышленная личность eval)
const SVETA = "Мы потом с подругой Светой Ли в медучилище когда учились, вечно этот мамин чальтоги вспоминали.";
const SVETA_ALL_LIFE = "Подружек-то и других было полно, но Света — это на всю жизнь.";
const FACT: SourceStory["facts"] = [{ type: "person", value: "Света Ли" }];

describe("F2 п. 1: имя рассказа в главе — в любом падеже", () => {
  it("pak «Детство»: «Света Ли» в facts, «Светой Ли» в главе — ничего не потеряно (было: «Света Ли» потеряно)", () => {
    expect(lostFacts([story(`${SVETA} ${SVETA_ALL_LIFE}`, FACT)], SVETA)).toEqual([]);
    // другие падежи и уменьшительное с тем же корнем
    for (const ch of ["У Светы Ли была комната в общежитии.", "Свету Ли я с детства знаю.", "Мы со Светой дружили."]) expect(lostFacts([story(SVETA_ALL_LIFE, FACT)], ch), ch).toEqual([]);
  });

  it("«светлая», «свет» — не имя: глава без Светы теряет «Света Ли»", () => {
    expect(lostFacts([story(`${SVETA} ${SVETA_ALL_LIFE}`, FACT)], "Светлая ему память. В окне горел свет.")).toEqual(["Светой", "Света", "Света Ли"]);
  });

  it("имя в рассказе только в косвенном падеже первым словом фразы — потеря видна (было: факт не считался)", () => {
    const src = [story("Светку я с детства знаю. Мы в медучилище вместе учились.", FACT)];
    expect(lostFacts(src, "Мы в медучилище вместе учились.")).toEqual(["Света Ли"]);
    expect(lostFacts(src, "Светку я с детства знаю. Мы в медучилище вместе учились.")).toEqual([]);
  });

  describe("глава, потерявшая имя, — проверка → повтор → «рассказами»", () => {
    const s1: SourceStory = {
      id: "st-1",
      questionId: "childhood-04",
      question: "Какой случай из детства вам запомнился?",
      title: "Мамин чальтоги",
      text: `Ой, случай из детства… Мама на праздник чальтоги из риса делала, мы с братом ждали весь день.\n\n${SVETA} ${SVETA_ALL_LIFE}`,
      quote: "",
      facts: FACT,
      answers: [`Ой, случай из детства… Мама на праздник чальтоги из риса делала, мы с братом ждали весь день. ${SVETA} ${SVETA_ALL_LIFE}`],
      followups: [],
      createdAt: "2026-12-01T10:00:00Z",
    };
    const src: ChapterSource = { block: "childhood", storytellerName: "Пак Мария", gender: "f", packs: ["general", "koryo"], stories: [s1], entities: [] };
    const out = (text: string): AiOutput<"assemble"> => outputSchemas.assemble.parse({ parts: [{ stories: ["s1"], ladder: false, text }] });
    const fake = (texts: string[]) => {
      const calls: unknown[] = [];
      return { calls, ai: { run: (async (_step: string, input: unknown) => (calls.push(input), out(texts[Math.min(calls.length - 1, texts.length - 1)]!))) as never } };
    };
    const whole = s1.text;
    const without = whole.replace(` ${SVETA_ALL_LIFE}`, "").replace(SVETA, "Мы потом в медучилище когда учились, вечно этот мамин чальтоги вспоминали.");

    it("имя на месте в другом падеже — проверка фактов не отклоняет, повтора нет", async () => {
      const f = fake([whole.replace(` ${SVETA_ALL_LIFE}`, " Подружек-то и других было полно.")]);
      const a = await assembleWithRetry(f.ai, src);
      expect(a.checks.scores.facts.lost).toEqual([]);
      expect(a.checks.issues.filter((i) => i.check === "facts" && i.severity === "fail")).toEqual([]);
    });

    it("модель дважды теряет имя — повтор с замечанием, глава не проходит (семья видит рассказы)", async () => {
      const f = fake([without, without]);
      const a = await assembleWithRetry(f.ai, src);
      expect(a.attempts).toBe(2);
      expect(JSON.stringify(f.calls[1])).toMatch(/потеряно при сборке[^"]*Света Ли/);
      expect(a.checks.ok).toBe(false);
      expect(a.checks.scores.facts.lost).toContain("Света Ли");
    });

    it("на повторе имя вернулось — глава проходит проверку фактов", async () => {
      const f = fake([without, whole]);
      const a = await assembleWithRetry(f.ai, src);
      expect(a.attempts).toBe(2);
      expect(a.checks.scores.facts.lost).toEqual([]);
    });
  });
});

describe("F2 п. 2: кусок — часть одного предложения (короткий конец цитаты, предлоги)", () => {
  // talkers 47304669585: текст после редактора совпал с расшифровкой слово в слово; разметка W1 — как в журнале
  const W1 = { item: "W1", questionId: "work-01", level: "partial", missing: [], cue: "В шестьдесят втором агрономом в совхоз", quote: { start: "В шестьдесят втором агрономом в", end: "в совхоз" } };
  const input = (touched: unknown[]) => ({ block: "youth" as const, questionId: "youth-01", text: KIM_YOUTH.transcript, answers: [KIM_YOUTH.transcript], touched: readTouched(touched) });

  it("«В шестьдесят втором агрономом в … в совхоз» — переносится в «Работу» всё предложение (было: «кусок не найден»)", () => {
    const cut = cutStory(input([W1]), () => true);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.questionId, f.sentences])).toEqual([["W1", "work", "work-01", [3]]]);
    expect(cut.fragments[0]!.answer.text).toBe("В шестьдесят втором агрономом в совхоз, первый день в сапогах на чеке утонул.");
  });

  it("предлог в конце цитаты другой («на совхоз») или конец — одно слово с предлогом — кусок тот же", () => {
    for (const end of ["в совхоз", "на совхоз", "совхоз", "агрономом в совхоз"]) {
      const cut = cutStory(input([{ ...W1, quote: { ...W1.quote, end } }]), () => true);
      expect(cut.kept, end).toEqual([]);
      expect(cut.fragments.map((f) => f.sentences), end).toEqual([[3]]);
    }
    // и в начале цитаты: «На шестьдесят втором агрономом в» — предлог не тот
    const cut = cutStory(input([{ ...W1, quote: { start: "На шестьдесят втором агрономом в", end: "на совхоз" } }]), () => true);
    expect(cut.fragments.map((f) => f.sentences)).toEqual([[3]]);
  });

  it("пара слов из длинной фразы о другом не уносит всю фразу: кусок — меньше трети её слов", () => {
    const text = "В шестьдесят втором году, когда я окончил институт, отец сказал, что нужно ехать домой, к матери, в Уштобе, и помогать на рисе всей семьёй.";
    const t = { item: "W1", questionId: "work-01", level: "partial", missing: [], cue: "в шестьдесят втором", quote: { start: "В шестьдесят втором году", end: "шестьдесят втором году" } };
    const cut = cutStory({ block: "youth", text: `${text} Потом я женился.`, answers: [`${text} Потом я женился.`], touched: readTouched([t]) }, () => true);
    expect(cut.fragments).toEqual([]);
    expect(cut.kept.map((k) => k.item)).toEqual(["W1"]);
  });
});

describe("F2 п. 4: короткое перечисление с хвостом фразы — не абзац-перечень (#785)", () => {
  const people = [["Людмила"], ["Ерлан", "Ерланчик"], ["Анна", "Аннушка"], ["Марат"], ["Роза"], ["Тимур"], ["Айгуль"], ["Болат"]];
  const count = (text: string) => people.filter((a) => a.some((x) => hasName(text, x))).length;

  it("перечисление (меньше пяти по имени) с хвостом — не перечень; фраза-рассказ и пять имён — перечень", () => {
    const yes = [
      "Во-первых, семья моя: Людмила, дети, Ерланчик и Аннушка, на них глянешь — и жить хочется, түсінесің бе?",
      "Марат, Роза и Тимур уехали в город.",
      "Нас четверо: Людмила, я, Марат, Роза.",
    ];
    for (const s of yes) expect(isShortEnumeration(s, count), s).toBe(true);
    const no = ["Марат с Розой уехали к Тимуру в город, а мы остались.", "На свадьбе были Марат, Роза, Тимур, Айгуль и Болат.", "Марат пришёл."];
    for (const s of no) expect(isShortEnumeration(s, count), s).toBe(false);
    expect(namesMetric(["Во-первых, семья моя: Людмила, дети, Ерланчик и Аннушка, на них глянешь — и жить хочется, түсінесің бе? А коллектив наш шахтёрский — второе."], people).flagged).toBe(0);
  });
});
