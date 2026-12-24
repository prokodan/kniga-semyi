// #425: костяк глав — данные из документа «Костяк глав и шрифты сказок» (01.12) и банк v2 за флагом book_assembler.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveBank } from "@/content/packs";
import snapshot from "@/content/packs/bank-v0.snapshot.json";
import { GENERAL_QUESTIONS, NATIVE_REVIEW, V2_NEW_QUESTIONS } from "@/content/packs/general/questions";
import { LIFE_BLOCKS } from "@/lib/types";
import { QUESTIONS } from "./bank";
import {
  bankFor,
  bankIdsV2,
  captionFor,
  CHILDREN_BRANCH,
  historyWindow,
  isHomeWordOnly,
  levelFor,
  MUST_TOTAL,
  nameSlotAction,
  resolveBankV2,
  SPINE,
  spineFor,
  spineItemsForQuestion,
  spineOrder,
  topicHeardByKeywords,
  familyAskFor,
  HISTORY_WINDOWS,
} from "./spine";

const PACK_SETS = [["general"], ["general", "kz"], ["general", "koryo"], ["general", "ua"], ["general", "tr"], ["general", "kz", "ua"]] as const;
const KK_INFORMAL = /(^|[^\p{L}])(сен|сенің|саған|сені|сенде|сенен|сенімен|сенсің|сендер)(?=[^\p{L}]|$)/iu;
const mustCount = (packs: readonly string[]) => spineFor(packs).filter((i) => i.level === "must").length;

describe("А5: исторические темы и турецкие традиции", () => {
  const w = (topic: "war" | "nineties", packs: string[], birthYear = 1950) => historyWindow(topic, { birthYear, packs, topicHeard: true });
  it("девяностые не спрашиваем семью, у которой только турецкие традиции; общие, корейские и смешанные — как было", () => {
    expect(w("nineties", ["general", "tr"])).toBe("skip");
    for (const packs of [["general"], ["general", "koryo"], ["general", "koryo", "tr"], ["general", "kz"], ["general", "ua"]]) expect(w("nineties", packs), packs.join("+")).toBe("own");
  });
  it("война: у турецкой семьи — мобилизация и карточки, у остальных — прежний вопрос", () => {
    const war = HISTORY_WINDOWS.find((x) => x.topic === "war")!;
    expect(familyAskFor(war, ["general", "tr"])).toMatch(/карточк/);
    for (const packs of [null, ["general"], ["general", "koryo"], ["general", "koryo", "tr"]]) expect(familyAskFor(war, packs)).toBe(war.familyAsk);
  });
});

