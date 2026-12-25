// Р5а, только для тестов: вымышленные семьи и вступление в Род целиком — «пригласили → запрос → „Да, это наши“ → „Это он“».
// Память и Kysely (PGlite) проходят одни и те же случаи.
import { createHash, randomUUID } from "node:crypto";
import { MemoryRodStore, type RodStore } from "@/lib/db/rod/store";
import type { Db } from "@/lib/db/sql/core";
import type { InviteTokens } from "@/lib/db/rod";
import { RodService, type LineOf, type RodActor, type RodServiceDeps } from "../service";
import type { RodErrorCode } from "../state";

export interface TestBook extends RodActor {
  /** Люди древа; первый — общий предок (якорь) */
  people: string[];
  storyteller: string;
}

export interface Bed {
  store: RodStore;
  /** Книга; owner — ещё одна книга того же владельца */
  book(o?: { owner?: TestBook; people?: number }): Promise<TestBook>;
  give(book: TestBook, to: string): Promise<void>;
}

export function memoryBed(): Bed & { store: MemoryRodStore } {
  const books = new Map<string, TestBook>();
  const store = new MemoryRodStore({
    owner: (f) => books.get(f)?.accountId ?? null,
    people: (f) => books.get(f)?.people ?? [],
    storytellers: (f) => (books.has(f) ? [books.get(f)!.storyteller] : []),
  });
  return {
    store,
    book: async (o = {}) => {
      const b: TestBook = { accountId: o.owner?.accountId ?? randomUUID(), familyId: randomUUID(), people: Array.from({ length: o.people ?? 3 }, () => randomUUID() as string), storyteller: randomUUID() };
      books.set(b.familyId, b);
      return { ...b };
    },
    give: async (b, to) => void books.set(b.familyId, { ...books.get(b.familyId)!, accountId: to }),
  };
}

export function sqlBed(db: Db, store: RodStore): Bed {
  const account = async () =>
    (await db.insertInto("accounts").values({ email_hmac: createHash("sha256").update(randomUUID()).digest("hex"), email_enc: "v1.1.x.y" }).returning("id").executeTakeFirstOrThrow()).id;
  return {
    store,
    book: async (o = {}) => {
      const accountId = o.owner?.accountId ?? (await account());
      const family = (await db.insertInto("families").values({ name: "Книга Т." }).returning("id").executeTakeFirstOrThrow()).id;
      await db.insertInto("family_members").values({ family_id: family, account_id: accountId, role: "owner" }).execute();
      const n = o.people ?? 3;
      const people = n
        ? await db
            .insertInto("family_entities")
            .values(Array.from({ length: n }, () => ({ family_id: family, kind: "person", name_ru: `Человек ${randomUUID()}` })))
            .returning("id")
            .execute()
        : [];
      const st = await db.insertInto("storytellers").values({ family_id: family, name: "Рассказчик" }).returning("id").executeTakeFirstOrThrow();
      return { accountId, familyId: family, people: people.map((p) => p.id), storyteller: st.id };
    },
    give: async (b, to) => void (await db.updateTable("family_members").set({ account_id: to }).where("family_id", "=", b.familyId).where("role", "=", "owner").execute()),
  };
}

export const testTokens: InviteTokens = {
  of: (id) => createHash("sha256").update(`t:${id}`).digest("hex"),
  hash: (t) => (/^[0-9a-f]{64}$/.test(t) ? createHash("sha256").update(`h:${t}`).digest("hex") : null),
  created: async () => undefined,
};

export class Clock {
  /** Шаг вперёд при каждом вопросе «который час»: порядок событий и вступлений однозначен */
  constructor(public at = Date.parse("2027-01-10T09:00:00Z")) {}
  now = () => new Date((this.at += 1000));
  days(n: number) {
    this.at += n * 86_400_000;
  }
}

export function rodOf(bed: Bed, o: { lineOf?: LineOf; clock?: Clock; limits?: Partial<RodServiceDeps["limits"]>; open?: RodServiceDeps["open"] } = {}): RodService {
  return new RodService({
    store: bed.store,
    tokens: testTokens,
    limits: { families: 12, books: 36, viewPeople: 600, totalPeople: 4000, ...o.limits },
    lineOf: o.lineOf,
    open: o.open,
    now: (o.clock ?? new Clock()).now,
  });
}

/** guest вступает в Род по приглашению host. Возвращает id Рода. anchor: false — «Позже» (случай 10). */
export async function join(s: RodService, host: TestBook, guest: TestBook, o: { rod?: string; separate?: boolean; anchor?: boolean; secondOk?: boolean } = {}): Promise<string> {
  await s.acceptWarning(host);
  await s.acceptWarning(guest);
  const before = new Set((await s.forBook(guest.familyId)).map((r) => r.rodId));
  const { token } = await s.invite(host, { anchor: host.people[0]!, rod: o.rod, separate: o.separate });
  await s.request(guest, token, { secondOk: o.secondOk });
  await s.confirm(host, guest.familyId, { secondOk: o.secondOk, rod: o.rod });
  const rod = (await s.forBook(guest.familyId)).map((r) => r.rodId).find((r) => !before.has(r))!;
  if (o.anchor !== false) await s.attachAnchor(guest, rod, guest.people[0]!);
  return rod;
}

/** Книги Рода глазами книги */
export async function booksIn(s: RodService, b: TestBook, rod?: string): Promise<string[]> {
  return (await s.forBook(b.familyId)).filter((r) => !rod || r.rodId === rod).flatMap((r) => r.members.map((m) => m.family_id)).sort();
}
export const idsOf = (...b: TestBook[]) => b.map((x) => x.familyId).sort();

/** Код отказа или null */
export async function refusal(p: Promise<unknown>): Promise<RodErrorCode | null> {
  try {
    await p;
    return null;
  } catch (e) {
    if (e instanceof Error && "code" in e) return e.code as RodErrorCode;
    throw e;
  }
}
