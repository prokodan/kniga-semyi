// ОТК «разбор красного»: блоки для журнала задачи (артефакты агентам недоступны) — что в них и сколько.
import { describe, expect, it } from "vitest";
import { namesMetric } from "@/lib/book/assemble/metrics";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { checkFacts } from "../sim/facts";
import { loadPersona } from "../sim/persona";
import { DIAG_LIMIT, around, chapterLostBlocks, factBlocks, flaggedParagraphs, namesBlocks, onlyEvalPersonas, pickDiag, pieceBlock, pieceNeedsText, renderDiagLog, renderDiagMarkdown, worseBlock, type DiagBlock } from "./diag";
import { runOtkPersona } from "./run";
import { memberOf } from "./sets";

const PEOPLE = [["Анна Петровна", "мама"], ["Иван Семёнович"], ["Валя", "Валентина"], ["Коля"], ["Люба"]];
const PARAS = [
  "Мы жили в Уштобе, дом стоял у арыка.",
  "За столом собирались все: Анна Петровна разливала чай, Иван Семёнович читал газету, а Валя с Колей спорили, кому мыть посуду. Так было каждый вечер.",
  "Люба родилась позже. Валя её нянчила.",
];

describe("разбор красного: абзац-перечень имён", () => {
  it("тот же счёт, что у метрики; абзац целиком и кто в нём новый", () => {
    const flagged = flaggedParagraphs(PARAS, PEOPLE);
    expect(flagged).toHaveLength(namesMetric(PARAS, PEOPLE).flagged);
    expect(flagged[0]).toMatchObject({ index: 1, text: PARAS[1] });
    expect(flagged[0]!.people).toEqual(["Анна Петровна", "Иван Семёнович", "Валя", "Коля"]);
    const [b] = namesBlocks({ persona: "pak", block: "hardship", shown: "stories", paragraphs: PARAS, people: PEOPLE });
    expect(b!.head).toContain("абзац 2 из 3");
    expect(b!.lines.join("\n")).toContain("показано: рассказами");
    // почему не главой — причины проверок рядом
    expect(namesBlocks({ persona: "pak", block: "hardship", shown: "stories", reasons: ["voice: голос 40 %"], paragraphs: PARAS, people: PEOPLE })[0]!.lines[0]).toBe("показано: рассказами — почему: voice: голос 40 %");
    // абзац — целиком, до последнего слова
    expect(b!.lines.join("\n")).toContain("Так было каждый вечер.");
  });

  it("нет перечней — нет блоков", () => {
    expect(namesBlocks({ persona: "pak", block: "roots", shown: "chapter", paragraphs: [PARAS[0]!, PARAS[2]!], people: PEOPLE })).toEqual([]);
  });
});

describe("разбор красного: место в тексте", () => {
  const text = `${"Начало рассказа о детстве и доме. ".repeat(20)}В 1962 году я пришёл агрономом в совхоз «Ленинский путь», первый день утонул в сапогах на чеке. ${"Потом была долгая работа. ".repeat(20)}`;
  it("находит окно, где слова запроса стоят плотнее всего, ~300 знаков, с «…» по краям", () => {
    const a = around(text, "1962 — агроном в совхозе")!;
    expect(a.snippet).toContain("агрономом в совхоз");
    expect(a.snippet.length).toBeLessThanOrEqual(320);
    expect(a.snippet.startsWith("…")).toBe(true);
    expect(a.hits).toBe(a.total);
  });
  it("слов запроса в тексте нет — null", () => {
    expect(around(text, "свадьба в клубе")).toBeNull();
    expect(around("", "агроном")).toBeNull();
  });
});

