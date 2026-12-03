// #677 M2 (флаг multi_topic): куски ответа по своим главам — без базы и ИИ. Инварианты: каждое предложение рассказа
// ровно в одной главе (нет дублей и потерь), ненадёжный кусок остаётся на месте, проверки фактов не хуже.
import { describe, expect, it } from "vitest";
import { outputSchemas } from "@/lib/ai/types";
import type { LifeBlock } from "@/lib/types";
import { checkChapter, compose } from "./checks";
import { anchorSentences, cutStory, locateQuote, readTouched, sentencesOf, textWithout, type Touched } from "./fragments";
import { KIM_ROOTS, KIM_TALKER, KIM_YOUTH, type TalkerStory } from "./multi-topic.fixture";
import { chapterPieces, sentenceLedger, tellerCuts, type TellerStory } from "./multi-topic";
import { chapterGaps, orderStories, sourceHash, type ChapterSource, type SourceStory } from "./source";

const teller = (xs: TalkerStory[], touched = true): TellerStory[] =>
  xs.map((s, i) => ({
    id: s.id,
    block: s.block as LifeBlock,
    questionId: s.question_id,
    question: `Вопрос ${s.question_id}`,
    title: `Рассказ ${i + 1}`,
    text: s.text_ru,
    quote: "",
    facts: s.facts as SourceStory["facts"],
    answers: [s.transcript, ...(s.followups ?? []).map((f) => f.answer)],
    followups: s.followups ?? [],
    createdAt: `2026-12-01T10:0${i}:00Z`,
    touched: touched ? readTouched(s.touched) : [],
  }));
const opts = { question: (q: string) => `Вопрос банка ${q}` };
const src = (block: LifeBlock, stories: SourceStory[]): ChapterSource => ({ block, storytellerName: "Ким Николай Петрович", gender: "m", packs: ["general", "koryo"], stories, entities: [] });

describe("разметка touched и цитата в расшифровке", () => {
  it("кривые записи отбрасываются, остальные читаются (≤ 8)", () => {
    const raw = [
      { item: "Y6", level: "full", missing: [], cue: "армия", quote: { start: "служил в Чите", end: "три года" } },
      { item: "", level: "full", quote: { start: "a", end: "b" } },
      { item: "Y6", level: "maybe", quote: { start: "a", end: "b" } },
      { item: "Y6", level: "partial", quote: { start: "  " } },
      { item: "W1", level: "partial", missing: ["год", 5, "место", "x", "y"], quote: { start: "агрономом" } },
      "мусор",
    ];
    expect(readTouched(raw)).toEqual([
      { item: "Y6", level: "full", missing: [], cue: "армия", quote: { start: "служил в Чите", end: "три года" } },
      { item: "W1", level: "partial", missing: ["год", "место", "x"], cue: "", quote: { start: "агрономом", end: "агрономом" } },
    ]);
    expect(readTouched(null)).toEqual([]);
    expect(readTouched(Array.from({ length: 12 }, () => raw[0]))).toHaveLength(8);
  });

  it("цитата находится неточно: регистр, «ё», пропущенное «ну» и окончания не мешают; вторая такая же — ненадёжно", () => {
    const a = "Ну, значит, Родился я в Уштобе, в сороковом. Потом мы переехали в Кзыл-Орду, там отец на рисе работал.";
    expect(locateQuote([a], { start: "родился я в Уштобе", end: "в сороковом" })).toMatchObject({ from: 2, to: 7, answer: 0 });
    expect(locateQuote([a], { start: "потом переехали в Кзыл-Орду", end: "отец на рисе работал" })).toMatchObject({ answer: 0 });
    expect(locateQuote([a], { start: "в Москве служил", end: "три года" })).toEqual({ error: "начало куска не найдено в расшифровке" });
    expect(locateQuote(["Пошли на арык. Пошли на арык снова."], { start: "Пошли на арык", end: "арык" })).toEqual({ error: "начало куска встречается в расшифровке не один раз" });
    // цитата из ответа на уточнение — ищется во втором ответе
    expect(locateQuote(["Родился в Уштобе.", "В армии служил в Чите, три года."], { start: "В армии служил в Чите", end: "три года" })).toMatchObject({ answer: 1 });
  });

  it("предложения текста после редактора привязаны к месту в ответе по порядку", () => {
    const anchors = anchorSentences(KIM_YOUTH.text_ru, [KIM_YOUTH.transcript]);
    expect(anchors).toHaveLength(5);
    expect(anchors.every((x) => x.score >= 0.5)).toBe(true);
    const mid = anchors.map((x) => (x.hits[0]! + x.hits[x.hits.length - 1]!) / 2);
    expect([...mid].sort((x, y) => x - y)).toEqual(mid);
  });
});

