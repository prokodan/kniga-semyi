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
    expect(TAIL_CASES.map((c) => c.id)).toEqual(["531-subject", "531-ladder-head", "531-naming", "513-epigraph-childhood", "513-epigraph-love", "513-epigraph-legacy"]);
    const before = runTailCases("saule", "roots", { text: ROOTS_511, answers });
    expect(before.map((x) => [x.id, x.ok])).toEqual([["531-subject", false], ["531-ladder-head", false], ["531-naming", false]]);
    expect(before[0]!.detail).toContain("Тихий, высокий");
    expect(before[1]!.detail).toContain("Жеті ата я пятерых помню:");
    expect(before[2]!.detail).toContain("3 раза");
    const c = compose(SAULE_ROOTS, outputSchemas.assemble.parse(structuredClone(SAULE_ROOTS_ASSEMBLED)));
    expect(runTailCases("saule", "roots", { text: readerText(c), answers, epigraph: c.epigraph, subtitle: c.subtitle }).filter((x) => !x.ok)).toEqual([]);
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
