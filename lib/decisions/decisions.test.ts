// #452 (волна 5, чат E; флаг book_assembler): блок «Решения» — из чего он состоит и как отвечает семья.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import type { BookLevel } from "@/lib/book/level";
import type { FactConflict } from "@/lib/book/level/conflicts";
import type { BookChapter } from "@/lib/types";
import { decideByFamily } from "./index";
import { conflictKey, decisionsCountText, decisionsView, profileKey, unclearKey } from "./items";
import { CHOICES_BY_KIND, DECISION_KINDS } from "./shared";
import { loadDecisions, saveDecision } from "./store";

const side = (storyId: string, chapter: string, value: string) => ({ storyId, block: "roots" as const, chapter, title: `Рассказ ${storyId}`, said: `родилась в ${value}`, value });
const conflict: FactConflict = { kind: "year", subject: "родилась", a: side("s1", "Корни", "1949"), b: { ...side("s2", "Юность", "1948"), block: "youth" } };
const level: Pick<BookLevel, "conflicts" | "profile" | "unclear" | "recipes"> = {
  conflicts: [conflict],
  profile: [{ field: "birth_year", profile: "1948", story: side("s1", "Корни", "1949") }],
  unclear: [{ storyId: "s3", block: "childhood", title: "Дорога", count: 1, around: ["…поехали в … на всё лето…"], inText: false }],
  recipes: [{ storyId: "00000000-0000-4000-8000-000000000001", block: "traditions", storyTitle: "Кукси", dish: "Кукси", cook: "омани", ingredients: ["лапша", "бульон"], steps: ["Лапшу сама тянула, бульон холодный."] }],
};
const row = (o: Partial<BookChapter>): BookChapter =>
  ({ id: "11111111-1111-4111-8111-111111111111", family_id: "f", storyteller_id: "t", block: "roots", lang: "ru", title: null, text: "Я родилась в ауле.", story_order: [], captions: [], epigraph: null, source_hash: "h1", scores: {}, checks: [], gaps: [], status: "ready", error: null, attempts: 1, created_at: "", updated_at: "", ...o }) as BookChapter;
const base = { token: "tok", level, rows: [] as BookChapter[], storytellerId: "t", blocks: ["roots", "youth"] as const, stored: [] };

