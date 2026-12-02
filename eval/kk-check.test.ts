import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import translateKk from "@/fixtures/ai/translate.kk.json";
import editFixture from "@/fixtures/ai/edit.json";
import { backTranslateKk, checkKk, correctedYearsRu, kkFlagRows, kkTotals, lostYearsBack, type KkItem } from "./kk-check";
import { parseBookLangs } from "./sim/persona";

const good: KkItem = {
  id: "ch1",
  label: "Кукси у печки",
  text_ru: editFixture.text_ru,
  text_kk: translateKk.text,
  title_kk: translateKk.title,
  quote_kk: translateKk.quote,
  names: ["Уштобе"],
};
const rules = (i: Partial<KkItem>) => checkKk({ ...good, ...i }).map((f) => f.rule);

describe("kk-check (#231): правила без ИИ", () => {
  it("хороший перевод (фикстура заглушки) — без флажков", () => {
    expect(checkKk(good)).toEqual([]);
  });

  it("нет казахских букв / много русских слов → 🔴", () => {
    const f = checkKk({ ...good, text_kk: "Я родился в 1940 году в Уштобе. Отец работал в колхозе, и мы сажали рис, когда было тепло." });
    expect(f.map((x) => x.rule)).toEqual(expect.arrayContaining(["letters", "russian"]));
    expect(kkTotals(f).major).toBeGreaterThanOrEqual(2);
  });

  it("одно русское слово, вариант «не:» из глоссария, «сен» → 🟡", () => {
    expect(rules({ text_kk: `${translateKk.text} Мама келді.` })).toEqual(expect.arrayContaining(["russian", "glossary:variant"]));
    expect(rules({ text_kk: `${translateKk.text} Біз аулда тұрдық.` })).toContain("glossary:variant");
    expect(rules({ text_kk: `${translateKk.text} Сен білесің бе?` })).toContain("style:sen");
    // казахские «не», «он», «мен» — не русские слова
    expect(rules({ text_kk: `${translateKk.text} Не істейміз? Он бала мен әжем.` })).not.toContain("russian");
  });

  it("годы: цифрами как в оригинале; лишний год — 🔴", () => {
    expect(rules({ text_kk: translateKk.text.replace("1940", "қырқыншы") })).toContain("years");
    expect(rules({ text_kk: `${translateKk.text} 1950 жылы.` })).toContain("years");
  });

  it("#567: обратный перевод главы — год засчитываем и словами (asSaid); у историй — только цифрами, как было", () => {
    const ru = "В 1975 году мы поженились, а в сорок третьем отец ушёл на фронт.";
    const back = "В семьдесят пятом году мы поженились, а в сорок третьем отец ушёл на фронт.";
    expect(lostYearsBack(ru, back)).toEqual([1975, 1943]);
    expect(lostYearsBack(ru, back, true)).toEqual([]);
    expect(lostYearsBack(ru, "Мы поженились, отец ушёл на фронт.", true)).toEqual([1975, 1943]);
  });

  it("решение 02.12 (#567): yearsAsSaid — цифрами только годы, которые в оригинале цифрами", () => {
    const text_ru = `${editFixture.text_ru} В сорок третьем отец ушёл на фронт.`;
    const text_kk = `${translateKk.text} Қырық үшінші жылы әкем майданға кетті.`;
    const yearRules = (o: { yearsAsSaid?: boolean }, kk = text_kk) => checkKk({ ...good, text_ru, text_kk: kk }, undefined, o).filter((f) => f.rule === "years");
    expect(yearRules({})).toHaveLength(1); // без опции (истории) — как было: 1943 не цифрами
    expect(yearRules({ yearsAsSaid: true })).toEqual([]); // словами в оригинале — словами в переводе
    // год цифрами в оригинале и словами в переводе — по-прежнему major
    expect(yearRules({ yearsAsSaid: true }, text_kk.replace("1940", "қырқыншы"))).toHaveLength(1);
    // год цифрами в переводе, которого нет в оригинале, — major и с опцией
    expect(yearRules({ yearsAsSaid: true }, `${text_kk} 1950 жылы.`).map((f) => f.kk)).toEqual(["1950"]);
  });

  it("имя пропало, хангыль, цитата не из текста", () => {
    expect(rules({ text_kk: translateKk.text.replace("Үштөбеде", "ауылда") })).toContain("names");
    expect(rules({ text_kk: `${translateKk.text} 우슈토베` })).toContain("hangul");
    expect(rules({ quote_kk: "Басқа сөз." })).toContain("quote");
  });

  it("#298: латиница и из двух букв («da»), к внукам «сендер» и «сіздер» в одном абзаце — флажки", () => {
    expect(rules({ text_kk: `${translateKk.text} Машинада da емес.` })).toContain("latin");
    expect(rules({ text_kk: `${translateKk.text}\nБалаларым, бірге болыңдар, бір-біріңізге қамқор болыңыздар.` })).toContain("style:grandkids");
    expect(rules({ text_kk: `${translateKk.text}\nБалаларым, бірге болыңдар, бір-біріңе қамқор болыңдар.` })).not.toContain("style:grandkids");
  });

  it("обратный перевод kk → ru (mock): год на месте — без флажков; модель и текст записаны", async () => {
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const r = await backTranslateKk(ai, [{ ...good, text_ru: "Я родилась в 1931 году." }]);
    expect(r.back[0]).toMatchObject({ id: "ch1", provider: "mock" });
    expect(r.flags).toEqual([]);
    const lost = await backTranslateKk(ai, [{ ...good, text_ru: "Я родилась в 1929 году." }]);
    expect(lost.flags.map((f) => f.rule)).toEqual(["back:years"]);
  });

  it("#376 родство: «әже…» без бабушки в оригинале — 🔴 kinship; бабушка в оригинале — без флажка", () => {
    const f = checkKk({ ...good, text_ru: `${editFixture.text_ru} Апам нам пекла лепёшки.`, text_kk: `${translateKk.text} Әжем бізге нан пісірді.` });
    expect(f.find((x) => x.rule === "kinship")).toMatchObject({ severity: "major", kk: expect.stringContaining("Әжем") });
    expect(rules({ text_ru: `${editFixture.text_ru} Бабушка пекла лепёшки.`, text_kk: `${translateKk.text} Әжем бізге нан пісірді.` })).not.toContain("kinship");
    expect(rules({ text_ru: `${editFixture.text_ru} Апам нам пекла лепёшки.`, text_kk: `${translateKk.text} Апам бізге нан пісірді.` })).not.toContain("kinship");
  });

  it("#377 оговорка рассказчика с годом: исправленный год — 🟡 years:slip, не 🔴", () => {
    const slip = "Родился я в сорок... ой, погодите, в сорок восьмом, нет, в сорок седьмом году.";
    expect([...correctedYearsRu(slip)]).toEqual([[1948, 1947]]);
    expect([...correctedYearsRu("В 1948-м — вернее, в 1947-м переехали.")]).toEqual([[1948, 1947]]);
    // год встречается ещё раз вне оговорки — это факт, не оговорка
    expect(correctedYearsRu("В сорок восьмом, нет, в сорок седьмом году родился. А в сорок восьмом году пошёл брат.").size).toBe(0);
    expect(correctedYearsRu("Нет, денег не было. В тридцать седьмом году нас привезли.").size).toBe(0);

    const text_ru = "Родился я в сорок первом, нет, в сороковом году в Уштобе.";
    const f = checkKk({ ...good, text_ru, text_kk: `${translateKk.text} Қырық бірінші, жоқ, қырқыншы жылы.` });
    expect(f.find((x) => x.rule === "years:slip")).toMatchObject({ kk: "1941", severity: "minor" });
    expect(f.filter((x) => x.rule === "years")).toEqual([]);
    // года, на который поправился рассказчик, в переводе нет — ошибка как раньше
    expect(rules({ text_ru, text_kk: translateKk.text.replace("1940", "қырқыншы") })).toContain("years");
  });

  it("#377 обратный перевод: исправленный год не считается потерянным, если исправление на месте", async () => {
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const ok = await backTranslateKk(ai, [{ ...good, text_ru: "Я родилась в 1929-м, нет, в 1931 году." }]);
    expect(ok.flags).toEqual([]);
    const lost = await backTranslateKk(ai, [{ ...good, text_ru: "Я родилась в 1931-м, нет, в 1929 году." }]);
    expect(lost.flags.map((f) => f.rule)).toEqual(["back:years"]);
  });

  it("таблица флажков: сначала 🔴, лимит", () => {
    const rows = kkFlagRows(checkKk({ ...good, text_kk: "Мама и папа были в школе." }).map((flag) => ({ persona: "serik", flag })), 1);
    expect(rows[2]).toMatch(/🔴/);
    expect(rows.at(-1)).toMatch(/ещё/);
    expect(kkFlagRows([])[0]).toMatch(/не оценка носителя/);
  });
});

describe("eval-персонажи: языки книги из строки «книга:»", () => {
  it("kk,ru; «ru или ru,kk» → ru,kk; ru; нет строки — undefined", () => {
    expect(parseBookLangs("- Язык рассказа: `kk` · книга: `kk,ru` · пакеты: `general`")).toEqual(["kk", "ru"]);
    expect(parseBookLangs("· книга: `ru` или `ru,kk` · пакеты")).toEqual(["ru", "kk"]);
    expect(parseBookLangs("· книга: `ru` · пакеты")).toEqual(["ru"]);
    expect(parseBookLangs("# Ким")).toBeUndefined();
  });
});
