// Л11b (#1439): проверки сказки на языке сказки — kk / en / uk / ko. Русская сказка — прежние проверки (tale-lang, plan, didactic).
import { describe, expect, it } from "vitest";
import { didacticOutsideMoral } from "./didactic";
import {
  didacticLang,
  dropFinaleLang,
  finaleIn,
  hangulNamesIn,
  hangulOf,
  hardIn,
  humanKind,
  knownWordsAny,
  langYearSpans,
  neutralizeChildNameLang,
  realWorldExtra,
} from "./lang-checks";
import { checkText, hardThemeIn, lifeNumbersIn, realWorldIn } from "./plan";

const stories = [{ title: "Детство", text_ru: "Мой брат Виктор работал в Уштобе тридцать пять лет. Сестра Анна пекла хлеб." }];

describe("Л11b · трудные темы и настоящий мир на языке сказки", () => {
  it("трудная тема названа прямо — на каждом языке; «죽» (каша) и «blood orange» не путаем с «죽었», а «кровать» — по-прежнему не кровь", () => {
    expect(hardIn("Then the war came to the valley.", "en")).toBe("war");
    expect(hardIn("Соғыс басталды.", "kk")).toBe("Соғыс");
    expect(hardIn("Үйдің қаны өте жылы болатын.", "kk")).toBeNull(); // идиома «қаны жылы» — уютный, не кровь (eval kk 18.12)
    expect(hardIn("Аяғынан қан ағып тұрды.", "kk")).toBe("қан ағ");
    expect(hardIn("Почалася війна.", "uk")).toBe("війн");
    expect(hardIn("할아버지가 죽었어요.", "ko")).toBe("죽었");
    expect(hardIn("아침에 죽을 먹었어요.", "ko")).toBeNull();
    expect(hardIn("A warm bed by the fire.", "en")).toBeNull();
    expect(hardThemeIn("Он лёг на кровать.", "ru")).toBeNull();
    expect(hardThemeIn("Пришла война.", "ru")).toBe("войн");
  });

  it("настоящие места и народы — на языке сказки; русская сказка — как раньше", () => {
    expect(realWorldIn("They sailed to Siberia.", "en")).toBe("Siberia");
    expect(realWorldIn("Олар Қазақстанға келді.", "kk")).toBe("Қазақстан");
    expect(realWorldIn("Вони приїхали до Сибіру.", "uk")).toBe("Сибір");
    expect(realWorldIn("그들은 시베리아로 갔어요.", "ko")).toBe("시베리아");
    expect(realWorldIn("Они поплыли к далёкому берегу.", "ru")).toBeNull();
    expect(realWorldExtra("A wide steppe and a far shore.", "en")).toBeNull();
  });

  it("герой-человек в поле kind на языке сказки", () => {
    expect(humanKind("a little boy", "en")).toBe(true);
    expect(humanKind("hedgehog", "en")).toBe(false);
    expect(humanKind("кішкентай қыз бала", "kk")).toBe(true);
    expect(humanKind("їжачок", "uk")).toBe(false);
    expect(humanKind("소년", "ko")).toBe(true);
    expect(humanKind("고슴도치", "ko")).toBe(false);
  });
});

describe("Л11b · сроки словами и маски", () => {
  it("kk / uk — сроки словами; маски (қыс, зими, winters, 겨울) — только если число есть в историях", () => {
    expect(langYearSpans("Отыз бес жыл өтті.", "kk")).toEqual([{ n: 35, phrase: "отыз бес жыл", mask: false }]);
    expect(langYearSpans("Минуло тридцять п’ять років.", "uk")[0]).toMatchObject({ n: 35, mask: false });
    const life = new Set([35]);
    expect(lifeNumbersIn("Отыз бес қыс өтті.", life, "kk")).toEqual(["отыз бес қыс"]);
    expect(lifeNumbersIn("Жеті қыс өтті.", life, "kk")).toEqual([]); // сказочное «семь зим» — не число из жизни
    expect(lifeNumbersIn("Thirty-five winters passed.", life, "en")).toEqual(["thirty-five winters"]);
    expect(lifeNumbersIn("서른다섯 해가 지났어요.", new Set(), "ko")).toEqual(["서른다섯 해"]);
  });
});

describe("Л11b · имена хангылем", () => {
  it("русское имя → хангыль по правилам 외래어 표기법 (упрощённо), фамилии корё сарам — по таблице", () => {
    expect(["Виктор", "Анна", "Николай", "Владимир", "Елена", "Дмитрий", "Цой"].map(hangulOf)).toEqual(["빅토르", "안나", "니콜라이", "블라디미르", "옐레나", "드미트리", "최"]);
    expect(hangulOf("Harold")).toBeNull();
  });

  it("имя из истории в корейской сказке ловит checkText; имя героя — нет", () => {
    expect(hangulNamesIn("빅토르는 숲으로 갔어요.", ["Виктор"])).toEqual(["빅토르"]);
    expect(hangulNamesIn("작은 고슴도치가 웃었어요.", ["Виктор", "Анна"])).toEqual([]);
    const v = checkText(["빅토르는 숲으로 갔어요.", "고슴도치가 웃었어요."], { stories, heroes: [{ name: "고슴도치" }], lang: "ko" });
    expect(v.filter((x) => x.code === "real").map((x) => x.page)).toEqual([1]);
  });
});

