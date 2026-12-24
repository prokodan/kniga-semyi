// Ц3: контракт хранилища заявок — «память = Kysely (PGlite)»: состояния центра, Россия закрыта, одна заявка на человека, оформление и
// журнал. Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { newOrgId } from "@/lib/centers/ids";
import { ORG_STATUSES, type OrgBrandRow, type OrgRow, type OrgStatus } from "@/lib/types";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryDeskStore } from "../desk";
import { MemoryCenterStore } from "../memory";
import { testAccount } from "../testing/world";
import { MemoryApplyStore, skipped, SqlApplyStore, type ApplyStore, type NewApplication } from "./index";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 120_000);
afterAll(() => pg.close());

const team = { kind: "support" as const, ref: "staff-1" };
const boss = (id: string) => ({ kind: "manager" as const, ref: id });

interface Made {
  store: ApplyStore;
  account(): Promise<string>;
  org(id: string): Promise<OrgRow | null>;
  brand(id: string): Promise<OrgBrandRow | null>;
  status(id: string, s: OrgStatus): Promise<void>;
  managers(id: string): Promise<string[]>;
  events(id: string): Promise<string[]>;
}

function memory(): Made {
  const none = () => {
    throw new Error("не нужно");
  };
  const center = new MemoryCenterStore({ families: () => new Map(), create: none, ownerOf: () => null, setOwner: none, consents: none, grant: none } as never);
  const desk = new MemoryDeskStore(center);
  return {
    store: new MemoryApplyStore(center, desk),
    account: async () => randomUUID(),
    org: async (id) => center.orgs.get(id) ?? null,
    brand: async (id) => center.brands.get(id) ?? null,
    status: async (id, s) => void Object.assign(center.orgs.get(id)!, { status: s }),
    managers: async (id) => desk.memberRows.filter((m) => m.org_id === id && m.role === "manager" && !m.removed_at).map((m) => m.account_id),
    events: async (id) => center.events.filter((e) => e.orgId === id).map((e) => e.action),
  };
}

const kysely = (): Made => ({
  store: new SqlApplyStore(db),
  account: () => testAccount(pg),
  org: async (id) => (await pg.query<OrgRow>("select * from orgs where id = $1", [id])).rows[0] ?? null,
  brand: async (id) => (await pg.query<OrgBrandRow>("select * from org_brand where org_id = $1", [id])).rows[0] ?? null,
  status: async (id, s) => void (await pg.query("update orgs set status = $2 where id = $1", [id, s])),
  managers: async (id) => (await pg.query<{ account_id: string }>("select account_id from org_members where org_id = $1 and role = 'manager' and removed_at is null", [id])).rows.map((r) => r.account_id),
  events: async (id) => (await pg.query<{ action: string }>("select action from org_events where org_id = $1 order by id", [id])).rows.map((r) => r.action),
});

