// Р5а (docs/v3/ROD.md §7, §8): случаи 3, 10–12, 14, 15 как тесты состояний, пределы и отказы — одни и те же на памяти и на Kysely (PGlite,
// все миграции). Что видно родне (имена, годы, дети) — lib/rod/rules.test.ts; порядок шагов и случайные цепочки — lib/rod/state.test.ts.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SqlLinkStore } from "@/lib/db/links/sql";
import { pairOf } from "@/lib/db/links/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { ROD_TEXT_VERSIONS } from "@/lib/rod/rules";
import type { RodService } from "@/lib/rod/service";
import { booksIn, Clock, idsOf, join, memoryBed, refusal, rodOf, sqlBed, type Bed, type TestBook } from "@/lib/rod/testing/bed";
import { SqlRodStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

/** События книги, старые первыми: «тип» или «тип:люди» */
const told = async (s: RodService, b: TestBook) => (await s.events(b.familyId)).reverse().map((e) => (e.people === null ? e.type : `${e.type}:${e.people}`));

describe.each([
  ["память", () => memoryBed() as Bed],
  ["Kysely (PGlite)", () => sqlBed(db, new SqlRodStore(db))],
])("Род: %s", (name, make) => {
  let bed: Bed;
  let clock: Clock;
  let s: RodService;
  beforeEach(async () => {
    if (name !== "память") await db.deleteFrom("rods").execute();
    bed = make();
    clock = new Clock();
    s = rodOf(bed, { clock });
  });

  describe("приглашение и запрос (§8.1–8.3)", () => {
    it("до «Да, это наши» никто ничего не видит; после — обе книги в одном Роде, общий предок связан", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      await s.acceptWarning(a);
      await s.acceptWarning(b);
      const { token } = await s.invite(a, { anchor: a.people[0]! });
      expect(await s.inviteActive(token)).toBe(true);
      await s.request(b, token);

      expect([await s.forBook(a.familyId), await s.forBook(b.familyId)]).toEqual([[], []]);
      expect(await s.requests(a)).toMatchObject([{ familyId: b.familyId, anchorPerson: a.people[0] }]);
      expect(await s.waiting(b.familyId)).toEqual([{ at: expect.any(String) }]);
      expect(await s.requests(b)).toEqual([]);

      await s.confirm(a, b.familyId);
      const [rod] = await s.forBook(b.familyId);
      expect(await s.anchorAsked(b, rod!.rodId)).toEqual({ family: a.familyId, person: a.people[0] });
      await s.attachAnchor(b, rod!.rodId, b.people[0]!);
      const [view] = await s.forBook(a.familyId);
      expect(view!.members.map((m) => [m.family_id, m.state, m.mode, m.sponsor_family, m.anchors])).toEqual(
        expect.arrayContaining([
          [a.familyId, "active", "all", a.familyId, [a.people[0]]],
          [b.familyId, "active", "all", a.familyId, [b.people[0]]],
        ]),
      );
      expect(view!.links.map((l) => [l.origin, l.state])).toEqual([["anchor", "active"]]);
      expect(await told(s, a)).toEqual(["requested"]);
      expect(await told(s, b)).toEqual(["confirmed"]);
      expect(await s.waiting(b.familyId)).toEqual([]);
    });

    it("одна ссылка — одна семья; отозвана или прошло 14 дней — не действует", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      for (const x of [a, b, c]) await s.acceptWarning(x);
      const one = await s.invite(a, { anchor: a.people[0]! });
      await s.request(b, one.token);
      expect(await s.inviteActive(one.token)).toBe(false);
      expect(await refusal(s.request(c, one.token))).toBe("expired");

      const two = await s.invite(a, { anchor: a.people[0]! });
      expect((await s.invites(a)).map((v) => v.token)).toEqual([two.token]);
      await s.revokeInvite(a, two.id);
      expect(await s.inviteActive(two.token)).toBe(false);
      expect(await refusal(s.request(c, two.token))).toBe("expired");

      const three = await s.invite(a, { anchor: a.people[0]! });
      clock.days(14);
      expect(await s.inviteActive(three.token)).toBe(false);
      expect(await refusal(s.request(c, three.token))).toBe("expired");
      for (const junk of ["", "x", "0".repeat(64)]) expect(await s.inviteActive(junk)).toBe(false);
    });

    it("запрос гаснет через 14 дней, обе стороны узнают; «Не знаю этих людей» — тоже без следа в Роде", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      for (const x of [a, b, c]) await s.acceptWarning(x);
      await s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token);
      expect(await s.expire()).toBe(0);
      clock.days(14);
      expect(await refusal(s.confirm(a, b.familyId))).toBe("expired");
      expect(await s.requests(a)).toEqual([]);
      expect(await s.expire()).toBe(1);
      expect(await s.expire()).toBe(0);
      expect([await told(s, a), await told(s, b)]).toEqual([["requested", "expired"], ["expired"]]);

      await s.request(c, (await s.invite(a, { anchor: a.people[0]! })).token);
      await s.decline(a, c.familyId);
      expect(await told(s, c)).toEqual(["declined"]);
      expect(await refusal(s.confirm(a, c.familyId))).toBe("not_found");
      expect(await s.forBook(c.familyId)).toEqual([]);
    });

    it("отказы: чужой аккаунт, своя книга, человек не из этой книги, без предупреждения, второй раз", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const mine = await bed.book({ owner: a });
      expect(await refusal(s.invite(a, { anchor: a.people[0]! }))).toBe("warning");
      expect(await refusal(s.acceptWarning({ ...a, accountId: b.accountId }))).toBe("not_owner");
      for (const x of [a, b, mine]) await s.acceptWarning(x);
      expect(await refusal(s.invite({ ...a, accountId: b.accountId }, { anchor: a.people[0]! }))).toBe("not_owner");
      expect(await refusal(s.invite(a, { anchor: b.people[0]! }))).toBe("wrong_person");
      const { token } = await s.invite(a, { anchor: a.people[0]! });
      expect(await refusal(s.request(mine, token))).toBe("own_book");
      await s.request(b, token);
      expect(await refusal(s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token))).toBe("already");
      expect(await refusal(s.confirm(b, b.familyId))).toBe("not_found"); // сам себя не подтвердит
      await s.confirm(a, b.familyId);
      expect(await refusal(s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token))).toBe("already");
    });

    it("предупреждение — с версией: приняли прежний текст — просим снова", async () => {
      const a = await bed.book();
      await bed.store.addConsent({ family_id: a.familyId, person_id: null, kind: "warning", text_version: "старая", account_id: a.accountId });
      expect(await s.warned(a.familyId)).toBe(false);
      await s.acceptWarning(a);
      await s.acceptWarning(a);
      expect(await s.warned(a.familyId)).toBe(true);
      expect((await bed.store.consents([a.familyId])).map((c) => c.text_version).sort()).toEqual([ROD_TEXT_VERSIONS.warning, "старая"].sort());
    });
  });

  it("случай 3: три книги одного владельца — входит одна; вторую владелец добавляет сам, третьей Роду не видно", async () => {
    const [a, b1] = [await bed.book(), await bed.book()];
    const [b2, b3] = [await bed.book({ owner: b1 }), await bed.book({ owner: b1 })];
    const rod = await join(s, a, b1);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b1));
    expect(await refusal(s.addBook(b1, rod, b2.familyId, null))).toBe("warning");
    await s.acceptWarning(b2);
    expect(await refusal(s.addBook(a, rod, b2.familyId, null))).toBe("not_owner");
    await s.addBook(b1, rod, b2.familyId, { person: b2.people[0]!, to: { family: b1.familyId, person: b1.people[0]! } });
    expect(await booksIn(s, a)).toEqual(idsOf(a, b1, b2));
    expect(await s.forBook(b3.familyId)).toEqual([]);
    // поручитель у семьи один, и о новой книге узнаёт не хозяин, а другая семья
    expect((await s.forBook(a.familyId))[0]!.members.find((m) => m.family_id === b2.familyId)!.sponsor_family).toBe(a.familyId);
    expect(await told(s, a)).toEqual(["requested", "joined"]);
    expect(await told(s, b1)).toEqual(["confirmed"]);
    // вышла одна книга — вторая остаётся в Роде
    await s.leave(b1, rod);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b2));
  });

  it("случай 10: вступили без древа — Род виден, якоря нет; «Кто он вашему рассказчику?» хранит только id и слово, после выхода исчезает", async () => {
    const [a, b, c] = [await bed.book(), await bed.book({ people: 0 }), await bed.book()];
    const rod = await join(s, a, b, { anchor: false });
    await join(s, a, c);
    expect(await booksIn(s, b)).toEqual(idsOf(a, b, c));
    expect((await s.forBook(b.familyId))[0]!.members.find((m) => m.family_id === b.familyId)!.anchors).toEqual([]);
    const to = { family: a.familyId, person: a.people[0]! };
    expect(await refusal(s.setKin(b, rod, a.storyteller, to, "дед"))).toBe("wrong_person");
    expect(await refusal(s.setKin(b, rod, b.storyteller, { family: a.familyId, person: c.people[0]! }, "дед"))).toBe("wrong_person");
    expect(await refusal(s.setKin(b, rod, b.storyteller, to, " "))).toBe("wrong_person");
    await s.setKin(b, rod, b.storyteller, to, "дед");
    await s.setKin(b, rod, b.storyteller, to, "отец"); // передумал: одна запись
    expect((await s.forBook(a.familyId))[0]!.claims.map((x) => [x.storyteller_id, x.target_person, x.kin])).toEqual([[b.storyteller, a.people[0], "отец"]]);
    await s.leave(b, rod);
    expect((await s.forBook(a.familyId))[0]!.claims).toEqual([]);
    expect(await booksIn(s, a)).toEqual(idsOf(a, c));
  });

  it("случай 11: третья семья входит в тот же Род, каждая семья узнаёт один раз; «Отдельный Род» — новый", async () => {
    const [a, b, c, d] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
    const a2 = await bed.book({ owner: a });
    const rod = await join(s, a, b);
    await s.acceptWarning(a2);
    await s.addBook(a, rod, a2.familyId, { person: a2.people[0]!, to: { family: a.familyId, person: a.people[0]! } });
    expect(await join(s, b, c)).toBe(rod);
    expect(await booksIn(s, a)).toEqual(idsOf(a, a2, b, c));
    expect([...(await told(s, a)), ...(await told(s, a2))].filter((t) => t === "joined")).toHaveLength(1);
    expect((await told(s, b)).filter((t) => t === "joined")).toHaveLength(1); // об a2; о c он знает — сам подтвердил

    const second = await join(s, b, d, { separate: true, secondOk: true });
    expect(second).not.toBe(rod);
    expect(await booksIn(s, d)).toEqual(idsOf(b, d));
    expect((await s.forBook(b.familyId)).map((r) => r.me.mode)).toEqual(["anchor_line", "anchor_line"]);
    expect(await booksIn(s, a)).toEqual(idsOf(a, a2, b, c)); // прежний Род о d не знает
    const about = (await s.events(a.familyId)).map((e) => e.about_family);
    expect(about).not.toContain(d.familyId);
  });

  describe("случай 12: части без общей скрепки — отдельные Роды", () => {
    it("ушла семья-мост: по Роду с каждой стороны, счётчик скидок — у обоих, книги не тронуты", async () => {
      const [a, m, b, a1, b1] = [await bed.book(), await bed.book(), await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, a1);
      await join(s, a, m);
      await join(s, m, b);
      await join(s, b, b1);
      await discount(bed, rod);
      await s.leave(m, rod);
      expect(await booksIn(s, a)).toEqual(idsOf(a, a1));
      expect(await booksIn(s, b)).toEqual(idsOf(b, b1));
      expect(await s.forBook(m.familyId)).toEqual([]);
      expect((await s.forBook(a.familyId))[0]!.rodId).toBe(rod); // прежний Род — у старейшей части
      const other = (await s.forBook(b.familyId))[0]!;
      expect(other.rodId).not.toBe(rod);
      expect(await discounts(bed, other.rodId)).toBe(1);
      expect(await discounts(bed, rod)).toBe(1);
      expect(other.me.mode).toBe("all"); // раскол показ не меняет
      for (const x of [a1, b, b1]) expect(await told(s, x)).toEqual(expect.arrayContaining(["left", "split"]));
      // после раскола Роды живут отдельно
      const n = await bed.book();
      await join(s, b1, n);
      expect(await booksIn(s, a)).toEqual(idsOf(a, a1));
      expect(await booksIn(s, b)).toEqual(idsOf(b, b1, n));
    });

    it("осталась одна семья — Рода нет, и новое приглашение собирает его заново", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await s.leave(b, rod);
      expect([await s.forBook(a.familyId), await s.forBook(b.familyId)]).toEqual([[], []]);
      await join(s, a, c);
      expect(await booksIn(s, a)).toEqual(idsOf(a, c));
    });

    it("семья без единой скрепки держится за Род: её поручитель ушёл — им становится старейшая семья", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book({ people: 0 })];
      const rod = await join(s, a, b);
      await join(s, b, c, { anchor: false });
      await s.leave(b, rod);
      expect(await booksIn(s, c)).toEqual(idsOf(a, c));
      expect((await s.forBook(c.familyId))[0]!.me.sponsor_family).toBe(a.familyId);
      expect(await told(s, a)).toContain("sponsor");
    });
  });

  describe("случай 14: А исключила Б, В связана с обеими", () => {
    it("два Рода: «А и В», «Б и В»; А и Б друг друга не видят и через В — тоже", async () => {
      const [a, b, v] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await join(s, a, v);
      await s.proposeLink(v, rod, v.people[1]!, { family: b.familyId, person: b.people[1]! });
      const [link] = (await s.forBook(b.familyId))[0]!.links.filter((l) => l.state === "pending");
      expect(await refusal(s.confirmLink(v, link!.id))).toBe("not_found"); // сам за другую семью не подтвердит
      await s.confirmLink(b, link!.id);
      await discount(bed, rod);

      for (const x of [v, b]) expect(await refusal(s.exclude(x, rod, x === v ? b.familyId : a.familyId))).toBe("not_sponsor");
      await s.exclude(a, rod, b.familyId);

      expect(await booksIn(s, a)).toEqual(idsOf(a, v));
      expect(await booksIn(s, b)).toEqual(idsOf(b, v));
      const vs = await s.forBook(v.familyId);
      expect(vs.map((r) => r.me.mode)).toEqual(["anchor_line", "anchor_line"]);
      const own = (r: (typeof vs)[number]) => (({ anchors, joined }) => ({ anchors, joined }))(r.members.find((m) => m.family_id === v.familyId)!);
      expect(own(vs.find((r) => r.rodId === rod)!)).toEqual({ anchors: [v.people[0]], joined: [] });
      // предка в новом Роде никто не называл: обычная скрепка им сама не становится (#1807)
      expect(own(vs.find((r) => r.rodId !== rod)!)).toEqual({ anchors: [], joined: [v.people[1]] });
      const seen = (r: (typeof vs)[number]) => r.links.flatMap((l) => [l.family_a, l.family_b]);
      expect(seen(vs.find((r) => r.rodId === rod)!)).not.toContain(b.familyId);
      expect(seen(vs.find((r) => r.rodId !== rod)!)).not.toContain(a.familyId);
      expect(await discounts(bed, vs.find((r) => r.rodId !== rod)!.rodId)).toBe(1);
      expect(await told(s, b)).toContain("excluded");
      expect(await told(s, v)).toContain("two_rods");
      // «всё древо» в двух Родах не включить; вышла из одного — режим сам не вернулся, включает владелец
      expect(await refusal(s.setMode(v, rod, "all"))).toBe("two_rods");
      await s.leave(v, vs.find((r) => r.rodId !== rod)!.rodId);
      expect((await s.forBook(v.familyId)).map((r) => r.me.mode)).toEqual(["anchor_line"]);
      expect(await s.forBook(b.familyId)).toEqual([]);
      await s.setMode(v, rod, "all");
      expect((await s.forBook(v.familyId)).map((r) => r.me.mode)).toEqual(["all"]);
    });

    it("исключённая уходит со своими; без моста никто не попадает в два Рода", async () => {
      const [a, b, c, d] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
      const b2 = await bed.book({ owner: b });
      const rod = await join(s, a, b);
      await s.acceptWarning(b2);
      await s.addBook(b, rod, b2.familyId, { person: b2.people[0]!, to: { family: b.familyId, person: b.people[0]! } });
      await join(s, b, c);
      await join(s, a, d);
      await s.exclude(a, rod, b2.familyId); // исключают семью: уходят обе её книги
      expect(await booksIn(s, a)).toEqual(idsOf(a, d));
      expect(await booksIn(s, c)).toEqual(idsOf(b, b2, c));
      expect((await s.forBook(c.familyId))[0]!.me.mode).toBe("all");
    });

    it("одну семью без связей исключили — остальной Род цел; поручитель ушёл — исключать может следующий", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await join(s, b, c);
      await s.proposeLink(c, rod, c.people[1]!, { family: a.familyId, person: a.people[1]! });
      await s.confirmLink(a, (await s.forBook(a.familyId))[0]!.links.find((l) => l.state === "pending")!.id);
      expect(await refusal(s.exclude(a, rod, c.familyId))).toBe("not_sponsor");
      await s.leave(b, rod);
      expect((await s.forBook(c.familyId))[0]!.me.sponsor_family).toBe(a.familyId);
      await s.exclude(a, rod, c.familyId);
      expect([await s.forBook(a.familyId), await s.forBook(c.familyId)]).toEqual([[], []]);
    });
  });

  describe("случай 15: второй Род", () => {
    it("без согласия — отказ; с согласием первый Род видит только линию предка, узнаёт число и не узнаёт причину", async () => {
      const [a, b, x] = [await bed.book(), await bed.book({ people: 6 }), await bed.book()];
      const lineOf = async (family: string, anchors: readonly string[]) => (family === b.familyId ? { inside: new Set([...anchors, b.people[1]!]), outside: 4 } : null);
      s = rodOf(bed, { clock, lineOf });
      const rod = await join(s, a, b);
      // скрепки внутри линии и вне её; ещё одна ждёт ответа
      for (const [mine, his] of [
        [1, 1],
        [2, 2],
      ] as const) {
        await s.proposeLink(b, rod, b.people[mine]!, { family: a.familyId, person: a.people[his]! });
        await s.confirmLink(a, (await s.forBook(a.familyId))[0]!.links.find((l) => l.state === "pending")!.id);
      }
      await s.proposeLink(a, rod, a.people[1]!, { family: b.familyId, person: b.people[3]! });

      await s.acceptWarning(x);
      const { token } = await s.invite(x, { anchor: x.people[0]! });
      expect(await refusal(s.request(b, token))).toBe("second_rod");
      await s.request(b, token, { secondOk: true });
      expect((await s.forBook(b.familyId)).map((r) => r.me.mode)).toEqual(["all"]); // до подтверждения ничего не меняется
      await s.confirm(x, b.familyId);

      const both = await s.forBook(b.familyId);
      expect(both.map((r) => r.me.mode)).toEqual(["anchor_line", "anchor_line"]);
      const first = both.find((r) => r.rodId === rod)!;
      const stateOf = (person: string) => first.links.find((l) => l.person_a === person || l.person_b === person)?.state ?? null;
      expect([0, 1, 2, 3].map((i) => stateOf(b.people[i]!))).toEqual(["active", "active", "paused", null]);
      expect((await told(s, a)).at(-1)).toBe("line_only:4");
      const [last] = await s.events(a.familyId, 1);
      expect([last!.rod_id, last!.about_family]).toEqual([rod, b.familyId]);
      expect((await s.events(a.familyId)).some((e) => e.about_family === x.familyId)).toBe(false);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b));

      // вышла из второго — «всё древо» только руками; скрепка вне линии оживает вместе с ним
      await s.leave(b, both.find((r) => r.rodId !== rod)!.rodId);
      expect((await s.forBook(b.familyId))[0]!.me.mode).toBe("anchor_line");
      await s.setMode(b, rod, "all");
      expect((await s.forBook(b.familyId))[0]!.links.map((l) => l.state)).toEqual(["active", "active", "active"]);
    });

    it("пригласивший, который уже в Роде, на «Отдельный Род» тоже соглашается сам; два Рода — «в какой приглашаете?»", async () => {
      const [a, b, x, y] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await s.acceptWarning(x);
      await s.request(x, (await s.invite(b, { anchor: b.people[0]!, separate: true })).token);
      expect(await refusal(s.confirm(b, x.familyId))).toBe("second_rod");
      await s.confirm(b, x.familyId, { secondOk: true });
      expect(await refusal(s.invite(b, { anchor: b.people[0]! }))).toBe("choose_rod");
      expect(await join(s, b, y, { rod })).toBe(rod);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b, y));
    });
  });

  describe("пределы (§8.4)", () => {
    it.each([
      ["full_families", { families: 2 }],
      ["full_books", { books: 2 }],
      ["full_people", { totalPeople: 8 }],
    ] as const)("%s: новая семья не входит, прежний Род цел", async (code, limits) => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      await join(s, a, b);
      await s.acceptWarning(c);
      const { token } = await s.invite(a, { anchor: a.people[0]! });
      await s.request(c, token);
      const tight = rodOf(bed, { clock, limits });
      expect(await refusal(tight.confirm(a, c.familyId))).toBe(code);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b));
      if (code !== "full_people") expect(await refusal(tight.invite(a, { anchor: a.people[0]! }))).toBe(code);
      await s.confirm(a, c.familyId); // место появилось — подтвердить можно
      expect(await booksIn(s, a)).toEqual(idsOf(a, b, c));
    });

    it("ещё одна книга той же семьи семей не прибавляет", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const b2 = await bed.book({ owner: b });
      const rod = await join(s, a, b);
      await s.acceptWarning(b2);
      await rodOf(bed, { clock, limits: { families: 2 } }).addBook(b, rod, b2.familyId, null);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b, b2));
    });
  });

  describe("скрытые люди (#1683), согласия, «умер, год неизвестен»", () => {
    it("скрыли человека — ни события, ни отличия от несуществующего; вернули — снова виден", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      const before = [await told(s, a), await told(s, b)];
      await s.setHidden(a, a.people[0]!, true);
      await s.setHidden(a, a.people[1]!, true);
      await s.setHidden(a, a.people[1]!, true);
      expect([await told(s, a), await told(s, b)]).toEqual(before);
      expect([...(await s.forBook(b.familyId))[0]!.hidden].sort()).toEqual([a.people[0]!, a.people[1]!].sort());
      expect((await s.hidden(a.familyId)).length).toBe(2);
      const to = (person: string) => ({ family: a.familyId, person });
      const answers = [a.people[1]!, randomUUID()].map((p) => refusal(s.proposeLink(b, rod, b.people[1]!, to(p))));
      expect(await Promise.all(answers)).toEqual(["wrong_person", "wrong_person"]);
      expect(await refusal(s.setKin(b, rod, b.storyteller, to(a.people[1]!), "дед"))).toBe("wrong_person");
      expect(await s.anchorAsked(b, rod)).toBeNull();
      expect(await refusal(s.setHidden(b, a.people[1]!, false))).toBeNull(); // своя книга: чужая запись не трогается
      expect((await s.hidden(a.familyId)).length).toBe(2);
      expect(await refusal(s.setHidden({ ...a, accountId: b.accountId }, a.people[1]!, false))).toBe("not_owner");
      await s.setHidden(a, a.people[1]!, false);
      expect(await s.hidden(a.familyId)).toEqual([a.people[0]]);
    });

    it("согласие человека: дали, отозвали, сменился текст — действует только данное на нынешний текст", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      await join(s, a, b);
      const consented = async () => [...(await s.forBook(b.familyId))[0]!.consented];
      await bed.store.addConsent({ family_id: a.familyId, person_id: a.people[2]!, kind: "person", text_version: "старая", account_id: a.accountId });
      expect(await consented()).toEqual([]);
      await s.setPersonConsent(a, a.people[1]!, true);
      expect(await consented()).toEqual([a.people[1]]);
      await s.setPersonConsent(a, a.people[1]!, false);
      expect(await consented()).toEqual([]);
      expect(await refusal(s.setPersonConsent(a, b.people[1]!, true))).toBe("wrong_person");
      expect(await s.warned(a.familyId)).toBe(true); // предупреждение отзывом человека не задето
    });

    it("отметка «умер»: по умолчанию её нет ни у кого; ставится и снимается", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      await join(s, a, b);
      const marks = async () => [...(await s.forBook(b.familyId))[0]!.deceased];
      expect(await marks()).toEqual([]);
      await s.setDeceased(a.familyId, a.people[2]!, true);
      expect(await marks()).toEqual([a.people[2]]);
      expect(await refusal(s.setDeceased(a.familyId, b.people[2]!, true))).toBe("wrong_person");
      await s.setDeceased(a.familyId, a.people[2]!, false);
      expect(await marks()).toEqual([]);
    });

    it("«не показывать детей» — у своей книги в этом Роде", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await s.setHideChildren(a, rod, true);
      expect((await s.forBook(b.familyId))[0]!.members.map((m) => [m.family_id === a.familyId, m.hide_children]).sort()).toEqual([
        [false, false],
        [true, true],
      ]);
    });
  });

  describe("скрепки: обе семьи", () => {
    it("«Нет, разные» и «Разъединить» — может любая сторона, Род от этого не делится", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await s.proposeLink(a, rod, a.people[1]!, { family: b.familyId, person: b.people[1]! });
      const pending = async () => (await s.forBook(a.familyId))[0]!.links.find((l) => l.state === "pending");
      expect(await refusal(s.confirmLink(a, (await pending())!.id))).toBe("not_found");
      await s.unlink(b, (await pending())!.id);
      expect(await pending()).toBeUndefined();
      for (const l of (await s.forBook(a.familyId))[0]!.links.filter((x) => x.state === "active")) await s.unlink(a, l.id);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b));
      expect((await s.forBook(a.familyId))[0]!.links.every((l) => l.state === "rejected")).toBe(true);
      const c = await bed.book();
      const [link] = (await s.forBook(a.familyId))[0]!.links;
      expect(await refusal(s.unlink(c, link!.id))).toBe("not_found");
    });

    it("«Нет, разные» на вопрос программы (#1804): отказ записан, второй семье писем нет, руками соединить можно", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      const to = { family: b.familyId, person: b.people[1]! };
      const links = async () => (await s.forBook(a.familyId))[0]!.links.filter((l) => [l.person_a, l.person_b].includes(a.people[1]!)).map((l) => l.state);
      expect(await refusal(s.declineLink(c, rod, c.people[1]!, to))).toBe("not_found"); // не из этого Рода
      expect(await refusal(s.declineLink({ ...a, accountId: c.accountId }, rod, a.people[1]!, to))).toBe("not_owner");
      expect(await refusal(s.declineLink(a, rod, c.people[1]!, to))).toBe("wrong_person");
      await s.setHidden(b, to.person, true);
      const hidden = await refusal(s.declineLink(a, rod, a.people[1]!, to));
      expect(hidden).toBe("wrong_person");
      expect(await refusal(s.declineLink(a, rod, a.people[1]!, { ...to, person: randomUUID() }))).toBe(hidden);
      await s.setHidden(b, to.person, false);
      await s.declineLink(a, rod, a.people[1]!, to);
      expect(await links()).toEqual(["rejected"]);
      await s.proposeLink(a, rod, a.people[1]!, to);
      expect(await links()).toEqual(["pending"]);
      expect(await refusal(s.declineLink(a, rod, a.people[1]!, to))).toBe("already"); // спросили — отвечает «Разъединить»
    });

    it("«Это он» можно передумать: якорь один", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await s.attachAnchor(b, rod, b.people[1]!);
      const [view] = await s.forBook(b.familyId);
      expect(view!.links).toHaveLength(1);
      expect(view!.members.find((m) => m.family_id === b.familyId)!.anchors).toEqual([b.people[1]]);
      expect(await refusal(s.attachAnchor(a, rod, a.people[1]!))).toBe("not_found"); // a никто не приглашал
    });
  });

  describe("семья вернулась в тот же Род: действует только новое приглашение", () => {
    it("пригласили снова, через другого предка — в запросе, в вопросе и в скрепке он, а не прежний", async () => {
      const [a, c, b] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, c);
      await join(s, a, b);
      await s.leave(b, rod);
      const { token } = await s.invite(a, { anchor: a.people[1]! });
      await s.request(b, token);
      expect(await s.requests(a)).toMatchObject([{ familyId: b.familyId, anchorPerson: a.people[1] }]);
      await s.confirm(a, b.familyId);
      expect(await s.anchorAsked(b, rod)).toEqual({ family: a.familyId, person: a.people[1] });
      await s.attachAnchor(b, rod, b.people[0]!);
      const [link] = (await s.forBook(b.familyId))[0]!.links.filter((l) => [l.family_a, l.family_b].includes(b.familyId));
      expect([link!.person_a, link!.person_b].sort()).toEqual([a.people[1], b.people[0]].sort());
    });
  });

  describe("исключённую семью возвращает только та, что исключила (#1766)", () => {
    /** a и c в одном Роде; a позвала b и исключила; b просится к c */
    const banned = async () => {
      const [a, c, b] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, c);
      await join(s, a, b);
      await s.exclude(a, rod, b.familyId);
      await s.request(b, (await s.invite(c, { anchor: c.people[0]! })).token);
      return { a, b, c, rod };
    };

    it("другая семья в этот Род не вернёт: ни «Да», ни названный Род, ни согласие на второй", async () => {
      const { a, b, c, rod } = await banned();
      for (const o of [{}, { secondOk: true }, { rod }, { rod, secondOk: true }]) expect(await refusal(s.confirm(c, b.familyId, o))).toBe("excluded");
      expect(await s.forBook(b.familyId)).toEqual([]);
      expect(await booksIn(s, a)).toEqual(idsOf(a, c));
      expect(await s.requests(c)).toHaveLength(1); // запрос ждёт: ответить «нет» или позвать в отдельный Род можно
    });

    it("отдельный Род можно: исключившая и исключённая друг друга не видят", async () => {
      const { a, b, c, rod } = await banned();
      expect(await refusal(s.confirm(c, b.familyId, { separate: true }))).toBe("second_rod");
      await s.confirm(c, b.familyId, { separate: true, secondOk: true });
      expect(await booksIn(s, a)).toEqual(idsOf(a, c));
      expect(await booksIn(s, b)).toEqual(idsOf(b, c));
      const views = await s.forBook(c.familyId);
      expect(views.map((v) => v.me.mode)).toEqual(["anchor_line", "anchor_line"]);
      expect(views.map((v) => v.rodId)).toContain(rod);
    });

    it("с другой своей книгой тоже не вернётся; семья, которую не исключали, входит как обычно", async () => {
      const { a, b, c, rod } = await banned();
      const [b2, d] = [await bed.book({ owner: b }), await bed.book()];
      await s.acceptWarning(b2);
      await s.request(b2, (await s.invite(c, { anchor: c.people[0]! })).token);
      expect(await refusal(s.confirm(c, b2.familyId))).toBe("excluded");
      await join(s, c, d);
      expect(await booksIn(s, a, rod)).toEqual(idsOf(a, c, d));
    });

    it("исключившая зовёт сама — семья возвращается, и пометки больше нет", async () => {
      const { a, b, c, rod } = await banned();
      const { token } = await s.invite(a, { anchor: a.people[1]! });
      await s.request(b, token);
      await s.confirm(a, b.familyId);
      expect(await booksIn(s, a, rod)).toEqual(idsOf(a, b, c));
      const anchors = (await s.forBook(a.familyId))[0]!.members.find((m) => m.family_id === a.familyId)!.anchors;
      expect(anchors).toEqual([a.people[0], a.people[1]].sort());
      await s.leave(b, rod);
      await join(s, c, b); // ушла сама: теперь её может позвать любая семья Рода
      expect(await booksIn(s, a, rod)).toEqual(idsOf(a, b, c));
    });

    it("Рода больше нет, исключившая собрала новый — и туда другая семья исключённую не приведёт", async () => {
      const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
      const old = await join(s, a, b);
      await s.exclude(a, old, b.familyId);
      expect(await s.forBook(a.familyId)).toEqual([]);
      const rod = await join(s, a, c);
      await s.request(b, (await s.invite(c, { anchor: c.people[0]! })).token);
      expect(await refusal(s.confirm(c, b.familyId))).toBe("excluded");
      expect(await booksIn(s, a, rod)).toEqual(idsOf(a, c));
    });

    it("своя книга в чужих руках не обход: добавить исключённую без приглашения нельзя", async () => {
      const { b, c, rod } = await banned();
      await bed.give(c, b.accountId); // книгу Рода передали исключённой семье — она в нём по праву новой владелицы
      const now = { ...c, accountId: b.accountId };
      await s.ownerChanged(c.familyId);
      expect(await booksIn(s, now, rod)).toContain(c.familyId);
      await s.leave(now, rod);
      expect(await refusal(s.addBook(now, rod, b.familyId, null))).toBe("not_found");
    });

    it("книгу исключившей удаляют: запрет переходит к её второй книге, а нет её — гаснет", async () => {
      const [a, c, b] = [await bed.book(), await bed.book(), await bed.book()];
      const a2 = await bed.book({ owner: a });
      const rod = await join(s, a, c);
      await s.acceptWarning(a2);
      await s.addBook(a, rod, a2.familyId, { person: a2.people[0]!, to: { family: a.familyId, person: a.people[0]! } });
      await s.setKin(c, rod, c.storyteller, { family: a2.familyId, person: a2.people[0]! }, "дед");
      await join(s, a, b);
      await s.exclude(a, rod, b.familyId);
      await s.request(b, (await s.invite(c, { anchor: c.people[0]! })).token);
      await s.bookGone(a.familyId);
      expect(await booksIn(s, c)).toEqual(idsOf(a2, c));
      expect(await refusal(s.confirm(c, b.familyId))).toBe("excluded");
      await s.bookGone(a2.familyId);
      await s.confirm(c, b.familyId);
      expect(await booksIn(s, c)).toEqual(idsOf(b, c));
    });

    it("семья-мост осталась с обеими: третья семья исключённую к исключившей не вернёт", async () => {
      const [a, b, v, d] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      await join(s, a, v);
      await join(s, a, d);
      await s.proposeLink(v, rod, v.people[1]!, { family: b.familyId, person: b.people[1]! });
      const link = (await s.forBook(b.familyId))[0]!.links.find((l) => l.state === "pending")!;
      await s.confirmLink(b, link.id);
      await s.exclude(a, rod, b.familyId);
      await s.request(b, (await s.invite(d, { anchor: d.people[0]! })).token, { secondOk: true });
      expect(await refusal(s.confirm(d, b.familyId, { secondOk: true }))).toBe("excluded");
      expect(await booksIn(s, a)).toEqual(idsOf(a, d, v));
      expect(await booksIn(s, b)).toEqual(idsOf(b, v));
    });
  });

  describe("удаление и передача книги (§8.6)", () => {
    it("книгу удаляют: выход из всех Родов, её ссылки и запросы к ней гаснут", async () => {
      const [a, m, b, w] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
      await join(s, a, m);
      await join(s, m, b);
      await s.acceptWarning(w);
      const open = await s.invite(m, { anchor: m.people[0]! });
      await s.request(w, (await s.invite(m, { anchor: m.people[0]! })).token);
      await s.bookGone(m.familyId);
      for (const x of [a, m, b]) expect(await s.forBook(x.familyId)).toEqual([]);
      expect(await s.inviteActive(open.token)).toBe(false);
      expect(await told(s, w)).toEqual(["declined"]);
      expect(await s.waiting(w.familyId)).toEqual([]);
      await s.bookGone(m.familyId); // повтор безопасен
    });

    it("пригласившего удалили до первого подтверждения — запрос не висит", async () => {
      const [a, b] = [await bed.book(), await bed.book()];
      for (const x of [a, b]) await s.acceptWarning(x);
      await s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token);
      await s.bookGone(a.familyId);
      expect(await s.waiting(b.familyId)).toEqual([]);
      expect(await told(s, b)).toEqual(["declined"]);
    });

    it("передали: в Роде остаётся, Род узнаёт, прежние ссылки погасли; передали родне из этого Рода — Рода больше нет", async () => {
      const [a, b, stranger] = [await bed.book(), await bed.book(), await bed.book()];
      const rod = await join(s, a, b);
      const open = await s.invite(b, { anchor: b.people[0]! });
      await bed.give(b, stranger.accountId);
      await s.ownerChanged(b.familyId);
      expect(await booksIn(s, a)).toEqual(idsOf(a, b));
      expect((await told(s, a)).at(-1)).toBe("owner_changed");
      expect(await s.inviteActive(open.token)).toBe(false);
      expect(await refusal(s.leave(b, rod))).toBe("not_owner"); // прежний владелец больше не распоряжается
      await bed.give(b, a.accountId);
      await s.ownerChanged(b.familyId);
      expect(await s.forBook(a.familyId)).toEqual([]);
    });
  });

  it("книгу передали: предупреждение, принятое прежним владельцем, за нового не действует — ни пригласить, ни подтвердить, ни вступить", async () => {
    const [a, b, c, heir] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
    for (const x of [a, b, c]) await s.acceptWarning(x);
    await s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token);
    const mine = { ...a, accountId: heir.accountId };
    await bed.give(a, heir.accountId);
    await s.ownerChanged(a.familyId);
    expect(await s.warned(a.familyId)).toBe(false);
    expect(await refusal(s.invite(mine, { anchor: a.people[0]! }))).toBe("warning");
    expect(await refusal(s.confirm(mine, b.familyId))).toBe("warning");
    await s.acceptWarning(mine);
    // и наоборот: книгу просящей семьи передали, пока запрос ждал
    await bed.give(b, c.accountId);
    await s.ownerChanged(b.familyId);
    expect(await refusal(s.confirm(mine, b.familyId))).toBe("warning_theirs");
    await s.acceptWarning({ ...b, accountId: c.accountId });
    await s.confirm(mine, b.familyId);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b));
  });

  it.each(["вышла", "исключили"])("пригласившая %s, пока запрос ждал: её «Да» в прежний Род никого не приводит", async (how) => {
    const [a, b, c, d] = [await bed.book(), await bed.book(), await bed.book(), await bed.book()];
    const rod = await join(s, a, b);
    await join(s, a, d);
    await s.acceptWarning(c);
    const open = await s.invite(b, { anchor: b.people[0]! });
    await s.request(c, (await s.invite(b, { anchor: b.people[0]! })).token);
    await (how === "вышла" ? s.leave(b, rod) : s.exclude(a, rod, b.familyId));
    await s.confirm(b, c.familyId).catch(() => undefined);
    expect(await booksIn(s, a)).toEqual(idsOf(a, d));
    for (const r of await s.forBook(c.familyId)) expect(r.members.map((m) => m.family_id).sort()).toEqual(idsOf(b, c));
    // и по прежней ссылке — тоже
    const e = await bed.book();
    await s.acceptWarning(e);
    await s.request(e, open.token, { secondOk: true }).catch(() => undefined);
    await s.confirm(b, e.familyId, { secondOk: true }).catch(() => undefined);
    expect(await booksIn(s, a)).toEqual(idsOf(a, d));
  });

  it("«что исчезнет»: preview ничего не записывает", async () => {
    const [a, b] = [await bed.book(), await bed.book()];
    const rod = await join(s, a, b);
    const ops = await s.preview((p) => p.leave(b, rod));
    expect(ops.some((o) => o.op === "member.drop" && o.family === b.familyId)).toBe(true);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b));
    expect(await told(s, a)).toEqual(["requested"]);
  });

  it("два подтверждения сразу идут по очереди: предел не обойти", async () => {
    const [a, b, c] = [await bed.book(), await bed.book(), await bed.book()];
    for (const x of [a, b, c]) await s.acceptWarning(x);
    for (const x of [b, c]) await s.request(x, (await s.invite(a, { anchor: a.people[0]! })).token);
    const tight = rodOf(bed, { clock, limits: { families: 2 } });
    const codes = await Promise.all([b, c].map((x) => refusal(tight.confirm(a, x.familyId))));
    expect(codes.sort()).toEqual(["full_families", null].sort());
    expect(await booksIn(s, a)).toHaveLength(2);
  });
});

