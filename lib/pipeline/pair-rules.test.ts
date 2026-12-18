// Л6b (#1382): защиты перевода — правила языка назначения у любых пар (история на языке рассказа, глава новой пары).
// Пары ru → ko / ru → kk здесь не участвуют: их путь и тесты прежние (ko-guard.test.ts, kk*.test.ts).
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { finishKk } from "./kk";
import { koGuardFlags } from "./ko-guard";
import { mentionsIn } from "./name-dict";
import { finishPair, translatePair, trSiblingFlags, type PairRun } from "./pair-rules";
import { siblingCues, siblingsIn } from "./sibling-cues";

type Out = AiOutput<"translate">;
const out = (text: string, over: Partial<Out> = {}): Out => ({ title_ko: "", text_ko: text, quote_ko: "", names: [], ...over }) as Out;

/** Заглушка ИИ: первая попытка — `first`, повтор (с retry_note) — `again`; все входы — в calls. */
function fake(first: Out, again?: Out) {
  const calls: AiInput<"translate">[] = [];
  const run: PairRun = async (input) => {
    calls.push(input);
    return input.retry_note ? (again ?? first) : first;
  };
  return { run, calls };
}

describe("подсказки старшинства по языку оригинала", () => {
  it("kk / en / uk / ko — имя рядом со словом старшинства", () => {
    const kk = siblingCues("kk")!;
    expect(siblingsIn("Менің інім Ербол ерте тұратын.", kk.younger, kk)).toEqual([{ name: "Ербол", sister: false }]);
    expect(siblingsIn("Сіңлім Айгүл ән салатын.", kk.younger, kk)).toEqual([{ name: "Айгүл", sister: true }]);
    expect(siblingsIn("Апам нан пісірді.", kk.older, kk)).toEqual([]); // «апа» — мама (#343), не старшая сестра
    const en = siblingCues("en")!;
    expect(siblingsIn("Tom, my little brother, was always ill.", en.younger, en)).toEqual([{ name: "Tom", sister: false }]);
    expect(siblingsIn("My older sister Mary sang.", en.older, en)).toEqual([{ name: "Mary", sister: true }]);
    const uk = siblingCues("uk")!;
    expect(siblingsIn("Мій молодший брат Петро народився.", uk.younger, uk)).toEqual([{ name: "Петро", sister: false }]);
    const ko = siblingCues("ko")!;
    expect(siblingsIn("남동생 게슈카는 아팠다.", ko.younger, ko)).toEqual([{ name: "게슈카", sister: false }]);
  });

  it("ru — прежние выражения: ru → ko без изменений", () => {
    const names = [{ ru: "Гешка", ko: "게슈카" }];
    expect(koGuardFlags("Младший брат Гешка болел.", "게슈카 오빠는 아팠다.", names).map((f) => f.rule)).toEqual(["sibling"]);
    expect(koGuardFlags("Младший брат Гешка болел.", "게슈카 오빠는 아팠다.", names, "ru")).toEqual(koGuardFlags("Младший брат Гешка болел.", "게슈카 오빠는 아팠다.", names));
    // казахский оригинал русскими выражениями не читается — старшинство kk ищем казахскими
    expect(koGuardFlags("Інім Ербол ауырды.", "예르볼 오빠는 아팠다.", [{ ru: "Ербол", ko: "예르볼" }]).map((f) => f.rule)).toEqual([]);
    expect(koGuardFlags("Інім Ербол ауырды.", "예르볼 오빠는 아팠다.", [{ ru: "Ербол", ko: "예르볼" }], "kk").map((f) => f.rule)).toEqual(["sibling"]);
  });

  it("имя словаря в оригинале: kk — с казахскими «двойниками», en — слово целиком", () => {
    expect(mentionsIn("Сәуле апай келді. Сәулеге хат жаздым.", "Сауле", "kk")).toBe(2);
    expect(mentionsIn("Tom came home. Tom's dog barked.", "Tom", "en")).toBe(2);
  });
});

