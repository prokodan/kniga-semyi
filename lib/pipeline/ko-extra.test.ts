// #2017, #2018: лишнее в корейском переводе — возраст, которого не называли, и мама вместо бабушки.
import { describe, expect, it } from "vitest";
import { agesKo, koExtraIssues, koExtraNote, numbersRu } from "./ko-extra";
import { fixKoOut, koGuardFlags } from "./ko-guard";
import { siblingsOfDict } from "./sibling-cues";

describe("#2018: возраст, которого в рассказе нет", () => {
  const ru = "Папе было девятнадцать, а маме — семнадцать.";
  it("«не тринадцать, а семнадцать» — замечание; честный перевод — нет", () => {
    expect(koExtraIssues(ru, "아버지는 열아홉 살이었고 어머니는 열세 살이 아니었다, 열일곱 살이셨다.").map((i) => i.rule)).toEqual(["age"]);
    expect(koExtraIssues(ru, "아버지는 열아홉 살, 어머니는 열일곱 살이셨다.")).toEqual([]);
    expect(koExtraNote(koExtraIssues(ru, "어머니는 13살이셨다."))).toContain("13");
    expect(koExtraNote([])).toBeNull();
  });
  it("числа русского — в любом виде", () => {
    expect([...numbersRu("двенадцатилетняя, лет сорока трёх, в 7 лет, двадцать первый, семьдесят, сто два")]).toEqual(expect.arrayContaining([12, 43, 7, 21, 70, 102]));
    expect(numbersRu("вся семья дома").size).toBe(0);
  });
  it("возраст корейского — не «жили вдвоём», не хозяйство, не век", () => {
    expect(agesKo("스무 살에, 스물세 살 때, 17살, 80세였다").map((a) => a.n)).toEqual([20, 23, 17, 80]);
    expect(agesKo("네 살던 집, 한 살림, 21세기, 100세대, 몇 살이냐")).toEqual([]);
  });
  it("годовалый и «полтора года» — не лишнее", () => {
    expect(koExtraIssues("Ему и годика не было.", "그 애는 한 살도 안 됐다.")).toEqual([]);
  });
});

describe("#2017: бабушка не становится мамой", () => {
  const ru = "Кукол мне аммай шила из лоскутков.";
  it("엄마 без единого слова о маме — замечание, со словом из словаря семьи", () => {
    const [i] = koExtraIssues(ru, "엄마가 헝겊으로 인형을 만들어 주셨다.", [{ name_ru: "аммай", description: "бабушка рассказчицы по отцу" }]);
    expect(i).toMatchObject({ rule: "mother" });
    expect(i!.detail).toContain("«аммай» — бабушка");
    expect(koExtraIssues(ru, "엄마가 인형을 만들어 주셨다.")[0]!.detail).toContain("другой человек");
  });
  it("бабушка, свекровь, «мать детей», настоящая мама — не замечание", () => {
    expect(koExtraIssues(ru, "할머니가 인형을 만들어 주셨다. 큰어머니도 도왔다.")).toEqual([]);
    expect(koExtraIssues("Жена моя работала в школе.", "아이들 엄마는 학교에서 일했다.")).toEqual([]);
    for (const s of ["Мама шила.", "Омани шила.", "Апам нан пісірді.", "Матери шили.", "Свекровь шила.", "Родителей нет."]) expect(koExtraIssues(s, "어머니가 바느질하셨다."), s).toEqual([]);
  });
});

