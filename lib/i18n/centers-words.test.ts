// Ц2: сторож слов центров (docs/v3/CENTERS.md §12.1; промпт Данила: «Тексты без слов «хранитель», «организация», «токен», «резерв»»).
// Смотрит словари кабинета, планшета и сайта центров на всех языках каталога и письма центров.
import { describe, expect, it } from "vitest";
import { CENTER_MAIL, CENTER_MAIL_KINDS } from "@/lib/mail/centers";
import { en } from "./dict/en";
import { kk } from "./dict/kk";
import { ko } from "./dict/ko";
import { ru } from "./dict/ru";
import { tr } from "./dict/tr";
import { uk } from "./dict/uk";

const OURS = /^(ce|cs|ki|cb|ch|cm|cd|cx)\./;
const DICTS = { ru, en, kk, ko, uk, tr } as Record<string, Record<string, string>>;
const BAD: Record<string, RegExp> = {
  ru: /хранител|организаци|токен|резерв/i,
  uk: /хранител|зберігач|організаці|токен|резерв/i,
  en: /\b(keeper|custodian|organi[sz]ations?|tokens?|reserved?)\b/i,
  kk: /сақтаушы|ұйым|токен|резерв/i,
  ko: /토큰|조직|단체|보관인/,
  tr: /belirteç|token|organizasyon|kuruluş|rezerv/i,
};

describe("слова центров", () => {
  it("в словарях центров нет запрещённых слов ни на одном языке", () => {
    const bad = Object.entries(DICTS).flatMap(([lang, d]) => Object.entries(d).flatMap(([k, v]) => (OURS.test(k) && BAD[lang]!.test(v) ? [`${lang} ${k}: ${v}`] : [])));
    expect(bad).toEqual([]);
    expect(Object.keys(ru).filter((k) => k.startsWith("ce.")).length).toBeGreaterThan(100);
  });

  it("в письмах центров — тоже", () => {
    const bad = CENTER_MAIL_KINDS.flatMap((kind) =>
      Object.keys(DICTS).flatMap((lang) => {
        const text = Object.values(CENTER_MAIL[kind]).map((six) => (six as Record<string, string>)[lang]);
        return text.some((x) => !x || BAD[lang]!.test(x)) ? [`${lang} ${kind}`] : [];
      }),
    );
    expect(bad).toEqual([]);
  });
});
