// [Л7-аудит] Краевые случаи языков (п. 4 задания): каждый проверен тестом на коде продукта. Известные провалы — it.fails
// со ссылкой на issue находки; то, что тестом в mock не проверить, — it.todo с причиной.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { detectOrigin } from "@/lib/book/assemble/origin";
import { genderFromAnswers } from "@/lib/book/narrator";
import { byAlphabet } from "@/lib/book/level/alphabet";
import { titleIn } from "@/lib/book/pdf/title";
import { josa } from "@/lib/i18n/ko-josa";
import { resolveName } from "@/lib/interview/names";
import { answerWords, wordCount } from "@/lib/interview/policy";
import { childrenFrom, parseYear } from "@/lib/interview/spine";
import { suggestBookTitle } from "@/lib/interview/start-title";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { ISSUES, SAMPLES, STORY_LANGS, looksRussian, type StoryLang } from "./dims";
import { run } from "./pipeline";

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

const origin = (text: string, spoken: readonly string[] | null) => detectOrigin([{ answers: [text] }], { spokenLangs: spoken, known: ALL_BOOK_LANGS });

describe("смешанная речь ru + kk в одном ответе", () => {
  const MIXED =
    "Мен 1941 жылы Уштобеде тудым, а потом мы переехали в Алма-Ату, там я пошла в школу. Әкем колхозда жұмыс істеді, мама работала в больнице, жили мы хорошо, дружно.";
  it("язык оригинала — по большинству слов: русских больше → история по-русски (казахские слова остаются в тексте)", () => {
    expect(origin(MIXED, ["ru", "kk"])).toBe("ru");
  });
  it("казахских слов больше → история на казахском", () => {
    expect(origin(`${SAMPLES.kk.text} Потом переехали в город.`, ["ru", "kk"])).toBe("kk");
  });
  it("история из смешанного ответа проходит конвейер: текст есть на каждом языке книги, год цел", async () => {
    const r = await run({ told: "ru", langs: ["ru", "kk"], any: true, transcript: MIXED, spoken: ["ru", "kk"] });
    expect(r.status).toBe("ready");
    expect(r.textIn("ru")).toContain("1941");
    expect(r.textIn("kk")).toBeTruthy();
  });
});

describe("пустой или очень короткий ответ", () => {
  const SHORT: Record<Exclude<StoryLang, "ru">, string> = {
    kk: "Мен Үштөбеде тудым, әкем бригадир болды.",
    ko: "나는 우슈토베에서 태어났어요. 아버지는 작업반장이었어요.",
    en: "I was born in Ushtobe. My father was a foreman.",
    uk: "Я народилася в Уштобе. Батько був бригадиром.",
    tr: "Uştobe'de doğdum, babam ekip başıydı.",
  };
  for (const [lang, text] of Object.entries(SHORT) as [Exclude<StoryLang, "ru">, string][]) {
    it(`${lang}: короткий ответ (${wordCount(text)} слов) остаётся на языке рассказа, а не уходит русскому редактору · ${ISSUES.A09}`, () => {
      expect(origin(text, [lang === "ko" ? "koryo" : lang])).toBe(lang);
    });
  }
});

describe("ответ на другом языке, чем выбран", () => {
  it("казахский ответ при выборе «По-русски» — распознаётся как казахский (kk меряется всегда)", () => {
    expect(origin(SAMPLES.kk.text, ["ru"])).toBe("kk");
  });
  it(`английский ответ при выборе «По-казахски», украинский — при «По-русски»: язык ответа распознан · ${ISSUES.A09}`, () => {
    expect(origin(SAMPLES.en.text, ["kk"])).toBe("en");
    expect(origin(SAMPLES.uk.text, ["ru"])).toBe("uk");
  });
  it(`корейский ответ (хангыль) рассказчика с рассказом на корё мар — корейский · ${ISSUES.A09}`, () => {
    expect(origin(SAMPLES.ko.text, ["koryo"])).toBe("ko");
  });
  it("без сведений о языке рассказа меряются все языки — корейский виден", () => {
    expect(origin(SAMPLES.ko.text, null)).toBe("ko");
  });
  it("ТР4: турецкий ответ при «По-русски» / «По-казахски» и без сведений — турецкий; английский при «Türkçe» — английский", () => {
    for (const spoken of [["ru"], ["kk"], null]) expect(origin(SAMPLES.tr.text, spoken), String(spoken)).toBe("tr");
    expect(origin(SAMPLES.en.text, ["tr"])).toBe("en");
  });
});

