// [Л7-аудит] Матрица паритета, экраны: что на пути семьи остаётся по-русски при любом языке интерфейса и книги.
// На каждый шаг сценария — потолок (число русских строк вне словаря на 18.12): расти не должно; цель «0» стоит известным
// провалом со ссылкой на issue. Киоск, центр и админка — только по-русски по решению (docs/LANGUAGES.md §5), их здесь нет.
// Счётчик от языка не зависит: потолок 0 — значит, и турецкий интерфейс (ТР1) на этих шагах русских строк вне словаря не видит.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ISSUES } from "./dims";
import { bareRussian, count, type Step } from "./screens";

const ROOT = process.cwd();

const STEPS: Step[] = [
  { step: "/start создаёт книгу", paths: ["app/(family)/start"], now: 0, issue: "" },
  { step: "страница книги (хаб)", paths: ["app/(family)/f/[token]/page.tsx", "app/(family)/f/[token]/BookHubPage.tsx", "components/book/BookHub.tsx"], now: 0, issue: "" },
  {
    step: "интервью: экран записи, «Рецепт семьи», диктофон",
    paths: ["app/(family)/record", "components/recorder", "app/(family)/_ui/InterviewProgress.tsx", "app/(family)/_ui/progress-line.ts"],
    now: 0, // Л9c: было 62 (18.12) — ключи rcp.* / recr.* / up.* / iv.* словаря interview.ts
    issue: "#1177",
  },
  {
    step: "история и глава: страница истории, правка, раздел книги, ожидание главы",
    paths: [
      "app/(family)/chapter", "app/(family)/draft", "app/(family)/f/[token]/chapter", "components/chapter", "components/draft",
      "components/book/SectionPage.tsx", "components/book/v3/SectionPageV3.tsx", "components/book/ChapterProgress.tsx", "components/book/ChapterText.tsx",
      "components/book/StoriesList.tsx", "components/book/v3/ChapterLang.tsx", "components/book/v3/SpreadV3.tsx",
    ],
    now: 0, // Л9c: было 169 (18.12) — ключи ch.* / dr.* словарей chapter.ts / draft.ts
    issue: "#1177",
  },
  { step: "уровень книги: «Решения», «Рецепты»", paths: ["app/(family)/f/[token]/decisions", "app/(family)/f/[token]/recipes", "components/book/DecisionsPage.tsx", "components/decisions"], now: 0, issue: "" }, // Л9c: было 46 — ключи dec.* / rcp.page.*
  { step: "словарь имён и «Проверьте слово»", paths: ["app/(family)/f/[token]/names"], now: 0, issue: "" }, // Л9c: было 42 — ключи nm.*
  { step: "PDF: страница сборки книги", paths: ["app/book"], now: 0, issue: "" },
  {
    step: "/listen и QR (экран читателя)",
    paths: ["app/listen", "components/ui/v3/ListenChapter.tsx", "components/ui/v3/ListenPlayer.tsx", "components/ui/v3/ListenParts.tsx", "components/chapter/QrCode.tsx",
      "components/chapter/VoicePlayer.tsx", "components/chapter/ChapterVoices.tsx"], // Л9d (#1433): плеер без design_v3 — подписи по языку книги
    now: 0, // Л8b: было 55 строк в 7 файлах (18.12) — подписи ключами listen.* / qr.* на основном языке книги
    issue: ISSUES.A08,
  },
  {
    step: "«Добавить язык» и оплата с промокодом",
    paths: [
      "app/(family)/checkout/[token]/lang", "app/(family)/checkout/[token]/page.tsx", "app/(family)/checkout/[token]/CheckoutForm.tsx",
      "app/(family)/checkout/[token]/ContinueRecording.tsx", "app/(family)/checkout/[token]/pay", "app/(family)/f/[token]/BookLangs.tsx", "app/(family)/consent/[token]/langs",
      "app/(family)/checkout/[token]/PromoRow.tsx",
    ],
    now: 0, // Л8e: было 101 (18.12) — переведено на ключи lib/i18n/dict/*/pay.ts
    issue: "",
  },
  { step: "подарок по промокоду", paths: ["app/(family)/checkout/[token]/gift"], now: 0, issue: "" }, // Л8e: было 24
  { step: "древо семьи", paths: ["app/(family)/f/[token]/tree", "components/book/TreeView.tsx"], now: 0, issue: "" },
  { step: "сказки", paths: ["app/(family)/f/[token]/tales", "app/(family)/extras", "components/tale"], now: 0, issue: "" },
];

