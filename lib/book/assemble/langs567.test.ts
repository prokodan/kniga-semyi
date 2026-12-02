// #567 «б» (решение Данила 02.12, флаг book_assembler): скобки кодом, глоссарий в инструкции перевода, повтор только
// абзацев с замечанием обратного перевода, второй взгляд на major. Без ключей.
import { describe, expect, it } from "vitest";
import { glossaryNamesIn, koryoGlossary, parenFlags, stripExtraParens } from "@/eval/kr-check";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { planReview, translationHeld } from "@/lib/book/level/review";
import type { BookChapter } from "@/lib/types";
import { backNote, backTranslateChapter, locateFragment, parseBackNote } from "./back";
import { translateChapter, type TranslateChapterInput } from "./translate";
import { TRANSLATION_POLICY } from "./translate-policy";

const chapter: TranslateChapterInput["chapter"] = {
  paragraphs: [
    { text: "Мы жили в Приморье, отец был бригадиром.", ladder: false, stories: [] },
    { text: "Летом мы пололи просо на рисовом поле.", ladder: false, stories: [] },
    { text: "Мама варила кукси.", ladder: false, stories: [] },
  ],
  captions: [],
  epigraph: "",
  subtitle: "",
};
const input: TranslateChapterInput = { lang: "ko", block: "childhood", chapter, names: [], required: [] };
const reply = (text_ko: string): AiOutput<"translate"> => ({ text_ko, title_ko: "", quote_ko: "", names: [] });

const fakeAi = (answer: (i: AiInput<"translate">) => AiOutput<"translate">) => {
  const inputs: AiInput<"translate">[] = [];
  return {
    inputs,
    ai: {
      async run(_step: string, i: unknown) {
        inputs.push(i as AiInput<"translate">);
        return answer(i as AiInput<"translate">) as never;
      },
    } as never,
  };
};

describe("#567 п. 1: пояснения в скобках — кодом", () => {
  it("скобки, которых нет в оригинале, убираем; пояснение глоссария, ханча и скобки оригинала — оставляем", () => {
    const g = koryoGlossary();
    const ru = "Отец был бригадиром, работал в колхозе.";
    const ko = "아버지는 브리가디르(작업반장)였고 콜호스(집단농장)에서 일하셨다. 한식(寒食)에 갔다.";
    const s = stripExtraParens(ko, ru, g);
    expect(s.text).toBe("아버지는 브리가디르였고 콜호스(집단농장)에서 일하셨다. 한식(寒食)에 갔다.");
    expect(s.removed).toEqual(["브리가디르(작업반장)"]);
    expect(parenFlags({ id: "x", kind: "chapter", label: "x", block: "x", text_ru: ru, text_ko: s.text }, g)).toEqual([]);
    // в оригинале одна скобка — первую скобку перевода не трогаем
    expect(stripExtraParens("아파디(아버지)가 왔다.", "Аппади (отец) пришёл.", g).removed).toEqual([]);
  });

  it("перевод главы: скобки убраны до правил — глава не падает на `paren`", async () => {
    const f = fakeAi(() => reply("우리는 연해주에서 살았고 아버지는 브리가디르(작업반장)였다.\n\n여름에는 논에서 피를 뽑았다.\n\n어머니는 국수를 끓이셨다."));
    const t = await translateChapter(f.ai, input);
    expect(t.text).not.toContain("(작업반장)");
    expect(t.flags.map((x) => x.rule)).not.toContain("paren");
    expect(t.fixed).toContain("скобки: 브리가디르(작업반장) → без пояснения");
  });
});

describe("#567 п. 2: глоссарий — в инструкцию перевода", () => {
  it("топонимы и реалии главы — в names (обязательные); место — ещё и в required (код приводит после)", async () => {
    expect(glossaryNamesIn("Мы жили в Приморье.", koryoGlossary())).toEqual(expect.arrayContaining([expect.objectContaining({ ru: "Приморье", ko: "연해주", section: "place" })]));
    const f = fakeAi(() => reply("우리는 프리모리예에서 살았다.\n\n여름에는 피를 뽑았다.\n\n어머니는 국수를 끓이셨다."));
    const t = await translateChapter(f.ai, input);
    expect(f.inputs[0]!.names).toEqual(expect.arrayContaining([{ ru: "Приморье", ko: "연해주" }]));
    // переводчик всё равно написал по-своему — имя не по глоссарию → повтор с замечанием, флажок остаётся видимым
    expect(f.inputs.length).toBeGreaterThanOrEqual(2);
    expect(t.nameErrors.map((e) => e.ko)).toContain("연해주");
  });
});

