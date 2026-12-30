// П2 (docs/v3/PRINT.md §5): один контракт кабинета типографии на память и на Kysely (PGlite, все миграции): люди, приглашения, переписка,
// журнал открытий. Главное: чужой партнёр ничего не видит и не меняет, последний руководитель остаётся, повтор не удваивает.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { chatOf, messageText } from "@/lib/print/messages";
import { INVITE_DAYS, MAX_PRINT_INVITES, type NewPartnerInvite, type PrintDesk } from "@/lib/print/partner/desk";
import { inviteToPartner, joinPartner, openInvite, type InviteDeps } from "@/lib/print/partner/invites";
import type { PrintOrderStore } from "@/lib/print/orders";
import { newPrintMemory, partnerRow, type PrintMemory } from "../memory";
import { MemoryPrintOrders } from "../orders/memory";
import { SqlPrintOrders } from "../orders/sql";
import { MemoryPrintDesk } from "./memory";
import { SqlPrintDesk } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const hex = () => (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");

interface Kit {
  s: PrintDesk;
  orders: PrintOrderStore;
  partner(status?: "active" | "closed"): Promise<string>;
  close(id: string): Promise<void>;
  account(emailHmac?: string): Promise<string>;
  /** Оплаченный заказ книги: на него ссылается тираж. */
  paid(): Promise<{ orderId: string; familyId: string }>;
  /** Строки журналов партнёра: кто и что. */
  log(partnerId: string): Promise<string[]>;
  access(orderId: string): Promise<string[]>;
}

const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m: PrintMemory = newPrintMemory();
      return {
        s: new MemoryPrintDesk(m),
        orders: new MemoryPrintOrders(m, async () => true),
        async partner(status = "active") {
          const row = partnerRow({ status });
          m.print_partners.push(row);
          return row.id;
        },
        async close(id) {
          m.print_partners.find((p) => p.id === id)!.status = "closed";
        },
        account: async () => crypto.randomUUID(),
        paid: async () => ({ orderId: crypto.randomUUID(), familyId: crypto.randomUUID() }),
        log: async (p) => m.print_log.filter((r) => r.partner_id === p).map((r) => `${r.side} ${r.action}`),
        access: async (o) => m.print_access.filter((r) => r.print_order_id === o).map((r) => `${r.side} ${r.actor} ${r.what}`),
      };
    },
  ],
  [
    "Kysely",
    () => ({
      s: new SqlPrintDesk(db),
      orders: new SqlPrintOrders(db),
      partner: async (status = "active") => (await db.insertInto("print_partners").values({ name: "Тестовая типография", status }).returning("id").executeTakeFirstOrThrow()).id,
      async close(id) {
        await db.updateTable("print_partners").set({ status: "closed" }).where("id", "=", id).execute();
      },
      async account(emailHmac = hex()) {
        return (await db.insertInto("accounts").values({ email_hmac: emailHmac, email_enc: "v1.test" }).returning("id").executeTakeFirstOrThrow()).id;
      },
      async paid() {
        const familyId = crypto.randomUUID();
        await db.insertInto("families").values({ id: familyId, name: "Тест" }).execute();
        const row = { family_id: familyId, status: "paid", amount_kzt: 33_900, price_version: "2026-12-05", provider: "demo", idempotency_key: `k-${crypto.randomUUID()}` };
        return { familyId, orderId: (await db.insertInto("orders").values(row).returning("id").executeTakeFirstOrThrow()).id };
      },
      log: async (p) => (await db.selectFrom("print_log").select(["side", "action"]).where("partner_id", "=", p).orderBy("id").execute()).map((r) => `${r.side} ${r.action}`),
      access: async (o) => (await db.selectFrom("print_access").select(["side", "actor", "what"]).where("print_order_id", "=", o).orderBy("id").execute()).map((r) => `${r.side} ${r.actor} ${r.what}`),
    }),
  ],
];

const US = { side: "us", id: "s_1" } as const;
const invite = (o: Partial<NewPartnerInvite> = {}): NewPartnerInvite => ({
  id: crypto.randomUUID(),
  emailHmac: hex(),
  emailEnc: "v1.test",
  role: "staff",
  tokenHmac: hex(),
  expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString(),
  ...o,
});