describe("«Решения»: что видит семья", () => {
  it("вопросы уровня книги — противоречие между главами, расхождение с анкетой, неразборчивое место; счётчик — открытые", () => {
    const v = decisionsView(base);
    expect(v.count).toBe(3);
    expect(v.open.map((i) => i.ref.type)).toEqual(["conflict", "profile", "unclear"]);
    expect(v.open[0]!.text).toContain("«родилась»: в главе «Корни» — 1949 год, а в главе «Юность» — 1948.");
    expect(v.open[0]!.links).toEqual([
      { href: "/chapter/s1?token=tok", label: "«Рассказ s1» · Корни" },
      { href: "/chapter/s2?token=tok", label: "«Рассказ s2» · Юность" },
    ]);
    expect(v.open[1]!.text).toContain("Год рождения: в анкете — 1948 год");
    expect(v.open[2]!.text).toContain("Расслышали так: «…поехали в … на всё лето…»");
    for (const i of v.open) expect(i.actions).toEqual([{ choice: "keep", label: "Оставить как есть" }]);
    expect(decisionsCountText(1)).toBe("1 вопрос ждёт вас");
    expect(decisionsCountText(3)).toBe("3 вопроса ждут вас");
    expect(decisionsCountText(11)).toBe("11 вопросов ждут вас");
  });

  it("«оставить как есть» закрывает вопрос; рассказ поправили — подпись другая, старое решение к новому вопросу не относится", () => {
    const stored = [{ kind: "conflict" as const, key: conflictKey(conflict), choice: "keep" }];
    const v = decisionsView({ ...base, stored });
    expect(v.count).toBe(2);
    expect(v.done.map((i) => [i.ref.type, i.done, i.actions[0]!.choice])).toEqual([["conflict", "Оставили как есть", "reopen"]]);
    const fixed: FactConflict = { ...conflict, a: side("s1", "Корни", "1950") };
    expect(conflictKey(fixed)).not.toBe(conflictKey(conflict));
    expect(decisionsView({ ...base, level: { ...level, conflicts: [fixed] }, stored }).count).toBe(3);
    expect(new Set([conflictKey(conflict), profileKey(level.profile[0]!), unclearKey(level.unclear[0]!)]).size).toBe(3);
  });

  it("«Рецепт семьи»: карточка и «не печатать в книге»; снят — «печатать в книге»; в счётчик не идёт", () => {
    const v = decisionsView(base);
    expect(v.recipes).toHaveLength(1);
    expect(v.recipes[0]).toMatchObject({ title: "Рецепт семьи: Кукси", actions: [{ choice: "hide", label: "Не печатать в книге" }], done: null });
    expect(v.recipes[0]!.recipe?.ingredients).toEqual(["лапша", "бульон"]);
    const hidden = decisionsView({ ...base, stored: [{ kind: "recipe", key: level.recipes[0]!.storyId, choice: "hide" }] });
    expect(hidden.recipes[0]).toMatchObject({ actions: [{ choice: "show", label: "Печатать в книге" }], done: "Не печатаем" });
    expect(hidden.count).toBe(3);
  });

  it("«главой / рассказами»: готовая глава — рассказами; отклонённая по голосу — главой, с текстом для чтения; по фактам — без кнопки", () => {
    const ready = row({});
    const asStories = row({ id: "22222222-2222-4222-8222-222222222222", block: "youth", review: { show: "stories", by: "семья", at: "", hash: "h1" } });
    const rejected = row({ id: "33333333-3333-4333-8333-333333333333", block: "work", status: "rejected", checks: [{ check: "voice", severity: "fail", detail: "50 %" }] });
    const facts = row({ id: "44444444-4444-4444-8444-444444444444", block: "love", status: "rejected", checks: [{ check: "facts", severity: "fail", detail: "новый год" }] });
    const translation = row({ id: "55555555-5555-4555-8555-555555555555", lang: "ko" });
    const other = row({ id: "66666666-6666-4666-8666-666666666666", storyteller_id: "чужой" });
    const v = decisionsView({ ...base, rows: [rejected, facts, asStories, ready, translation, other], blocks: ["roots", "youth", "work", "love"] });
    expect(v.views.map((i) => [i.title, i.actions[0]!.choice, Boolean(i.preview)])).toEqual([
      ["Глава 1 · Корни", "stories", false],
      ["Глава 2 · Юность и учёба", "reset", false],
      ["Глава 3 · Работа и дело", "chapter", true],
    ]);
    expect(v.views[1]!.text).toBe("Показывается рассказами. Так решили: семья.");
    // показ глав — не вопросы: счётчик не меняется
    expect(v.count).toBe(3);
  });

  it("у каждого вида вопроса свои ответы", () => {
    expect([...DECISION_KINDS]).toEqual(["conflict", "profile", "unclear", "recipe", "chapter", "asr", "recipe_v2"]);
    // Д8b: recipe_v2 — данные блока «Рецепт семьи», семья его не решает
    expect(CHOICES_BY_KIND.recipe_v2).toEqual([]);
    expect(CHOICES_BY_KIND.conflict).toEqual(["keep", "reopen"]);
    expect(CHOICES_BY_KIND.recipe).toEqual(["show", "hide"]);
    expect(CHOICES_BY_KIND.chapter).toEqual(["stories", "chapter", "reset"]);
  });
});