describe("kk → ko: #468 годы и старшинство, #529 имена — как у ru → ko", () => {
  const src = { title: "Ауыл", text: "Менің інім Ербол 1952 жылы туды.", quote: "" };
  const dict = { names: [{ ru: "Ербол", ko: "예르볼" }], required: [{ ru: "Ербол", ko: "예르볼" }] };

  it("год потерял цифры, младший брат стал 오빠 → один повтор с замечанием; повтор чистый — берём его", async () => {
    const bad = out("나의 예르볼 오빠는 52년에 태어났다.", { title_ko: "마을" });
    const good = out("내 남동생 예르볼은 1952년에 태어났다.", { title_ko: "마을" });
    const { run, calls } = fake(bad, good);
    const t = await translatePair(run, "kk", "ko", src, dict);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toMatchObject({ from: "kk", to: "ko", names: dict.names });
    expect(calls[0]!.retry_note).toBeUndefined();
    expect(calls[1]!.retry_note).toMatch(/1952/);
    expect(calls[1]!.retry_note).toMatch(/младший брат/);
    expect(t.retry?.kept).toBe("retry");
    expect(t.out.text_ko).toBe(good.text_ko);
    expect(t.left).toEqual([]);
  });

  it("повтор не помог — исправления без ИИ на первой попытке: 1952년, 남동생 예르볼", async () => {
    const bad = out("나의 예르볼 오빠는 52년에 태어났다.");
    const t = await translatePair(fake(bad).run, "kk", "ko", src, dict);
    expect(t.retry?.kept).toBe("first");
    expect(t.out.text_ko).toBe("나의 남동생 예르볼은 1952년에 태어났다.");
    expect(t.left).toEqual([]);
  });

  it("#529: вариант имени не по словарю — заменяется словарным; кириллица — хангылем", () => {
    const p = finishPair("kk", "ko", { title: "", text: "Ербол Ерболмен ойнады. Інім Ербол.", quote: "" }, out("예르볼과 예르보는 놀았다. 남동생 예르보."), dict);
    expect(p.out.text_ko).toBe("예르볼과 예르볼은 놀았다. 남동생 예르볼.");
    expect(p.fixed).toEqual(["имя по словарю 예르보 → 예르볼"]);
    const c = finishPair("kk", "ko", { title: "", text: "Ербол келді.", quote: "" }, out("Ербол이 왔다."), dict);
    expect(c.out.text_ko).not.toMatch(/[А-Яа-яЁё]/);
  });
});

describe("en → kk: finishKk по правилам казахского", () => {
  const src = { title: "", text: "My little brother Tom was born in 1961. Grandma baked bread every day.", quote: "" };
  const dict = { names: [], required: [] };

  it("младший брат стал «ағам», год пропал, английское слово осталось → замечание с іні и годом; без транслитерации «and»", async () => {
    const bad = out("Менің Том ағам 61 жылы туды and. Әжем күнде нан пісірді.", { names: [{ ru: "Tom", ko: "Том" }] });
    const good = out("Менің інім Том 1961 жылы туды. Әжем күнде нан пісірді.", { names: [{ ru: "Tom", ko: "Том" }] });
    const { run, calls } = fake(bad, good);
    const first = finishPair("en", "kk", src, bad, dict);
    expect(first.out.text_ko).toContain(" and."); // не «анд»: у английского оригинала это недопереведённое слово
    expect(first.left.map((l) => l.detail).join(" | ")).toMatch(/старшинство: Tom/);
    expect(first.left.some((l) => l.rule === "year")).toBe(true);
    expect(first.left.some((l) => l.detail.startsWith("родство"))).toBe(false); // бабушка в оригинале есть (grandma)
    const t = await translatePair(run, "en", "kk", src, dict);
    expect(calls[0]).toMatchObject({ from: "en", to: "kk" });
    expect(calls[1]!.retry_note).toMatch(/іні/);
    expect(calls[1]!.retry_note).toMatch(/1961/);
    expect(t.retry?.kept).toBe("retry");
    expect(t.left).toEqual([]);
  });

  it("ru → kk без источника — finishKk прежний (без старшинства в остатке)", () => {
    const r = finishKk(out("Менің Ербол ағам келді."), "Младший брат Ербол пришёл.", []);
    expect(r.left.sibling).toBeUndefined();
  });
});

