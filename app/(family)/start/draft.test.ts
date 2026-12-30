import { describe, expect, it, vi } from "vitest";
import { DRAFT_TTL_MS, applyEarlyPacks, checkedBeforeHydration, dataUrlToBlob, selectedBeforeHydration, draftKey, parseDraft, readForm, startBackPath, typedBeforeHydration } from "./draft";

describe("#768 черновик /start", () => {
  const now = 1_800_000_000_000;
  const ok = { v: 1, at: now - 1000, fields: { name: "Книга", storytellerName: "Мама" }, packs: ["koryo"], agreed: true };

  it("читает свой черновик", () => {
    expect(parseDraft(JSON.stringify(ok), now)).toEqual({ ...ok, titleTouched: false, sent: null });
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

  it("С1: сменили страну — черновик тот же", () => {
    expect(draftKey("v2", "?country=KZ&sure=1")).toBe(draftKey("v2", ""));
    expect(draftKey("v2", "?pack=koryo&country=KZ")).toBe(draftKey("v2", "?pack=koryo"));
    expect(draftKey("v2", "?country=DE&pack=koryo&who=me")).toBe(draftKey("v2", "?pack=koryo&who=me"));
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

describe("#833 галочки и переключатели до гидрации", () => {
  const box = (name: string, value: string, checked: boolean, defaultChecked = false, type = "checkbox") => ({ tagName: "INPUT", type, name, value, checked, defaultChecked });

  it("берёт отмеченное и снятое до гидрации, где checked ≠ defaultChecked", () => {
    const got = checkedBeforeHydration([
      box("consent", "1", true),
      box("packs", "kz", true),
      box("packs", "koryo", false, true), // отмечено с сервера, человек снял
      box("packs", "general", false), // не трогали
    ]);
    expect(got).toEqual([
      { name: "consent", value: "1", checked: true },
      { name: "packs", value: "kz", checked: true },
      { name: "packs", value: "koryo", checked: false },
    ]);
  });

  it("переключатель — только тот, что отмечен сейчас (соседний снимется сам)", () => {
    const got = checkedBeforeHydration([
      box("storytellerGender", "f", false, true, "radio"),
      box("storytellerGender", "m", true, false, "radio"),
      box("spoken", "ru", true, true, "radio"), // совпало с серверным
    ]);
    expect(got).toEqual([{ name: "storytellerGender", value: "m", checked: true }]);
  });

  it("текстовые поля, скрытые, без имени и не INPUT — не берёт", () => {
    expect(
      checkedBeforeHydration([
        { tagName: "INPUT", type: "text", name: "name", value: "x", checked: true, defaultChecked: false },
        { tagName: "INPUT", type: "hidden", name: "invite", value: "x", checked: true, defaultChecked: false },
        box("", "1", true),
        { tagName: "SELECT", type: "select-one", name: "region", value: "KZ", checked: true, defaultChecked: false },
      ]),
    ).toEqual([]);
    expect(checkedBeforeHydration([])).toEqual([]);
  });

  it("не трогали ничего — пусто (форма как с сервера)", () => {
    expect(checkedBeforeHydration([box("consent", "1", false), box("packs", "koryo", true, true)])).toEqual([]);
  });
});

describe("#833 «Кто ваша семья» после отметок до гидрации", () => {
  const on = (value: string) => ({ name: "packs", value, checked: true });
  const off = (value: string) => ({ name: "packs", value, checked: false });

  it("добавили слой к отмеченным с сервера; сняли слой", () => {
    expect(applyEarlyPacks(["koryo"], [on("kz")])).toEqual({ packs: ["koryo", "kz"], generalPicked: false });
    expect(applyEarlyPacks(["koryo", "kz"], [off("koryo")])).toEqual({ packs: ["kz"], generalPicked: false });
  });

  it("«Просто общие вопросы» одна — слоёв нет; вместе со слоем — слой сильнее", () => {
    expect(applyEarlyPacks(["koryo"], [on("general")])).toEqual({ packs: [], generalPicked: true });
    expect(applyEarlyPacks([], [on("general")])).toEqual({ packs: [], generalPicked: true });
    expect(applyEarlyPacks([], [on("kz"), on("general")])).toEqual({ packs: ["kz"], generalPicked: false });
  });

  it("снят последний слой — слоёв нет, «общие» сами не отмечаются (это решает форма)", () => {
    expect(applyEarlyPacks(["koryo"], [off("koryo")])).toEqual({ packs: [], generalPicked: false });
  });

  it("чужие поля игнорируются; «general» в серверных слоях — не слой", () => {
    expect(applyEarlyPacks(["general", "kz"], [{ name: "consent", value: "1", checked: true }])).toEqual({ packs: ["kz"], generalPicked: false });
  });
});

describe("#1063 выпадающий список региона до гидрации", () => {
  const opt = (value: string, selected: boolean, defaultSelected = false) => ({ value, selected, defaultSelected });
  const sel = (name: string, options: ReturnType<typeof opt>[]) => ({ tagName: "SELECT", name, value: options.find((o) => o.selected)?.value ?? "", options });

  it("выбрано не то, что отметил сервер — берём", () => {
    expect(selectedBeforeHydration([sel("region", [opt("KZ", false, true), opt("RU", true), opt("ZZ", false)])])).toEqual({ region: "RU" });
  });

  it("выбрано то, что пришло с сервера, — пусто (форма как с сервера)", () => {
    expect(selectedBeforeHydration([sel("region", [opt("KZ", true, true), opt("RU", false)])])).toEqual({});
  });

  it("сервер ничего не отметил, браузер взял первый пункт — это не выбор человека; другой пункт — выбор", () => {
    expect(selectedBeforeHydration([sel("region", [opt("KZ", true), opt("RU", false)])])).toEqual({});
    expect(selectedBeforeHydration([sel("region", [opt("KZ", false), opt("RU", true)])])).toEqual({ region: "RU" });
  });

  it("не SELECT, без имени, пустое значение — не берёт", () => {
    expect(selectedBeforeHydration([{ tagName: "INPUT", name: "region", value: "RU", options: [] }])).toEqual({});
    expect(selectedBeforeHydration([sel("", [opt("KZ", false, true), opt("RU", true)])])).toEqual({});
    expect(selectedBeforeHydration([sel("region", [opt("KZ", false, true), opt("", true)])])).toEqual({});
    expect(selectedBeforeHydration([])).toEqual({});
  });
});

describe("#2080: почта владельца не лежит в черновике", () => {
  it("readForm пропускает почту и «Позже»", () => {
    const data = new FormData();
    for (const [k, v] of [["name", "Книга"], ["ownerEmail", "a@b.kz"], ["emailLater", "1"], ["consent", "1"]] as const) data.set(k, v);
    vi.stubGlobal("FormData", function () {
      return data;
    });
    expect(readForm({} as HTMLFormElement)).toEqual({ fields: { name: "Книга" }, packs: [], agreed: true });
    vi.unstubAllGlobals();
  });
});
