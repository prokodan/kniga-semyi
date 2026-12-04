// Волна 3a, хвосты сборщика (#513 #530 #531): проверки и правки кодом, без ИИ. Тексты — вымышленной Сәуле (fixtures) и
// придуманные тут же.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { SAULE_ROOTS, SAULE_ROOTS_ASSEMBLED } from "@/fixtures/assemble/saule-roots";
import { runAssemblerCases } from "@/eval/assembler-cases";
import { outputSchemas, type AiOutput } from "@/lib/ai/types";
import { stableStringify } from "@/lib/ai/util";
import { chapterPieces } from "../chapters";
import { checkChapter, compose, glueSubjectless, readerText, shortenRepeatedNamings, startsWithoutSubject } from "./checks";
import { ladderStory, splitNameLists } from "@/lib/pipeline/edit-v2";
import { isLadderBlock, isShortList, joinShortList, LIST_LADDER_PEOPLE, listLadder } from "./ladder";
import { hasAlias, namesMetric, tokens } from "./metrics";
import { ASSEMBLE_VERSION, homeNamings, looseNames, sourceHash, thinChapter, type ChapterSource, type SourceStory } from "./source";

const st = (id: string, questionId: string, text: string, o: Partial<SourceStory> = {}): SourceStory => ({
  id,
  questionId,
  question: "",
  title: "",
  text,
  quote: "",
  facts: [],
  answers: [text],
  followups: [],
  createdAt: new Date(Date.UTC(2026, 10, 29, 12, Number(id.replace(/\D/g, "")) || 0)).toISOString(),
  ...o,
});
const src = (stories: SourceStory[], o: Partial<ChapterSource> = {}): ChapterSource => ({ block: "roots", storytellerName: "Сәуле", gender: "f", packs: ["kz"], stories, entities: [], ...o });
const out = (parts: { stories: string[]; text: string; ladder?: boolean }[], epigraph = "", subtitle = ""): AiOutput<"assemble"> => outputSchemas.assemble.parse({ parts, epigraph, subtitle });
const para = (text: string, story = "a", ladder = false) => ({ text, ladder, stories: [story] });

describe("#513: эпиграф не повторяет начало главы и подзаголовок", () => {
  const stories = [
    st("s1", "childhood-01", "Саман үй, две комнаты, кухня. Жили мы тесно, но дружно.", { quote: "Саман үй, две комнаты, кухня." }),
    st("s2", "childhood-02", "Апа пекла хлеб каждое утро. Запах стоял на всю улицу.", { quote: "Запах стоял на всю улицу." }),
  ];
  const parts = [
    { stories: ["s1"], text: stories[0]!.text },
    { stories: ["s2"], text: stories[1]!.text },
  ];

  it("эпиграф = первая фраза главы → яркая фраза другой истории", () => {
    const c = compose(src(stories, { block: "childhood" }), out(parts, "Саман үй, две комнаты, кухня.", "Жили мы тесно"));
    expect(c.epigraph).toBe("Запах стоял на всю улицу.");
    expect(c.fixed.join(" ")).toMatch(/эпиграф повторял начало главы или подзаголовок — взята фраза другой истории/);
  });

  it("эпиграф = подзаголовок; другой фразы нет → эпиграфа нет", () => {
    const one = [st("s1", "legacy-01", "Родной язык не забывайте. Берегите друг друга.", { quote: "Родной язык не забывайте.", title: "Родной язык не забывайте" })];
    const c = compose(src(one, { block: "legacy" }), out([{ stories: ["s1"], text: one[0]!.text }], "Родной язык не забывайте.", "Родной язык не забывайте"));
    expect(c.epigraph).toBe("");
    expect(c.fixed.join(" ")).toMatch(/эпиграф повторял начало главы или подзаголовок — убран/);
  });

  it("эпиграф из середины главы остаётся", () => {
    const c = compose(src(stories, { block: "childhood" }), out(parts, "Запах стоял на всю улицу.", "Жили мы тесно"));
    expect(c.epigraph).toBe("Запах стоял на всю улицу.");
    expect(c.fixed.join(" ")).not.toMatch(/эпиграф/);
  });
});