describe("«Решения»: общее действие lib/decisions (без базы — память процесса)", () => {
  const FAMILY = "family-decisions-test";
  beforeEach(() => {
    (globalThis as { __familyDecisions?: Map<string, unknown> }).__familyDecisions?.delete(FAMILY);
  });

  it("«оставить как есть» записывает решение, «вернуть вопрос» снимает; повтор — без ошибки", async () => {
    const ref = { type: "conflict" as const, id: conflictKey(conflict) };
    expect(await decideByFamily(FAMILY, ref, "keep")).toMatchObject({ ok: true, message: "Оставили как есть." });
    expect(await decideByFamily(FAMILY, ref, "keep")).toMatchObject({ ok: true });
    expect((await loadDecisions(FAMILY)).map((d) => [d.kind, d.key, d.choice])).toEqual([["conflict", ref.id, "keep"]]);
    expect(await decideByFamily(FAMILY, ref, "reopen")).toMatchObject({ ok: true, message: "Вернули вопрос." });
    expect((await loadDecisions(FAMILY))[0]!.choice).toBeNull();
  });

  it("решение семьи о рецепте не затирает его перевод, а перевод — решение", async () => {
    const id = "00000000-0000-4000-8000-000000000001";
    await saveDecision(FAMILY, "recipe", id, { payload: { hash: "x", tr: { ko: { steps: ["가."] } }, tried: ["ko"] } });
    expect(await decideByFamily(FAMILY, { type: "recipe", id }, "hide")).toMatchObject({ ok: true });
    let rowNow = (await loadDecisions(FAMILY))[0]!;
    expect([rowNow.choice, (rowNow.payload as { hash?: string }).hash]).toEqual(["hide", "x"]);
    await saveDecision(FAMILY, "recipe", id, { payload: { hash: "y", tr: {}, tried: [] } });
    rowNow = (await loadDecisions(FAMILY))[0]!;
    expect([rowNow.choice, (rowNow.payload as { hash?: string }).hash]).toEqual(["hide", "y"]);
    expect(await decideByFamily(FAMILY, { type: "recipe", id }, "show")).toMatchObject({ ok: true });
    expect((await loadDecisions(FAMILY))[0]!.choice).toBeNull();
  });

  it("недопустимый ответ или подпись ничего не меняют", async () => {
    expect(await decideByFamily(FAMILY, { type: "conflict", id: conflictKey(conflict) }, "hide")).toMatchObject({ ok: false });
    expect(await decideByFamily(FAMILY, { type: "recipe", id: "../../etc" }, "hide")).toMatchObject({ ok: false });
    expect(await decideByFamily(FAMILY, { type: "chapter", id: "11111111-1111-4111-8111-111111111111" }, "stories")).toMatchObject({ ok: false });
    expect(await loadDecisions(FAMILY)).toEqual([]);
  });
});

describe("#772: «Как в рассказе» для имён родителей и «Как в главе «…»» для расхождения между главами", () => {
  it("расхождение между главами: две ссылки на правку ДРУГОГО рассказа с подсказкой значения", () => {
    const v = decisionsView(base);
    const asIn = v.open[0]!.asIn!;
    expect(asIn.map((l) => l.label)).toEqual(["Как в главе «Корни»", "Как в главе «Юность»"]);
    // «как в Корнях» — правим рассказ из «Юности» (s2): было 1948 → стало 1949
    const u = new URL(asIn[0]!.href, "https://x");
    expect(u.pathname).toBe("/draft/s2");
    expect(Object.fromEntries(u.searchParams)).toEqual({ token: "tok", was: "1948", now: "1949", where: "Корни" });
    expect(new URL(asIn[1]!.href, "https://x").pathname).toBe("/draft/s1");
  });

  it("имя мамы на древе: «Как в рассказе» есть, «Исправить» — на древе; год рождения — без древа", () => {
    const mother = { field: "mother" as const, profile: "Анна", story: side("s1", "Корни", "Валентина") };
    const v = decisionsView({ ...base, level: { ...level, conflicts: [], unclear: [], profile: [mother, level.profile[0]!] } });
    expect(v.open.map((i) => [i.change?.what, i.fromStory, i.onTree ?? false])).toEqual([
      ["Древо: имя мамы", true, true],
      ["Год рождения", true, false],
    ]);
  });
});
