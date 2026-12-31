// В1d (флаг book_editions): что экраны показывают про версии книги — числа из профилей (content/editions.ts) и цены из
// каталога (lib/payments/catalog.ts), а не зашитые в интерфейс.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDITION_ESTIMATES, EDITION_PROFILES, EDITIONS } from "@/content/editions";
import { DEFAULT_PRICES, PLAN_EDITION } from "@/lib/payments/catalog";
import { LOCALES } from "@/lib/i18n/locales";
import { photoSlots } from "@/lib/photos/slots";
import { edition as RU } from "@/lib/i18n/dict/ru/edition";
import { edition as EN } from "@/lib/i18n/dict/en/edition";
import { edition as KK } from "@/lib/i18n/dict/kk/edition";
import { edition as KO } from "@/lib/i18n/dict/ko/edition";
import { edition as UK } from "@/lib/i18n/dict/uk/edition";
import {
  EDITION_PLAN,
  RECOMMENDED,
  chapterCounts,
  chapterTitleOf,
  choosable,
  editionCards,
  editionFacts,
  editionOfPlan,
  editionPrices,
  hubChapters,
  upgradeOffer,
  type EditionSituation,
} from "./edition-view";

const prices = editionPrices(DEFAULT_PRICES);
const at = (current: EditionSituation["current"], printPaid = false): EditionSituation => ({ current, printPaid, prices });
const priceOf = (e: (typeof EDITIONS)[number]) => DEFAULT_PRICES[`book.${e}`]!;

describe("версии книги: числа карточек — из профилей", () => {
  it("главы 5 / 8 / 8, «Дальше — 5 или 8 глав»", () => {
    expect(EDITIONS.map((e) => editionFacts(e).chapters)).toEqual(EDITIONS.map((e) => EDITION_PROFILES[e].chapters.length));
    expect(editionFacts("short").chapters).toBe(5);
    expect(editionFacts("full").chapters).toBe(8);
    expect(chapterCounts()).toEqual([5, 8]);
  });
  it("вопросы и время записи растут от Короткой к Полной; время без пересечений, страниц на стене нет (В3b #1505)", () => {
    const f = EDITIONS.map((e) => editionFacts(e));
    expect(f[0]!.questions).toBeLessThan(f[1]!.questions);
    expect(f[1]!.questions).toBeLessThan(f[2]!.questions);
    // стена: «около N вопросов» — вместе с «Корнями»
    for (const x of f) expect(x.asked).toBeGreaterThan(x.questions);
    expect(f.map((x) => x.asked)).toEqual([...f.map((x) => x.asked)].sort((a, b) => a - b));
    // решение Данила 18.12: «до 1 ч» / «1–2 ч» / «2–3,5 ч» — у следующей версии «от» не меньше «до» предыдущей
    expect(f.map((x) => x.hours)).toEqual([[0, 1], [1, 2], [2, 3.5]]);
    for (let i = 1; i < f.length; i++) expect(f[i]!.hours[0]).toBeGreaterThanOrEqual(f[i - 1]!.hours[1]);
    for (const x of f) {
      expect(x.hours).toEqual(EDITION_ESTIMATES[x.edition].hours);
      expect("pages" in x).toBe(false);
      for (const h of x.hours) expect(h * 2).toBe(Math.round(h * 2));
    }
    // главы родных — только у Полной: «8 глав + 2 главы родных»
    expect(f.map((x) => x.kinChapters)).toEqual([0, 0, 2]);
  });
  it("что входит: глубина, допы и новые главы Полной", () => {
    expect(editionFacts("short").includes[0]).toBe("ed.inc.must");
    expect(editionFacts("full").includes).toContain("ed.inc.grandkids_ask");
    expect(editionFacts("full").includes).toContain("ed.inc.family_voices");
    expect(editionFacts("standard").includes).not.toContain("ed.inc.grandkids_ask");
  });
  it("П2 (#1600): «Рецепт семьи» — только когда рецепт у семьи включён (family_recipe); без признака — как раньше", () => {
    expect(editionFacts("standard").includes).toContain("ed.inc.recipe");
    expect(editionFacts("standard", [], { recipe: true }).includes).toContain("ed.inc.recipe");
    for (const e of EDITIONS) expect(editionFacts(e, [], { recipe: false }).includes).not.toContain("ed.inc.recipe");
    // остальной состав не меняется
    expect(editionFacts("full", [], { recipe: false }).includes).toEqual(editionFacts("full").includes.filter((k) => k !== "ed.inc.recipe"));
    // карточки стены и оплаты читают признак из положения семьи
    for (const c of editionCards({ ...at(null), recipe: false })) expect(c.includes).not.toContain("ed.inc.recipe");
    expect(editionCards({ ...at(null), recipe: true }).find((c) => c.edition === "standard")!.includes).toContain("ed.inc.recipe");
  });
  it("П4 (#2164): число фото — по составу версии и только когда фото у глав включены", () => {
    for (const c of editionCards(at(null))) expect(c.photos).toBeUndefined();
    expect(editionCards({ ...at(null), photos: true }).map((c) => c.photos)).toEqual(EDITIONS.map((e) => photoSlots(e).length));
  });
  it("тарифы оплаты — те же, что у сервера (PLAN_EDITION)", () => {
    for (const e of EDITIONS) {
      expect(PLAN_EDITION[EDITION_PLAN[e]]).toBe(e);
      expect(editionOfPlan(EDITION_PLAN[e])).toBe(e);
    }
    expect(editionOfPlan("print-1")).toBeNull();
  });
});