describe("смена языка рассказа между главами", () => {
  it("первая история по-русски, вторая по-казахски, книга kk | ru: у каждой свой оригинал и оба языка книги", async () => {
    const first = await run({ told: "ru", langs: ["kk", "ru"], any: true });
    const second = await run({ told: "kk", langs: ["kk", "ru"], any: true });
    expect([first.original, second.original]).toEqual(["ru", "kk"]);
    for (const r of [first, second]) for (const l of ["kk", "ru"] as BookLang[]) expect(r.textIn(l)).toBeTruthy();
  });
});

describe("язык рассказа не входит в языки книги (kk → только en)", () => {
  it("оригинал хранится по-казахски, в книге — один перевод kk → en, русского нет нигде", async () => {
    const r = await run({ told: "kk", langs: ["en"], any: true });
    expect(r.original).toBe("kk");
    expect(r.calls.filter((c) => c.step === "translate")).toEqual([{ step: "translate", from: "kk", to: "en" }]);
    expect(r.textIn("en")).toContain("1941");
    expect(r.textIn("ru")).toBeNull();
    expect([r.s.text_ru, r.s.text_ko]).toEqual([null, null]);
  });
});

describe("ТР4: язык рассказа не входит в языки книги (kk → только tr)", () => {
  it("оригинал хранится по-казахски, в книге — один перевод kk → tr, русского нет нигде", async () => {
    const r = await run({ told: "kk", langs: ["tr"], any: true });
    expect(r.original).toBe("kk");
    expect(r.calls.filter((c) => c.step === "translate")).toEqual([{ step: "translate", from: "kk", to: "tr" }]);
    expect(r.textIn("tr")).toContain("1941");
    expect(r.textIn("ru")).toBeNull();
    expect([r.s.text_ru, r.s.text_ko]).toEqual([null, null]);
  });
});

describe("имена с частицами и аффиксами в заголовках", () => {
  it("заголовок-шаблон «Книга семьи: <имя>» переводится на язык книги", () => {
    expect(titleIn("Книга семьи: Анна Ким", "kk", [])).toBe("Отбасы кітабы: Анна Ким");
    expect(titleIn("Книга семьи: Анна Ким", "en", [])).toBe("Family Book: Анна Ким");
    expect(titleIn("Наша история", "en", [])).toBe("Наша история"); // свой заголовок семьи не трогаем
    expect(titleIn("Книга семьи: Анна Ким", "tr", [])).toBe("Aile Kitabı: Анна Ким"); // ТР4
  });
  it(`заголовок по умолчанию с /start на языке книги — без русской падежной формы и без «— книга семьи» · ${ISSUES.A06}`, () => {
    // /start с русским интерфейсом предлагает «Книга семьи Ахметовых» / «Harold Smith — книга семьи»
    const kk = titleIn(suggestBookTitle("Айгүл Ахметова"), "kk", []);
    expect(kk).not.toContain("Ахметовых"); // родительный падеж множественного числа — русская грамматика
    const en = titleIn(suggestBookTitle("Harold Smith"), "en", []);
    expect(looksRussian(en, "en") || /[а-яё]/i.test(en)).toBe(false);
    // ТР4: на турецком — тоже без русских слов (фамилия — латиницей)
    for (const name of ["Harold Smith", "Айгүл Ахметова"]) {
      const tr = titleIn(suggestBookTitle(name), "tr", []);
      expect(looksRussian(tr, "tr") || /[а-яё]/i.test(tr), tr).toBe(false);
    }
  });
  it("корейские частицы после имени — по последнему слогу (받침), в том числе у имени кириллицей и латиницей", () => {
    expect(josa("산일", "은")).toBe("산일은");
    expect(josa("영희", "은")).toBe("영희는");
    expect(josa("산일", "이")).toBe("산일이");
    expect(josa("영희", "이")).toBe("영희가");
    for (const name of ["Анна", "Harold", "Сан Ир"]) expect(josa(name, "은")).toMatch(/^.+(은|는|\(은\)는|은\(는\))$/u);
  });
});

