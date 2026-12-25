// #677 M2 (флаг multi_topic): куски ответа по своим главам — без базы и ИИ. Инварианты: каждое предложение рассказа
// ровно в одной главе (нет дублей и потерь), ненадёжный кусок остаётся на месте, проверки фактов не хуже.
import { describe, expect, it } from "vitest";
import { outputSchemas } from "@/lib/ai/types";
import { PHRASE_LANGS } from "@/lib/interview/phrases";
import { deepenPrefixIn } from "@/lib/interview/phrases/recall";
import type { LifeBlock } from "@/lib/types";
import { checkChapter, compose } from "./checks";
import { anchorSentences, cutStory, excursionAnswers, HOME_PAIR, LEANS, leansOnPrevious, locateQuote, namesIn, readTouched, sentencesOf, textWithout, type Touched } from "./fragments";
import { PAK_CHILDHOOD, PAK_RUN, PAK_WORK, RUN_PIECES, SERIK_ROOTS, SERIK_RUN, SERIK_YOUTH } from "./run-47143166812.fixture";
import { KIM_ROOTS, KIM_TALKER, KIM_YOUTH, KIM_YOUTH_EXCURSION, type TalkerStory } from "./multi-topic.fixture";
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
// #2012: «где кусок лежит» (граница, пара, экскурсия) проверяем на раскладке уже собранных книг: рассказы закреплены
// (placed), и проверка «понятен без соседей» их не трогает. Сама проверка — standalone.test.ts.
const EVERY = { has: () => true } as unknown as ReadonlySet<string>;
const laidOpts = { ...opts, placed: EVERY };
const laidCuts = (all: readonly TellerStory[]) => tellerCuts(all, { placed: EVERY });
const src = (block: LifeBlock, stories: SourceStory[]): ChapterSource => ({ block, storytellerName: "Ким Николай Петрович", gender: "m", packs: ["general", "koryo"], stories, entities: [] });

