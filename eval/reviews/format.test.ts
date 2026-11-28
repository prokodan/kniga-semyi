// #232: выгрузка отзывов носителей, золотой набор, сверка «ближе / дальше».
import { describe, expect, it } from "vitest";
import type { ReviewFeedback, ReviewItem, ReviewLink } from "@/lib/types";
import {
  applyJudge,
  chrF,
  goldenJudgeItem,
  goldenNewIsX,
  reviewSetItems,
  goldenFromLink,
  goldenKey,
  goldenLine,
  judgeGolden,
  mergeGolden,
  missingNumbers,
  parseGolden,
  renderGolden,
  renderReviewMarkdown,
  reviewFileName,
  termsFromLink,
  mergeTerms,
  parseTerms,
  renderTerms,
  wordDiff,
  type GoldenEntry,
} from "./format";

const LINK: ReviewLink = {
  id: "abcdef12-0000-0000-0000-000000000000",
  pair: "ru-ko",
  mode: "texts",
  reviewer_label: "А. К.",
  items_set: "demo",
  expires_at: "2026-12-11T00:00:00Z",
  revoked_at: null,
  created_at: "2026-11-27T08:00:00Z",
};

const ITEM: ReviewItem = {
  id: "i1",
  link_id: LINK.id,
  position: 0,
  kind: "chapter",
  source_lang: "ru",
  target_lang: "ko",
  title: "Корни",
  source_text: "В 1937 году нас повезли.\nМама плакала.",
  model_text: "1937년에 우리는 실려 갔다.\n어머님이 우셨다.",
  prompt_version: "translate abc",
  persona: "demo:kim",
};
const ITEM2: ReviewItem = { ...ITEM, id: "i2", position: 1, title: "Детство" };

const fb = (f: Partial<ReviewFeedback> & Pick<ReviewFeedback, "item_id" | "paragraph">): ReviewFeedback => ({
  edited_text: null,
  ratings: {},
  comment: null,
  skipped: false,
  updated_at: "2026-11-27T10:00:00Z",
  ...f,
});

const FEEDBACK = [
  fb({ item_id: "i1", paragraph: 1, edited_text: "어머니가 우셨다.", comment: "о своей маме — 어머니" }),
  fb({ item_id: "i1", paragraph: 0, edited_text: "1937년에 우리는 실려 갔다." }), // без изменений
  fb({ item_id: "i1", paragraph: -1, ratings: { meaning: 5, respect: 3 }, comment: "в целом хорошо" }),
];

describe("#367: поля /review 2.0 — режим, интерфейс, критерии, готово, слова, item_ref", () => {
  const link2 = { ...LINK, kind: "terms" as const, criteria: ["meaning" as const, "natural" as const], ui_lang: "ko", completed_at: "2026-11-28T09:00:00Z" };
  const item2 = { ...ITEM, item_ref: "q1234567-aaaa", focus_terms: [{ term: "1937년", hint: "дата" }, { term: "어머님", hint: "мама" }, { term: "우셨다" }] };
  const fb2 = [fb({ item_id: "i1", paragraph: -1, updated_at: "2026-11-28T09:00:00Z" })].map((f) => ({ ...f, terms: { "0": { ok: true }, "1": { ok: false, fix: "어머니" }, "2": { ok: null } } }));

  it("markdown: строка 2.0, банк, таблица слов (только отвеченные)", () => {
    const md = renderReviewMarkdown({ link: link2, items: [item2], feedback: fb2 });
    expect(md).toContain("/review 2.0: слова · интерфейс 한국어 + русский · критерии: смысл, естественно · ✅ готово 2026-11-28");
    expect(md).toContain("- Банк: `quality_items.q1234567`");
    expect(md).toContain("| 어머님 | мама | ✗ неверно | 어머니 |");
    expect(md).toContain("| 1937년 | дата | ✓ верно |  |");
    expect(md).not.toContain("| 우셨다 |");
    // старая ссылка #232 — без строки 2.0
    expect(renderReviewMarkdown({ link: LINK, items: [ITEM], feedback: FEEDBACK })).not.toContain("/review 2.0");
  });

  it("вердикты → eval/golden/<пара>.terms.jsonl: item_ref, контекст абзаца, «как правильно» только у неверных; повтор — по key", () => {
    const t = termsFromLink({ link: link2, items: [item2], feedback: fb2 });
    expect(t).toHaveLength(2);
    expect(t[1]).toMatchObject({ pair: "ru-ko", item_ref: "q1234567-aaaa", term: "어머님", ok: false, fix: "어머니", context: "어머님이 우셨다.", reviewer: "А. К." });
    expect(t[0]).toMatchObject({ term: "1937년", ok: true, fix: null });
    const later = termsFromLink({ link: link2, items: [item2], feedback: fb2.map((f) => ({ ...f, updated_at: "2026-11-29T00:00:00Z", terms: { "1": { ok: true } } })) });
    const merged = mergeTerms(parseTerms(renderTerms(t)), later);
    expect(merged).toHaveLength(2);
    expect(merged[1]).toMatchObject({ term: "어머님", ok: true });
    // пропущенный текст — без вердиктов
    expect(termsFromLink({ link: link2, items: [item2], feedback: fb2.map((f) => ({ ...f, skipped: true })) })).toEqual([]);
  });
});

