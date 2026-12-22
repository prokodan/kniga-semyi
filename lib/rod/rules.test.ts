// Р5а (docs/v3/ROD.md §3.4, §10.8): «что не утекает» — на всех сочетаниях настроек, включая «не задано» и опечатку.
import { afterEach, describe, expect, it, vi } from "vitest";
import { rodLimits } from "./limits";
import { CHILDREN_RULES, consentValid, displayRules, isAlive, isChild, LIVING_RULES, parseRules, personView, ROD_TEXT_VERSIONS, STRICTEST, type PersonContext, type PersonFacts, type PersonView } from "./rules";
import { rodService } from "./service";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

const NOW = new Date("2027-06-01T00:00:00Z");
const ctx = (o: Partial<PersonContext> = {}): PersonContext => ({ rules: { living: "all", children: "name" }, now: NOW, hidden: false, hideChildren: false, consent: false, ...o });

const PEOPLE = {
  "живой взрослый": { birth_year: 1960, generation: 0 },
  "живой, года рождения нет": { generation: 1 },
  "живой ребёнок": { birth_year: 2015, generation: 2 },
  "внук без года": { generation: 2 },
  "о нём ничего не известно": {},
  "умер, год известен": { birth_year: 1920, death_year: 1990, generation: 0 },
  "умер, год неизвестен": { birth_year: 1920, deceased: true, generation: 0 },
  "умерший ребёнок": { birth_year: 2015, death_year: 2020, generation: 2 },
  "умер давно, больше ничего": { death_year: 1950 },
  "умер, больше ничего": { deceased: true },
} satisfies Record<string, PersonFacts>;
type Who = keyof typeof PEOPLE;

/** Что видит родня: [все; с согласия — согласия нет; с согласия — есть; только умершие] × дети [имя; не показывать] */
const n = ["name", "hide"] as const;
const f = ["full", "full"] as const;
const h = ["hide", "hide"] as const;
const TABLE: Record<Who, readonly [readonly PersonView[], readonly PersonView[], readonly PersonView[], readonly PersonView[]]> = {
  "живой взрослый": [f, h, f, h],
  "живой, года рождения нет": [f, h, f, h],
  "живой ребёнок": [n, h, n, h],
  "внук без года": [n, h, n, h],
  "о нём ничего не известно": [n, h, n, h],
  "умер, год известен": [f, f, f, f],
  "умер, год неизвестен": [f, f, f, f],
  "умерший ребёнок": [n, n, n, n],
  "умер давно, больше ничего": [f, f, f, f],
  "умер, больше ничего": [n, n, n, n],
};
const COLUMNS = [
  ["all", false],
  ["consent", false],
  ["consent", true],
  ["deceased", true],
] as const;