describe("разметка touched и цитата в расшифровке", () => {
  it("кривые записи отбрасываются, остальные читаются (≤ 24 — столько хранит интервью)", () => {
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
    expect(readTouched(Array.from({ length: 12 }, () => raw[0]))).toHaveLength(12);
    expect(readTouched(Array.from({ length: 30 }, () => raw[0]))).toHaveLength(24);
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

  // #783: «В тридцать седьмом их привезли в товарняке…» — «их» без имени: кусок держится на «Родители мои из-под Посьета.»
  // F2 (#790 п. 4, решение Данила 04.12): эта фраза несёт обязательный пункт «Корней» (рассказ отвечает на roots-01: R1,
  // R2 — люди, место) — пара не уезжает, кусок о переезде остаётся в «Корнях» с причиной
  it("«Корни»: пункт своей главы (папа) не переносится; пара «Родители мои из-под Посьета.» + «В тридцать седьмом их привезли…» остаётся в «Корнях»", () => {
    const roots = chapterPieces("roots", all, opts).stories.find((s) => s.id === KIM_ROOTS.id)!;
    expect(roots.text).toContain("Родители мои из-под Посьета. В тридцать седьмом их привезли в товарняке");
    expect(roots.text).toContain("Аппади, Ким Пётр Санхович");
    expect(tellerCuts(all).get(KIM_ROOTS.id)!.kept).toEqual([{ item: "H4", reason: HOME_PAIR }]);
    // в «Трудных временах» — только свой рассказ
    expect(chapterPieces("hardship", all, opts).stories.map((s) => s.id)).toEqual(["11111111-0000-4000-8000-000000000005"]);
    // без вопроса рассказа (и без разметки пункта своей главы на этой фразе) — как в #783: пара уходит вместе
    const input = { block: "roots" as const, text: KIM_ROOTS.text_ru, answers: [KIM_ROOTS.transcript], touched: readTouched(KIM_ROOTS.touched) };
    const free = cutStory(input, () => true);
    expect(free.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["H4", "hardship", [1, 2]]]);
    // та же фраза размечена пунктом своей главы (R5 «откуда») — пара остаётся и без вопроса
    const r5: Touched = { item: "R5", level: "partial", missing: [], cue: "родители из-под Посьета", quote: { start: "Родители из-под Посьета", end: "из-под Посьета" } };
    expect(cutStory({ ...input, touched: [...input.touched, r5] }, () => true).kept).toContainEqual({ item: "H4", reason: HOME_PAIR });
  });

  it("F2: предыдущая фраза без обязательного пункта своей главы (ни человека, ни места, ни года) — пара уходит вместе, как в #745", () => {
    const text = "Барак у нас был на четыре семьи, тесно. Стоял он возле шахты, и в тридцать седьмом туда привезли переселенцев. Зимой мы катались с горки.";
    const touched: Touched[] = [{ item: "H4", level: "partial", missing: [], cue: "в тридцать седьмом туда привезли", quote: { start: "Стоял он возле шахты", end: "привезли переселенцев" } }];
    const cut = cutStory({ block: "childhood", questionId: "childhood-04", text, answers: [text], touched }, () => true);
    expect(cut.fragments.map((f) => [f.item, f.sentences])).toEqual([["H4", [0, 1]]]);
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

// #727 п. 4: «начало куска встречается в расшифровке не один раз» — выбираем по концу цитаты и по cue; не выбрали — остаётся.
describe("#727: начало цитаты повторяется в расшифровке", () => {
  const A = "Мой отец был строгий, слова лишнего не скажет. Мой отец работал бригадиром на рисе, с утра до ночи в поле. А мама шила платья на заказ.";
  const words = (text: string, from: number, to: number) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).slice(from, to + 1).join(" ");
  const quote = { start: "Мой отец", end: "до ночи в поле" };

  it("конец цитаты стоит за обоими началами и подсказки нет — не нашли надёжно, как раньше", () => {
    expect(locateQuote([A], quote)).toEqual({ error: "начало куска встречается в расшифровке не один раз" });
    expect(locateQuote([A], quote, "")).toEqual({ error: "начало куска встречается в расшифровке не один раз" });
    expect(locateQuote([A], quote, "отец")).toEqual({ error: "начало куска встречается в расшифровке не один раз" });
  });

  it("cue звучит в обоих вложенных кусках — берём короткий: лишнее предложение домашней главы не уносим", () => {
    const at = locateQuote([A], quote, "работал бригадиром на рисе");
    expect("error" in at).toBe(false);
    if (!("error" in at)) expect(words(A, at.from, at.to)).toBe("Мой отец работал бригадиром на рисе с утра до ночи в поле");
  });

  it("cue звучит только в длинном куске — берём его", () => {
    const at = locateQuote([A], quote, "был строгий, слова лишнего");
    if ("error" in at) throw new Error(at.error);
    expect(words(A, at.from, at.to)).toBe("Мой отец был строгий слова лишнего не скажет Мой отец работал бригадиром на рисе с утра до ночи в поле");
  });

  it("конец цитаты стоит только за одним из начал — кусок найден и без cue", () => {
    const B = "Мой отец был строгий. А мама шила платья на заказ. Мой отец потом уехал на север.";
    const at = locateQuote([B], { start: "Мой отец", end: "шила платья на заказ" });
    if ("error" in at) throw new Error(at.error);
    expect(words(B, at.from, at.to)).toBe("Мой отец был строгий А мама шила платья на заказ");
  });

  it("то же сказано в двух ответах — куски не вложены, cue в обоих: не нашли надёжно", () => {
    const answers = ["Мой отец работал бригадиром на рисе.", "Да, мой отец работал бригадиром на рисе, а потом вышел на пенсию."];
    expect(locateQuote(answers, { start: "Мой отец", end: "на рисе" }, "работал бригадиром")).toEqual({ error: "начало куска встречается в расшифровке не один раз" });
  });

  it("раскладка: раньше кусок оставался с причиной «не один раз», теперь уходит в свою главу; без cue — остаётся", () => {
    const text = "Отец у меня был строгий, лишнего слова не скажет. Он работал бригадиром на рисе, с утра до ночи в поле. А мама шила платья на заказ.";
    const t = (cue: string): Touched => ({ item: "W1", level: "partial", missing: [], cue, quote });
    const moved = cutStory({ block: "roots", text, answers: [A], touched: [t("работал бригадиром на рисе")] }, () => true);
    expect(moved.kept).toEqual([]);
    // #745: «Он работал…» держится на «Отец у меня был строгий» — уходит вместе с ним
    expect(moved.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["W1", "work", [0, 1]]]);
    const stays = cutStory({ block: "roots", text, answers: [A], touched: [t("")] }, () => true);
    expect(stays).toEqual({ fragments: [], kept: [{ item: "W1", reason: "начало куска встречается в расшифровке не один раз" }] });
  });
});

// #745 (решение Данила 03.12): кусок, который начинается со слова-связки, берёт с собой предыдущее предложение рассказа;
// взять нельзя — остаётся с причиной «держится на соседнем». Чужие куски в главе — после своих рассказов раздела.
// Рассказы — из прогона ОТК 47143166812 (run-47143166812.fixture.ts).
describe("#745: кусок держится на оставленной фразе", () => {
  const opts = laidOpts;
  const tellerCuts = laidCuts;
  const at = (s: TalkerStory, sentence: string) => sentencesOf(s.text_ru).findIndex((x) => x === sentence);
  const serik = teller(SERIK_RUN);
  const pak = teller(PAK_RUN);
  const chapterText = (block: LifeBlock, all: TellerStory[]) => orderStories(chapterPieces(block, all, opts).stories).map((s) => s.text);

  it("слово-связка: «он / она / оно / они / это» среди первых трёх слов, «там / тогда / хотя / потом» первым словом, «а ещё»", () => {
    for (const x of Object.values(RUN_PIECES)) expect(leansOnPrevious(x), x).toBe(true);
    for (const x of ["Она шила платья на заказ.", "Эх, это было в сорок шестом.", "Потом мы переехали в Алма-Ату.", "Там и остался работать.", "Тогда все так жили.", "А ещё мама пекла чальтоги.", "Ну, они ведь не знали."]) {
      expect(leansOnPrevious(x), x).toBe(true);
    }
    for (const x of [
      "Эх, барак у нас был на четыре семьи, дружно жили, тату-тәтті!",
      "А зимой с терриконов на санках катились, балалық шақ, эх...",
      "Муж мой, Борис, потом, когда мы уже в Алма-Ате жили, тоже любил праздники!",
      "Мама ведь так тяжело работала на хлопке, а потом она ещё шила.",
      "В семьдесят втором году мы переехали в Алма-Ату.",
      "",
    ]) {
      expect(leansOnPrevious(x), x).toBe(false);
    }
  });

  // Находка Данила 04.12 (staging, флаги book_assembler + multi_topic): кусок «Хансик, кукси, чимчи — всё это она
  // готовила…» открыл главу «Традиции и кухня» — «она» шестым словом, правило смотрело первые три.
  describe("04.12: местоимение без своего имени в первом предложении куска", () => {
    const HANSIK = "Хансик, кукси, чимчи — всё это она готовила сама, на всю семью.";
    const MOTHER = "Мама у нас была мастерица, руки золотые.";
    const quote = (start: string, end: string) => ({ start, end });

    it("«он / она / они» где угодно во фразе без своего имени — фраза держится на предыдущей; имя или слово родства до местоимения — нет", () => {
      for (const x of [HANSIK, "По воскресеньям на весь барак бесбармак она варила.", "Я тогда маленькая была, а они уже работали.", "В Уштобе тогда, после войны, она одна нас поднимала.", "Вечером, когда темнело, с поля приходил он."]) {
        expect(leansOnPrevious(x), x).toBe(true);
      }
      for (const x of [
        "Хансик, кукси, чимчи — всё это мама готовила сама.",
        "Хансик, кукси, чимчи — всё это готовила омани, она же и учила нас.",
        "Галю я встретил там же, в совхозном клубе на танцах, — она приехала учительницей.",
        "Мы с Борисом в автобусе познакомились, он мне место уступил.",
        "Барак стоял возле самой шахты, длинный такой, и зимой он промерзал насквозь.",
        "Хансик, кукси, чимчи — всё это готовили дома.",
      ]) {
        expect(leansOnPrevious(x), x).toBe(false);
      }
      // первое слово с запятой после него — имя, только если так зовут кого-то в рассказе
      const first = "Валя, старшая, нас всех и нянчила, пока она в школу не пошла.";
      expect(leansOnPrevious(first)).toBe(true);
      expect(leansOnPrevious(first, namesIn("Нас четверо было. Старшая у нас Валя."))).toBe(false);
    });

    // #783: косвенные формы — «её / у него / им / ему / их» без имени в первой фразе куска
    describe("#783: «её / у него / им / ему / их» без своего имени", () => {
      const HANDS = "Её руки всегда пахли тестом, с утра до вечера у печки.";

      it("местоимение в косвенной форме, до него никто не назван — фраза держится на предыдущей; назван — нет", () => {
        for (const x of [
          HANDS,
          "У него был мотоцикл, «Урал» с коляской.",
          "Им тогда дали землю за арыком.",
          "Ему было семь, когда началась война.",
          "Их у нас было трое, все в одной комнате.",
          "Его отец всю жизнь проработал на рисе.",
          "В тридцать седьмом их привезли в товарняке.",
          "По воскресеньям мы ходили к ней пешком через весь посёлок.",
          "С ним в бригаде никто не спорил.",
          "В 2006 году у него хангаби был, шестьдесят лет исполнялось.",
        ]) {
          expect(leansOnPrevious(x), x).toBe(true);
        }
        for (const x of [
          "Мама пекла хлеб, и её руки всегда пахли тестом.",
          "У Бориса был мотоцикл, я его до сих пор помню.",
          "Родителям моим тогда дали землю, им было по тридцать.",
          "Брату было семь, и я ему завидовал.",
          "Галю я встретил на танцах, у неё была коса до пояса.",
          "Мы с Борисом в автобусе познакомились, я ему сразу понравилась.",
          "Жили мы тогда в бараке, на четыре семьи.",
          "Ей-богу, не помню, какой это был год.",
        ]) {
          expect(leansOnPrevious(x), x).toBe(false);
        }
      });

      it("кусок начинается с «Её руки всегда пахли тестом…»: берёт с собой предыдущую фразу — главу-получатель открывает «Мама…»", () => {
        const text = `Жили мы в Уштобе, в саманном доме на краю посёлка. ${MOTHER} ${HANDS} А отец работал бригадиром на рисе, с утра до ночи в поле.`;
        const touched: Touched[] = [{ item: "T1", level: "partial", missing: [], cue: "её руки пахли тестом", quote: quote("Её руки всегда пахли тестом", "у печки") }];
        const cut = cutStory({ block: "roots", text, answers: [text], touched }, () => true);
        expect(cut.kept).toEqual([]);
        expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["T1", "traditions", [1, 2]]]);
        expect(cut.fragments[0]!.answer.text).toBe(`${MOTHER} ${HANDS}`);
      });

      it("взять предыдущую фразу нельзя (кусок открывает рассказ; пара размечена в разные главы) — кусок остаётся на месте с причиной", () => {
        const opens = `${HANDS} А отец работал бригадиром на рисе, с утра до ночи в поле. Жили мы в Уштобе, в саманном доме.`;
        const t1: Touched[] = [{ item: "T1", level: "partial", missing: [], cue: "её руки пахли тестом", quote: quote("Её руки всегда пахли тестом", "у печки") }];
        expect(cutStory({ block: "roots", text: opens, answers: [opens], touched: t1 }, () => true)).toEqual({ fragments: [], kept: [{ item: "T1", reason: LEANS }] });
        const pair = `Жили мы в Уштобе, в саманном доме на краю посёлка. Отец у нас был бригадиром на рисе. У него был мотоцикл, «Урал» с коляской. А зимой мы катались с горки за арыком.`;
        const t2: Touched[] = [
          { item: "W1", level: "partial", missing: [], cue: "бригадиром на рисе", quote: quote("Отец у нас был бригадиром", "на рисе") },
          { item: "T1", level: "partial", missing: [], cue: "мотоцикл", quote: quote("У него был мотоцикл", "с коляской") },
        ];
        const cut = cutStory({ block: "roots", text: pair, answers: [pair], touched: t2 }, () => true);
        expect(cut.fragments).toEqual([]);
        expect(cut.kept.map((k) => k.reason)).toEqual([LEANS, LEANS]);
      });
    });

    it("кусок начинается с «Хансик, кукси, чимчи — всё это она готовила…»: берёт с собой предыдущую фразу — обе уходят в «Традиции» (рассказ не на вопрос с обязательным пунктом)", () => {
      const text = `Жили мы в Уштобе, в саманном доме на краю посёлка. ${MOTHER} ${HANSIK} А отец работал бригадиром на рисе, с утра до ночи в поле.`;
      const touched: Touched[] = [{ item: "T1", level: "partial", missing: [], cue: "всё это она готовила сама", quote: quote("Хансик, кукси, чимчи", "на всю семью") }];
      const cut = cutStory({ block: "roots", text, answers: [text], touched }, () => true);
      expect(cut.kept).toEqual([]);
      expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["T1", "traditions", [1, 2]]]);
      // голос и эталон «Голоса» куска — обе фразы
      expect(cut.fragments[0]!.answer.text).toBe(`${MOTHER} ${HANSIK}`);
      const all: TellerStory[] = [{ id: "s-roots", questionId: "roots-05", question: "", title: "В Уштобе", text, quote: "", facts: [], answers: [text], followups: [], createdAt: "2026-12-03T10:00:00Z", block: "roots", touched }];
      const piece = chapterPieces("traditions", all, opts).stories;
      expect(piece.map((s) => s.text)).toEqual([`${MOTHER} ${HANSIK}`]);
      expect(piece[0]!.text).not.toMatch(/^Хансик/);
      const home = chapterPieces("roots", all, opts).stories[0]!.text;
      expect(home).not.toMatch(/Хансик|мастерица/);
      expect(sentenceLedger(all, opts)).toEqual({ lost: [], dup: [] });
    });

    it("F2 (#790 п. 4): тот же кусок в рассказе на roots-01 — «Мама у нас была мастерица…» несёт пункт «Корней» (кто был в семье): пара остаётся дома", () => {
      const text = `Жили мы в Уштобе, в саманном доме на краю посёлка. ${MOTHER} ${HANSIK} А отец работал бригадиром на рисе, с утра до ночи в поле.`;
      const touched: Touched[] = [{ item: "T1", level: "partial", missing: [], cue: "всё это она готовила сама", quote: quote("Хансик, кукси, чимчи", "на всю семью") }];
      const cut = cutStory({ block: "roots", questionId: "roots-01", text, answers: [text], touched }, () => true);
      expect(cut).toEqual({ fragments: [], kept: [{ item: "T1", reason: HOME_PAIR }] });
    });

    it("взять предыдущую фразу нельзя (она — о пункте другой главы, или кусок открывает рассказ) — кусок остаётся на месте с причиной", () => {
      // рассказ начинается с куска: взять с собой нечего
      const opens = `${HANSIK} ${MOTHER} А отец работал бригадиром на рисе, с утра до ночи в поле.`;
      const t1: Touched = { item: "T1", level: "partial", missing: [], cue: "всё это она готовила сама", quote: quote("Хансик, кукси, чимчи", "на всю семью") };
      expect(cutStory({ block: "roots", text: opens, answers: [opens], touched: [t1] }, () => true)).toEqual({ fragments: [], kept: [{ item: "T1", reason: LEANS }] });
      // предыдущая фраза размечена в другую главу — пара остаётся дома, обе с причиной (#752)
      const work = "Мама с утра до ночи работала на хлопке, бригадиром.";
      const pair = `Жили мы в Уштобе, в саманном доме на краю посёлка. ${work} ${HANSIK} Так и жили.`;
      const w1: Touched = { item: "W1", level: "partial", missing: [], cue: "работала на хлопке", quote: quote("Мама с утра до ночи", "на хлопке, бригадиром") };
      const cut = cutStory({ block: "roots", text: pair, answers: [pair], touched: [w1, t1] }, () => true);
      expect(cut.fragments).toEqual([]);
      expect(cut.kept.map((k) => [k.item, k.reason]).sort()).toEqual([["T1", LEANS], ["W1", LEANS]]);
    });
  });

  it("serik, «Хотя, знаете, меня больше шахта тянула…»: кусок уходит в «Работу» вместе с предыдущей фразой рассказа", () => {
    const cut = tellerCuts(serik).get(SERIK_YOUTH.id)!;
    const piece = at(SERIK_YOUTH, RUN_PIECES.serikMine);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["W1", "work", [piece - 1, piece]]]);
    const moved = chapterPieces("work", serik, opts).stories.find((s) => s.id === SERIK_YOUTH.id)!;
    expect(moved.text).toBe(`Но справедливо спрашивал, спуску не давал, түсінесің бе? ${RUN_PIECES.serikMine}`);
    // голос и эталон «Голоса» — обе фразы
    expect(moved.answers).toEqual([`Но справедливо спрашивал, спуску не давал, түсінесің бе? ${RUN_PIECES.serikMine}`]);
    // в «Юности» обеих фраз нет, остальное на месте
    const home = chapterPieces("youth", serik, opts).stories.find((s) => s.id === SERIK_YOUTH.id)!;
    expect(home.text).not.toMatch(/шахта тянула|спуску не давал/);
    expect(home.text).toMatch(/трудно у него было учиться!\n\nА я же после армии пришел/);
  });

  it("serik, «Работа»: свой рассказ раздела идёт первым, чужой кусок — после него (в прогоне кусок открывал главу)", () => {
    const work = chapterText("work", serik);
    expect(work).toHaveLength(2);
    expect(work[0]).toMatch(/^Эх, кем я работал/);
    expect(work[1]).toMatch(/^Но справедливо спрашивал/);
    // порядок без кусков — прежний: у рассказов без from ничего не переставляется
    const own = chapterPieces("work", teller(SERIK_RUN, false), opts).stories;
    expect(orderStories(own).map((s) => s.id)).toEqual(own.map((s) => s.id));
  });

  it("#752 serik, «…барак…» + «Стоял он возле шахты…»: размечены в разные главы — пара остаётся в «Корнях», обе с причиной", () => {
    const cut = tellerCuts(serik).get(SERIK_ROOTS.id)!;
    // до #752: барак уходил в «Детство», а «Стоял он…» оставался в «Корнях» без фразы, на которой держится
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["C4", "childhood", [at(SERIK_ROOTS, "А зимой с терриконов на санках катились, балалық шақ, эх...")]]]);
    expect(cut.kept).toEqual([
      { item: "C1", reason: LEANS },
      { item: "H3", reason: LEANS },
    ]);
    const roots = chapterPieces("roots", serik, opts).stories.find((s) => s.id === SERIK_ROOTS.id)!.text;
    expect(roots).toContain(`Эх, барак у нас был на четыре семьи, дружно жили, тату-тәтті! ${RUN_PIECES.serikBarrack}`);
    expect(roots).not.toMatch(/на санках катились/);
    // ни «Трудные времена», ни «Детство» не получают половину пары
    expect(chapterText("hardship", serik).join("\n")).not.toMatch(/Стоял он/);
    expect(chapterText("childhood", serik).join("\n")).not.toMatch(/барак у нас был/);
    expect(chapterText("childhood", serik).join("\n")).toMatch(/на санках катились/);
    expect(sentenceLedger(serik, opts)).toEqual({ lost: [], dup: [] });
  });

  it("#752 serik: «Стоял он…» не размечено — уходит в «Детство» парой с фразой о бараке, в «Корнях» не остаётся", () => {
    const only = teller([{ ...SERIK_ROOTS, touched: SERIK_ROOTS.touched!.filter((t) => t.item !== "H3") }, ...SERIK_RUN.slice(1)]);
    const cut = tellerCuts(only).get(SERIK_ROOTS.id)!;
    const barrack = at(SERIK_ROOTS, "Эх, барак у нас был на четыре семьи, дружно жили, тату-тәтті!");
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([
      ["C1", "childhood", [barrack, barrack + 1]],
      ["C4", "childhood", [barrack + 2]],
    ]);
    // голос и эталон «Голоса» куска — обе фразы
    expect(cut.fragments[0]!.answer.text).toBe(`Эх, барак у нас был на четыре семьи, дружно жили, тату-тәтті! ${RUN_PIECES.serikBarrack}`);
    const roots = chapterPieces("roots", only, opts).stories.find((s) => s.id === SERIK_ROOTS.id)!.text;
    expect(roots).not.toMatch(/Стоял он|барак у нас был/);
    expect(chapterText("childhood", only).join("\n")).toContain(`тату-тәтті! ${RUN_PIECES.serikBarrack} А зимой с терриконов`);
    expect(sentenceLedger(only, opts)).toEqual({ lost: [], dup: [] });
  });

  it("#752: оба размечены разными пунктами одной главы — уходят вместе, как размечены", () => {
    const same = teller([{ ...SERIK_ROOTS, touched: SERIK_ROOTS.touched!.map((t) => (t.item === "H3" ? { ...t, item: "C2" } : t)) }, ...SERIK_RUN.slice(1)]);
    const cut = tellerCuts(same).get(SERIK_ROOTS.id)!;
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block])).toEqual([["C1", "childhood"], ["C2", "childhood"], ["C4", "childhood"]]);
  });

  it("serik: фразу о бараке никто не унёс — «Стоял он…» уходит в «Трудные времена» вместе с ней", () => {
    const only = teller([{ ...SERIK_ROOTS, touched: SERIK_ROOTS.touched!.filter((t) => t.item === "H3") }, ...SERIK_RUN.slice(1)]);
    const cut = tellerCuts(only).get(SERIK_ROOTS.id)!;
    const piece = at(SERIK_ROOTS, RUN_PIECES.serikBarrack);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["H3", "hardship", [piece - 1, piece]]]);
    const hardship = chapterText("hardship", only);
    expect(hardship[0]).toMatch(/^Эх, трудные времена/);
    expect(hardship[1]).toBe(`Эх, барак у нас был на четыре семьи, дружно жили, тату-тәтті! ${RUN_PIECES.serikBarrack}`);
  });

  // #783: следующая фраза рассказа — «В 2006 году у него хангаби был…» — тоже о муже и без имени: уходит с куском,
  // а не остаётся в «Детстве» после рассказа о братишке Геннадии
  it("pak, «Ой, какой он у меня был водитель…»: кусок уходит в «Любовь» вместе с фразой «Муж мой, Борис…» и с «…у него хангаби был…»", () => {
    const cut = tellerCuts(pak).get(PAK_CHILDHOOD.id)!;
    const piece = at(PAK_CHILDHOOD, RUN_PIECES.pakDriver);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["L1", "love", [piece - 1, piece, piece + 1]]]);
    const love = chapterText("love", pak);
    expect(love[0]).toMatch(/^Ой, про детей-то моих/);
    expect(love[1]).toBe(
      `Муж мой, Борис, потом, когда мы уже в Алма-Ате жили, тоже любил праздники, особенно когда соберётся вся родня! ${RUN_PIECES.pakDriver} В 2006 году у него хангаби был, шестьдесят лет исполнялось, так согнали всю родня из трёх городов — и из Ташкента, и отсюда, и из Бишкека!`,
    );
    expect(chapterText("childhood", pak).join(" ")).not.toMatch(/хангаби/);
    expect(sentenceLedger(pak, opts)).toEqual({ lost: [], dup: [] });
  });

  it("pak, «Он меня в автобусе повстречал, помните, я рассказывала?»: фраза открывает рассказ — расширять некуда, остаётся", () => {
    const cut = tellerCuts(pak).get(PAK_WORK.id)!;
    expect(cut).toEqual({ fragments: [], kept: [{ item: "L5", reason: LEANS }] });
  });

  it("предыдущая фраза уже идёт в ту же главу — кусок не трогаем; вместе с ней кусок стал бы всем рассказом — остаётся", () => {
    const text = "Мужа моего звали Борис. Он был водителем автобуса. А я работала медсестрой.";
    const t = (start: string, end: string): Touched => ({ item: "L1", level: "partial", missing: [], cue: "", quote: { start, end } });
    const both = cutStory({ block: "work", text, answers: [text], touched: [t("Мужа моего звали Борис", "звали Борис"), { ...t("Он был водителем автобуса", "водителем автобуса"), item: "L2" }] }, () => true);
    expect(both.kept).toEqual([]);
    expect(both.fragments.map((f) => [f.item, f.sentences])).toEqual([["L1", [0]], ["L2", [1]]]);
    const short = "Мужа моего звали Борис. Он был водителем автобуса.";
    expect(cutStory({ block: "work", text: short, answers: [short], touched: [t("Он был водителем автобуса", "водителем автобуса")] }, () => true)).toEqual({ fragments: [], kept: [{ item: "L1", reason: LEANS }] });
  });
});