describe("разбор красного: факт эталона", () => {
  const facts = ["1962 — агроном в совхозе", "1979 — медаль за сорт риса"];
  const answers = "В шестьдесят втором пришёл агрономом в совхоз. Медаль дали в 1979 году за сорт риса, я тогда не поверил.";
  it("потерянный факт: сам факт, где пропал и текст вокруг места в словах рассказчика", () => {
    const book = "В 1962 году он пришёл агрономом в совхоз.";
    const blocks = factBlocks({ persona: "pak", checks: checkFacts(facts, book), reader: [{ block: "work", text: book }], stories: [{ block: "work", text: book }], answers: [{ block: "work", text: answers }] });
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.head).toContain("потерян факт эталона: «1979 — медаль за сорт риса»");
    const body = blocks[0]!.lines.join("\n");
    expect(body).toContain("в книге: слов факта в книге нет");
    expect(body).toContain("в словах рассказчика («Работа»): «");
    expect(body).toContain("Медаль дали в 1979 году за сорт риса");
    expect(body).toContain("рассказан, но в рассказах после редактора слов факта нет");
  });
  it("не рассказан вовсе — так и написано; пропал при сборке — тоже", () => {
    const none = factBlocks({ persona: "pak", checks: checkFacts(facts, ""), reader: [], stories: [], answers: [{ block: "work", text: "Ничего не помню." }] });
    expect(none).toHaveLength(2);
    expect(none[0]!.lines[0]).toContain("не рассказан");
    const asm = factBlocks({ persona: "pak", checks: checkFacts(facts, "Он работал."), reader: [{ block: "work", text: "Он работал." }], stories: [{ block: "work", text: answers }], answers: [{ block: "work", text: answers }], lostInAssembly: facts });
    expect(asm[0]!.lines[0]).toContain("пропал при сборке главы");
    expect(chapterLostBlocks({ persona: "pak", block: "work", lost: ["медаль за сорт риса в 1979"], chapterText: "Он работал.", storiesText: answers })[0]!.lines.join("\n")).toContain("в рассказах раздела: «");
  });
});

describe("разбор красного: кусок не найден в тексте после редактора", () => {
  it("пункт, цитата (начало и конец) и текст после редактора вокруг ожидаемого места", () => {
    const said = `${"Дом был саманный, печка посередине. ".repeat(6)}А в шестьдесят третьем на танцах в клубе увидел Галю Тен, учительницу. ${"Жили дружно. ".repeat(10)}`;
    const edited = `${"Дом был саманный, с печкой посередине. ".repeat(6)}В 1963 году в клубе, на танцах, он встретил учительницу Галину Тен. ${"Жили дружно. ".repeat(10)}`;
    const b = pieceBlock({ persona: "pak", block: "childhood", item: "L1", reason: "кусок не найден в тексте после редактора", questionId: "childhood-01", quote: { start: "А в шестьдесят третьем", end: "Галю Тен, учительницу" }, cue: "на танцах в клубе увидел Галю Тен", text: edited, answers: [said] });
    expect(b.head).toBe("пункт L1 · рассказ на childhood-01 — кусок не найден в тексте после редактора");
    expect(b.lines[0]).toContain("начало «А в шестьдесят третьем» … конец «Галю Тен, учительницу»");
    expect(b.lines[1]).toContain("встретил учительницу Галину Тен");
    expect(b.lines[2]).toContain("увидел Галю Тен");
  });
  it("слов цитаты в тексте нет — место по доле расшифровки; в расшифровке нет — так и написано", () => {
    const b = pieceBlock({ persona: "pak", block: "roots", item: "T1", reason: "кусок не найден в тексте после редактора", quote: { start: "пигоди лепили", end: "всей семьёй" }, text: "Совсем другой текст о школе и учителях.", answers: ["Тоже о школе."] });
    expect(b.lines[1]).toContain("слов цитаты нет; по месту в расшифровке");
    expect(b.lines[2]).toContain("слов цитаты нет — модель привела слова, которых рассказчик не говорил");
  });
  it("текст вокруг нужен только там, где кусок искали в тексте", () => {
    expect(pieceNeedsText("кусок не найден в тексте после редактора")).toBe(true);
    expect(pieceNeedsText("начало куска встречается в расшифровке не один раз")).toBe(true);
    expect(pieceNeedsText("текст после редактора покрывает кусок на 22 % — мало")).toBe(true);
    expect(pieceNeedsText("в разделе «traditions» у рассказчика ещё нет своих рассказов — кусок остаётся")).toBe(false);
  });
});