// Находка Данила 04.12 (staging): «Уштобе, сорок первый» — и подзаголовок главы, и её первая фраза.
describe("04.12: подзаголовок главы не повторяет её первую фразу", () => {
  const first = "Уштобе, сорок первый. Привезли нас осенью, в голую степь, и первую зиму жили в землянке.";
  const second = "Хлеба не было вовсе, ели жмых. Мама меняла платки на муку.";
  const parts = [{ stories: ["s1"], text: first }, { stories: ["s2"], text: second }];
  const two = (t1: string, t2: string) => src([st("s1", "hardship-01", first, { title: t1 }), st("s2", "hardship-02", second, { title: t2 })], { block: "hardship", packs: ["general"] });

  it("модель назвала главу её первой фразой — берём заголовок рассказа главы, который начало не повторяет", () => {
    const c = compose(two("Уштобе, сорок первый", "Платки на муку"), out(parts, "", "Уштобе, сорок первый"));
    expect(c.subtitle).toBe("Платки на муку");
    expect(c.fixed).toContain("подзаголовок повторял первую фразу главы — взят заголовок рассказа");
    expect(c.text.startsWith("Уштобе, сорок первый.")).toBe(true); // текст главы не трогаем
    // совпал заголовок первого рассказа, взятый вместо подзаголовка не из слов рассказчика, — то же правило
    expect(compose(two("Уштобе, сорок первый", "Платки на муку"), out(parts, "", "Суровое испытание")).subtitle).toBe("Платки на муку");
    // начало первой фразы из двух и больше слов — тоже повтор; одно слово — название
    expect(compose(two("Первая зима", "Платки на муку"), out(parts, "", "Уштобе, сорок")).subtitle).toBe("Первая зима");
    expect(compose(two("Первая зима", "Платки на муку"), out(parts, "", "Уштобе")).subtitle).toBe("Уштобе");
  });

  it("другого заголовка нет (глава из одного рассказа или из одних кусков) — подзаголовка нет: глава называется разделом", () => {
    const one = src([st("s1", "hardship-01", first, { title: "Уштобе, сорок первый" })], { block: "hardship", packs: ["general"] });
    const c = compose(one, out([parts[0]!], "", "Уштобе, сорок первый"));
    expect(c.subtitle).toBe("");
    expect(c.fixed).toContain("подзаголовок повторял первую фразу главы — убран");
    // глава из одних перенесённых кусков: у куска заголовка нет
    const piece = src([st("s1", "hardship-01", first, { from: { block: "roots", items: ["H1"], level: "partial" } })], { block: "hardship", packs: ["general"] });
    expect(compose(piece, out([parts[0]!], "", "Уштобе, сорок первый")).subtitle).toBe("");
  });

  it("подзаголовок из середины главы остаётся как есть", () => {
    const c = compose(two("Уштобе, сорок первый", "Платки на муку"), out(parts, "", "Первую зиму жили в землянке"));
    expect(c.subtitle).toBe("Первую зиму жили в землянке");
    expect(c.fixed.join("\n")).not.toMatch(/подзаголовок повторял/);
  });
});

describe("#531 п. 1: абзац без подлежащего", () => {
  it("фраза без того, кто действует", () => {
    expect(startsWithoutSubject("Тихий, высокий, сетку никогда не надевал, пчёлы его не трогали.")).toBe(true);
    expect(startsWithoutSubject("Всегда плакала.")).toBe(true);
    expect(startsWithoutSubject("Никогда не кричала — просто посмотрит, и всё понятно.")).toBe(true);
    // кто действует — назван
    expect(startsWithoutSubject("Я всегда плакала, когда слушала.")).toBe(false);
    expect(startsWithoutSubject("Родилась я в Үштөбе, весной.")).toBe(false);
    expect(startsWithoutSubject("Потом Ербол родился, в пятьдесят третьем.")).toBe(false);
    expect(startsWithoutSubject("Рассказала әже Бибігүл.")).toBe(false);
    expect(startsWithoutSubject("Дом стоял на краю города.")).toBe(false);
    expect(startsWithoutSubject("Дальше забыла, стыдно.")).toBe(false);
  });

  it("абзац присоединяется к предыдущему абзацу ТОЙ ЖЕ истории; чужую историю и лесенку не трогаем", () => {
    const res = glueSubjectless(
      [para("Нағашы ата Сәрсен пчёл держал. Говорил: нағашының баласы — самый балованный.", "a"), para("Тихий, высокий, сетку никогда не надевал, пчёлы его не трогали.", "a"), para("Всегда плакала.", "b"), para("Ахмет\nЖақсыбек\nБайжан", "c", true), para("Всегда помнила.", "c")],
      [],
    );
    expect(res.glued).toBe(1);
    expect(res.paragraphs.map((p) => p.text)).toEqual([
      "Нағашы ата Сәрсен пчёл держал. Говорил: нағашының баласы — самый балованный. Тихий, высокий, сетку никогда не надевал, пчёлы его не трогали.",
      "Всегда плакала.",
      "Ахмет\nЖақсыбек\nБайжан",
      "Всегда помнила.",
    ]);
  });

  it("в главе: отдельный абзац «Тихий, высокий…» после слов нағашы ата возвращается к нему", () => {
    const stories = [st("s1", "roots-kz-02", "А нағашы мои под Талдықорғаном жили. Нағашы ата Сәрсен пчёл держал, целый ряд ульев.\n\nТихий, высокий, сетку никогда не надевал, пчёлы его не трогали.")];
    const c = compose(src(stories), out([{ stories: ["s1"], text: stories[0]!.text }]));
    expect(c.paragraphs).toHaveLength(1);
    expect(c.fixed.join(" ")).toMatch(/абзац без подлежащего присоединён к предыдущему: 1/);
    expect(checkChapter(src(stories), c).issues.filter((i) => i.severity === "fail")).toEqual([]);
  });
});

