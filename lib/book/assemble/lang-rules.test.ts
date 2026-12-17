// Л2b-2 (#1305, флаг book_any_lang): проверки главы по языку рассказа.
//   • без языка (ru по умолчанию) всё как раньше — в том числе на казахском тексте (#495 в проде);
//   • с языком: языконезависимое работает как есть, русское выключено или заменено аналогом (lang-rules.ts).
// Тексты вымышлены.
import { describe, expect, it } from "vitest";
import type { AiOutput } from "@/lib/ai/types";
import { checkChapter, compose, lostFacts } from "./checks";
import { assembleOnce, withFollowupQuestions } from "./chapter";
import { CHAPTER_LANGS, LANG_RULES, foreignScriptWords, kinLost, koNumeralPhrases, digitYears, kinSwaps, koHumblePronouns, koPoliteSentences, koStem, numeralDiff, rulesOf, type RuleLang } from "./lang-rules";
import { voiceMetric } from "./metrics";
import { assembleInput, type ChapterSource, type SourceStory } from "./source";

const story = (id: string, text: string, extra: Partial<SourceStory> = {}): SourceStory => ({
  id,
  questionId: null,
  question: "",
  title: "",
  text,
  quote: "",
  facts: [],
  answers: [text],
  followups: [],
  createdAt: `2026-12-0${id.slice(-1)}T10:00:00Z`,
  ...extra,
});
const source = (stories: SourceStory[]): ChapterSource => ({ block: "roots", storytellerName: "Рассказчик", gender: "f", packs: ["general"], stories, entities: [] });
const answer = (parts: string[]): AiOutput<"assemble"> => ({ parts: parts.map((text, i) => ({ stories: [`s${i + 1}`], text, ladder: false })), epigraph: "", subtitle: "" });
const fails = (c: ReturnType<typeof checkChapter>) => c.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`);

const EN = [
  story("a1", "I was born in Leeds in 1941. Mum kept the house and Dad drove a bus for the corporation. We had two rooms and a scullery."),
  story("a2", "My brother Arthur was four years older. He taught me to ride his bicycle on Cardigan Road. I fell off twelve times and Mum never knew."),
];
const UK = [
  story("b1", "Народилася я на Полтавщині у 1938 році. Тато мій працював у кузні, а мама — в ланці. Хата наша стояла край села, під вербами."),
  story("b2", "Бабця Ганна жила з нами. Вона пекла хліб у печі щосуботи, і на все село пахло. Сорок першого року тата забрали на фронт."),
];
const KO = [
  story("c1", "저는 1941년에 연해주에서 태어났어요. 아버지는 농사를 지으셨어요. 어머니는 집에서 누에를 치셨어요. 우리 집은 마을 끝에 있었어요."),
  story("c2", "언니 영희는 나보다 세 살 많았어요. 언니가 학교에 갈 때 나도 따라갔어요. 선생님이 웃으면서 나를 교실에 앉혀 주셨어요."),
];
const KK = [
  story("d1", "Мен 1931 жылы Жуалы ауданында тудым. Әкем колхоздың қойын бақты, апам текемет басты. Үйіміз саман үй еді."),
  story("d2", "Нағашы атам Тұрар ақын болған. Кешке домбырамен ән салатын. Қырық бірінші жылы әкем майданға кетті."),
];

describe("Л2b-2: правила по языку есть у всех языков, кроме русского", () => {
  it("ru — правил нет (русские живут в checks.ts); kk / ko / en / uk — полный набор", () => {
    expect(rulesOf("ru")).toBeNull();
    expect(rulesOf(undefined)).toBeNull();
    for (const lang of CHAPTER_LANGS.filter((l): l is RuleLang => l !== "ru")) {
      const r = LANG_RULES[lang];
      expect(r.connectives.size, lang).toBeGreaterThan(20);
      expect(r.kin.length, lang).toBeGreaterThanOrEqual(4);
      expect(r.linkWords.size, lang).toBeGreaterThan(r.connectives.size - 1);
    }
    expect(LANG_RULES.ko).toMatchObject({ minWord: 2, cased: false });
    // корейская основа: без частицы и окончания стиля речи, два слога
    expect(["학교에서", "갔어요", "갔다", "있었어요", "있는", "태어났어요", "태어났다"].map(koStem)).toEqual(["학교", "갔", "갔", "있", "있", "태어", "태어"]);
  });
});

describe("Л2b-2: языконезависимые проверки работают на любом языке", () => {
  it("en: глава из слов рассказчика со связкой — проходит", () => {
    const src = source(EN);
    const c = compose(src, answer([EN[0]!.text, `And my brother Arthur was four years older. ${EN[1]!.text.split(". ").slice(1).join(". ")}`]), "en");
    const checks = checkChapter(src, c, "en");
    expect(fails(checks)).toEqual([]);
    expect(checks.scores.voice.share).toBeGreaterThanOrEqual(0.7);
  });

  it("en: новое число, новое имя и потерянный год — факты красные", () => {
    const src = source(EN);
    const c = compose(src, answer(["I was born in Leeds. Mum kept the house and Dad drove a bus for the corporation in Bradford. We had 3 rooms and a scullery.", EN[1]!.text]), "en");
    const detail = fails(checkChapter(src, c, "en")).join("\n");
    expect(detail).toMatch(/числа и годы, которых нет в историях: 3/);
    expect(detail).toMatch(/имена или места, которых нет в историях: Bradford/);
    expect(detail).toMatch(/потеряно при сборке[^\n]*1941/);
  });

  it("uk: глава короче историй и пересказ вместо слов рассказчика — длина и голос красные", () => {
    const src = source(UK);
    const c = compose(src, answer(["Рассказчица з'явилася на світ у полтавському селі.", "Її бабуся любила випікати паляниці."]), "uk");
    const detail = fails(checkChapter(src, c, "uk")).join("\n");
    expect(detail).toMatch(/length: глава короче историй/);
    expect(detail).toMatch(/потеряно при сборке/);
  });

  it("ko: имя без заглавной буквы из facts — потеря находится подстрокой («영희가» — это «영희»)", () => {
    const stories = [KO[0]!, { ...KO[1]!, facts: [{ type: "person", value: "영희" }] as SourceStory["facts"] }];
    expect(lostFacts(stories, "나는 1941년에 태어났다. 언니 영희는 나보다 세 살 많았다. 언니 영희가 학교에 갔다.", "ko")).toEqual([]);
    expect(lostFacts(stories, "나는 1941년에 태어났다. 언니는 나보다 세 살 많았다.", "ko")).toContain("영희");
    expect(lostFacts(stories, "나는 태어났다. 언니 영희는 나보다 세 살 많았다.", "ko")).toContain("1941");
    // Л4a (#1335): число словами со счётным словом — тоже факт («세 살»)
    expect(lostFacts(stories, "나는 1941년에 태어났다. 언니 영희가 학교에 갔다.", "ko")).toEqual(["세살"]);
  });
});

describe("Л2b-2: корейский — стиль 한다체 не считается чужими словами", () => {
  const chapter = ["나는 1941년에 연해주에서 태어났다. 아버지는 농사를 지으셨다. 어머니는 집에서 누에를 치셨다. 우리 집은 마을 끝에 있었다.", "그리고 언니 영희는 나보다 세 살 많았다. 언니가 학교에 갈 때 나도 따라갔다. 선생님이 웃으면서 나를 교실에 앉혀 주셨다."];

  it("«태어났어요» → «태어났다», «저는» → «나는»: голос ≥ 70 %, новых слов нет, глава проходит", () => {
    const src = source(KO);
    const c = compose(src, answer(chapter), "ko");
    const checks = checkChapter(src, c, "ko");
    expect(fails(checks)).toEqual([]);
    expect(checks.scores.voice.share).toBeGreaterThanOrEqual(0.7);
    expect(checks.scores.facts.newWords).toEqual([]);
  });

  it("основа в пять букв (как у русского) те же предложения дословными не считает — поэтому у ko своя основа", () => {
    const answers = KO.flatMap((s) => s.answers);
    expect(voiceMetric(chapter.join("\n\n"), answers, koStem).share).toBeGreaterThan(voiceMetric(chapter.join("\n\n"), answers).share);
  });

  it("глава осталась в 해요체 — «стиль речи» красный; прямая речь в кавычках и 해라체 к внукам — не в счёт", () => {
    const src = source(KO);
    const polite = compose(src, answer(KO.map((s) => s.text)), "ko");
    expect(fails(checkChapter(src, polite, "ko")).join("\n")).toMatch(/clean: стиль речи: 7 из 7 фраз кончаются на 해요체/);
    expect(koPoliteSentences("어머니는 \"울지 마세요.\" 하고 말씀하셨다. 얘들아, 서로 아끼며 살아라. 나는 학교에 갔다.")).toEqual([]);
    expect(koPoliteSentences("나는 부산에서 태어났습니다. 집은 산비탈에 있었다.")).toEqual(["나는 부산에서 태어났습니다."]);
    // у других языков проверки нет
    const en = source(EN);
    expect(fails(checkChapter(en, compose(en, answer(EN.map((s) => s.text)), "en"), "en"))).toEqual([]);
  });

  it("«저는 … 태어났다»: вежливое «저» рядом с 한다체 — «стиль речи» красный; «나는» — нет", () => {
    const src = source(KO);
    const mixed = compose(src, answer([chapter[0]!.replace("나는 1941년에", "저는 1941년에"), chapter[1]!]), "ko");
    expect(fails(checkChapter(src, mixed, "ko")).join("\n")).toMatch(/clean: стиль речи: «저는» в повествовании/);
    expect(koHumblePronouns("나는 학교에 갔다. 선생님이 \"저는 괜찮아요\" 하셨다. 저고리를 입었다.")).toEqual([]);
    expect(koHumblePronouns("저희 집은 바닷가에 있었다. 제가 셋째였다.")).toEqual(["저희", "제가"]);
  });

  it("вопросы уточнений идут модели в question — только при правилах языка", async () => {
    const stories = [story("a1", "I was born in Leeds in 1941.\n\nFour of us.", { question: "Where were you born?", answers: ["I was born in Leeds in 1941.", "Four of us."], followups: [{ question: "How many of you were there?", answer: "Four of us." }] }), EN[1]!];
    const src = source(stories);
    const plain = assembleInput(src);
    const withQ = withFollowupQuestions(plain, src);
    expect(withQ.stories[0]!.question).toBe("Where were you born? (уточнения интервьюера к этой истории, по порядку: «How many of you were there?»)");
    expect(withQ.stories[1]).toEqual(plain.stories[1]);
    const seen: string[] = [];
    const ai = { run: (async (_step: string, input: { stories: { id: string; question: string; text: string }[] }) => (seen.push(input.stories[0]!.question), { parts: input.stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" })) as never };
    await assembleOnce(ai, { ...src, lang: "en" });
    await assembleOnce(ai, { ...src, lang: "en", langRules: true });
    expect(seen).toEqual(["Where were you born?", withQ.stories[0]!.question]);
    // достроенный ответ («There were four of us.») — не новые слова: слова уточнения разрешены
    const c = compose(src, answer(["I was born in Leeds in 1941. There were four of us.", EN[1]!.text]), "en");
    expect(fails(checkChapter(src, c, "en"))).toEqual([]);
  });

  it("выдуманная фраза — слова не из историй", () => {
    const src = source(KO);
    const c = compose(src, answer([chapter[0]!, `${chapter[1]!} 그 시절은 참으로 행복하고 아름다운 나날이었고 모두가 서로를 깊이 사랑했다.`]), "ko");
    expect(fails(checkChapter(src, c, "ko")).join("\n")).toMatch(/слова не из историй/);
  });
});

describe("Л2b-2: аналоги русских проверок на языке главы", () => {
  it("слово родства заменено другим: Mum → Mother, тато → батько, 어머니 → 엄마, апам → анам", () => {
    expect(kinSwaps("Mum kept the house and Dad drove a bus.", "Mother kept the house and Dad drove a bus.", LANG_RULES.en)).toEqual(["mother"]);
    expect(kinSwaps("Тато мій працював у кузні, а мама в ланці.", "Батько мій працював у кузні, а мама в ланці.", LANG_RULES.uk)).toEqual(["батьк"]);
    expect(kinSwaps("어머니는 누에를 치셨어요.", "엄마는 누에를 치셨다.", LANG_RULES.ko)).toEqual(["엄마"]);
    expect(kinSwaps("Апам текемет басты.", "Анам текемет басты.", LANG_RULES.kk)).toEqual(["ана"]);
    // то же слово в другом падеже и с частицей — не замена
    expect(kinSwaps("Тато мій працював у кузні.", "А тата мого забрали на фронт.", LANG_RULES.uk)).toEqual([]);
    expect(kinSwaps("어머니는 누에를 치셨어요.", "어머니가 누에를 치셨다.", LANG_RULES.ko)).toEqual([]);
    // рассказчик сам говорит оба слова — не замена
    expect(kinSwaps("Mum, well, Mother she liked to be called.", "Mother she liked to be called. Mum kept the house.", LANG_RULES.en)).toEqual([]);
  });

  it("замена слова родства в главе — проверка «words» красная", () => {
    const src = source(UK);
    const c = compose(src, answer([UK[0]!.text.replace("Тато мій", "Батько мій"), UK[1]!.text]), "uk");
    expect(fails(checkChapter(src, c, "uk")).join("\n")).toMatch(/words: слово родства заменено другим \(«батьк»/);
  });

  it("числа словами — как сказаны: потерянное и новое числительное (kk, en, uk); ko — числительное со счётным словом (Л4a)", () => {
    expect(numeralDiff("Қырық бірінші жылы әкем майданға кетті.", "Әкем майданға кетті.", LANG_RULES.kk).lost).toEqual(["кырык", "биринши"]);
    expect(numeralDiff("I fell off twelve times.", "I fell off twenty times.", LANG_RULES.en)).toEqual({ lost: ["twelve"], extra: ["twenty"] });
    expect(numeralDiff("Сорок першого року тата забрали.", "Сорок першого року тата забрали.", LANG_RULES.uk)).toEqual({ lost: [], extra: [] });
    expect(numeralDiff("열두 살 때였다.", "스무 살 때였다.", LANG_RULES.ko)).toEqual({ lost: ["열두살"], extra: ["스무살"] });
  });

  it("Л4a: год и число словами, превращённые в цифры или пропавшие, — потеря на kk / uk / en / ko", () => {
    // четыре потери прогона 17.12 начинались так: «жетпіс екінші жылы» → «1972 жылы», «п'ятдесят четвертому» → «1954-му»
    expect(numeralDiff("Шалым Оразбек жетпіс екінші жылы қайтыс болғанда, алты баламен қалдым.", "Шалым Оразбек 1972 жылы қайтыс болғанда, алты баламен қалдым.", LANG_RULES.kk).lost).toEqual(["жетпис", "екинши"]);
    expect(numeralDiff("У п'ятдесят четвертому мама зібрала нас з трьома дітьми.", "У 1954-му мама зібрала нас з трьома дітьми.", LANG_RULES.uk).lost).toEqual(["пятдесят", "четвертому"]);
    expect(numeralDiff("Nine, and two great-grandchildren. The youngest is Liam.", "The youngest is Liam.", LANG_RULES.en).lost).toEqual(["nine", "two"]);
    // собирательные и короткие: «алтауы», «он», «үш»; uk — «дві», «п'ять», «сім» (и не «сім'ї»)
    expect(numeralDiff("Алтауы да оқыды. Он жыл күттік, үш ай жүрдік.", "Бәрі оқыды. Көп күттік.", LANG_RULES.kk).lost).toEqual(["алтауы", "он", "уш"]);
    expect(numeralDiff("Одна кімната на дві родини, п'ять років, сім днів.", "Одна кімната, у сім'ї нашій.", LANG_RULES.uk).lost).toEqual(["дви", "пять", "сим"]);
  });

  it("Л4a (#1335): корейские числительные словами — со счётным словом; «이 일», «세대», «만세» — не числа", () => {
    expect(koNumeralPhrases("나는 네 살이었어요. 바곤 한 칸에 여섯 집이 탔어요. 세 번 절을 올렸어요. 손님이 이백 명 왔어요. 사십일 년에 났어요.")).toEqual(["네살", "한칸", "여섯집", "세번", "이백명", "사십일년", "여섯"]);
    expect(koNumeralPhrases("이 일은 이 세상에서 우리 세대가 했다. 만세를 불렀다. 사명이 있었다.")).toEqual([]);
    // стиль речи главы (해요체 → 한다체) запись не меняет
    expect(numeralDiff("나는 네 살이었어요. 형제는 다섯이었어요.", "나는 네 살이었다. 형제는 다섯이었다.", LANG_RULES.ko)).toEqual({ lost: [], extra: [] });
    expect(numeralDiff("손님이 이백 명 왔어요.", "손님이 많이 왔다.", LANG_RULES.ko).lost).toEqual(["이백명"]);
    expect(numeralDiff("열두 살 때였어요.", "십이 세 때였다.", LANG_RULES.ko)).toEqual({ lost: ["열두살"], extra: ["십이세"] });
  });

  it("Л4a: слово родства рассказчика пропало; слово другим письмом — «нормализация» слова семьи", () => {
    expect(kinLost("마마는 날마다 시래기 장물을 끓이셨어요. 아부지가 떡메를 쳤어요.", "오마니는 날마다 시래기 장물을 끓이셨다. 아부지가 떡메를 쳤다.", LANG_RULES.ko)).toEqual(["마마"]);
    expect(kinSwaps("마마는 날마다 시래기 장물을 끓이셨어요.", "오마니는 날마다 시래기 장물을 끓이셨다.", LANG_RULES.ko)).toEqual(["오마니"]);
    expect(kinLost("마마는 날마다 끓이셨어요. 마마가 웃으셨어요.", "마마는 날마다 끓이셨다.", LANG_RULES.ko)).toEqual([]);
    // кириллица в корейской главе («омани» из правила корё мар для русского текста), слово из двух писем
    expect(foreignScriptWords("마마는 날마다 시래기 장물을 끓이셨어요.", "오мани 날마다 시래기 장물을 끓이셨다. омани는 웃으셨다.")).toEqual(["오мани (кириллица)", "омани는 (кириллица)"]);
    // русская фраза посреди английского рассказа
    expect(foreignScriptWords("Nine, and two great-grandchildren. The youngest is Liam.", "Nine. Младший — Лиам.")).toEqual(["Младший (кириллица)", "Лиам (кириллица)"]);
    // письмо, которое у рассказчика есть (русское слово в казахской речи), — не в счёт
    expect(foreignScriptWords("Апам колхозда істеді, бригадир болды.", "Апам колхозда бригадир болды.")).toEqual([]);
    expect(foreignScriptWords("We lived on a kolkhoz near Ushtobe.", "We lived on a kolkhoz.")).toEqual([]);
  });

  it("числительное записано цифрами — в главе число, которого нет в историях", () => {
    const src = source(KK);
    const c = compose(src, answer([KK[0]!.text, KK[1]!.text.replace("Қырық бірінші жылы", "1941 жылы")]), "kk");
    const detail = fails(checkChapter(src, c, "kk")).join("\n");
    expect(detail).toMatch(/числа и годы, которых нет в историях: 1941/);
    expect(detail).toMatch(/потеряно при сборке[^\n]*кырык/);
  });

  it("связка голосом ведущего — на языке главы; сказанное самим рассказчиком — не в счёт", () => {
    const cases: [RuleLang, SourceStory[], string][] = [
      ["en", EN, "Now about my brother. My brother Arthur was four years older."],
      ["uk", UK, "Тепер про бабцю. Бабця Ганна жила з нами."],
      ["kk", KK, "Енді нағашы атам туралы айтайын. Нағашы атам Тұрар ақын болған."],
      ["ko", KO, "이제 언니 이야기를 하겠다. 언니 영희는 나보다 세 살 많았다."],
    ];
    for (const [lang, stories, opening] of cases) {
      const src = source(stories);
      const rest = stories[1]!.text.split(/(?<=[.!?])\s+/).slice(1).join(" ");
      const c = compose(src, answer([stories[0]!.text, `${opening} ${rest}`]), lang);
      expect(fails(checkChapter(src, c, lang)).join("\n"), lang).toMatch(/clean: связка голосом ведущего/);
    }
    const said = source([EN[0]!, story("a2", `Now about my brother I could talk all day. ${EN[1]!.text}`)]);
    const c = compose(said, answer([EN[0]!.text, said.stories[1]!.text]), "en");
    expect(fails(checkChapter(said, c, "en"))).toEqual([]);
  });

  it("годы словами читает только русский разбор; у других языков год — цифрами", () => {
    expect([...digitYears("у 1938 році, потім 1941-го і ще 12 разів")]).toEqual([1938, 1941]);
    const ru = [story("r1", "Родилась я в сорок третьем году в Уштобе. Жили мы на краю города, у самого арыка.")];
    expect(lostFacts(ru, "Родилась я в Уштобе. Жили мы на краю города, у самого арыка.")).toContain("1943");
    expect(lostFacts(ru, "Родилась я в Уштобе. Жили мы на краю города, у самого арыка.", "uk")).not.toContain("1943");
  });
});

describe("Л2b-2: без языка — как раньше; русские правки на других языках выключены", () => {
  it("казахская глава без языка: результат compose и проверок тот же, что с «ru»", () => {
    const src = source(KK);
    const out = answer([KK[0]!.text, `Ал нағашы атам Тұрар ақын болған. ${KK[1]!.text.split(". ").slice(1).join(". ")}`]);
    expect(compose(src, out)).toEqual(compose(src, out, "ru"));
    expect(checkChapter(src, compose(src, out))).toEqual(checkChapter(src, compose(src, out, "ru"), "ru"));
  });

  it("Л3a (#1334): подписи пунктов костяка в главе на другом языке — на её языке («Mother», «Father»)", () => {
    const long = (prefix: string, word: string) => Array.from({ length: 90 }, (_, i) => `${prefix} ${word}${i} was told at number ${i} again.`).join(" ");
    const stories = [story("a1", long("Mum", "story"), { questionId: "roots-02" }), story("a2", long("Dad", "tale"), { questionId: "roots-03" })];
    const src = source(stories);
    const out = answer(stories.map((s) => s.text));
    expect(compose(src, out, "ru").captions.length).toBeGreaterThan(0);
    const en = compose(src, out, "en").captions.map((c) => c.text);
    expect(en.length).toBeGreaterThan(0);
    expect(en.every((t) => /^[A-Za-z' ]+$/.test(t))).toBe(true); // ни одной русской подписи
  });

  it("русская правка «абзац без подлежащего» английский текст не склеивает", () => {
    const stories = [story("a1", "Dad was a quiet man. Always whistled while he worked. Nobody minded.")];
    const src = source(stories);
    const out: AiOutput<"assemble"> = { parts: [{ stories: ["s1"], text: "Dad was a quiet man.\n\nAlways whistled while he worked. Nobody minded.", ladder: false }], epigraph: "", subtitle: "" };
    const c = compose(src, out, "en");
    expect(c.paragraphs).toHaveLength(2);
    expect(c.fixed.join("\n")).not.toMatch(/подлежащего/);
  });
});
