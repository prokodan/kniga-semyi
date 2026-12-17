// Л4a (флаг book_any_lang): слова рассказчика важнее текста редактора — вход главы на языке рассказа.
// Четыре потери прогона eval 17.12 (все — на шаге редактора, до сборки) и то, что с ними делает speakerSource.
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { assembleOnce } from "./chapter";
import { checkChapter, compose } from "./checks";
import { editDamage, isSpeakerText, speakerSource, standardSwaps, type ChapterSource, type SourceStory } from "./source";

const story = (id: string, answers: string[], text: string, o: Partial<SourceStory> = {}): SourceStory => ({
  id,
  questionId: null,
  question: "",
  title: "Заголовок редактора",
  text,
  quote: "Цитата редактора",
  facts: [],
  answers,
  followups: [],
  createdAt: `2026-12-01T10:0${id.slice(-1)}:00.000Z`,
  ...o,
});
const source = (stories: SourceStory[]): ChapterSource => ({ block: "hardship", storytellerName: "Рассказчик", gender: "f", packs: ["general"], stories, entities: [] });

const KK = ["Маған апамның сөзі күш берді. Апам сабыр түбі сары алтын дейтін. Шалым Оразбек жетпіс екінші жылы қайтыс болғанда, алты баламен қалдым.", "Бәрі оқыды. Алтауы да жоғары білім алды."];
const UK = ["У п'ятдесят четвертому мама зібрала нас і поїхала до тата в Караганду. Їхали дванадцять діб у товарному вагоні. Мені було тринадцять років.", "У бараку жили до п'ятдесят восьмого року."];
const EN = ["I'd tell them to mind each other. We reared seven of us on eleven acres and nobody went hungry. Aoife has the old photographs.", "Nine, and two great-grandchildren. The youngest is Liam."];
const KO = ["마마는 날마다 시래기 장물을 끓이셨어요. 가을이면 배추 짐치를 독에 담갔어요. 아부지가 떡메를 치고 마마가 떡을 뒤집으셨어요.", "여름에는 국시를 눌렀어요. 오이와 고기를 얹어서 찬 국물에 말았어요."];

