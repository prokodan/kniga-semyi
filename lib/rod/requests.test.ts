// Р5е (docs/v3/ROD.md §10.5): «уберите меня» — на памяти и на Kysely (PGlite). Кого показывают, здесь решает тест; настоящее древо —
// lib/tree/rod-requests.test.ts. Письма — MemoryMailer не нужен: собираем виды.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { memoryAccessLog } from "@/lib/db/access-log";
import { MemoryRequestStore, SqlRequestStore, type RequestStore } from "@/lib/db/rod/requests";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MailError } from "@/lib/mail/port";
import { runPersonRequests, type PersonRequestMailDeps } from "@/lib/mail/rod/requests";
import { PERSON_REQUEST } from "./limits";
import { PersonRequestService } from "./requests";
import type { RodService } from "./service";
import { join, memoryBed, rodOf, sqlBed, type Bed, type TestBook } from "./testing/bed";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => void (await pg.close()));

const HOUR = 3600_000;
const DAY = 24 * HOUR;

interface Stand {
  bed: Bed;
  store: RequestStore;
  remove(person: string): Promise<void>;
  log(family: string): Promise<{ actor_kind: string; actor_id: string; action: string; resource: string | null; reason_code: string | null }[]>;
}
const memory = (): Stand => {
  const bed = memoryBed();
  return {
    bed,
    store: new MemoryRequestStore(bed.store),
    remove: async (p) => {
      for (const r of bed.store.requests) if (r.person_id === p) r.person_id = null;
    },
    log: async (f) => memoryAccessLog().filter((r) => r.family_id === f),
  };
};
const sql = (): Stand => ({
  bed: sqlBed(db, new SqlRodStore(db)),
  store: new SqlRequestStore(db),
  remove: async (p) => void (await db.deleteFrom("family_entities").where("id", "=", p).execute()),
  log: async (f) => (await db.selectFrom("access_log").selectAll().where("family_id", "=", f).orderBy("id").execute()) as never,
});