describe("карточки версий", () => {
  it("до оплаты: три цены каталога, советуем Стандарт", () => {
    const cards = editionCards(at(null));
    expect(cards.map((c) => c.state)).toEqual(["buy", "buy", "buy"]);
    expect(cards.map((c) => c.payKzt)).toEqual(EDITIONS.map(priceOf));
    expect(cards.filter((c) => c.recommended).map((c) => c.edition)).toEqual([RECOMMENDED]);
    expect(RECOMMENDED).toBe("standard");
  });
  it("с Короткой: своя — «ваша», выше — доплата разницей цен каталога", () => {
    const cards = editionCards(at("short"));
    expect(cards.map((c) => c.state)).toEqual(["owned", "upgrade", "upgrade"]);
    expect(cards[1]!.payKzt).toBe(priceOf("standard") - priceOf("short"));
    expect(cards[2]!.payKzt).toBe(priceOf("full") - priceOf("short"));
    expect(cards.filter(choosable).map((c) => c.edition)).toEqual(["standard", "full"]);
  });
  it("с Полной: ниже — «уже входит», выбрать нечего", () => {
    expect(editionCards(at("full")).map((c) => c.state)).toEqual(["lower", "lower", "owned"]);
  });
  it("#1491: после оплаченной печати версия не меняется", () => {
    expect(editionCards(at("standard", true)).map((c) => c.state)).toEqual(["lower", "owned", "print"]);
  });
  it("нет цены в каталоге — «скоро», не продаётся", () => {
    const cards = editionCards({ current: null, printPaid: false, prices: { short: 1, standard: 2 } });
    expect(cards[2]!.state).toBe("off");
    expect(choosable(cards[2]!)).toBe(false);
  });
});

describe("строка апгрейда на хабе", () => {
  it("Короткая → Стандарт: разница цен и «ещё 3 главы»", () => {
    expect(upgradeOffer(at("short"))).toEqual({ to: "standard", planId: "digital-2", diffKzt: priceOf("standard") - priceOf("short"), moreChapters: 3, newChapters: [] });
  });
  it("Стандарт → Полная: «Внуки спрашивают» и «Голоса семьи»", () => {
    const up = upgradeOffer(at("standard"))!;
    expect(up.to).toBe("full");
    expect(up.moreChapters).toBe(0);
    expect(up.newChapters).toEqual(EDITION_PROFILES.full.newChapters);
  });
  it("нет строки: без версии, у Полной, после печати (#1491), без цен", () => {
    expect(upgradeOffer(at(null))).toBeNull();
    expect(upgradeOffer(at("full"))).toBeNull();
    expect(upgradeOffer(at("short", true))).toBeNull();
    expect(upgradeOffer({ current: "short", printPaid: false, prices: {} })).toBeNull();
  });
});

