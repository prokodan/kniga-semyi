// I1 (#1166, флаг i18n_v1): языки интерфейса — выбор языка, словари и сторож «голых» русских строк в переведённых экранах.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { en } from "./dict/en";
import { PHRASES_EN } from "./dict/en/phrases";
import { kk } from "./dict/kk";
import { ko } from "./dict/ko";
import { uk } from "./dict/uk";
import { tr } from "./dict/tr";
import { PHRASES_TR } from "./dict/tr/phrases";
import { ru, type Key } from "./dict/ru";
import { acceptedLocales, pickLocale } from "./locales";
import { phrase } from "./phrases";
import { makeT, makeTp, translate } from "./translate";

const ROOT = path.resolve(__dirname, "../..");
const CYR = /[А-Яа-яЁё]/;

/**
 * Экраны, переведённые на ключи (публичная часть и путь семьи). Новая русская строка здесь — только через словарь
 * lib/i18n/dict/ru/<раздел>.ts и en/<раздел>.ts. Строка, которая должна остаться по-русски (данные для phrase(), разбор
 * русского текста), помечается в конце `// i18n-ok: <почему>`. Комментарии и console.* — не тексты для людей.
 */
export const TRANSLATED = [
  // главная, /pricing, шапка сайта
  "app/page.tsx",
  "app/(site)/pricing/page.tsx",
  "components/site/Landing.tsx",
  "components/site/SiteShell.tsx",
  "components/site/OfferCard.tsx",
  // Д2a: главная v3 (образцы на ru / kk — в home-v3.ts, помечены i18n-ok)
  "components/site/v3/HomeV3.tsx",
  "components/site/v3/home-v3.ts",
  // Д2б (флаг design_v3): /pricing v3 и каркас v3
  "components/site/PricingV3.tsx",
  "components/site/SiteShellV3.tsx",
  "components/site/ShellSwitch.tsx",
  "components/ui/LocaleSwitcher.tsx",
  // Д1a (#1196): базовые компоненты дизайна v3 — тексты только из словаря (lib/i18n/dict/*/v3.ts)
  "components/ui/v3/Button.tsx",
  "components/ui/v3/Card.tsx",
  "components/ui/v3/Eyebrow.tsx",
  "components/ui/v3/SectionHeading.tsx",
  "components/ui/v3/SiteHeaderV3.tsx",
  "components/ui/v3/SiteFooterV3.tsx",
  "components/ui/v3/LangStatusChip.tsx",
  // /start
  "app/(family)/start/page.tsx",
  "app/(family)/start/StartFormV2.tsx",
  "app/(family)/start/shared.tsx",
  "app/(family)/start/CountryStep.tsx",
  // /login и форма кода
  "app/(auth)/login/page.tsx",
  "app/(auth)/login/continue/page.tsx",
  "app/(auth)/login/continue/ContinueLogin.tsx",
  "app/(auth)/_ui/EmailCodeForm.tsx",
  "app/(auth)/_ui/GoogleButton.tsx",
  // запись
  "app/(family)/record/[token]/page.tsx",
  "app/(family)/record/[token]/RecordChooser.tsx",
  "app/(family)/record/[token]/RecordFlow.tsx",
  "app/(family)/record/[token]/PaywallCard.tsx",
  "app/(family)/record/[token]/Welcome.tsx",
  "app/(family)/record/[token]/question-line.tsx",
  "components/recorder/Recorder.tsx",
  "components/recorder/MicHint.tsx",
  "app/(family)/_ui/ListenLabel.tsx",
  "app/(family)/_ui/WaitSkip.tsx",
  // страница книги
  "app/(family)/f/[token]/page.tsx",
  "app/(family)/f/[token]/BookHubPage.tsx",
  "app/(family)/f/[token]/StorytellerPhoto.tsx",
  "components/book/BookHub.tsx",
  "app/(family)/_ui/BlockProgress.tsx",
  "app/(family)/_ui/ShareLink.tsx",
  // «Тариф и покупки»
  "app/(family)/checkout/[token]/plan/page.tsx",
  "app/(family)/extras/[token]/TaleBuy.tsx",
  "app/(family)/_ui/OwnerPays.tsx",
  "lib/payments/shop.ts",
  // Л8e (#1397, #1177): оплата книги, «Добавить язык» с промокодом, демо-провайдер, подарок, «Языки книги» и согласие на них
  "app/(family)/checkout/[token]/page.tsx",
  "app/(family)/checkout/[token]/CheckoutForm.tsx",
  "app/(family)/checkout/[token]/PromoRow.tsx",
  "app/(family)/checkout/[token]/ContinueRecording.tsx",
  "app/(family)/checkout/[token]/lang/page.tsx",
  "app/(family)/checkout/[token]/lang/AddLangForm.tsx",
  "app/(family)/checkout/[token]/pay/page.tsx",
  "app/(family)/checkout/[token]/pay/PayDemo.tsx",
  "app/(family)/checkout/[token]/gift/page.tsx",
  "app/(family)/checkout/[token]/gift/GiftForm.tsx",
  "app/(family)/f/[token]/BookLangs.tsx",
  "app/(family)/consent/[token]/langs/page.tsx",
  "app/(family)/consent/[token]/langs/LangConsentForm.tsx",
  // кабинет
  "app/account/page.tsx",
  // Р2б (флаг books_nav): «Мои книги», полоска «Книга: … ▾», лист и вопрос перед записью
  "app/account/_ui/MyBooks.tsx",
  "components/account-nav/BookFrame.tsx",
  "components/account-nav/BookPhoto.tsx",
  "components/account-nav/BookSwitch.tsx",
  "components/account-nav/NextBook.tsx",
  "components/account-nav/RecordGate.tsx",
  "app/account/_ui/OwnerBanner.tsx",
  // #1970: «Сообщить о проблеме» и баннер «Тестовый запуск» — на странице книги, записи и в кабинете
  "components/feedback/ReportProblem.tsx",
  "components/feedback/ReportProblemForm.tsx",
  "app/account/_ui/LogoutButton.tsx",
  // Л9d (#1177): древо, страница сборки PDF, сказки и допы, плеер /listen без v3
  "app/(family)/f/[token]/tree/page.tsx",
  "app/(family)/f/[token]/tree/actions.ts",
  "components/book/TreeView.tsx",
  "app/book/[token]/page.tsx",
  "app/book/[token]/BookActions.tsx",
  "app/book/[token]/page-text.ts",
  "app/(family)/f/[token]/tales/page.tsx",
  "app/(family)/f/[token]/tales/TalesCards.tsx",
  "app/(family)/extras/[token]/page.tsx",
  "app/(family)/extras/[token]/little-story/page.tsx",
  "app/(family)/extras/[token]/tale2/page.tsx",
  "components/tale/TaleBook.tsx",
  "components/tale/TaleBase.tsx",
  "components/chapter/VoicePlayer.tsx",
  "components/chapter/ChapterVoices.tsx",
  "app/(family)/checkout/[token]/pay/page.tsx",
  "app/account/links/page.tsx",
  "app/account/links/actions.ts",
  "app/account/rod/page.tsx",
  "app/account/rod/invite/page.tsx",
  "app/account/rod/actions.ts",
  "app/account/rod/_lib/server.ts",
  "app/account/rod/_ui/InviteCard.tsx",
  "app/account/rod/_ui/shell.tsx",
  "app/rod/[token]/page.tsx",
  "app/rod/[token]/actions.ts",
  // Р5г: слой «Род» на древе и кабинет Рода
  "app/(family)/f/[token]/tree/rod.ts",
  "app/(family)/f/[token]/tree/rod-actions.ts",
  "app/(family)/f/[token]/tree/_ui/RodHead.tsx",
  "components/book/RodCard.tsx",
  "app/account/rod/anchor/page.tsx",
  "app/account/rod/manage/page.tsx",
  "app/account/rod/confirm/page.tsx",
  "app/account/rod/add/page.tsx",
  "app/account/rod/tree-actions.ts",
  "app/account/rod/_lib/act.ts",
  "app/account/rod/_lib/desk.ts",
  "app/account/rod/_ui/BookRod.tsx",
  "app/account/rod/_ui/parts.tsx",
  "lib/account/rod-view.ts",
] as const;