describe.each([["память", memory], ["Kysely (PGlite)", sql]] as const)("«уберите меня»: %s", (name, make) => {
  let t: Stand;
  let rods: RodService;
  let s: PersonRequestService;
  let at: number;
  let a: TestBook;
  let b: TestBook;
  let shown: Set<string>;
  let sent: string[];
  let fail: MailError | null;
  let rod: string;

  const now = () => new Date(at);
  beforeEach(async () => {
    t = make();
    rods = rodOf(t.bed);
    at = Date.parse("2027-02-01T07:00:00Z"); // полдень в Алматы
    [a, b] = [await t.bed.book(), await t.bed.book()];
    rod = await join(rods, a, b);
    shown = new Set([...a.people, ...b.people]);
    sent = [];
    fail = null;
    s = new PersonRequestService({
      store: t.store,
      shown: async (_v, to) => shown.has(to.person),
      together: async (x, y) => (await rods.forBook(x)).some((r) => r.me.state === "active" && r.members.some((m) => m.family_id === y && m.state === "active")),
      now,
    });
  });
  const ask = (p = b.people[1]!) => s.ask(a.familyId, { family: b.familyId, person: p });
  const mail = (o: Partial<PersonRequestMailDeps> = {}) =>
    runPersonRequests(
      {
        store: t.store,
        service: s,
        recipient: async (f) => `${f}@example.com`,
        send: async (_t, to, p) => {
          if (fail) throw fail;
          if (to === `${b.familyId}@example.com`) sent.push((p as { kind: string }).kind);
        },
        url: () => "https://example.kz/login",
        now,
        log: () => undefined,
        ...o,
      },
      { maxSend: 100, readLimit: 1000, deadline: Date.now() + 60_000 },
    );
  const codes = async () => (await t.log(b.familyId)).map((r) => r.reason_code);

  it("скрыт сразу, просьбу видит только владелец этой книги; в ней нет ни кто просил, ни откуда", async () => {
    expect(await ask()).toBeUndefined();
    expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
    const list = await s.list(b);
    expect(list).toEqual([{ id: expect.any(String), personId: b.people[1], step: "answer", at: now().toISOString(), dueAt: new Date(at + 7 * DAY).toISOString() }]);
    expect(await s.list(a)).toEqual([]);
    await expect(s.list({ familyId: b.familyId, accountId: a.accountId })).rejects.toMatchObject({ code: "not_owner" });
    await expect(s.decide({ familyId: b.familyId, accountId: a.accountId }, list[0]!.id, "hide")).rejects.toMatchObject({ code: "not_owner" });
    await expect(s.decide(a, list[0]!.id, "hide")).rejects.toMatchObject({ code: "not_found" });
    expect(JSON.stringify([await t.store.ofBook(b.familyId), await t.log(b.familyId)])).not.toMatch(new RegExp([a.familyId, a.accountId, rod].join("|")));
  });

  it("о том, кого не показывают, просьбы нет, а ответ тот же", async () => {
    shown.delete(b.people[2]!);
    const stranger = await t.bed.book();
    shown.add(stranger.people[0]!);
    const answers = [];
    for (const to of [
      { family: b.familyId, person: b.people[2]! }, // скрытый, живой без согласия, ребёнок
      { family: b.familyId, person: randomUUID() }, // нет такого
      { family: b.familyId, person: a.people[0]! }, // человек другой книги
      { family: stranger.familyId, person: stranger.people[0]! }, // книга не из этого Рода
      { family: randomUUID(), person: randomUUID() },
      { family: a.familyId, person: a.people[0]! }, // своя книга
      { family: b.familyId, person: b.people[1]! }, // показан
    ])
      answers.push(await s.ask(a.familyId, to));
    expect(new Set(answers)).toEqual(new Set([undefined]));
    expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
    expect(await t.store.ofBook(b.familyId)).toHaveLength(1);
    for (const f of [a, stranger]) expect([await t.store.ofBook(f.familyId), await rods.hidden(f.familyId)]).toEqual([[], []]);
  });

  it("повторная и одновременная просьба — одна строка, одно письмо, одна запись в журнале", async () => {
    await Promise.all([ask(), ask()]);
    await ask();
    expect(await t.store.ofBook(b.familyId)).toHaveLength(1);
    await mail();
    await mail();
    expect(sent).toEqual(["person_request"]);
    expect(await codes()).toEqual(["created"]);
  });

  it("пока просьба не закрыта, владелец человека родне не вернёт; закрыли — может, и новая просьба снова скрывает", async () => {
    await ask();
    const [r] = await s.list(b);
    const back = () => rods.setHidden(b, b.people[1]!, false);
    await expect(back()).rejects.toMatchObject({ code: "asked_away" });
    await expect(rods.preview((x) => x.setHidden(b, b.people[1]!, false))).rejects.toMatchObject({ code: "asked_away" });
    await s.decide(b, r!.id, "hide");
    await expect(back()).rejects.toMatchObject({ code: "asked_away" });
    await s.operator(r!.id, b.familyId, "answered", { actor_id: "admin:x", ip_hash: "h" });
    await expect(back()).rejects.toMatchObject({ code: "asked_away" });
    await s.operator(r!.id, b.familyId, "closed", { actor_id: "admin:x", ip_hash: "h" });
    await back();
    expect(await rods.hidden(b.familyId)).toEqual([]);
    expect(await s.list(b)).toEqual([]);
    await ask();
    expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
    expect(await t.store.ofBook(b.familyId)).toHaveLength(2);
    // остальных это не касается
    await rods.setHidden(b, b.people[0]!, true);
    await rods.setHidden(b, b.people[0]!, false);
  });

  it("ответы владельца: скрыть, связаться, удалил; «удалил», а человек на месте — не верим", async () => {
    await ask();
    const id = (await s.list(b))[0]!.id;
    await expect(s.decide(b, id, "removed")).rejects.toMatchObject({ code: "still_there" });
    await s.decide(b, id, "contact");
    expect((await s.list(b))[0]).toMatchObject({ step: "ours" });
    await s.decide(b, id, "hide");
    await s.decide(b, id, "hide");
    await t.remove(b.people[1]!);
    await s.decide(b, id, "removed");
    await expect(s.decide(b, id, "contact")).rejects.toMatchObject({ code: "done" });
    expect(await codes()).toEqual(["created", "operator", "hidden", "removed"]);
    await mail();
    expect(sent).toEqual([]); // ответил раньше письма — писать не о чем
  });

  it("неделя: письмо сразу, одно напоминание на пятый день и не ночью, потом — оператору", async () => {
    await ask();
    await mail();
    at += 4 * DAY + 23 * HOUR;
    await mail();
    expect(sent).toEqual(["person_request"]);
    at += 13 * HOUR; // пять дней прошло, но в Алматы час ночи
    await mail();
    expect(sent).toHaveLength(1);
    at += 10 * HOUR;
    await mail();
    await mail();
    expect(sent).toEqual(["person_request", "person_request_reminder"]);
    at = Date.parse("2027-02-08T06:59:00Z");
    expect((await mail()).overdue).toBe(0);
    at += 2 * 60_000;
    await mail();
    await mail();
    expect(sent).toHaveLength(2);
    expect((await t.store.ofBook(b.familyId))[0]).toMatchObject({ state: "operator", decided_at: null });
    expect(await codes()).toEqual(["created", "overdue"]);
    expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
    // владелец всё-таки ответил
    await s.decide(b, (await s.list(b))[0]!.id, "hide");
    expect((await t.store.ofBook(b.familyId))[0]!.state).toBe("hidden");
  });

  it("почта подвела — письмо уйдёт потом, напоминание не придёт следом; адреса нет — срок всё равно идёт", async () => {
    await ask();
    fail = new MailError("temporary");
    await mail();
    expect((await t.store.ofBook(b.familyId))[0]!.notified_at).toBeNull();
    fail = null;
    at += 5 * DAY + HOUR;
    await mail({ recipient: async () => null });
    expect(sent).toEqual([]);
    await mail();
    await mail();
    expect(sent).toEqual(["person_request"]);
    at += DAY;
    await mail();
    expect(sent).toEqual(["person_request", "person_request_reminder"]);
  });

  it("словарь имён удаляет запись-двойника — скрытие и просьба переходят к оставшейся", async () => {
    await ask();
    await t.store.change(b.familyId, (x) => x.carry(b.familyId, b.people[1]!, b.people[2]!));
    await t.store.change(b.familyId, (x) => x.carry(b.familyId, b.people[0]!, b.people[1]!)); // не скрыт — нечего переносить
    await t.remove(b.people[1]!);
    expect(await rods.hidden(b.familyId)).toContain(b.people[2]);
    expect(await rods.hidden(b.familyId)).not.toContain(b.people[0]);
    expect(await s.list(b)).toMatchObject([{ personId: b.people[2], step: "answer" }]);
    await expect(rods.setHidden(b, b.people[2]!, false)).rejects.toMatchObject({ code: "asked_away" });
  });

  it("человека в книге больше нет — просьба у оператора: сама «удалён» не ставится", async () => {
    await ask();
    await t.remove(b.people[1]!);
    await mail();
    expect((await t.store.ofBook(b.familyId))[0]).toMatchObject({ state: "operator", person_id: null });
    expect(await codes()).toEqual(["created", "person_gone"]);
    expect(await s.list(b)).toMatchObject([{ personId: null, step: "ours" }]);
  });

  it("слишком много просьб за сутки — «попробуйте завтра» одинаково про любого; завтра снова можно", async () => {
    const big = await t.bed.book({ people: PERSON_REQUEST.perBookDay + 2 });
    await join(rods, a, big, { rod });
    for (const p of big.people) shown.add(p);
    const go = (p: string) => s.ask(a.familyId, { family: big.familyId, person: p });
    for (const p of big.people.slice(0, PERSON_REQUEST.perBookDay)) await go(p);
    for (const p of [big.people.at(-1)!, big.people[0]!, randomUUID()]) await expect(go(p)).rejects.toMatchObject({ code: "later" });
    expect(await rods.hidden(big.familyId)).toHaveLength(PERSON_REQUEST.perBookDay);
    await ask(); // другой книге не мешает
    at += DAY + HOUR;
    await go(big.people.at(-1)!);
    expect(await rods.hidden(big.familyId)).toHaveLength(PERSON_REQUEST.perBookDay + 1);
  });

  it("предел — 3 просьбы к книге за сутки, и когда их шлют разом (#1798)", async () => {
    expect(PERSON_REQUEST.perBookDay).toBe(3);
    const big = await t.bed.book({ people: 6 });
    await join(rods, a, big, { rod });
    for (const p of big.people) shown.add(p);
    const all = await Promise.allSettled(big.people.map((p) => s.ask(a.familyId, { family: big.familyId, person: p })));
    expect(all.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    expect(await rods.hidden(big.familyId)).toHaveLength(3);
    expect(await t.store.ofBook(big.familyId)).toHaveLength(3);
  });

  it("после выхода из Рода просить не о ком, а прежняя просьба и скрытие остаются", async () => {
    await ask();
    await rods.leave(a, rod);
    await ask(b.people[2]!);
    expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
    expect(await s.list(b)).toHaveLength(1);
  });

  it("журнал: только коды и id просьбы", async () => {
    await ask();
    const id = (await s.list(b))[0]!.id;
    await s.decide(b, id, "contact");
    await s.operator(id, b.familyId, "answered", { actor_id: "admin:0123", ip_hash: "h" });
    await expect(s.operator(id, b.familyId, "answered", { actor_id: "admin:0123", ip_hash: "h" })).rejects.toMatchObject({ code: "done" });
    await expect(s.operator(id, a.familyId, "closed", { actor_id: "admin:0123", ip_hash: "h" })).rejects.toMatchObject({ code: "not_found" });
    await s.operator(id, b.familyId, "closed", { actor_id: "admin:0123", ip_hash: "h" });
    const rows = await t.log(b.familyId);
    expect(rows.map((r) => [r.actor_kind, r.actor_id, r.action, r.resource, r.reason_code])).toEqual([
      ["system", "rod", "person_request", `person_request:${id}`, "created"],
      ["family", b.accountId, "person_request", `person_request:${id}`, "operator"],
      ["operator", "admin:0123", "person_request", `person_request:${id}`, "answered"],
      ["operator", "admin:0123", "person_request", `person_request:${id}`, "closed"],
    ]);
    expect(JSON.stringify(rows)).not.toContain(b.people[1]);
    expect((await s.forOperator(500)).some((r) => r.id === id)).toBe(false);
  });

  if (name !== "память") {
    it("книгу переносят в другой регион — «позже» про любого, а старую копию никто не ведёт", async () => {
      await ask();
      await db.updateTable("families").set({ write_locked_at: now().toISOString() }).where("id", "=", b.familyId).execute();
      for (const p of [b.people[2]!, randomUUID()]) await expect(ask(p)).rejects.toMatchObject({ code: "later" });
      at += 8 * DAY;
      await mail();
      expect(sent).toEqual([]);
      expect((await t.store.ofBook(b.familyId))[0]!.state).toBe("open");
      expect((await s.forOperator(500)).some((r) => r.family_id === b.familyId)).toBe(false);
    });

    it("просят о склеенной записи — скрыта главная, вторая просьба о ней же не заводится", async () => {
      await db.updateTable("family_entities").set({ same_as: b.people[1]! }).where("id", "=", b.people[2]!).execute();
      await ask(b.people[2]!);
      await ask(b.people[1]!);
      expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
      expect(await t.store.ofBook(b.familyId)).toHaveLength(1);
    });

    it("после просьбы запись склеили с другой — скрыт весь человек; закрыли просьбу — владелец показывает его одним нажатием", async () => {
      await ask(b.people[2]!);
      await db.updateTable("family_entities").set({ same_as: b.people[1]! }).where("id", "=", b.people[2]!).execute();
      expect(await rods.hidden(b.familyId)).toEqual([b.people[1]]);
      await ask(b.people[1]!); // тот же человек — вторая просьба не нужна
      expect(await t.store.ofBook(b.familyId)).toHaveLength(1);
      await expect(rods.setHidden(b, b.people[1]!, false)).rejects.toMatchObject({ code: "asked_away" });
      const id = (await s.list(b))[0]!.id;
      await s.operator(id, b.familyId, "closed", { actor_id: "admin:x", ip_hash: null });
      await rods.setHidden(b, b.people[1]!, false);
      expect(await rods.hidden(b.familyId)).toEqual([]);
    });

    it("журнал не записался — нет ни просьбы, ни скрытия", async () => {
      await pg.exec("alter table access_log rename to access_log_x");
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      await expect(ask()).rejects.toThrow("access_log");
      await pg.exec("alter table access_log_x rename to access_log");
      expect([await t.store.ofBook(b.familyId), await rods.hidden(b.familyId)]).toEqual([[], []]);
    });
  }
});
