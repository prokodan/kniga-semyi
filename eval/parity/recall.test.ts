// [Ф2 #1649] Сторож матрицы: движок интервью узнаёт углубление («Вы рассказывали: «…».»), «можно пропустить» и отсылку к сказанному
// на каждом из 6 языков рассказа, а вопросы петли записи («Ответить на пропущенное») идут из банка языка интервью.
// Новый язык рассказа без записи в словаре (lib/interview/phrases/recall.ts) или без текстов вопросов в пакетах — красный тест,
// а не тихий русский на экране. Известные провалы (it.fails) и todo не добавляем (решение Данила); ru-путь держит сторож ru-path.
import { describe, expect, it } from "vitest";
import { rootQuestion } from "@/app/(family)/record/[token]/followup-line";
import { spokenPrompt } from "@/app/(family)/record/[token]/kk-voice";
import { loopQuestionText } from "@/lib/book/view/loop-lang";
import { bankForPacks } from "@/lib/interview/bank";
import { group, localize, phrase, PHRASE_LANGS } from "@/lib/interview/phrases";
import { deepenPrefixIn, hasPermission, parseDeepening, RECALL_FOREIGN, stripGentle } from "@/lib/interview/phrases/recall";
import { deepenPrefix } from "@/lib/interview/spine";
import { PACKS, packsOf, STORY_LANGS } from "./dims";

const CUE = "Галя пигоди на базаре продавала";

describe("[Ф2 #1649] углубление и «можно пропустить» — на каждом языке рассказа", () => {
  it("языки матрицы = языки каталога фраз (новый язык рассказа требует запись в словаре recall.ts)", () => {
    expect([...STORY_LANGS].sort()).toEqual([...PHRASE_LANGS].sort());
  });

  for (const lang of STORY_LANGS) {
    it(`${lang}: выдача движка → начало углубления на языке → разбор → экран и голос`, () => {
      // что говорит движок (по-русски) и что слышит рассказчик на своём языке
      const spoken = localize(`${deepenPrefix(CUE)} ${phrase("followup:detail", "ru")} ${phrase("gentle:skip", "ru")}`, lang);
      const dp = parseDeepening(spoken);
      expect(dp, `${lang}: «${spoken}»`).toMatchObject({ cue: CUE, lang });
      // вопрос на экране — без цитаты и приписки; голос — как на экране (не клип банка)
      const bare = rootQuestion(spoken, "вопрос банка");
      expect(bare, lang).toBe(stripGentle(dp!.rest));
      expect(bare, lang).not.toContain(CUE);
      expect(spokenPrompt({ kind: "question", prompt: spoken, kk: "банк" }, { банк: "клип" }), lang).toBe(spoken);
      // приписка каталога на этом языке — узнаётся (ru — прежним правилом движка)
      for (const g of group("gentle")) {
        expect(stripGentle(`Вопрос? ${g.text[lang]}`), `${g.id} ${lang}`).toBe("Вопрос?");
        if (lang !== "ru") expect(hasPermission(g.text[lang]), `${g.id} ${lang}`).toBe(true);
      }
      if (lang !== "ru") expect(RECALL_FOREIGN.test(deepenPrefixIn(CUE, lang)), lang).toBe(true);
    });
  }
});

describe("[Ф2 #1649] вопросы петли записи — на языке интервью, пакет × язык", () => {
  for (const pack of PACKS) {
    for (const lang of STORY_LANGS.filter((l) => l !== "ru")) {
      // «по-корейски» в банке есть только у пакета koryo (bankForPacks обнуляет ko без него) — как и у самого интервью
      const noText = lang === "ko" && pack !== "koryo";
      it(`${pack} × ${lang}: ${noText ? "текстов ko нет — экран остаётся по-русски, как интервью" : "у каждого вопроса банка есть свой текст"}`, () => {
        const packs = packsOf(pack);
        const bank = bankForPacks(packs, "ru", { bookAssembler: true });
        const missing = bank.all().filter((q) => !loopQuestionText(lang, packs, q)).map((q) => q.id);
        if (noText) expect(missing.length).toBe(bank.all().length);
        else expect(missing, `нет текста ${lang} у вопросов пакета ${pack}`).toEqual([]);
      });
    }
  }
  it("ru — прежний путь: текста нет, экран берёт q.ru", () => {
    const packs = packsOf("general");
    for (const q of bankForPacks(packs, "ru", { bookAssembler: true }).all()) expect(loopQuestionText("ru", packs, q)).toBeNull();
  });
});
