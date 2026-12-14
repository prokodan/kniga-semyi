// #1243: что хук считает «изменённым до гидрации». Узел vitest без DOM — поля заменены объектами с теми же свойствами.
import { describe, expect, it } from "vitest";
import { earlyValue } from "./useEarlyFields";

type F = Parameters<typeof earlyValue>[0];
const input = (o: { type?: string; value?: string; defaultValue?: string; checked?: boolean; defaultChecked?: boolean }) =>
  ({ tagName: "INPUT", type: "text", value: "", defaultValue: "", checked: false, defaultChecked: false, ...o }) as unknown as F;

describe("earlyValue", () => {
  it("текст, набранный до гидрации, — значение; нетронутое поле — null", () => {
    expect(earlyValue(input({ value: "Ким", defaultValue: "" }))).toBe("Ким");
    expect(earlyValue(input({ value: "", defaultValue: "" }))).toBeNull();
    expect(earlyValue(input({ value: "из сервера", defaultValue: "из сервера" }))).toBeNull();
  });

  it("стёртое до гидрации — пустая строка, не null", () => {
    expect(earlyValue(input({ value: "", defaultValue: "было" }))).toBe("");
  });

  it("дописанное к серверному значению — новое значение целиком", () => {
    expect(earlyValue(input({ value: "Ким Мария", defaultValue: "Ким" }))).toBe("Ким Мария");
  });

  it("textarea — так же, по defaultValue", () => {
    const area = (value: string, defaultValue: string) => ({ tagName: "TEXTAREA", value, defaultValue }) as unknown as F;
    expect(earlyValue(area("новый текст", "старый"))).toBe("новый текст");
    expect(earlyValue(area("тот же", "тот же"))).toBeNull();
  });

  it("галочка: отмеченная или снятая до гидрации — 'true' / 'false', нетронутая — null", () => {
    expect(earlyValue(input({ type: "checkbox", checked: true, defaultChecked: false }))).toBe("true");
    expect(earlyValue(input({ type: "checkbox", checked: false, defaultChecked: true }))).toBe("false");
    expect(earlyValue(input({ type: "checkbox", checked: true, defaultChecked: true }))).toBeNull();
  });

  it("радио, файл, скрытые поля и кнопки не трогаем", () => {
    for (const type of ["radio", "file", "hidden", "submit", "button"]) {
      expect(earlyValue(input({ type, value: "x", defaultValue: "", checked: true }))).toBeNull();
    }
  });

  it("список: выбран другой пункт, чем отмечен на сервере, — его значение", () => {
    const select = (chosen: number, byDefault: number) =>
      ({
        tagName: "SELECT",
        value: ["", "mother", "father"][chosen],
        options: ["", "mother", "father"].map((_, i) => ({ selected: i === chosen, defaultSelected: i === byDefault })),
      }) as unknown as F;
    expect(earlyValue(select(1, 0))).toBe("mother");
    expect(earlyValue(select(0, 0))).toBeNull();
  });
});