describe("#567 п. 3: повтор только абзацев с замечанием обратного перевода", () => {
  it("backNote → «Абзац N: …»; разбор; смысл ≤ порога без мест — глава целиком", () => {
    const note = backNote({ meaning: 4, major: [{ fragment: "피를 뽑았다", back: "брали кровь", ru: "пололи просо", issue: "событие перепутано", para: 1 }] })!;
    expect(note).toMatch(/\nАбзац 2: «피를 뽑았다» — событие перепутано \(в оригинале: «пололи просо»\)\n/);
    expect(parseBackNote(note)).toEqual({ paras: new Map([[1, ["«피를 뽑았다» — событие перепутано (в оригинале: «пололи просо»)"]]]), whole: false });
    expect(parseBackNote(backNote({ meaning: 2, major: [] }))).toEqual({ paras: new Map(), whole: true });
    expect(backNote({ meaning: 4, major: [] })).toBeNull();
    expect(parseBackNote("что-то другое")).toBeNull();
    expect(locateFragment("«피를 뽑았다»", ["가나다.", "여름에는 논에서 피를 뽑았다.", "라마."])).toBe(1);
    expect(locateFragment("그런 말 없음", ["가나다."])).toBeUndefined();
  });

  it("заново переводим только помеченный абзац; прошлый перевод — из памяти (без вызова), остальной текст сохранён", async () => {
    const f = fakeAi((i) =>
      i.retry_note ? reply("여름에는 논에서 피(잡초)를 뽑았다.") : reply("우리는 연해주에서 살았고 아버지는 브리가디르였다.\n\n여름에는 논에서 피를 뽑았다.\n\n어머니는 국수를 끓이셨다."),
    );
    const first = await translateChapter(f.ai, input);
    const note = backNote({ meaning: 2, major: [{ fragment: "피를 뽑았다", back: "", ru: "пололи", issue: "смысл", para: 1 }] });
    const t = await translateChapter(f.ai, { ...input, hint: note });
    expect(f.inputs).toHaveLength(2); // первый перевод + один абзац; прошлый перевод не запрашивали заново
    expect(f.inputs[1]!.text_ru).toBe("Летом мы пололи просо на рисовом поле.");
    expect(f.inputs[1]!.retry_note).toMatch(/В этом абзаце: «피를 뽑았다» — смысл/);
    expect(t.retranslated).toEqual([2]);
    const paras = t.text.split("\n\n");
    expect(paras[0]).toBe(first.text.split("\n\n")[0]);
    expect(paras[1]).toBe("여름에는 논에서 피를 뽑았다."); // скобки без оригинала — убраны кодом и тут
    expect(paras[2]).toBe(first.text.split("\n\n")[2]);
  });

  it("сервер передаёт лучшую попытку сам (previous); место не найдено — глава целиком с замечанием", async () => {
    const f = fakeAi(() => reply("가.\n\n나.\n\n다."));
    const t = await translateChapter(f.ai, { ...input, hint: backNote({ meaning: 4, major: [{ fragment: "x", back: "", ru: "", issue: "что-то", para: 2 }] }), previous: { title: "", text: "우리는 연해주에서 살았다.\n\n여름이었다.\n\n옛날.", captions: [], epigraph: "" } });
    expect(f.inputs.map((i) => i.text_ru)).toEqual(["Мама варила кукси."]);
    expect(t.text.split("\n\n").slice(0, 2)).toEqual(["우리는 연해주에서 살았다.", "여름이었다."]);
    const whole = fakeAi(() => reply("가.\n\n나.\n\n다."));
    await translateChapter(whole.ai, { ...input, hint: backNote({ meaning: 4, major: [{ fragment: "x", back: "", ru: "", issue: "где-то" }] }) });
    expect(whole.inputs[0]!.retry_note).toMatch(/Вся глава: «x» — где-то/);
    expect(whole.inputs[0]!.text_ru).toContain("\n\n");
  });
});