/** Строки кода с кириллицей вне комментариев, console.* и помеченных `i18n-ok`. */
export function bareRussian(src: string): { line: number; text: string }[] {
  const noBlocks = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return noBlocks
    .split("\n")
    .map((text, i) => ({ line: i + 1, text }))
    .filter(({ text }) => !text.includes("i18n-ok") && !text.includes("console."))
    .map(({ line, text }) => ({ line, text: text.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/\s.*$/, "") }))
    .filter(({ text }) => CYR.test(text));
}

describe("сторож: нет «голых» русских строк в переведённых экранах", () => {
  it.each(TRANSLATED)("%s", (file) => {
    const found = bareRussian(readFileSync(path.join(ROOT, file), "utf8"));
    expect(found.map((f) => `${file}:${f.line}: ${f.text.trim()}`)).toEqual([]);
  });
  it("сам сторож видит русскую строку и пропускает комментарии", () => {
    const src = ['// комментарий', 'const a = "Привет";', "/* блок\n по-русски */", "x(); // хвост по-русски", 'log("ok"); // i18n-ok: данные'].join("\n");
    expect(bareRussian(src)).toEqual([{ line: 2, text: 'const a = "Привет";' }]);
  });
});

describe("выбор языка: cookie → Accept-Language → ru", () => {
  it("cookie важнее браузера", () => {
    expect(pickLocale("kk", "en-US,en;q=0.9")).toBe("kk");
  });
  it("неизвестная cookie — как без неё", () => {
    expect(pickLocale("de", "en-US")).toBe("en");
    expect(pickLocale(undefined, "ko-KR,ko;q=0.9,en;q=0.5")).toBe("ko");
  });
  it("Accept-Language по весу, регион отброшен, q=0 и чужие языки пропущены", () => {
    expect(acceptedLocales("de-DE,ru;q=0.5,en;q=0.8")).toEqual(["en", "ru"]);
    expect(acceptedLocales("en;q=0,kk-KZ")).toEqual(["kk"]);
    expect(acceptedLocales("")).toEqual([]);
  });
  it("ничего подходящего — ru", () => {
    expect(pickLocale(null, "de-DE,fr;q=0.8")).toBe("ru");
    expect(pickLocale(null, null)).toBe("ru");
  });
});

