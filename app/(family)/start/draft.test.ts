import { describe, expect, it } from "vitest";
import { DRAFT_TTL_MS, dataUrlToBlob, draftKey, parseDraft, startBackPath, typedBeforeHydration } from "./draft";

describe("#768 черновик /start", () => {
  const now = 1_800_000_000_000;
  const ok = { v: 1, at: now - 1000, fields: { name: "Книга", storytellerName: "Мама" }, packs: ["koryo"], agreed: true };

  it("читает свой черновик", () => {
    expect(parseDraft(JSON.stringify(ok), now)).toEqual({ ...ok, titleTouched: false });
  });

  it("битое, чужое, старое — без черновика", () => {
    expect(parseDraft(null, now)).toBeNull();
    expect(parseDraft("{", now)).toBeNull();
    expect(parseDraft(JSON.stringify({ ...ok, v: 2 }), now)).toBeNull();
    expect(parseDraft(JSON.stringify({ ...ok, at: now - DRAFT_TTL_MS - 1 }), now)).toBeNull();
    expect(parseDraft(JSON.stringify({ ...ok, packs: "koryo" }), now)).toBeNull();
  });

  it("берёт только строки", () => {
    const d = parseDraft(JSON.stringify({ ...ok, fields: { name: "Книга", x: 5 }, packs: ["kz", 1], agreed: "yes" }), now);
    expect(d?.fields).toEqual({ name: "Книга" });
    expect(d?.packs).toEqual(["kz"]);
    expect(d?.agreed).toBe(false);
  });

  it("ключ — вид формы и адрес", () => {
    expect(draftKey("v2", "?pack=koryo")).not.toBe(draftKey("v2", ""));
    expect(draftKey("v1", "")).not.toBe(draftKey("v2", ""));
  });

  it("адрес «Назад» — та же форма с параметрами и проходит проверку ?from= на /legal", () => {
    const check = (v: string) => /^\/(?!\/)[\w\-/?=&%.]*$/.test(v) && v.length < 300; // = backPath в app/legal/[doc]
    expect(startBackPath({})).toBe("/start");
    const p = startBackPath({ pack: ["koryo", "kz"], storyteller: "Мама (Аня)!", from: "x" });
    expect(p).toMatch(/^\/start\?pack=koryo&pack=kz&storyteller=/);
    expect(check(p)).toBe(true);
    expect(decodeURIComponent(p)).toContain("Мама (Аня)!");
    expect(startBackPath({ book: "а".repeat(200) })).toBe("/start");
  });

  it("фото из data: URL", async () => {
    const b = dataUrlToBlob(`data:image/jpeg;base64,${Buffer.from("abc").toString("base64")}`);
    expect(b.type).toBe("image/jpeg");
    expect(await b.text()).toBe("abc");
  });
});

describe("#819 набранное до гидрации", () => {
  const input = (name: string, value: string, defaultValue = "", type = "text") => ({ tagName: "INPUT", type, name, value, defaultValue });

  it("берёт текстовые поля, где значение уже не серверное", () => {
    const got = typedBeforeHydration([
      input("name", "Моя книга", "Бабушка Вера — книга семьи"),
      input("storytellerName", "Бабушка Вера"),
      input("birthYear", "1950"),
      input("birthPlace", ""), // не трогали
      input("giftDate", "2026-12-31", "", "date"),
      { tagName: "TEXTAREA", name: "note", value: "текст", defaultValue: "" },
    ]);
    expect(got).toEqual({ name: "Моя книга", storytellerName: "Бабушка Вера", birthYear: "1950", giftDate: "2026-12-31", note: "текст" });
  });

  it("стёртое до гидрации — тоже набранное (пустая строка), совпадающее с сервером — нет", () => {
    expect(typedBeforeHydration([input("name", "", "Книга семьи Ивановых"), input("storytellerName", "Мама", "Мама")])).toEqual({ name: "" });
  });

  it("галочки, переключатели, файлы, скрытые поля и поля без имени — не берёт", () => {
    const got = typedBeforeHydration([
      input("consent", "1", "", "checkbox"),
      input("storytellerGender", "f", "", "radio"),
      input("photoFile", "C:\\fakepath\\a.jpg", "", "file"),
      input("invite", "x", "", "hidden"),
      input("", "без имени"),
      { tagName: "SELECT", name: "lang", value: "ko", defaultValue: "" },
    ]);
    expect(got).toEqual({});
  });
});
