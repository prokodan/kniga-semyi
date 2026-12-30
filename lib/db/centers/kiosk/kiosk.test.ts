// Ц4: контракт планшетов, дней и кодов волонтёров — «память = Kysely (PGlite)». Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AKNC } from "@/lib/centers/ids";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryDeskStore } from "../desk/memory";
import { SqlDeskStore } from "../desk/sql";
import type { DeskStore } from "../desk/types";
import { MemoryCenterStore } from "../memory";
import { A, B, seedCenters } from "../testing/world";
import { MemoryTabletStore, type MemoryVolunteers } from "./memory";
import { SqlTabletStore } from "./sql";
import type { CodeRules, TabletStore } from "./types";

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
const boss = { kind: "manager" as const, ref: "acc-1" };
const PAUSE = 15 * 60_000;
const rules = (over: Partial<CodeRules> = {}): CodeRules => ({ now: new Date(), closesAt: new Date(Date.now() + 3_600_000).toISOString(), badCodes: 5, pauseMs: PAUSE, ...over });
const later = (ms: number) => new Date(Date.now() + ms);

interface Made {
  store: TabletStore;
  desk: DeskStore;
  status(org: string, s: "active" | "leaving" | "closed"): Promise<void>;
  family(): Promise<string>;
}

function memory(): Made {
  const none = () => {
    throw new Error("не нужно");
  };
  const center = new MemoryCenterStore({ families: () => new Map(), create: none, ownerOf: () => null, setOwner: none, consents: none, grant: none } as never);
  for (const id of [A, B]) center.addOrg({ id, name: id, billing: "free" });
  const desk = new MemoryDeskStore(center);
  const people: MemoryVolunteers = { volunteers: new Map(), volunteerOrg: new Map() };
  return { store: new MemoryTabletStore(center, desk, () => people), desk, status: async (o, s) => void (center.orgs.get(o)!.status = s), family: async () => randomUUID() };
}