const KEYS = Object.keys(ru) as Key[];
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("словари", () => {
  it("en — полный, без кириллицы и не копия русского", () => {
    for (const k of KEYS) {
      expect(typeof en[k], k).toBe("string");
      expect(CYR.test(en[k]), `${k}: ${en[k]}`).toBe(false);
    }
    const same = KEYS.filter((k) => ru[k] && en[k] === ru[k]);
    expect(same).toEqual([]);
  });
  it("подстановки {…} — те же, что в ru (en, kk, ko, uk)", () => {
    for (const k of KEYS) {
      expect(vars(en[k]), `en ${k}`).toEqual(vars(ru[k]));
      for (const [l, d] of [["kk", kk], ["ko", ko], ["uk", uk], ["tr", tr]] as const) {
        const v = d[k];
        if (v !== undefined) expect(vars(v), `${l} ${k}`).toEqual(vars(ru[k]));
      }
    }
  });
  it("Л1b: kk, ko, uk — словари по ключам ru (нет строки — по-русски), ko без кириллицы, кроме слов семьи", () => {
    for (const k of KEYS) {
      const v = ko[k];
      // в ko кириллица только в образцах слов семьи (әже, апа, асянди) — главная v3
      if (v !== undefined && k !== "v3home.langs.1.text" && k !== "v3home.langs.2.text") expect(CYR.test(v), `ko ${k}: ${v}`).toBe(false);
    }
    expect(translate("kk", "start.submit")).toBe("Кітап құру");
    expect(translate("kk", "brand")).toBe("Отбасы кітабы");
    expect(translate("ko", "brand")).toBe("가족의 책");
    expect(translate("uk", "brand")).toBe("Книга родини");
    expect(translate("uk", "locale.label")).toBe("Мова інтерфейсу");
  });
  it("подстановка и формы числа", () => {
    expect(makeT("en")("pricing.secondBook", { pct: 20 })).toBe("A second book for the same family — 20% off.");
    const ruTp = makeTp("ru");
    expect([1, 2, 5, 11, 21].map((n) => ruTp("book.tile.voices", n))).toEqual(["1 запись", "2 записи", "5 записей", "11 записей", "21 запись"]);
    expect(makeTp("en")("book.tile.voices", 1)).toBe("1 recording");
    expect(makeTp("en")("book.tile.voices", 3)).toBe("3 recordings");
    expect(makeTp("kk")("book.tile.voices", 3)).toBe("3 жазба");
    expect(makeTp("ko")("book.tile.voices", 3)).toBe("녹음 3개");
    expect([1, 2, 5, 21].map((n) => makeTp("uk")("book.tile.voices", n))).toEqual(["1 запис", "2 записи", "5 записів", "21 запис"]);
  });
  it("фразы из данных: en без кириллицы; ru и неизвестная фраза — как есть", () => {
    for (const [k, v] of Object.entries(PHRASES_EN)) expect(CYR.test(v), `${k}: ${v}`).toBe(false);
    expect(phrase("en", "Казахстан")).toBe("Kazakhstan");
    expect(phrase("ru", "Казахстан")).toBe("Казахстан");
    expect(phrase("en", "Новая строка каталога")).toBe("Новая строка каталога");
    expect(phrase("en", null)).toBeNull();
    expect([phrase("kk", "Казахстан"), phrase("ko", "Казахстан"), phrase("uk", "Россия")]).toEqual(["Қазақстан", "카자흐스탄", "Росія"]);
  });
});