describe("#567 п. 5: второй взгляд на major", () => {
  const ru = chapter.paragraphs.map((p) => p.text).join("\n\n");
  const ko = "우리는 연해주에서 살았다.\n\n여름에는 논에서 피를 뽑았다.\n\n어머니는 국수를 끓이셨다.";
  const backAi = (agree: boolean) => {
    const calls: Record<string, unknown>[] = [];
    return {
      calls,
      ai: {
        async runWithMeta(_s: string, i: Record<string, unknown>) {
          calls.push(i);
          const chapters = i.chapters as { id: string; text_ko: string }[];
          if (i.confirm) return { output: { chapters: chapters.map((c) => ({ id: c.id, back_ru: "пололи сорняк", meaning: 5, flags: agree ? [{ ko: "피를", back_ru: "", ru: "", issue: "да", severity: "major" }] : [] })) }, provider: "mock", model: "judge", cached: false, attempts: [] };
          return { output: { chapters: chapters.map((c) => ({ id: c.id, back_ru: "Мы жили в Приморье.\n\nЛетом в поле брали кровь.\n\nМама варила лапшу.", meaning: 4, flags: [{ ko: "피를 뽑았다", back_ru: "брали кровь", ru: "пололи просо", issue: "событие перепутано: «сбор крови» вместо прополки", severity: "major" }] })) }, provider: "mock", model: "judge", cached: false, attempts: [] };
        },
      } as never,
    };
  };

  it("«피를 뽑았다» (прополка проса): второй взгляд не согласен — «спорно», не major; перевод показываем", async () => {
    const a = backAi(false);
    const b = await backTranslateChapter(a.ai, { id: "childhood", lang: "ko", textRu: ru, text: ko, confirm: true });
    expect(b.major).toEqual([]);
    expect(b.disputed).toEqual([expect.objectContaining({ fragment: "피를 뽑았다", para: 1 })]);
    expect(b.review).toBe(false);
    expect(b.backRu).toContain("брали кровь");
    const confirm = a.calls.find((c) => c.confirm)!;
    expect(confirm.chapters).toEqual([expect.objectContaining({ text_ru: "Летом мы пололи просо на рисовом поле.", text_ko: "여름에는 논에서 피를 뽑았다.", claim: expect.stringContaining("сбор крови") })]);
  });

  it("второй взгляд согласен — major остаётся; без confirm (как зовёт eval) — major без второго вызова", async () => {
    const yes = await backTranslateChapter(backAi(true).ai, { id: "childhood", lang: "ko", textRu: ru, text: ko, confirm: true });
    expect(yes).toMatchObject({ review: true, disputed: [] });
    expect(yes.major).toHaveLength(1);
    const off = backAi(false);
    const old = await backTranslateChapter(off.ai, { id: "childhood", lang: "ko", textRu: ru, text: ko });
    expect(old.major).toHaveLength(1);
    expect(off.calls).toHaveLength(1);
  });
});

describe("#567 п. 6–7: человек и пороги", () => {
  const held = { id: "t", lang: "ko", status: "ready", text: "글.", source_hash: "h", scores: { back: { meaning: 2, major: [], minor: 0, review: true, model: "m" } }, checks: [], review: null } as unknown as BookChapter;

  it("скрытый перевод можно «Показать главой» (кто / когда этой сборки) — тогда он показывается", () => {
    expect(translationHeld(held)).toBe(true);
    const plan = planReview(held, "chapter", "Данил", new Date("2026-12-02T09:00:00Z"));
    expect(plan).toMatchObject({ ok: true, review: { show: "chapter", by: "Данил", at: "2026-12-02T09:00:00.000Z", hash: "h" } });
    expect(translationHeld({ ...held, review: plan.review })).toBe(false);
    expect(translationHeld({ ...held, review: { ...plan.review!, hash: "старая сборка" } })).toBe(true);
    expect(planReview({ ...held, scores: {} } as BookChapter, "chapter", "Данил").ok).toBe(false);
  });

  it("пороги — одним местом", () => {
    expect(TRANSLATION_POLICY).toMatchObject({ meaningHide: 3, majorMax: 0, confirmMajor: true, paragraphAttempts: 2 });
  });
});

describe("#567: эпиграф — фраза текста", () => {
  it("чуть переписанный эпиграф → фраза текста; чужой — без эпиграфа; дословный — как есть", async () => {
    const { fixQuote } = await import("./translate");
    const text = "크질오르다 근처의 «아방가르드» 콜호스에서 태어났다. 아버지는 일하셨다.";
    expect(fixQuote(text, "크질오르다 근처의 '아방가르드' 콜호스에서 태어났다.")).toBe("크질오르다 근처의 «아방가르드» 콜호스에서 태어났다.");
    expect(fixQuote(text, "완전히 다른 문장이다.")).toBe("");
    expect(fixQuote(text, "아버지는 일하셨다.")).toBe("아버지는 일하셨다.");
  });
});
