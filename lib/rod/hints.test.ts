// Р5д (docs/v3/ROD.md §7 случай 13, §13): подсказки «Уточните…» — на памяти и на Kysely (PGlite, все миграции). Тексты выдуманы.
import { randomBytes } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { familyHintCipher, openHint, sealedVersion } from "@/lib/db/rod/hint-crypto";
import { MemoryHintStore, SqlHintStore, type HintStore, type PersonYears } from "@/lib/db/rod/hints";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { HINT_MAX_PENDING, HintError, HintService, hintService, type PersonShown } from "./hints";
import type { DisplayRules } from "./rules";
import type { RodService } from "./service";
import { Clock, join, memoryBed, refusal, rodOf, sqlBed, type Bed, type TestBook } from "./testing/bed";

vi.mock("server-only", () => ({}));
const tree = vi.hoisted(() => ({ shown: vi.fn<(viewer: string, to: { family: string; person: string }) => Promise<boolean>>() }));
vi.mock("@/lib/tree/rod-layer", async (orig) => ({ ...(await orig<typeof import("@/lib/tree/rod-layer")>()), rodShown: tree.shown }));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});
afterEach(() => vi.unstubAllEnvs());

const TEXT = "Год рождения, кажется, 1931, а не 1913";
const LONG_AGO: PersonYears = { birth_year: 1931, death_year: 1999 };

interface Stand {
  bed: Bed;
  store: HintStore;
  years(person: string, y: PersonYears): Promise<void>;
  /** Сырое значение в базе */
  raw(id: string): Promise<string | undefined>;
  state(id: string): Promise<string | undefined>;
}

function memoryStand(): Stand {
  const bed = memoryBed();
  const known = new Map<string, PersonYears>();
  const store = new MemoryHintStore(bed.store, (_f, p) => known.get(p) ?? { birth_year: null, death_year: null });
  return {
    bed,
    store,
    years: async (p, y) => void known.set(p, y),
    raw: async (id) => store.rows.find((r) => r.id === id)?.text_enc,
    state: async (id) => store.decided.find((d) => d.id === id)?.state ?? (bed.store.hints.some((h) => h.id === id) ? "pending" : undefined),
  };
}
function sqlStand(): Stand {
  const row = (id: string) => db.selectFrom("rod_hints").select(["text_enc", "state"]).where("id", "=", id).executeTakeFirst();
  return {
    bed: sqlBed(db, new SqlRodStore(db)),
    store: new SqlHintStore(db),
    years: async (p, y) => void (await db.updateTable("family_entities").set(y).where("id", "=", p).execute()),
    raw: async (id) => (await row(id))?.text_enc,
    state: async (id) => (await row(id))?.state,
  };
}