// ТР1 (#1528): турецкий словарь — полный (все ключи ru), без кириллицы, на «Siz»
describe("ТР1 · словарь tr", () => {
  it("полный: каждый ключ ru есть в tr, без кириллицы (кроме слов семьи в образцах)", () => {
    const FAMILY_WORDS = new Set(["v3home.langs.1.text", "v3home.langs.2.text"]);
    for (const k of KEYS) {
      const v = (tr as Record<string, string | undefined>)[k];
      if (ru[k] === "") continue;
      expect(typeof v, k).toBe("string");
      if (!FAMILY_WORDS.has(k)) expect(CYR.test(v!), `tr ${k}: ${v}`).toBe(false);
    }
  });
  it("на «Siz»: нет форм «sen» в интерфейсе", () => {
    const SEN = /(?<![\p{L}])(sen|seni|sana|senin|sende|senden|seninle)(?![\p{L}])/iu;
    for (const k of KEYS) {
      const v = (tr as Record<string, string | undefined>)[k];
      if (v) expect(SEN.test(v), `tr ${k}: ${v}`).toBe(false);
    }
  });
  it("бренд, переключатель, формы числа и фразы из данных", () => {
    expect(translate("tr", "brand")).toBe("Aile Kitabı");
    expect(makeTp("tr")("book.tile.voices", 3)).toMatch(/^3 /);
    for (const [k, v] of Object.entries(PHRASES_TR)) expect(CYR.test(v), `${k}: ${v}`).toBe(false);
  });
});

describe("Л6b (#1380): корейская частица после подстановки в t()", () => {
  it("「{name}」를 / 을 — по 받침 названия, у других языков подстановка прежняя", () => {
    expect(translate("ko", "pricing.v3.printTopUp", { name: "가족책", price: "5 000 ₸" })).toContain("「가족책」을 구매한");
    expect(translate("ko", "pricing.v3.printTopUp", { name: "디지털", price: "5 000 ₸" })).toContain("「디지털」을 구매한");
    expect(translate("ko", "pricing.v3.printTopUp", { name: "프리미엄 세트", price: "5 000 ₸" })).toContain("「프리미엄 세트」를 구매한");
    // цена — знак валюты в конце: окончание не знаем, связку не трогаем
    expect(translate("ko", "pricing.v3.printTopUp", { name: "가족책", price: "5 000 ₸" })).toContain("5 000 ₸예요");
    expect(translate("ru", "pricing.v3.printTopUp", { name: "Семья", price: "5 000 ₸" })).toBe(ru["pricing.v3.printTopUp"].replace("{name}", "Семья").replace("{price}", "5 000 ₸"));
    // неизвестная подстановка остаётся как есть
    expect(translate("ko", "pricing.v3.chooseNamed")).toBe("「{name}」 선택");
  });
});
