import { readFileSync } from "node:fs";
// Кейсы eval сборщика (#483): глава «Корни» Сәуле из отчёта #483 — все пять 🔴; глава по правилам после разбора — все 🟢.
import { describe, expect, it } from "vitest";
import { SAULE_ROOTS, SAULE_ROOTS_ASSEMBLED } from "@/fixtures/assemble/saule-roots";
import { SAULE_ROOTS_483 } from "@/fixtures/assemble/saule-roots-483";
import { outputSchemas } from "@/lib/ai/types";
import { checkChapter, compose, readerText } from "@/lib/book/assemble/checks";
import { orderStories } from "@/lib/book/assemble/source";
import { ASSEMBLER_CASES, TAIL_CASES, runAssemblerCases, runTailCases } from "./assembler-cases";

const answers = orderStories(SAULE_ROOTS.stories).flatMap((s) => s.answers);

describe("кейсы главы «Корни» Сәуле из #483", () => {
  it("пять кейсов — по одному на каждый дефект из разбора Данила", () => {
    expect(ASSEMBLER_CASES.map((c) => c.id)).toEqual(["483-fragment", "483-subject", "483-interviewer", "483-ladder", "483-repeat"]);
    expect(new Set(ASSEMBLER_CASES.map((c) => `${c.persona}:${c.block}`))).toEqual(new Set(["saule:roots"]));
  });

  it("глава из #483 (Flash-Lite, 01.12) — все пять 🔴, каждый называет своё место", () => {
    const r = runAssemblerCases("saule", "roots", { text: SAULE_ROOTS_483, answers });
    expect(r.map((x) => [x.id, x.ok])).toEqual([["483-fragment", false], ["483-subject", false], ["483-interviewer", false], ["483-ladder", false], ["483-repeat", false]]);
    expect(r[0]!.detail).toContain("Рассказала әже Бибігүл.");
    expect(r[1]!.detail).toContain("Всегда плакала.");
    expect(r[2]!.detail).toContain("Теперь про нағашы");
    expect(r[3]!.detail).toContain("Есім — потом");
    expect(r[4]!.detail).toMatch(/в 2 местах/);
  });

  it("глава по правилам после разбора (фикстура сборки) — все пять 🟢 и проходит проверки кода", () => {
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(structuredClone(SAULE_ROOTS_ASSEMBLED)));
    expect(checkChapter(SAULE_ROOTS, c).ok).toBe(true);
    const r = runAssemblerCases("saule", "roots", { text: readerText(c), answers });
    expect(r.filter((x) => !x.ok)).toEqual([]);
    expect(r.find((x) => x.id === "483-ladder")!.detail).toBe("Ахмет — это мой көке · Жақсыбек — его отец · Байжан — от него и фамилия наша · Есім · Төлеу");
  });

  it("то, что чинит код: текст модели из #483 после compose проходит кейсы «ведущий» и «лесенка»; остальные три — дело модели и edit v2", () => {
    const out = structuredClone(SAULE_ROOTS_ASSEMBLED);
    out.parts[5]!.text = "Ахмет — это мой көке\nЖақсыбек — его отец\nБайжан — от него наша фамилия\nЕсім — потом\nТөлеу — дальше";
    out.parts[7]!.text = out.parts[7]!.text.replace("А нағашы мои под Талдықорғаном жили.", "Теперь про нағашы: под Талдықорғаном жили.");
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(out));
    const r = runAssemblerCases("saule", "roots", { text: readerText(c), answers });
    expect(r.filter((x) => !x.ok)).toEqual([]);
  });

  it("глава не собрана или другая глава — кейсы 🔴 «глава не собрана» / кейсов нет", () => {
    expect(runAssemblerCases("saule", "roots", null).every((x) => !x.ok && x.detail === "глава не собрана")).toBe(true);
    expect(runAssemblerCases("saule", "youth", { text: "…", answers: [] })).toEqual([]);
    expect(runAssemblerCases("kim", "roots", { text: "…", answers: [] })).toEqual([]);
  });
});