/** Записать одну скидку Рода и посчитать их: логика скидок — чат Р6а, здесь важно, что раскол счётчик не обнуляет */
async function discount(bed: Bed, rod: string) {
  if ("discounts" in bed.store) (bed.store.discounts as { rod_id: string }[]).push({ rod_id: rod });
  else await db.insertInto("rod_discounts").values({ rod_id: rod }).execute();
}
async function discounts(bed: Bed, rod: string): Promise<number> {
  if ("discounts" in bed.store) return (bed.store.discounts as { rod_id: string }[]).filter((d) => d.rod_id === rod).length;
  return (await db.selectFrom("rod_discounts").select("id").where("rod_id", "=", rod).execute()).length;
}

describe("таблицы Рода", () => {
  const TABLES = ["rods", "rod_members", "rod_links", "rod_invites", "rod_hidden", "rod_consents", "rod_kin_claims", "rod_hints", "rod_hint_blocks", "rod_exclusions", "rod_events", "person_requests", "rod_discounts", "rod_credits", "rod_parked", "rod_away"];

  it("только сервер: RLS включён, политик нет, у anon и authenticated прав нет", async () => {
    const r = await pg.query<{ name: string; rls: boolean; policies: number; service: boolean }>(
      `select c.relname as name, c.relrowsecurity as rls, (select count(*)::int from pg_policies p where p.tablename = c.relname) as policies,
         has_table_privilege('service_role', c.oid, 'select, insert, update, delete') as service
       from pg_class c where c.relnamespace = 'public'::regnamespace and c.relname = any($1)`,
      [TABLES],
    );
    expect(r.rows.map((x) => x.name).sort()).toEqual([...TABLES].sort());
    for (const t of r.rows) expect(t, t.name).toMatchObject({ rls: true, policies: 0, service: true });
  });

  it("журнал — без имён: текстовая колонка одна, и это тип события; у остальных таблиц Рода открытого текста нет", async () => {
    const r = await pg.query<{ t: string; c: string }>(
      `select table_name as t, column_name as c from information_schema.columns where table_schema = 'public' and table_name = any($1) and data_type in ('text', 'jsonb', 'json', 'character varying') order by 1, 2`,
      [TABLES],
    );
    expect(r.rows.map((x) => `${x.t}.${x.c}`)).toEqual([
      "person_requests.state",
      "rod_away.home_region",
      "rod_away.kin", // Р5е: слова родства рассказчика уехавшей книги — в её же регионе, как в rod_kin_claims
      "rod_consents.kind",
      "rod_consents.text_version",
      "rod_credits.state",
      "rod_events.type",
      "rod_hints.state",
      "rod_hints.text_enc",
      "rod_invites.token_hash",
      "rod_kin_claims.kin",
      "rod_links.origin",
      "rod_links.state",
      "rod_members.mode",
      "rod_members.state",
      "rod_parked.data", // Р5е: id, состояния и даты; слов и имён нет — lib/regions/move/rod-move.test.ts
    ]);
  });

  it("токена в базе нет — только хэш; книгу удалили — уходит всё, что о ней, а счётчик скидок остаётся", async () => {
    const bed = sqlBed(db, new SqlRodStore(db));
    const s = rodOf(bed);
    const [a, b] = [await bed.book(), await bed.book()];
    const rod = await join(s, a, b);
    const { token } = await s.invite(a, { anchor: a.people[0]! });
    await s.setHidden(a, a.people[1]!, true);
    await s.setKin(b, rod, b.storyteller, { family: a.familyId, person: a.people[0]! }, "дед");
    await db.insertInto("rod_discounts").values({ rod_id: rod, family_id: a.familyId }).execute();
    const rows = await db.selectFrom("rod_invites").selectAll().where("family_id", "=", a.familyId).execute();
    expect(JSON.stringify(rows)).not.toContain(token);

    await db.deleteFrom("families").where("id", "=", a.familyId).execute();
    for (const t of ["rod_members", "rod_invites", "rod_hidden", "rod_consents", "rod_events"] as const) {
      expect(await db.selectFrom(t).select("family_id").where("family_id", "=", a.familyId).execute(), t).toEqual([]);
    }
    expect(await db.selectFrom("rod_kin_claims").select("id").where("target_family", "=", a.familyId).execute()).toEqual([]);
    expect(await db.selectFrom("rod_links").select("id").where("rod_id", "=", rod).execute()).toEqual([]);
    expect(await db.selectFrom("rod_discounts").select("family_id").where("rod_id", "=", rod).execute()).toEqual([{ family_id: null }]);
  });

  it("отметка «умер» на склеенной записи относится к главной", async () => {
    const bed = sqlBed(db, new SqlRodStore(db));
    const a = await bed.book({ people: 2 });
    await db.updateTable("family_entities").set({ same_as: a.people[0]!, deceased: true }).where("id", "=", a.people[1]!).execute();
    expect([...(await bed.store.deceased([a.familyId]))]).toEqual([a.people[0]]);
    expect(await bed.store.hasPerson(a.familyId, a.people[1]!)).toBe(false);
  });

  it("одна пара людей: один раз в каждом Роде и отдельно в древе семьи; чужая книга, обратный порядок и своя книга с двух сторон — нет", async () => {
    const bed = sqlBed(db, new SqlRodStore(db));
    const [a, b] = [await bed.book(), await bed.book()];
    const families = [a.familyId, b.familyId];
    const p = pairOf({ familyId: a.familyId, personId: a.people[0]! }, { familyId: b.familyId, personId: b.people[0]! })!;
    const rods = await db
      .insertInto("rods")
      .values([{ id: randomUUID() }, { id: randomUUID() }])
      .returning("id")
      .execute();
    const put = (v: object = {}) => db.insertInto("rod_links").values({ ...p, rod_id: rods[0]!.id, origin: "anchor", state: "active", ...v }).execute();
    await put();
    await put({ rod_id: rods[1]!.id });
    for (const bad of [
      {},
      { rod_id: null },
      { family_a: p.family_b, person_a: p.person_b, family_b: p.family_a, person_b: p.person_a },
      { person_b: b.people[1], family_b: p.family_a },
      { rod_id: rods[1]!.id, proposed_family: randomUUID() },
      { origin: "auto" },
      { state: "other" },
    ])
      await expect(put(bad), JSON.stringify(bad)).rejects.toThrow();
    // слой «семья» скрепок Рода не видит, и они ему не мешают
    const family = new SqlLinkStore(db);
    expect(await family.among(families)).toEqual([]);
    expect(await family.addAuto({ familyId: a.familyId, personId: a.people[0]! }, { familyId: b.familyId, personId: b.people[0]! }, null)).toBe(true);
  });
});
