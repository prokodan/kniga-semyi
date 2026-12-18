// [Л7-аудит] Матрица паритета, шаги «Добавить язык», оплата с промокодом и подарок.
// Очередь перевода после смены языков — настоящая функция ручки (writeBookLangs) на подменённом хранилище; правила
// покупки языка и промокода — чистые функции lib/payments. Денег и ИИ нет.
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

interface ReadyStory {
  id: string;
  text_ru: string | null;
  text_ko: string | null;
}
const db = vi.hoisted(() => ({
  langs: [] as string[],
  stories: [] as { id: string; text_ru: string | null; text_ko: string | null }[],
  marked: [] as string[],
  /** Л9a (#1417): строки глав семьи и отметки очереди пересборки */
  chapters: [] as { family_id: string; storyteller_id: string; block: string; lang: string; status: string; scores: Record<string, unknown> }[],
  refresh: [] as string[],
  /** Л8a: строки story_texts; null — клиента story_texts нет (getDbOrNullFor → null), как раньше */
  texts: null as null | { story_id: string; lang: string; title: string | null; text: string | null; quote: string | null; is_original?: boolean }[],
}));
vi.mock("@/lib/db/api", () => ({
  langsDbRepo: () => ({
    setBookLangs: async (_f: string, langs: string[]) => void (db.langs = langs),
    readyStories: async () => db.stories,
    markTranslating: async (ids: string[]) => void (db.marked = ids),
  }),
}));
vi.mock("@/lib/db", async (orig) => ({ ...(await orig<Record<string, unknown>>()), getDbOrNullFor: () => (db.texts ? {} : null) }));
vi.mock("@/lib/db/book", () => ({
  bookRepoFor: () => ({
    chapterRows: async () => db.chapters,
    refreshStore: () => ({ mark: async (k: { block: string }, reason: string) => void db.refresh.push(`${k.block}:${reason}`) }),
  }),
}));
vi.mock("@/lib/book/texts", async (orig) => ({ ...(await orig<Record<string, unknown>>()), loadStoryTexts: async () => db.texts ?? [] }));

import { writeBookLangs } from "@/app/api/families/[token]/langs/change";
import { LANG_EXTRA_KZT } from "@/lib/payments";
import { addLangOffers, langsLocked } from "@/lib/payments/langs";
import { PROMO_GROUPS } from "@/lib/payments/promo/rules";
import { defaultPriceBook, EDITION_SKU, EDITIONS, skuTitle } from "@/lib/payments/catalog";
import { quote } from "@/lib/payments/pricing";
import { PaymentError } from "@/lib/payments/service";
import { paymentText } from "@/lib/i18n/api";
import { LOCALES } from "@/lib/i18n/locales";
import { languagesFor } from "@/lib/i18n/languages";
import { audiobookLangName } from "@/lib/payments/audiobook";
import { translate } from "@/lib/i18n/translate";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, bookFlagsFor, bookLabel, hasTr } from "./dims";

const ROOT = process.cwd();
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const ru = (id: string): ReadyStory => ({ id, text_ru: "Я родилась в 1941 году в Уштобе.", text_ko: null });
/** История на языке рассказа (Л4e): русская колонка пуста, оригинал — строка story_texts */
const native = (id: string): ReadyStory => ({ id, text_ru: null, text_ko: null });

beforeEach(() => {
  db.langs = [];
  db.stories = [];
  db.marked = [];
  db.texts = null;
  db.chapters = [];
  db.refresh = [];
});