describe("волна 3a: кейсы хвостов сборщика (#513, #531)", () => {
  // глава «Корни» Сәуле после PR #511 (отчёт eval/baseline/assembler-flash.md): три дефекта из #531
  const ROOTS_511 = [
    "Родилась я в Үштөбе, весной, в сорок девятом году. Әже всегда повторяла: не забывай, чья ты.",
    "Жили мы в саман үй, на краю города. Әже Бибігүл с нами жила, она домом командовала.",
    "Ата Жақсыбек на войне погиб, я его не видела. Әже Бибігүл одна троих детей подняла.",
    "Жеті ата я пятерых помню:\nАхмет — мой көке\nЖақсыбек — его отец\nБайжан — от него и фамилия наша\nЕсім\nТөлеу",
    "Дальше забыла, стыдно. Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять, как стих.",
    "А нағашы мои под Талдықорғаном жили. Нағашы ата Сәрсен пчёл держал, целый ряд ульев.",
    "Тихий, высокий, сетку никогда не надевал, пчёлы его не трогали.",
  ].join("\n\n");

  it("глава после #511 — три кейса #531 🔴; та же глава после правок кодом (compose) — 🟢", () => {
    expect(TAIL_CASES.map((c) => c.id)).toEqual(["531-subject", "531-ladder-head", "531-naming", "513-epigraph-childhood", "513-epigraph-love", "513-epigraph-legacy", "782-subtitle-saule-childhood", "782-subtitle-pak-hardship", "616-name-list", "1083-repeat", "1083-glued", "1085-short", "1084-subject"]);
    const before = runTailCases("saule", "roots", { text: ROOTS_511, answers });
    expect(before.map((x) => [x.id, x.ok])).toEqual([["531-subject", false], ["531-ladder-head", false], ["531-naming", false]]);
    expect(before[0]!.detail).toContain("Тихий, высокий");
    expect(before[1]!.detail).toContain("Жеті ата я пятерых помню:");
    expect(before[2]!.detail).toContain("3 раза");
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(structuredClone(SAULE_ROOTS_ASSEMBLED)));
    expect(runTailCases("saule", "roots", { text: readerText(c), answers, epigraph: c.epigraph, subtitle: c.subtitle }).filter((x) => !x.ok)).toEqual([]);
  });

  // S2 (находка Данила 04.12, #782 п. 5): строка промпта assemble.md и кейс на той же фразе
  it("подзаголовок главы не повторяет её первую фразу: «Уштобе, сорок первый» — 🔴; образ из другого места главы — 🟢; строка есть в промпте", () => {
    const text = "Уштобе, сорок первый. Мне одиннадцать, отца забрали в трудармию.\n\nМама одна нас поднимала, шила по ночам.";
    const run = (subtitle?: string) => runTailCases("pak", "hardship", { text, answers: [], subtitle }).map((x) => [x.id, x.ok, x.detail]);
    expect(run("Уштобе, сорок первый")).toEqual([["782-subtitle-pak-hardship", false, "подзаголовок = начало главы: «Уштобе, сорок первый»"]]);
    expect(run("Уштобе, сорок первый.")[0]![1]).toBe(false);
    expect(run("Мама шила по ночам")).toEqual([["782-subtitle-pak-hardship", true, "«Мама шила по ночам»"]]);
    // одно слово в начале фразы — не повтор («Мама» перед «Мама одна нас поднимала…»), как в сборке (compose, 6б)
    expect(runTailCases("pak", "hardship", { text: "Мама одна нас поднимала, шила по ночам.", answers: [], subtitle: "Мама" })[0]!.ok).toBe(true);
    expect(run()).toEqual([["782-subtitle-pak-hardship", true, "подзаголовка нет"]]);
    const prompt = readFileSync("prompts/assemble.md", "utf8");
    expect(prompt).toContain("Подзаголовок не повторяет первую фразу главы");
    expect(prompt).toContain("«Уштобе, сорок первый»");
  });

  it("#616 → 04.12: nikolai · Корни — короткое перечисление (три имени одной фразой) остаётся фразой и абзацем-перечнем не считается; длинный перечень фразой — 🔴, после раскладки кодом (compose) — 🟢; #571: кейс 483-repeat после правки кодом — 🟢", () => {
    const said = "Родился я в пятьдесят первом, в январе, в Покровке, на Алтае. Семья наша — родители, Серёга старший, потом Валька и бабка Пелагея. Отец трактористом, мать в конторе счета вела.";
    // решение Данила 04.12: столбик — только для длинного перечня имён; «Семья наша — родители, Серёга старший…» — фраза
    expect(runTailCases("nikolai", "roots", { text: said, answers: [said] })).toMatchObject([{ id: "616-name-list", ok: true }]);
    const story = { ...SAULE_ROOTS.stories[0]!, id: "n1", text: said, answers: [said], title: "В Покровке", quote: "", facts: [], followups: [] };
    const source = { ...SAULE_ROOTS, storytellerName: "Николай", gender: "m" as const, packs: ["general"], stories: [story], entities: [] };
    const c = compose(source, outputSchemas.assemble.parse({ parts: [{ stories: ["s1"], ladder: false, text: said }], epigraph: "", subtitle: "" }));
    expect(readerText(c)).toBe(said);
    // длинный перечень (пять имён) одной фразой — абзац-перечень; compose раскладывает его лесенкой
    const long = said.replace("бабка Пелагея", "бабка Пелагея, Пётр Иванович, Мария Степановна и Иван");
    expect(runTailCases("nikolai", "roots", { text: long, answers: [long] })).toMatchObject([{ id: "616-name-list", ok: false, detail: expect.stringContaining("Серёга, Валька, Пелагея") }]);
    const cl = compose({ ...source, stories: [{ ...story, text: long, answers: [long] }] }, outputSchemas.assemble.parse({ parts: [{ stories: ["s1"], ladder: false, text: long }], epigraph: "", subtitle: "" }));
    expect(runTailCases("nikolai", "roots", { text: readerText(cl), answers: [long] })).toMatchObject([{ id: "616-name-list", ok: true }]);
    expect(readerText(cl)).toContain("Семья наша:\n\nРодители\nСерёга старший\nВалька\nБабка Пелагея\nПётр Иванович\nМария Степановна\nИван");

    // #571: модель оставила оба упоминания («шофёром» и «на полуторке») — код оставляет подробное
    const twice = structuredClone(SAULE_ROOTS_ASSEMBLED);
    twice.parts[0]!.text = twice.parts[0]!.text.replace("Апа в колхозе работала.", "Көке мой шофёром работал, апа в колхозе.");
    const fixed = compose(SAULE_ROOTS, outputSchemas.assemble.parse(twice));
    expect(runAssemblerCases("saule", "roots", { text: readerText(fixed), answers }).filter((x) => !x.ok)).toEqual([]);
  });

  it("#513: эпиграф = начало главы или подзаголовок — 🔴; фраза из середины и глава без эпиграфа — 🟢", () => {
    const text = "Саман үй, две комнаты, кухня. Жили мы тесно.\n\nАпа пекла хлеб каждое утро.";
    const run = (epigraph: string, subtitle = "Жили мы тесно") => runTailCases("saule", "childhood", { text, answers: [], epigraph, subtitle })[0]!;
    expect(run("Саман үй, две комнаты, кухня.")).toMatchObject({ id: "513-epigraph-childhood", ok: false });
    expect(run("Жили мы тесно.").ok).toBe(false);
    expect(run("Апа пекла хлеб каждое утро.").ok).toBe(true);
    expect(run("").ok).toBe(true);
    // состав кейсов #483 не изменился
    expect(ASSEMBLER_CASES).toHaveLength(5);
    expect(runAssemblerCases("saule", "childhood", { text, answers: [] })).toEqual([]);
  });
});
