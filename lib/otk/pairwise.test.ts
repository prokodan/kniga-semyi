import { describe, expect, it } from "vitest";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { JudgeUnratedError } from "@/lib/book/assemble/chapter";
import type { ChapterSource, SourceStory } from "@/lib/book/assemble/source";
import { seededConflicts, insertsCheck, isEvent, linkDisagrees, linkEchoesChapter, linkNewFacts, linkSoundsLikeHost, linksCheck, bookInput, judgeBook } from "./book";
import { DEFAULT_ROUTES } from "@/lib/ai/config";
import { promptPath } from "@/lib/ai/prompts";
import { combineOrders, judgePairwise, PAIRWISE_STEP, nameSides, pairwiseInput, pairwiseLine, pairwiseShowsChapter, storiesText, toSide } from "./pairwise";

const story = (id: string, title: string, text: string): SourceStory => ({ id, questionId: `roots-0${id}`, question: `Вопрос ${id}?`, title, text, quote: "", facts: [], answers: [text], followups: [{ question: "А где?", answer: "В Уштобе." }], createdAt: `2026-01-01T00:0${id}:00Z` });
const src: Pick<ChapterSource, "block" | "stories" | "birthYear"> = { block: "roots", birthYear: 1949, stories: [story("1", "Дом", "Жили мы в Уштобе."), story("2", "Мама", "Мама работала в поле.")] };

type Script = ("A" | "B" | "tie" | "format" | "none" | "limit")[];
function fakeJudge(script: Script) {
  const calls: { a: string; opts: unknown }[] = [];
  const runWithMeta = async (_step: string, input: { pairwise: { a: string } }, opts?: unknown) => {
    calls.push({ a: input.pairwise.a, opts });
    const w = script.shift() ?? "tie";
    if (w === "format") throw new AiUnavailableError("judge", [{ provider: "openai", model: "bad-model", reason: "error: неверный формат: pairwise.winner" }]);
    if (w === "limit") throw new AiUnavailableError("judge", [{ provider: "openai", model: "m", reason: "лимит запросов" }]);
    if (w === "none") return { output: { scores: [] }, provider: "openai", model: "quiet-model", cached: false };
    return { output: { scores: [], pairwise: { winner: w, axes: { coherence: w, order: "tie", voice: "tie", repeats: "tie" }, reason: `${w} связнее, чем B` } }, provider: "openai", model: "judge-model", cached: false };
  };
  const ai = { run: async (s: string, i: never, o?: unknown) => (await runWithMeta(s, i, o)).output, runWithMeta } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
  return { ai, calls };
}