describe("editDamage: чем редактор исказил слова рассказчика (4 потери eval 17.12)", () => {
  it("kk: год словами стал цифрами — «жетпіс екінші жылы» → «1972 жылы»", () => {
    const text = `${KK[0]!.replace("жетпіс екінші жылы", "1972 жылы")}\n\n${KK[1]}`;
    const damage = editDamage({ text, answers: KK }, "kk").join("; ");
    expect(damage).toMatch(/числа появились.*1972/);
    expect(damage).toMatch(/числа словами пропали: жетпис/);
  });

  it("uk: год словами стал цифрами — «у п'ятдесят четвертому» → «у 1954-му»", () => {
    const text = `${UK[0]!.replace("У п'ятдесят четвертому", "У 1954-му")} ${UK[1]}`;
    expect(editDamage({ text, answers: UK }, "uk").join("; ")).toMatch(/числа появились.*1954.*числа словами пропали: (пятдесят|четвертому)/);
  });

  it("en: ответ на уточнение переведён на русский посреди английского рассказа — или пропал целиком", () => {
    const translated = editDamage({ text: `${EN[0]} Девять, и двое правнуков. Младший — Лиам.`, answers: EN }, "en").join("; ");
    expect(translated).toMatch(/слова другим письмом: Девять \(кириллица\)/);
    expect(translated).toMatch(/ответ на уточнение 1 пропал или переведён/);
    const dropped = editDamage({ text: EN[0]!, answers: EN }, "en").join("; ");
    expect(dropped).toMatch(/числа словами пропали: nine/);
    expect(dropped).toMatch(/ответ на уточнение 1 пропал или переведён/);
  });

  it("ko: слово семьи «нормализовано» — «마마» → «омани» (правило корё мар для русского текста), → «어머니», «짐치» → «김치»", () => {
    const cyr = editDamage({ text: KO.join(" ").replace(/마마/g, "омани"), answers: KO }, "ko").join("; ");
    expect(cyr).toMatch(/слово родства заменено: 마마/);
    expect(cyr).toMatch(/слова другим письмом: омани는 \(кириллица\)/);
    expect(editDamage({ text: KO.join(" ").replace(/마마/g, "어머니"), answers: KO }, "ko").join("; ")).toMatch(/слово родства заменено: 마마, 어머니/);
    expect(editDamage({ text: KO.join(" ").replace("짐치", "김치").replace("국시", "국수"), answers: KO }, "ko").join("; ")).toMatch(/слово семьи заменено стандартным: 국수, 김치/);
    expect(standardSwaps("배추 짐치를 독에 담갔어요.", "배추 김치를 독에 담갔다.", "ko")).toEqual(["김치"]);
    // рассказчик сам говорит «김치» — не подмена; у других языков списка нет
    expect(standardSwaps("배추 김치를 독에 담갔어요.", "배추 김치를 독에 담갔다.", "ko")).toEqual([]);
    expect(standardSwaps("짐치", "김치", "en")).toEqual([]);
  });

  it("редактор только почистил речь и вплёл ответ на уточнение — текст годится как оригинал", () => {
    const answers = ["Ну, э-э, я Қарабұлақ ауылындағы жетіжылдық мектепте оқыдым. Мектепке, мектепке қырық төртінші жылы бардым.", "Көрші қыз Зәурешпен баратынмын."];
    const text = "Мен Қарабұлақ ауылындағы жетіжылдық мектепте оқыдым. Мектепке қырық төртінші жылы бардым. Мектепке көрші қыз Зәурешпен баратынмын.";
    expect(editDamage({ text, answers }, "kk")).toEqual([]);
    // текст — сами ответы (редактор перевёл на русский, сервер взял слова рассказчика): сверять нечего
    expect(editDamage({ text: UK.join("\n\n"), answers: UK }, "uk")).toEqual([]);
    // русская глава — правило не работает вовсе
    expect(editDamage({ text: "Совсем другой текст, 1999.", answers: ["В сорок третьем ушёл отец."] }, "ru")).toEqual([]);
  });

  it("имя пропало из текста редактора — искажение (языки с заглавными буквами)", () => {
    expect(editDamage({ text: UK.join(" ").replace("в Караганду", "далеко"), answers: UK }, "uk").join("; ")).toMatch(/имена пропали: Караганду/);
    // «I'd», «I'm» посреди фразы — не имена: рассказ с ними искажённым не считается
    const said = ["Well, I'd tell them about Ballydehob, and I'm glad Tadhg built the house."];
    expect(editDamage({ text: "I'd tell them about Ballydehob, and I'm glad Tadhg built the house.", answers: said }, "en")).toEqual([]);
    expect(editDamage({ text: "I'd tell them about home, and I'm glad Tadhg built the house.", answers: said }, "en").join("; ")).toMatch(/имена пропали: Ballydehob/);
  });
});

describe("speakerSource: история с искажённым текстом идёт словами рассказчика", () => {
  it("искажённая история — ответ и ответы на уточнения, каждый своим абзацем; заголовок и цитата редактора — не в счёт", () => {
    const damaged = story("s1", KK, `${KK[0]!.replace("жетпіс екінші жылы", "1972 жылы")} ${KK[1]}`);
    const fine = story("s2", UK, UK.join("\n\n"));
    const src = source([damaged, fine]);
    const own = speakerSource(src, "kk");
    expect(own.stories[0]).toMatchObject({ text: KK.join("\n\n"), title: "", quote: "", answers: KK });
    expect(own.stories[1]).toBe(fine);
    // ничего не искажено и русская глава — тот же объект
    expect(speakerSource(source([fine]), "uk").stories[0]).toBe(fine);
    expect(speakerSource(src, "ru")).toBe(src);
  });

  it("сборка при правилах языка: модель видит слова рассказчика, глава с годом словами проходит проверки; без langRules — вход прежний", async () => {
    const edited = `${KK[0]!.replace("жетпіс екінші жылы", "1972 жылы")} ${KK[1]}`;
    const src = source([story("s1", KK, edited)]);
    const seen: string[] = [];
    const ai = {
      run: (async (_step: string, input: unknown) => {
        const i = input as AiInput<"assemble">;
        seen.push(i.stories[0]!.text);
        return { parts: [{ stories: ["s1"], text: i.stories[0]!.text, ladder: false }], epigraph: "", subtitle: "" } satisfies AiOutput<"assemble">;
      }) as never,
    };
    const native = await assembleOnce(ai, { ...src, lang: "kk", langRules: true });
    expect(seen[0]).toBe(KK.join("\n\n"));
    expect(native.composed.text).toContain("жетпіс екінші жылы");
    expect(native.composed.text).not.toContain("1972");
    expect(native.checks.issues.filter((i) => i.severity === "fail")).toEqual([]);
    // казахская глава #495 без флага (нет langRules) — вход модели, как раньше: текст редактора
    await assembleOnce(ai, { ...src, lang: "kk" });
    expect(seen[1]).toBe(edited);
  });
});