const application = (accountId: string, over: Partial<NewApplication> = {}): NewApplication => ({
  id: newOrgId(),
  name: "Дом культуры «Рассвет»",
  kind: "community",
  country: "KZ",
  city: "Алматы",
  tz: "Asia/Almaty",
  contactEnc: "v1.1.x.x",
  accountId,
  ...over,
});

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("заявки и оформление: %s", (_kind, make) => {
  const applied = async (m: Made, over: Partial<NewApplication> = {}) => {
    const a = application(await m.account(), over);
    expect(await m.store.submit(a, boss(a.accountId))).toBe("ok");
    return a;
  };

  it("заявка: центр на проверке, заявитель — руководитель, запись в журнале; условия денег не заданы человеком", async () => {
    const m = make();
    const a = await applied(m);
    const org = (await m.org(a.id))!;
    expect(org).toMatchObject({ status: "review", name: a.name, country: "KZ", city: "Алматы", created_by: a.accountId, contact_enc: "v1.1.x.x", pin_login: false, setup_step: 0 });
    expect(org.submitted_at).toBeTruthy();
    expect(org.active_at).toBeNull();
    expect(await m.managers(a.id)).toEqual([a.accountId]);
    expect(await m.events(a.id)).toEqual(["center_applied"]);
  });

  it("вторая заявка, пока первая ждёт, не заводится; после отказа — можно", async () => {
    const m = make();
    const a = await applied(m);
    const again = application(a.accountId);
    expect(await m.store.submit(again, boss(a.accountId))).toBe("open");
    expect(await m.org(again.id)).toBeNull();
    expect(await m.store.decline(a.id, "Не нашли такой центр", team)).toBe("ok");
    expect(await m.store.submit(again, boss(a.accountId))).toBe("ok");
  });

  it("Россия: ни заявки, ни подтверждения, даже если строка уже в базе", async () => {
    const m = make();
    const ru = application(await m.account(), { country: "RU" });
    expect(await m.store.submit(ru, boss(ru.accountId))).toBe("closed");
    expect(await m.org(ru.id)).toBeNull();

    const a = await applied(m);
    if (_kind === "память") Object.assign((await m.org(a.id))!, { country: "RU" });
    else await pg.query("update orgs set country = 'RU' where id = $1", [a.id]);
    expect(await m.store.confirm(a.id, team)).toBe("closed");
    expect((await m.org(a.id))!.status).toBe("review");
    expect(await m.store.decline(a.id, "Пока не работаем в стране", team)).toBe("ok");
  });

  it("подтвердить и отклонить можно только «на проверке» и один раз", async () => {
    const m = make();
    const a = await applied(m);
    expect(await m.store.confirm(a.id, team)).toBe("ok");
    expect(await m.org(a.id)).toMatchObject({ status: "active" });
    expect((await m.org(a.id))!.active_at).toBeTruthy();
    expect(await m.store.confirm(a.id, team)).toBe("gone");
    expect(await m.store.decline(a.id, "поздно", team)).toBe("gone");
    expect(await m.events(a.id)).toEqual(["center_applied", "center_confirmed"]);
    for (const s of ORG_STATUSES.filter((x) => x !== "review")) {
      const b = await applied(m);
      await m.status(b.id, s);
      expect(await m.store.confirm(b.id, team), s).toBe("gone");
      expect(await m.store.decline(b.id, "причина", team), s).toBe("gone");
    }
    expect(await m.store.confirm(newOrgId(), team)).toBe("gone");
  });

  it("причина отказа остаётся у центра", async () => {
    const m = make();
    const a = await applied(m);
    await m.store.decline(a.id, "Напишите полное название", team);
    expect(await m.org(a.id)).toMatchObject({ status: "declined", decline_reason: "Напишите полное название" });
  });

  it("оформление: на проверке и в работе — да; отказ, уход и закрытие — нет; соседний центр не меняется", async () => {
    const m = make();
    const [a, other] = [await applied(m), await applied(m)];
    const patch = { name: "Клуб «Очаг»", city: null, langs: ["ru", "ko"], greeting: { ru: "Здравствуйте" }, color: "jade" as const, packs: ["koryo"], idle: "logo" as const };
    for (const s of ["review", "active"] as const) {
      await m.status(a.id, s);
      expect(await m.store.saveBrand(a.id, patch as never, boss(a.accountId)), s).toBe(true);
    }
    expect(await m.org(a.id)).toMatchObject({ name: "Клуб «Очаг»", city: null });
    expect(await m.brand(a.id)).toMatchObject({ langs: ["ru", "ko"], greeting: { ru: "Здравствуйте" }, color: "jade", packs: ["koryo"], logo_path: null });
    expect(await m.brand(other.id)).toBeNull();
    expect(await m.org(other.id)).toMatchObject({ name: other.name });
    for (const s of ["declined", "leaving", "closed"] as const) {
      await m.status(a.id, s);
      expect(await m.store.saveBrand(a.id, { ...patch, name: "Нет" } as never, team), s).toBe(false);
      expect(await m.store.setLogo(a.id, `org/${a.id}/x.png`, team), s).toBeUndefined();
      expect(await m.store.skipSetup(a.id, "logo", team), s).toBe(false);
    }
    expect(await m.org(a.id)).toMatchObject({ name: "Клуб «Очаг»" });
  });

  it("логотип: возвращает прежний путь, убирается, в журнале — без пути", async () => {
    const m = make();
    const a = await applied(m);
    const [one, two] = [`org/${a.id}/1.png`, `org/${a.id}/2.png`];
    expect(await m.store.setLogo(a.id, one, team)).toBeNull();
    expect(await m.store.setLogo(a.id, two, team)).toBe(one);
    expect((await m.brand(a.id))!.logo_path).toBe(two);
    expect(await m.store.setLogo(a.id, null, team)).toBe(two);
    expect((await m.brand(a.id))!.logo_path).toBeNull();
    expect((await m.events(a.id)).slice(1)).toEqual(["logo_saved", "logo_saved", "logo_removed"]);
  });

  it("пропуск шага: логотип и сотрудники отмечаются порознь и не мешают друг другу", async () => {
    const m = make();
    const a = await applied(m);
    expect(await m.store.skipSetup(a.id, "people", team)).toBe(true);
    let step = (await m.org(a.id))!.setup_step;
    expect([skipped(step, "logo"), skipped(step, "people")]).toEqual([false, true]);
    expect(await m.store.skipSetup(a.id, "logo", team)).toBe(true);
    expect(await m.store.skipSetup(a.id, "logo", team)).toBe(true);
    step = (await m.org(a.id))!.setup_step;
    expect([skipped(step, "logo"), skipped(step, "people")]).toEqual([true, true]);
    expect((await m.events(a.id)).filter((e) => e === "setup_skipped")).toHaveLength(2);
  });
});
