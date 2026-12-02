import { describe, expect, it } from "vitest";
import { dictNameNote, enforceDictNames, guardSpelling, hangulizeName, koSkeleton, mentionsRu, plausibleKo, spellingVariants } from "./name-dict";
import { learnSpellings } from "./names";

describe("#529: написание, которое запоминает словарь семьи", () => {
  it("«Гешка» → 겐시 (слог потерян) — не имя; 게슈카 и 겐슈카 (лишний «н») — имя", () => {
    expect(plausibleKo("Гешка", "겐시")).toBe(false);
    expect(plausibleKo("Гешка", "게슈카")).toBe(true);
    expect(plausibleKo("Гешка", "겐슈카")).toBe(true);
    expect(guardSpelling("Гешка", "겐시")).toEqual({ ko: "게슈카", fixed: true });
    expect(guardSpelling("Гешка", "게슈카")).toEqual({ ko: "게슈카", fixed: false });
  });

  it("топоним или фамилия глоссария — написание глоссария, а не переводчика", () => {
    expect(guardSpelling("Приморье", "프리모리예")).toEqual({ ko: "연해주", fixed: true });
    expect(guardSpelling("Кзыл-Орда", "크질오르다")).toEqual({ ko: "크질오르다", fixed: false });
    expect(guardSpelling("Пак", "팍")).toEqual({ ko: "박", fixed: true });
  });

  it("обычные имена и места переводчика проходят", () => {
    for (const [ru, ko] of [
      ["Николай", "니콜라이"],
      ["Елена", "엘레나"],
      ["Виктор", "빅토르"],
      ["Алексей", "알렉세이"],
      ["Геннадий", "겐나디"],
      ["Ташкент", "타슈켄트"],
      ["Уштобе", "우슈토베"],
      ["Кызылорда", "크질오르다"],
      ["Анна Петровна", "안나 페트로브나"],
      ["Джамбул", "잠불"],
    ] as const)
      expect(plausibleKo(ru, ko), `${ru} → ${ko}`).toBe(true);
  });

  it("не судим корейские фамилии и имена, короткие имена, имена не из русских букв", () => {
    expect(plausibleKo("Тен Галина", "정 갈리나")).toBe(true);
    expect(plausibleKo("Ли", "이")).toBe(true);
    expect(plausibleKo("Ен Сук", "영숙")).toBe(true);
    expect(plausibleKo("Күләш", "퀼래시")).toBe(true);
    expect(plausibleKo("Цой Елена", "최 엘레나")).toBe(true);
  });

  it("потерянный согласный в длинном имени — не имя", () => {
    expect(plausibleKo("Виктор", "빅토")).toBe(false);
    expect(plausibleKo("Тен Галина", "정 갈라")).toBe(false);
  });

  it("транслитерация по правилам — столько же слов, сколько в имени", () => {
    expect(hangulizeName("Гешка")).toBe("게슈카");
    expect(hangulizeName("Анна Петровна").split(" ")).toHaveLength(2);
    expect(koSkeleton("엘레나")).toEqual(["l", "n"]);
  });

  it("learnSpellings с проверкой запоминает транслитерацию вместо искажённого написания", () => {
    const list = [{ id: "e1", kind: "person" as const, name_ru: "Гешка", name_ko: null, source: "auto" as const, story_ids: ["s1"] }];
    expect(learnSpellings(list, [{ ru: "Гешка", ko: "겐시" }], "s1")).toEqual([{ id: "e1", name_ko: "겐시" }]);
    expect(learnSpellings(list, [{ ru: "Гешка", ko: "겐시" }], "s1", guardSpelling)).toEqual([{ id: "e1", name_ko: "게슈카" }]);
    expect(learnSpellings(list, [{ ru: "Гешку", ko: "게슈카" }], "s1", guardSpelling)).toEqual([{ id: "e1", name_ko: "게슈카" }]);
  });
});