// #735 п. 2 (решение Данила 03.12): раздел без своих рассказов принимает куски — глава из одних кусков.
describe("#735: раздел без своих рассказов принимает куски", () => {
  // Ким без рассказов «Работы» и «Любви»: интервью эти разделы пропустило, а о работе и о Гале сказано в «Юности»
  const some = teller(KIM_TALKER.filter((s) => s.block !== "work" && s.block !== "love"));

  it("кусок «Юности» о работе уходит в «Работу», хотя своих рассказов там нет; глава — из одного куска", () => {
    const cut = tellerCuts(some).get(KIM_YOUTH.id)!;
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block])).toEqual([["W1", "work"], ["W3", "work"], ["L1", "love"]]);
    const work = chapterPieces("work", some, opts);
    expect(work.stories).toHaveLength(1);
    expect(work.stories[0]).toMatchObject({ id: KIM_YOUTH.id, questionId: "work-01", from: { block: "youth" } });
    expect(work.stories[0]!.text).toMatch(/агрономом в совхоз/);
    expect(work.in.map((p) => [p.storyId, p.block])).toEqual([[KIM_YOUTH.id, "youth"]]);
    // в «Юности» куска нет — рассказанное не лежит в двух главах и не пропало
    expect(chapterPieces("youth", some, opts).stories.find((s) => s.id === KIM_YOUTH.id)!.text).not.toMatch(/агрономом|Галю/);
    expect(sentenceLedger(some, opts)).toEqual({ lost: [], dup: [] });
  });

  it("инвариант считает и разделы без своих рассказов: предложение в главе из одних кусков — не потеря", () => {
    // сверка независимым полным обходом карты жизни
    const blocks: LifeBlock[] = ["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"];
    const got = blocks.flatMap((b) => chapterPieces(b, some, opts).stories.flatMap((s) => sentencesOf(s.text).map((x) => `${s.id}|${x}`)));
    const all = some.flatMap((s) => sentencesOf(s.text).map((x) => `${s.id}|${x}`));
    expect([...got].sort()).toEqual([...all].sort());
  });

  it("между главами с разным языком оригинала кусок не переносится — причина записана", () => {
    const cut = tellerCuts(some, { originOf: (b) => (b === "work" ? "kk" : "ru") }).get(KIM_YOUTH.id)!;
    expect(cut.fragments.map((f) => f.block)).toEqual(["love"]);
    expect(cut.kept.map((k) => k.reason)).toEqual([expect.stringMatching(/на другом языке/), expect.stringMatching(/на другом языке/)]);
  });
});

