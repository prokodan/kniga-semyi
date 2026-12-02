import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadPrompt, promptPath, promptVariant } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { PAIRWISE_AXES } from "./result";

const stories = [{ id: "s1", question: "Где вы родились?", answer: "В Уштобе.", followups: [] }];
const base = { storytellerName: "", manner: "", chapters: [] };

describe("ОТК: промпты судьи — часть продукта (prompts/judge-*.md)", () => {
  it("вход pairwise → prompts/judge-pairwise.md, вход book → prompts/judge-book.md; связность — как раньше, eval/judge.coherence.md", async () => {
    expect(promptVariant("judge", { ...base, pairwise: { id: "roots", title: "Корни", a: "x", b: "y", stories } })).toBe("pairwise");
    expect(promptVariant("judge", { ...base, book: { chapters: [] } })).toBe("book");
    expect(promptVariant("judge", { ...base, coherence: { chapters: [] } })).toBe("coherence");
    expect(promptPath("judge", process.cwd(), "pairwise")).toMatch(/prompts\/judge-pairwise\.md$/);
    expect(promptPath("judge", process.cwd(), "book")).toMatch(/prompts\/judge-book\.md$/);
    expect(promptPath("judge", process.cwd(), "coherence")).toMatch(/eval\/judge\.coherence\.md$/);
    for (const v of ["pairwise", "book"]) expect(existsSync(promptPath("judge", process.cwd(), v)), v).toBe(true);
    expect((await loadPrompt("judge", "pairwise")).text).toContain('"pairwise"');
  });

  it("промпт попарного судьи называет все оси схемы и оба ответа; судья не знает, какой вариант — глава", () => {
    const text = readFileSync("prompts/judge-pairwise.md", "utf8");
    for (const axis of PAIRWISE_AXES) expect(text, axis).toContain(`\`${axis}\``);
    for (const w of ['"A"', '"B"', '"tie"', "`winner`", "`reason`"]) expect(text, w).toContain(w);
    expect(text).toMatch(/Какой вариант как сделан, тебе не сказано/);
    const book = readFileSync("prompts/judge-book.md", "utf8");
    for (const axis of ["thread", "transitions", "repeats", "voice"]) expect(book, axis).toContain(`\`${axis}\``);
  });

  it("заглушка ИИ: попарно — «равно» (глава с чистыми проверками показывается), книга — 3; буквы ответа приводятся к A / B / tie", async () => {
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const out = await ai.run("judge", { ...base, pairwise: { id: "roots", title: "Корни", a: "x", b: "y", stories } });
    expect(out.pairwise).toMatchObject({ winner: "tie", axes: { coherence: "tie", order: "tie", voice: "tie", repeats: "tie" } });
    const book = await ai.run("judge", { ...base, book: { chapters: [{ id: "roots", title: "Корни", link: "", text: "Текст.", assembled: true }] } });
    expect(book.book).toMatchObject({ thread: 3, transitions: 3 });
    const { outputSchemas } = await import("@/lib/ai/types");
    const parsed = outputSchemas.judge.parse({ scores: [], pairwise: { winner: "Равно", axes: { coherence: "a", order: " B ", voice: "=", repeats: "ничья" }, reason: "" } });
    expect(parsed.pairwise).toMatchObject({ winner: "tie", axes: { coherence: "A", order: "B", voice: "tie", repeats: "tie" } });
    expect(outputSchemas.judge.safeParse({ scores: [], pairwise: { winner: "C" } }).success).toBe(false);
    // как модели пишут на самом деле: «Вариант A», объект по оси, причина списком
    const loose = outputSchemas.judge.parse({ pairwise: { winner: "Вариант B.", axes: { coherence: { winner: "A", why: "…" }, order: "оба одинаково", voice: "«Б»", repeats: "нет разницы" }, reason: ["Первое.", "Второе."] } });
    expect(loose.pairwise).toMatchObject({ winner: "B", axes: { coherence: "A", order: "tie", voice: "B", repeats: "tie" }, reason: "Первое. Второе." });
  });
});
