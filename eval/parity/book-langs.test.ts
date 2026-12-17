// [Л7-аудит] Матрица паритета, шаг «языки книги семьи»: что видят экраны и конвейер у каждой из 15 книг матрицы.
// Проверяется код продукта как есть: effectiveBookLangs (правило), familyBookLangs (его зовут ~17 экранов семьи),
// «Добавить язык» (что можно докупить) и откат флага book_any_lang.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { anyView, bookDisplay, legacyShape } from "@/lib/book/display";
import { addableLangs, withAddedLang } from "@/lib/payments/langs";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { ALL_BOOK_LANGS, effectiveBookLangs } from "@/lib/pipeline/langs";
import { flagFor } from "@/lib/source-flag";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, bookLabel, hasNewLang } from "./dims";

const ROOT = process.cwd();
const family = (langs: readonly BookLang[], labs: string[]) => ({ id: "fam-1", source: "family" as const, labs, book_langs: [...langs] });

describe("матрица · языки книги: правило effectiveBookLangs", () => {
  it.each(BOOK_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name с book_any_lang — ровно языки семьи, порядок сохранён", ({ langs }) => {
    expect(effectiveBookLangs({ book_langs: langs }, { kk: true, any: true })).toEqual(langs);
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
    const body = () => expect(familyBookLangs(family(langs, ["book_any_lang"]))).toEqual(langs);
    // Книга с en / uk: экраны считают её «ru + ko» — корейская строка под вопросом, корейские имена и переводы (A-02)
    if (hasNewLang(langs)) it.fails(`${name} · ${ISSUES.A02}`, body);
    else it(name, body);
  }

  it(`вызовы effectiveBookLangs без book_any_lang — список мест не растёт (сейчас 12 файлов) · ${ISSUES.A02}`, () => {
    // Места, которые передают правилу только lang_kk: для книги с en / uk они получают «ru, ko». Список закреплён,
    // чтобы новый экран не добавил ещё одно такое место молча; после исправления A-02 он должен опустеть.
    const files = [
      "lib/pipeline/book-langs.ts",
      "lib/db/pipeline/supabase.ts",
      "lib/db/pipeline/sql.ts",
      "lib/pipeline/repo.ts",
      "lib/tale/index.ts",
      "lib/book/build.ts",
      "app/(family)/f/[token]/tree/page.tsx",
      "app/center/tree/[familyId]/page.tsx",
      "app/(family)/checkout/[token]/plan/page.tsx",
      "app/(family)/consent/[token]/langs/page.tsx",
      "app/(family)/f/[token]/BookHubPage.tsx",
      "app/(family)/chapter/[storyId]/kk.ts",
    ];
    const withoutAny = (file: string) =>
      readFileSync(path.join(ROOT, file), "utf8")
        .split("\n")
        .filter((l) => l.includes("effectiveBookLangs(") && !l.includes("export function") && !/any:\s*(true|flagFor|anyOn)|anyOn \?|anyLang \?|, flags\)/.test(l)).length;
    const found = files.map((f) => [f, withoutAny(f)] as const);
    expect(found.filter(([, n]) => n === 0).map(([f]) => f)).toEqual([]); // каждое место из списка всё ещё такое
    expect(found.reduce((a, [, n]) => a + n, 0)).toBeLessThanOrEqual(16);
  });
});

describe("матрица · языки книги: откат флага book_any_lang", () => {
  for (const langs of BOOK_SETS.filter(hasNewLang)) {
    it.fails(`книга ${bookLabel(langs)}: флаг выключили — книга не получает язык, которого семья не выбирала · ${ISSUES.A10}`, () => {
      const after = effectiveBookLangs({ book_langs: langs }, { kk: true, any: false });
      for (const l of after) expect(langs, `в книге появился ${l}`).toContain(l);
    });
  }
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
    const add = addableLangs(langs, { kk: true, any: true });
    expect([...add].sort()).toEqual(ALL_BOOK_LANGS.filter((l) => !langs.includes(l)).sort());
    for (const l of add) expect(withAddedLang(langs, l)).toEqual([...langs, l]);
  });

  it("без book_any_lang — только казахский и корейский, как до Л2b-1", () => {
    expect(addableLangs(["ru", "ko"])).toEqual(["kk"]);
    expect(addableLangs(["ru"])).toEqual(["kk", "ko"]);
  });
});
