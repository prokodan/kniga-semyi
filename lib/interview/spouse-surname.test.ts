// talkers 47304669585 (main 64e53f5, kim-talker): углубление L1 спросило «А фамилию назовёте — и в каком году это было?»,
// хотя в монологе прозвучало «в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу». Две причины:
// 1) фамилия супруга искалась только в словах, которые модель привела к «имени» (у фикстуры #795 — первое окно с именем,
//    не «Галю Тен»), а «два слова с большой буквы» не отличали фамилию от отчества и первого слова фразы;
// 2) углубление брало цитату первого ответа, а «чего не хватает» — из разметки следующего («с Галочкой»): фамилию и год
//    из цитаты переспрашивали.
// Заодно W3 «сколько было лет»: год назван в той же фразе («В шестьдесят втором… первый день… утонул») — возраст засчитан.
import { describe, expect, it } from "vitest";
import { bankForPacks } from "./bank";
import { applyTouched, hasSurname, namesYear, needKinds, normalizeTouch, touchItems } from "./multi";
import { KIM_MONOLOGUES, KIM_PACKS } from "./multi-topic.fixture";
import type { SessionState } from "./policy";
import { deepMissing, type SpineCtx } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const q = (id: string) => bank.get(id)!;
const ctxOf = (spine: SpineCtx["spine"] = {}): SpineCtx => ({ packs: KIM_PACKS, spine: { multi_on: true, gender: "m", birth_year: 1940, ...spine } });
const kim = needKinds(find, KIM_PACKS);
const itemsOf = (ids: string[]) => touchItems(find, {}, ctxOf(), q("roots-01")).filter((i) => ids.includes(i.id));

/** Монолог Кима из прогона (ответ на youth-01). */
const YOUTH = KIM_MONOLOGUES.find((m) => m.trigger === "youth-01")!.text;
/** Ответ Кима на work-01 из того же прогона: жена — только «Галочка». */
const WORK =
  "Ну, значит, про работу-то… В шестьдесят втором году, как институт окончил, приехал в совхоз под Талдыкорганом молодым агрономом. " +
  "Ирина потом в город уехала, а детишки, Иринка с Серёжкой… Двое их у нас с Галочкой родились.";

describe("фамилия супруга в любом падеже (hasSurname)", () => {
  it.each([
    ["увидел Галю Тен, учительницу", true],
    ["танцевал с Галей Тен", true],
    ["написал Гале Тен письмо", true],
    ["Ким Николай", true],
    ["Хван Борис", true],
    ["Муж мой, Борис Хван", true],
    ["встретил Олю Сорокину", true],
    ["женился на Марии Ивановой", true],
    ["встретил Айгерим Сериккызы", true],
    ["Фамилия её Тен была, Тен Галина", true],
  ])("«%s» — фамилия есть", (words, want) => expect(hasSurname(words)).toBe(want));

  it.each([
    ["Пётр Санхович", false], // имя и отчество
    ["за Петра Санховича вышла", false],
    ["Увидел Галю", false], // первое слово фразы — не фамилия
    ["Двое их у нас с Галочкой родились", false],
    ["Муж мой, Борис", false],
    ["с Галиной", false], // имя на -ина — не фамилия
    ["с Валентином", false],
    ["Нам дали квартиру, Галя", false], // «Нам» в начале фразы — не корейская фамилия
    ["в Алма-Ату, в пятьдесят восьмом. Увидел Галю", false], // город и имя не рядом
  ])("«%s» — фамилии нет", (words, want) => expect(hasSurname(words)).toBe(want));
});