describe("#531 п. 2: заголовок лесенки", () => {
  it("«Жеті ата я пятерых помню:» — абзац перед лесенкой, а не её первая ступенька", () => {
    const text = "Жеті ата я пятерых помню: Ахмет — мой көке, Жақсыбек — его отец, Байжан — от него и фамилия наша, Есім, Төлеу. Дальше забыла, стыдно.";
    const stories = [st("s1", "roots-kz-01", text, { facts: ["Ахмет", "Жақсыбек", "Байжан", "Есім", "Төлеу"].map((value) => ({ type: "person" as const, value })) })];
    const c = compose(
      src(stories),
      out([
        { stories: ["s1"], text: "Жеті ата я пятерых помню:\nАхмет — мой көке\nЖақсыбек — его отец\nБайжан — от него и фамилия наша\nЕсім\nТөлеу", ladder: true },
        { stories: ["s1"], text: "Дальше забыла, стыдно." },
      ]),
    );
    expect(c.paragraphs.map((p) => [p.ladder, p.text.split("\n")[0]])).toEqual([
      [false, "Жеті ата я пятерых помню:"],
      [true, "Ахмет — мой көке"],
      [false, "Дальше забыла, стыдно."],
    ]);
    expect(c.fixed).toContain("заголовок лесенки вынесен из неё абзацем");
  });

  it("страховка показа: у уже сохранённой главы заголовок не ложится ступенькой", () => {
    expect(chapterPieces({ text: "Жеті ата я пятерых помню:\nАхмет — мой көке\nЖақсыбек — его отец\nБайжан", captions: [] })).toEqual([
      { kind: "para", text: "Жеті ата я пятерых помню:" },
      { kind: "ladder", lines: ["Ахмет — мой көке", "Жақсыбек — его отец", "Байжан"] },
    ]);
  });

  it("собранная глава «Корни» из фикстуры по-прежнему проходит проверки", () => {
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(structuredClone(SAULE_ROOTS_ASSEMBLED)));
    expect(checkChapter(SAULE_ROOTS, c).issues.filter((i) => i.severity === "fail")).toEqual([]);
    const ladder = c.paragraphs.find((p) => p.ladder);
    expect(ladder?.text.split("\n").every((l) => !/[:：]$/.test(l))).toBe(true);
  });
});

describe("#531 п. 3: «әже Бибігүл» трижды", () => {
  const stories = [
    st("s1", "roots-01", "Әже всегда повторяла: не забывай, чья ты. Әже Бибігүл с нами жила, она домом командовала."),
    st("s2", "roots-05", "Әже Бибігүл одна троих детей подняла."),
    st("s3", "roots-kz-01", "Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять, как стих."),
  ];

  it("пара «слово родства + имя» — только когда слово стоит с одним именем и звучит без имени", () => {
    expect(homeNamings({ stories })).toEqual([{ role: "әже", name: "бибигул" }]);
    // две әже или «нағашы әже» — без имени было бы неясно, о ком речь
    expect(homeNamings({ stories: [...stories, st("s4", "roots-02", "Әже Зейнеп жила в Балқаше.")] })).toEqual([]);
    expect(homeNamings({ stories: [...stories, st("s4", "roots-02", "Нағашы әже пекла хлеб.")] })).toEqual([]);
    // рассказчик не зовёт её просто «әже» — полное имя и есть его слово
    expect(homeNamings({ stories: stories.slice(1) })).toEqual([]);
  });

  it("первое упоминание полное, дальше — как рассказчик зовёт её без имени; два раза — не повтор", () => {
    const paragraphs = stories.map((s) => para(s.text, s.id));
    const res = shortenRepeatedNamings(paragraphs, homeNamings({ stories }));
    expect(res.shortened).toBe(2);
    expect(res.paragraphs.map((p) => p.text)).toEqual([
      "Әже всегда повторяла: не забывай, чья ты. Әже Бибігүл с нами жила, она домом командовала.",
      "Әже одна троих детей подняла.",
      "Әже сажала нас с Ерболом вечером и заставляла повторять, как стих.",
    ]);
    expect(shortenRepeatedNamings(paragraphs.slice(0, 2), homeNamings({ stories })).shortened).toBe(0);
  });

  it("в главе: имя не потеряно (проверка фактов проходит), предложения не «разорваны»", () => {
    const c = compose(src(stories), out(stories.map((s) => ({ stories: [s.id], text: s.text }))));
    expect(c.text.match(/Бибігүл/g)).toHaveLength(1);
    expect(c.fixed.join(" ")).toMatch(/повтор полного называния/);
    expect(checkChapter(src(stories), c).issues.filter((i) => i.severity === "fail")).toEqual([]);
  });
});

describe("#531 п. 4: имена-догадки в начале предложения", () => {
  it("«Есім — его отец» и слово с казахской буквой — имя; «Жеті ата», «Әже», обычное слово — нет", () => {
    const names = looseNames({ stories: [st("s1", "roots-kz-01", "Жеті ата я помню. Төлеу был батыром. Есім — его отец. Әже рассказывала. Потом мы уехали. Қара қағаз пришёл.")], entities: [] }, []).flat();
    expect(names).toEqual(expect.arrayContaining(["Төлеу", "Есім"]));
    for (const w of ["Жеті", "Әже", "Потом", "Қара"]) expect(names).not.toContain(w);
  });
});