describe("костяк: состав из документа", () => {
  it("8 глав, порядок блоков = карта жизни, пункты блока идут подряд", () => {
    const order = SPINE.map((i) => i.block).filter((b, i, a) => a.indexOf(b) === i);
    expect(order).toEqual([...LIFE_BLOCKS]);
    for (const b of LIFE_BLOCKS) {
      const idx = SPINE.map((i, n) => (i.block === b ? n : -1)).filter((n) => n >= 0);
      expect(idx.at(-1)! - idx[0]! + 1, b).toBe(idx.length);
    }
  });

  it("must в общем банке — 18 (5 + 2 + 2 + 2 + 2 + 1 + 2 + 2); kz +2 (R6, T4), koryo +1 (T4)", () => {
    const perBlock = LIFE_BLOCKS.map((b) => spineFor(["general"], b).filter((i) => i.level === "must").length);
    expect(perBlock).toEqual([5, 2, 2, 2, 2, 1, 2, 2]);
    expect(mustCount(["general"])).toBe(MUST_TOTAL.general);
    expect(mustCount(["general", "kz"])).toBe(MUST_TOTAL.kz);
    expect(mustCount(["general", "koryo"])).toBe(MUST_TOTAL.koryo);
    expect(mustCount(["general", "ua"])).toBe(MUST_TOTAL.ua);
    const extra = (p: string) => SPINE.filter((i) => levelFor(i, ["general", p]) === "must" && levelFor(i, ["general"]) !== "must").map((i) => i.id);
    expect(extra("kz")).toEqual(["R6", "T4"]);
    expect(extra("koryo")).toEqual(["T4"]);
    expect(extra("ua")).toEqual([]);
  });

  it("must — имена родителей, супруга, детей и внуков, место и год рождения, наказ; трудные темы must не бывают", () => {
    const must = SPINE.filter((i) => i.level === "must").map((i) => i.id);
    for (const id of ["R1", "R3", "R4", "L1", "L2", "G1", "G6"]) expect(must, id).toContain(id);
    for (const i of SPINE.filter((x) => x.history || /войн|голод|1937|желтоқсан/i.test(x.title))) expect(levelFor(i, ["kz", "koryo", "ua"]), i.id).toBe("nice");
    expect(SPINE.find((i) => i.id === "H1")!.questions).toEqual(["hardship-05"]);
  });

  it("пакетные пункты — только у своего пакета", () => {
    const ids = (p: readonly string[]) => spineFor(p).map((i) => i.id);
    for (const id of ["R6", "R7", "C6", "H5"]) {
      expect(ids(["general", "kz"]), id).toContain(id);
      expect(ids(["general"]), id).not.toContain(id);
      expect(ids(["general", "koryo"]), id).not.toContain(id);
    }
  });

  it("у каждого пункта — слоты, подпись по полу и хотя бы один вопрос", () => {
    for (const i of SPINE) {
      expect(i.slots.length, i.id).toBeGreaterThan(0);
      expect(i.questions.length, i.id).toBeGreaterThan(0);
      expect(i.caption.f.length * i.caption.m.length, i.id).toBeGreaterThan(0);
      expect(new Set(i.slots.map((s) => s.key)).size, i.id).toBe(i.slots.length);
    }
    expect(new Set(SPINE.map((i) => i.id)).size).toBe(SPINE.length);
  });

  it("R3 «Мама»: имя, как звали дома, дело, черта, живая деталь", () => {
    const r3 = SPINE.find((i) => i.id === "R3")!;
    expect(r3.slots.map((s) => s.kind)).toEqual(["name", "home_name", "text", "text", "text"]);
    expect(r3.slots[0]!.label).toMatch(/имя мамы/);
  });
});

describe("костяк ↔ банк v2", () => {
  it("каждый вопрос пункта есть в банке v2 своих пакетов", () => {
    for (const i of SPINE) {
      const packs = ["general", ...(i.onlyPacks ?? [])];
      const ids = bankIdsV2(packs);
      for (const q of i.questions) expect(ids, `${i.id} → ${q}`).toContain(q);
    }
  });

  it("каждый вопрос банка v2 закрывает хотя бы один пункт (для всех наборов пакетов)", () => {
    for (const packs of PACK_SETS) for (const id of bankIdsV2(packs)) expect(spineItemsForQuestion(id).length, `${packs.join("+")}: ${id}`).toBeGreaterThan(0);
  });

  it("новые вопросы v2 — ровно у пунктов «новый» (R2, Y6, L2, H7, G1), в v1 их нет", () => {
    const fresh = V2_NEW_QUESTIONS.map((x) => x.question.id);
    expect(fresh).toEqual(["roots-06", "youth-06", "love-06", "hardship-06", "legacy-06"]);
    expect(SPINE.filter((i) => i.newQuestion).map((i) => i.id)).toEqual(["R2", "Y6", "L2", "H7", "G1"]);
    const v1 = new Set(QUESTIONS.map((q) => q.id));
    for (const id of fresh) expect(v1.has(id), id).toBe(false);
  });

  it("порядок историй по костяку: R1 < R2 < R3; вопрос второго слоя — как исходный; вне костяка — в конец", () => {
    expect(spineOrder("roots-01")).toBeLessThan(spineOrder("roots-06") + 1);
    expect(spineOrder("roots-06")).toBeLessThan(spineOrder("roots-02"));
    expect(spineOrder("traditions-03-ua")).toBe(spineOrder("traditions-03"));
    expect(spineOrder(null)).toBe(Number.MAX_SAFE_INTEGER);
    expect(spineOrder("legacy-05")).toBeGreaterThan(spineOrder("legacy-02"));
  });
});

