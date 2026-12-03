// ОТК с флагом multi_topic: две строки отчёта из #745 — главы, открытые чужим куском, и куски из одного предложения.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mergeOtkParts, readPieces } from "./cli";
import { fakeBook } from "./fixtures";
import { piecesLogLine, piecesTotals, renderPiecesMarkdown } from "./pieces";
import type { MultiTopicPieces } from "./run";

const base = { marked: 5, stories: 16, touched: 12, moved: [], kept: [], spinePerBlock: {}, noChapter: [] };
// числа прогона 47143166812 из #745: перенесено 13 (pak 5, serik 8), одно предложение — 6, открывают главу — 8
const one = (from: string, to: string, text: string) => ({ from, to, items: ["X1"], text });
const open = (block: string, from: string, text: string, sentences = 1) => ({ block, shown: "chapter" as const, from, items: ["X1"], sentences, text });
const pak: MultiTopicPieces = {
  ...base,
  persona: "pak",
  foreign: { total: 5, chaptersWith: 4, oneSentence: [one("childhood", "love", "Ой, какой он у меня был водитель хороший…"), one("work", "love", "Он меня в автобусе повстречал…")], openedBy: [open("love", "childhood", "Ой, какой он у меня был водитель хороший…"), open("youth", "childhood", "В шестьдесят пятом окончила.", 2), open("work", "childhood", "Сорок лет медсестрой.", 3)] },
};
const serik: MultiTopicPieces = {
  ...base,
  persona: "serik",
  foreign: {
    total: 8,
    chaptersWith: 5,
    oneSentence: [one("roots", "hardship", "Стоял он возле шахты…"), one("youth", "work", "Хотя, знаете, меня больше шахта тянула…"), one("love", "legacy", "А"), one("hardship", "legacy", "Б")],
    openedBy: [open("hardship", "roots", "Стоял он возле шахты…"), open("work", "youth", "Хотя, знаете, меня больше шахта тянула…"), open("childhood", "roots", "В", 2), open("love", "work", "Г", 2), open("legacy", "love", "А")],
  },
};

describe("#745: чужие куски в отчёте ОТК с флагом multi_topic", () => {
  it("две строки: глав открывается чужим куском и кусков из одного предложения — всего и по личностям", () => {
    expect(piecesTotals([pak, serik])).toEqual({ opened: 8, chaptersWith: 9, oneSentence: 6, total: 13 });
    const md = renderPiecesMarkdown([serik, pak]);
    expect(md).toContain("| | Всего | pak | serik |");
    expect(md).toContain("| **Глав открывается чужим куском** (из глав, куда пришли куски) | **8 из 9** | 3 из 4 | 5 из 5 |");
    expect(md).toContain("| **Кусков из одного предложения** (из перенесённых) | **6 из 13** | 2 из 5 | 4 из 8 |");
    // под таблицей — какие главы и какими словами открываются; кусок, уже показанный как «открывает», вторым разом не идёт
    expect(md).toContain("- serik · «Трудные времена» (главой) открывается куском из «Корни» (X1; предложений: 1): «Стоял он возле шахты…»");
    expect(md.match(/Стоял он возле шахты/g)).toHaveLength(1);
    expect(md).toContain("- pak · одно предложение из «Работа» в «Любовь» (X1): «Он меня в автобусе повстречал…»");
    expect(md.split("\n").filter((l) => l.startsWith("- "))).toHaveLength(10);
  });

  it("строка журнала личности; прогон без флага — раздела нет", () => {
    expect(piecesLogLine(pak)).toContain("глав открывается чужим куском — 3 из 4 глав с кусками · кусков из одного предложения — 2 из 5");
    expect(renderPiecesMarkdown([])).toBe("");
  });

  it("матрица: числа личностей едут файлами <личность>.pieces, общий отчёт собирает раздел; чужой и кривой файл не читаются", () => {
    const d = mkdtempSync(path.join(tmpdir(), "otk-pieces-"));
    const parts = path.join(d, "parts");
    mkdirSync(parts);
    const win = ["chapter", "chapter", "tie", "chapter", "tie", "chapter", "chapter", "tie"] as const;
    writeFileSync(path.join(parts, "pak.json"), JSON.stringify({ results: [fakeBook("pak", win)] }));
    writeFileSync(path.join(parts, "serik.json"), JSON.stringify({ results: [fakeBook("serik", win)] }));
    writeFileSync(path.join(parts, "pak.pieces"), JSON.stringify(pak));
    writeFileSync(path.join(parts, "serik.pieces"), JSON.stringify(serik));
    writeFileSync(path.join(parts, "family.pieces"), JSON.stringify({ ...pak, persona: "семья-из-продукта" }));
    writeFileSync(path.join(parts, "bad.pieces"), "{не json");
    expect(readPieces(parts).map((p) => p.persona)).toEqual(["pak", "serik"]);
    expect(mergeOtkParts({ parts, out: path.join(d, "all.md"), json: path.join(d, "all.json"), order: ["pak", "serik"] })).toBe(0);
    const md = readFileSync(path.join(d, "all.md"), "utf8");
    expect(md).toContain("### 🧩 Чужие куски глазами читателя");
    expect(md).toContain("**8 из 9**");
    expect(md).toContain("**6 из 13**");
    expect(md).not.toContain("семья-из-продукта");
  });
});