describe("экраны пути семьи: русские строки вне словаря по шагам сценария", () => {
  for (const s of STEPS) {
    it(`${s.step}: не больше ${s.now}`, () => {
      const c = count(ROOT, s.paths);
      expect(c.total, c.files.slice(0, 6).map(([f, n]) => `${f}: ${n}`).join("\n")).toBeLessThanOrEqual(s.now);
    });
    if (s.now > 0) it.fails(`${s.step}: переведён целиком (сейчас ${s.now} строк по-русски) · ${s.issue}`, () => expect(count(ROOT, s.paths).total).toBe(0));
  }

  it("итог: 0 строк на 4 шагах (18.12: было 808 на 10; Л8e −125 — «Добавить язык» и подарок; Л8b −55 — /listen; Л9d −332 — PDF, древо, сказки, плеер; Л9c −319 — интервью, история и глава, «Решения»/«Рецепты», словарь имён) — число для отчёта", () => {
    expect(STEPS.reduce((a, s) => a + count(ROOT, s.paths).total, 0)).toBeLessThanOrEqual(0);
  });

  it("счётчик видит русскую строку и не считает комментарии, таблицы подписей по языкам и казахский / украинский текст", () => {
    const src = ["// комментарий", 'const a = "Привет";', '  ru: "Глава",', '  kk: "Тарау",', 'const b = "Қош келдіңіз";', 'const c = "Ласкаво просимо, їжак";', "x(); // хвост по-русски"].join("\n");
    expect(bareRussian(src)).toBe(1);
  });
});

describe("ответы сервера семье: сообщения, зашитые по-русски (вне apiT)", () => {
  const FILES = [
    "app/api/families/[token]/langs/add/route.ts",
    "app/api/families/[token]/langs/route.ts",
    "app/api/checkout/route.ts",
    "app/api/checkout/pay/route.ts",
    "app/api/checkout/gift/route.ts",
    "app/api/stories/route.ts",
    "app/api/recipe/route.ts",
    "app/api/consent/route.ts",
    "app/api/consent/agree/route.ts",
  ];
  const russianErrors = (file: string) =>
    readFileSync(path.join(ROOT, file), "utf8")
      .split("\n")
      .filter((l) => /new (AccessError|PaymentError)\([^)]*["'`][^"'`]*[А-Яа-яЁё]/.test(l) || /message:\s*["'`][^"'`]*[А-Яа-яЁё]/.test(l)).length;

  it("число таких сообщений в ручках пути семьи не растёт (было 25 в 9 файлах; Л8e — 0)", () => {
    expect(FILES.reduce((a, f) => a + russianErrors(f), 0)).toBeLessThanOrEqual(0);
  });
  it("сообщений по-русски в ручках пути семьи нет (Л8e, #1177)", () => expect(FILES.reduce((a, f) => a + russianErrors(f), 0)).toBe(0));
});

describe("даты и числа на экранах семьи", () => {
  it("хаб книги: дата подарка — по языку интерфейса", () => {
    expect(readFileSync(path.join(ROOT, "app/(family)/f/[token]/BookHubPage.tsx"), "utf8")).toContain('toLocaleDateString(locale === "ru" ? "ru-RU" : locale');
  });
  it("страница сборки PDF: дата «собрано …» — по языку интерфейса (Л8e, #1177)", () => {
    expect(readFileSync(path.join(ROOT, "app/book/[token]/page.tsx"), "utf8")).not.toContain('toLocaleString("ru-RU"');
  });
  it("формы числа и названия месяцев есть у среды для всех шести языков (Intl; ТР4 — + tr)", () => {
    expect(Intl.DateTimeFormat.supportedLocalesOf(["ru", "kk", "ko", "en", "uk", "tr"])).toEqual(["ru", "kk", "ko", "en", "uk", "tr"]);
    expect(new Intl.PluralRules("tr").select(3)).toBe("other");
    expect(new Date(Date.UTC(2026, 11, 18)).toLocaleDateString("tr", { month: "long", timeZone: "UTC" })).toBe("Aralık");
    expect(new Intl.PluralRules("uk").select(3)).toBe("few");
    expect(new Intl.PluralRules("kk").select(1)).toBe("one");
  });
});