describe("«Добавить язык»: готовые истории встают на перевод", () => {
  it("русская история, книга ru → ru | kk: история в очереди перевода", async () => {
    db.stories = [ru("s-1")];
    expect(await writeBookLangs("fam-1", ["ru", "kk"], { kk: true, any: true })).toEqual(["s-1"]);
    expect(db.marked).toEqual(["s-1"]);
  });

  it("русская история, книга ru | ko → + en (book_any_lang): история в очереди перевода", async () => {
    db.stories = [{ ...ru("s-1"), text_ko: "한국어" }];
    expect(await writeBookLangs("fam-1", ["ru", "ko", "en"], { kk: true, any: true })).toEqual(["s-1"]);
  });

  it(`история на языке рассказа, книга kk → kk | en: история в очереди перевода · ${ISSUES.A03}`, async () => {
    db.stories = [native("s-1")];
    expect(await writeBookLangs("fam-1", ["kk", "en"], { kk: true, any: true })).toEqual(["s-1"]);
  });

  it(`Л8a: строки story_texts прочитаны — история на языке рассказа встаёт по оригиналу и только за недостающим языком · ${ISSUES.A03}`, async () => {
    const row = (story_id: string, lang: string, is_original = false) => ({ story_id, lang, title: "t", text: "Мен 1941 жылы туылдым.", quote: null, is_original });
    db.stories = [native("s-1"), native("s-2"), native("s-3"), ru("s-4")];
    db.texts = [row("s-1", "kk", true), row("s-2", "kk", true), row("s-2", "en"), row("s-4", "ru")];
    // s-1: оригинал kk, en нет → в очередь; s-2: en уже есть → нет; s-3: текста нет вовсе → нет; s-4: русская — как раньше
    expect(await writeBookLangs("fam-1", ["kk", "en"], { kk: true, any: true })).toEqual(["s-1", "s-4"]);
    db.marked = [];
    // книга kk | ko: корейский перевод истории на языке рассказа — строкой, а не колонкой text_ko
    db.texts = [row("s-1", "kk", true), row("s-1", "ko")];
    db.stories = [native("s-1")];
    expect(await writeBookLangs("fam-1", ["kk", "ko"], { kk: true, any: true })).toEqual([]);
  });

  it("ТР4 (#1547): книга ru | kk → + tr: русская история встаёт на перевод только с lang_tr; kk → kk | tr — история на языке рассказа тоже", async () => {
    const row = (story_id: string, lang: string, is_original = false) => ({ story_id, lang, title: "t", text: "Мен 1941 жылы туылдым.", quote: null, is_original });
    db.stories = [ru("s-1")];
    db.texts = [row("s-1", "ru"), row("s-1", "kk")];
    // lang_tr выключен: докупленный турецкий конвейер не видит — переводить нечего (как en / uk без book_any_lang)
    expect(await writeBookLangs("fam-1", ["ru", "kk", "tr"], { kk: true, any: true })).toEqual([]);
    expect(await writeBookLangs("fam-1", ["ru", "kk", "tr"], bookFlagsFor(["tr"]))).toEqual(["s-1"]);
    expect(db.langs).toEqual(["ru", "kk", "tr"]);
    db.stories = [native("s-2")];
    db.texts = [row("s-2", "kk", true)];
    expect(await writeBookLangs("fam-1", ["kk", "tr"], bookFlagsFor(["kk", "tr"]))).toEqual(["s-2"]);
  });

  it("языки записаны даже когда переводить нечего (книга без готовых историй)", async () => {
    await writeBookLangs("fam-1", ["uk", "ko"], { kk: true, any: true });
    expect(db.langs).toEqual(["uk", "ko"]);
  });
});

