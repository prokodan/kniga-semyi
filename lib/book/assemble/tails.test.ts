// Волна 3a, хвосты сборщика (#513 #530 #531): проверки и правки кодом, без ИИ. Тексты — вымышленной Сәуле (fixtures) и
// придуманные тут же.
import { describe, expect, it } from "vitest";
import { SAULE_ROOTS, SAULE_ROOTS_ASSEMBLED } from "@/fixtures/assemble/saule-roots";
import { outputSchemas, type AiOutput } from "@/lib/ai/types";
import { chapterPieces } from "../chapters";
import { checkChapter, compose, glueSubjectless, shortenRepeatedNamings, startsWithoutSubject } from "./checks";
import { ladderStory } from "@/lib/pipeline/edit-v2";
import { isLadderBlock } from "./ladder";
import { homeNamings, looseNames, thinChapter, type ChapterSource, type SourceStory } from "./source";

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
    expect(fixedOf("Көке на полуторке работал, зерно возил. Көке пел в дороге, всегда одну песню.").fixed).not.toContain("повтор факта");
    expect(fixedOf("Көке шофёром не работал. Көке пел в дороге, всегда одну песню.").fixed).not.toContain("повтор факта");
    expect(fixedOf("Көке работал. Көке пел в дороге, всегда одну песню, и я её помню.").fixed).not.toContain("повтор факта"); // два слова — не судим
    const same = [st("s1", "roots-01", "Көке мой шофёром работал, апа в колхозе. Көке шофёром работал, я это хорошо помню с детства.")];
    expect(compose(src(same), out([{ stories: ["s1"], text: same[0]!.text }])).fixed.join(" · ")).not.toContain("повтор факта");
  });
});