describe("ОТК: попарное сравнение «глава против рассказов»", () => {
  it("вход судьи: два порядка одних и тех же текстов и что рассказчик сказал", () => {
    const texts = { chapter: "ГЛАВА", stories: storiesText(src) };
    expect(texts.stories).toBe("## Дом\n\nЖили мы в Уштобе.\n\n## Мама\n\nМама работала в поле.");
    const ab = pairwiseInput(src, texts, "chapter").pairwise!;
    const ba = pairwiseInput(src, texts, "stories").pairwise!;
    expect([ab.a, ab.b]).toEqual([texts.chapter, texts.stories]);
    expect([ba.a, ba.b]).toEqual([texts.stories, texts.chapter]);
    expect(ab.stories[0]).toMatchObject({ question: "Вопрос 1?", answer: "Жили мы в Уштобе.", followups: [{ question: "А где?", answer: "В Уштобе." }] });
    expect(toSide("A", "chapter")).toBe("chapter");
    expect(toSide("A", "stories")).toBe("stories");
    expect(toSide("B", "stories")).toBe("chapter");
    expect(toSide("tie", "stories")).toBe("tie");
  });

  it("оба порядка согласны — их ответ; судья выбирает по месту — «равно»", async () => {
    const win = fakeJudge(["A", "B"]);
    const r = await judgePairwise(win.ai, src, "ГЛАВА");
    expect(r).toMatchObject({ verdict: "chapter", agreed: true, judge: "judge-model" });
    expect(r.axes).toEqual({ coherence: "chapter", order: "tie", voice: "tie", repeats: "tie" });
    expect(win.calls.map((c) => c.a === "ГЛАВА")).toEqual([true, false]);
    // причина судьи говорит буквами — подставлено, что под ними стояло
    expect(r.orders[0]!.reason).toBe("«глава» связнее, чем «рассказы»");
    expect(r.orders[1]!.reason).toBe("«глава» связнее, чем «глава»"); // порядок B/A: под буквой B стояла глава
    expect(pairwiseShowsChapter(r)).toBe(true);

    const positional = await judgePairwise(fakeJudge(["A", "A"]).ai, src, "ГЛАВА");
    expect(positional).toMatchObject({ verdict: "tie", agreed: false });
    expect(pairwiseShowsChapter(positional)).toBe(true);
    expect(pairwiseLine(positional)).toContain("порядки A/B и B/A не согласились");

    const lose = await judgePairwise(fakeJudge(["B", "A"]).ai, src, "ГЛАВА");
    expect(lose.verdict).toBe("stories");
    expect(pairwiseShowsChapter(lose)).toBe(false);
    expect(pairwiseLine(lose)).toMatch(/^лучше — рассказы · связность: рассказы · порядок: равно/);
  });

  it("«неверный формат»: повтор мимо кэша, потом следующая модель без ответившей не по формату и без модели сборки (#527)", async () => {
    const j = fakeJudge(["format", "format", "A", "B"]);
    const r = await judgePairwise(j.ai, src, "ГЛАВА", { avoidModels: ["assemble-model"] });
    expect(r.verdict).toBe("chapter");
    expect(j.calls[1]!.opts).toMatchObject({ noCache: true });
    expect(j.calls[2]!.opts).toMatchObject({ noCache: true, avoidModels: ["assemble-model", "bad-model"] });
    // второй порядок сразу идёт мимо сломанной модели? нет — у него свой первый заход: модель могла ответить
    expect(j.calls[3]!.opts).toMatchObject({ avoidModels: ["assemble-model"] });
  });

  it("не ответил никто — «не оценено» (JudgeUnratedError), а не половина ответа; лимит и таймаут — не формат", async () => {
    await expect(judgePairwise(fakeJudge(["A", "none", "none", "none"]).ai, src, "ГЛАВА")).rejects.toBeInstanceOf(JudgeUnratedError);
    // в маршруте судьи одна модель (eval): третий заход «без ответившей не по формату» некому отдать — тоже «не оценено»,
    // и причина формата не теряется
    const single = judgePairwise(fakeJudge(["format", "format", "limit"]).ai, src, "ГЛАВА");
    await expect(single).rejects.toBeInstanceOf(JudgeUnratedError);
    await expect(single).rejects.toThrow(/неверный формат: pairwise\.winner/);
    const limit = judgePairwise(fakeJudge(["limit"]).ai, src, "ГЛАВА");
    await expect(limit).rejects.toBeInstanceOf(AiUnavailableError);
    await expect(limit).rejects.not.toBeInstanceOf(JudgeUnratedError);
  });

  it("combineOrders и nameSides — чистые", () => {
    const tie = { coherence: "tie", order: "tie", voice: "tie", repeats: "tie" } as const;
    expect(combineOrders([{ first: "chapter", winner: "chapter", axes: tie, reason: "x" }]).verdict).toBe("chapter");
    expect(() => combineOrders([])).toThrow();
    expect(nameSides("В A нет скачков, а в «B» есть. Абзац про Алма-Ату лучше.", "stories")).toBe("В «рассказы» нет скачков, а в «глава» есть. Абзац про Алма-Ату лучше.");
    // кириллические буквы вариантов — только в кавычках: предлог «В» и союз «А» не трогаем
    expect(nameSides("А в «Б» повтор. В «А» его нет.", "chapter")).toBe("А в «рассказы» повтор. В «глава» его нет.");
  });
});