describe("банк v2 за флагом book_assembler — v1 не меняется", () => {
  it("флаг выключен = банк v1 (снимок V0 у семей по умолчанию)", () => {
    const pick = (qs: { id: string; block: string; ru: string; ko: string; minimum: string[] }[]) => qs.map(({ id, block, ru, ko, minimum }) => ({ id, block, ru, ko, minimum }));
    expect(pick(bankFor(["general", "koryo"], "ru", { bookAssembler: false }))).toEqual(snapshot);
    for (const packs of PACK_SETS) expect(bankFor(packs, "ru", { bookAssembler: false })).toEqual(resolveBank(packs, "ru"));
  });

  it("флаг включён: + 5 новых вопросов на своих местах, остальной порядок прежний", () => {
    const v1 = resolveBank(["general", "kz"], "ru").map((q) => q.id);
    const v2 = bankFor(["general", "kz"], "ru", { bookAssembler: true }).map((q) => q.id);
    expect(v2.filter((id) => !v1.includes(id))).toEqual(["roots-06", "youth-06", "love-06", "hardship-06", "legacy-06"]);
    expect(v2.filter((id) => v1.includes(id))).toEqual(v1);
    expect(v2.indexOf("roots-06")).toBe(v2.indexOf("roots-01") + 1);
    expect(v2.indexOf("love-06")).toBe(v2.indexOf("love-03") + 1);
    expect(v2.indexOf("legacy-06")).toBe(v2.indexOf("legacy-01") + 1);
    // девяностые — после переездов и тем слоя kz (по хронологии), до «О ком скучаете»
    expect(v2.slice(v2.indexOf("hardship-03"), v2.indexOf("hardship-04") + 1)).toEqual(["hardship-03", "hardship-kz-01", "hardship-kz-02", "hardship-06", "hardship-04"]);
  });

  it("правки минимума — только в v2: имя мамы / папы / супруга, рецепт по шагам", () => {
    const v1 = new Map(GENERAL_QUESTIONS.map((q) => [q.id, q.minimum]));
    const v2 = new Map(resolveBankV2(["general", "koryo"], "ru").map((q) => [q.id, q.minimum]));
    expect(v2.get("roots-02")![0]).toMatch(/^имя мамы — не только как её называли дома/);
    expect(v2.get("roots-03")![0]).toMatch(/^имя папы — не только как его называли дома/);
    expect(v2.get("love-01")![0]).toBe("имя мужа или жены");
    expect(v2.get("traditions-02")!.at(-1)).toMatch(/по шагам/);
    expect(v1.get("roots-02")![0]).toBe("как звали маму");
    expect(v1.get("love-01")![0]).toBe("кто");
    // koryo переформулирует traditions-02 без своего минимума — правка «по шагам» доходит и до корё-сарам
    expect(v2.get("traditions-02")!.length).toBeLessThanOrEqual(5);
  });

  it("новые вопросы: RU из документа, KO 해요체, KK на «Сіз»; все — на вычитку носителю", () => {
    const texts = Object.fromEntries(V2_NEW_QUESTIONS.map(({ question: q }) => [q.id, q.text]));
    expect(texts["roots-06"]!.ru).toBe("Были ли у вас братья и сёстры? Сколько вас было, как их звали?");
    expect(texts["love-06"]!.ru).toBe("Расскажите о ваших детях: сколько их, как их зовут, когда они родились?");
    expect(texts["legacy-06"]!.ru).toBe("Как зовут ваших внуков? Есть ли уже правнуки?");
    expect(texts["youth-06"]!.ru).toBe("Служили ли вы в армии или где-то ещё вдали от дома? Что запомнилось?");
    expect(texts["hardship-06"]!.ru).toBe("Как ваша семья пережила девяностые? Что тогда помогало?");
    for (const { question: q } of V2_NEW_QUESTIONS) {
      expect(q.text.ko, q.id).toMatch(/(요|니다|니까)[?.]?$/);
      expect(q.text.ko, q.id).toMatch(/[가-힣]/);
      expect(q.text.kk, q.id).toMatch(/[әғқңөұүһі]/i);
      expect(q.text.kk, q.id).not.toMatch(KK_INFORMAL);
      expect(q.minimum.length, q.id).toBeGreaterThanOrEqual(2);
    }
    expect(NATIVE_REVIEW.map((r) => r.id).sort()).toEqual(V2_NEW_QUESTIONS.map((x) => x.question.id).sort());
  });

  it("шпаргалка ko-review.md (раздел v2) совпадает с новыми вопросами — RU, KR, KZ", () => {
    const rows = readFileSync(join(__dirname, "ko-review.md"), "utf8").split("\n").filter((l) => /^\| v2-\d+ \|/.test(l));
    expect(rows).toHaveLength(V2_NEW_QUESTIONS.length);
    V2_NEW_QUESTIONS.forEach(({ question: q }, i) => {
      const cells = rows[i]!.split(" | ").map((c) => c.trim());
      expect(cells[1]).toBe(`\`${q.id}\``);
      expect(cells[3], q.id).toBe(q.text.ru);
      expect(cells[4], q.id).toBe(q.text.ko);
      expect(cells[5], q.id).toBe(q.text.kk);
    });
  });

  it("v2 собирается на языке рассказа там же, где v1 (kk — если слой готов)", () => {
    for (const packs of PACK_SETS) {
      expect(() => resolveBankV2(packs, "ru")).not.toThrow();
      let v1kk = true;
      try {
        resolveBank(packs, "kk");
      } catch {
        v1kk = false;
      }
      if (v1kk) expect(() => resolveBankV2(packs, "kk"), packs.join("+")).not.toThrow();
    }
  });

  it("первые вопросы блоков v2 — те же лёгкие; трудные темы — только в hardship", () => {
    const v2 = resolveBankV2(["general", "kz"], "ru");
    for (const b of LIFE_BLOCKS) expect(v2.find((q) => q.block === b)!.id).toBe(`${b}-01`);
    expect(v2.find((q) => q.id === "hardship-06")!.block).toBe("hardship");
  });
});