describe("uk → en / uk → ko", () => {
  it("uk → en: год пропал → повтор с замечанием про годы (правила языка — только годы)", async () => {
    const src = { title: "", text: "Мій молодший брат Петро народився 1955 року.", quote: "" };
    const { run, calls } = fake(out("My little brother Petro was born in '55."), out("My little brother Petro was born in 1955."));
    const t = await translatePair(run, "uk", "en", src, { names: [], required: [] });
    expect(calls).toHaveLength(2);
    expect(calls[0]).not.toHaveProperty("names");
    expect(calls[1]!.retry_note).toBe("В прошлой попытке перевода пропали годы оригинала: 1955. Переведи заново целиком, каждый год — теми же цифрами.");
    expect(t.out.text_ko).toContain("1955");
  });

  it("uk → ko: «сестричка Оля» не 언니 — 여동생 без ИИ, если повтор не помог", async () => {
    const src = { title: "", text: "Сестричка Оля співала.", quote: "" };
    const dict = { names: [{ ru: "Оля", ko: "올랴" }], required: [{ ru: "Оля", ko: "올랴" }] };
    const t = await translatePair(fake(out("올랴 언니가 노래했다.")).run, "uk", "ko", src, dict);
    expect(t.retry?.note).toMatch(/младшая сестра/);
    expect(t.out.text_ko).toBe("여동생 올랴가 노래했다.");
  });

  it("чистый перевод — без повтора и без исправлений", async () => {
    const { run, calls } = fake(out("My brother Petro was born in 1955."));
    const t = await translatePair(run, "uk", "en", { title: "", text: "Мій брат Петро народився 1955 року.", quote: "" }, { names: [], required: [] });
    expect(calls).toHaveLength(1);
    expect(t.retry).toBeNull();
    expect(t.fixed).toEqual([]);
  });
});

describe("ТР3: перевод на турецкий и с турецкого", () => {
  it("ru → tr: младший брат стал «ağabeyim» → повтор с замечанием; повтор чистый — берём его", async () => {
    const src = { title: "", text: "Мой младший брат Ербол родился в 1955 году.", quote: "" };
    const { run, calls } = fake(out("Ağabeyim Erbol 1955'te doğdu."), out("Küçük kardeşim Erbol 1955'te doğdu."));
    const t = await translatePair(run, "ru", "tr", src, { names: [], required: [] });
    expect(calls).toHaveLength(2);
    expect(calls[1]!.retry_note).toMatch(/старшинство: Ербол|старшинство: Erbol|küçük kardeş/);
    expect(t.out.text_ko).toBe("Küçük kardeşim Erbol 1955'te doğdu.");
  });

  it("старшая сестра «Ayşe abla» осталась старшей; «küçük kardeş» у старшей — ошибка; по словарю семьи", () => {
    expect(trSiblingFlags("en", "My big sister Aisha sang.", "Ablam Aisha şarkı söylerdi.", [])).toEqual([]);
    expect(trSiblingFlags("en", "My big sister Aisha sang.", "Küçük kız kardeşim Aisha şarkı söylerdi.", [])).toHaveLength(1);
    expect(trSiblingFlags("ru", "Младшая сестра Айша пела.", "Ayşe abla şarkı söylerdi.", [{ ru: "Айша", ko: "Ayşe" }])).toHaveLength(1);
  });

  it("tr → ko / tr → en: старшинство турецкого оригинала читается («ağabeyim Ahmet», «küçük kardeşim Ali»); год — те же цифры", async () => {
    const cues = siblingCues("tr")!;
    expect(siblingsIn("Ağabeyim Ahmet madende çalıştı. Küçük kardeşim Ali okula gitti.", cues.older, cues).map((x) => x.name)).toEqual(["Ahmet"]);
    expect(siblingsIn("Ağabeyim Ahmet madende çalıştı. Küçük kardeşim Ali okula gitti.", cues.younger, cues).map((x) => x.name)).toEqual(["Ali"]);
    const src = { title: "", text: "Küçük kardeşim Ali 1955'te doğdu.", quote: "" };
    const { run, calls } = fake(out("My little brother Ali was born in '55."), out("My little brother Ali was born in 1955."));
    const t = await translatePair(run, "tr", "en", src, { names: [], required: [] });
    expect(calls[1]!.retry_note).toMatch(/1955/);
    expect(t.out.text_ko).toContain("1955");
  });
});