describe("ОТК: уровень книги", () => {
  it("связки без новых фактов — своя сверка: новое имя, место или год в связке", () => {
    const sources = "Жили мы в Уштобе, мама Анна работала в поле. В школу я пошла в 1956 году.";
    expect(linkNewFacts("Так мы и жили в Уштобе, пока я не пошла в школу.", sources)).toEqual([]);
    expect(linkNewFacts("Потом мы переехали в Караганду, это было в 1961 году.", sources)).toEqual(["1961", "Караганду"]);
    const c = linksCheck([
      { block: "childhood", link: "Так мы и жили в Уштобе.", sources },
      { block: "youth", link: "А потом был Ташкент.", sources },
      { block: "work", link: null, sources },
    ]);
    expect(c).toMatchObject({ total: 3, made: 2 });
    expect(c.violations).toEqual(["youth: Ташкент"]);
    expect(c).toMatchObject({ echo: [], host: [], agree: [] });
  });

  it("Q3 (#1162): связка повторяет начало главы / говорит голосом ведущего — своя сверка, в отчёт только разделы", () => {
    const sources = "Жили мы в колхозе. А восьмой класс я уже в Уштобе заканчивала, ходили туда пешком.";
    const chapterText = "А восьмой класс я уже в Уштобе заканчивала, ходили туда пешком.\n\nПосле восьмого класса я поступила в педучилище.";
    expect(linkEchoesChapter("Так мы и жили в колхозе, а восьмой класс я уже в Уштобе заканчивала.", chapterText)).toBe(true);
    expect(linkEchoesChapter("В Уштобе я уже восьмой класс заканчивала.", chapterText)).toBe(true);
    expect(linkEchoesChapter("Так мы и жили в колхозе.", chapterText)).toBe(false);
    expect(linkSoundsLikeHost("А дальше у меня про наш дом, кукси и чальтоги.")).toBe(true);
    expect(linkSoundsLikeHost("Теперь про школу.")).toBe(true);
    expect(linkSoundsLikeHost("Так мы и жили в колхозе, а потом была моя школа.")).toBe(false);
    const c = linksCheck([
      { block: "youth", link: "Так мы и жили в колхозе, а восьмой класс я уже в Уштобе заканчивала.", sources, chapterText },
      { block: "traditions", link: "А дальше у меня про наш дом, кукси и чальтоги.", sources },
      { block: "work", link: "Так мы и жили в колхозе.", sources, chapterText },
    ]);
    expect(c).toMatchObject({ made: 3, echo: ["youth"], host: ["traditions"] });
  });

  it("Q4 (#1174): согласование в связке — своя сверка: лицо рассказчика первое, род по полу; в отчёт только раздел и вид", () => {
    expect(linkDisagrees("Так я во дворе и растёт, на Чиланзаре.", "m")).toBe("лицо");
    expect(linkDisagrees("Так мы с Каримовыми и растёт, все вместе.", "m")).toBe("число");
    expect(linkDisagrees("Так я в колхозе и вырос.", "f")).toBe("род");
    expect(linkDisagrees("Так я во дворе и выросла.", "m")).toBe("род");
    expect(linkDisagrees("Так я в колхозе и выросла.", "f")).toBeNull();
    expect(linkDisagrees("Так мы с Каримовыми и росли, все вместе.", "m")).toBeNull();
    expect(linkDisagrees("Я лет пять там жила.", "f")).toBeNull();
    expect(linkDisagrees("Так мы и жили, а рис растёт.", "m")).toBeNull();
    // пол не знаем — род не проверяем
    expect(linkDisagrees("Так я в колхозе и вырос.")).toBeNull();
    const sources = "Во дворе урюк рос. Отец говорит: ну, строитель растёт.";
    const c = linksCheck([
      { block: "youth", link: "Так я во дворе и растёт.", sources, gender: "m" },
      { block: "work", link: "Так я во дворе и вырос.", sources, gender: "m" },
      { block: "love", link: null, sources, gender: "m" },
    ]);
    expect(c.agree).toEqual(["youth: лицо"]);
  });

  it("посев противоречий: год события сдвинут в другой главе — сверка находит", () => {
    const stories = [
      { id: "s1", block: "roots" as const, title: "Рождение", facts: [{ type: "event" as const, value: "родилась в Уштобе", year: 1949 }] },
      { id: "s2", block: "love" as const, title: "Свадьба", facts: [{ type: "event" as const, value: "свадьба с Сериком", year: 1971 }] },
      { id: "s3", block: "work" as const, title: "Работа", facts: [{ type: "place" as const, value: "Алма-Ата" }] },
    ];
    const r = seededConflicts(stories as never);
    expect(r).toMatchObject({ seeded: 2, seededFound: 2, missed: [] });
    expect(seededConflicts([]).seeded).toBe(0);
    // факт из одних слов даты — не событие: не сеем (иначе «не найдено» мерило бы не сверку, а посев)
    expect(isEvent("Летом 1958 года")).toBe(false);
    expect(isEvent("январь 1951 года")).toBe(false);
    expect(isEvent("в 1975 году")).toBe(false);
    expect(isEvent("переехали в Алма-Ату в 1975 году")).toBe(true);
    expect(seededConflicts([{ id: "d", block: "youth", title: "Лето", facts: [{ type: "date", value: "Летом 1958 года", year: 1958 }] }] as never).seeded).toBe(0);
    // одно обычное слово действия — сверке мало (нужны два или событие «раз в жизни»): посев честно «не найден»
    const one = seededConflicts([{ id: "m", block: "work", title: "Переезд", facts: [{ type: "event", value: "переехали в 1975 году", year: 1975 }] }] as never);
    expect(one).toMatchObject({ seeded: 1, seededFound: 0, missed: ["переехали в 1975 году"] });
  });

  it("вставки дословны: фраза «Наказа» стоит в рассказе знак в знак, слово вставки — в тексте книги", () => {
    const level = { behest: [{ storyId: "l1", text: "Берегите друг друга." }, { storyId: "l1", text: "Помните, откуда вы родом!" }], words: { words: [{ word: "кукси", meaning: "холодная лапша", equivalents: {}, source: "glossary" as const }, { word: "чартоги", meaning: "рисовый хлебец", equivalents: {}, source: "glossary" as const }], missing: ["омани"] } };
    const r = insertsCheck(level as never, { bookText: "По праздникам мама готовила куксу. Берегите друг друга.", legacyTexts: ["Что сказать внукам? Берегите друг друга. И помните, откуда вы родом."] });
    expect(r).toMatchObject({ behest: 2, behestVerbatim: 1, words: 2, wordsInText: 1, missingWords: 1 });
    expect(r.notVerbatim).toEqual(["Помните, откуда вы родом!", "чартоги"]);
    // прогон 02.12: слово в кавычках и со знаком рядом — то же слово («шеше», а не «не найдено»)
    const quoted = insertsCheck({ behest: [], words: { words: [{ word: "шеше", meaning: "мама", equivalents: {}, source: "glossary" as const }], missing: [] } } as never, { bookText: "Мою маму мы звали «шеше», так у нас принято.", legacyTexts: [] });
    expect(quoted).toMatchObject({ words: 1, wordsInText: 1, notVerbatim: [] });
  });

  it("оценщик книги: одна глава — не книга; длинная глава уходит судье началом и концом", async () => {
    const one = [{ block: "roots" as const, title: "Корни", link: "", text: "Текст.", assembled: true }];
    expect(await judgeBook({ run: async () => ({ scores: [] }) } as never, one)).toBeNull();
    const long = "а".repeat(9000);
    const input = bookInput([{ ...one[0]!, text: long }, { block: "childhood", title: "Детство", link: "Так и жили.", text: "Короткая глава.", assembled: false }]);
    expect(input.book!.chapters[0]!.text.length).toBeLessThan(6000);
    expect(input.book!.chapters[0]!.text).toContain("[…]");
    expect(input.book!.chapters[1]).toMatchObject({ link: "Так и жили.", assembled: false });
    const ai = { run: async () => ({ scores: [], book: { thread: 4, transitions: 2, repeats: 3, voice: 5, comment: "связок мало" } }) } as never;
    expect(await judgeBook(ai, [...one, { block: "childhood", title: "Детство", link: "", text: "Ещё.", assembled: true }])).toMatchObject({ avg: 3.5, comment: "связок мало" });
  });

  it("#609: попарный судья — свой шаг judge_pairwise с маршрутом gpt-5.4 → gpt-5.4-mini; рубрика остаётся на judge (gpt-5.4-mini первым)", async () => {
    const steps: string[] = [];
    const ai = {
      run: async (step: string) => {
        steps.push(step);
        return { scores: [], pairwise: { winner: "A", axes: { coherence: "A", order: "tie", voice: "tie", repeats: "tie" }, reason: "A связнее" } };
      },
    } as unknown as Pick<AiRouter, "run">;
    await judgePairwise(ai, src, "ГЛАВА");
    expect(steps).toEqual([PAIRWISE_STEP, PAIRWISE_STEP]);
    expect(PAIRWISE_STEP).toBe("judge_pairwise");
    expect(DEFAULT_ROUTES.judge_pairwise.providers.map((e) => e.model)).toEqual(["gpt-5.4", "gpt-5.4-mini"]);
    // пороги рубрики и оценщика книги откалиброваны на gpt-5.4-mini — маршрут judge не меняется
    expect(DEFAULT_ROUTES.judge.providers[0]!.model).toBe("gpt-5.4-mini");
    // промпт попарного судьи — тот же файл, что был у варианта judge + pairwise
    expect(promptPath("judge_pairwise")).toMatch(/prompts[\\/]judge-pairwise\.md$/);
  });
});
