// Л3c: языковые проверки kk / ko / en / uk / tr — сторож в CI. Сами правила и сбор строк — scripts/lang-lint.ts.
import { describe, expect, it } from "vitest";
import { collectItems, lintAll, lintItem, LINT_LANGS, LINT_LAYERS, LINT_PENDING, summary, wordCount, type Finding, type LintItem } from "./lang-lint";

const item = (lang: LintItem["lang"], text: string, extra: Partial<LintItem> = {}): LintItem => ({ lang, layer: "phrases", ref: "test", text, ...extra });
const rules = (f: Finding[]) => f.map((x) => x.rule);

describe("lang-lint: тексты репозитория", () => {
  const items = collectItems();
  const findings = lintAll(items);

  it("во всех слоях kk / ko / en / uk / tr нет находок", () => {
    expect(findings.map((f) => `[${f.rule}] ${f.lang} · ${f.ref} · ${f.text} → ${f.message}`)).toEqual([]);
  });

  it("каждый язык есть в каждом слое (страница носителя, банк, фразы, словарь, книга)", () => {
    for (const lang of LINT_LANGS)
      for (const layer of LINT_LAYERS) {
        const has = items.some((it) => it.lang === lang && it.layer === layer);
        // ТР1: слой ещё не переведён (LINT_PENDING) — он должен быть пуст; появились строки — уберите слой из LINT_PENDING
        expect(has, `${lang} · ${layer}`).toBe(!LINT_PENDING[lang]?.includes(layer));
      }
    expect(summary(items, findings)).toContain("| Фразы движка |");
  });

  it("вопросы банка и фразы движка идут в проверку длины, пулы откликов — в проверку двойников", () => {
    expect(items.filter((it) => it.speech === "question").length).toBeGreaterThan(200);
    expect(items.filter((it) => it.speech === "phrase").length).toBeGreaterThan(400);
    expect(new Set(items.flatMap((it) => (it.pool ? [it.pool] : []))).size).toBeGreaterThanOrEqual(8);
  });
});