describe("#2017: младший брат Виктор — не 오빠", () => {
  const names = [{ ru: "Виктор", ko: "빅토르" }, { ru: "Лида", ko: "리다" }];
  const out = { title_ko: "빅토르 오빠", text_ko: "빅토르 오빠는 군대에 갔다.", quote_ko: "" };
  it.each([
    "Нас было двое: я старшая, брат Виктор пошёл в армию.",
    "Брат Виктор моложе на три года, он пошёл в армию.",
    "Брат Виктор был на три года моложе меня, пошёл в армию.",
    "Мой брат Виктор, он младше меня, пошёл в армию.",
  ])("%s", (text) => {
    expect(koGuardFlags(text, out.text_ko, names).map((f) => f.rule)).toEqual(["sibling"]);
    expect(fixKoOut({ text, title: "Брат Виктор", quote: "" }, out, names).out).toMatchObject({ title_ko: "남동생 빅토르", text_ko: "남동생 빅토르는 군대에 갔다." });
  });
  it("старшинство знает только словарь семьи", () => {
    const known = siblingsOfDict([{ kind: "person", name_ru: "Виктор", description: "младший брат рассказчицы" }]);
    const text = "Брат Виктор пошёл в армию.";
    expect(koGuardFlags(text, out.text_ko, names)).toEqual([]);
    expect(koGuardFlags(text, out.text_ko, names, "ru", known).map((f) => f.rule)).toEqual(["sibling"]);
    expect(fixKoOut({ text, title: "", quote: "" }, { ...out, title_ko: "" }, names, "ru", known).out.text_ko).toBe("남동생 빅토르는 군대에 갔다.");
    // рассказ главнее словаря
    expect(koGuardFlags("Старший брат Виктор пошёл в армию.", out.text_ko, names, "ru", known)).toEqual([]);
  });
  it("не угадываем: брат моложе жены, старшая внучка, младший брат отца, двоюродный", () => {
    for (const text of [
      "Брат Виктор пошёл в армию.",
      "Брат Виктор моложе жены на три года.",
      "Я старшая внучка, брат Виктор пошёл в армию.",
      "Я старшая, а двоюродный брат Виктор пошёл в армию.",
      "Я младшая, брат Виктор пошёл в армию.",
      "Брат Виктор старше меня на три года.",
    ])
      expect(koGuardFlags(text, out.text_ko, names), text).toEqual([]);
    expect(siblingsOfDict([{ name_ru: "Виктор", description: "младший брат отца" }]).younger).toEqual([]);
    expect(siblingsOfDict([{ name_ru: "Лида", description: "Старшая сестра, учительница" }]).older).toEqual([{ name: "Лида", sister: true }]);
  });
});

describe("шаг translate: лишнее — в тот же один повтор", () => {
  const story = { id: "s1", family_id: "f1", text_ru: "Кукол мне аммай шила. Мне было семь лет.", title: "Кукла", quote: "" } as never;
  const run = async (answers: string[]) => {
    const notes: unknown[] = [];
    const ctx = {
      story,
      bank: new Map(),
      ai: { run: async (_s: string, i: Record<string, unknown>) => (notes.push(i.retry_note), { text_ko: answers[Math.min(notes.length, answers.length) - 1], title_ko: "인형", quote_ko: "", names: [] }) },
      repo: { familyEntities: async () => [{ id: "e1", kind: "person", name_ru: "аммай", name_ko: null, description: "бабушка", source: "auto", story_ids: [], updated_at: "" }] },
    } as never;
    const { translate } = await import("./steps/translate");
    return { text: (await translate(ctx)).text_ko, notes };
  };
  it("мама вместо бабушки и чужой возраст → один повтор; повтор хуже не берём; честный перевод — без повтора", async () => {
    const bad = "엄마가 인형을 만들어 주셨다. 나는 아홉 살이었다.";
    const good = "할머니가 인형을 만들어 주셨다. 나는 일곱 살이었다.";
    const r = await run([bad, good]);
    expect(r.text).toBe(good);
    expect(r.notes).toHaveLength(2);
    expect(String(r.notes[1])).toMatch(/9.*«аммай» — бабушка/s);
    expect((await run([bad, bad])).notes).toHaveLength(2);
    expect((await run([good])).notes).toEqual([undefined]);
  });
});

describe("#2018: рассказ не по-русски русскими правилами не судим", () => {
  it("турецкий и корейский оригинал, корейское слово в русском тексте — замечаний нет", () => {
    const ko = "나는 열세 살이었고 어머니는 아이들을 가르치셨다.";
    expect(koExtraIssues("Babam kolhozda ekip başıydı, annem çocuklara ders verirdi.", ko)).toEqual([]);
    expect(koExtraIssues("어머니는 학교에서 가르치셨다.", ko)).toEqual([]);
    expect(koExtraIssues("Мы жили в большом доме.", ko).map((i) => i.rule)).toEqual(["age", "mother"]);
  });
});