describe("L1: «Галю Тен» в монологе — фамилию не переспрашиваем", () => {
  const l1 = itemsOf(["L1"]);
  const quote = { start: "А в шестьдесят третьем", end: "Галю Тен, учительницу" };

  it("модель привела к имени только «Галю», а «Галю Тен» — в cue: фамилия есть, не хватает только живой детали", () => {
    const found = [
      { need: "имя мужа или жены", words: "увидел Галю" },
      { need: "когда познакомились", words: "А в шестьдесят третьем" },
      { need: "где познакомились", words: "на танцах в клубе" },
    ];
    const m = normalizeTouch([{ item: "L1", cue: "А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу", quote, found }], l1, YOUTH, kim);
    expect(m[0]).toMatchObject({ level: "partial", missing: ["живая деталь"] });
  });

  it.each(["Галю Тен", "Галей Тен", "Гале Тен", "Тен Галину"])("имя с фамилией «%s» в доказательстве — full", (name) => {
    const answer = `В шестьдесят третьем на танцах в клубе я с ${name} познакомился: она в светлом платье стояла у стены.`;
    const found = [
      { need: "имя мужа или жены", words: name },
      { need: "когда познакомились", words: "В шестьдесят третьем" },
      { need: "где познакомились", words: "на танцах в клубе" },
      { need: "живая деталь", words: "она в светлом платье стояла у стены" },
    ];
    expect(normalizeTouch([{ item: "L1", cue: `с ${name} познакомился`, quote: { start: "В шестьдесят третьем", end: "стояла у стены" }, found }], l1, answer, kim)[0]).toMatchObject({ level: "full", missing: [] });
  });

  it("«Пётр Санхович» — имя и отчество: фамилию спросим", () => {
    const answer = "В семидесятом в Уштобе на свадьбе у подруги я встретила Петра Санховича, он на баяне играл.";
    const found = [
      { need: "имя мужа или жены", words: "Петра Санховича" },
      { need: "когда познакомились", words: "В семидесятом" },
      { need: "где познакомились", words: "на свадьбе у подруги" },
      { need: "живая деталь", words: "он на баяне играл" },
    ];
    const m = normalizeTouch([{ item: "L1", cue: "встретила Петра Санховича, он на баяне играл", quote: { start: "В семидесятом", end: "на баяне играл" }, found }], l1, answer, kim);
    expect(m[0]).toMatchObject({ level: "partial", missing: ["фамилия"] });
  });

  it("«Ким Николай» (фамилия первой) — full", () => {
    const answer = "Ким Николай, муж мой. В шестьдесят третьем на танцах в клубе познакомились, он меня на вальс пригласил.";
    const found = [
      { need: "имя мужа или жены", words: "Ким Николай" },
      { need: "когда познакомились", words: "В шестьдесят третьем" },
      { need: "где познакомились", words: "на танцах в клубе" },
      { need: "живая деталь", words: "он меня на вальс пригласил" },
    ];
    expect(normalizeTouch([{ item: "L1", cue: "Ким Николай, муж мой", quote: { start: "Ким Николай", end: "на вальс пригласил" }, found }], l1, answer, kim)[0]).toMatchObject({ level: "full" });
  });

  it("углубление ждёт с цитатой «…Галю Тен…»; следующий ответ («с Галочкой») не возвращает «фамилию и год»", () => {
    const state: SessionState = {};
    const sp = ctxOf();
    // разметка монолога youth-01: L1 partial, не хватает живой детали
    applyTouched(state, sp, [{ item: "L1", level: "partial", missing: ["живая деталь"], cue: "А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу", quote }], { find, question: q("youth-01"), answer: YOUTH, storyId: "s1" });
    // разметка ответа на work-01 (как в прогоне): «фамилия; когда познакомились; где познакомились»
    applyTouched(state, sp, [{ item: "L1", level: "partial", missing: ["фамилия", "когда познакомились", "где познакомились"], cue: "Двое их у нас с Галочкой родились", quote: { start: "Двое их у нас", end: "родились" } }], { find, question: q("work-01"), answer: WORK, storyId: "s2" });
    const deep = sp.spine.deepen?.["love-01"];
    expect(deep).toMatchObject({ cue: "А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу", storyId: "s1", missing: [] });
    expect(deepMissing({ id: "L1" }, deep!.missing)).toBeNull();
  });

  it("недосказанное в обоих ответах остаётся: «живая деталь» и там, и там — её и спросим", () => {
    const sp = ctxOf();
    applyTouched({}, sp, [{ item: "L1", level: "partial", missing: ["фамилия", "живая деталь"], cue: "увидел Галю", quote }], { find, question: q("youth-01"), answer: "А в шестьдесят третьем на танцах в клубе увидел Галю.", storyId: "s1" });
    applyTouched({}, sp, [{ item: "L1", level: "partial", missing: ["фамилия", "живая деталь"], cue: "с Галочкой", quote }], { find, question: q("work-01"), answer: WORK, storyId: "s2" });
    expect(sp.spine.deepen?.["love-01"]?.missing).toEqual(["фамилия", "живая деталь"]);
  });
});

describe("«сколько было лет» при названном годе (W3 из монолога youth-01)", () => {
  const w3 = itemsOf(["W3"]);
  const quote = { start: "первый день в сапогах", end: "на чеке утонул" };

  it("год в той же фразе («В шестьдесят втором агрономом в совхоз, первый день…») — возраст засчитан, W3 full", () => {
    const m = normalizeTouch([{ item: "W3", cue: "первый день в сапогах на чеке утонул", quote, found: [{ need: "что было в тот день", words: "в сапогах на чеке утонул" }] }], w3, YOUTH, kim);
    expect(m[0]).toMatchObject({ level: "full", missing: [] });
  });

  it("года рядом нет — «сколько было лет» спрашиваем", () => {
    const answer = "Помню, первый день в сапогах на чеке утонул, все смеялись.";
    const m = normalizeTouch([{ item: "W3", cue: "первый день в сапогах на чеке утонул", quote, found: [{ need: "что было в тот день", words: "в сапогах на чеке утонул" }] }], w3, answer, kim);
    expect(m[0]).toMatchObject({ level: "partial", missing: ["сколько было лет"] });
  });

  it("«первый день», «два раза» — не год; «в шестьдесят втором», «в 1962-м», «двадцать два» — год или возраст", () => {
    expect(namesYear("первый день в сапогах")).toBe(false);
    expect(namesYear("два раза")).toBe(false);
    expect(namesYear("В шестьдесят втором")).toBe(true);
    expect(namesYear("в 1962-м")).toBe(true);
    expect(namesYear("двадцать два года мне было")).toBe(true);
  });

  it("W1 минимум: профессия, где, с какого года, как пришёл — «сколько было лет» в нём нет", () => {
    expect(itemsOf(["W1"])[0]!.must).toEqual(["профессия или дело", "где", "с какого года", "как пришёл(-ла)"]);
  });
});
