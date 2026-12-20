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

// Ф2 (#1450, Л9c хвосты): строки экранов семьи, которые собирает lib, — на языке интерфейса. Счётчик выше смотрит исходники
// экранов; здесь — то, что lib отдаёт экранам: ожидание главы и перевода, подпись голоса главы, ответ словаря имён, «Решения»
// (вопросы, рецепты, показ глав, ответы, счётчики) и названия разделов. На каждом языке, кроме русского: ни одной строки,
// совпадающей с русской, а у en / ko / tr — ни одной кириллической буквы (данные фикстуры — латиницей).
describe("Ф2 (#1450): фразы lib на экранах семьи — на языке интерфейса", () => {
  const LOCALES = ["kk", "ko", "en", "uk", "tr"] as const;
  const STATUSES = ["uploaded", "transcribing", "editing", "translating", "ready", "failed", "skipped"] as const;
  const side = (storyId: string, chapter: string, value: string) => ({ storyId, block: "roots" as const, chapter, title: `Story ${storyId}`, said: value, value });
  const level = {
    conflicts: [
      { kind: "year", subject: "born", a: side("s1", "Корни", "1949"), b: { ...side("s2", "Юность и учёба", "1948"), block: "youth" } },
      { kind: "place", subject: "lived", a: side("s1", "Корни", "Ushtobe"), b: side("s4", "Детство", "Almaty") },
    ],
    profile: [
      { field: "birth_year", profile: "1948", story: side("s1", "Корни", "1949") },
      { field: "mother", profile: "Anna", story: side("s1", "Корни", "Maria") },
    ],
    unclear: [
      { storyId: "s3", block: "childhood", title: "Road", count: 1, around: ["went to"], inText: false },
      { storyId: "s5", block: "childhood", title: null, count: 3, around: [], inText: true },
    ],
    recipes: [
      { storyId: "00000000-0000-4000-8000-000000000001", block: "traditions", storyTitle: "Kuksi", dish: "Kuksi", cook: "mom", ingredients: [], steps: [] },
      { storyId: "00000000-0000-4000-8000-000000000002", block: "traditions", storyTitle: null, dish: null, cook: null, ingredients: [], steps: [] },
      { storyId: "00000000-0000-4000-8000-000000000003", voiceStoryId: "v", block: "traditions", storyTitle: null, dish: "He", cook: null, ingredients: [], steps: [] },
    ],
  };
  const row = (o: Record<string, unknown>) =>
    ({ id: "11111111-1111-4111-8111-111111111111", family_id: "f", storyteller_id: "t", block: "roots", lang: "ru", title: null, text: "Text.", story_order: [], captions: [], epigraph: null, source_hash: "h1", scores: {}, checks: [], gaps: [], status: "ready", error: null, attempts: 1, created_at: "", updated_at: "", ...o }) as never;
  const rows = [
    row({}),
    row({ id: "22222222-2222-4222-8222-222222222222", block: "youth", review: { show: "stories", by: "семья", at: "", hash: "h1" } }),
    row({ id: "33333333-3333-4333-8333-333333333333", block: "work", status: "rejected", checks: [{ check: "voice", severity: "fail", detail: "50 %" }] }),
  ];

  /** Все видимые строки «Решений» — по порядку (одинаковому на любом языке). */
  async function decisionStrings(locale: "ru" | (typeof LOCALES)[number]): Promise<string[]> {
    const { decisionsView } = await import("@/lib/decisions/items");
    const stored = [{ kind: "recipe" as const, key: "00000000-0000-4000-8000-000000000002", choice: "hide" }];
    const v = decisionsView({ token: "tok", level: level as never, rows, storytellerId: "t", blocks: ["roots", "youth", "work"], stored, locale });
    const kept = decisionsView({ token: "tok", level: level as never, rows, storytellerId: "t", blocks: ["roots", "youth", "work"], stored: [{ kind: "conflict", key: v.open[0]!.ref.id, choice: "keep" }], locale });
    return [...v.open, ...v.recipes, ...v.views, ...kept.done].flatMap((i) => [
      i.title,
      i.text,
      i.done ?? "",
      ...i.links.map((l) => l.label),
      ...i.actions.map((a) => a.label),
      ...(i.asIn ?? []).map((l) => l.label),
      ...(i.change ? [i.change.what, i.change.was, i.change.wasWhere, i.change.now, i.change.nowWhere] : []),
    ]);
  }

  async function strings(locale: "ru" | (typeof LOCALES)[number]): Promise<string[]> {
    const tl = await import("@/lib/i18n/tails");
    const { translate } = await import("@/lib/i18n/translate");
    const { tails } = await import("@/lib/i18n/dict/ru/tails");
    const { BLOCKS } = await import("@/content/questions/blocks");
    const langs: ["ru", "ko"] = ["ru", "ko"];
    const three = ["ru", "kk", "ko"] as never;
    return [
      tl.translatingStepIn(locale, langs) ?? "",
      tl.translatingStepIn(locale, three) ?? "",
      tl.retranslateNoticeIn(locale, langs) ?? "",
      ...STATUSES.map((s) => tl.statusTextIn(locale, s, langs)),
      tl.statusTextIn(locale, "translating", ["ru"]),
      tl.namesSavedIn(locale, { chapters: 2, retranslate: [1] }, langs),
      tl.namesSavedIn(locale, { chapters: 0 }, langs),
      tl.namesSavedIn(locale, { spelled: true }, langs),
      ...(["f", "m", null] as const).map((g) => tl.chapterVoiceIn(locale, g)),
      ...[1, 2, 5].map((n) => tl.decisionsCountIn(locale, n)),
      ...[1, 2, 5].map((n) => tl.wordsCountIn(locale, n)),
      ...BLOCKS.map((b) => tl.blockNameIn(locale, b.ru)),
      // ответы на решения и «Проверьте слово» — ключи tl.dec.done / tl.dec.err / tl.word
      ...Object.keys(tails)
        .filter((k) => /^tl\.(dec\.(done|err)|word)\./.test(k))
        .map((k) => translate(locale, k as never, { word: "Kuksi" })),
      ...(await decisionStrings(locale)),
    ];
  }

  for (const locale of LOCALES) {
    it(`${locale}: ни одной строки, совпадающей с русской${locale === "kk" || locale === "uk" ? "" : ", и без кириллицы"}`, async () => {
      const [ru, own] = [await strings("ru"), await strings(locale)];
      expect(own.length).toBe(ru.length);
      // одинаково пишется и по-русски, и на языке (uk «1 слово», «2 слова») — не хвост
      const SAME_WORD: Readonly<Record<string, readonly string[]>> = { uk: ["1 слово", "2 слова"] };
      const same = own.flatMap((s, i) => (s && s === ru[i] && /[А-Яа-яЁё]/.test(s) && !SAME_WORD[locale]?.includes(s) ? [s] : []));
      expect(same, same.slice(0, 5).join("\n")).toEqual([]);
      if (locale !== "kk" && locale !== "uk") {
        const cyr = own.filter((s) => /[А-Яа-яЁё]/.test(s));
        expect(cyr, cyr.slice(0, 5).join("\n")).toEqual([]);
      }
    });
  }

  it("ключи tl.* есть у всех языков (не падают на русский)", async () => {
    const { tails } = await import("@/lib/i18n/dict/ru/tails");
    const { hasOwn } = await import("@/lib/i18n/translate");
    const missing = LOCALES.flatMap((l) => Object.keys(tails).filter((k) => !hasOwn(l, k as never)).map((k) => `${l}: ${k}`));
    expect(missing).toEqual([]);
  });
});