describe.each(kits)("кабинет типографии — %s", (_name, make) => {
  let k: Kit;
  let p: string;
  let other: string;
  beforeEach(async () => {
    k = make();
    p = await k.partner();
    other = await k.partner();
  });

  /** Человек в кабинете — тем же путём, что и в жизни: приглашение → принял. */
  async function person(role: "manager" | "staff", partnerId = p) {
    const accountId = await k.account();
    const i = invite({ role });
    expect(await k.s.addInvite(partnerId, i, US)).toBe(true);
    expect(await k.s.acceptInvite(partnerId, i.id, accountId)).toBe("ok");
    return accountId;
  }
  async function order(partnerId = p) {
    const assign = { partnerId, tariffId: null, sum: 15_400, currency: "KZT", leadDays: 5 };
    return (await k.orders.create({ source: "family", ...(await k.paid()), country: "KZ", kind: "standard", copies: 1, assign })).order.id;
  }

  it("люди: роль, снятие, последний руководитель, чужой партнёр", async () => {
    const boss = await person("manager");
    const worker = await person("staff");
    const by = { side: "partner", id: boss } as const;
    expect((await k.s.people(p)).map((x) => [x.accountId, x.role]).sort()).toEqual([[boss, "manager"], [worker, "staff"]].sort());
    expect(await k.s.people(other)).toEqual([]);

    expect(await k.s.setRole(p, boss, "staff", by)).toBe("last_manager");
    expect(await k.s.remove(p, boss, by)).toBe("last_manager");
    expect(await k.s.setRole(other, worker, "manager", by)).toBe("not_found");
    expect(await k.s.remove(other, worker, by)).toBe("not_found");
    expect(await k.s.remove(p, "не-uuid", by)).toBe("not_found");

    expect(await k.s.setRole(p, worker, "manager", by)).toBe("ok");
    expect(await k.s.setRole(p, worker, "manager", by)).toBe("ok"); // двойное нажатие — одна строка журнала
    expect(await k.s.remove(p, boss, by)).toBe("ok");
    expect(await k.s.remove(p, boss, by)).toBe("not_found");
    expect((await k.s.people(p)).map((x) => x.accountId)).toEqual([worker]);
    expect((await k.log(p)).filter((x) => /role|removed/.test(x))).toEqual(["partner member_role", "partner member_removed"]);
  });

  it("два руководителя не снимут друг друга одновременно", async () => {
    const a = await person("manager");
    const b = await person("manager");
    const r = await Promise.all([k.s.remove(p, a, { side: "partner", id: b }), k.s.remove(p, b, { side: "partner", id: a })]);
    expect(r.sort()).toEqual(["last_manager", "ok"]);
    expect(await k.s.people(p)).toHaveLength(1);
  });

  it("приглашение: повтор на ту же почту гасит прежнее, отозванное, просроченное и чужое не принять", async () => {
    const emailHmac = hex();
    const first = invite({ emailHmac });
    const second = invite({ emailHmac });
    expect(await k.s.addInvite(p, first, US)).toBe(true);
    expect(await k.s.addInvite(p, second, US)).toBe(true);
    expect((await k.s.invites(p)).map((i) => i.id)).toEqual([second.id]);
    const me = await k.account();
    expect(await k.s.acceptInvite(p, first.id, me)).toBe("gone");
    expect(await k.s.acceptInvite(other, second.id, me)).toBe("gone");
    expect(await k.s.revokeInvite(other, second.id, US)).toBe(false);
    expect(await k.s.revokeInvite(p, second.id, US)).toBe(true);
    expect(await k.s.revokeInvite(p, second.id, US)).toBe(false);
    expect(await k.s.acceptInvite(p, second.id, me)).toBe("gone");

    const old = invite({ expiresAt: new Date(Date.now() - 1_000).toISOString() });
    await k.s.addInvite(p, old, US);
    expect(await k.s.invites(p)).toEqual([]);
    expect(await k.s.acceptInvite(p, old.id, me)).toBe("gone");
    expect(await k.s.people(p)).toEqual([]);
  });

  it("одну ссылку дважды не принять: второй получает «нет»", async () => {
    const i = invite();
    await k.s.addInvite(p, i, US);
    const [a, b] = [await k.account(), await k.account()];
    expect((await Promise.all([k.s.acceptInvite(p, i.id, a), k.s.acceptInvite(p, i.id, b)])).sort()).toEqual(["gone", "ok"]);
    expect(await k.s.people(p)).toHaveLength(1);
  });

  it("снятый возвращается новым приглашением; руководителя приглашение «сотрудник» не понижает", async () => {
    const boss = await person("manager");
    const worker = await person("staff");
    await k.s.remove(p, worker, US);
    const again = invite({ role: "manager" });
    await k.s.addInvite(p, again, US);
    expect(await k.s.acceptInvite(p, again.id, worker)).toBe("ok");
    const low = invite({ role: "staff" });
    await k.s.addInvite(p, low, US);
    expect(await k.s.acceptInvite(p, low.id, boss)).toBe("ok");
    expect((await k.s.people(p)).map((x) => x.role)).toEqual(["manager", "manager"]);
  });

  it(`живых приглашений не больше ${MAX_PRINT_INVITES}; закрытый партнёр никого не принимает`, async () => {
    const all = Array.from({ length: MAX_PRINT_INVITES }, () => invite());
    for (const i of all) expect(await k.s.addInvite(p, i, US)).toBe(true);
    expect(await k.s.addInvite(p, invite(), US)).toBe(false);
    expect(await k.s.addInvite(p, invite({ emailHmac: all[0]!.emailHmac }), US)).toBe(true); // повтор той же почте — замена
    await k.close(p);
    expect(await k.s.addInvite(p, invite(), US)).toBe(false);
    expect(await k.s.acceptInvite(p, all[1]!.id, await k.account())).toBe("gone");
  });

  it("переписка: повтор ключа — одно сообщение; чужой заказ молчит в обе стороны", async () => {
    const id = await order();
    const chat = chatOf(k.s);
    const key = crypto.randomUUID();
    const m = { orderId: id, partnerId: p, side: "partner", author: "a_1", text: "  Обложка \r\nготова ", id: key } as const;
    expect(await chat.send(m)).toBe(true);
    expect(await chat.send(m)).toBe(true);
    expect(await chat.send({ ...m, side: "us", id: undefined, text: "Спасибо" })).toBe(true);
    expect((await chat.list(id, p)).map((x) => [x.side, x.text])).toEqual([["partner", "Обложка \nготова"], ["us", "Спасибо"]]);
    expect(await chat.send({ ...m, partnerId: other, id: undefined })).toBe(false);
    expect(await chat.send({ ...m, orderId: crypto.randomUUID(), id: undefined })).toBe(false);
    expect(await chat.send({ ...m, text: " \n " })).toBe(false);
    expect(await chat.list(id, other)).toEqual([]);
    expect(await chat.list("не-uuid", p)).toEqual([]);
  });

  it("журнал открытий: строка только по своему заказу", async () => {
    const id = await order();
    expect(await k.s.logAccess({ orderId: id, partnerId: p, actor: "a_1", what: "block" })).toBe(true);
    expect(await k.s.logAccess({ orderId: id, partnerId: p, actor: "a_1", what: "delivery" })).toBe(true);
    expect(await k.s.logAccess({ orderId: id, partnerId: other, actor: "a_2", what: "block" })).toBe(false);
    expect(await k.access(id)).toEqual(["partner a_1 block", "partner a_1 delivery"]);
  });

  describe("ссылка из письма", () => {
    beforeEach(() => vi.stubEnv("TOKEN_PEPPER", "p2-test-pepper-0123456789abcdef-01"));
    afterEach(() => vi.unstubAllEnvs());

    const mails = new Map<string, string>(); // почта → HMAC
    const accounts = new Map<string, string>(); // аккаунт → HMAC
    const service: InviteDeps["service"] = {
      staffEmail: (e) => (e.includes("@") ? { emailHmac: mails.get(e) ?? (mails.set(e, hex()), mails.get(e)!), emailEnc: "v1.test" } : null),
      emailHmacOf: async (id) => accounts.get(id) ?? null,
    };
    const input = (email: string) => ({ partner: { id: p, name: "Тестовая типография", status: "active" as const }, email, role: "manager" as const, by: US, origin: "https://test.example", lang: "ru" });

    it("пришла → открылась → принял только адресат, второй раз не действует", async () => {
      const sent: { to: string; url: string }[] = [];
      const mail: NonNullable<InviteDeps["mail"]> = async (to, m) => {
        sent.push({ to, url: m.url });
        return {};
      };
      expect(await inviteToPartner({ service, desk: k.s, mail }, input("boss@test.example"))).toEqual({ ok: true });
      expect(sent).toHaveLength(1);
      const token = new URL(sent[0]!.url).pathname.split("/").at(-1)!;
      expect((await openInvite(token, k.s))?.partner.id).toBe(p);
      expect(await openInvite("0".repeat(64), k.s)).toBeNull();
      expect(await openInvite("../x", k.s)).toBeNull();

      const stranger = await k.account();
      accounts.set(stranger, hex());
      expect(await joinPartner(token, { accountId: stranger, service }, k.s)).toEqual({ r: "other" });
      const me = await k.account();
      accounts.set(me, mails.get("boss@test.example")!);
      expect(await joinPartner(token, { accountId: me, service }, k.s)).toEqual({ r: "ok", partnerId: p });
      expect((await joinPartner(token, { accountId: me, service }, k.s)).r).toBe("gone");
      expect(await inviteToPartner({ service, desk: k.s, mail }, input("boss@test.example"))).toEqual({ ok: false, code: "already" });
      expect(sent).toHaveLength(1);
    });

    it("письмо не ушло — приглашения нет; не почта — отказ", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const mail = async () => {
        throw new Error("smtp");
      };
      expect(await inviteToPartner({ service, desk: k.s, mail }, input("two@test.example"))).toEqual({ ok: false, code: "mail_off" });
      expect(await k.s.invites(p)).toEqual([]);
      expect(await inviteToPartner({ service, desk: k.s, mail }, input("не почта"))).toEqual({ ok: false, code: "bad_email" });
    });
  });
});

describe("текст сообщения", () => {
  it("края, переносы, длина в знаках", () => {
    expect(messageText("  a\r\nb\u0000 ")).toBe("a\nb");
    expect(messageText(" ")).toBeNull();
    expect(messageText("я".repeat(2_001))).toBeNull();
    expect(messageText("🙂".repeat(2_000))).toHaveLength(4_000);
  });
});