describe("одинаковые имена у двух родственников", () => {
  it.todo("дед и внук с одним именем в словаре семьи на kk / ko / en / uk — в mock не проверить без сценария словаря; по-русски ведётся в #789 и #1088");
});

describe("число словами (год) в речи на шести языках", () => {
  it("год цифрами распознаётся в любом языке", () => {
    for (const l of STORY_LANGS) expect(parseYear(SAMPLES[l].text)).toBe(1941);
  });
  it("год словами по-русски — распознаётся", () => {
    expect(parseYear("Я родилась в сорок первом году в Уштобе.")).toBe(1941);
  });
  const WORDS: Record<Exclude<StoryLang, "ru">, string> = {
    kk: "Мен қырық бірінші жылы тудым.",
    ko: "저는 사십일 년에 태어났어요.",
    en: "I was born in forty-one.",
    uk: "Я народилася в сорок першому році.",
    tr: "Kırk birinde doğdum.",
  };
  // A-21 (#1411) исправлена в Л8c: числительные kk / ko / en / uk (lib/interview/lang-years.ts)
  for (const [lang, text] of Object.entries(WORDS)) {
    it(`${lang}: год словами распознаётся («${text}») · ${ISSUES.A21}`, () => expect(parseYear(text)).toBe(1941));
  }
});

describe("семья без детей и без внуков", () => {
  const NONE: Record<StoryLang, string> = {
    ru: "Детей у нас не было.",
    kk: "Біздің балаларымыз болған жоқ.",
    ko: "우리는 아이가 없었어요.",
    en: "We never had children.",
    uk: "Дітей у нас не було.",
    tr: "Bizim çocuğumuz olmadı.",
  };
  it("ru: «детей не было» — движок запоминает и не задаёт вопросы о детях", () => expect(childrenFrom(NONE.ru, true)).toBe("none"));
  // A-20 (#1410) исправлена в Л8c: «детей нет» на kk / ko / en / uk (lib/interview/lang-children.ts)
  for (const lang of STORY_LANGS.filter((l) => l !== "ru")) {
    it(`${lang}: «${NONE[lang]}» — то же самое · ${ISSUES.A20}`, () => expect(childrenFrom(NONE[lang], true)).toBe("none"));
  }
});

describe("рассказчик-мужчина / женщина", () => {
  it("ru: род по глаголам прошедшего времени", () => {
    expect(genderFromAnswers(["Я родилась в Уштобе и выросла там."])).toBe("f");
    expect(genderFromAnswers(["Я родился в Уштобе и вырос там."])).toBe("m");
  });
  // Л9a (#1387, A-16): украинские глаголы — свои окончания (-ла / -лася, -в / -вся)
  it("uk: род по глаголам («народилася» / «народився») — как в русском · #1387", () => {
    expect(genderFromAnswers(["Я народилася в Уштобе і виросла там."])).toBe("f");
    expect(genderFromAnswers(["Я народився в Уштобе і виріс там."])).toBe("m");
    expect(genderFromAnswers(["Потім я працювала в школі, я навчалася в Алмати."])).toBe("f");
    expect(genderFromAnswers(["Потім я працював у колгоспі, я навчався в Алмати."])).toBe("m");
    expect(genderFromAnswers(["Мені було п'ять років, я жила у Львові."])).toBe(null); // один признак — мало
  });
  it("kk / ko / en: глагол рода не несёт — по обычной речи пол не определяется (не дефект)", () => {
    for (const t of ["Мен Үштөбеде тудым.", "나는 우슈토베에서 태어났다.", "I was born in Ushtobe."]) expect(genderFromAnswers([t])).toBeNull();
  });
  it("ko / en: только явные слова о себе — «I was a little girl», «딸로 태어났어요» · #1387", () => {
    expect(genderFromAnswers(["When I was a little girl we lived in Ushtobe."])).toBe("f");
    expect(genderFromAnswers(["As a boy I helped my father on the farm."])).toBe("m");
    expect(genderFromAnswers(["저는 1941년에 딸로 태어났어요."])).toBe("f");
    expect(genderFromAnswers(["저는 집안의 아들로 태어났어요."])).toBe("m");
    expect(genderFromAnswers(["My daughter was born in 1970."])).toBeNull(); // о дочери, не о себе
  });
});