describe("вопросы уточнений во входе сборки — только у истории из слов рассказчика", () => {
  const followups = [{ question: "Ол үйде кімдер тұрды?", answer: "Әжем Бибіш, атам Қасым және мен." }];
  const answers = ["Менің балалық шағым ауылда өтті. Әжемнің үйі саманнан салынған еді.", followups[0]!.answer];
  const seen = async (text: string) => {
    const questions: string[] = [];
    const ai = {
      run: (async (_step: string, input: unknown) => {
        const i = input as AiInput<"assemble">;
        questions.push(i.stories[0]!.question);
        return { parts: [{ stories: ["s1"], text: i.stories[0]!.text, ladder: false }], epigraph: "", subtitle: "" } satisfies AiOutput<"assemble">;
      }) as never,
    };
    await assembleOnce(ai, { ...source([story("s1", answers, text, { question: "Балалық шағыңыз қайда өтті?", followups })]), lang: "kk", langRules: true });
    return questions[0]!;
  };

  it("ответы стоят отдельными абзацами (слова рассказчика) — вопросы уточнений идут модели", async () => {
    expect(isSpeakerText({ text: answers.join("\n\n"), answers })).toBe(true);
    expect(await seen(answers.join("\n\n"))).toContain("уточнения интервьюера");
  });

  it("редактор уже вплёл ответ на уточнение в текст — подсказки нет: связный текст не рвём", async () => {
    const woven = "Менің балалық шағым ауылда өтті. Әжемнің үйі саманнан салынған еді. Ол үйде әжем Бибіш, атам Қасым және мен тұрдық.";
    expect(isSpeakerText({ text: woven, answers })).toBe(false);
    expect(editDamage({ text: woven, answers }, "kk")).toEqual([]);
    expect(await seen(woven)).toBe("Балалық шағыңыз қайда өтті?");
  });
});

describe("проверки главы на языке рассказа: слова семьи защищены от «нормализации»", () => {
  const src = source([story("s1", KO, KO.join("\n\n"), { title: "", quote: "" })]);
  const chapter = (text: string) => checkChapter(src, compose(src, { parts: [{ stories: ["s1"], text, ladder: false }], epigraph: "", subtitle: "" }, "ko"), "ko");
  const plain = KO.join(" ").replace(/셨어요/g, "셨다").replace(/갔어요/g, "갔다").replace(/렀어요/g, "렀다").replace(/았어요/g, "았다");
  const fails = (text: string) => chapter(text).issues.filter((i) => i.severity === "fail").map((i) => i.detail).join("\n");

  it("глава словами рассказчика (한다체) — без замечаний", () => {
    expect(fails(plain)).toBe("");
  });

  it("«마마» → «오마니» / «어머니»: слово родства рассказчика пропало", () => {
    expect(fails(plain.replace(/마마/g, "오마니"))).toMatch(/слово родства заменено другим \(«오마니»/);
    expect(fails(plain.replace(/마마/g, "어머니"))).toMatch(/слово родства заменено другим \(«어머니»/);
  });

  it("слово из вопроса интервьюера («국수도 만드셨어요?») в достроенном ответе — не подмена слова семьи", () => {
    const asked = source([story("s1", KO, KO.join("\n\n"), { title: "", quote: "", followups: [{ question: "국수도 만드셨어요?", answer: KO[1]! }] })]);
    const c = checkChapter(asked, compose(asked, { parts: [{ stories: ["s1"], text: plain.replace("여름에는 국시를", "국수도 만들었다. 여름에는 국시를"), ladder: false }], epigraph: "", subtitle: "" }, "ko"), "ko");
    expect(c.issues.filter((i) => i.severity === "fail").map((i) => i.detail).join("\n")).not.toMatch(/заменено стандартным/);
  });

  it("«짐치» → «김치»: слово семьи заменено стандартным; «오мани» — слово другим письмом", () => {
    expect(fails(plain.replace("짐치", "김치"))).toMatch(/слово семьи заменено стандартным \(«김치»/);
    expect(fails(plain.replace("마마는", "오мани"))).toMatch(/слова другим письмом, которых нет в историях: 오мани \(кириллица\)/);
  });
});