describe("правило слотов (данные для 2c)", () => {
  it("«апа / көке / аппади / омани» — не имя; «Күләш-апа» — имя есть", () => {
    for (const w of ["апа", "Апам", "көке", "Көкем", "аппади", "омани", "мама", "папа", "", null]) expect(isHomeWordOnly(w), String(w)).toBe(true);
    for (const w of ["Күләш", "Күләш-апа", "Ахмет Жақсыбекұлы", "Ли Анна"]) expect(isHomeWordOnly(w), w).toBe(false);
  });

  it("ясное или подтверждённое имя — не спрашиваем (вплетаем); неуверенное — переспрос; только обращение — один вопрос", () => {
    expect(nameSlotAction({ value: "Күләш", clear: true })).toBe("weave");
    expect(nameSlotAction({ value: "Күләш", clear: false, confirmed: true })).toBe("weave");
    expect(nameSlotAction({ value: "Кулаш", clear: false })).toBe("confirm");
    expect(nameSlotAction({ value: "апа", clear: true })).toBe("ask");
    expect(nameSlotAction({ value: "көке", clear: true, confirmed: true })).toBe("ask");
    expect(nameSlotAction({ value: null, clear: false })).toBe("ask");
  });

  it("подпись: слово рассказчика из слота, иначе по полу; пол неизвестен — заголовок пункта", () => {
    const r3 = SPINE.find((i) => i.id === "R3")!;
    const l1 = SPINE.find((i) => i.id === "L1")!;
    expect(captionFor(r3, "f", { home_name: "апа" })).toBe("Апа");
    expect(captionFor(r3, "f")).toBe("Мама");
    expect(captionFor(l1, "f")).toBe("Как я встретила мужа");
    expect(captionFor(l1, "m")).toBe("Как я встретил жену");
    expect(captionFor(l1, null)).toBe(l1.title);
  });

  it("армия — только мужчинам; «детей нет» → love-04 и часть legacy-03 пропускаются, без уточнений", () => {
    expect(SPINE.find((i) => i.id === "Y6")!.when).toEqual({ gender: "m" });
    expect(SPINE.find((i) => i.id === "L4")!.when).toEqual({ hasChildren: true });
    expect(CHILDREN_BRANCH.none.skipQuestions).toEqual(["love-06", "love-04", "legacy-06"]); // #654
    expect(CHILDREN_BRANCH.none.partial).toEqual([{ question: "legacy-03", part: "по детям" }]);
    expect(CHILDREN_BRANCH.none.followups).toBe(false);
  });
});