describe("#530: разбор отказов eval", () => {
  it("год из вопроса банка, на который отвечает история, — не «новый год» (oksana «Трудные времена»)", () => {
    const stories = [
      st("s1", "hardship-kz-02", "Я была на третьем курсе. По радио услышала, всю ночь не спала.", { question: "Что вы помните о декабре 1986 года — Желтоқсан?" }),
      st("s2", "hardship-kz-01", "Бабуся ребёнком пережила голод. Об этом в семье говорили мало.", { question: "Рассказывали ли в вашей семье о голоде начала 1930-х — ашаршылық?" }),
    ];
    const asked = compose(src(stories, { block: "hardship" }), out([
      { stories: ["s2"], text: "Бабуся ребёнком пережила голод. Об этом в семье говорили мало." },
      { stories: ["s1"], text: "В декабре 1986 года я была на третьем курсе. По радио услышала, всю ночь не спала." },
    ]));
    expect(checkChapter(src(stories, { block: "hardship" }), asked).issues.filter((i) => i.check === "facts" && i.severity === "fail")).toEqual([]);
    // год, которого нет ни в историях, ни в вопросе банка, — по-прежнему отказ; год из уточнения ИИ — тоже
    const invented = compose(src(stories, { block: "hardship" }), out([
      { stories: ["s2"], text: "Бабуся ребёнком пережила голод. Об этом в семье говорили мало." },
      { stories: ["s1"], text: "В 1987 году я была на третьем курсе. По радио услышала, всю ночь не спала." },
    ]));
    expect(checkChapter(src(stories, { block: "hardship" }), invented).issues.map((i) => i.detail).join(" ")).toMatch(/числа и годы, которых нет в историях: 1987/);
    const followup = [st("s1", "youth-01", "Школу закончила, поехала в город. Поступила с первого раза.", { question: "Куда вы пошли после школы?", followups: [{ question: "Это было в 1966 году?", answer: "Поступила с первого раза." }] })];
    const fromFollowup = compose(src(followup, { block: "youth" }), out([{ stories: ["s1"], text: "В 1966 году школу закончила, поехала в город. Поступила с первого раза." }]));
    expect(checkChapter(src(followup, { block: "youth" }), fromFollowup).issues.map((i) => i.detail).join(" ")).toMatch(/1966/);
  });

  it("рассказчик отвечает одним-двумя словами — главу не собираем (tsoi «Корни»)", () => {
    const tsoi = [
      st("s1", "roots-01", "Родился в Кзыл-Орде в пятьдесят втором году.", { answers: ["В Кзыл-Орде. Пятьдесят второй год."] }),
      st("s2", "roots-02", "Братьев и сестёр не было. Собрал радиоприёмник.", { answers: ["Не было.", "Собрал радиоприёмник. Детали с барахолки."] }),
      st("s3", "roots-03", "Мама — Нам Вера, учительница математики.", { answers: ["Мама. Нам Вера.", "Учительница математики."] }),
    ];
    expect(thinChapter({ stories: tsoi })).toMatch(/отвечает очень коротко/);
    expect(thinChapter(SAULE_ROOTS)).toBeNull();
    // одна история, но рассказ полный — собирать можно
    expect(thinChapter({ stories: [st("s1", "roots-01", "…", { answers: ["Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города. Әже Бибігүл с нами жила, она домом командовала. Потом Ербол родился, в пятьдесят третьем, и Гүлнар, сіңлім."] })] })).toBeNull();
  });
});

describe("#547: цепочка предков — лесенкой и в тексте истории", () => {
  const ZHETI = "Жеті ата… Я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу. Дальше забыла, стыдно. Жалайыр мы, Ұлы жүз.";
  const LADDER = "Ахмет — это мой көке\nЖақсыбек — его отец\nБайжан, от него и фамилия наша\nЕсім\nТөлеу";

  it("история «Жеті ата»: цепочка — строками «имя + сказанное о человеке», фразы до и после — абзацами; слова те же, без «дальше / потом / и»", () => {
    const r = ladderStory(ZHETI, [], [], true);
    expect(r).toEqual({ text: `Жеті ата… Я пятерых помню.\n\n${LADDER}\n\nДальше забыла, стыдно. Жалайыр мы, Ұлы жүз.`, ladders: 1 });
    // повторный проход ничего не меняет (лесенка уже строками)
    expect(ladderStory(r.text, [], [], true)).toEqual({ text: r.text, ladders: 0 });
    // и без признака пункта: «его отец …» в самой фразе
    expect(ladderStory(ZHETI, [], [], false).ladders).toBe(1);
  });

  it("не цепочка предков — текст не трогаем: перечень гостей, два имени, фраза без имён", () => {
    for (const t of ["На свадьбу пришли Марат, Олег и Сергей, все с жёнами.", "Көке мой Ахмет, а его отец Жақсыбек на войне погиб.", "Его отец был кузнецом, дед — тоже, а прадеда не помню."]) expect(ladderStory(t, [], [], false)).toEqual({ text: t, ladders: 0 });
  });

  it("isLadderBlock: три и больше коротких строк без точки на конце; обычные фразы строками — не лесенка", () => {
    expect(isLadderBlock(LADDER)).toBe(true);
    expect(isLadderBlock("Не было.\nСобрал радиоприёмник.\nДетали с барахолки.")).toBe(false);
    expect(isLadderBlock("Ахмет — это мой көке\nЖақсыбек — его отец")).toBe(false);
  });

  it("сборка: модель вернула лесенку истории строками в обычной части — строки остаются лесенкой, а не склеиваются в прозу без запятых", () => {
    const stories = [st("s1", "roots-kz-01", `Жеті ата… Я пятерых помню.\n\n${LADDER}\n\nДальше забыла, стыдно.`, { answers: ["Жеті ата… Я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу. Дальше забыла, стыдно."] })];
    const source = src(stories);
    const c = compose(source, out([{ stories: ["s1"], ladder: false, text: stories[0]!.text }]));
    expect(c.paragraphs.map((p) => [p.ladder, p.text])).toEqual([[false, "Жеті ата… Я пятерых помню."], [true, LADDER], [false, "Дальше забыла, стыдно."]]);
    const k = checkChapter(source, c);
    expect(k.scores.names.flagged).toBe(0);
    expect(k.scores.facts.lost).toEqual([]);
  });
});