describe.each([
  ["память", memoryStand],
  ["Kysely (PGlite)", sqlStand],
])("подсказки: %s", (name, make) => {
  let t: Stand;
  let s: RodService;
  let clock: Clock;
  let keys: FamilyKeys;
  let keyStore: MemoryKeyStore;
  let a: TestBook; // автор
  let b: TestBook; // получатель
  let rod: string;
  const STRICT: DisplayRules = { living: "deceased", children: "none" };
  const service = (o: { rules?: DisplayRules; shown?: PersonShown } = {}) =>
    new HintService({ store: t.store, cipher: familyHintCipher(keys), rules: () => o.rules ?? STRICT, shown: o.shown, now: clock.now });
  const about = (person = b.people[0]!) => ({ family: b.familyId, person });
  const code = (p: Promise<unknown>) => refusal(p) as Promise<string | null>;

  beforeEach(async () => {
    if (name !== "память") await db.deleteFrom("rods").execute();
    t = make();
    clock = new Clock();
    s = rodOf(t.bed, { clock });
    keyStore = new MemoryKeyStore();
    keys = new FamilyKeys(keyStore, new EnvKms(new Uint8Array(randomBytes(32))));
    [a, b] = [await t.bed.book(), await t.bed.book()];
    rod = await join(s, a, b);
    for (const p of [...a.people, ...b.people]) await t.years(p, LONG_AGO);
  });

  it("владелец видит подсказку о своём человеке; автор и третьи — нет; получателю — событие без имён", async () => {
    const h = service();
    const id = await h.send(a, { to: about(), text: `  ${TEXT}\r\n` });
    expect(await h.list(b)).toEqual([{ id, personId: b.people[0], fromFamily: a.familyId, text: TEXT, at: expect.any(String) }]);
    expect(await h.list(a)).toEqual([]);
    expect(await code(h.list({ accountId: a.accountId, familyId: b.familyId }))).toBe("not_owner");
    expect((await s.events(b.familyId))[0]).toMatchObject({ type: "hint", about_family: a.familyId, people: null });
    // id случайные, и «1931» изредка попадает внутрь: ищем год без них
    const events = JSON.stringify(await s.events(b.familyId)).replace(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "id");
    expect(events).not.toContain("1931");
  });

  it("в базе — шифртекст ключом получателя: ключом отправителя не прочитать, другой книге и строке не подставить", async () => {
    const h = service();
    const id = await h.send(a, { to: about(), text: TEXT });
    const raw = (await t.raw(id))!;
    expect(raw).toMatch(/^e1:1:/);
    expect(raw).not.toContain("1931");
    const mine = await keys.forWrite(a.familyId);
    const theirs = await keys.forWrite(b.familyId);
    expect(openHint(mine.key, b.familyId, id, raw)).toBeNull();
    expect(openHint(mine.key, a.familyId, id, raw)).toBeNull();
    expect(openHint(theirs.key, a.familyId, id, raw)).toBeNull();
    expect(openHint(theirs.key, b.familyId, a.familyId, raw)).toBeNull();
    expect(openHint(theirs.key, b.familyId, id, raw)).toBe(TEXT);
    // ключ книги уничтожен вместе с ней — текст не прочесть и подсказку не принять
    await keys.destroy(b.familyId);
    expect(await h.list(b)).toMatchObject([{ id, text: null }]);
    expect(await code(h.accept(b, id))).toBe("not_found");
  });

  it("случай 13: принял и поправил сам — после расставания правка на месте, у автора ничего не изменилось", async () => {
    const h = service();
    const [one, two] = [await h.send(a, { to: about(), text: TEXT }), await h.send(a, { to: about(b.people[1]!), text: "Ещё одна мысль" })];
    expect(await h.accept(b, one)).toEqual({ personId: b.people[0], text: TEXT });
    expect([await t.state(one), await t.raw(one)]).toEqual(["accepted", ""]); // решена — текст стёрт
    // сама подсказка карточку не меняет ни у кого: правит владелец
    expect([await t.store.years(b.familyId, b.people[0]!), await t.store.years(a.familyId, a.people[0]!)]).toEqual([LONG_AGO, LONG_AGO]);
    await t.years(b.people[0]!, { ...LONG_AGO, birth_year: 1932 });

    await s.leave(a, rod);
    expect(await t.store.years(b.familyId, b.people[0]!)).toEqual({ ...LONG_AGO, birth_year: 1932 });
    expect(await t.store.years(a.familyId, a.people[0]!)).toEqual(LONG_AGO);
    // непринятая исчезла вместе с роднёй
    expect(await t.state(two)).toBeUndefined();
    expect(await h.list(b)).toEqual([]);
    expect(await code(h.accept(b, two))).toBe("not_found");
    expect(await code(h.send(a, { to: about(), text: TEXT }))).toBe("wrong_person");
  });

  it("отклонить: текст стёрт, второй раз не решить; чужую не решить", async () => {
    const h = service();
    const id = await h.send(a, { to: about(), text: TEXT });
    expect(await code(h.reject(a, id))).toBe("not_found");
    expect(await code(h.accept(a, id))).toBe("not_found");
    await h.reject(b, id);
    expect([await t.state(id), await t.raw(id)]).toEqual(["rejected", ""]);
    expect(await code(h.reject(b, id))).toBe("not_found");
    expect(await code(h.accept(b, id))).toBe("not_found");
    expect((await s.events(a.familyId)).map((e) => e.type)).not.toContain("hint"); // автору об отказе не говорим
  });

  it("про скрытого, живого, ребёнка, несуществующего и чужого ответ один и тот же", async () => {
    const h = service();
    const [hiddenOne, living, child] = b.people as [string, string, string];
    await s.setHidden(b, hiddenOne, true);
    await t.years(living, { birth_year: 1970, death_year: null });
    await t.years(child, { birth_year: 2015, death_year: null });
    const stranger = await t.bed.book();
    const asked = [about(hiddenOne), about(living), about(child), about("00000000-0000-4000-8000-000000000001"), about(a.people[0]!), { family: stranger.familyId, person: stranger.people[0]! }];
    for (const to of asked) expect(await code(h.send(a, { to, text: TEXT }))).toBe("wrong_person");
    expect(await h.list(b)).toEqual([]);

    // правила мягче — живой и ребёнок (имя без годов) видны, скрытый — нет
    const open = service({ rules: { living: "all", children: "name" } });
    expect(await code(open.send(a, { to: about(living), text: TEXT }))).toBeNull();
    expect(await code(open.send(a, { to: about(child), text: TEXT }))).toBeNull();
    expect(await code(open.send(a, { to: about(hiddenOne), text: TEXT }))).toBe("wrong_person");
    // «только с согласия» — без согласия нет, с согласием да
    const consent = service({ rules: { living: "consent", children: "none" } });
    expect(await code(consent.send(a, { to: about(living), text: TEXT }))).toBe("wrong_person");
    await s.setPersonConsent(b, living, true);
    expect(await code(consent.send(a, { to: about(living), text: TEXT }))).toBeNull();
  });

  it("древо Рода говорит «не показываем» — нельзя; говорит «да» про скрытого — всё равно нельзя", async () => {
    expect(await code(service({ shown: async () => false }).send(a, { to: about(), text: TEXT }))).toBe("wrong_person");
    await s.setHidden(b, b.people[0]!, true);
    expect(await code(service({ shown: async () => true }).send(a, { to: about(), text: TEXT }))).toBe("wrong_person");
    expect(await code(service({ shown: async () => true }).send(a, { to: about(b.people[1]!), text: TEXT }))).toBeNull();
  });

  it("книга показывает только линию предка — без древа Рода писать можно лишь об общем предке", async () => {
    const h = service();
    const c = await t.bed.book();
    for (const p of c.people) await t.years(p, LONG_AGO);
    await join(s, c, b, { separate: true, secondOk: true }); // вторая родня: в обоих Родах — только линия
    expect(await code(h.send(a, { to: about(b.people[1]!), text: TEXT }))).toBe("wrong_person");
    expect(await code(h.send(a, { to: about(b.people[0]!), text: TEXT }))).toBeNull();
    // чужие друг другу семьи через общую книгу не пишут
    expect(await code(h.send(a, { to: { family: c.familyId, person: c.people[0]! }, text: TEXT }))).toBe("wrong_person");
    expect(await h.list(b)).toHaveLength(1);
  });

  it("текст: пустой и длиннее 300 знаков — отказ; ровно 300 — можно; своей книге — own_book", async () => {
    const h = service();
    for (const text of ["", "  \n ", "я".repeat(301)]) await expect(h.send(a, { to: about(), text })).rejects.toEqual(new HintError("text"));
    expect(await code(h.send(a, { to: about(), text: "😀".repeat(300) }))).toBeNull();
    const second = await t.bed.book({ owner: a });
    for (const p of second.people) await t.years(p, LONG_AGO);
    await s.acceptWarning(second);
    await s.addBook(a, rod, second.familyId, null);
    expect(await code(h.send(a, { to: { family: second.familyId, person: second.people[0]! }, text: TEXT }))).toBe("own_book");
  });

  it(`не больше ${HINT_MAX_PENDING} непринятых одной семье — и когда их шлют разом; решённая освобождает место`, async () => {
    const h = service();
    const r = await Promise.allSettled(Array.from({ length: HINT_MAX_PENDING + 3 }, (_, i) => h.send(a, { to: about(), text: `мысль ${i}` })));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(HINT_MAX_PENDING);
    expect(await code(h.send(a, { to: about(), text: TEXT }))).toBe("closed");
    const [first] = await h.list(b);
    await h.reject(b, first!.id);
    expect(await code(h.send(a, { to: about(), text: TEXT }))).toBeNull();
  });

  it("отключить подсказки от семьи: непринятые уходят, новые не приходят, и с её другой книги тоже; ответ — как при пределе", async () => {
    const h = service();
    const second = await t.bed.book({ owner: a });
    await s.acceptWarning(second);
    await s.addBook(a, rod, second.familyId, null);
    const id = await h.send(a, { to: about(), text: TEXT });
    await h.block(b, a.familyId, true);
    await h.block(b, a.familyId, true); // повтор безвреден
    expect(await h.list(b)).toEqual([]);
    expect(await t.state(id)).toBe("rejected");
    expect(await h.blocked(b)).toEqual([a.familyId]);
    expect(await h.blocked(a)).toEqual([]);
    for (const by of [a, second]) expect(await code(h.send(by, { to: about(), text: TEXT }))).toBe("closed");
    await h.block(b, second.familyId, false); // включить можно по любой её книге
    expect(await h.blocked(b)).toEqual([]);
    expect(await code(h.send(second, { to: about(), text: TEXT }))).toBeNull();
    // отключить можно только родню из своего Рода
    const stranger = await t.bed.book();
    expect(await code(h.block(b, stranger.familyId, true))).toBe("not_found");
    expect(await code(h.block(b, b.familyId, true))).toBe("not_found");
  });

  it("ключи не ответили — ничего не записано", async () => {
    const broken = new HintService({ store: t.store, cipher: { seal: () => Promise.reject(new Error("kms")), open: async () => null }, rules: () => STRICT, now: clock.now });
    await expect(broken.send(a, { to: about(), text: TEXT })).rejects.toThrow("kms");
    expect(await service().list(b)).toEqual([]);
    expect((await s.events(b.familyId)).map((e) => e.type)).not.toContain("hint");
  });
});

