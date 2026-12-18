// [Л8c] Правила интервью на kk / ko / en / uk: родство и имя (A-07), «детей нет» (A-20), год словами (A-21), «да + нет»
// (A-14), отказ (A-13), пороги в словах (A-12). И сторожа: русские фразы эти правила не задевают — ru-путь как был.
import { describe, expect, it } from "vitest";
import { kinItemOther, koAnswerName, koKinNames } from "./lang-kin";
import { WORD_RATIO, textLang, wordsFor } from "./lang-words";
import { kinNames, personNamed } from "./multi";
import { resolveName } from "./names";
import { answerWords, detectSignal, wordCount } from "./policy";
import { childrenFrom, parseYear } from "./spine";

describe("A-07: родство и имя на kk / ko / en / uk", () => {
  it("kk: «Әкемнің аты Сан Ир», «Анамның есімі Күләш», атам, әжем", () => {
    expect(kinNames("Әкемнің аты Сан Ир, ол колхозда бригадир болды.")).toEqual({ R4: ["Сан Ир"] });
    expect(kinNames("Анамның есімі Күләш еді, ол мектепте сабақ берді.")).toEqual({ R3: ["Күләш"] });
    expect(kinNames("Атамның аты Ахмет, әжемнің аты Зейнеп болған.")).toEqual({ R5: ["Ахмет", "Зейнеп"] });
    expect(kinItemOther("аты")).toBeNull(); // «аты» — имя, не «ата»
    expect(kinItemOther("анау")).toBeNull(); // «тот», не «ана»
  });
  it("en: «My father's name was San Ir», «my mother, Anna»; места, месяцы, национальности — не имя", () => {
    expect(kinNames("My father's name was San Ir, he was a team leader.")).toEqual({ R4: ["San Ir"] });
    expect(kinNames("My father’s name was San Ir.")).toEqual({ R4: ["San Ir"] });
    expect(kinNames("Then my mother, Anna, came home.")).toEqual({ R3: ["Anna"] });
    expect(kinNames("My mother was born in Ushtobe in March.")).toEqual({});
    expect(kinNames("My father was a Soviet officer.")).toEqual({});
    expect(personNamed("I was born in Ushtobe. My mother taught children at school.")).toBe(false);
    expect(personNamed("My father's name was San Ir.")).toBe(true);
    expect(personNamed("Grandma was called Anna.")).toBe(true);
  });
  it("uk: «Батька звали Сан Ір», «мати — Ганна»", () => {
    expect(kinNames("Батька звали Сан Ір, він був бригадиром у колгоспі.")).toEqual({ R4: ["Сан Ір"] });
    expect(kinNames("Моя бабуся Ганна пекла хліб, а дідусь Іван працював у полі.")).toEqual({ R5: ["Ганна", "Іван"] });
  });
  it("ko: «아버지 이름은 산일이고», корё мар хангылем (오마니, 할아바이); без «이름은» — не имя", () => {
    expect(kinNames("아버지 이름은 산일이고 콜호스 작업반장이었다.")).toEqual({ R4: ["산일"] });
    expect(koKinNames("어머니 성함은 영희였어요. 할아바이 이름은 철수예요.")).toEqual({ R3: ["영희"], R5: ["철수"] });
    expect(koKinNames("오마니 이름은 순자이에요.")).toEqual({ R3: ["순자"] });
    expect(kinNames("아버지는 작업반장이었다. 어머니는 학교에서 아이들을 가르쳤다.")).toEqual({});
    expect(personNamed("아버지 이름은 산일이고")).toBe(true);
    expect(personNamed("어머니는 학교에서 아이들을 가르쳤다.")).toBe(false);
  });
  it("ru: русские фразы — прежним путём (родство kk / en / uk их не задевает)", () => {
    expect(kinNames("Отца звали Сан Ир, он был бригадиром.")).toEqual({ R4: ["Сан Ир"] });
    expect(kinNames("Дедушку звали Ли Мин Хо, а бабушку — Пак Сун Ок.")).toEqual({ R5: ["Ли Мин Хо", "Пак Сун Ок"] });
    for (const t of ["Апа Сауле пришла домой.", "Мама в Уштобе работала, а Ким Николай — в колхозе."]) expect(textLang(t)).toBe("ru");
  });
});

describe("A-20: «детей нет» на kk / ko / en / uk", () => {
  it.each([
    ["kk", "Біздің балаларымыз болған жоқ."],
    ["kk", "Бала көрмедік."],
    ["ko", "우리는 아이가 없었어요."],
    ["ko", "자식이 없어요."],
    ["en", "We never had children."],
    ["en", "I didn't have any kids."],
    ["uk", "Дітей у нас не було."],
    ["uk", "У мене немає дітей."],
  ])("%s: «%s» — none", (_l, t) => expect(childrenFrom(t, true)).toBe("none"));
  it("не про свою семью (вопрос не о детях) — не «детей нет»", () => {
    for (const t of ["There were no children in the village school.", "У селі дітей не було.", "연애가 없었어요."]) expect(childrenFrom(t, false), t).toBeNull();
  });
  it("рассказ о детях — не «детей нет»", () => {
    for (const t of ["We had three children.", "Біздің үш баламыз болды.", "우리는 아이가 셋이었어요.", "У нас було троє дітей."]) expect(childrenFrom(t, true), t).toBeNull();
  });
});

