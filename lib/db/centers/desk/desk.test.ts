// Ц2: контракт хранилища входов — «память = Kysely (PGlite)»: сотрудники, приглашения, планшет, общий PIN, журнал. Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AKNC } from "@/lib/centers/ids";
import type { MemberRole } from "@/lib/types";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryCenterStore } from "../memory";
import { A, B, seedCenters, testAccount } from "../testing/world";
import { MemoryDeskStore, SqlDeskStore, type DeskStore, type NewInvite } from "./index";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  await seedCenters(pg);
}, 120_000);
afterAll(() => pg.close());

const hex = () => randomUUID().replaceAll("-", "").repeat(2);
const support = { kind: "support" as const, ref: "staff-1" };

interface Made {
  store: DeskStore;
  account(): Promise<string>;
  member(org: string, account: string, role: MemberRole): Promise<void>;
  volunteer(org: string | null, active?: boolean): Promise<string>;
  tablet(org: string, o?: { hash?: string; volunteer?: string; closesAt?: string; revoked?: boolean }): Promise<string>;
}

function memory(): Made {
  const none = () => {
    throw new Error("не нужно");
  };
  const center = new MemoryCenterStore({ families: () => new Map(), create: none, ownerOf: () => null, setOwner: none, consents: none, grant: none } as never);
  center.addOrg({ id: AKNC, name: "АКНЦ", billing: "free", pin_login: true });
  for (const id of [A, B]) center.addOrg({ id, name: id, billing: "free" });
  const store = new MemoryDeskStore(center);
  const at = new Date().toISOString();
  const volunteers = new Map<string, { orgId: string; active: boolean }>();
  return {
    store,
    account: async () => randomUUID(),
    member: async (org_id, account_id, role) => void store.memberRows.push({ org_id, account_id, role, title: null, added_by: null, created_at: at, removed_at: null }),
    volunteer: async (org, active = true) => {
      const id = randomUUID();
      volunteers.set(id, { orgId: org ?? AKNC, active });
      return id;
    },
    tablet: async (org_id, o = {}) => {
      const id = randomUUID();
      const day = o.volunteer ? { id: randomUUID(), volunteerId: o.volunteer, closesAt: o.closesAt ?? new Date(Date.now() + 60_000).toISOString(), closedAt: null, volunteer: volunteers.get(o.volunteer)! } : null;
      if (day) store.days.set(day.id, day);
      store.tablets.push({ id, org_id, name: "Зал", mode: "work", day_id: day?.id ?? null, family_id: null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: at, last_seen_at: null, revoked_at: o.revoked ? at : null, token_hash: o.hash ?? hex() });
      return id;
    },
  };
}

function kysely(): Made {
  return {
    store: new SqlDeskStore(db),
    account: () => testAccount(pg),
    member: async (org, account, role) => void (await pg.query("insert into org_members (org_id, account_id, role) values ($1, $2, $3)", [org, account, role])),
    volunteer: async (org, active = true) => (await pg.query<{ id: string }>("insert into kiosk_volunteers (name, org_id, active) values ('Волонтёр', $1, $2) returning id", [org, active])).rows[0]!.id,
    tablet: async (org, o = {}) => {
      const { id } = (await pg.query<{ id: string }>("insert into org_tablets (org_id, name, mode, token_hash, revoked_at) values ($1, 'Зал', 'work', $2, $3) returning id", [org, o.hash ?? hex(), o.revoked ? new Date().toISOString() : null])).rows[0]!;
      if (o.volunteer) {
        const day = (await pg.query<{ id: string }>("insert into org_days (org_id, tablet_id, volunteer_id, closes_at) values ($1, $2, $3, $4) returning id", [org, id, o.volunteer, o.closesAt ?? new Date(Date.now() + 60_000).toISOString()])).rows[0]!;
        await pg.query("update org_tablets set day_id = $2 where id = $1", [id, day.id]);
      }
      return id;
    },
  };
}

