// ТР3: проверки главы на турецком — те же, что у uk / en (Л2b-2, Л4a): родство и старшинство, числа словами, связка голосом
// ведущего, регистр İ / I. Тексты вымышлены.
import { describe, expect, it } from "vitest";
import type { AiOutput } from "@/lib/ai/types";
import { checkChapter, compose } from "./checks";
import { LANG_RULES, kinSwaps, numeralDiff, trNumeralPhrases } from "./lang-rules";
import { fold, voiceMetric } from "./metrics";
import type { ChapterSource, SourceStory } from "./source";

const story = (id: string, text: string): SourceStory => ({
  id,
  questionId: null,
  question: "",
  title: "",
  text,
  quote: "",
  facts: [],
  answers: [text],
  followups: [],
  createdAt: `2026-12-0${id.slice(-1)}T10:00:00Z`,
});
const source = (stories: SourceStory[]): ChapterSource => ({ block: "roots", storytellerName: "Рассказчик", gender: "f", packs: ["general"], stories, entities: [] });
const answer = (parts: string[]): AiOutput<"assemble"> => ({ parts: parts.map((text, i) => ({ stories: [`s${i + 1}`], text, ladder: false })), epigraph: "", subtitle: "" });
const fails = (c: ReturnType<typeof checkChapter>) => c.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`);

const TR = [
  story("t1", "Ben kırk birinde Kızılorda'da doğdum. Babam madende çalıştı, anam evde bizi büyüttü. Evimiz köyün sonunda, söğütlerin altındaydı."),
  story("t2", "Ağabeyim Ahmet benden dört yaş büyüktü. Bana bisiklete binmeyi o öğretti. On iki kere düştüm, anam hiç bilmedi."),
];

describe("ТР3: правила tr", () => {
  it("набор правил полный; «İstanbul / ISPARTA / ılık» — регистр по правилам tr, слово не рвётся", () => {
    const r = LANG_RULES.tr;
    expect(r.connectives.size).toBeGreaterThan(20);
    expect(r.kin.length).toBeGreaterThanOrEqual(4);
    expect(r.cased).toBe(true);
    expect(fold("İstanbul ISPARTA ılık")).toBe("istanbul isparta ılık");
    expect(fold("İstanbul'da").match(/[\p{L}]+/gu)).toEqual(["istanbul", "da"]);
    // те же предложения в другом регистре — дословные
    expect(voiceMetric("İSTANBUL'DA DOĞDUM. ılık bir yaz günüydü.", ["istanbul'da doğdum. Ilık bir yaz günüydü."]).share).toBe(1);
  });

  it("слово родства заменено другим: anam → annem, ağabeyim → kardeşim (старшинство), amca → dayı", () => {
    expect(kinSwaps("Anam evde bizi büyüttü.", "Annem evde bizi büyüttü.", LANG_RULES.tr)).toEqual(["anne"]);
    expect(kinSwaps("Ağabeyim Ahmet büyüktü.", "Kardeşim Ahmet büyüktü.", LANG_RULES.tr)).toEqual(["kardeş"]);
    expect(kinSwaps("Amcam traktörcüydü.", "Dayım traktörcüydü.", LANG_RULES.tr)).toEqual(["dayı"]);
    // то же слово с другим окончанием — не замена; «hala» («всё ещё») в родство не берём
    expect(kinSwaps("Anam evde kaldı.", "Anamın evinde kaldık.", LANG_RULES.tr)).toEqual([]);
    expect(kinSwaps("Ev hâlâ duruyor.", "Ev hala duruyor.", LANG_RULES.tr)).toEqual([]);
  });

  it("числа и годы словами: «kırk birinde» → «1941'de» — потеря; «altmış beş yılında», порядковые", () => {
    expect(trNumeralPhrases("Kırk birinde doğdum, altmış beş yılında taşındık, dördüncü çocuktum.")).toEqual(["kırk", "altmış", "beş", "dört:sıra"]);
    expect(numeralDiff("Ben kırk birinde doğdum.", "Ben 1941'de doğdum.", LANG_RULES.tr).lost).toEqual(["kırk"]);
    expect(numeralDiff("On iki kere düştüm.", "Yirmi kere düştüm.", LANG_RULES.tr)).toEqual({ lost: ["on", "iki"], extra: ["yirmi"] });
    // «onu», «altında», «yedik» (съели) — не числа
    expect(trNumeralPhrases("Onu gördüm, söğüdün altında yemek yedik.")).toEqual([]);
  });

  it("глава из слов рассказчика со связкой — проходит; связка голосом ведущего и год цифрами — красные", () => {
    const src = source(TR);
    const ok = compose(src, answer([TR[0]!.text, `Sonra ${TR[1]!.text}`]), "tr");
    expect(fails(checkChapter(src, ok, "tr"))).toEqual([]);
    const rest = TR[1]!.text.split(/(?<=[.!?])\s+/).slice(1).join(" ");
    const host = compose(src, answer([TR[0]!.text, `Şimdi de ağabeyimden bahsedeyim. ${rest}`]), "tr");
    expect(fails(checkChapter(src, host, "tr")).join("\n")).toMatch(/clean: связка голосом ведущего/);
    const digits = compose(src, answer([TR[0]!.text.replace("kırk birinde", "1941'de"), TR[1]!.text]), "tr");
    expect(fails(checkChapter(src, digits, "tr")).join("\n")).toMatch(/1941/);
  });
});