describe("«да» и «нет» в одном ответе на переспрос", () => {
  const ask = (heard: string) => ({ heard, guess: heard, kind: "place" }) as never;
  it(`догадка остаётся, а не заменяется случайным словом · ${ISSUES.A14}`, () => {
    expect(resolveName("Yes, there was no other town.", ask("Ushtobe"), { anyLetters: true })).toBe("Ushtobe");
    expect(resolveName("Да, там нет ошибки.", ask("Уштобе"), { anyLetters: true })).toBe("Уштобе");
  });
});

describe("пороги в словах", () => {
  it("один и тот же рассказ — разное число слов: ru 29, uk 28, kk 23, ko 19, en 37", () => {
    expect(STORY_LANGS.map((l) => [l, wordCount(SAMPLES[l].text)])).toEqual([["ru", 29], ["kk", 23], ["ko", 19], ["en", 37], ["uk", 28], ["tr", 23]]);
  });
  // A-12 (#1404) исправлена в Л8c: пороги сравниваются со словами в «русских словах» — answerWords (коэффициент языка,
  // lib/interview/lang-words.ts). Сырые слова по-прежнему разные (тест выше) — сравниваем то, с чем сравнивает движок.
  it(`пороги «короткий ответ» и «длинный рассказ» одинаково строги на шести языках (разброс длины ≤ 15 %) · ${ISSUES.A12}`, () => {
    const n = STORY_LANGS.map((l) => answerWords(SAMPLES[l].text));
    expect(Math.max(...n) / Math.min(...n)).toBeLessThanOrEqual(1.15);
    expect(answerWords(SAMPLES.ru.text)).toBe(wordCount(SAMPLES.ru.text)); // русский — как было
  });
});

describe("сортировка по алфавиту языка книги", () => {
  const words = ["іні", "ыдыс", "әже", "ата", "қымыз", "көже", "ұл", "үй", "өрік", "нан"];
  const sorted = (locale: string) => [...words].sort((a, b) => a.localeCompare(b, locale));
  // Л8b: тест сравнивал две локали между собой (не код) и позеленеть не мог; теперь — компаратор, которым сортирует код
  // (byAlphabet: слова семьи, уровень книги, «предки» древа) с основным языком книги
  it(`казахские слова семьи: порядок кода в книге kk — по казахскому алфавиту (і, ұ, ү) · ${ISSUES.A15}`, () => {
    expect([...words].sort(byAlphabet("kk"))).toEqual(sorted("kk"));
    expect([...words].sort(byAlphabet("kk"))).not.toEqual(sorted("ru"));
    expect([...words].sort(byAlphabet("ru"))).toEqual(sorted("ru")); // русская книга — как раньше
  });
  it("украинский и корейский: порядок с локалью ru совпадает с порядком своего языка", () => {
    const uk = ["їжак", "ігор", "йод", "єнот", "ель", "ґанок", "гай", "дім", "яма", "щука"];
    expect([...uk].sort((a, b) => a.localeCompare(b, "ru"))).toEqual([...uk].sort((a, b) => a.localeCompare(b, "uk")));
    const ko = ["할머니", "아버지", "김치", "나무", "다리"];
    expect([...ko].sort((a, b) => a.localeCompare(b, "ru"))).toEqual([...ko].sort((a, b) => a.localeCompare(b, "ko")));
  });
});

describe("старые семьи (до 16.12) — как раньше", () => {
  it("сторожа «байт в байт» прежней книги ru | ko на месте (PDF, конвейер, перевод)", async () => {
    const { existsSync } = await import("node:fs");
    for (const f of ["lib/book/pdf/rukr-golden.test.ts", "lib/pipeline/native.test.ts", "lib/ai/translate-pair.test.ts", "lib/pipeline/langs-any.test.ts"]) expect(existsSync(f), f).toBe(true);
  });
});
