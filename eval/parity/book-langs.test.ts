// [Л7-аудит] Матрица паритета, шаг «языки книги семьи»: что видят экраны и конвейер у каждой из 20 книг матрицы
// (ТР4 #1547: + пять наборов с tr; у семьи с турецким включён и lang_tr — bookFlagsFor / labsFor в dims.ts).
// Проверяется код продукта как есть: effectiveBookLangs (правило), familyBookLangs (его зовут ~17 экранов семьи),
// «Добавить язык» (что можно докупить) и откат флага book_any_lang.
// Л8a (#1415): A-02 и A-10 починены — известные провалы стали обычными тестами; список мест «без флага» заменён сторожем.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { anyView, bookDisplay, legacyShape } from "@/lib/book/display";
import { addableLangs, withAddedLang } from "@/lib/payments/langs";
import { familyBookLangs, familyShowLangs } from "@/lib/pipeline/book-langs";
import { ALL_BOOK_LANGS, effectiveBookLangs } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, bookFlagsFor, bookLabel, hasNewLang, hasTr, labsFor } from "./dims";

const ROOT = process.cwd();
const family = (langs: readonly BookLang[], labs: string[]) => ({ id: "fam-1", source: "family" as const, labs, book_langs: [...langs] });

describe("матрица · языки книги: правило effectiveBookLangs", () => {
  it.each(BOOK_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name с book_any_lang — ровно языки семьи, порядок сохранён", ({ langs }) => {
    expect(effectiveBookLangs({ book_langs: langs }, bookFlagsFor(langs))).toEqual(langs);
  });

  it.each(BOOK_SETS.filter((l) => !hasNewLang(l)).map((langs) => ({ langs, name: bookLabel(langs) })))(
    "книга $name без book_any_lang — те же языки (ru, kk, ko доступны и без флага)",
    ({ langs }) => {
      expect(effectiveBookLangs({ book_langs: langs }, true)).toEqual(langs);
    },
  );

  it("флаг семьи из labs виден правилу источника (семья /start, не киоск)", () => {
    expect(flagFor("book_any_lang", { familyId: "fam-1", labs: ["book_any_lang"], source: "family" })).toBe(true);
  });
});