describe("#547: повтор факта теми же словами в другой истории", () => {
  const first = st("s1", "roots-01", "Родилась я в Үштөбе, весной. Көке мой шофёром работал, апа в колхозе. Жили мы в саман үй, на краю города.");
  const fixedOf = (second: string, one = first) => {
    const two = [one, st("s2", "roots-03", second)];
    const source = src(two);
    const c = compose(source, out(two.map((s, i) => ({ stories: [`s${i + 1}`], text: s.text }))));
    return { c, source, fixed: c.fixed.join(" · ") };
  };

  it("фраза, все слова которой уже сказаны одной фразой другой истории выше, выпадает; остальное на месте, ничего не потеряно", () => {
    const { c, source, fixed } = fixedOf("Көке шофёром работал. Көке брал меня в кабину, и я сидела как царица. Он пел в дороге, всегда одну песню.");
    expect(c.text).not.toContain("Көке шофёром работал. Көке брал");
    expect(c.text).toContain("Көке мой шофёром работал, апа в колхозе.");
    expect(c.text).toContain("Көке брал меня в кабину, и я сидела как царица. Он пел в дороге, всегда одну песню.");
    expect(fixed).toContain("повтор факта теми же словами в другой истории убран: 1");
    expect(checkChapter(source, c).scores.facts.lost).toEqual([]);
  });

  it("фраза остаётся, если следующая на неё опирается: начинается без подлежащего или с «он / она»", () => {
    expect(fixedOf("Көке шофёром работал. Иногда брал меня в кабину, и я сидела как царица.").fixed).not.toContain("повтор факта");
    expect(fixedOf("Көке шофёром работал. Он пел в дороге, всегда одну песню.").fixed).not.toContain("повтор факта");
    expect(fixedOf("Көке шофёром работал. И ещё он пел в дороге одну песню.").fixed).not.toContain("повтор факта");
  });

  it("не повтор: другое слово во фразе (отрицание, новый факт), та же история, короткая фраза", () => {
    expect(fixedOf("Көке на полуторке работал, зерно возил. Көке пел в дороге, всегда одну песню.").fixed).not.toContain("повтор факта теми же словами"); // пересказ — #571, ниже
    expect(fixedOf("Көке шофёром не работал. Көке пел в дороге, всегда одну песню.").fixed).not.toContain("повтор факта");
    expect(fixedOf("Көке работал. Көке пел в дороге, всегда одну песню, и я её помню.").fixed).not.toContain("повтор факта"); // два слова — не судим
    const same = [st("s1", "roots-01", "Көке мой шофёром работал, апа в колхозе. Көке шофёром работал, я это хорошо помню с детства.")];
    expect(compose(src(same), out([{ stories: ["s1"], text: same[0]!.text }])).fixed.join(" · ")).not.toContain("повтор факта");
  });
});

