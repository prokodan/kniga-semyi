// #2012: куски рассказов не искажают смысл. Решения Данила 25.12: переезжает только понятное без соседей (кто, когда, о
// чём), сомнение — остаётся; событие до рождения — не воспоминание; годы не смешиваем; ни один рассказ не теряется и не
// повторяется. Пять мест из задачи и ещё пять вымышленных семей.
import { describe, expect, it } from "vitest";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { sentencesOf } from "./fragments";
import { chapterPieces, sentenceLedger, tellerCuts, type TellerOptions, type TellerStory } from "./multi-topic";
import { orderStories } from "./source";
import { hangsOnPrevious, HELD, toldBirthYear } from "./standalone";
import { FAMILIES, VERA } from "./standalone.fixture";

const opts = (birthYear: number | null): TellerOptions => ({ question: () => "", birthYear });
const chapter = (block: LifeBlock, all: TellerStory[], birthYear: number | null) => orderStories(chapterPieces(block, all, opts(birthYear)).stories, birthYear).map((s) => s.text).join("\n\n");
const moved = (all: TellerStory[], birthYear: number | null) =>
  LIFE_BLOCKS.flatMap((b) => chapterPieces(b, all, opts(birthYear)).stories.filter((s) => s.from).map((s) => `${b}: ${s.text}`));

describe("#2012: пять мест живой книги", () => {
  const { stories, birthYear } = VERA;
  const at = (b: LifeBlock) => chapter(b, stories, birthYear);

  it("«Трудные времена»: зима тридцать седьмого не встаёт после девяностых", () => {
    expect(at("hardship")).toMatch(/Девяностые годы были трудные/);
    expect(at("hardship")).not.toMatch(/Аиша|женщина-казашка|лепёшки/);
  });

  it("«Детство» рассказчицы 1948 года: землянки тридцать седьмого в нём нет", () => {
    expect(at("childhood")).not.toMatch(/землянк|сырого кирпича/);
  });

  it("«Слова внукам»: диплом дочери и вывод про кастрюлю не сшиты", () => {
    expect(at("legacy")).not.toMatch(/диплом|кастрюл/);
    expect(at("hardship")).toMatch(/кто что принёс\. И я тогда поняла: беду надо есть с одной кастрюли/);
  });

  it("«Любовь и семья»: реплика мужа стоит после диплома, о котором она", () => {
    expect(at("love")).toMatch(/Когда Марина диплом получила, я плакала\. Коля говорит: «Ты чего, радоваться надо»/);
  });

  it("«Юность» и «Корни»: первый класс не оторван от детства, Аиша в «Корнях» представлена до «Аиша попробовала»", () => {
    expect(at("youth")).toBe("");
    expect(at("childhood")).toMatch(/В школу я пошла в пятьдесят пятом году/);
    const roots = at("roots");
    expect(roots.indexOf("женщина-казашка, Аиша её звали")).toBeGreaterThan(0);
    expect(roots.indexOf("женщина-казашка, Аиша её звали")).toBeLessThan(roots.indexOf("Аиша попробовала"));
  });

  it("«Традиции»: фраза про корё мар не стоит в главе дважды", () => {
    expect(at("traditions").match(/корё мар/g) ?? []).toHaveLength(0);
  });

  it("каждое предложение — ровно в одной главе; причина у каждого оставленного куска", () => {
    expect(sentenceLedger(stories, opts(birthYear))).toEqual({ lost: [], dup: [] });
    const reasons = [...tellerCuts(stories, { birthYear }).values()].flatMap((c) => c.kept.map((k) => k.reason));
    expect(reasons.length).toBeGreaterThanOrEqual(8);
  });

  it("рассказы, уже разложенные по готовым главам (placed), стоят как стояли — готовая книга не меняется", () => {
    const placed = new Set(["v-roots-2"]);
    const o = { ...opts(birthYear), placed };
    expect(chapterPieces("hardship", stories, o).stories.map((s) => s.id)).toContain("v-roots-2");
    // остальные рассказы — по новому правилу
    expect(chapterPieces("legacy", stories, o).stories.map((s) => s.id)).toEqual(["v-legacy-1"]);
    expect(sentenceLedger(stories, o)).toEqual({ lost: [], dup: [] });
  });
});