describe("кусок в другую главу", () => {
  const all = teller(KIM_TALKER);

  it("«Юность» Кима: работа агрономом — в «Работу», танцы с Галей — в «Любовь»; школа и институт остаются", () => {
    const cut = tellerCuts(all).get(KIM_YOUTH.id)!;
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.questionId, f.sentences])).toEqual([
      ["W1", "work", "work-01", [3]],
      ["W3", "work", "work-02", [3]],
      ["L1", "love", "love-01", [4]],
    ]);
    const youth = chapterPieces("youth", all, opts);
    const mine = youth.stories.find((s) => s.id === KIM_YOUTH.id)!;
    expect(mine.text).toBe(
      "Школа у меня была в Уштобе, учились по-русски, а корейский — только дома. Физрук Иван Семёнович учил нас волейболу.\n\nОтец сказал: «Рис — наш хлеб», — и в пятьдесят восьмом я поступил в сельхозинститут в Алма-Ате.",
    );
    // эталон «Голоса» без унесённых слов; факты — по месту, где звучат
    expect(mine.answers[0]).not.toMatch(/агрономом|Галю/);
    expect(mine.answers[0]).toMatch(/пятьдесят восьмом/);
    expect(mine.facts.map((f) => f.year ?? f.value)).toEqual(["Уштобе", "Иван Семёнович", 1958]);
    expect(youth.out).toEqual([
      { storyId: KIM_YOUTH.id, block: "work", items: ["W1", "W3"], sentences: [3] },
      { storyId: KIM_YOUTH.id, block: "love", items: ["L1"], sentences: [4] },
    ]);

    const work = chapterPieces("work", all, opts);
    const piece = work.stories.find((s) => s.id === KIM_YOUTH.id)!;
    expect(piece).toMatchObject({
      questionId: "work-01",
      question: "Вопрос банка work-01",
      title: "",
      text: "В шестьдесят втором пришёл агрономом в совхоз и в первый же день утонул в сапогах на чеке.",
      answers: ["В шестьдесят втором агрономом в совхоз, первый день в сапогах на чеке утонул."],
      followups: [],
      from: { block: "youth", items: ["W1", "W3"], level: "full" },
    });
    expect(piece.facts.map((f) => f.year)).toEqual([1962]);
    expect(work.in).toEqual([{ storyId: KIM_YOUTH.id, block: "youth", items: ["W1", "W3"], sentences: [3], spans: [{ index: 0, from: expect.any(Number), to: expect.any(Number) }] }]);
    const span = work.in[0]!.spans![0]!;
    expect(KIM_YOUTH.transcript.slice(span.from, span.to)).toBe("В шестьдесят втором агрономом в совхоз, первый день в сапогах на чеке утонул.");

    const love = chapterPieces("love", all, opts).stories.find((s) => s.id === KIM_YOUTH.id)!;
    expect(love).toMatchObject({ questionId: "love-01", text: "А в шестьдесят третьем на танцах в клубе я увидел Галю Тен, учительницу.", from: { level: "partial" } });
  });

  it("«Корни»: пункт своей главы (папа) не переносится, переезд 1937 — в «Трудные времена», абзац «Родители…» остаётся", () => {
    const roots = chapterPieces("roots", all, opts).stories.find((s) => s.id === KIM_ROOTS.id)!;
    expect(roots.text).toContain("Родители мои из-под Посьета.");
    expect(roots.text).not.toContain("товарняке");
    expect(roots.text).toContain("Аппади, Ким Пётр Санхович");
    expect(roots.facts.map((f) => f.year ?? f.value)).toEqual([1940, "Ким Пётр Санхович"]);
    // в главе — по порядку пунктов костяка (и годам): «что давало силы» (H1), потом переезд 1937 (H4)
    const hard = orderStories(chapterPieces("hardship", all, opts).stories);
    expect(hard.map((s) => s.id)).toEqual(["11111111-0000-4000-8000-000000000005", KIM_ROOTS.id]);
    expect(hard[1]).toMatchObject({ questionId: "hardship-03", from: { block: "roots", items: ["H4"], level: "partial" } });
  });

  it("каждое предложение каждого рассказа — ровно в одной главе (нет дублей и потерь)", () => {
    expect(sentenceLedger(all, opts)).toEqual({ lost: [], dup: [] });
    const blocks = [...new Set(all.map((s) => s.block))];
    const total = all.reduce((n, s) => n + sentencesOf(s.text).length, 0);
    const placed = blocks.reduce((n, b) => n + chapterPieces(b, all, opts).stories.reduce((m, s) => m + sentencesOf(s.text).length, 0), 0);
    expect(placed).toBe(total);
  });

  it("инвариант держится на любой разметке: 300 случайных цитат по словам ответов — ни дублей, ни потерь", () => {
    let seed = 7;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    const items = ["R1", "R4", "C1", "Y1", "Y6", "W1", "W2", "L1", "L3", "H1", "H4", "T1", "G6", "Z9"];
    for (let round = 0; round < 60; round++) {
      const xs = teller(KIM_TALKER, false).map((s) => {
        const words = s.answers[0]!.split(/\s+/);
        const touched: Touched[] = Array.from({ length: rnd(4) }, () => {
          const a = rnd(words.length);
          const b = Math.min(words.length - 1, a + rnd(25));
          return { item: items[rnd(items.length)]!, level: rnd(2) ? "full" : "partial", missing: [], cue: "", quote: { start: words.slice(a, a + 1 + rnd(8)).join(" "), end: words.slice(Math.max(a, b - rnd(8)), b + 1).join(" ") } };
        });
        return { ...s, touched };
      });
      expect(sentenceLedger(xs, opts)).toEqual({ lost: [], dup: [] });
    }
  });

  it("ненадёжно — кусок остаётся в исходной главе с причиной", () => {
    const youth = teller([KIM_YOUTH, ...KIM_TALKER.slice(2)])[0]!;
    const can = () => true;
    const one = (t: Touched, story = youth) => cutStory({ block: "youth", text: story.text, answers: story.answers, touched: [t] }, can);
    const base: Touched = { item: "W1", level: "full", missing: [], cue: "", quote: { start: "x", end: "x" } };
    expect(one({ ...base, quote: { start: "служил в армии в Чите", end: "три года" } }).kept).toEqual([{ item: "W1", reason: "начало куска не найдено в расшифровке" }]);
    // весь рассказ — не уносим: рассказ остаётся в своей главе целиком
    expect(one({ ...base, quote: { start: "Школа в Уштобе, по-русски", end: "увидел Галю Тен, учительницу" } }).kept[0]!.reason).toMatch(/весь рассказ/);
    // редактор переписал кусок своими словами — покрытие мало
    const rewritten = { ...youth, text: "Школа у меня была в Уштобе. Потом я много лет трудился в хозяйстве и об этом не жалею." };
    expect(one({ ...base, quote: { start: "В шестьдесят втором агрономом в совхоз", end: "в сапогах на чеке утонул" } }, rewritten).kept[0]!.reason).toMatch(/не найден в тексте после редактора|покрывает/);
    // раздела ещё нет — некуда переносить
    const none = cutStory({ block: "youth", text: youth.text, answers: youth.answers, touched: [{ ...base, quote: { start: "В шестьдесят втором агрономом в совхоз", end: "в сапогах на чеке утонул" } }] }, () => false);
    expect(none.fragments).toEqual([]);
    expect(none.kept[0]!.reason).toMatch(/нет своих рассказов/);
    // неизвестный пункт
    expect(one({ ...base, item: "Q7" }).kept).toEqual([{ item: "Q7", reason: "нет такого пункта костяка" }]);
  });

  it("кусок в другую главу, задевший взятые предложения, остаётся; куски в одну главу сливаются", () => {
    const youth = teller([KIM_YOUTH])[0]!;
    const q = { start: "В шестьдесят втором агрономом в совхоз", end: "в сапогах на чеке утонул" };
    const cut = cutStory(
      {
        block: "youth",
        text: youth.text,
        answers: youth.answers,
        touched: [
          { item: "W1", level: "full", missing: [], cue: "", quote: q },
          { item: "H7", level: "partial", missing: [], cue: "", quote: q },
        ],
      },
      () => true,
    );
    expect(cut.fragments.map((f) => f.item)).toEqual(["H7"]);
    expect(cut.kept).toEqual([{ item: "W1", reason: "кусок пересекается с куском в другую главу" }]);
  });

  it("кусок не переносится между главами разных языков оригинала (#495)", () => {
    const cuts = tellerCuts(all, { originOf: (b) => (b === "work" ? "kk" : "ru") });
    expect(cuts.get(KIM_YOUTH.id)!.fragments.map((f) => f.block)).toEqual(["love"]);
  });

  it("без разметки — ничего не меняется: истории те же объекты, хэш источника тот же", () => {
    const plain = teller(KIM_TALKER, false);
    for (const b of ["roots", "youth", "work", "love", "hardship"] as LifeBlock[]) {
      const p = chapterPieces(b, plain, opts);
      const own = plain.filter((s) => s.block === b).map(({ block: _b, touched: _t, ...rest }) => (void _b, void _t, rest));
      expect(p.stories).toEqual(own);
      expect(sourceHash(src(b, p.stories))).toBe(sourceHash(src(b, own)));
      expect(p.out).toEqual([]);
      expect(p.in).toEqual([]);
    }
  });

  it("textWithout: абзацы и разделители как были, пустой абзац исчезает", () => {
    expect(textWithout("А. Б.\n\nВ.\nГ. Д.", new Set([2]))).toBe("А. Б.\n\nГ. Д.");
    expect(textWithout("А. Б.\n\nВ.\nГ. Д.", new Set([1, 4]))).toBe("А.\n\nВ.\nГ.");
  });
});