describe("«Добавить язык»: собранные главы — на пересборку, только где нового языка нет (#1417)", () => {
  const ch = (block: string, lang: string, status = "ready", scores: Record<string, unknown> = {}) => ({ family_id: "fam-1", storyteller_id: "st-1", block, lang, status, scores });
  const row = (story_id: string, lang: string, is_original = false) => ({ story_id, lang, title: "t", text: "Мен 1941 жылы туылдым.", quote: null, is_original });

  it("книга kk с готовой главой → + en: раздел в очереди пересборки", async () => {
    db.stories = [native("s-1")];
    db.texts = [row("s-1", "kk", true)];
    db.chapters = [ch("roots", "kk", "ready", { origin: "kk" })];
    await writeBookLangs("fam-1", ["kk", "en"], { kk: true, any: true });
    expect(db.refresh).toEqual(["roots:ready"]);
  });

  it("глава уже на всех языках, отклонённая и в работе — не отмечаются (лишних вызовов нет)", async () => {
    db.texts = [];
    db.chapters = [
      ch("roots", "ru"), ch("roots", "ko"), ch("roots", "en"), // уже переведена — не трогаем
      ch("childhood", "ru", "rejected"), // показывается рассказами — переводить нечего
      ch("youth", "ru", "checking"), // в работе — сама дойдёт до перевода
      ch("work", "ru"), ch("work", "ko"), // нет en — в очередь
    ];
    await writeBookLangs("fam-1", ["ru", "ko", "en"], { kk: true, any: true });
    expect(db.refresh).toEqual(["work:ready"]);
  });

  it("ru-путь: те же языки ещё раз — ничего не отмечено", async () => {
    db.texts = [];
    db.chapters = [ch("roots", "ru"), ch("roots", "ko")];
    await writeBookLangs("fam-1", ["ru", "ko"], { kk: true, any: true });
    expect(db.refresh).toEqual([]);
  });
});

describe("матрица · «Добавить язык»: цена и условия одинаковы для всех языков", () => {
  // ТР4 (#1547): у книги с турецким флаг lang_tr семьи включён (bookFlagsFor); с lang_tr у любой книги в предложениях есть
  // «Добавить турецкий» — по той же цене. Языков реестра: пять без lang_tr, шесть с ним.
  it.each(BOOK_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name: каждое предложение — одна цена, язык ещё не в книге", ({ langs }) => {
    for (const flags of [bookFlagsFor(langs), { ...bookFlagsFor(langs), tr: true }]) {
      const offers = addLangOffers(langs as BookLang[], LANG_EXTRA_KZT, flags);
      expect(offers.length).toBe((flags.tr ? 6 : 5) - langs.length);
      for (const o of offers) {
        expect(o.priceKzt).toBe(LANG_EXTRA_KZT);
        expect(langs).not.toContain(o.lang);
      }
      expect(offers.some((o) => o.lang === "tr")).toBe(flags.tr && !hasTr(langs));
    }
  });

  it("докупка открывается после первой готовой главы — от языка не зависит", () => {
    expect(langsLocked([{ status: "ready", parent_story_id: null }])).toBe(true);
    expect(langsLocked([{ status: "ready", parent_story_id: "s-0" }, { status: "editing" }])).toBe(false);
  });
});

describe("оплата языка с промокодом", () => {
  it("кампании промокодов умеют скидку на язык книги (группа extra.lang)", () => {
    expect(PROMO_GROUPS.map((g) => g.id)).toContain("extra.lang");
  });

  it(`покупка языка принимает промокод (страница, лист, ручка, buyLang) · ${ISSUES.A04} (Л8e)`, () => {
    const files = [
      "app/(family)/checkout/[token]/lang/page.tsx",
      "app/(family)/checkout/[token]/lang/AddLangForm.tsx",
      "app/api/families/[token]/langs/add/route.ts",
    ];
    for (const f of files) expect(read(f).toLowerCase(), f).toContain("promo");
    const buy = read("lib/payments/server.ts");
    const fn = buy.slice(buy.indexOf("export async function buyLang"), buy.indexOf("function isBookLangCode"));
    expect(fn.toLowerCase()).toContain("promo");
  });
});