function kysely(): Made {
  return {
    store: new SqlTabletStore(db),
    desk: new SqlDeskStore(db),
    status: async (o, s) => void (await pg.query("update orgs set status = $2 where id = $1", [o, s])),
    family: async () => (await pg.query<{ id: string }>("insert into families (name) values ('Семья') returning id")).rows[0]!.id,
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("планшеты и коды: %s", (kind, make) => {
  let m: Made;
  beforeEach(async () => {
    if (kind === "Kysely") await pg.exec("update org_tablets set day_id = null; delete from org_days; delete from org_tablets; delete from org_tablet_codes; delete from kiosk_volunteers; delete from org_events; update orgs set status = 'active'");
    m = make();
  });
  const paired = async (org: string, name = "Зал") => {
    const [code, hash] = [hex(), hex()];
    expect(await m.store.addTabletCode(org, { codeHmac: code, name, createdBy: null, expiresAt: later(60_000).toISOString(), actor: boss })).toBe(true);
    expect(await m.store.codeCenter(code, new Date())).toBe(org); // спросить, чей код, — не потратить его
    const p = await m.store.pair(code, hash, new Date());
    return { id: p!.tabletId, hash, code };
  };
  const volunteer = async (org: string, code = hex(), name = "Вера") => {
    const v = await m.store.addVolunteer(org, name, code, boss);
    return { id: (v as { id: string }).id, code };
  };
  const last = async (org: string) => (await m.desk.events(org, { limit: 1 }))[0];

  it("код подключения: один раз, до срока, центр по коду; уходящий центр новых не подключает", async () => {
    const t = await paired(A, "У входа");
    expect(await m.desk.tabletByHash(t.hash)).toMatchObject({ tablet: { id: t.id, org_id: A, mode: "work", day_id: null }, org: { id: A }, day: null });
    expect(await last(A)).toMatchObject({ action: "tablet_on", actorKind: "tablet", ref: `tablet:${t.id}` });
    expect(await m.store.pair(t.code, hex(), new Date())).toBeNull();
    expect(await m.store.codeCenter(t.code, new Date())).toBeNull();
    expect(await m.store.codeCenter(hex(), new Date())).toBeNull();
    expect(await m.store.pair(hex(), hex(), new Date())).toBeNull();
    const old = hex();
    await m.store.addTabletCode(A, { codeHmac: old, name: "Поздний", createdBy: null, expiresAt: later(-1000).toISOString(), actor: boss });
    expect(await m.store.pair(old, hex(), new Date())).toBeNull();
    expect(await m.store.codeCenter(old, new Date())).toBeNull();
    const wait = hex();
    await m.store.addTabletCode(A, { codeHmac: wait, name: "Второй", createdBy: null, expiresAt: later(60_000).toISOString(), actor: boss });
    await m.status(A, "leaving");
    expect(await m.store.pair(wait, hex(), new Date())).toBeNull();
    expect(await m.store.codeCenter(wait, new Date())).toBeNull();
    expect(await m.store.addTabletCode(A, { codeHmac: hex(), name: "Третий", createdBy: null, expiresAt: later(60_000).toISOString(), actor: boss })).toBe(false);
    expect((await m.store.tablets(A)).map((x) => x.name)).toEqual(["У входа"]);
    expect(await m.store.tablets(B)).toEqual([]);
  });

  it("отключение: доступ и день закрыты сразу, чужой центр не отключит", async () => {
    const t = await paired(A);
    const v = await volunteer(A);
    expect((await m.store.openDay(A, t.id, v.code, rules())).r).toBe("ok");
    expect(await m.store.revokeTablet(B, t.id, null, boss)).toBe(false);
    expect(await m.store.revokeTablet(A, t.id, null, boss)).toBe(true);
    const s = await m.desk.tabletByHash(t.hash);
    expect(s?.tablet.revoked_at).toBeTruthy();
    expect(s?.tablet.day_id).toBeNull();
    expect(await last(A)).toMatchObject({ action: "tablet_off", actorKind: "manager", ref: `tablet:${t.id}` });
    expect(await m.store.revokeTablet(A, t.id, null, boss)).toBe(false);
    expect(await m.store.openDay(A, t.id, v.code, rules())).toEqual({ r: "gone" });
    expect(await m.store.setMode(A, t.id, "show")).toBe(false);
  });

  it("пять ошибок — пауза; верный код в паузе не открывает; после паузы счёт с начала", async () => {
    const t = await paired(A);
    const v = await volunteer(A);
    for (const left of [4, 3, 2, 1]) expect(await m.store.openDay(A, t.id, hex(), rules())).toEqual({ r: "wrong", left });
    const stop = await m.store.openDay(A, t.id, hex(), rules());
    expect(stop).toMatchObject({ r: "paused", fresh: true });
    expect(await m.store.openDay(A, t.id, v.code, rules())).toMatchObject({ r: "paused", fresh: false });
    expect(await m.store.pausesSince(A, later(-60_000))).toBe(1);
    expect(await m.store.pausesSince(B, later(-60_000))).toBe(0);
    const after = later(PAUSE + 1000);
    expect(await m.store.openDay(A, t.id, hex(), rules({ now: after }))).toEqual({ r: "wrong", left: 4 });
    expect((await m.store.openDay(A, t.id, v.code, rules({ now: after, closesAt: later(PAUSE * 4).toISOString() }))).r).toBe("ok");
    expect(await m.store.openDay(A, t.id, hex(), rules({ now: after }))).toEqual({ r: "wrong", left: 4 }); // верный код обнулил счёт
  });

  it("один код в двух центрах — у каждого свой человек; код чужого центра не подходит; повтор внутри центра занят", async () => {
    const same = hex();
    const [ta, tb] = [await paired(A), await paired(B)];
    const [va, vb] = [await volunteer(A, same, "Вера"), await volunteer(B, same, "Борис")];
    expect(await m.store.openDay(A, ta.id, same, rules())).toMatchObject({ r: "ok", volunteerId: va.id, volunteerName: "Вера" });
    expect(await m.store.openDay(B, tb.id, same, rules())).toMatchObject({ r: "ok", volunteerId: vb.id, volunteerName: "Борис" });
    const own = await volunteer(B);
    expect((await m.store.openDay(A, ta.id, own.code, rules())).r).toBe("wrong");
    expect(await m.store.addVolunteer(A, "Глеб", same, boss)).toBe("taken");
    const g = await volunteer(A, hex(), "Глеб");
    expect(await m.store.setCode(A, g.id, same, boss)).toBe("taken");
    expect(await m.store.setCode(B, g.id, hex(), boss)).toBe("not_found");
    expect(await m.store.openDay(B, ta.id, same, rules())).toEqual({ r: "gone" }); // планшет другого центра
  });

  it("день: тот же код продолжает, другой — сменяет, «Завершить день» закрывает, прошлая книга не остаётся", async () => {
    const t = await paired(A);
    const [one, two] = [await volunteer(A, hex(), "Вера"), await volunteer(A, hex(), "Глеб")];
    const d1 = (await m.store.openDay(A, t.id, one.code, rules())) as { dayId: string };
    const f = await m.family();
    expect(await m.store.setBook(A, t.id, f)).toBe(true);
    expect((await m.desk.tabletByHash(t.hash))?.tablet.family_id).toBe(f);
    expect(await m.store.openDay(A, t.id, one.code, rules())).toMatchObject({ dayId: d1.dayId });
    expect((await m.desk.tabletByHash(t.hash))?.tablet.family_id).toBeNull();
    const d2 = (await m.store.openDay(A, t.id, two.code, rules())) as { dayId: string };
    expect(d2.dayId).not.toBe(d1.dayId);
    expect((await m.store.tablets(A))[0]?.day).toMatchObject({ id: d2.dayId, volunteerName: "Глеб" });
    expect(await m.store.closeDay(B, t.id, "volunteer", boss)).toBe(false);
    expect(await m.store.closeDay(A, t.id, "volunteer", { kind: "volunteer", ref: two.id })).toBe(true);
    expect(await last(A)).toMatchObject({ action: "day_closed", actorKind: "volunteer", actorRef: two.id });
    expect(await m.store.closeDay(A, t.id, "volunteer", boss)).toBe(false);
    expect((await m.store.tablets(A))[0]?.day).toBeNull();
  });

  it("«Показ» забывает книгу, день не закрывает; к записи возвращает только код", async () => {
    const t = await paired(A);
    const v = await volunteer(A);
    await m.store.openDay(A, t.id, v.code, rules());
    await m.store.setBook(A, t.id, await m.family());
    expect(await m.store.setMode(A, t.id, "show")).toBe(true);
    expect(await m.desk.tabletByHash(t.hash)).toMatchObject({ tablet: { mode: "show", family_id: null }, day: { closedAt: null } });
    await m.store.openDay(A, t.id, v.code, rules());
    expect((await m.desk.tabletByHash(t.hash))?.tablet.mode).toBe("work");
  });

  it("волонтёр: смена кода гасит старый, выключение закрывает его день, вернуть — новым кодом", async () => {
    const t = await paired(A);
    const v = await volunteer(A);
    const next = hex();
    expect(await m.store.setCode(A, v.id, next, boss)).toBe("ok");
    expect((await m.store.openDay(A, t.id, v.code, rules())).r).toBe("wrong");
    expect((await m.store.openDay(A, t.id, next, rules())).r).toBe("ok");
    expect(await m.store.switchOff(B, v.id, boss)).toBe(false);
    expect(await m.store.switchOff(A, v.id, boss)).toBe(true);
    expect(await m.store.switchOff(A, v.id, boss)).toBe(false);
    expect((await m.store.tablets(A))[0]?.day).toBeNull();
    expect((await m.store.openDay(A, t.id, next, rules())).r).toBe("wrong");
    expect(await m.store.volunteers(A)).toMatchObject([{ id: v.id, active: false, codeSetAt: null }]);
    expect(await m.store.volunteers(B)).toEqual([]);
    expect(await m.store.setCode(A, v.id, hex(), boss)).toBe("ok");
    expect(await m.store.volunteers(A)).toMatchObject([{ id: v.id, active: true }]);
    expect((await m.store.volunteers(A))[0]?.codeSetAt).toBeTruthy();
  });

  it("ночь: видны дни всех центров, которым пора; связь пишется не чаще раза в минуту", async () => {
    const [ta, tb] = [await paired(A), await paired(B)];
    const [va, vb] = [await volunteer(A), await volunteer(B)];
    await m.store.openDay(A, ta.id, va.code, rules({ closesAt: later(1000).toISOString() }));
    await m.store.openDay(B, tb.id, vb.code, rules());
    const f = await m.family();
    await m.store.setBook(A, ta.id, f);
    expect(await m.store.dueDays(new Date())).toEqual([]);
    const due = await m.store.dueDays(later(5000));
    expect(due).toMatchObject([{ orgId: A, tabletId: ta.id, familyId: f }]);
    expect(due[0]?.lastSeenAt).toBeTruthy();
    const seen = async () => Date.parse((await m.store.tablets(A))[0]!.lastSeenAt!);
    const first = await seen();
    await m.store.touch(A, ta.id, later(10_000));
    expect(await seen()).toBe(first);
    await m.store.touch(A, ta.id, later(120_000));
    expect(await seen()).toBeGreaterThan(first);
  });

  it("не похоже на центр или планшет — пусто, а не ошибка", async () => {
    expect(await m.store.tablets("")).toEqual([]);
    expect(await m.store.volunteers("Не центр")).toEqual([]);
    expect(await m.store.openDay(A, "нет", hex(), rules())).toEqual({ r: "gone" });
    expect(await m.store.closeDay(A, "нет", "night", boss)).toBe(false);
    expect(await m.store.setBook(A, "нет", null)).toBe(false);
  });
});

it("старый волонтёр без центра — АКНЦ: ему выдают код, и он входит на планшете АКНЦ", async () => {
  const store = new SqlTabletStore(db);
  const id = (await pg.query<{ id: string }>("insert into kiosk_volunteers (name) values ('Старый') returning id")).rows[0]!.id;
  expect((await store.volunteers(AKNC)).find((v) => v.id === id)).toMatchObject({ codeSetAt: null, active: true });
  expect((await store.volunteers(A)).some((v) => v.id === id)).toBe(false);
  const [code, link] = [hex(), hex()];
  expect(await store.setCode(A, id, code, boss)).toBe("not_found");
  expect(await store.setCode(AKNC, id, code, boss)).toBe("ok");
  await store.addTabletCode(AKNC, { codeHmac: link, name: "Зал", createdBy: null, expiresAt: later(60_000).toISOString(), actor: boss });
  const t = await store.pair(link, hex(), new Date());
  expect(await store.openDay(AKNC, t!.tabletId, code, rules())).toMatchObject({ r: "ok", volunteerId: id });
});

it("журнал не записался — правки нет", async () => {
  const store = new SqlTabletStore(db);
  const bad = { kind: "нет такого вида" as never, ref: null };
  const v = (await store.addVolunteer(A, "Рита", hex(), boss)) as { id: string };
  await expect(store.switchOff(A, v.id, bad)).rejects.toThrow();
  expect((await store.volunteers(A)).find((x) => x.id === v.id)?.active).toBe(true);
});