describe("#2012: ещё пять вымышленных семей", () => {
  for (const f of FAMILIES) {
    it(`${f.name}: уезжает только понятное без соседей, остальное — в своём рассказе`, () => {
      const got = moved(f.stories, f.birthYear);
      expect(got.map((x) => f.moves.find((m) => x.startsWith(m)) ?? x).sort()).toEqual([...f.moves].sort());
      for (const s of f.stays) {
        const home = f.stories.find((x) => x.text.includes(s))!;
        expect(chapter(home.block, f.stories, f.birthYear), s).toContain(s);
      }
      expect(sentenceLedger(f.stories, opts(f.birthYear))).toEqual({ lost: [], dup: [] });
    });

    it(`${f.name}: события до рождения не стоят в чужой главе как воспоминание, порядок фраз рассказа цел`, () => {
      for (const b of LIFE_BLOCKS)
        for (const s of chapterPieces(b, f.stories, opts(f.birthYear)).stories) {
          const all = sentencesOf(f.stories.find((x) => x.id === s.id)!.text);
          const at = sentencesOf(s.text).map((x) => all.indexOf(x));
          expect(at).toEqual([...at].sort((x, y) => x - y));
          expect(at.every((i) => i >= 0)).toBe(true);
          if (s.from) expect(hangsOnPrevious(sentencesOf(s.text)[0]!, new Set())).toBe(false);
        }
    });
  }
});

describe("#2012: правила куска", () => {
  const one = (text: string, item: string, start: string, end: string, birthYear: number | null = 1950, block: LifeBlock = "roots") => {
    const s: TellerStory = { id: "x", block, questionId: null, question: "", title: "", text, quote: "", facts: [], answers: [text], followups: [], createdAt: "2026-12-01T10:00:00Z", touched: [{ item, level: "partial", missing: [], cue: "", quote: { start, end } }] };
    return tellerCuts([s], { birthYear }).get("x")!;
  };

  it("нет времени — остаётся, время названо — уезжает", () => {
    const tail = " Жили мы дружно.";
    expect(one(`Жили мы у реки.${" "}Я работал слесарем на заводе.${tail}`, "W1", "Я работал слесарем", "на заводе").kept.map((k) => k.reason)).toEqual([HELD.when]);
    expect(one(`Жили мы у реки. В семидесятом году я работал слесарем на заводе.`, "W1", "В семидесятом году я работал", "на заводе").fragments.map((f) => f.block)).toEqual(["work"]);
  });

  it("человек назван, но кто он — сказано не здесь: остаётся", () => {
    const text = "Жена моя Роза пекла хлеб. В семидесятом году я с Арманом строил дом у дороги.";
    expect(one(text, "Y4", "В семидесятом году я с Арманом", "у дороги").kept.map((k) => k.reason)).toEqual([HELD.who]);
    expect(one(text.replace("с Арманом", "с другом Арманом"), "Y4", "В семидесятом году я с другом", "у дороги").kept.map((k) => k.reason).filter((r) => r === HELD.who)).toEqual([]);
  });

  it("событие до рождения: в «Детство» — нельзя, о старших в «Трудные времена» — можно", () => {
    const text = "Дом наш стоял у арыка. В тридцать седьмом году дедушка с бабушкой копали землянку.";
    expect(one(text, "C1", "В тридцать седьмом году дедушка", "копали землянку").kept.map((k) => k.reason)).toEqual([HELD.born]);
    expect(one(text, "H4", "В тридцать седьмом году дедушка", "копали землянку").fragments.map((f) => f.block)).toEqual(["hardship"]);
  });

  it("унесли год, а дальше фраза без времени — годы бы смешались: остаётся", () => {
    const text = "Жили мы с пятидесятого года в Караганде. Устроился я на завод токарем в семидесятом году. Мама вязала носки.";
    expect(one(text, "W1", "Устроился я на завод", "в семидесятом году", 1945).kept.map((k) => k.reason)).toEqual([HELD.years]);
  });

  it("рассказ на другом языке правилами не проверить — все куски дома", () => {
    const s = VERA.stories.map((x) => ({ ...x }));
    const cuts = tellerCuts(s, { birthYear: 1948, originOf: () => "kk" });
    expect([...cuts.values()].flatMap((c) => c.fragments)).toEqual([]);
  });

  it("год рождения не в анкете — берём из рассказа о рождении; о рождении родственника — не берём", () => {
    expect(toldBirthYear(["Родилась я в Уштобе, в сорок восьмом году."])).toBe(1948);
    expect(toldBirthYear(["Брат родился в пятьдесят первом году."])).toBeNull();
    expect(toldBirthYear([])).toBeNull();
  });
});