describe("#529: имена перевода — по словарю семьи", () => {
  const required = [{ ru: "Гешка", ko: "게슈카" }, { ru: "Елена", ko: "엘레나" }];
  const ru = "Мамочка моя Елена растила нас одна. Младший брат Гешка всё время болел. Гешку я носила на спине.";

  it("имя считаем в любом падеже, имя из двух слов — подряд", () => {
    expect(mentionsRu(ru, "Гешка")).toBe(2);
    expect(mentionsRu("У Анны Петровны был сад. Анна Петровна пела.", "Анна Петровна")).toBe(2);
    expect(mentionsRu(ru, "Марина")).toBe(0);
  });

  it("однозначное расхождение: один вариант в тексте → замена по словарю, частица — под новое окончание", () => {
    const out = { text_ko: "우리 어머니 엘레나는 우리를 혼자 키우셨다. 남동생 게시카는 늘 아팠다. 나는 게시카를 업고 다녔다.", title_ko: "게시카", quote_ko: "남동생 게시카는 늘 아팠다.", names: [{ ru: "Гешка", ko: "게슈카" }] };
    const r = enforceDictNames(ru, out, required);
    expect(r.fixed).toEqual([{ ru: "Гешка", from: "게시카", to: "게슈카" }]);
    expect(r.out.text_ko).toBe("우리 어머니 엘레나는 우리를 혼자 키우셨다. 남동생 게슈카는 늘 아팠다. 나는 게슈카를 업고 다녔다.");
    expect(r.out.title_ko).toBe("게슈카");
    expect(r.out.quote_ko).toBe("남동생 게슈카는 늘 아팠다.");
    expect(r.open).toEqual([]);
  });

  it("частица меняется, если у словарного написания другое окончание", () => {
    const r = enforceDictNames("Брат Виктор уехал. Виктора ждали.", { text_ko: "형 빅토는 떠났다. 빅토를 기다렸다.", title_ko: "", quote_ko: "" }, [{ ru: "Виктор", ko: "빅토르" }]);
    expect(r.out.text_ko).toBe("형 빅토르는 떠났다. 빅토르를 기다렸다.");
    const c = enforceDictNames("Друг Тимур пришёл.", { text_ko: "친구 티무는 왔다.", title_ko: "", quote_ko: "" }, [{ ru: "Тимур", ko: "티무르" }]);
    expect(c.out.text_ko).toBe("친구 티무르는 왔다.");
  });

  it("вариант заменяется только целым словом: правильное написание, начинающееся с варианта, не портится", () => {
    // в одном месте имя потеряло слог (빅토는), в другом — по словарю (빅토르가)
    const r = enforceDictNames("Брат Виктор уехал. Виктор вернулся. Виктора ждали.", { text_ko: "형 빅토는 떠났다. 빅토르가 돌아왔다. 빅토를 기다렸다.", title_ko: "", quote_ko: "" }, [{ ru: "Виктор", ko: "빅토르" }]);
    expect(r.out.text_ko).toBe("형 빅토르는 떠났다. 빅토르가 돌아왔다. 빅토르를 기다렸다.");
    expect(r.out.text_ko).not.toContain("빅토르르");
  });

  it("имя в переводе уже по словарю — ничего не трогаем", () => {
    const out = { text_ko: "어머니 엘레나. 남동생 게슈카는 아팠다. 게슈카를 업었다.", title_ko: "", quote_ko: "" };
    const r = enforceDictNames(ru, out, required);
    expect(r.out).toBe(out);
    expect(r.fixed).toEqual([]);
    expect(r.open).toEqual([]);
  });

  it("неоднозначное: имени нет вовсе или вариантов несколько → замечание для повтора, текст не меняется", () => {
    const none = { text_ko: "어머니 엘레나는 우리를 키우셨다. 남동생은 늘 아팠다.", title_ko: "", quote_ko: "" };
    const a = enforceDictNames(ru, none, required);
    expect(a.out).toBe(none);
    expect(a.open).toEqual([{ ru: "Гешка", ko: "게슈카", variants: [] }]);
    // 겐시 («Генси», как в eval #511) от 게슈카 далеко — кодом не меняем: повтор перевода с замечанием
    const far = { text_ko: "어머니 엘레나. 남동생 겐시는 아팠다. 겐시를 업었다.", title_ko: "", quote_ko: "" };
    expect(enforceDictNames(ru, far, required).open).toEqual([{ ru: "Гешка", ko: "게슈카", variants: [] }]);
    const two = { text_ko: "어머니 엘레나. 남동생 게시카는 아팠다. 겟슈카를 업었다.", title_ko: "", quote_ko: "" };
    const b = enforceDictNames(ru, two, required);
    expect(b.out).toBe(two);
    expect(b.open[0]!.variants.sort()).toEqual(["게시카", "겟슈카"].sort());
    expect(dictNameNote(b.open)).toMatch(/«Гешка» по словарю семьи пишется 게슈카/);
    expect(dictNameNote([])).toBeNull();
  });

  it("другое имя оригинала (Марина рядом с Марией) и обычные слова вариантом не считаются", () => {
    const r = enforceDictNames("Мария и Марина пришли. Мария пела.", { text_ko: "마리야와 마리나가 왔다. 그녀는 노래했다.", title_ko: "", quote_ko: "" }, [{ ru: "Мария", ko: "마리야" }]);
    expect(r.fixed).toEqual([]);
    expect(r.out.text_ko).toContain("마리나가");
    expect(spellingVariants("아버지는 떠났다. 그리고 남동생은 왔다.", "아부지카")).toEqual([]);
    expect(spellingVariants("얼마나 좋았는지 모른다.", "엘레나")).toEqual([]);
  });

  it("короткое имя (два слога) и имя из нескольких слов кодом не заменяем — только замечание", () => {
    const r = enforceDictNames("Сестра Мира уехала.", { text_ko: "언니는 미리 떠났다.", title_ko: "", quote_ko: "" }, [{ ru: "Мира", ko: "미라" }]);
    expect(r.out.text_ko).toBe("언니는 미리 떠났다.");
    expect(r.open).toEqual([{ ru: "Мира", ko: "미라", variants: [] }]);
  });

  it("имени нет в оригинале — словарь не проверяем", () => {
    const r = enforceDictNames("Жили мы бедно.", { text_ko: "우리는 가난하게 살았다.", title_ko: "", quote_ko: "" }, required);
    expect(r.open).toEqual([]);
  });
});