// #713: ответ на уточнение-экскурсию уходит в главу своего пункта вместе с куском, из-за которого её задали; кусок,
// который редактор переписал, ищется по словам ответа, а не только по месту quote.
describe("#713: ответ на экскурсию и кусок, переписанный редактором", () => {
  const opts = laidOpts;
  const tellerCuts = laidCuts;
  const all = teller([KIM_ROOTS, KIM_YOUTH_EXCURSION, ...KIM_TALKER.slice(2)]);
  const youthStory = all[1]!;
  const input = (over: Partial<Parameters<typeof cutStory>[0]> = {}) => ({ block: "youth" as LifeBlock, text: youthStory.text, answers: youthStory.answers, touched: youthStory.touched, followups: youthStory.followups, ...over });

  it("экскурсия узнаётся по вопросу: «Вы рассказывали: «cue»…» о пункте другой главы; обычное уточнение — нет", () => {
    expect([...excursionAnswers(input())]).toEqual([[1, "W1"]]);
    // модель переставила слова цитаты и сменила падеж — та же запись
    expect([...excursionAnswers(input({ followups: [{ question: "Вы рассказывали, что «агрономом пришли в совхоз в шестьдесят втором». А с кем вы работали?", answer: youthStory.answers[1]! }] }))]).toEqual([[1, "W1"]]);
    // уточнение по своему вопросу (не ссылается на сказанное) и ссылка на слова, которых в разметке нет
    expect(excursionAnswers(input({ followups: [{ question: "А как звали вашего учителя физкультуры?", answer: youthStory.answers[1]! }] })).size).toBe(0);
    expect(excursionAnswers(input({ followups: [{ question: "Вы рассказывали: «корейский только дома». На каком языке говорили во дворе?", answer: youthStory.answers[1]! }] })).size).toBe(0);
    // пункт своей главы в разметке — не экскурсия (экскурсия только в другую главу)
    const own: Touched = { item: "Y2", level: "partial", missing: [], cue: "я в сельхозинститут в Алма-Ату", quote: { start: "и я в сельхозинститут в Алма-Ату", end: "в пятьдесят восьмом" } };
    expect(excursionAnswers(input({ touched: [own], followups: [{ question: "Вы рассказывали: «я в сельхозинститут в Алма-Ату». Как вы решили туда поступать?", answer: youthStory.answers[1]! }] })).size).toBe(0);
    // пункт задет и в более раннем рассказе — интервью цитирует его первый cue: узнаём по cue рассказчика
    const earlier = { question: "Вы рассказывали: «отец меня с собой на чек брал, там и остался работать». Кем вы работали?", answer: youthStory.answers[1]! };
    expect(excursionAnswers(input({ followups: [earlier] })).size).toBe(0);
    expect([...excursionAnswers(input({ followups: [earlier], cues: [{ item: "W1", cue: "отец меня с собой на чек брал, там и остался работать" }] }))]).toEqual([[1, "W1"]]);
    // без уточнений во входе — как раньше
    expect(excursionAnswers(input({ followups: undefined })).size).toBe(0);
  });

  it("Ф2 (#1649): экскурсия на языке рассказа (6 языков каталога) узнаётся так же, как русская — по цитате в начале вопроса", () => {
    const cue = "агрономом пришли в совхоз в шестьдесят втором";
    const tail: Record<string, string> = { ru: "А с кем вы работали?", kk: "Кіммен бірге жұмыс істедіңіз?", ko: "누구와 함께 일하셨어요?", en: "Who did you work with?", uk: "А з ким ви працювали?", tr: "Kimlerle çalıştınız?" };
    for (const lang of PHRASE_LANGS) {
      const question = `${deepenPrefixIn(cue, lang)} ${tail[lang]}`;
      expect([...excursionAnswers(input({ followups: [{ question, answer: youthStory.answers[1]! }] }))], lang).toEqual([[1, "W1"]]);
      // цитата — не слова этой истории: не экскурсия
      expect(excursionAnswers(input({ followups: [{ question: `${deepenPrefixIn("корейский только дома", lang)} ${tail[lang]}`, answer: youthStory.answers[1]! }] })).size, `${lang}: чужая цитата`).toBe(0);
    }
  });

  it("#715: отметка интервью excursion_item — точный путь; угадывание по тексту — только у уточнений без отметки", () => {
    const answer = youthStory.answers[1]!;
    // модель задала экскурсию своими словами, без «Вы рассказывали» и без цитаты — по тексту её не узнать
    const plain = { question: "А чем вы занимались в совхозе?", answer };
    expect(excursionAnswers(input({ followups: [plain] })).size).toBe(0);
    expect([...excursionAnswers(input({ followups: [{ ...plain, excursion_item: "W1" }] }))]).toEqual([[1, "W1"]]);
    // отметка важнее текста: вопрос цитирует cue W1, а интервью знает, что спрашивало о L1
    expect([...excursionAnswers(input({ followups: [{ question: youthStory.followups[0]!.question, answer, excursion_item: "L1" }] }))]).toEqual([[1, "L1"]]);
    // отметка о пункте своей главы или о неизвестном пункте — не перенос; текст вопроса при отметке не гадаем
    expect(excursionAnswers(input({ followups: [{ question: youthStory.followups[0]!.question, answer, excursion_item: "Y2" }] })).size).toBe(0);
    expect(excursionAnswers(input({ followups: [{ question: youthStory.followups[0]!.question, answer, excursion_item: "нет такого" }] })).size).toBe(0);
    // пункт задет более ранним рассказом — записи разметки в этой истории нет, отметки хватает
    expect([...excursionAnswers(input({ touched: [], followups: [{ ...plain, excursion_item: "W1" }] }))]).toEqual([[1, "W1"]]);
  });

  it("#715: экскурсия по отметке без записи разметки в этой истории — ответ всё равно уходит в главу пункта", () => {
    const followups = [{ question: "А чем вы занимались в совхозе?", answer: youthStory.answers[1]!, excursion_item: "W1" }];
    const cut = cutStory(input({ touched: [], followups }), () => true);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.level, f.questionId, f.sentences, f.excursion])).toEqual([["W1", "work", "partial", "work-01", [3, 4, 5], 1]]);
    // раскладка рассказчика видит такую историю, хотя разметки у неё нет
    const xs = all.map((s) => (s.id === KIM_YOUTH_EXCURSION.id ? { ...s, touched: [], followups } : s));
    expect(tellerCuts(xs).get(KIM_YOUTH_EXCURSION.id)!.fragments.map((f) => f.item)).toEqual(["W1"]);
    expect(sentenceLedger(xs, opts)).toEqual({ lost: [], dup: [] });
    // раздела пункта у рассказчика нет — остаётся дома, причина записана
    expect(cutStory(input({ touched: [], followups }), () => false)).toEqual({ fragments: [], kept: [{ item: "W1", reason: expect.stringMatching(/нет своих рассказов/) }] });
  });

  it("прогон 47104017526: редактор заменил конец монолога ответом на экскурсию — рассказ о совхозе уходит в «Работу», танцы — в «Любовь»", () => {
    // до #713: «кусок не найден в тексте после редактора» (W1) — всё оставалось в «Юности»
    const before = cutStory(input({ followups: undefined }), () => true);
    expect(before.fragments.map((f) => f.item)).toEqual(["L1"]);
    expect(before.kept).toEqual([{ item: "W1", reason: "кусок не найден в тексте после редактора" }]);

    const cut = tellerCuts(all).get(KIM_YOUTH_EXCURSION.id)!;
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences, f.excursion ?? null])).toEqual([
      ["W1", "work", [3, 4, 5], 1],
      ["L1", "love", [6], null],
    ]);

    const youth = chapterPieces("youth", all, opts);
    const mine = youth.stories.find((s) => s.id === KIM_YOUTH_EXCURSION.id)!;
    expect(mine.text).toBe(
      "Школа у меня была в Уштобе, учились по-русски, а корейский — только дома. Физрук Иван Семёнович учил нас волейболу.\n\nОтец сказал: «Рис — наш хлеб», — и в пятьдесят восьмом я поступил в сельхозинститут в Алма-Ате.",
    );
    // эталон «Голоса» «Юности»: ни ответа на экскурсию, ни слов монолога, из-за которых её задали, ни танцев
    expect(mine.answers).toHaveLength(1);
    expect(mine.answers[0]).not.toMatch(/агрономом в совхоз|Галю|шиворот/);
    expect(mine.answers[0]).toMatch(/пятьдесят восьмом/);
    expect(mine.facts.map((f) => f.year ?? f.value)).toEqual(["Уштобе", "Иван Семёнович", 1958]);

    const work = chapterPieces("work", all, opts);
    const piece = work.stories.find((s) => s.id === KIM_YOUTH_EXCURSION.id)!;
    expect(piece.text).toBe(
      "В совхоз «Ленинский путь» я пришёл агрономом, мне дали третье отделение. В первый день пошёл смотреть чеки и провалился в сапогах по пояс — бригадир Цой вытащил меня за шиворот. Потом мы выводили новый сорт, и в семьдесят девятом за него дали медаль.",
    );
    expect(piece).toMatchObject({ questionId: "work-01", from: { block: "youth", items: ["W1"], level: "partial" } });
    // слова монолога, которые редактор заменил рассказом из ответа, уходят с ним: голос и эталон «Голоса» — в «Работе»
    expect(piece.answers).toEqual(["В шестьдесят втором агрономом в совхоз", KIM_YOUTH_EXCURSION.followups![0]!.answer]);
    expect(piece.facts.map((f) => f.year)).toEqual([1979]);
    expect(work.in).toEqual([
      { storyId: KIM_YOUTH_EXCURSION.id, block: "youth", items: ["W1"], sentences: [3, 4, 5], spans: [{ index: 0, from: expect.any(Number), to: expect.any(Number) }, { index: 1, from: 0, to: KIM_YOUTH_EXCURSION.followups![0]!.answer.length }] },
    ]);

    const love = chapterPieces("love", all, opts).stories.find((s) => s.id === KIM_YOUTH_EXCURSION.id)!;
    expect(love.text).toBe("А в шестьдесят третьем на танцах в клубе я увидел Галю Тен, учительницу.");
    expect(sentenceLedger(all, opts)).toEqual({ lost: [], dup: [] });
  });

  it("кусок монолога остался в тексте — уходит и он, и ответ на экскурсию (один перенос в главу пункта)", () => {
    const text = KIM_YOUTH_EXCURSION.text_ru.replace("В совхоз «Ленинский путь»", "В шестьдесят втором я стал агрономом в совхозе. В совхоз «Ленинский путь»");
    const cut = cutStory(input({ text }), () => true);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.sentences, f.excursion ?? null, f.more ?? null])).toEqual([
      ["W1", [3], null, null],
      ["W1", [4, 5, 6], 1, null],
      ["L1", [7], null, null],
    ]);
    const xs = all.map((s) => (s.id === KIM_YOUTH_EXCURSION.id ? { ...s, text } : s));
    expect(chapterPieces("work", xs, opts).in[0]).toMatchObject({ items: ["W1"], sentences: [3, 4, 5, 6] });
    expect(sentenceLedger(xs, opts)).toEqual({ lost: [], dup: [] });
  });

  it("в ответе на экскурсию — кусок о третьей главе и о своей: каждый в своей главе, экскурсия их не уносит", () => {
    const answer = `${youthStory.answers[1]} А Галю я там же встретил, в совхозном клубе на танцах, она учительницей приехала. В институте я ещё в волейбол за сборную играл.`;
    const text = `${KIM_YOUTH_EXCURSION.text_ru.split("\n\n").slice(0, 3).join("\n\n")} Галю я встретил там же, в совхозном клубе на танцах, — она приехала учительницей. А в институте я ещё играл в волейбол за сборную.`;
    const touched: Touched[] = [
      youthStory.touched[0]!,
      { item: "L1", questionId: "love-01", level: "partial", missing: [], cue: "Галю я там же встретил", quote: { start: "А Галю я там же встретил", end: "она учительницей приехала" } },
      { item: "Y3", level: "partial", missing: [], cue: "в волейбол за сборную играл", quote: { start: "В институте я ещё в волейбол", end: "за сборную играл" } },
    ];
    const cut = cutStory(input({ text, answers: [youthStory.answers[0]!, answer], touched, followups: [{ question: youthStory.followups[0]!.question, answer }] }), () => true);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([
      ["W1", "work", [3, 4, 5]],
      ["L1", "love", [6]],
    ]);
    // слова о Гале и об институте — не в голосе «Работы»
    const w = cut.fragments[0]!;
    const voice = [w.answer, ...(w.more ?? [])].map((x) => x.text).join(" ");
    expect(voice).toMatch(/шиворот/);
    expect(voice).not.toMatch(/Галю|волейбол/);
  });

  it("редактор переписал кусок словами другого ответа — находится по словам куска, а не по месту цитаты", () => {
    const answers = [
      "Школа в Уштобе, по-русски, корейский только дома. А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу.",
      "Она в синем платье пришла, Галя Тен, учительница, на танцы в клуб, в шестьдесят третьем, я её сразу увидел, платье синее в горошек.",
    ];
    const text = "Школа у меня была в Уштобе, учились по-русски, а корейский — только дома.\n\nВ шестьдесят третьем на танцах в клубе я увидел Галю Тен, учительницу, — она пришла в синем платье в горошек.";
    const touched: Touched[] = [{ item: "L1", level: "partial", missing: [], cue: "", quote: { start: "А в шестьдесят третьем на танцах в клубе", end: "увидел Галю Тен, учительницу" } }];
    // предложение текста привязано ко второму ответу — по месту цитаты (первый ответ) его не найти
    const anchors = anchorSentences(text, answers);
    expect(anchors[1]!.hits.every((g) => g >= 8)).toBe(true);
    const cut = cutStory({ block: "youth", text, answers, touched, followups: [{ question: "А в чём она была?", answer: answers[1]! }] }, () => true);
    expect(cut.kept).toEqual([]);
    expect(cut.fragments.map((f) => [f.item, f.block, f.sentences])).toEqual([["L1", "love", [1]]]);
    // слов куска в тексте нет вовсе — остаётся на месте с причиной
    const gone = cutStory({ block: "youth", text: "Школа у меня была в Уштобе, учились по-русски, а корейский — только дома. Потом была целая жизнь.", answers, touched }, () => true);
    expect(gone.fragments).toEqual([]);
    expect(gone.kept[0]!.reason).toMatch(/не найден в тексте после редактора/);
  });

  it("ответ на экскурсию ещё не в тексте (#320: дописан в followups, редактор не прошёл) — ничего не уносится, причина записана", () => {
    const cut = cutStory(input({ text: KIM_YOUTH.text_ru, touched: [youthStory.touched[1]!, { ...youthStory.touched[0]!, quote: { start: "служил в армии в Чите", end: "три года" } }] }), () => true);
    expect(cut.fragments.map((f) => f.item)).toEqual(["L1"]);
    expect(cut.kept.map((k) => k.item)).toEqual(["W1", "W1"]);
    expect(cut.kept[1]!.reason).toMatch(/ответ на уточнение об этом не найден/);
  });

  it("раздела пункта экскурсии у рассказчика ещё нет — ответ остаётся в домашней главе", () => {
    const cut = cutStory(input(), (b) => b !== "work");
    expect(cut.fragments.map((f) => f.block)).toEqual(["love"]);
    expect(cut.kept).toEqual([{ item: "W1", reason: expect.stringMatching(/нет своих рассказов/) }]);
  });

  it("инвариант с экскурсией: 200 случайных разметок и вопросов-ссылок — ни дублей, ни потерь", () => {
    let seed = 11;
    const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % n);
    const items = ["R1", "C1", "Y1", "Y3", "W1", "W2", "W3", "L1", "L3", "H1", "T1", "G6"];
    for (let round = 0; round < 200; round++) {
      const xs = all.map((s) => {
        if (s.id !== KIM_YOUTH_EXCURSION.id) return s;
        const touched: Touched[] = Array.from({ length: 1 + rnd(4) }, () => {
          const words = s.answers[rnd(s.answers.length)]!.split(/\s+/);
          const a = rnd(words.length);
          const b = Math.min(words.length - 1, a + rnd(20));
          const start = words.slice(a, a + 1 + rnd(8)).join(" ");
          return { item: items[rnd(items.length)]!, level: "partial", missing: [], cue: start, quote: { start, end: words.slice(Math.max(a, b - rnd(8)), b + 1).join(" ") } };
        });
        const cue = touched[rnd(touched.length)]!.cue;
        return { ...s, touched, followups: [{ question: `Вы рассказывали: «${cue}». Расскажите подробнее?`, answer: s.answers[1]! }] };
      });
      expect(sentenceLedger(xs, opts)).toEqual({ lost: [], dup: [] });
    }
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