// [Л9a] #1391: словарь семьи по-русски, оригинал по-английски — сверка через письменность и диакритику
describe("#1391 имена словаря у оригинала латиницей", () => {
  it("ключ через письменность: латиница = кириллица, диакритика не мешает, разные имена — разные", async () => {
    const { sameAcrossScripts, scriptKey } = await import("./name-script");
    for (const [a, b] of [["Tom", "Том"], ["Harold", "Гарольд"], ["Smith", "Смит"], ["John", "Джон"], ["Anna", "Анна"], ["Säule", "Сәуле"], ["José", "Jose"], ["Zoë", "Zoe"], ["Harold Smith", "Гарольд Смит"]] as [string, string][])
      expect(sameAcrossScripts(a, b), `${a} = ${b}`).toBe(true);
    for (const [a, b] of [["Tom", "Тим"], ["Tim", "Том"], ["Anna", "Ания"], ["Harold", "Гарри"], ["Tom", "Том Смит"]] as [string, string][]) expect(sameAcrossScripts(a, b), `${a} ≠ ${b}`).toBe(false);
    expect(scriptKey("I")).toBeNull();
  });

  it("en → ko: «Tom» в корейском латиницей — по словарю «Том» → 톰; словарное написание есть — замечания нет", async () => {
    const src = { title: "", text: "My brother Tom was born in 1952. Tom's dog was called Rex.", quote: "" };
    const dict = { names: [{ ru: "Том", ko: "톰" }], required: [{ ru: "Том", ko: "톰" }] };
    const { run, calls } = fake(out("우리 형 Tom은 1952년에 태어났다. 톰의 개 이름은 렉스였다."));
    const t = await translatePair(run, "en", "ko", src, dict);
    expect(t.out.text_ko).not.toContain("Tom");
    expect(t.out.text_ko).toContain("톰은"); // частица согласована
    expect(t.fixed).toContain("латиница Tom → 톰");
    expect(calls[0]!.names?.[0]).toEqual({ ru: "Tom", ko: "톰" }); // подсказка переводчику — именем оригинала
  });

  it("en → ko: имя оригинала не по словарю → замечание к повтору (#529), как у ru → ko", async () => {
    const src = { title: "", text: "Harold worked at the mill. Harold loved music.", quote: "" };
    const dict = { names: [{ ru: "Гарольд", ko: "해럴드" }], required: [{ ru: "Гарольд", ko: "해럴드" }] };
    const f = finishPair("en", "ko", src, out("가롤드는 공장에서 일했다. 가롤드는 음악을 좋아했다."), (await import("./name-script")).withLatinAliases("en", `\n${src.text}\n`, dict));
    expect(f.nameErrors.map((e) => e.ru)).toEqual(["Harold"]);
  });

  it("ответ переводчика «Tom → 톰» — под именем словаря «Том» (запоминание написания)", async () => {
    const { namesToDict } = await import("./name-script");
    expect(namesToDict([{ ru: "Tom", ko: "톰" }, { ru: "Rex", ko: "렉스" }], ["Том", "Ушт обе"])).toEqual([{ ru: "Том", ko: "톰" }, { ru: "Rex", ko: "렉스" }]);
    expect(namesToDict([{ ru: "Tom", ko: "톰" }], ["Том", "Томм"])).toEqual([{ ru: "Tom", ko: "톰" }]); // двусмысленно — как есть
  });

  it("другие языки оригинала и ru-путь — словарь без изменений", async () => {
    const { withLatinAliases } = await import("./name-script");
    const dict = { names: [{ ru: "Том", ko: "톰" }], required: [{ ru: "Том", ko: "톰" }] };
    for (const from of ["ru", "kk", "uk", "ko"]) expect(withLatinAliases(from, "Tom came home.", dict)).toBe(dict);
  });
});
