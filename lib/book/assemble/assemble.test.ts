// #447: сборка главы и проверки §3.5 без ИИ — на «Корнях» вымышленной Сәуле (fixtures/assemble/saule-roots.ts). Ключи не тратим.
import { describe, expect, it } from "vitest";
import { SAULE_ROOTS, SAULE_ROOTS_ASSEMBLED } from "@/fixtures/assemble/saule-roots";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, outputSchemas, type AiOutput } from "@/lib/ai/types";
import { assembleOnce, assembleWithRetry, coherenceInput, judgeChapter } from "./chapter";
import { coherencePasses } from "./chapter";
import { CAPTION_MIN_WORDS, COHERENCE_MIN, announcerSentences, checkChapter, compose, ladderStep, readerText, tornSentences, VOICE_MIN } from "./checks";
import { namesMetric, splitCrowdedText } from "./metrics";
import { assembleInput, chapterGaps, looseNames, orderStories, peopleOf, repeatHints, sourceHash, storyYear, type ChapterSource, type SourceStory } from "./source";

const good = () => structuredClone(SAULE_ROOTS_ASSEMBLED);
const run = (out: AiOutput<"assemble">, src: ChapterSource = SAULE_ROOTS) => {
  const c = compose(src, outputSchemas.assemble.parse(out));
  return { c, k: checkChapter(src, c) };
};
const fails = (k: ReturnType<typeof run>["k"]) => k.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`);

describe("порядок историй и вход модели", () => {
  it("«Корни» (#525): рассказ о рождении — первый, сразу за ним блок предков: мама и папа (портреты — по костяку), потом бабушки-дедушки, жеті ата, нағашы по годам", () => {
    expect(orderStories(SAULE_ROOTS.stories).map((s) => s.questionId)).toEqual(["roots-01", "roots-02", "roots-03", "roots-04", "roots-kz-01", "roots-kz-02", "roots-05"]);
  });

  // #499 (решение Данила 01.12): хронология по годам из facts, костяк — для историй без года и вторым ключом
  const st = (questionId: string, n: number, text: string, facts: SourceStory["facts"] = []): SourceStory => ({
    id: `st-${questionId}`, questionId, question: "", title: "", text, quote: "", facts, answers: [text], followups: [], createdAt: new Date(Date.UTC(2026, 10, 29, 12, n)).toISOString(),
  });
  const ids = (xs: SourceStory[]) => orderStories(xs).map((s) => s.questionId);

  it("год истории — самый ранний год facts; нет годов в facts — год из текста (цифрами, словами, десятилетием); нет — null", () => {
    expect(storyYear({ facts: [{ type: "date", value: "свадьба", year: 1971 }, { type: "date", value: "познакомились", year: 1969 }], text: "" })).toBe(1969);
    expect(storyYear({ facts: [{ type: "person", value: "Берік" }], text: "В сорок третьем пришёл қара қағаз." })).toBe(1943);
    expect(storyYear({ facts: [], text: "Әже с Балқаша приехала, в тридцатые ещё." })).toBe(1930);
    expect(storyYear({ facts: [], text: "Пожар был в 1984 году, а школу достроили в 1990-м." })).toBe(1984);
    expect(storyYear({ facts: [], text: "Никогда не кричала — просто посмотрит, и всё понятно." })).toBeNull();
  });

  it("«Трудные времена»: 90-е → 1961 → война → голод 1933 → Желтоқсан 1986 становятся по годам; «что давало силы» (без года, первый в костяке) — в начале", () => {
    const hardship = [
      st("hardship-06", 1, "В девяностые зарплату не платили.", [{ type: "date", value: "девяностые", year: 1991 }]),
      st("hardship-01", 2, "В 1961 году переехали в Талдықорған.", [{ type: "date", value: "переезд", year: 1961 }]),
      st("hardship-02", 3, "В войну ата погиб, в сорок третьем."),
      st("hardship-03", 4, "Әже из-под Балқаша ушла в 1933 году, в голод.", [{ type: "date", value: "голод", year: 1933 }]),
      st("hardship-kz-01", 5, "В декабре 1986 года студенты вышли на площадь.", [{ type: "date", value: "Желтоқсан", year: 1986 }]),
      st("hardship-05", 6, "Силы давала семья."),
    ];
    expect(ids(hardship)).toEqual(["hardship-05", "hardship-03", "hardship-02", "hardship-01", "hardship-kz-01", "hardship-06"]);
  });

  it("#525: «Корни» — братья и сёстры (пятьдесят третий) после блока предков; событие до рождения из другого пункта — в блоке, по годам", () => {
    const roots = [
      st("roots-01", 1, "Родилась я в Үштөбе, в сорок девятом году. Потом Ербол родился, в пятьдесят третьем."),
      st("roots-06", 2, "Нас трое было. Ербол в пятьдесят третьем родился."),
      st("roots-02", 3, "Апам строгая была. Она с двадцать пятого года."),
      st("roots-03", 4, "Көке на полуторке работал."),
      st("roots-04", 5, "Ата Жақсыбек на войне погиб. В сорок третьем пришёл қара қағаз."),
      st("roots-kz-01", 6, "Жеті ата… Я пятерых помню."),
      st("roots-05", 7, "Әже рассказывала, как ата перед фронтом посадил тополь."),
    ];
    // мама и папа — в блоке предков на своих местах по костяку (портреты: «с двадцать пятого года» маму не двигает)
    expect(ids(roots)).toEqual(["roots-01", "roots-02", "roots-03", "roots-04", "roots-kz-01", "roots-05", "roots-06"]);
    // год рождения из анкеты важнее года рассказа о рождении: старший брат (сорок шестой) родился до рассказчицы (сорок девятый)
    const older = [st("roots-01", 1, "Родилась я в Үштөбе."), st("roots-06", 2, "Старший брат в сорок шестом родился."), st("roots-04", 3, "В сорок третьем пришёл қара қағаз."), st("roots-02", 4, "Апам строгая была.")];
    // в блоке по годам — 1943 и 1946; портрет мамы остаётся на своём месте среди них
    expect(orderStories(older, 1949).map((s) => s.questionId)).toEqual(["roots-01", "roots-04", "roots-02", "roots-06"]);
    // без года рождения «до рождения» не знаем: братья и сёстры — после предков
    expect(ids(older)).toEqual(["roots-01", "roots-02", "roots-04", "roots-06"]);
  });

  it("#525: история без года наследует год только внутри своего пункта костяка и стоит на месте по костяку", () => {
    const hardship = [
      st("hardship-05", 1, "Силы давала семья."),
      st("hardship-kz-01", 2, "Әже из-под Балқаша ушла в 1933 году."),
      st("hardship-kz-02", 3, "Всю ночь не спала.", [{ type: "person", value: "Ербол" }]),
      st("hardship-03", 4, "Один чемодан и бабкины шаньги в дорогу."),
      st("hardship-01", 5, "Зимой шестьдесят первого Кимы рис приносили."),
    ];
    // hardship-03 (переезд, без года) не наследует 1961-й соседа: остаётся на своём месте по костяку
    expect(ids(hardship)).toEqual(["hardship-05", "hardship-kz-01", "hardship-03", "hardship-01", "hardship-kz-02"]);
    const twoOnOne = [
      st("love-01", 1, "Познакомились в шестьдесят восьмом."),
      { ...st("love-01", 2, "Он тогда на танцы пришёл в чужом пиджаке."), id: "st-love-01-b" },
      st("love-03", 3, "Свадьбу сыграли в шестьдесят шестом, по-родительски ещё сговорились."),
    ];
    expect(orderStories(twoOnOne).map((s) => s.id)).toEqual(["st-love-03", "st-love-01", "st-love-01-b"]);
  });

  it("#525: портретный пункт стоит по костяку — год из уточнения его не двигает; love-02 — прямо перед love-04", () => {
    const love = [
      st("love-01", 1, "Познакомились в шестьдесят восьмом на току."),
      st("love-06", 2, "Айжан в семьдесят втором родилась."),
      st("love-03", 3, "Свадьбу сыграли в семидесятом."),
      st("love-02", 4, "Тихий был, руки золотые. Это я уже в девяностом поняла, когда дом строили.", [{ type: "date", value: "строили дом", year: 1990 }]),
      st("love-04", 5, "Айжан назвали в честь әже."),
      st("love-05", 6, "Самый счастливый день — когда в шестьдесят девятом он с армии вернулся."),
    ];
    // без портрета love-02 (1990) ушёл бы в конец главы; love-05 (1969) встаёт по годам, а портрет остаётся перед «именами детей»
    expect(ids(love)).toEqual(["love-01", "love-05", "love-03", "love-02", "love-04", "love-06"]);
    const youth = [st("youth-01", 1, "В школу пошла в пятьдесят шестом."), st("youth-02", 2, "Учитель наш с фронта без руки пришёл, в сорок пятом."), st("youth-04", 3, "В шестьдесят шестом поехала в Алматы.")];
    expect(ids(youth)).toEqual(["youth-01", "youth-02", "youth-04"]);
    const work = [st("work-01", 1, "С шестьдесят девятого на ферме."), st("work-02", 2, "Первый день — в шестьдесят седьмом ещё, на практике."), st("work-05", 3, "Горжусь грамотой, в восьмидесятом дали.")];
    expect(ids(work)).toEqual(["work-01", "work-02", "work-05"]);
  });

  it("историческая тема без года встаёт по своему времени: «Я после войны родилась…» — перед 1961-м, Желтоқсан — перед девяностыми", () => {
    expect(storyYear({ questionId: "hardship-02", facts: [], text: "Я после войны родилась, знаю от әже. Корова спасла." })).toBe(1941);
    expect(storyYear({ questionId: "hardship-kz-01", facts: [], text: "Әже редко говорила." })).toBe(1931);
    expect(storyYear({ questionId: "hardship-kz-02", facts: [], text: "По радио услышала, всю ночь не спала." })).toBe(1986);
    // Л3a (#1326): Голодомор слоя ua — к 1930-м, как ашаршылық
    expect(storyYear({ questionId: "hardship-ua-01", facts: [], text: "Бабуся рідко про це говорила." })).toBe(1932);
    expect(storyYear({ questionId: "hardship-06", facts: [], text: "Зарплату по полгода не давали." })).toBe(1991);
    // год, названный рассказчиком, важнее времени темы; у «переезда» время у каждой семьи своё — без года его нет
    expect(storyYear({ questionId: "hardship-02", facts: [{ type: "date", value: "қара қағаз", year: 1943 }], text: "" })).toBe(1943);
    expect(storyYear({ questionId: "hardship-03", facts: [], text: "Один чемодан и бабкины шаньги в дорогу." })).toBeNull();
    // порядок главы Сәуле из eval #498 (карточки шли: 1933 → голод → Желтоқсан → 1961 → война → 90-е → 2015)
    const saule = [
      st("hardship-03", 1, "Это әже с Балқаша переехала, в тридцать третьем."),
      st("hardship-kz-01", 2, "Әже редко говорила. Из-под Балқаша ушли пешком."),
      st("hardship-kz-02", 3, "Я в Талдықорғане была, по радио услышала."),
      st("hardship-01", 4, "Зимой шестьдесят первого Кимы рис нам мешками приносили."),
      st("hardship-02", 5, "Я после войны родилась, знаю от әже."),
      st("hardship-06", 6, "Девяностые, зарплату по полгода не давали."),
      st("hardship-04", 7, "О Ерболе. Он в 2015 году ушёл."),
    ];
    expect(ids(saule)).toEqual(["hardship-kz-01", "hardship-03", "hardship-02", "hardship-01", "hardship-kz-02", "hardship-06", "hardship-04"]);
  });

  it("«Работа»: первый рабочий день — перед «чем горжусь»; победа ученицы (1992) — после пожара (1984); портреты (первый день, коллега) — на своих местах по костяку", () => {
    const work = [
      st("work-05", 1, "Ученица моя победила на олимпиаде.", [{ type: "date", value: "победа ученицы", year: 1992 }]),
      st("work-03", 2, "Нина Петровна меня всему научила."),
      st("work-04", 3, "Пожар в школе был.", [{ type: "event", value: "пожар", year: 1984 }]),
      st("work-02", 4, "В первый день Берік принёс ведро апорта."),
      st("work-01", 5, "В школу пришла в семидесятом.", [{ type: "date", value: "начала работать", year: 1970 }]),
    ];
    // костяк после перестановки: W1 work-01 · W3 work-02 · W2 work-05 · W4 work-04 · W5 work-03
    expect(ids(work)).toEqual(["work-01", "work-02", "work-04", "work-05", "work-03"]);
  });

  it("костяк после перестановки 01.12: love-02 перед love-04, youth-02 перед youth-04, work-02 перед work-05 (истории без годов)", () => {
    const plain = (qs: string[]) => ids(qs.map((q, i) => st(q, i, "Помню хорошо.")));
    expect(plain(["love-04", "love-02", "love-01"])).toEqual(["love-01", "love-02", "love-04"]);
    expect(plain(["youth-04", "youth-02", "youth-01"])).toEqual(["youth-01", "youth-02", "youth-04"]);
    expect(plain(["work-05", "work-02", "work-01"])).toEqual(["work-01", "work-02", "work-05"]);
  });

  it("вход проходит схему: истории s1…s7 с пунктом костяка, слова семьи, люди", () => {
    const input = inputSchemas.assemble.parse(assembleInput(SAULE_ROOTS));
    expect(input.stories.map((s) => s.id)).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7"]);
    expect(input.stories.map((s) => s.item)).toEqual(["Где я родилась", "Мама", "Папа", "Бабушки и дедушки", "Жеті ата", "Нағашы", "Что рассказывали старшие"]);
    expect(input.familyWords).toEqual(expect.arrayContaining(["көке", "апа", "әже", "бауырсақ"]));
    // #501: только названные по имени — ролей («апа», «көке», «әже») в списке людей нет
    expect(input.people).toEqual(["Күләш", "Ербол", "Бибігүл", "Гүлнар", "Ахмет / Ахмет Жақсыбекұлы", "Жақсыбек", "Байжан", "Есім", "Төлеу", "Сәрсен"]);
    expect(input.gender).toBe("f");
    expect(assembleInput(SAULE_ROOTS, "• потерян 1943").retry_note).toContain("1943");
  });

  it("люди главы (#501): только названные по имени; полное имя и первое слово — один человек; роли — не люди и не варианты имени", () => {
    const people = peopleOf(SAULE_ROOTS);
    expect(people.find((a) => a.includes("Ахмет"))).toEqual(expect.arrayContaining(["Ахмет", "Ахмет Жақсыбекұлы"]));
    expect(people.find((a) => a.includes("Бибігүл"))).toEqual(["Бибігүл"]);
    expect(people.find((a) => a.includes("Сәрсен"))).toEqual(["Сәрсен"]);
    expect(people.flat().filter((x) => /^\p{Ll}/u.test(x))).toEqual([]);
    // «ата Жақсыбека», «Жақсыбек» и «Ахмет Жақсыбекұлы» — два человека, а не три: падеж имени не плодит людей
    expect(people.filter((a) => a.some((x) => x.startsWith("Жақсыбек")))).toHaveLength(1);
  });

  it("люди из текста историй: имя с отчеством и имя рядом со словом родства — даже если модель edit не положила их в facts", () => {
    const text = "Отец мой, Пётр Иванович, работал на шахте. У бабки Пелагеи шаньги были лучшие. Заходил сосед Олег, а с ним дядя Коля. В другом Казахстане я не жила.";
    const src: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts: [{ type: "place", value: "Казахстан" }], quote: "", followups: [] }], entities: [] };
    expect(peopleOf(src).map((a) => a[0])).toEqual(["Пётр Иванович", "Пелагеи", "Олег", "Коля"]);
  });

  it("«Перечень имён» (#501): роли без имён не считаются — «жили: омани, аппади, хальмони и я» не перечень; три названных — перечень", () => {
    const kim = [["Ким Пётр Санхович", "аппади", "отец"], ["Ли Анна", "омани", "мать"], ["хальмони", "бабушка"], ["Ирина"], ["Сергей"]];
    expect(namesMetric(["Жили мы вчетвером: омани, аппади, хальмони и я."], kim).flagged).toBe(0);
    expect(namesMetric(["Отец мой, Ким Пётр Санхович, рис сеял, мать, Ли Анна, шила, а сестра Ирина нянчила Сергея."], kim)).toMatchObject({ flagged: 1, maxNew: 4 });
    expect(namesMetric(["Аппади рис сеял, омани шила.", "Ирина нянчила Сергея."], kim)).toMatchObject({ flagged: 0, maxNew: 2 });
  });

  it("хэш источников: тот же вход — тот же хэш; правка текста истории — другой", () => {
    const h = sourceHash(SAULE_ROOTS);
    expect(sourceHash(structuredClone(SAULE_ROOTS))).toBe(h);
    const edited = structuredClone(SAULE_ROOTS);
    edited.stories[0]!.text += " Семья правила историю.";
    expect(sourceHash(edited)).not.toBe(h);
  });

  it("пробелы: пустые must-пункты костяка семьи (kz: +R6)", () => {
    expect(chapterGaps(SAULE_ROOTS)).toEqual([]);
    const two = { ...SAULE_ROOTS, stories: SAULE_ROOTS.stories.filter((s) => ["roots-01", "roots-02"].includes(s.questionId!)) };
    expect(chapterGaps(two).map((g) => g.item)).toEqual(["R4", "R5", "R6"]);
    expect(chapterGaps({ ...two, packs: ["general"] }).map((g) => g.item)).toEqual(["R4", "R5"]);
  });

  it("#894 (флаг record_loop): пропущенное рассказчиком — не пробел главы", () => {
    const two = { ...SAULE_ROOTS, stories: SAULE_ROOTS.stories.filter((s) => ["roots-01", "roots-02"].includes(s.questionId!)) };
    expect(chapterGaps(two, ["roots-03", "roots-04-koryo"]).map((g) => g.item)).toEqual(["R6"]);
    expect(chapterGaps(two, []).map((g) => g.item)).toEqual(["R4", "R5", "R6"]);
  });
});

describe("compose + проверки: хорошая сборка", () => {
  it("проходит все проверки; лесенка жеті ата — отдельный абзац; порядок историй по костяку", () => {
    const { c, k } = run(good());
    expect(fails(k)).toEqual([]);
    expect(k.ok).toBe(true);
    expect(c.storyOrder).toEqual(["st-roots-01", "st-roots-02", "st-roots-03", "st-roots-04", "st-roots-kz-01", "st-roots-kz-02", "st-roots-05"]);
    const ladders = c.paragraphs.filter((p) => p.ladder);
    expect(ladders).toHaveLength(1);
    expect(ladders[0]!.text.split("\n")).toHaveLength(5);
    expect(k.scores.voice.share).toBeGreaterThanOrEqual(VOICE_MIN);
    expect(k.scores.lengthRatio).toBeGreaterThan(0.85);
    expect(k.scores.lengthRatio).toBeLessThan(1.2);
    expect(k.scores.names.flagged).toBe(0);
    expect(k.scores.facts.lost).toEqual([]);
    expect(c.epigraph).toBe("Пока растёт — я жив.");
    expect(c.subtitle).toBe("Тополь, который посадил ата");
  });

  it("модель переставила части — код возвращает порядок историй", () => {
    const out = good();
    out.parts.push(out.parts.shift()!); // рождение — в конец
    const { c, k } = run(out);
    expect(c.paragraphs[0]!.text).toMatch(/^Родилась я в Үштөбе/);
    expect(k.issues.some((i) => i.severity === "fixed" && /порядку историй/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("эпиграф и подзаголовок не из слов рассказчика — берутся цитата и заголовок истории", () => {
    const out = good();
    out.epigraph = "Семья — это главное в жизни каждого человека.";
    out.subtitle = "Истоки великой судьбы";
    const { c } = run(out);
    expect(c.epigraph).toBe("Әже всегда повторяла: не забывай, чья ты.");
    expect(c.subtitle).toBe("В саман үй на краю города");
  });
});

describe("исправления без ИИ: повторы и написания", () => {
  it("дословный повтор фразы из другой истории выпадает; внутри своей истории — остаётся", () => {
    const out = good();
    // модель не убрала повтор рода: он и в ответе о рождении, и в жеті ата
    out.parts[0]!.text = out.parts[0]!.text.replace("Потом Ербол", "Жалайыр мы, Ұлы жүз. Потом Ербол");
    const { c, k } = run(out);
    expect(c.text.match(/Жалайыр мы, Ұлы жүз/g)).toHaveLength(1);
    expect(c.paragraphs.find((p) => p.text.includes("Жалайыр"))!.text).toMatch(/Потом Ербол|чья ты/);
    expect(k.issues.some((i) => i.severity === "fixed" && /повтор фразы/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("проза, попавшая в лесенку, выходит из неё абзацем — и повтор в ней тоже убирается", () => {
    const out = good();
    out.parts.splice(5, 2, {
      stories: ["s5"],
      ladder: true,
      text: "Ахмет — это мой көке\nЖақсыбек — его отец\nБайжан — от него наша фамилия\nЕсім — потом\nТөлеу — дальше\nДальше забыла, стыдно. Жалайыр мы, Ұлы жүз. Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять, как стих.",
    });
    out.parts[0]!.text = out.parts[0]!.text.replace("Потом Ербол", "Жалайыр мы, Ұлы жүз. Әже всегда повторяла: не забывай, чья ты. Потом Ербол");
    const { c, k } = run(out);
    const ladder = c.paragraphs.find((p) => p.ladder)!;
    // #483: в лесенке — люди без слов порядка («Есім — потом» → «Есім»)
    expect(ladder.text.split("\n")).toEqual(["Ахмет — это мой көке", "Жақсыбек — его отец", "Байжан — от него наша фамилия", "Есім", "Төлеу"]);
    expect(k.issues.some((i) => i.severity === "fixed" && /слова порядка убраны из лесенки/.test(i.detail))).toBe(true);
    const after = c.paragraphs[c.paragraphs.indexOf(ladder) + 1]!;
    // #531 п. 3: «әже Бибігүл» в главе в третий раз — дальше «әже», как рассказчик зовёт её и без имени
    expect(after).toMatchObject({ ladder: false, text: "Дальше забыла, стыдно. Әже сажала нас с Ерболом вечером и заставляла повторять, как стих." });
    expect(c.text.match(/Жалайыр мы, Ұлы жүз/g)).toHaveLength(1);
    expect(k.ok).toBe(true);
  });

  it("названия через дефис (Кзыл-Орда, Алма-Ата) — не «новые» и не «потерянные»", () => {
    const text = "Жили мы под Кзыл-Ордой, а потом уехали в Алма-Ату. Отец работал на Юго-Востоке.";
    const src: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts: [{ type: "place", value: "Кзыл-Орда" }], quote: "", followups: [] }], entities: [] };
    const { k } = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src);
    expect(k.scores.facts).toMatchObject({ lost: [], extra: [] });
    expect(k.ok).toBe(true);
  });

  it("люди: «Мама» из facts — роль, а не человек; «Ұлжан-ене» — Ұлжан, «ене» вариантом имени не служит", () => {
    const text = "Мама работала в колхозе. Свекровь моя, Ұлжан-ене, жила с нами. Ене меня всему научила. Қайрат был её сыном.";
    const src: ChapterSource = {
      ...SAULE_ROOTS,
      stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts: [{ type: "person", value: "Мама" }, { type: "person", value: "Ұлжан-ене" }, { type: "person", value: "Қайрат" }], quote: "", followups: [] }],
      entities: [],
    };
    // #501: «Мама» и «ене» — роли, не люди; названы по имени двое
    const people = peopleOf(src);
    expect(people).toEqual([["Ұлжан"], ["Қайрат"]]);
  });
});

describe("проверки: что не проходит", () => {
  const withFirst = (f: (t: string) => string) => {
    const out = good();
    out.parts[0]!.text = f(out.parts[0]!.text);
    return run(out);
  };

  it("новый год или число — «факты»", () => {
    const { k } = withFirst((t) => t.replace("в сорок девятом году", "в сорок девятом году, а в 1950-м переехали"));
    expect(fails(k).join("\n")).toMatch(/facts: .*1950/);
    expect(k.retryNote).toContain("1950");
    // новый год словами — тоже новый
    const words = withFirst((t) => t.replace("в сорок девятом году", "в сорок девятом году, а в пятьдесят первом переехали"));
    expect(fails(words.k).join("\n")).toMatch(/facts: .*1951/);
  });

  it("#496: год сказан сокращением — в главе он остаётся словами; модель записала цифрами — код возвращает слова рассказчика, год не «новый» и не «потерянный»", () => {
    const out = good();
    out.parts[0]!.text = out.parts[0]!.text.replace("в сорок девятом году", "в 1949 году").replace("в пятьдесят третьем", "в 1953-м");
    out.parts[3]!.text = out.parts[3]!.text.replace("В сорок третьем пришёл", "В 1943 году пришёл");
    const { c, k } = run(out);
    expect(c.text).toContain("весной, в сорок девятом году");
    expect(c.text).toContain("Потом Ербол родился, в пятьдесят третьем, и Гүлнар");
    expect(c.text).toContain("В сорок третьем пришёл қара қағаз");
    expect(c.text).not.toMatch(/19\d\d/);
    expect(k.issues.some((i) => i.severity === "fixed" && /год записан как в историях/.test(i.detail))).toBe(true);
    expect(fails(k)).toEqual([]);
  });

  it("новое имя или место — «факты»", () => {
    const { k } = withFirst((t) => `${t} Рядом жил сосед Марат из Каратала.`);
    expect(fails(k).join("\n")).toMatch(/имена или места.*Марат/);
  });

  it("связки с новым содержанием (чувства, выводы) — «факты»", () => {
    const { k } = withFirst((t) => `Детство моё было счастливым, безоблачным, наполненным заботой любящих родителей и удивительной атмосферой довоенного благополучия. ${t} Эти драгоценные воспоминания согревают душу, наполняют сердце благодарностью судьбе.`);
    expect(fails(k).join("\n")).toMatch(/новое содержание/);
  });

  it("потерянный год, имя или место — «потеряно при сборке»", () => {
    const out = good();
    out.parts[3]!.text = out.parts[3]!.text.replace("Әже с Балқаша приехала, в тридцатые ещё. ", "").replace("В сорок третьем пришёл қара қағаз. ", "");
    const { k } = run(out);
    expect(k.scores.facts.lost).toEqual(expect.arrayContaining(["1943", "Балқаша"]));
    expect(k.ok).toBe(false);
  });

  it("история не вошла в главу — «структура»", () => {
    const out = good();
    out.parts = out.parts.filter((p) => !p.stories.includes("s6"));
    expect(fails(run(out).k).join("\n")).toMatch(/structure: истории не вошли в главу: s6/);
  });

  it("пересказ вместо слов рассказчика — «голос» и «длина»", () => {
    const out = good();
    out.parts = [
      { stories: ["s1", "s2", "s3", "s4", "s5", "s6", "s7"], ladder: false, text: "Рассказчица появилась на свет в Үштөбе в 1949 году, а в 1953-м у неё появился брат Ербол и сестра Гүлнар. Её мать Күләш трудилась дояркой, а отец Ахмет Жақсыбекұлы водил полуторку. Дед Жақсыбек не вернулся с фронта в 1943-м, бабушка Бибігүл приехала с Балқаша. Предки — Байжан, Есім, Төлеу, род Жалайыр, Ұлы жүз. Дед Сәрсен разводил пчёл под Талдықорғаном. Тополь деда до сих пор стоит." },
    ];
    const f = fails(run(out).k).join("\n");
    expect(f).toMatch(/voice: голос/);
    expect(f).toMatch(/length: глава короче/);
  });

  it("слово родства заменено на «папа» — «слова семьи» (в историях Сәуле «папа» не говорит)", () => {
    const out = good();
    out.parts[2]!.text = out.parts[2]!.text.replace("А көке мой на полуторке", "А папа мой на полуторке");
    const { k } = run(out);
    expect(fails(k).join("\n")).toMatch(/words: слова родства заменены русскими \(«папа»/);
  });

  it("слово семьи пропало из главы совсем — «слова семьи»", () => {
    const out = good();
    out.parts[1]!.text = out.parts[1]!.text.replace("бауырсақ жарила", "пончики жарила");
    expect(fails(run(out).k).join("\n")).toMatch(/words: слова семьи пропали или заменены: бауырсақ/);
  });

  it("«[неразборчиво]» и пояснения в скобках в главу не попадают", () => {
    const a = withFirst((t) => `${t} Там ещё [неразборчиво] стоял.`);
    expect(a.c.text).not.toContain("неразборчиво");
    const b = withFirst((t) => t.replace("саман үй", "саман үй (дом из глины)"));
    expect(fails(b.k).join("\n")).toMatch(/clean: .*скобках/);
  });

  it("перечень имён: жеті ата одним предложением — код раскладывает лесенкой словами рассказчика", () => {
    const out = good();
    out.parts.splice(4, 2, { stories: ["s5"], ladder: false, text: "Жеті ата я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу." });
    const { c, k } = run(out);
    const ladder = c.paragraphs.find((p) => p.ladder)!;
    // #483: ступенька — человек и сказанное о нём, без «дальше», «потом», «и»
    expect(ladder.text.split("\n")).toEqual(["Ахмет — это мой көке", "Жақсыбек — его отец", "Байжан, от него и фамилия наша", "Есім", "Төлеу"]);
    expect(k.issues.some((i) => i.severity === "fixed" && /лесенкой/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("перечень имён: три новых человека в трёх предложениях — абзац делится; короткое перечисление — фразой (04.12); фраза-рассказ с тремя именами — не проходит", () => {
    const text = "Жил у нас Марат. Заходила Роза. Приезжал Тимур.";
    const people = [{ type: "person" as const, value: "Марат" }, { type: "person" as const, value: "Роза" }, { type: "person" as const, value: "Тимур" }];
    const src = (t: string): ChapterSource => ({ ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text: t, answers: [t], facts: people, quote: "", followups: [] }], entities: [] });
    const split = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src(text));
    expect(split.c.paragraphs.map((p) => p.text)).toEqual(["Жил у нас Марат. Заходила Роза.", "Приезжал Тимур."]);
    expect(split.k.scores.names.flagged).toBe(0);
    // #616 → 04.12: короткое перечисление одним предложением остаётся фразой (столбик — только для длинного перечня имён,
    // tails.test.ts); слова те же, глава проходит
    const list = "Жили у нас Марат, Роза и Тимур.";
    const laid = run({ parts: [{ stories: ["s1"], ladder: false, text: list }], epigraph: "", subtitle: "" }, src(list));
    expect(laid.c.paragraphs.map((p) => [p.ladder, p.text])).toEqual([[false, list]]);
    expect(laid.k.scores.names.flagged).toBe(0);
    expect(fails(laid.k).filter((f) => f.startsWith("names") || f.startsWith("facts"))).toEqual([]);
    // фраза с действием — не перечень: её не раскладываем и не рвём, глава не проходит (повтор модели, потом рассказами)
    const tale = "Марат с Розой уехали к Тимуру в город, а мы остались.";
    const one = run({ parts: [{ stories: ["s1"], ladder: false, text: tale }], epigraph: "", subtitle: "" }, src(tale));
    expect(fails(one.k).join("\n")).toMatch(/names: перечень имён/);
    expect(one.k.retryNote).toMatch(/названных по имени \(Марат, Роза, Тимур\)/);
    // #501: роли без имён — не перечень: фраза остаётся целой и проходит
    const roles = "Жили мы вчетвером: омани, аппади, хальмони и я.";
    const kin = run({ parts: [{ stories: ["s1"], ladder: false, text: roles }], epigraph: "", subtitle: "" }, { ...src(roles), stories: [{ ...src(roles).stories[0]!, facts: [] }] });
    expect(kin.k.scores.names).toMatchObject({ flagged: 0, maxNew: 0 });
    expect(fails(kin.k).filter((f) => f.startsWith("names"))).toEqual([]);
  });
});

describe("разбор главы «Корни» Сәуле из #483 — исправления и проверки без ИИ", () => {
  it("лесенка: слова порядка уходят, человек и сказанное о нём остаются", () => {
    expect(ladderStep("потом Есім")).toBe("Есім");
    expect(ladderStep("Есім — потом")).toBe("Есім");
    expect(ladderStep("Төлеу — дальше.")).toBe("Төлеу");
    expect(ladderStep("и Төлеу")).toBe("Төлеу");
    expect(ladderStep("дальше Байжан, от него и фамилия наша")).toBe("Байжан, от него и фамилия наша");
    expect(ladderStep("Жақсыбек — его отец")).toBe("Жақсыбек — его отец");
    expect(ladderStep("его отец Жақсыбек")).toBe("Жақсыбек — его отец"); // ступенька начинается с имени
    expect(ladderStep("и фамилия наша от него")).toBe("и фамилия наша от него"); // не имя — не трогаем
  });

  it("цепочка после двоеточия: фраза до него остаётся прозой, имена — ступеньками", () => {
    const text = "А у Қайрата я выучила, Ұлжан-ене заставила: Қайрат, Жұмабай, Сапар, Дәулет.";
    const facts = ["Қайрат", "Ұлжан-ене", "Жұмабай", "Сапар", "Дәулет"].map((value) => ({ type: "person" as const, value }));
    const src: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories.find((s) => s.questionId === "roots-kz-01")!, text, answers: [text], facts, quote: "", followups: [] }], entities: [] };
    const { c, k } = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src);
    expect(c.paragraphs.map((p) => [p.ladder, p.text])).toEqual([[false, "А у Қайрата я выучила, Ұлжан-ене заставила:"], [true, "Қайрат\nЖұмабай\nСапар\nДәулет"]]);
    expect(k.scores.names.flagged).toBe(0);
    expect(k.scores.facts.lost).toEqual([]);
  });

  it("«Теперь про нағашы: …» — голос ведущего: код возвращает фразу рассказчика; объявление отдельной фразой выпадает", () => {
    const out = good();
    out.parts[7]!.text = out.parts[7]!.text.replace("А нағашы мои под Талдықорғаном жили.", "Теперь про нағашы: под Талдықорғаном жили.");
    const a = run(out);
    expect(a.c.text).toContain("Нағашы мои под Талдықорғаном жили. Нағашы ата Сәрсен пчёл держал");
    expect(a.c.text).not.toMatch(/Теперь про/);
    expect(a.k.issues.some((i) => i.severity === "fixed" && /голосом ведущего/.test(i.detail))).toBe(true);
    expect(fails(a.k)).toEqual([]);

    const whole = good();
    whole.parts[7]!.text = `Теперь о родне по маме. ${whole.parts[7]!.text}`;
    const b = run(whole);
    expect(b.c.text).not.toMatch(/Теперь о родне/);
    expect(fails(b.k)).toEqual([]);
  });

  it("слова рассказчика, похожие на объявление, не трогаем: «Теперь о нём мало кто помнит» с добавленной связкой остаётся", () => {
    const said = "Теперь о нём мало кто помнит. Был он тихий, высокий.";
    const src: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text: said, answers: [said], facts: [], quote: "", followups: [] }], entities: [] };
    const { c, k } = run({ parts: [{ stories: ["s1"], ladder: false, text: "А теперь о нём мало кто помнит. Был он тихий, высокий." }], epigraph: "", subtitle: "" }, src);
    expect(c.text).toBe("А теперь о нём мало кто помнит. Был он тихий, высокий.");
    expect(fails(k).filter((f) => f.startsWith("clean"))).toEqual([]);
  });

  it("проверка ловит голос ведущего, который код не чинит; слова самого рассказчика — не в счёт", () => {
    expect(announcerSentences("Теперь немного о школе расскажу. Училась я в Үштөбе.", "Училась я в Үштөбе.")).toEqual(["Теперь немного о школе расскажу."]);
    expect(announcerSentences("А нағашы мои под Талдықорғаном жили. А теперь про школу скажу.", "А теперь про школу скажу.")).toEqual([]);
    const out = good();
    out.parts[7]!.text = `Теперь немного о родне по маме расскажу. ${out.parts[7]!.text}`;
    expect(fails(run(out).k).join("\n")).toMatch(/clean: связка голосом ведущего/);
  });

  it("переставлять можно только целые предложения: два куска одной фразы в разных местах главы — не проходит; соседние куски — можно", () => {
    const story = ["Көке на полуторке работал, зерно возил, а вечером чинил её во дворе до темноты."];
    const far = [{ text: "Көке на полуторке работал." }, { text: "Апам строгая была, но тёплая." }, { text: "Чинил её во дворе до темноты." }];
    expect(tornSentences(story, far)).toEqual(story);
    const near = [{ text: "Көке на полуторке работал. Чинил её во дворе до темноты." }];
    expect(tornSentences(story, near)).toEqual([]);
    const out = good();
    // «…и я сидела как царица» унесено в конец главы от своего начала
    out.parts[2]!.text = out.parts[2]!.text.replace("Иногда брал меня в кабину, и я сидела как царица.", "Иногда брал меня в кабину.");
    out.parts[8]!.text += " Я сидела как царица.";
    expect(fails(run(out).k).join("\n")).toMatch(/structure: предложение истории разорвано/);
  });
});

describe("eval #498: слова вопроса в связке — не новое содержание; повтор факта другими словами — подсказка модели", () => {
  const youth = (text: string): ChapterSource => ({
    ...SAULE_ROOTS,
    block: "youth",
    entities: [],
    stories: [{ ...SAULE_ROOTS.stories[0]!, questionId: "youth-01", question: "Что вам больше всего запомнилось в школе?", text, answers: [text], facts: [], quote: "", followups: [{ question: "О чём вы тогда мечтали?", answer: "Учительницей стать." }] }],
  });
  const said = "Наша учительница читала нам Абая вслух, и весь класс молчал. Учительницей стать. Тетради мы шили сами из обёрточной бумаги, а чернила разводили из сажи.";

  it("связка, достроенная словами вопроса («Больше всего в школе мне запомнилось…», «Мечтала я…»), проходит проверку фактов", () => {
    const text = "Больше всего в школе мне запомнилось, как наша учительница читала нам Абая вслух, и весь класс молчал. Мечтала я тогда учительницей стать. Тетради мы шили сами из обёрточной бумаги, а чернила разводили из сажи.";
    const { k } = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, youth(said));
    expect(k.scores.facts.newWords).toEqual([]);
    expect(fails(k).filter((f) => f.startsWith("facts"))).toEqual([]);
  });

  it("слова не из историй и не из вопросов — по-прежнему новое содержание; имя из вопроса новым быть не может", () => {
    const invented = "Наша учительница читала нам Абая вслух, и весь класс молчал. Это было счастливое беззаботное время, которое навсегда осталось в моём сердце. Учительницей стать. Тетради мы шили сами из обёрточной бумаги, а чернила разводили из сажи.";
    expect(fails(run({ parts: [{ stories: ["s1"], ladder: false, text: invented }], epigraph: "", subtitle: "" }, youth(said)).k).join("\n")).toMatch(/facts: связки добавляют новое содержание/);
    const src = youth(said);
    src.stories[0]!.followups = [{ question: "А Зейнеп Қасымқызы вас учила?", answer: "Учительницей стать." }];
    const named = said.replace("Наша учительница", "Наша учительница Зейнеп");
    expect(fails(run({ parts: [{ stories: ["s1"], ladder: false, text: named }], epigraph: "", subtitle: "" }, src).k).join("\n")).toMatch(/facts: в главе есть имена или места, которых нет в историях: Зейнеп/);
  });

  it("repeatHints: один человек и общее слово в двух историях — «көке шофёром работал» ↔ «көке на полуторке работал»; дословный повтор и разные люди — не подсказка", () => {
    const hints = repeatHints(SAULE_ROOTS);
    expect(hints).toContain("«s1: Көке мой шофёром работал, апа в колхозе.» ↔ «s3: Көке на полуторке работал, зерно возил.»");
    expect(hints.length).toBeLessThanOrEqual(6);
    // «Жалайыр мы, Ұлы жүз.» в двух историях — дословный повтор, его убирает код, в подсказки не идёт
    expect(hints.join("\n")).not.toMatch(/Жалайыр/);
    // «апам строгая была» и «әже … жила» — разные люди, общих значимых слов нет
    expect(hints.join("\n")).not.toMatch(/Апам строгая/);
    expect(assembleInput(SAULE_ROOTS).repeats).toEqual(hints);
    // нет пар — поля во входе нет (вход и ключ кэша не раздуваются)
    const one: ChapterSource = { ...SAULE_ROOTS, stories: [SAULE_ROOTS.stories[0]!] };
    expect(assembleInput(one).repeats).toBeUndefined();
  });

  it("порог связности — под оценщика gpt-5.4-mini: 2,8 проходит, 2,6 — нет", () => {
    expect(COHERENCE_MIN).toBe(2.8);
    expect(coherencePasses({ avg: 2.8 })).toBe(true);
    expect(coherencePasses({ avg: 2.6 })).toBe(false);
  });
});

describe("подзаголовки (главы длиннее ~600 слов)", () => {
  it("короткая глава — без подзаголовков; длинная — по пунктам костяка, «Апа» и «Көке» из слов рассказчика", () => {
    expect(run(good()).c.captions).toEqual([]);
    // у каждой истории — свои фразы (одинаковые в разных историях код убрал бы как дословный повтор)
    const WORDS = ["раз", "два", "три", "четыре", "пять", "шесть", "семь", "восемь"];
    const pad = (story: number) => WORDS.map((w, i) => `Ещё помню день ${WORDS[story % 8]} и час ${w}, ходили мы тогда вместе за водой к арыку и обратно шли медленно, круг ${WORDS[(i + story) % 8]}.`).join(" ");
    const long = structuredClone(SAULE_ROOTS);
    const order = orderStories(long.stories);
    for (const s of long.stories) {
      const extra = pad(order.findIndex((x) => x.id === s.id));
      s.text += `\n\n${extra}`;
      s.answers = [...s.answers, extra];
    }
    const out = good();
    for (const p of out.parts) if (!p.ladder && p.stories.length === 1) p.text += `\n\n${pad(Number(p.stories[0]!.slice(1)) - 1)}`;
    const { c, k } = run(out, long);
    expect(c.text.split(/\s+/).length).toBeGreaterThan(CAPTION_MIN_WORDS);
    expect(c.captions.map((x) => `${x.item} ${x.text}`)).toEqual(["R1 Где я родилась", "R3 Апа", "R4 Көке", "R5 Бабушки и дедушки", "R6 Жеті ата", "R7 Нағашы", "R8 Что рассказывали старшие"]);
    expect(c.captions[0]!.paragraph).toBe(0);
    expect(readerText(c)).toContain("## Апа\n\nАпам строгая была");
    expect(k.scores.voice.share).toBeGreaterThanOrEqual(VOICE_MIN);
  });
});

describe("шаг assemble через роутер (mock) и оценщик", () => {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });

  it("заглушка ставит истории подряд без связок: проверки кода проходят, жеті ата — лесенкой, ничего не потеряно", async () => {
    const a = await assembleWithRetry(router, SAULE_ROOTS);
    expect(a.attempts).toBe(1);
    expect(a.checks.issues.filter((i) => i.severity === "fail")).toEqual([]);
    expect(a.composed.paragraphs.filter((p) => p.ladder)).toHaveLength(1);
    expect(a.checks.scores.facts.lost).toEqual([]);
    expect(a.checks.scores.facts.extra).toEqual([]);
    expect(a.composed.storyOrder).toHaveLength(7);
  });

  it("замечание проверок уходит во вход повтора (свой ключ кэша)", async () => {
    const seen: unknown[] = [];
    let n = 0;
    const ai = {
      async run(step: string, input: unknown) {
        seen.push(input);
        n += 1;
        const out = good();
        if (n === 1) out.parts[0]!.text += " В 1950 году переехали.";
        return (step === "assemble" ? out : null) as never;
      },
    };
    const a = await assembleWithRetry(ai as never, SAULE_ROOTS);
    expect(a.attempts).toBe(2);
    expect(a.checks.ok).toBe(true);
    expect((seen[0] as { retry_note?: string }).retry_note).toBeUndefined();
    expect((seen[1] as { retry_note?: string }).retry_note).toContain("1950");
    const once = await assembleOnce(ai as never, SAULE_ROOTS, null);
    expect(once.checks.ok).toBe(true);
  });

  it("оценщик видит главу и пары «вопрос → ответ» (как судья в #463)", async () => {
    const { c } = run(good());
    const input = inputSchemas.judge.parse(coherenceInput(SAULE_ROOTS, readerText(c)));
    const ch = input.coherence!.chapters[0]!;
    expect(ch.title).toBe("Корни");
    expect(ch.stories[1]).toMatchObject({ question: "Расскажите о вашей маме. Какой она была?", followups: [{ question: "Как её звали?", answer: "Күләш. Но мы её только апа называли." }, { question: "Что вам особенно запомнилось?" }] });
    const score = await judgeChapter(router, SAULE_ROOTS, readerText(c));
    expect(score.avg).toBe(3); // заглушка: нейтральная оценка
  });
});

describe("имена-догадки из текста (looseNames) — только для раскладки абзацев и лесенки", () => {
  const src = (text: string, facts: SourceStory["facts"] = []): ChapterSource => ({ ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts, quote: "", followups: [] }], entities: [] });

  it("имя — слово с заглавной буквы не в начале предложения; места после предлога, праздники, кавычки и слова семьи — не имена", () => {
    const s = src("Жили мы в Үштөбе, под Талдықорғаном. На Наурыз приходила Раушан, пели «Гаһау». Мы с Ерболом бегали к Любе, потом Берік приезжал. Жалайыр мы, Ұлы жүз. Школа имени Абая стояла на улице Ленина.");
    expect(looseNames(s).map((a) => a[0])).toEqual(["Раушан", "Ерболом", "Любе", "Берік"]);
    // человека из facts догадкой не дублируем, место из facts — не человек
    expect(looseNames(src("Заходила к нам Раушан из Сочи, а Сочи я люблю.", [{ type: "person", value: "Раушан" }, { type: "place", value: "Сочи" }]))).toEqual([]);
  });

  it("#547: русское имя в начале фразы — перед глаголом о человеке («Марат был батыром», «Роза пела»); обычные начала фраз — не имена", () => {
    const names = (text: string) => looseNames(src(text)).map((a) => a[0]);
    expect(names("Марат был батыром. Роза пела на свадьбах. Тимур воевал, вернулся в сорок пятом.")).toEqual(["Марат", "Роза", "Тимур"]);
    // начала фраз, существительные и слова, которые в историях пишутся и со строчной, — не люди
    expect(names("Потом работал на ферме. Зимой была стужа. Школа была казахская, в школу ходили пешком. Директор говорил мало. Время было трудное. Помню хорошо.")).toEqual([]);
    expect(names("Корова была кормилицей. Отец работал шофёром. Бабушка пела. Тополь тот стоит.")).toEqual([]);
    // абзац с тремя такими людьми делится, как с именами из facts
    const text = "Марат был батыром. Роза пела на свадьбах. Тимур воевал на фронте.";
    const split = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src(text));
    expect(split.c.paragraphs.map((p) => p.text)).toEqual(["Марат был батыром. Роза пела на свадьбах.", "Тимур воевал на фронте."]);
    expect(fails(split.k).filter((f) => f.startsWith("names"))).toEqual([]);
  });

  it("абзац делится по догадкам, а отказать главе по ним нельзя: три имени одной фразой, которых нет в facts, — глава проходит", () => {
    const text = "Жил у нас Марат. Заходила к нам Роза. Приезжал к нам Тимур.";
    const split = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src(text));
    expect(split.c.paragraphs.map((p) => p.text)).toEqual(["Жил у нас Марат. Заходила к нам Роза.", "Приезжал к нам Тимур."]);
    const list = "Заходили к нам Марат, Роза и Тимур.";
    const one = run({ parts: [{ stories: ["s1"], ladder: false, text: list }], epigraph: "", subtitle: "" }, src(list));
    expect(fails(one.k).filter((f) => f.startsWith("names"))).toEqual([]);
  });

  it("жеті ата без facts: цепочка всё равно уходит в лесенку — предки найдены по тексту", () => {
    const story = SAULE_ROOTS.stories.find((s) => s.questionId === "roots-kz-01")!;
    const text = "Жеті ата я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу. Дальше забыла, стыдно.";
    const s: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...story, text, answers: [text], facts: [], quote: "" }], entities: [] };
    const { c } = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, s);
    expect(c.paragraphs.find((p) => p.ladder)!.text.split("\n")).toEqual(["Ахмет — это мой көке", "Жақсыбек — его отец", "Байжан, от него и фамилия наша", "Есім", "Төлеу"]);
  });
});

describe("абзац-перечень имён делится между предложениями (splitCrowdedText) — и в истории, и в главе", () => {
  const people = [["Бибігүл"], ["Айжан"], ["Ерлан"], ["Ербол"], ["Ирина"], ["Олег"], ["Алина"]];

  it("третий новый человек начинает новый абзац; слова не меняются; нет перечня — текст возвращается как был", () => {
    const names = "Айжан назвала әже Бибігүл — так положено, старшая имя даёт. А сына мы Ерлан назвали, чтобы похоже на Ербола было.";
    expect(splitCrowdedText(names, people)).toEqual({ text: "Айжан назвала әже Бибігүл — так положено, старшая имя даёт.\n\nА сына мы Ерлан назвали, чтобы похоже на Ербола было.", split: 1 });
    const kids = "Ирина бухгалтер, Олег своё СТО держит. Алина в медицинский поступила — по моим стопам.";
    expect(splitCrowdedText(kids, people).text).toBe("Ирина бухгалтер, Олег своё СТО держит.\n\nАлина в медицинский поступила — по моим стопам.");
    const calm = "Апам строгая была, но тёплая.\n\nИрина рядом живёт, Олег приезжает.";
    expect(splitCrowdedText(calm, people)).toEqual({ text: calm, split: 0 });
  });

  it("роли без имён не считаются; одно предложение с тремя именами не рвётся", () => {
    expect(splitCrowdedText("Жили мы: омани, аппади, хальмони и я. Потом сестра родилась.", [["омани"], ["аппади"], ["хальмони"]]).split).toBe(0);
    expect(splitCrowdedText("Дети у нас — Ирина, Олег и Алина.", people).split).toBe(0);
  });
});