describe("Л11b · финал, назидания, выдуманное имя", () => {
  it("финал «это твоя бабушка» узнаётся и снимается на языке сказки", () => {
    expect(finaleIn("And that little hedgehog was your grandma.", "en")).toBe(true);
    expect(finaleIn("Ал кішкентай кірпі — сенің әжең.", "kk")).toBe(true);
    expect(finaleIn("А той їжачок — твоя бабуся.", "uk")).toBe(true);
    expect(finaleIn("그 작은 고슴도치가 바로 너의 할머니란다.", "ko")).toBe(true);
    expect(finaleIn("The hedgehog smiled at the stars.", "en")).toBe(false);
    expect(dropFinaleLang("The hedgehog smiled at the stars. And that little hedgehog was your grandma.", "en")).toBe("The hedgehog smiled at the stars.");
    expect(dropFinaleLang("That hedgehog was your grandma.", "en")).toBe("That hedgehog was your grandma."); // пустой страницы не остаётся
  });

  it("назидательные обороты вне страницы морали; пожелание внукам — не вывод", () => {
    expect(didacticLang("The hedgehog realized that friendship is the most important thing.", "en")).toBe(true);
    expect(didacticLang("May your home always be warm.", "en")).toBe(false);
    expect(didacticLang("Ең бастысы — бірлік.", "kk")).toBe(true);
    expect(didacticLang("진정한 친구는 언제나 곁에 있어요.", "ko")).toBe(true);
    const pages = ["True friends always help.", "The fox ran.", "Kindness always wins.", "Moral page: kindness wins.", "The end."];
    expect(didacticOutsideMoral(pages, "en").map((p) => p.page)).toEqual([1, 3]);
    expect(didacticOutsideMoral(pages)).toEqual([]); // русские шаблоны английский текст не трогают — как раньше
  });

  it("выдуманное имя ребёнка → нейтральное обращение на языке сказки; имена из историй и героев — не трогаем", () => {
    const known = knownWordsAny("Bramble", "Виктор");
    expect(neutralizeChildNameLang("Listen, Alice, the stars are shining. Dear Bramble, sleep.", known, "en")).toBe("Listen, little one, the stars are shining. Dear Bramble, sleep.");
    expect(neutralizeChildNameLang("Қымбатты Алия, ұйықта.", known, "kk")).toBe("Қарағым, ұйықта.");
    expect(neutralizeChildNameLang("민지야, 별이 빛나.", new Set(), "ko")).toBe("얘야, 별이 빛나.");
    expect(neutralizeChildNameLang("그래야, 별이 빛나.", new Set(), "ko")).toBe("그래야, 별이 빛나.");
  });
});

describe("ТР3 · сказка по-турецки", () => {
  it("трудные темы, настоящий мир (İstanbul) и герой-человек — по-турецки", () => {
    expect(hardIn("Sonra savaş başladı.", "tr")).toBe("savaş");
    expect(hardIn("Kirpi sıcak yatağında uyudu.", "tr")).toBeNull();
    expect(realWorldIn("Kuşlar İstanbul'a uçtu.", "tr")).toBe("İstanbul");
    expect(realWorldIn("Geniş bozkırda bir kirpi yaşarmış.", "tr")).toBeNull();
    expect(humanKind("küçük bir kız", "tr")).toBe(true);
    expect(humanKind("kirpi", "tr")).toBe(false);
  });

  it("сроки словами: «otuz beş yıl», «on yedi yaşında»; маска «kırk kış» — только если число есть в историях", () => {
    expect(langYearSpans("Otuz beş yıl geçti.", "tr")).toEqual([{ n: 35, phrase: "otuz beş yıl", mask: false }]);
    expect(langYearSpans("On yedi yaşındaydı.", "tr")[0]).toMatchObject({ n: 17, mask: false });
    expect(langYearSpans("KIRK KIŞ geçti.", "tr")).toEqual([{ n: 40, phrase: "kırk kış", mask: true }]); // регистр по-турецки
    expect(lifeNumbersIn("Kırk kış geçti.", new Set([40]), "tr")).toEqual(["kırk kış"]);
    expect(lifeNumbersIn("Yedi kış geçti.", new Set([35]), "tr")).toEqual([]); // сказочное «семь зим» — не число из жизни
    expect(lifeNumbersIn("Kırk kış geçti.", new Set([35]), "tr")).toEqual([]);
    expect(lifeNumbersIn("Otuz beş yıl bekledi. Sonra 35 yıl daha.", new Set(), "tr").sort()).toEqual(["35 yıl", "otuz beş yıl"]);
  });

  it("финал, назидание и выдуманное имя — по-турецки", () => {
    expect(finaleIn("Ve o küçük kirpi senin babaannendi.", "tr")).toBe(true);
    expect(finaleIn("Kirpi yıldızlara gülümsedi.", "tr")).toBe(false);
    expect(finaleIn("Bu küçük kız senin ninen.", "tr")).toBe(true);
    expect(finaleIn("O küçük oğlan sizin deden oldu.", "tr")).toBe(true);
    expect(dropFinaleLang("Kirpi yıldızlara gülümsedi. Bu küçük kız senin ninen.", "tr")).toBe("Kirpi yıldızlara gülümsedi.");
    expect(didacticLang("Gerçek dostluk her şeyden değerlidir.", "tr")).toBe(true);
    expect(didacticLang("Eviniz hep sıcak olsun.", "tr")).toBe(false);
    const known = knownWordsAny("İnci", "Ayşe");
    expect(neutralizeChildNameLang("Sevgili Zeynep, uyu artık.", known, "tr")).toBe("Yavrum, uyu artık.");
    expect(neutralizeChildNameLang("Sevgili İnci, uyu artık.", known, "tr")).toBe("Sevgili İnci, uyu artık.");
  });
});