describe("разбор красного: лимит и вывод", () => {
  const mk = (kind: DiagBlock["kind"], i: number, persona = "pak"): DiagBlock => ({ kind, persona, block: "roots", head: `${kind} ${i}`, lines: ["строка: текст"] });
  it(`не больше ${DIAG_LIMIT} блоков на прогон; 40 кусков не вытесняют факт и перечень; остаток — счётом`, () => {
    const all = [...Array.from({ length: 40 }, (_, i) => mk("piece", i)), mk("fact", 0), mk("names", 0), mk("worse", 0)];
    const { shown, rest } = pickDiag(all);
    expect(shown).toHaveLength(DIAG_LIMIT);
    expect(shown.slice(0, 3).map((b) => b.kind)).toEqual(["names", "fact", "worse"]);
    expect(rest).toEqual({ piece: 13 });
    const log = renderDiagLog(all);
    expect(log.match(/^🔎 /gm)).toHaveLength(DIAG_LIMIT);
    expect(log).toContain("Не показано (лимит 30 блоков на прогон): кусок не перенесён — 13.");
    const md = renderDiagMarkdown(all);
    expect(md.startsWith("### 🔎 Разбор красного")).toBe(true);
    expect(md.match(/^- \*\*/gm)).toHaveLength(DIAG_LIMIT);
    expect(md.length).toBeLessThan(20_000);
  });
  it("пусто — ни раздела, ни строки в журнале", () => {
    expect(renderDiagLog([])).toBe("");
    expect(renderDiagMarkdown([])).toBe("");
  });
  it("только личности eval: блок чужой личности (семья продукта) не печатается", () => {
    expect(onlyEvalPersonas([mk("fact", 0, "pak"), mk("fact", 1, "9b2c-family-uuid")], ["pak", "serik"]).map((b) => b.persona)).toEqual(["pak"]);
  });
  it("глава хуже рассказов: причина судьи, оси и начало главы", () => {
    const b = worseBlock({ persona: "serik", block: "love", reason: "глава теряет порядок событий", axes: { coherence: "stories", order: "stories", voice: "tie", repeats: "chapter" }, judge: "gpt-test", chapterText: "Текст главы. ".repeat(200) });
    expect(b.lines[0]).toContain("глава теряет порядок событий");
    expect(b.lines[1]).toContain("order — рассказы");
    expect(b.lines[2]!.length).toBeLessThan(1000);
  });
});

describe("разбор красного в прогоне ОТК (mock)", () => {
  it("прогон отдаёт блоки по потерянным фактам эталона — с личностью eval и текстом вокруг", async () => {
    const got: DiagBlock[] = [];
    const r = await runOtkPersona({ persona: loadPersona("pak"), member: memberOf("pak"), ai: createRouter({ store: new MemoryStore(), mode: () => "mock" }), aiMode: "mock", rubric: false, bookJudge: false, onDiag: (b) => void got.push(...b) });
    // заглушка редактора отдаёт один и тот же текст — факты эталона pak в книге не находятся
    expect(r.facts!.lost + r.facts!.distorted).toBeGreaterThan(0);
    const facts = got.filter((b) => b.kind === "fact" && /факт эталона/.test(b.head));
    expect(facts).toHaveLength(r.facts!.lost + r.facts!.distorted);
    for (const b of got) expect(b.persona).toBe("pak");
    expect(facts[0]!.lines.map((l) => l.split(":")[0])).toEqual(["где пропал", expect.stringMatching(/^в книге/), expect.stringMatching(/^в рассказах после редактора/), expect.stringMatching(/^в словах рассказчика/)]);
  }, 60_000);
});