describe("A-21: год словами на kk / ko / en / uk", () => {
  it.each([
    ["Мен қырық бірінші жылы тудым.", 1941],
    ["Соғыс қырық бесінші жылы бітті.", 1945],
    ["Елуінші жылы көштік.", 1950],
    ["저는 사십일 년에 태어났어요.", 1941],
    ["천구백오십 년에 이사했어요.", 1950],
    ["I was born in forty-one.", 1941],
    ["We moved in nineteen fifty-three.", 1953],
    ["He came back in '45.", 1945],
    ["Я народилася в сорок першому році.", 1941],
    ["У п'ятдесятому ми переїхали.", 1950],
  ])("«%s» → %i", (t, y) => expect(parseYear(t)).toBe(y));
  it("возраст и срок — не год", () => {
    for (const t of ["Қырық жыл жұмыс істедім.", "사십 년 동안 일했어요.", "He worked there for forty years.", "In forty minutes we were home.", "У сорок років я вийшла на пенсію.", "She was forty-one."]) expect(parseYear(t), t).toBeNull();
  });
  it("ru — как было", () => {
    expect(parseYear("Я родилась в сорок первом году.")).toBe(1941);
    expect(parseYear("В сорок лет я вышла на пенсию.")).toBeNull();
  });
});

describe("A-14: «да» и «нет» в одном ответе на переспрос", () => {
  const ask = (guess: string) => ({ heard: guess, guess, kind: "place" }) as never;
  it("без названного слова догадка остаётся; названное с большой буквы — берётся", () => {
    expect(resolveName("Yes, there was no other town.", ask("Ushtobe"), { anyLetters: true })).toBe("Ushtobe");
    expect(resolveName("Да, там нет ошибки.", ask("Уштобе"), { anyLetters: true })).toBe("Уштобе");
    expect(resolveName("Иә, басқа жер жоқ.", ask("Үштөбе"), { anyLetters: true })).toBe("Үштөбе");
    expect(resolveName("Да, нет, Бастобе.", ask("Уштобе"), { anyLetters: true })).toBe("Бастобе");
    expect(resolveName("Нет, Бастобе.", ask("Уштобе"), { anyLetters: true })).toBe("Бастобе"); // как было
  });
});

describe("A-13: отказ", () => {
  it("uk «Про це не розповідатиму», «Наступне питання, будь ласка»; ru «Следующий вопрос»; kk «Келесі сұрақ»", () => {
    for (const t of ["Про це не розповідатиму.", "Не говоритиму про це.", "Наступне питання, будь ласка.", "Следующий вопрос, пожалуйста.", "Давайте следующий вопрос.", "Келесі сұрақ, өтінемін.", "Келесі сұрақ."]) {
      expect(detectSignal(t), t).toBe("refuses");
    }
  });
  it("рассказ — не отказ", () => {
    for (const t of ["Мама про це не розповідатиме нікому.", "Учитель задал следующий вопрос, и я растерялась.", "Келесі сұрақты мұғалім қойды."]) expect(detectSignal(t), t).toBeNull();
  });
});

describe("A-12: пороги в словах — коэффициент языка", () => {
  it("русский — коэффициент 1, слова как были", () => {
    expect(WORD_RATIO.ru).toBe(1);
    const t = "Мы жили дружно, много работали и всегда помогали соседям.";
    expect(answerWords(t)).toBe(wordCount(t));
  });
  it("kk / ko короче — слов больше, en длиннее — меньше; неизвестный язык — как есть", () => {
    expect(wordsFor(12, "kk")).toBe(15);
    expect(wordsFor(10, "ko")).toBe(15);
    expect(wordsFor(19, "en")).toBe(15);
    expect(wordsFor(15, "uk")).toBe(15);
    expect(wordsFor(15, null)).toBe(15);
    expect(wordsFor(15, "de")).toBe(15);
  });
  it("язык текста по буквам", () => {
    expect(textLang("Біз тату тұрдық.")).toBe("kk");
    expect(textLang("우리는 사이좋게 살았다.")).toBe("ko");
    expect(textLang("We got along well.")).toBe("en");
    expect(textLang("Ми жили дружно, і завжди допомагали.")).toBe("uk");
    expect(textLang("Мы жили дружно.")).toBe("ru");
    expect(textLang("Моя әже была строгой, и мы её слушались.")).toBe("ru"); // казахское слово в русской речи
  });
});

describe("[Л9a] #1428: ответ на «как звали маму?» по-корейски", () => {
  it("короткий ответ и «성함은 X» — имя; «не помню», длинный рассказ и не корейский текст — нет", () => {
    expect(koAnswerName("순옥이에요.")).toBe("순옥");
    expect(koAnswerName("김 순옥")).toBe("김순옥");
    expect(koAnswerName("어머니 성함은 김영희였어요.")).toBe("김영희");
    expect(koAnswerName("몰라요.")).toBeNull();
    expect(koAnswerName("기억이 안 나요.")).toBeNull();
    expect(koAnswerName("어머니는 학교에서 아이들을 가르쳤어요.")).toBeNull();
    expect(koAnswerName("Анна")).toBeNull();
  });
});