const invite = (over: Partial<NewInvite> = {}): NewInvite => ({
  id: randomUUID(),
  emailHmac: hex(),
  emailEnc: "v1.1.x.x",
  role: "staff",
  tokenHmac: hex(),
  expiresAt: new Date(Date.now() + 60_000).toISOString(),
  createdBy: null,
  actor: support,
  ...over,
});

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("хранилище входов: %s", (kind, make) => {
  let m: Made;
  beforeEach(async () => {
    if (kind === "Kysely") await pg.exec("delete from org_invites; delete from org_members; update org_tablets set day_id = null; delete from org_days; delete from org_tablets; update orgs set pin_login = (id = 'aknc')");
    m = make();
  });
  const last = async (org: string) => (await m.store.events(org, { limit: 1 }))[0];

  it("последнего руководителя не снять и не понизить; снятый сразу не сотрудник; каждая правка — в журнале", async () => {
    const [one, two] = [await m.account(), await m.account()];
    await m.member(A, one, "manager");
    await m.member(A, two, "staff");
    expect(await m.store.removeMember(A, one, support)).toBe("last_manager");
    expect(await m.store.setRole(A, one, "staff", support)).toBe("last_manager");
    expect(await m.store.setRole(A, two, "manager", support)).toBe("ok");
    expect(await last(A)).toMatchObject({ orgId: A, actorKind: "support", actorRef: "staff-1", action: "member_role", ref: `member:${two}` });
    expect(await m.store.removeMember(A, one, { kind: "manager", ref: two })).toBe("ok");
    expect(await m.store.centersOf(one)).toEqual([]);
    expect((await m.store.centersOf(two)).map((c) => [c.org.id, c.role])).toEqual([[A, "manager"]]);
    expect((await m.store.members(A)).find((x) => x.account_id === one)?.removed_at).toBeTruthy();
    expect(await m.store.counts(A)).toEqual({ managers: 1, staff: 0, tablets: 0 });
  });

  it("чужой центр: ни прочитать, ни поправить, ни записать в журнал другого", async () => {
    const [one, two] = [await m.account(), await m.account()];
    await m.member(A, one, "manager");
    await m.member(A, two, "manager");
    const i = invite();
    await m.store.addInvite(A, i, 5);
    expect(await m.store.members(B)).toEqual([]);
    expect(await m.store.invites(B)).toEqual([]);
    expect(await m.store.removeMember(B, one, support)).toBe("not_found");
    expect(await m.store.setRole(B, one, "staff", support)).toBe("not_found");
    expect(await m.store.revokeInvite(B, i.id, support)).toBe(false);
    expect(await m.store.acceptInvite(B, i.id, two)).toBe("gone");
    expect((await m.store.events(B, { limit: 50 })).every((e) => e.orgId === B && e.ref !== `invite:${i.id}`)).toBe(true);
    expect(await m.store.members("")).toEqual([]);
  });

  it("приглашение: предел, принять один раз, отзыв и срок закрывают; руководителя не понижает", async () => {
    const who = await m.account();
    const i = invite({ role: "manager" });
    expect(await m.store.addInvite(A, i, 1)).toBe(true);
    expect(await m.store.addInvite(A, invite(), 1)).toBe(false);
    expect(await m.store.inviteByHash(i.tokenHmac)).toMatchObject({ id: i.id, org_id: A, role: "manager", org: { id: A } });
    expect(await m.store.acceptInvite(A, i.id, who)).toBe("ok");
    expect(await last(A)).toMatchObject({ action: "member_joined", actorKind: "manager", ref: `member:${who}` });
    expect(await m.store.acceptInvite(A, i.id, await m.account())).toBe("gone");
    expect(await m.store.invites(A)).toEqual([]);

    const lower = invite({ role: "staff" });
    await m.store.addInvite(A, lower, 5);
    expect(await m.store.acceptInvite(A, lower.id, who)).toBe("ok");
    expect((await m.store.centersOf(who))[0]?.role).toBe("manager");

    const revoked = invite();
    await m.store.addInvite(A, revoked, 5);
    expect(await m.store.revokeInvite(A, revoked.id, support)).toBe(true);
    expect(await m.store.revokeInvite(A, revoked.id, support)).toBe(false);
    expect(await m.store.acceptInvite(A, revoked.id, await m.account())).toBe("gone");
    const late = invite({ expiresAt: new Date(Date.now() - 1000).toISOString() });
    await m.store.addInvite(A, late, 5);
    expect(await m.store.acceptInvite(A, late.id, await m.account())).toBe("gone");
    expect(await m.store.inviteByHash(hex())).toBeNull();
  });

  it("планшет по хэшу: день, волонтёр и его центр; старый волонтёр без центра — АКНЦ", async () => {
    const hash = hex();
    const v = await m.volunteer(null);
    const id = await m.tablet(AKNC, { hash, volunteer: v });
    expect(await m.store.tabletByHash(hash)).toMatchObject({ tablet: { id, org_id: AKNC, mode: "work", revoked_at: null }, org: { id: AKNC, status: "active" }, day: { volunteerId: v, closedAt: null, volunteer: { orgId: AKNC, active: true } } });
    const bare = hex();
    await m.tablet(A, { hash: bare, revoked: true });
    const gone = await m.store.tabletByHash(bare);
    expect(gone?.day).toBeNull();
    expect(gone?.tablet.revoked_at).toBeTruthy();
    expect(JSON.stringify(gone)).not.toContain(bare); // хэш секрета наружу не выходит
    expect(await m.store.tabletByHash(hex())).toBeNull();
  });

  it("общий PIN: только АКНЦ, выключить — когда есть руководитель и планшет, включить обратно можно всегда", async () => {
    expect(await m.store.setPinLogin(A, false, support)).toBe("not_found");
    expect(await m.store.setPinLogin(AKNC, false, support)).toBe("not_ready");
    await m.member(AKNC, await m.account(), "manager");
    expect(await m.store.setPinLogin(AKNC, false, support)).toBe("not_ready");
    await m.tablet(AKNC, { revoked: true });
    expect(await m.store.setPinLogin(AKNC, false, support)).toBe("not_ready");
    await m.tablet(AKNC);
    expect(await m.store.setPinLogin(AKNC, false, support)).toBe("ok");
    expect((await m.store.allOrgs()).find((o) => o.id === AKNC)).toMatchObject({ pin_login: false, counts: { managers: 1, staff: 0, tablets: 1 } });
    expect(await last(AKNC)).toMatchObject({ action: "pin_off", ref: null });
    expect(await m.store.setPinLogin(AKNC, true, support)).toBe("ok");
    expect(await last(AKNC)).toMatchObject({ action: "pin_on" });
  });

  it("журнал: новые сверху, листается по id", async () => {
    for (const a of ["one_step", "two_step", "three_step"]) await m.store.log(B, support, a, "tablet:abc");
    const top = await m.store.events(B, { limit: 2 });
    expect(top.map((e) => e.action)).toEqual(["three_step", "two_step"]);
    expect((await m.store.events(B, { limit: 1, before: top[1]!.id })).map((e) => e.action)).toEqual(["one_step"]);
  });
});

it("журнал не записался — правки нет: сотрудник остался, приглашения нет", async () => {
  const store = new SqlDeskStore(db);
  const [one, two] = [await testAccount(pg), await testAccount(pg)];
  for (const id of [one, two]) await pg.query("insert into org_members (org_id, account_id, role) values ($1, $2, 'manager')", [B, id]);
  const bad = { kind: "support" as const, ref: "x".repeat(200) }; // длиннее, чем пускает журнал
  await expect(store.removeMember(B, one, bad)).rejects.toThrow();
  expect((await store.centersOf(one)).map((c) => c.org.id)).toEqual([B]);
  await expect(store.addInvite(B, invite({ actor: bad }), 5)).rejects.toThrow();
  expect(await store.invites(B)).toEqual([]);
});
