// Ф2 (#1649): движок интервью узнаёт углубление («Вы рассказывали: «…».»), отсылку к сказанному и бережную приписку на всех 6
// языках каталога — по словарю, без ИИ. Русский путь не меняется (тот же текст, те же регулярки, снимок ru-пути матрицы).
import { describe, expect, it } from "vitest";
import { rootQuestion } from "@/app/(family)/record/[token]/followup-line";
import { spokenPrompt } from "@/app/(family)/record/[token]/kk-voice";
import { bankForPacks } from "../bank";
import { type Ask, bankText, deepenPrefix, questionText } from "../spine";
import { group, localize, phrase, PHRASE_LANGS, type PhraseLang } from ".";
import { deepenPrefixIn, hasPermission, parseDeepening, RECALL_FOREIGN, stripGentle } from "./recall";

const OTHER = PHRASE_LANGS.filter((l): l is Exclude<PhraseLang, "ru"> => l !== "ru");
const CUE = "агрономом пришли в совхоз в шестьдесят втором";

/** Вопрос модели на языке рассказа: один вопрос о недостающем; и тот же вопрос со словами «можно пропустить» и со ссылкой на сказанное. */
const SAMPLE: Record<PhraseLang, { q: string; skip: string; recall: string }> = {
  ru: { q: "А с кем вы там работали?", skip: "Если не хочется отвечать — можно пропустить.", recall: "Вы упоминали совхоз — а с кем вы там работали?" },
  kk: { q: "Онда кіммен бірге жұмыс істедіңіз?", skip: "Қаламасаңыз, өткізіп жіберуге болады.", recall: "Совхоз туралы айттыңыз — онда кіммен бірге жұмыс істедіңіз?" },
  ko: { q: "거기서 누구와 함께 일하셨어요?", skip: "원하지 않으시면 건너뛰셔도 괜찮아요.", recall: "농장에 대해 말씀하셨는데, 거기서 누구와 함께 일하셨어요?" },
  en: { q: "Who did you work with there?", skip: "You can skip this if you'd rather not.", recall: "You mentioned the state farm — who did you work with there?" },
  uk: { q: "А з ким ви там працювали?", skip: "Якщо не хочеться — можна пропустити.", recall: "Ви згадували радгосп — а з ким ви там працювали?" },
  tr: { q: "Orada kimlerle çalıştınız?", skip: "İstemezseniz geçebiliriz.", recall: "Çiftlikten bahsetmiştiniz — orada kimlerle çalıştınız?" },
};

describe("Ф2 (#1649): начало углубления — на языке рассказа и обратно", () => {
  it("русское начало — то же, что собирает код (deepenPrefix), байт в байт", () => {
    expect(deepenPrefixIn(CUE, "ru")).toBe(deepenPrefix(CUE));
    expect(phrase("deepen:cue", "ru", { cue: CUE })).toBe("Вы рассказывали: «агрономом пришли в совхоз в шестьдесят втором».");
  });

  it("начало углубления каждого языка каталога — само отсылка к сказанному (словарь RECALL_FOREIGN не отстаёт от каталога)", () => {
    for (const lang of OTHER) expect(RECALL_FOREIGN.test(deepenPrefixIn(CUE, lang)), lang).toBe(true);
  });

  it("любой из 6 языков: начало → разбор → та же цитата, вопрос после неё и язык", () => {
    for (const lang of PHRASE_LANGS) {
      const text = `${deepenPrefixIn(CUE, lang)} ${SAMPLE[lang].q}`;
      expect(parseDeepening(text), lang).toEqual({ cue: CUE, rest: SAMPLE[lang].q, lang });
      // кавычки модели другого вида — то же углубление
      expect(parseDeepening(text.replace(/[«“]/g, '"').replace(/[»”]/g, '"'))?.cue, `${lang}: прямые кавычки`).toBe(CUE);
    }
  });

  it("не углубление — null: обычный вопрос, уточнение без цитаты, отсылка без цитаты, пусто", () => {
    for (const t of ["Где вы родились?", "Вы уже вспоминали о войне. Расскажите подробнее?", "You told me about the war. Tell me more?", "", "   ", null, undefined]) expect(parseDeepening(t), String(t)).toBeNull();
    for (const l of PHRASE_LANGS) expect(parseDeepening(SAMPLE[l].q), l).toBeNull();
  });

  it("выдача движка (русская) → начало углубления на языке рассказа, цитата как сказана; вопрос после неё — шаблон каталога", () => {
    for (const lang of OTHER) {
      const out = localize(`${deepenPrefix(CUE)} ${phrase("followup:place", "ru")}`, lang);
      expect(out.startsWith(deepenPrefixIn(CUE, lang)), lang).toBe(true);
      expect(out, lang).toContain(phrase("followup:place", lang));
    }
    // цитата с точкой внутри не рвёт фразу
    expect(localize(`${deepenPrefix("Отец с войны пришёл. Хромал всю жизнь")} Что ещё об этом рассказывали в семье?`, "en").startsWith("You told me: “Отец с войны пришёл. Хромал всю жизнь”.")).toBe(true);
    // ru — как есть
    expect(localize(`${deepenPrefix(CUE)} ${phrase("followup:place", "ru")}`, "ru")).toBe(`${deepenPrefix(CUE)} ${phrase("followup:place", "ru")}`);
  });
});