describe("выгрузка", () => {
  it("имя файла: дата ссылки, пара, инициалы; повтор — с id", () => {
    const taken = new Set<string>();
    expect(reviewFileName(LINK, taken)).toBe("2026-11-27-ru-ko-ak.md");
    expect(reviewFileName(LINK, taken)).toBe("2026-11-27-ru-ko-ak-abcdef.md");
  });

  it("markdown: оценки, diff правки, комментарии; непроверенный текст не попадает", () => {
    const md = renderReviewMarkdown({ link: LINK, items: [ITEM, ITEM2], feedback: FEEDBACK });
    expect(md).toContain("# Отзывы носителя · ru-ko · А. К.");
    expect(md).toContain("Проверено: 1 из 2");
    expect(md).toContain("смысл 5 · к старшим 3");
    expect(md).toContain("- 어머님이 우셨다.");
    expect(md).toContain("+ 어머니가 우셨다.");
    expect(md).toContain("~~어머님이~~ **어머니가** 우셨다.");
    expect(md).toContain("💬 о своей маме — 어머니");
    expect(md).toContain("в целом хорошо");
    expect(md).not.toContain("### Абзац 1\n"); // абзац без правки и комментария не выводим
    expect(md).not.toContain("Детство");
  });

  it("пословный diff", () => {
    expect(wordDiff("a b c", "a x c")).toBe("a ~~b~~ **x** c");
    expect(wordDiff("a b", "a b d")).toBe("a b **d**");
    expect(wordDiff("a b", "b")).toBe("~~a~~ b");
  });
});

describe("золотой набор", () => {
  it("только настоящие правки абзацев", () => {
    const g = goldenFromLink({ link: LINK, items: [ITEM], feedback: FEEDBACK });
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({
      pair: "ru-ko",
      source: "Мама плакала.",
      model: "어머님이 우셨다.",
      gold: "어머니가 우셨다.",
      reviewer: "А. К.",
      persona: "demo:kim",
      comment: "о своей маме — 어머니",
      key: goldenKey("ru-ko", "Мама плакала.", "어머님이 우셨다."),
    });
  });

  it("слияние по key: поздняя правка заменяет, новые — в конец; jsonl туда-обратно", () => {
    const e = (key: string, gold: string, at: string): GoldenEntry => ({
      key,
      pair: "ru-ko",
      kind: "chapter",
      persona: "kim",
      title: null,
      source: "s",
      model: "m",
      gold,
      prompt_version: null,
      reviewer: "А.",
      reviewed_at: at,
    });
    const merged = mergeGolden([e("a", "1", "2026-11-01"), e("b", "2", "2026-11-01")], [e("a", "3", "2026-11-02"), e("c", "4", "2026-11-02"), e("b", "old", "2026-10-01")]);
    expect(merged.map((x) => `${x.key}${x.gold}`)).toEqual(["a3", "b2", "c4"]);
    expect(parseGolden(renderGolden(merged))).toEqual(merged);
    expect(renderGolden([])).toBe("");
  });
});