describe("окна по году рождения", () => {
  const w = historyWindow;
  it("война: ≤ 1937 — своя память; 1938–1950 — детство после войны; позже — память семьи, только если тема звучала", () => {
    expect(w("war", { birthYear: 1935 })).toBe("own");
    expect(w("war", { birthYear: 1937 })).toBe("own");
    expect(w("war", { birthYear: 1949 })).toBe("postwar_childhood"); // Сәуле
    expect(w("war", { birthYear: 1950 })).toBe("postwar_childhood");
    expect(w("war", { birthYear: 1951, topicHeard: true })).toBe("family"); // Николай: отец-фронтовик
    expect(w("war", { birthYear: 1960 })).toBe("skip");
    expect(w("war", { birthYear: null })).toBe("skip");
    expect(w("war", { birthYear: null, topicHeard: true })).toBe("family");
  });

  it("ашаршылық — только kz, своей памяти нет: память семьи, если в «Корнях» был переезд или потеря предков", () => {
    expect(w("asharshylyk", { birthYear: 1925, packs: ["general", "kz"], topicHeard: true })).toBe("family");
    expect(w("asharshylyk", { birthYear: 1925, packs: ["general", "kz"] })).toBe("skip");
    expect(w("asharshylyk", { birthYear: 1949, packs: ["general"], topicHeard: true })).toBe("skip");
  });

  it("1937 — только koryo: ≤ 1932 своя память, остальным — что рассказывали старшие, без условия", () => {
    expect(w("deportation_1937", { birthYear: 1930, packs: ["koryo"] })).toBe("own");
    expect(w("deportation_1937", { birthYear: 1947, packs: ["general", "koryo"] })).toBe("family"); // Людмила
    expect(w("deportation_1937", { birthYear: 1947, packs: ["general", "kz"] })).toBe("skip");
  });

  it("Желтоқсан — kz, ≤ 1970; девяностые — ≤ 1975; иначе не спрашиваем", () => {
    expect(w("zheltoksan", { birthYear: 1949, packs: ["kz"] })).toBe("own");
    expect(w("zheltoksan", { birthYear: 1971, packs: ["kz"], topicHeard: true })).toBe("skip");
    expect(w("zheltoksan", { birthYear: 1949, packs: ["koryo"] })).toBe("skip");
    expect(w("nineties", { birthYear: 1975 })).toBe("own");
    expect(w("nineties", { birthYear: 1976, topicHeard: true })).toBe("skip");
  });

  it("тема войны «звучала» — фронт, похоронка, трудармия, қара қағаз", () => {
    expect(topicHeardByKeywords("war", "В сорок третьем пришёл қара қағаз")).toBe(true);
    expect(topicHeardByKeywords("war", "Аппади в трудармии был, на шахте")).toBe(true);
    expect(topicHeardByKeywords("war", "Отец с фронта вернулся")).toBe(true);
    expect(topicHeardByKeywords("war", "Жили в Покровке")).toBe(false);
    expect(topicHeardByKeywords("asharshylyk", "что угодно")).toBeNull();
  });
});

describe("#582 gentle — фраза для рассказчика, а не пометка движку", () => {
  it("ни одно gentle костяка не похоже на служебную пометку; каждое — обращение к человеку", () => {
    const gentle = SPINE.filter((i) => i.gentle);
    expect(gentle.length).toBeGreaterThan(0);
    for (const i of gentle) {
      expect(i.gentle, i.id).not.toMatch(/отказ|уточнен|не\s+первыми|движ|пропуск(?!ать)|окно|must|nice|#\d/i);
      // фраза рассказчику: разрешение не отвечать, словами «можно…» / «только то, чем хочется…»
      expect(i.gentle, i.id).toMatch(/можно\s+(не\s+отвечать|пропустить)|чем\s+хочется\s+поделиться/i);
      expect(i.gentle!.length, i.id).toBeLessThanOrEqual(60);
    }
  });

  it("H5: рассказчику — «Если не хочется — можно пропустить», правило «не первыми / без уточнений» — в notes", () => {
    const h5 = SPINE.find((i) => i.id === "H5")!;
    expect(h5.gentle).toBe("Если не хочется — можно пропустить");
    expect(h5.notes!.join(" ")).toMatch(/Не первыми/);
    expect(h5.notes!.join(" ")).toMatch(/без уточнений/);
  });
});