describe("«Глава N из M» на хабе", () => {
  it("Короткая: 5 глав, глава из нескольких разделов готова, когда записаны все", () => {
    const short = EDITION_PROFILES.short;
    const merged = short.chapters.find((c) => c.blocks.length > 1)!;
    const before = short.chapters.slice(0, short.chapters.indexOf(merged)).flatMap((c) => c.blocks);
    const h = hubChapters("short", [...before, merged.blocks[0]!]);
    expect(h.total).toBe(5);
    expect(h.chapters.find((c) => c.id === merged.id)!.state).toBe("started");
    expect(h.number).toBe(short.chapters.indexOf(merged) + 1);
  });
  it("только «Корни» — «Глава 2 из 8» у Стандарта; всё записано — последняя", () => {
    expect(hubChapters("standard", ["roots"]).number).toBe(2);
    const all = EDITION_PROFILES.standard.chapters.flatMap((c) => c.blocks);
    expect(hubChapters("standard", all).number).toBe(8);
  });
  it("название главы на языке экрана", () => {
    const id = EDITION_PROFILES.short.chapters[1]!.id;
    for (const l of LOCALES) expect(chapterTitleOf(id, l)).toBeTruthy();
    expect(chapterTitleOf("нет-такой")).toBeNull();
  });
});

describe("тексты ed.* — на всех 5 языках", () => {
  const keys = Object.keys(RU);
  it.each([
    ["en", EN],
    ["kk", KK],
    ["ko", KO],
    ["uk", UK],
  ] as const)("%s", (_, dict) => {
    expect(Object.keys(dict).sort()).toEqual([...keys].sort());
    for (const k of keys) expect((dict as Record<string, string>)[k], k).toBeTruthy();
  });
  it("ключи «что входит» есть у каждой версии", () => {
    for (const e of EDITIONS) for (const k of editionFacts(e).includes) expect(RU).toHaveProperty([k]);
  });
  it("в компонентах версий нет русских строк мимо словаря", () => {
    const root = process.cwd();
    for (const file of ["components/edition/EditionCompare.tsx", "components/edition/edition-view.ts", "app/(family)/_ui/EditionProgress.tsx"]) {
      const src = readFileSync(path.join(root, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      const bare = src
        .split("\n")
        .map((l) => l.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/\s.*$/, ""))
        .filter((l) => /[А-Яа-яЁё]/.test(l));
      expect(bare, file).toEqual([]);
    }
  });
});

describe("В3a: после апгрейда — добавленные вопросы на хабе", () => {
  it("с какой версии поднялись: самая ранняя «от» основной книги; без апгрейда — null", async () => {
    const { upgradedFromOf } = await import("./edition-view");
    expect(upgradedFromOf([{ sku: "book.short", book: null }], "short")).toBeNull();
    // права из базы: апгрейд выдаёт право book.<до>, прежнее book.<от> остаётся
    expect(upgradedFromOf([{ sku: "book.short", book: null }, { sku: "book.standard", book: null }], "standard")).toBe("short");
    expect(upgradedFromOf([{ sku: "book.full", book: null }], "full")).toBeNull();
    expect(upgradedFromOf([{ sku: "book.short", book: null }, { sku: "upgrade.short.standard", book: null }], "standard")).toBe("short");
    expect(
      upgradedFromOf([{ sku: "book.short", book: null }, { sku: "upgrade.short.standard", book: null }, { sku: "upgrade.standard.full", book: null }], "full"),
    ).toBe("short");
    // апгрейд другой книги (другой рассказчик) — не про основную
    expect(upgradedFromOf([{ sku: "book.short", book: null }, { sku: "book.full", book: "st2" }], "short")).toBeNull();
    expect(upgradedFromOf([], null)).toBeNull();
  });

  it("добавленные вопросы без рассказа — по главам; отвеченные уходят из счёта, всё отвечено — пусто", async () => {
    const { addedLeft } = await import("./edition-view");
    const { addedByUpgrade } = await import("@/content/editions");
    const { QUESTIONS } = await import("@/content/questions/bank");
    const packs = ["general", "koryo"];
    const all = addedByUpgrade("short", "standard", QUESTIONS, packs);
    expect(all.length).toBeGreaterThan(0);
    const left = addedLeft("short", "standard", packs, new Set());
    expect(left).toEqual(all.map((a) => ({ block: a.block, count: a.ids.length })));
    const first = all[0]!;
    const minus = addedLeft("short", "standard", packs, new Set(first.ids));
    expect(minus.find((a) => a.block === first.block)).toBeUndefined();
    expect(addedLeft("short", "standard", packs, new Set(all.flatMap((a) => a.ids)))).toEqual([]);
    expect(addedLeft(null, "standard", packs, new Set())).toEqual([]);
  });
});