describe("сверка с золотым набором", () => {
  const entry: GoldenEntry = {
    key: "k",
    pair: "ru-ko",
    kind: "chapter",
    persona: "kim",
    title: null,
    source: "В 1937 году мама плакала.",
    model: "1937년에 어머님이 우셨다.",
    gold: "1937년에 어머니가 우셨다.",
    prompt_version: null,
    reviewer: "А.",
    reviewed_at: "2026-11-27",
  };

  it("chrF: совпадение 1, чужой текст ~0", () => {
    expect(chrF("어머니가 우셨다", "어머니가 우셨다")).toBeCloseTo(1);
    expect(chrF("abc", "xyz")).toBe(0);
    expect(chrF("", "")).toBe(1);
  });

  it("ближе / как было / дальше и потерянные числа", () => {
    expect(judgeGolden(entry, "1937년에 어머니가 우셨다.").verdict).toBe("closer");
    expect(judgeGolden(entry, "1937년에 어머님이 우셨다.").verdict).toBe("same");
    const far = judgeGolden(entry, "엄마가 울었다.");
    expect(far.verdict).toBe("farther");
    expect(far.missing).toEqual(["1937"]);
    expect(missingNumbers("1937년 3명", "1937년")).toEqual(["3"]);
  });

  it("строка для комментария eval", () => {
    expect(goldenLine("ru-ko", [])).toContain("золотой набор пуст");
    const ok = goldenLine("ru-ko", [judgeGolden(entry, "1937년에 어머니가 우셨다.")]);
    expect(ok).toContain("🟢");
    expect(ok).toContain("ближе 1 / дальше 0 / как было 0 из 1");
    expect(goldenLine("ru-ko", [judgeGolden(entry, "엄마가 울었다.")])).toContain("🔴 по фактам: kim (нет 1937)");
  });

  it("#256: судья ИИ — по смыслу; хуже по смыслу или потерян факт правки = 🔴", () => {
    const fresh = "1937년에 엄마가 울었다.";
    const item = goldenJudgeItem(entry, fresh);
    const newIsX = goldenNewIsX(entry.key);
    expect(newIsX ? item.x : item.y).toBe(fresh);
    expect(newIsX ? item.y : item.x).toBe(entry.model);
    expect(goldenJudgeItem(entry, fresh)).toEqual(item); // порядок детерминирован → кэш
    const score = (now: number, old: number, lostNew: string[] = [], lostOld: string[] = []) =>
      newIsX ? { id: entry.key, x: now, y: old, lost_x: lostNew, lost_y: lostOld } : { id: entry.key, x: old, y: now, lost_x: lostOld, lost_y: lostNew };

    const closer = applyJudge(judgeGolden(entry, fresh), score(5, 3));
    expect(closer).toMatchObject({ verdict: "closer", method: "judge", missing: [], judge: { new: 5, old: 3 } });
    expect(applyJudge(judgeGolden(entry, fresh), score(4, 4)).verdict).toBe("same");

    const worse = applyJudge(judgeGolden(entry, fresh), score(2, 4));
    expect(worse.verdict).toBe("farther");
    expect(worse.missing).toEqual(["смысл 2 < 4"]);
    expect(goldenLine("ru-ko", [worse])).toContain("🔴 по фактам: kim (смысл 2 < 4)");

    // потерян факт, который старый перевод сохранял, — 🔴; потерян в обоих — не вина нового промпта
    const lost = applyJudge(judgeGolden(entry, fresh), score(4, 4, ["мать, а не тётя", "год 1937"], ["Год 1937"]));
    expect(lost.verdict).toBe("same");
    expect(lost.missing).toEqual(["мать, а не тётя"]);
  });

  it("#256: строка говорит, чем судили", () => {
    const fresh = "1937년에 어머니가 우셨다.";
    const s = goldenNewIsX(entry.key) ? { id: entry.key, x: 5, y: 4 } : { id: entry.key, x: 4, y: 5 };
    expect(goldenLine("ru-ko", [applyJudge(judgeGolden(entry, fresh), s)])).toContain("судья ИИ по смыслу");
    expect(goldenLine("ru-ko", [judgeGolden(entry, fresh)])).toContain("chrF — судья недоступен");
  });

  it("#257: набор носителей — ru-ko из корейского, ru-kk только перевод ru → kk", () => {
    const chapters = [
      { title: "Корни", text_ru: "Рус", text_ko: "한국어", original: "ru" as const },
      { title: "Степь", text_ru: "Рус 2", text_kk: "Қазақша", original: "ru" as const },
      { title: "Аул", text_ru: "перевод с kk", text_kk: "рассказ по-казахски", original: "kk" as const },
      { title: "Сбой", text_ru: "x", text_ko: "y", error: "ИИ недоступен" },
    ];
    const v = { translate: "aaa", "translate.kk": "bbb" };
    expect(reviewSetItems("kim", chapters, "ru-ko", v)).toEqual([{ persona: "kim", title: "Корни", source: "Рус", model: "한국어", prompt_version: "translate aaa" }]);
    expect(reviewSetItems("serik", chapters, "ru-kk", v)).toEqual([{ persona: "serik", title: "Степь", source: "Рус 2", model: "Қазақша", prompt_version: "translate.kk bbb" }]);
  });
});