describe("lang-lint: правила", () => {
  it("kk — только «сіз»: «сен», формы на -сың / -сің и «Сіз» с заглавной внутри фразы", () => {
    expect(rules(lintItem(item("kk", "Сен қайда тудың?")))).toContain("register");
    expect(rules(lintItem(item("kk", "Қайда барасың?")))).toContain("register");
    expect(rules(lintItem(item("kk", "Бұл Сіздің құқығыңыз.")))).toContain("norm");
    expect(lintItem(item("kk", "Сіз қай жерде тудыңыз? Ол кезде сізге кім жақын болды?"))).toEqual([]);
  });

  it("kk — русские служебные слова, непереведённая строка, нормы «рақмет» / «әрі қарай»", () => {
    expect(rules(lintItem(item("kk", "Бұл кітап для немерелер.")))).toContain("russian");
    expect(rules(lintItem(item("kk", "Спасибо вам", { ru: "Спасибо вам" })))).toEqual(expect.arrayContaining(["russian", "untranslated"]));
    expect(rules(lintItem(item("kk", "Көп рахмет!")))).toContain("norm");
    expect(rules(lintItem(item("kk", "Ары қарай жалғастырайық.")))).toContain("norm");
    // заимствования глоссария и казахские слова, совпадающие с русскими («он» — десять, «от» — огонь), — не ошибка
    expect(lintItem(item("kk", "Әкем колхозда бригадир болды, он жыл істеді."))).toEqual([]);
  });

  it("ko — 해요체: 합쇼체, 한다체 и вопрос без «요» — ошибка; формулы вежливости и подписи — нет", () => {
    expect(rules(lintItem(item("ko", "링크를 찾을 수 없습니다.")))).toContain("register");
    expect(rules(lintItem(item("ko", "나는 1941년에 태어났다.")))).toContain("register");
    expect(rules(lintItem(item("ko", "어디에서 태어났어?")))).toContain("register");
    expect(lintItem(item("ko", "감사합니다! 어디에서 태어나셨어요? 책 만들기"))).toEqual([]);
    // книга — не разговор с рассказчиком: колофон и заголовки в 합쇼체 / 한다체 допустимы
    expect(lintItem(item("ko", "가족을 위해 들려준 이야기입니다.", { layer: "book" }))).toEqual([]);
  });

  it("ko / en — без кириллицы; uk — без ы э ъ ё, «ти» и русских слов", () => {
    expect(rules(lintItem(item("ko", "국수 кукси 이야기예요.")))).toContain("cyrillic");
    expect(rules(lintItem(item("en", "Tell me about the колхоз.")))).toContain("cyrillic");
    expect(rules(lintItem(item("uk", "Де ты народився?")))).toContain("letters");
    expect(rules(lintItem(item("uk", "Де ти народився?")))).toContain("register");
    expect(rules(lintItem(item("uk", "Розкажіть, что було далі.")))).toContain("russian");
    expect(lintItem(item("uk", "Розкажіть про вашу маму. Якою вона була для вас уже тоді?"))).toEqual([]);
  });

  it("en — без канцелярита; апострофы: en — ', uk — ’", () => {
    expect(rules(lintItem(item("en", "Kindly provide your answer in order to proceed.")))).toContain("register");
    expect(rules(lintItem(item("en", "You don’t have to answer.")))).toContain("norm");
    expect(lintItem(item("en", "You don't have to answer."))).toEqual([]);
    expect(rules(lintItem(item("uk", "Що ви про нього пам'ятаєте?")))).toContain("norm");
  });

  it("tr — только «Siz», без кириллицы, апостроф ' перед аффиксом, «Kitabı» с ı (ТР1)", () => {
    expect(rules(lintItem(item("tr", "Sen nerede doğdun?")))).toContain("register");
    expect(rules(lintItem(item("tr", "Sana bir soru soracağım.")))).toContain("register");
    expect(rules(lintItem(item("tr", "SENİN annen kimdi?")))).toContain("register");
    expect(rules(lintItem(item("tr", "Biraz baksana.")))).toContain("register");
    expect(rules(lintItem(item("tr", "Dedeniz колхоз'da çalıştı.")))).toContain("cyrillic");
    expect(rules(lintItem(item("tr", "Ahmet’in evi")))).toContain("norm");
    expect(rules(lintItem(item("tr", "Aile Kitabi")))).toContain("norm");
    // «Siz» и 3 л. («olsun», «gelsin»), İ / ı в заглавных — не ошибка
    expect(lintItem(item("tr", "Siz nerede doğdunuz? Ahmet'in, Ayşe'ye, Mehmet'e, Kızılorda'da… Kitap hazır olsun. İSTANBUL, ILIK."))).toEqual([]);
    expect(lintItem(item("tr", "Aile Kitabı", { layer: "book" }))).toEqual([]);
  });

  it("плейсхолдеры совпадают с ru", () => {
    expect(rules(lintItem(item("uk", "Розділ «{name}»", { ru: "Глава «{title}»" })))).toContain("placeholders");
    expect(lintItem(item("uk", "Розділ «{title}»", { ru: "Глава «{title}»" }))).toEqual([]);
  });

  it("длина фразы для озвучки — не длиннее самой длинной русской; двойники в пуле", () => {
    const ru = "Раз два три четыре";
    const long = lintAll([item("en", "One two three four", { ru, speech: "phrase" }), item("en", "One two three four five six", { ru: "Раз два", speech: "phrase" })]);
    expect(long.map((f) => f.rule)).toEqual(["length"]);
    const dup = lintAll([item("ko", "네… 잠시만요.", { pool: "wait" }), item("ko", "네, 잠시만요!", { pool: "wait" }), item("ko", "네… 잠시만요.", { pool: "ack" })]);
    expect(dup.map((f) => f.rule)).toEqual(["duplicate"]);
    expect(wordCount("어디에서 태어나셨어요? 그때 가족은 어디에서 사셨어요?")).toBe(6);
  });
});
