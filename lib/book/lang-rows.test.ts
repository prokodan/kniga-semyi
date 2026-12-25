// #1932: «Языки книги» — нынешняя пара всегда в списке и с галочкой, к прежней можно вернуться.
import { describe, expect, it } from "vitest";
import { bookLangRows } from "./lang-rows";

const ANY = { kk: true, any: true, tr: true };
const ids = (r: ReturnType<typeof bookLangRows>) => r.map((x) => (x.on ? `✓${x.id}` : x.id));

describe("bookLangRows", () => {
  it("обычная книга ru,ko — те же три варианта с теми же подписями", () => {
    const rows = bookLangRows(["ru", "ko"], [], ANY);
    expect(ids(rows)).toEqual(["✓ru,ko", "ru,kk", "ru"]);
    expect(rows[0]).toMatchObject({ label: "Русский и корейский", hint: "глава по-русски, рядом перевод на корейский" });
  });
  it("книга «казахский и английский» — своя пара первой, с галочкой, своими именами языков", () => {
    const rows = bookLangRows(["kk", "en"], [], ANY);
    expect(ids(rows)).toEqual(["✓kk,en", "ru,ko", "ru,kk", "ru"]);
    expect(rows[0]).toMatchObject({ label: "Қазақша | English", hint: null });
  });
  it("после смены на ru,ko прежняя пара остаётся в списке; повторы и обычные пары — один раз", () => {
    expect(ids(bookLangRows(["ru", "ko"], [["kk", "en"], ["ru"], ["kk", "en"]], ANY))).toEqual(["kk,en", "✓ru,ko", "ru,kk", "ru"]);
  });
  it("прежняя пара с языком, который семье нельзя (флаг книги на любых языках выключен), не предлагается", () => {
    expect(ids(bookLangRows(["ru", "ko"], [["kk", "en"]], { kk: true, any: false }))).toEqual(["✓ru,ko", "ru,kk", "ru"]);
  });
  it("докупленный третий язык на выбор пары не влияет", () => {
    expect(ids(bookLangRows(["ru", "kk", "ko"], [], ANY))).toEqual(["ru,ko", "✓ru,kk", "ru"]);
  });
});
