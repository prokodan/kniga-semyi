// 1Б (#1931): язык книги добавляют в реестр lib/i18n/languages.ts, а забывают в списке, набранном руками, или в проверке базы:
// турецкий предлагали на /start, а строку главы на нём база не принимала. Тест падает, если новому языку книги чего-то не хватает:
//   1) проверки базы (все миграции в PGlite) — списком кодов в check и настоящей строкой book_chapters;
//   2) списки и подписи языков в коде: где есть и en, и uk (языки, появившиеся в book_any_lang), там должны быть и все новые.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dedication } from "@/components/tale/TaleBase";
import { dedicationLine } from "@/lib/book/pdf/tale-document";
import { migratedPglite } from "@/lib/db/sql/testing/pglite";
import { ALL_BOOK_LANGS, LEGACY_BOOK_LANGS } from "@/lib/pipeline/langs";

vi.mock("server-only", () => ({}));

/** Языки книги после ru / ko / kk — те, что приходят по одному: en, uk, tr и следующие. */
const NEW_LANGS = ALL_BOOK_LANGS.filter((l) => !LEGACY_BOOK_LANGS.includes(l));

const missing = (has: (lang: string) => boolean) => NEW_LANGS.filter((l) => !has(l));

/** Списки в коде (["ru", "en", "uk"], "en" | "uk" | "tr") и подписи ({ en: …, uk: … }), где новый язык забыт. */
export function langGaps(source: string): { line: number; missing: string[] }[] {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  const src = source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|\s)\/\/[^\n]*/g, blank).replace(/\$\{[^{}]*\}/g, blank);
  const out: { line: number; missing: string[] }[] = [];
  const check = (text: string, index: number, has: (lang: string) => boolean) => {
    if (!has("en") || !has("uk")) return;
    const gap = missing(has);
    if (gap.length) out.push({ line: src.slice(0, index).split("\n").length, missing: gap });
  };
  for (const m of src.matchAll(/"[a-z]{2,5}"(?:\s*[,|]\s*"[a-z]{2,5}")+/g)) check(m[0], m.index, (l) => m[0].includes(`"${l}"`));
  for (const m of src.matchAll(/\{[^{}]*\}/g)) check(m[0], m.index, (l) => new RegExp(`[{,\\s]"?${l}"?\\??:`).test(m[0]));
  return out;
}

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = join(dir, f.name);
    if (f.isDirectory()) return sources(p);
    return /\.tsx?$/.test(f.name) && !/\.test\.tsx?$/.test(f.name) ? [p] : [];
  });
}

describe("#1931: новому языку книги хватает всего", () => {
  it("сторож видит пропуск в списке, в типе и в подписях, а комментарии и полные списки не трогает", () => {
    expect(langGaps('const A = ["ru", "ko", "kk", "en", "uk"];')).toEqual([{ line: 1, missing: ["tr"] }]);
    expect(langGaps('\ntype A = "en" | "uk";')).toEqual([{ line: 2, missing: ["tr"] }]);
    expect(langGaps("const N = { en: `a ${x}`, uk: 'b' };")).toEqual([{ line: 1, missing: ["tr"] }]);
    expect(langGaps('const A = ["en", "uk", "tr"]; // ["en", "uk"]')).toEqual([]);
    expect(langGaps("const N = { en: 1, uk: 2, tr: 3 }")).toEqual([]);
    expect(langGaps('const A = ["ru", "ko", "kk"];')).toEqual([]); // прежние языки — отдельные списки
  });

  it("в коде нет списков и подписей языков без нового языка", () => {
    const gaps = ["app", "components", "content", "lib"].flatMap((d) =>
      sources(d).flatMap((p) => langGaps(readFileSync(p, "utf8")).map((g) => `${p}:${g.line} — нет ${g.missing.join(", ")}`)),
    );
    expect(gaps).toEqual([]);
  });
});

describe("#1931: сказка подписана на своём языке", () => {
  it.each(ALL_BOOK_LANGS.filter((l) => l !== "ru"))("посвящение на %s — не русское: экран и PDF", (lang) => {
    for (const names of [["Т."], ["Т.", "К."]]) {
      const word = (s: string | null) => (s ?? "").split(":")[0];
      const people = names.map((name) => ({ name }));
      expect(word(dedication(people, lang))).not.toBe(word(dedication(people, "ru")));
      expect(word(dedicationLine(names, lang))).toBe(word(dedication(people, lang)));
    }
  });
});

describe("#1931: база знает все языки книги", () => {
  let pg: PGlite;
  beforeAll(async () => {
    pg = await migratedPglite();
  }, 60_000);
  afterAll(async () => {
    await pg.close();
  });

  it("проверки со списком языков (check … in) — с каждым новым языком", async () => {
    const { rows } = await pg.query<{ name: string; def: string }>(
      "select conname as name, pg_get_constraintdef(oid) as def from pg_constraint where contype = 'c' and connamespace = 'public'::regnamespace",
    );
    const lists = rows.filter((r) => r.def.includes("'uk'"));
    expect(lists.map((r) => r.name)).toContain("book_chapters_lang_check");
    expect(lists.flatMap((r) => missing((l) => r.def.includes(`'${l}'`)).map((l) => `${r.name}: нет ${l}`))).toEqual([]);
  });

  it.each(ALL_BOOK_LANGS)("глава на языке %s сохраняется", async (lang) => {
    const { rows } = await pg.query<{ id: string }>("insert into families (name) values ('Книга Т.') returning id");
    const family = rows[0]!.id;
    const st = await pg.query<{ id: string }>("insert into storytellers (family_id, name) values ($1, 'Рассказчик') returning id", [family]);
    const saved = await pg.query<{ lang: string }>(
      "insert into book_chapters (family_id, storyteller_id, block, lang, source_hash) values ($1, $2, 'roots', $3, 'тест') returning lang",
      [family, st.rows[0]!.id, lang],
    );
    expect(saved.rows[0]!.lang).toBe(lang);
  });
});