describe("#571: повтор факта другими словами в другой истории", () => {
  const birth = "Родилась я в Үштөбе, весной. Жили мы в саман үй, на краю города.";
  const run = (one: string, two: string, o: { q1?: string; q2?: string } = {}) => {
    const stories = [st("s1", o.q1 ?? "roots-01", one), st("s2", o.q2 ?? "roots-03", two)];
    const source = src(stories);
    const c = compose(source, out(stories.map((x, i) => ({ stories: [`s${i + 1}`], text: x.text }))));
    return { c, source, fixed: c.fixed.join(" · ") };
  };
  const father = "Көке на полуторке работал, зерно возил. Иногда брал меня в кабину, и я сидела как царица.";

  it("глава «Корни» Сәуле: «Көке мой шофёром работал, апа в колхозе.» → «Апа в колхозе работала.», подробное «на полуторке» остаётся; кейс 483-repeat 🟢", () => {
    const model = structuredClone(SAULE_ROOTS_ASSEMBLED);
    model.parts[0]!.text = model.parts[0]!.text.replace("Апа в колхозе работала.", "Көке мой шофёром работал, апа в колхозе.");
    expect(model.parts[0]!.text).toContain("шофёром");
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(model));
    expect(c.text).not.toMatch(/шофёр/);
    expect(c.text).toContain("сразу за ним арык и поля. Апа в колхозе работала. И әже Бибігүл с нами жила");
    expect(c.text).toContain("А көке мой на полуторке работал, зерно возил.");
    expect(c.fixed.join(" · ")).toContain("повтор факта другими словами убран");
    const k = checkChapter(SAULE_ROOTS, c);
    expect(k.issues.filter((i) => i.severity === "fail")).toEqual([]);
    expect(k.scores.facts.lost).toEqual([]);
    const cases = runAssemblerCases("saule", "roots", { text: readerText(c), answers: SAULE_ROOTS.stories.flatMap((x) => x.answers) });
    expect(cases.find((x) => x.id === "483-repeat")).toMatchObject({ ok: true });
    // та же глава без правки (как в прогоне 02.12) — кейс красный: правку делает код, а не удача модели
    const raw = runAssemblerCases("saule", "roots", { text: model.parts.map((p) => p.text).join("\n\n"), answers: [] });
    expect(raw.find((x) => x.id === "483-repeat")).toMatchObject({ ok: false });
  });

  it("вся фраза — повтор: выпадает бедная, где бы ни стояла; подробная остаётся", () => {
    const a = run(`${birth} Көке шофёром работал.`, father);
    expect(a.c.text).not.toContain("шофёром");
    expect(a.c.text).toContain(father);
    expect(a.fixed).toContain("повтор факта другими словами убран");
    // бедная фраза ниже подробной — тоже выпадает
    const b = run(father, `${birth} А көке мой шофёром работал.`, { q1: "roots-03", q2: "roots-05" });
    expect(b.c.text).not.toContain("шофёром");
    expect(checkChapter(b.source, b.c).scores.facts.lost).toEqual([]);
  });

  it("фраза остаётся: на неё опирается следующая, дело другое или не из списка, в ней есть своё (год, место), род человека неизвестен", () => {
    const same = (one: string, two = father) => {
      const r = run(one, two);
      expect(r.fixed, one).not.toContain("другими словами");
      expect(r.c.text, one).toContain(one.split(". ").at(-1)!.replace(/\.$/, ""));
    };
    same("Көке шофёром работал. Он пел в дороге, всегда одну песню.");
    same("Көке бригадиром работал.");
    same("Көке шофёром работал.", "Көке много работал, домой поздно приходил, уставший совсем.");
    same("Көке шофёром работал в Талдықорғане.");
    same("Көке шофёром работал с сорок шестого.");
    same("Көке мой шофёром работал, Гүлнар в колхозе.");
    // слово дела стоит не при глаголе: «на машине приехал» — не рассказ о работе шофёра
    same("Көке шофёром работал.", "Көке на машине приехал, а работал он тогда уже бригадиром в колхозе, далеко от дома.");
    // другой человек: о көке — подробно, а «шофёром» сказано про ата
    same("Ата шофёром работал.");
  });

  it("часть фразы — повтор, у остальных свой глагол: остаются как сказаны", () => {
    const r = run(`${birth} Көке мой шофёром работал, а апа дома с нами сидела.`, father);
    expect(r.c.text).toContain("Апа дома с нами сидела.");
    expect(r.c.text).not.toContain("шофёром");
  });
});