describe("что видит родня", () => {
  describe.each(COLUMNS.flatMap(([living, consent], col) => CHILDREN_RULES.map((children, kid) => ({ living, consent, children, col, kid }))))("живые: $living, согласие: $consent, дети: $children", ({ living, consent, children, col, kid }) => {
    it.each(Object.keys(PEOPLE) as Who[])("%s", (who) => {
      expect(personView(PEOPLE[who], ctx({ rules: { living, children }, consent }))).toBe(TABLE[who][col]![kid]);
    });
    it("скрытого от Рода нет ни при каких настройках; «не показывать детей» сильнее настройки", () => {
      for (const who of Object.keys(PEOPLE) as Who[]) {
        expect(personView(PEOPLE[who], ctx({ rules: { living, children }, consent, hidden: true })), who).toBe("hide");
        const v = personView(PEOPLE[who], ctx({ rules: { living, children }, consent, hideChildren: true }));
        expect(v, who).toBe(TABLE[who][col]![kid] === "full" ? "full" : "hide");
      }
    });
  });

  it("таблица — обе настройки целиком", () => {
    expect([...new Set(COLUMNS.map(([l]) => l))].sort()).toEqual([...LIVING_RULES].sort());
  });

  it("настройки не заданы или испорчены — как самые строгие: живых нет, детей нет", () => {
    for (const bad of [undefined, "", " ", "все", "ALL!", "true", "1", "deceased,all", "__proto__"]) {
      expect(parseRules(bad, bad)).toEqual(STRICTEST);
      expect(parseRules("all", bad)).toEqual({ living: "all", children: "none" });
      expect(parseRules(bad, "name")).toEqual({ living: "deceased", children: "name" });
      vi.stubEnv("ROD_SHOW_LIVING", bad);
      vi.stubEnv("ROD_SHOW_CHILDREN", bad);
      expect(displayRules()).toEqual(STRICTEST);
    }
    // правило, которого модуль не знает, тоже не открывает живых
    const odd = { living: "odd", children: "odd" } as never;
    expect(personView(PEOPLE["живой взрослый"], ctx({ rules: odd, consent: true }))).toBe("hide");
    expect(personView(PEOPLE["умерший ребёнок"], ctx({ rules: odd }))).toBe("hide");
  });

  it("настройка сайта: регистр и пробелы не мешают", () => {
    vi.stubEnv("ROD_SHOW_LIVING", " All ");
    vi.stubEnv("ROD_SHOW_CHILDREN", "NAME");
    expect(displayRules()).toEqual({ living: "all", children: "name" });
  });
});

describe("живой или нет, ребёнок или нет", () => {
  it("нет ни отметки, ни года смерти — живой", () => {
    expect([{}, { deceased: false }, { deceased: null, death_year: null }, { birth_year: 1880 }].map(isAlive)).toEqual([true, true, true, true]);
    expect([{ deceased: true }, { death_year: 2001 }].map(isAlive)).toEqual([false, false]);
  });
  it("год 18-летия — ещё ребёнок; года нет — решает поколение, нет и его — ребёнок", () => {
    expect([2008, 2009, 2010].map((birth_year) => isChild({ birth_year }, NOW))).toEqual([false, true, true]);
    expect([0, 1, 2, 3, null, undefined].map((generation) => isChild({ generation }, NOW))).toEqual([false, false, true, true, true, true]);
    expect(isChild({ birth_year: 1935, death_year: 1938 }, NOW)).toBe(false); // история рода: сейчас ему было бы 92
  });
});

describe("согласие", () => {
  it("действует только неотозванное и данное на нынешний текст", () => {
    const ok = { text_version: ROD_TEXT_VERSIONS.person as string, revoked_at: null };
    expect([ok, { ...ok, text_version: "старая" }, { ...ok, revoked_at: "2027-01-01" }, null, undefined].map((c) => consentValid("person", c))).toEqual([true, false, false, false, false]);
  });
});

describe("включение и пределы", () => {
  it("rodService: выключен — null; включён на staging — есть; Production без ответа юриста — null, даже из FLAGS_ON", () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("FLAGS_ON", "none");
    vi.stubEnv("VERCEL_ENV", "");
    expect(rodService()).toBeNull();
    vi.stubEnv("FLAGS_ON", "rod_v1");
    expect(rodService()).not.toBeNull();
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ROD_LEGAL_OK", "");
    expect(rodService()).toBeNull();
  });
  it("пределы меняются переменными; мусор — значение по умолчанию", () => {
    expect(rodLimits()).toEqual({ families: 12, books: 36, viewPeople: 600, totalPeople: 4000 });
    vi.stubEnv("ROD_MAX_FAMILIES", "3");
    vi.stubEnv("ROD_MAX_BOOKS", "0");
    vi.stubEnv("ROD_VIEW_MAX_PEOPLE", "много");
    vi.stubEnv("ROD_TOTAL_MAX_PEOPLE", "-5");
    expect(rodLimits()).toEqual({ families: 3, books: 36, viewPeople: 600, totalPeople: 4000 });
  });
});