describe("ротация ключа книги", () => {
  it("непринятые подсказки перешифрованы новой версией до удаления старой; испорченная строка не мешает", async () => {
    await db.deleteFrom("rods").execute();
    const t = sqlStand();
    const s = rodOf(t.bed, { clock: new Clock() });
    const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))), { cacheMs: 0 });
    const [a, b] = [await t.bed.book(), await t.bed.book()];
    await join(s, a, b);
    for (const p of b.people) await t.years(p, LONG_AGO);
    const h = new HintService({ store: t.store, cipher: familyHintCipher(keys), rules: () => ({ living: "deceased", children: "none" }) });
    const id = await h.send(a, { to: { family: b.familyId, person: b.people[0]! }, text: TEXT });
    const bad = await h.send(a, { to: { family: b.familyId, person: b.people[0]! }, text: "порча" });
    await db.updateTable("rod_hints").set({ text_enc: `e1:1:${randomBytes(40).toString("base64")}` }).where("id", "=", bad).execute();

    await keys.rotate(b.familyId);
    const store = t.store as SqlHintStore;
    expect(await store.rekey(b.familyId, 2, familyHintCipher(keys))).toBe(0);
    expect(sealedVersion((await t.raw(id))!)).toBe(2);
    await keys.dropBelow(b.familyId, 2);
    expect((await h.list(b)).map((x) => x.text)).toEqual([TEXT, null]);
    expect(await store.rekey(b.familyId, 2, familyHintCipher(keys))).toBe(0);
  });
});

