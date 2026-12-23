// К1 «Показ 2.0» (#1145) — сторож «чужая книга не попадает в показ»: только демо из списка (is_demo И id «Пак» / «Хан» /
// фикстура) и семьи центра (киоск) с archive_consent. Семья по приглашению с галочкой архива, киоск без согласия, «демо»
// не из списка — нет. Проверяем и чистый сторож, и весь загрузчик (локальное хранилище, без базы).
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/api", () => ({ archiveDbSource: () => null }));
vi.mock("@/lib/book/view/audience", () => ({ loadViews: async () => new Map() }));

import { AKNC } from "@/lib/centers/ids";
import { pickShow2, show2Kind, SHOW2_DEMO_IDS, toShowBooks } from "./show2-core";
import { loadShow2 } from "./show2";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { PROD_DEMO_IDS } from "@/lib/demo";
import { SEEDED_FIXTURE_IDS, STAGING_EXAMPLE_IDS } from "@/lib/fixture";
import type { Family, Story, Storyteller } from "@/lib/types";

const [PAK, HAN] = PROD_DEMO_IDS as [string, string];
const OTHER = "11111111-1111-4111-8111-111111111111";

describe("show2Kind — сторож отбора", () => {
  it("демо — только is_demo И id из списка", () => {
    expect(show2Kind(AKNC, { id: PAK, is_demo: true, source: "family" })).toBe("demo");
    expect(show2Kind(AKNC, { id: HAN, is_demo: true, source: "kiosk" })).toBe("demo");
    expect(show2Kind(AKNC, { id: PAK.toUpperCase(), is_demo: true })).toBe("demo");
    expect(show2Kind(AKNC, { id: PAK, is_demo: false, source: "family" })).toBeNull(); // id демо, а метки нет — не демо
    expect(show2Kind(AKNC, { id: OTHER, is_demo: true, source: "family" })).toBeNull(); // метка есть, а книги нет в списке
  });

  it("архив — только семья центра (киоск) с archive_consent", () => {
    expect(show2Kind(AKNC, { id: OTHER, archive_consent: true, source: "kiosk" })).toBe("archive");
    expect(show2Kind(AKNC, { id: OTHER, archive_consent: false, source: "kiosk" })).toBeNull();
    expect(show2Kind(AKNC, { id: OTHER, archive_consent: null, source: "kiosk" })).toBeNull();
    expect(show2Kind(AKNC, { id: OTHER, archive_consent: true, source: "family" })).toBeNull(); // не центр
    expect(show2Kind(AKNC, { id: OTHER, archive_consent: true, source: null })).toBeNull();
  });

  it("список демо: «Пак», «Хан», фикстура и примеры staging (Д1) — и больше ничего", () => {
    expect([...SHOW2_DEMO_IDS].sort()).toEqual([...PROD_DEMO_IDS, ...SEEDED_FIXTURE_IDS, ...STAGING_EXAMPLE_IDS].sort());
    // примеры staging — не демо прода
    for (const id of STAGING_EXAMPLE_IDS) expect(PROD_DEMO_IDS).not.toContain(id);
    expect(STAGING_EXAMPLE_IDS).toHaveLength(2);
  });

  it("Д1: у книги-примера — «Книга семьи <фамилия>» и пометка «пример»; у «Пак» и семьи центра — нет", () => {
    const chapter = { id: "c", section: "Корни", sectionKo: "뿌리", title: "Дом", titleKo: "집", quote: null, quoteKo: null, textRu: "Текст.", textKo: "글." };
    const fam = (id: string, name: string) => ({ id, isDemo: true, name, nameKo: null, birthYear: 1946, birthPlace: null, chapters: [chapter] });
    const [ex] = STAGING_EXAMPLE_IDS as [string];
    const books = toShowBooks(
      [fam(ex, "Тен Валентина Сергеевна"), fam(PAK, "Рассказчик"), fam(OTHER, "Рассказчик")],
      new Map([[ex, "demo" as const], [PAK, "demo" as const], [OTHER, "archive" as const]]),
    );
    expect(books[0]).toMatchObject({ example: true, surname: "Тен" });
    expect(books[1]!.example).toBeUndefined();
    expect(books[2]!.example).toBeUndefined();
  });

  it("pickShow2 убирает чужих и повторы", () => {
    const got = pickShow2(AKNC, [
      { id: "a", archive_consent: true, source: "kiosk" },
      { id: "a", archive_consent: true, source: "kiosk" },
      { id: "b", archive_consent: false, source: "kiosk" },
      { id: PAK, is_demo: true, source: "family" },
    ]);
    expect(got.map((f) => [f.id, f.kind])).toEqual([
      ["a", "archive"],
      [PAK, "demo"],
    ]);
  });

  it("toShowBooks пропускает только семьи с пропуском сторожа (вторая проверка)", () => {
    const chapter = { id: "c", section: "Корни", sectionKo: "뿌리", title: "Дом", titleKo: "집", quote: null, quoteKo: null, textRu: "Текст.", textKo: "글." };
    const fam = (id: string) => ({ id, isDemo: false, name: "Рассказчик", nameKo: null, birthYear: 1940, birthPlace: "Уштобе", chapters: [chapter] });
    const books = toShowBooks([fam("ok"), fam("чужая")], new Map([["ok", "archive" as const]]));
    expect(books.map((b) => b.id)).toEqual(["ok"]);
    expect(books[0]).toMatchObject({ kind: "archive", lang2: "ko", meta: "1940 г. р. · Уштобе" });
    expect(JSON.stringify(books)).not.toMatch(/token|\/f\/|audio/i);
  });

  it("RU | KZ: казахский второй язык, корейских подписей нет", () => {
    const ch = { id: "c", section: "Корни", sectionKo: "뿌리", title: "Үй", titleKo: "Үй", quote: null, quoteKo: null, textRu: "Текст.", textKo: "Мәтін.", lang2: "kk" as const };
    const [b] = toShowBooks([{ id: "k", isDemo: false, name: "Р", nameKo: "이름", birthYear: null, birthPlace: null, chapters: [ch] }], new Map([["k", "archive" as const]]));
    expect(b).toMatchObject({ lang2: "kk", nameKo: null });
    expect(b!.chapters[0]).toMatchObject({ section2: null, second: "Мәтін." });
  });
});