describe("Ф2 (#1649): «можно пропустить» и «вы рассказывали» — словарь на каждом языке", () => {
  it("каждая бережная приписка каталога на каждом языке: срезается с конца вопроса и узнаётся как «можно пропустить»", () => {
    for (const p of group("gentle")) {
      for (const l of PHRASE_LANGS) {
        const text = `${SAMPLE[l].q} ${p.text[l]}`;
        expect(stripGentle(text), `${p.id} ${l}`).toBe(SAMPLE[l].q);
        if (l !== "ru") expect(hasPermission(p.text[l]), `${p.id} ${l}: нет в словаре hasPermission (recall.ts)`).toBe(true);
      }
    }
    expect(stripGentle("Где вы родились?")).toBe("Где вы родились?");
  });

  it("слова модели о том же на каждом языке — узнаются; обычный вопрос — нет; ru не ловится словарём других языков", () => {
    for (const l of OTHER) {
      expect(hasPermission(SAMPLE[l].skip), `${l}: пропуск`).toBe(true);
      expect(hasPermission(SAMPLE[l].q), `${l}: обычный вопрос`).toBe(false);
      expect(RECALL_FOREIGN.test(SAMPLE[l].recall), `${l}: отсылка`).toBe(true);
      expect(RECALL_FOREIGN.test(SAMPLE[l].q), `${l}: обычный вопрос без отсылки`).toBe(false);
    }
    for (const t of [SAMPLE.ru.skip, SAMPLE.ru.recall, SAMPLE.ru.q, "Если не хочется — можно пропустить."]) {
      expect(hasPermission(t), t).toBe(false);
      expect(RECALL_FOREIGN.test(t), t).toBe(false);
    }
  });
});

describe("Ф2 (#1649): вопрос на языке рассказа — движок не повторяет приписку и не удваивает отсылку", () => {
  const bank = bankForPacks(["general"], "ru", { bookAssembler: true });
  const base = bank.get("youth-01")!;
  const gentleAsk = (): Ask => ({ question: base, item: null, level: "must", gentle: "Если не хочется — можно пропустить." });

  it("модель уже написала «можно пропустить» на своём языке — приписка пункта не добавляется; нет — добавляется (как у ru)", () => {
    for (const l of OTHER) {
      const withSkip = `${SAMPLE[l].q} ${SAMPLE[l].skip}`;
      expect(questionText(gentleAsk(), withSkip), l).toBe(withSkip);
      expect(questionText(gentleAsk(), SAMPLE[l].q), `${l}: приписки не было`).toBe(`${SAMPLE[l].q} Если не хочется — можно пропустить.`);
    }
    expect(questionText(gentleAsk(), `${SAMPLE.ru.q} ${SAMPLE.ru.skip}`)).toBe(`${SAMPLE.ru.q} ${SAMPLE.ru.skip}`); // ru — как было
  });

  it("тема уже прозвучала: вопрос модели со ссылкой на сказанное (на её языке) остаётся; без ссылки — вопрос банка", () => {
    const ask: Ask = { question: base, item: null, level: "must", recall: { topic: "war", cue: null } };
    for (const l of OTHER) {
      expect(questionText(ask, SAMPLE[l].recall), `${l}: со ссылкой`).toBe(SAMPLE[l].recall);
      expect(questionText(ask, SAMPLE[l].q), `${l}: без ссылки`).toBe(bankText(ask)); // уточнение прозвучавшей темы без ИИ (#486)
    }
  });

  it("углубление: от модели — только вопрос о недостающем; её ссылка на сказанное внутри вопроса (любой язык) — вопрос без ИИ", () => {
    const ask: Ask = { question: base, item: null, level: "must", recall: { cue: CUE, missing: "живая деталь" }, multi: true };
    for (const l of OTHER) {
      expect(questionText(ask, `${SAMPLE[l].q}`), l).toBe(`${deepenPrefix(CUE)} ${SAMPLE[l].q}`);
      expect(questionText(ask, SAMPLE[l].recall), `${l}: удвоенная отсылка`).toBe(`${deepenPrefix(CUE)} Расскажите об этом подробнее — что вам особенно запомнилось?`);
    }
  });
});

describe("Ф2 (#1649): экран записи — вопрос без цитаты углубления и приписки, голос — не казахский клип банка", () => {
  it("rootQuestion: на любом языке остаётся сам вопрос; ru — как раньше", () => {
    for (const l of PHRASE_LANGS) {
      const gentle = phrase("gentle:skip", l);
      expect(rootQuestion(`${deepenPrefixIn(CUE, l)} ${SAMPLE[l].q}`, "bank"), l).toBe(SAMPLE[l].q);
      expect(rootQuestion(`${deepenPrefixIn(CUE, l)} ${SAMPLE[l].q} ${gentle}`, "bank"), `${l}: с припиской`).toBe(SAMPLE[l].q);
      expect(rootQuestion(`${SAMPLE[l].q} ${gentle}`, "bank"), `${l}: только приписка`).toBe(SAMPLE[l].q);
    }
    expect(rootQuestion("Какой была ваша мама? Если не хочется — можно пропустить.", "x")).toBe("Какой была ваша мама?");
    expect(rootQuestion("", " вопрос банка ")).toBe("вопрос банка");
  });

  it("spokenPrompt: углубление на любом языке звучит как на экране, а не казахским клипом вопроса банка", () => {
    const voice = { "банк-kk": "клип kk" };
    const o = (prompt: string) => ({ kind: "question", prompt, kk: "банк-kk" });
    expect(spokenPrompt(o("Где вы родились?"), voice)).toBe("клип kk");
    for (const l of PHRASE_LANGS) {
      const text = `${deepenPrefixIn(CUE, l)} ${SAMPLE[l].q}`;
      expect(spokenPrompt(o(text), voice), l).toBe(text);
    }
  });
});
