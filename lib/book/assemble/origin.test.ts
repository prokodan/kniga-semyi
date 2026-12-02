import { describe, expect, it } from "vitest";
import { chapterOrigin, isKazakhText, kazakhShare, originalText } from "./origin";

const KK = "Мен 1931 жылы Жуалы ауданындағы ауылда дүниеге келдім. Әкем Әбен колхозда малшы болды, апам Бибігүл текемет пен сырмақ тоқитын. Нағашы атам Тұрар ақын еді, тойларда ән салатын.";
const RU_MIXED = "Көке мой шофёром работал, апа в колхозе. Родилась я в 1949 году в Үштөбе. Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять жеті ата, как стих.";
const RU = "Родился я в 1952 году в Кызылорде. Отец работал трактористом в колхозе, мама растила нас пятерых. Жили бедно, но дружно.";

describe("#495: язык оригинала главы", () => {
  it("казахский рассказ узнаём, русский со вставками и русский — нет", () => {
    expect(kazakhShare(KK)).toBeGreaterThan(0.45);
    expect(kazakhShare(RU_MIXED)).toBeLessThan(0.3);
    expect(kazakhShare(RU)).toBeLessThan(0.05);
    expect(isKazakhText(KK)).toBe(true);
    expect(isKazakhText(RU_MIXED)).toBe(false);
    expect(isKazakhText("Иә, балам.")).toBe(false);
  });

  it("глава — по словам рассказчика в разделе", () => {
    expect(chapterOrigin([{ answers: [KK] }, { answers: ["Тіліңді, діліңді ұмытпа, балам. Жеті атаңды біл."] }])).toBe("kk");
    expect(chapterOrigin([{ answers: [RU_MIXED] }, { answers: [RU] }])).toBe("ru");
    expect(chapterOrigin([])).toBe("ru");
  });

  it("книга ru,kk с рассказом по-русски — как сейчас: текст истории — text_ru", () => {
    expect(originalText({ answers: [RU_MIXED], textRu: "Отредактировано. " + RU_MIXED }, "ru")).toEqual({ text: "Отредактировано. " + RU_MIXED, lang: "ru" });
  });

  it("казахская глава: готовый казахский текст → он; text_ru по-казахски → он; иначе — слова рассказчика", () => {
    const translated = "Я родилась в 1931 году в ауле Жуалинского района. Отец Әбен был пастухом в колхозе.";
    expect(originalText({ answers: [KK], textRu: translated, textKk: KK }, "kk")).toEqual({ text: KK, lang: "kk" });
    expect(originalText({ answers: ["э-э " + KK], textRu: KK }, "kk")).toEqual({ text: KK, lang: "kk" });
    const said = originalText({ answers: [KK, "Жуалыда, балам. Сол ауылда өстім, мектепке сонда бардым."], textRu: translated }, "kk");
    expect(said.lang).toBe("kk");
    expect(said.text).toBe(`${KK}\n\nЖуалыда, балам. Сол ауылда өстім, мектепке сонда бардым.`);
  });

  it("история раздела, рассказанная по-русски, в казахской главе остаётся русской", () => {
    expect(originalText({ answers: [RU], textRu: RU }, "kk")).toEqual({ text: RU, lang: "ru" });
  });
});