describe("подарок по промокоду: правила не зависят от языка книги и рассказа", () => {
  it("ручка подарка не читает языки семьи — один путь для всех пяти языков", () => {
    const src = read("app/api/checkout/gift/route.ts");
    expect(src).not.toMatch(/book_langs|spoken_langs|bookLangs\(|ui_locale/);
    expect(src).toContain('requireFamily(familyToken(req, raw), "pay")'); // права — через lib/authz
    expect(src).toContain("idempotencyKey"); // повторное нажатие не создаёт второй заказ
  });
});

describe("права на ручках языков — только через lib/authz", () => {
  it.each([
    ["app/api/families/[token]/langs/route.ts", 'requireFamily(token, "edit")'],
    ["app/api/families/[token]/langs/add/route.ts", 'requireFamily(token, "pay")'],
    ["app/(family)/record/[token]/lang-actions.ts", 'familyForAction(token, "record")'],
  ])("%s: %s", (file, check) => {
    expect(read(file)).toContain(check);
  });
});

describe("матрица · В1c: версии книги и апгрейд одинаковы на всех языках интерфейса", () => {
  it("шесть языков интерфейса (ТР1: + tr)", () => {
    expect([...LOCALES].sort()).toEqual(["en", "kk", "ko", "ru", "tr", "uk"]);
  });

  for (const locale of LOCALES) {
    it(`${locale}: ответы апгрейда переведены (не по-русски, кроме ru), названия версий — на языке интерфейса`, () => {
      const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
      for (const k of ["api.pay.upgradeNoBook", "api.pay.upgradeStale"] as const) {
        const text = paymentText(t as never, PaymentError.of("not_sellable", k));
        expect(text, k).toBe(t(k));
        expect(text.length, k).toBeGreaterThan(10);
        if (locale !== "ru") expect(text, k).not.toBe(translate("ru", k));
      }
      for (const e of EDITIONS) {
        expect(skuTitle(EDITION_SKU[e], locale)).toBe(skuTitle(`book.digital.${e}`, locale));
        expect(skuTitle(`upgrade.short.${e === "short" ? "standard" : e}`, locale)).toBe(skuTitle(EDITION_SKU[e === "short" ? "standard" : e], locale));
      }
    });
  }

  it("цена апгрейда не зависит от языка: разница цен каталога (2 000 / 4 000 / 2 000)", () => {
    const book = defaultPriceBook();
    const amt = (sku: string) => quote({ items: [{ sku }], book, paidBooks: 0 }).amountKzt;
    expect([amt("upgrade.short.standard"), amt("upgrade.short.full"), amt("upgrade.standard.full")]).toEqual([2_000, 4_000, 2_000]);
  });
});

describe("матрица · А4: аудиокнига одинакова на всех языках книги и интерфейса", () => {
  const book = defaultPriceBook();
  const amt = (sku: string, lang: string) => quote({ items: [{ sku, meta: { lang } }], book, paidBooks: 0 }).amountKzt;

  for (const lang of languagesFor("book")) {
    it(`${lang}: основной язык 6 900 ₸, следующий язык и переозвучка — по 2 900 ₸ (цена не зависит от языка)`, () => {
      expect(amt("extra.audiobook", lang)).toBe(6_900);
      expect(amt("extra.audiobook.lang", lang)).toBe(2_900);
      expect(amt("extra.audiobook.redo", lang)).toBe(2_900);
      expect(audiobookLangName("ru", lang).length).toBeGreaterThan(1);
    });
  }

  for (const locale of LOCALES) {
    it(`${locale}: тексты допа и ответы ручки переведены, названия в каталоге — на языке интерфейса`, () => {
      const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
      for (const k of ["api.pay.audiobookFirst", "api.pay.audiobookRedoFirst", "api.pay.audiobookOwned", "api.ab.badLang", "api.ab.notNarrated"] as const) {
        const text = paymentText(t as never, PaymentError.of("not_sellable", k));
        expect(text, k).toBe(t(k));
        if (locale !== "ru") expect(text, k).not.toBe(translate("ru", k));
      }
      for (const sku of ["extra.audiobook", "extra.audiobook.lang", "extra.audiobook.redo"]) {
        expect(skuTitle(sku, locale).length, sku).toBeGreaterThan(3);
        if (locale !== "ru") expect(skuTitle(sku, locale), sku).not.toBe(skuTitle(sku, "ru"));
      }
      expect(PROMO_GROUPS.map((g) => g.id)).toEqual(expect.arrayContaining(["extra.audiobook", "extra.audiobook.redo"]));
    });
  }
});