// #616 → находка Данила 04.12 (staging): столбик — только для ДЛИННОГО перечня имён (от LIST_LADDER_PEOPLE человек);
// короткое перечисление внутри фразы («Нас четверо: Валя, старшая, я, Коля, Люба») остаётся фразой и абзацем-перечнем
// не считается.
describe("#616 / 04.12: длинный перечень имён — лесенкой, короткое перечисление — фразой", () => {
  const people = [["Серёга", "Сергей"], ["Валька", "Валя"], ["Пелагея"], ["Марат"], ["Олег"], ["Витька"], ["Аркадий Семёнович"], ["Нина Петровна", "Нина"], ["Коля"], ["Люба"]];
  const has = (t: string) => people.filter((a) => a.some((x) => hasAlias(tokens(t), x))).length;
  const DANIL = "Нас четверо: Валя, старшая, я, Коля, Люба.";
  const NIKOLAI = "Семья наша — родители, Серёга старший, потом Валька и бабка Пелагея.";

  it("длинный перечень (пять и больше людей): строка на человека, слова те же; слова до первого имени — абзац с двоеточием", () => {
    expect(LIST_LADDER_PEOPLE).toBe(5);
    expect(listLadder("Жили у нас Серёга, Валька, Марат, Олег и Витька.", has)).toEqual({ head: "Жили у нас:", lines: ["Серёга", "Валька", "Марат", "Олег", "Витька"] });
    expect(listLadder("Семья наша — родители, Серёга старший, потом Валька, бабка Пелагея, Марат и Олег.", has)).toEqual({ head: "Семья наша:", lines: ["Родители", "Серёга старший", "Валька", "Бабка Пелагея", "Марат", "Олег"] });
    expect(listLadder("Серёга, Валька младшая, с пятьдесят пятого, бабка Пелагея, Марат и Олег.", has)).toEqual({ head: null, lines: ["Серёга", "Валька младшая, с пятьдесят пятого", "Бабка Пелагея", "Марат", "Олег"] });
    expect(isShortList("Жили у нас Серёга, Валька, Марат, Олег и Витька.", has)).toBe(false);
  });

  it("короткое перечисление внутри фразы — не столбик: «Нас четверо: Валя, старшая, я, Коля, Люба»", () => {
    for (const t of [DANIL, NIKOLAI, "В семье были родители, Серёга старший, потом Валька и бабка Пелагея.", "Учили нас Нина Петровна, Олег и Марат.", "Нас трое: Серёга, я и Валька, а ещё бабка Пелагея."]) {
      expect(listLadder(t, has), t).toBeNull();
      expect(isShortList(t, has), t).toBe(true);
    }
  });

  it("не перечень — не трогаем: действие, «все с жёнами», тире, прямая речь, два имени", () => {
    for (const t of [
      "Мы с Серёгой и Витькой поехали к Аркадию Семёновичу, а он уже ждал.",
      "На свадьбу пришли Марат, Олег и Серёга, все с жёнами.",
      "Серёга — старший, Валька — младшая, а Пелагея — бабка наша.",
      "Серёга, Валька и Пелагея кричали: «Домой!»",
      "Были Серёга старший и Валька.",
    ]) {
      expect(listLadder(t, has), t).toBeNull();
      expect(isShortList(t, has), t).toBe(false);
    }
  });

  it("«Перечень имён»: короткое перечисление — не абзац-перечень, его люди дальше не новые; фраза-рассказ с тремя именами — по-прежнему перечень", () => {
    expect(namesMetric([`Родилась я в сорок шестом. ${DANIL} Жили дружно.`], people).flagged).toBe(0);
    expect(namesMetric([`${NIKOLAI} Отец трактористом, мать в конторе счета вела.`], people).flagged).toBe(0);
    // люди короткого перечисления «увидены»: дальше они не новые
    expect(namesMetric([DANIL, "Валя, Коля и Люба уехали в город, а я осталась."], people)).toMatchObject({ flagged: 0, maxNew: 0 });
    // рядом с перечислением — ещё три новых человека во фразах-рассказах: абзац — перечень
    expect(namesMetric([`${DANIL} Серёга пришёл с Маратом. Потом приехал Олег.`], people).flagged).toBe(1);
    expect(namesMetric(["Марат с Олегом уехали к Витьке в город, а мы остались."], people).flagged).toBe(1);
    // длинный перечень фразой — перечень (его место — в лесенке)
    expect(namesMetric(["Жили у нас Серёга, Валька, Марат, Олег и Витька."], people).flagged).toBe(1);
  });

  it("рассказ (edit v2): короткое перечисление остаётся фразой и абзац из-за него не делится; длинный перечень — лесенкой", () => {
    const short = `Родилась я в сорок шестом, в Уштобе. ${DANIL} Жили мы дружно, хоть и тесно.`;
    expect(ladderStory(short, [], ["Валя", "Коля", "Люба"], false)).toEqual({ text: short, ladders: 0 });
    expect(splitNameLists(short, [], ["Валя", "Коля", "Люба"])).toEqual({ text: short, split: 0 });
    const long = "Родился я в Покровке, на Алтае. Жили у нас Серёга, Валька, Марат, Олег и Витька. Потом Серёга, Валька и Марат часто вспоминали тот дом.";
    const story = ladderStory(long, [], [], false);
    expect(story.ladders).toBe(1);
    expect(story.text).toBe("Родился я в Покровке, на Алтае. Жили у нас:\n\nСерёга\nВалька\nМарат\nОлег\nВитька\n\nПотом Серёга, Валька и Марат часто вспоминали тот дом.");
    expect(isLadderBlock(story.text.split("\n\n")[1]!)).toBe(true);
  });

  it("глава: «Нас четверо: Валя, старшая, я, Коля, Люба» — одной фразой внутри абзаца; проверки «Перечень имён», «потеряно», «разорвано» проходят", () => {
    const one = `Родилась я в сорок шестом, в Уштобе. ${DANIL} Жили мы дружно, хоть и тесно.`;
    const facts = ["Валя", "Коля", "Люба"].map((value) => ({ type: "person" as const, value }));
    const source = src([st("s1", "roots-01", one, { facts })], { packs: ["general"], storytellerName: "Нина", gender: "f" });
    const c = compose(source, out([{ stories: ["s1"], text: one }]));
    expect(c.paragraphs.map((p) => [p.ladder, p.text])).toEqual([[false, one]]);
    const k = checkChapter(source, c);
    expect(k.scores.names.flagged).toBe(0);
    expect(k.scores.facts.lost).toEqual([]);
    expect(k.issues.filter((i) => i.severity === "fail" && ["names", "facts", "structure", "clean"].includes(i.check))).toEqual([]);
  });

  it("рассказ хранит короткий перечень строками (правка #616) или столбик вернула модель — в главе снова фраза; хэш источников такой главы другой", () => {
    const said = `${NIKOLAI} Отец трактористом, мать в конторе счета вела.`;
    const stored = "Семья наша:\n\nРодители\nСерёга старший\nВалька\nБабка Пелагея\n\nОтец трактористом, мать в конторе счета вела.";
    expect(joinShortList("Семья наша:", ["Родители", "Серёга старший", "Валька", "Бабка Пелагея"])).toBe("Семья наша: родители, Серёга старший, Валька, бабка Пелагея.");
    expect(joinShortList("Нас четверо:", ["Валя, старшая, я", "Коля", "Люба"])).toBe(DANIL);
    expect(joinShortList(null, ["В семье были родители", "Серёга старший", "Валька", "Бабка Пелагея"])).toBe("В семье были родители, Серёга старший, Валька, бабка Пелагея.");
    const source = src([st("s1", "roots-01", stored, { answers: [said] })], { packs: ["general"], storytellerName: "Николай", gender: "m" });
    for (const parts of [[{ stories: ["s1"], text: stored }], [{ stories: ["s1"], text: "Семья наша:" }, { stories: ["s1"], ladder: true, text: "Родители\nСерёга старший\nВалька\nБабка Пелагея" }, { stories: ["s1"], text: "Отец трактористом, мать в конторе счета вела." }]]) {
      const c = compose(source, out(parts));
      expect(c.paragraphs.map((p) => [p.ladder, p.text])).toEqual([[false, "Семья наша: родители, Серёга старший, Валька, бабка Пелагея."], [false, "Отец трактористом, мать в конторе счета вела."]]);
      expect(c.fixed.join("\n")).toMatch(/короткий перечень родных возвращён во фразу/);
      const k = checkChapter(source, c);
      expect(k.scores.names.flagged).toBe(0);
      expect(k.issues.filter((i) => i.severity === "fail" && ["names", "facts", "structure", "clean"].includes(i.check))).toEqual([]);
    }
    // пересобирается только глава с таким перечислением: её хэш источников другой, у остальных — прежний
    const plain = src([st("s1", "roots-01", "Отец трактористом, мать в конторе счета вела.")], { packs: ["general"], storytellerName: "Николай", gender: "m" });
    const marked = (x: ChapterSource) => sourceHash(x) !== sourceHash({ ...x, stories: x.stories.map((s) => ({ ...s, text: s.text.replace(/Серёга|Валька|Пелагея/g, "кто-то") })) });
    expect(marked(plain)).toBe(false); // (текст без имён — тот же: хэш не меняется)
    // хэш главы с перечислением несёт отметку правила: без неё он равнялся бы хэшу, посчитанному по прежним правилам
    const before = createHash("sha256").update(stableStringify({ v: ASSEMBLE_VERSION, block: source.block, gender: source.gender, name: source.storytellerName, packs: [...source.packs].sort(), stories: source.stories.map((s) => ({ id: s.id, q: s.questionId, title: s.title, text: s.text, quote: s.quote, answers: s.answers, facts: s.facts })) })).digest("hex");
    expect(sourceHash(source)).not.toBe(before);
    const beforePlain = createHash("sha256").update(stableStringify({ v: ASSEMBLE_VERSION, block: plain.block, gender: plain.gender, name: plain.storytellerName, packs: [...plain.packs].sort(), stories: plain.stories.map((s) => ({ id: s.id, q: s.questionId, title: s.title, text: s.text, quote: s.quote, answers: s.answers, facts: s.facts })) })).digest("hex");
    expect(sourceHash(plain)).toBe(beforePlain);
  });

  it("цепочка предков и длинный перечень остаются лесенкой: joinShortList их не трогает", () => {
    expect(joinShortList("Жеті ата я пятерых помню:", ["Ахмет — мой көке", "Жақсыбек — его отец", "Байжан"])).toBeNull();
    expect(joinShortList(null, ["Жақсыбек, его отец", "Байжан", "Есім"])).toBeNull();
    expect(joinShortList("Жили у нас:", ["Серёга", "Валька", "Марат", "Олег", "Витька"])).toBeNull();
    expect(joinShortList(null, ["Серёга", "Валька"])).toBeNull();
    const long = "Родился я в Покровке, на Алтае. Жили у нас Серёга, Валька, Марат, Олег и Витька. Жили мы дружно, хоть и тесно.";
    const source = src([st("s1", "roots-01", long)], { packs: ["general"], storytellerName: "Николай", gender: "m" });
    const c = compose(source, out([{ stories: ["s1"], text: long }]));
    expect(c.paragraphs.map((p) => p.ladder)).toEqual([false, true, false]);
    expect(c.paragraphs[1]!.text).toBe("Серёга\nВалька\nМарат\nОлег\nВитька");
    expect(checkChapter(source, c).scores.names.flagged).toBe(0);
  });
});