describe("флаг и ответ юриста", () => {
  it("флаг выключен или негде хранить — подсказок нет", () => {
    vi.stubEnv("FLAGS_ON", "none");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("VERCEL_ENV", "");
    expect(hintService()).toBeNull();
    vi.stubEnv("FLAGS_ON", "rod_v1");
    expect(hintService()).not.toBeNull(); // локально, в памяти процесса
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ROD_LEGAL_OK", "");
    expect(hintService()).toBeNull();
    // без базы и ключей открытым текстом ничего не храним
    vi.stubEnv("ROD_LEGAL_OK", "1");
    expect(hintService()).toBeNull();
  });

  it("hintService() сам спрашивает у древа Рода, видно ли человека: нет — отказ, да — подсказка дошла", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("FLAGS_ON", "rod_v1");
    const g = globalThis as { __rodMemory?: unknown };
    const bed = memoryBed();
    g.__rodMemory = bed.store;
    try {
      const [a, b] = [await bed.book(), await bed.book()];
      await join(rodOf(bed), a, b);
      const to = { family: b.familyId, person: b.people[0]! };
      tree.shown.mockResolvedValueOnce(false);
      await expect(hintService()!.send(a, { to, text: TEXT })).rejects.toMatchObject({ code: "wrong_person" });
      tree.shown.mockResolvedValueOnce(true);
      await hintService()!.send(a, { to, text: TEXT });
      expect(tree.shown.mock.calls).toEqual([[a.familyId, to], [a.familyId, to]]);
      expect((await hintService()!.list(b)).map((h) => [h.personId, h.text])).toEqual([[to.person, TEXT]]);
    } finally {
      delete g.__rodMemory;
    }
  });
});