describe("loadShow2 — весь загрузчик: чужая книга не попадает в показ", () => {
  const store = () => getFamilyStore() as unknown as MemoryFamilyStore;
  const family = (id: string, over: Partial<Family>) =>
    ({ id, name: `Книга ${id.slice(0, 4)}`, access_token: `tok-${id}`, source: "family", archive_consent: false, is_demo: false, labs: [], created_at: "2026-11-20T10:00:00Z", ...over }) as Family;
  const add = (id: string, over: Partial<Family>) => {
    const s = store();
    s.families.set(id, family(id, over));
    s.storytellers.set(`st-${id}`, { id: `st-${id}`, family_id: id, name: `Рассказчик ${id.slice(0, 4)}`, name_ko: null, birth_year: 1940, birth_place: null, created_at: "2026-11-20T10:00:00Z" } as Storyteller);
    s.stories.set(`s-${id}`, {
      id: `s-${id}`,
      family_id: id,
      storyteller_id: `st-${id}`,
      block: "roots",
      title: "Глава",
      title_ko: null,
      quote: null,
      quote_ko: null,
      text_ru: `Текст книги ${id}.`,
      text_ko: null,
      status: "ready",
      parent_story_id: null,
      created_at: "2026-11-20T10:00:00Z",
    } as unknown as Story);
  };

  const ids = {
    archive: "22222222-2222-4222-8222-222222222222",
    kioskNoConsent: "33333333-3333-4333-8333-333333333333",
    familyWithConsent: "44444444-4444-4444-8444-444444444444",
    fakeDemo: "55555555-5555-4555-8555-555555555555",
    plain: "66666666-6666-4666-8666-666666666666",
  };

  beforeEach(() => {
    const s = store();
    s.families.clear();
    s.storytellers.clear();
    s.stories.clear();
    add(PAK, { is_demo: true });
    add(HAN, { is_demo: true, source: "kiosk", archive_consent: true });
    add(ids.archive, { source: "kiosk", archive_consent: true });
    add(ids.kioskNoConsent, { source: "kiosk", archive_consent: false });
    add(ids.familyWithConsent, { source: "family", archive_consent: true });
    add(ids.fakeDemo, { is_demo: true });
    add(ids.plain, {});
  });

  it("в показе — только «Пак», «Хан» и семья центра с согласием", async () => {
    const books = await loadShow2(AKNC);
    expect(books.map((b) => b.id).sort()).toEqual([PAK, HAN, ids.archive].sort());
    expect(Object.fromEntries(books.map((b) => [b.id, b.kind]))).toEqual({ [PAK]: "demo", [HAN]: "demo", [ids.archive]: "archive" });
    const text = JSON.stringify(books);
    for (const no of [ids.kioskNoConsent, ids.familyWithConsent, ids.fakeDemo, ids.plain]) expect(text).not.toContain(no);
    expect(text).not.toContain("tok-");
  });
});