describe("главы с кусками: пробелы и проверки фактов не хуже", () => {
  const all = teller(KIM_TALKER);

  it("чужой кусок полностью закрывает пункт (W1 — пробела нет), частичный — пробел остаётся (L1)", () => {
    const work = chapterPieces("work", all, opts).stories;
    expect(chapterGaps(src("work", work)).map((g) => g.item)).not.toContain("W1");
    expect(chapterGaps(src("work", work.filter((s) => !s.from))).map((g) => g.item)).toContain("W1");
    const love = chapterPieces("love", all, opts).stories;
    expect(chapterGaps(src("love", love)).map((g) => g.item)).toContain("L1");
  });

  it("глава из своих историй и кусков проходит проверки фактов так же, как без переноса", () => {
    const facts = (stories: SourceStory[], block: LifeBlock) => {
      const s = src(block, stories);
      // номера историй во входе модели — в порядке главы; «модель» ставит тексты историй как есть
      const out = outputSchemas.assemble.parse({ parts: orderStories(stories).map((x, i) => ({ stories: [`s${i + 1}`], text: x.text, ladder: false })), epigraph: "", subtitle: "" });
      return checkChapter(s, compose(s, out)).issues.filter((i) => i.severity === "fail" && i.check === "facts");
    };
    for (const b of ["roots", "youth", "work", "love", "hardship"] as LifeBlock[]) {
      const before = facts(teller(KIM_TALKER, false).filter((s) => s.block === b), b);
      const after = facts(chapterPieces(b, all, opts).stories, b);
      expect(after.length, `${b}: ${after.map((x) => x.detail).join("; ")}`).toBeLessThanOrEqual(before.length);
    }
  });
});
