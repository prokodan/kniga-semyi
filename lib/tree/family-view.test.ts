// Р3в: подписи книг, пометка «связано само» / «вы связали», кого разъединять и где править — без базы и прав.
import { describe, expect, it } from "vitest";
import type { LinkRow } from "@/lib/db/links/store";
import { bookCaptions, editPlace, linkOrigin, personLine, splitTargets } from "./family-view";
import type { FamilyCard } from "./layers";

const at = (familyId: string, personId: string) => ({ familyId, personId });
const row = (a: string, b: string, patch: Partial<LinkRow> = {}): LinkRow => ({ family_a: "f1", person_a: a, family_b: "f2", person_b: b, origin: "auto", state: "active", created_at: "2026-12-01T00:00:00Z", ...patch });

describe("подписи книг", () => {
  it("название как есть; у двух одинаковых — с именем рассказчика; без названия — имя рассказчика", () => {
    expect(
      bookCaptions([
        { familyId: "a", name: "Книга семьи", narrator: "Вера" },
        { familyId: "b", name: " книга семьи ", narrator: "Фёдор" },
        { familyId: "c", name: "Дедушкина книга", narrator: "Аким" },
        { familyId: "d", name: "", narrator: "Зоя" },
        { familyId: "e", name: " ", narrator: null },
      ]),
    ).toEqual({ a: "Книга семьи · Вера", b: "книга семьи · Фёдор", c: "Дедушкина книга", d: "Зоя", e: "…" });
  });
});

describe("кто связал", () => {
  const pair = [at("f1", "p1"), at("f2", "p2")];
  it("автоматика — «связано само», хоть одна скрепка руками — «вы связали»", () => {
    expect(linkOrigin(pair, [row("p1", "p2")])).toBe("auto");
    expect(linkOrigin([...pair, at("f3", "p3")], [row("p1", "p2"), row("p2", "p3", { origin: "manual" })])).toBe("manual");
  });
  it("отказ и чужие скрепки не считаются: пометки нет", () => {
    expect(linkOrigin(pair, [row("p1", "p2", { state: "rejected", origin: "manual" }), row("p1", "p9")])).toBeNull();
  });
});

describe("кого разъединять и где править", () => {
  const [one, two, three] = [at("f1", "p1"), at("f2", "p2"), at("f3", "p3")];
  it("в одной книге — некого; в двух — человек не из открытой книги; в трёх — любой", () => {
    expect(splitTargets([one])).toEqual([]);
    expect(splitTargets([one, two], "f1")).toEqual([two]);
    expect(splitTargets([one, two], "f2")).toEqual([one]);
    expect(splitTargets([one, two])).toHaveLength(1);
    expect(splitTargets([one, two, three], "f1")).toEqual([one, two, three]);
  });
  it("править — в открытой книге, если человек в ней есть, иначе — в той, откуда карточка", () => {
    const books = [one, two].map((b) => ({ ...b, storytellerId: null, storyIds: [] }));
    const card = (from: string | null) => ({ id: "x", books, from }) as unknown as FamilyCard;
    expect(editPlace(card(null), "f1").personId).toBe("p1");
    expect(editPlace(card("f2"), "f1").personId).toBe("p2");
  });
  it("строка выбора: имя, годы и кем приходится", () => {
    expect(personLine({ name: "Вера", years: "1941" }, "бабушка")).toBe("Вера, 1941 — бабушка");
    expect(personLine({ name: "Вера", years: null }, null)).toBe("Вера");
  });
});