describe("матрица · языки книги: что видят экраны семьи (familyBookLangs)", () => {
  for (const langs of BOOK_SETS) {
    const name = `книга ${bookLabel(langs)}, book_any_lang включён семье — экраны видят языки семьи`;
    // Книга с en / uk: экраны считали её «ru + ko» — корейская строка под вопросом, корейские имена и переводы (A-02, Л8a)
    it(hasNewLang(langs) ? `${name} · ${ISSUES.A02}` : name, () => expect(familyBookLangs(family(langs, labsFor(langs)))).toEqual(langs));
  }

  it(`сторож: effectiveBookLangs в коде продукта — только с флагами книги целиком (book_any_lang) · ${ISSUES.A02}`, () => {
    // Л8a: один источник флагов — bookLangFlags / familyBookLangs (lib/pipeline/book-langs.ts). Вызов с одним lang_kk
    // (true / false / flagFor("lang_kk", …)) видел книгу с en / uk как «ru + ko». Второй аргумент обязан нести book_any_lang:
    // bookLangFlags(…), объект с any или переменную flags. Новый вызов без флага ломает этот тест.
    const files = ["app", "lib", "components"].flatMap((dir) =>
      (readdirSync(path.join(ROOT, dir), { recursive: true }) as string[])
        .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
        .map((f) => path.join(dir, f)),
    );
    const calls = files.flatMap((file) =>
      readFileSync(path.join(ROOT, file), "utf8")
        .split("\n")
        .map((line, i) => ({ file, n: i + 1, line: line.trim() }))
        .filter(({ line }) => line.includes("effectiveBookLangs(") && !line.startsWith("//") && !line.startsWith("*") && !line.includes("export function effectiveBookLangs(")),
    );
    // [Л11a] #1466: показ — showLangFlags (lib/book/show-langs.ts: lang_kk семьи, «любой язык» всегда — показ не зависит от отката)
    const withFlags = (line: string) => /\bany\b|bookLangFlags\(|showLangFlags\(|\bflags\b/.test(line.slice(line.indexOf("effectiveBookLangs(")));
    // Л9a (#1416): «Тариф и покупки» — через familyBookLangs; исключений (LATER) больше нет
    const bad = calls.filter((c) => !withFlags(c.line)).map((c) => `${c.file}:${c.n}`);
    expect(calls.length).toBeGreaterThan(10); // сторож видит вызовы (пустой список — сломан поиск, а не код чистый)
    expect(bad).toEqual([]);
    // предложения «Добавить язык» — тоже с флагами семьи: без них у книги en / uk лист предлагает только kk / ko
    const offers = files.flatMap((file) =>
      readFileSync(path.join(ROOT, file), "utf8")
        .split("\n")
        .map((line, i) => ({ file, n: i + 1, line: line.trim() }))
        .filter(({ line }) => line.includes("addLangOffers(") && !line.startsWith("//") && !line.startsWith("*") && !line.includes("export function addLangOffers(")),
    );
    expect(offers.length).toBeGreaterThan(0);
    expect(offers.filter((c) => !/Flags\(|\bflags\b/.test(c.line.slice(c.line.indexOf("addLangOffers(")))).map((c) => `${c.file}:${c.n}`)).toEqual([]);
  });
});

describe("матрица · языки книги: откат флага book_any_lang", () => {
  for (const langs of BOOK_SETS.filter(hasNewLang)) {
    it(`книга ${bookLabel(langs)}: флаг выключили — книга не получает язык, которого семья не выбирала · ${ISSUES.A10}`, () => {
      const after = effectiveBookLangs({ book_langs: langs }, { kk: true, any: false });
      for (const l of after) expect(langs, `в книге появился ${l}`).toContain(l);
    });
  }

  // ТР4 (#1547): откат lang_tr при включённом book_any_lang — та же защита: база книги с tr как есть, без подмены на «ru, ko»;
  // докупленный турецкий (третьим) конвейер не видит, пока флаг выключен
  for (const langs of BOOK_SETS.filter(hasTr)) {
    it(`книга ${bookLabel(langs)}: lang_tr выключили — языки книги как есть, чужого языка нет`, () => {
      expect(effectiveBookLangs({ book_langs: langs }, { kk: true, any: true, tr: false })).toEqual(langs);
      expect(familyBookLangs(family(langs, ["book_any_lang"]))).toEqual(langs);
    });
  }
  it("книга ru | kk + докупленный tr: без lang_tr — ru | kk, с ним — ru | kk | tr", () => {
    expect(effectiveBookLangs({ book_langs: ["ru", "kk", "tr"] }, { kk: true, any: true })).toEqual(["ru", "kk"]);
    expect(effectiveBookLangs({ book_langs: ["ru", "kk", "tr"] }, bookFlagsFor(["tr"]))).toEqual(["ru", "kk", "tr"]);
  });
});

describe("матрица · языки книги: откат book_any_lang — экраны показа (П3, #1475)", () => {
  // «выключить семье» поверх окружения (P4: "!имя" в labs) — в тестах флаги иначе включены все
  const OFF = ["!book_any_lang", "!lang_tr"];
  for (const langs of BOOK_SETS) {
    it(`книга ${bookLabel(langs)}: флаги сняли — хаб, древо, словарь, черновик, рецепты видят все языки книги`, () => {
      expect(familyShowLangs(family(langs, OFF))).toEqual(langs);
      // с флагами — то же, что familyBookLangs (новое по флагу)
      expect(familyShowLangs(family(langs, labsFor(langs)))).toEqual(familyBookLangs(family(langs, labsFor(langs))));
    });
  }
  for (const langs of BOOK_SETS.filter((l) => !hasNewLang(l))) {
    it(`прежняя книга ${bookLabel(langs)}: показ без флага — те же языки, что familyBookLangs (ru-путь не меняется)`, () => {
      expect(familyShowLangs(family(langs, OFF))).toEqual(familyBookLangs(family(langs, OFF)));
    });
  }
  it("книга ru | kk с докупленным en третьим: без флага — en виден на экранах показа, «новое» по-прежнему без него", () => {
    const f = family(["ru", "kk", "en"], OFF);
    expect(familyShowLangs(f)).toEqual(["ru", "kk", "en"]);
    expect(familyBookLangs(f)).toEqual(["ru", "kk"]);
  });
});

describe("матрица · языки книги: показ (прежний вид / вид «любой язык»)", () => {
  it.each(BOOK_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name: основной язык — первый, разворот — у двух языков", ({ langs }) => {
    const d = bookDisplay(langs, true);
    expect(d.main).toBe(langs[0]);
    expect(d.second).toBe(langs[1] ?? null);
    expect(d.mode).toBe(langs.length > 1 ? "spread" : "mono");
    // прежние пары (ru; ru|ko; ru|kk) идут прежним путём даже с флагом — PDF и страницы старых семей байт в байт
    expect(anyView(d)).toBe(!legacyShape(langs));
    expect(anyView(bookDisplay(langs, false))).toBe(false);
  });
});

describe("матрица · «Добавить язык»: что можно докупить", () => {
  it.each(BOOK_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name с book_any_lang — любой из остальных языков реестра, новый язык встаёт в конец", ({ langs }) => {
    const add = addableLangs(langs, { kk: true, any: true, tr: true });
    expect([...add].sort()).toEqual(ALL_BOOK_LANGS.filter((l) => !langs.includes(l)).sort());
    for (const l of add) expect(withAddedLang(langs, l)).toEqual([...langs, l]);
    // ТР1: турецкий — только с флагом lang_tr
    expect(addableLangs(langs, { kk: true, any: true })).toEqual(add.filter((l) => l !== "tr"));
  });

  it("без book_any_lang — только казахский и корейский, как до Л2b-1", () => {
    expect(addableLangs(["ru", "ko"])).toEqual(["kk"]);
    expect(addableLangs(["ru"])).toEqual(["kk", "ko"]);
  });
});
