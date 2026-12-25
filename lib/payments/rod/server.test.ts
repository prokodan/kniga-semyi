// Р6а: сборка для сервера — флаги, защита до ответа юриста и настоящий счёт «первая книга аккаунта». Путь — как у людей: Род, POST
// /api/families и POST /api/checkout (память процесса). Правила денег — rod-money.test.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined), set: (n: string, v: string) => void jar.set(n, v) }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
const auth = vi.hoisted(() => ({ me: null as string | null, members: [] as { family_id: string; account_id: string; role: string }[] }));
vi.mock("@/lib/auth/server", async (orig) => {
  const of = (family: string) => auth.members.filter((m) => m.family_id === family);
  const service = {
    role: async (family: string, account: string) => of(family).find((m) => m.account_id === account)?.role ?? null,
    bookOwner: async (family: string) => of(family).find((m) => m.role === "owner")?.account_id ?? null,
    hasOwner: async (family: string) => of(family).some((m) => m.role === "owner"),
    myFamilies: async (account: string) => auth.members.filter((m) => m.account_id === account).map((m) => ({ family_id: m.family_id, name: "Книга", role: m.role, created_at: new Date(1_700_000_000_000).toISOString() })),
    emailHmacOf: async () => null,
    claimForSession: async (me: { accountId: string }, family: string) => (auth.members.push({ family_id: family, account_id: me.accountId, role: "owner" }), "claimed"),
  };
  return { ...(await orig<typeof import("@/lib/auth/server")>()), accountsOn: () => true, authService: () => ({ ok: true, service }), currentAccount: async () => (auth.me ? { accountId: auth.me, fresh: true, service } : null) };
});

const show = vi.hoisted(() => ({ raw: null as string | null }));
vi.mock("@/lib/show/server", async (orig) => {
  const { CLOSED, OPEN, parseShow } = await import("@/lib/show/state");
  return { ...(await orig<typeof import("@/lib/show/server")>()), showNow: async () => parseShow(show.raw, process.env.SHOW_CLOSED === "1" ? CLOSED : OPEN) };
});
const listed = (...ids: string[]) => JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, accounts: ids.map((id) => ({ id, at: "2026-12-25T00:00:00.000Z", by: id })) });

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { rodStore, type MemoryRodStore } from "@/lib/db/rod";
import { rodService } from "@/lib/rod/service";
import { rodDiscountBuilt } from "@/lib/rod/shown";
import { join, type TestBook } from "@/lib/rod/testing/bed";
import { serverPayments } from "../server";
import { BOOK_ITEM, rodMoney, rodOffer, rodPerk, rodScreen } from "./server";

const OLD = "payments_v2,accounts_v1,rod_v1";
const FULL = 14_900;
const LESS = 11_920;
type Guest = TestBook & { token: string };
const g = globalThis as unknown as { __authMemory?: unknown; __entityMemory?: Map<string, unknown> };
beforeEach(() => {
  show.raw = null;
  vi.stubEnv("SHOW_CLOSED", "");
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", `${OLD},rod_discount`);
  auth.members = [];
  g.__authMemory = { members: auth.members };
  g.__entityMemory ??= new Map();
});

async function book(owner: string = crypto.randomUUID(), from?: Guest): Promise<Guest> {
  auth.me = owner;
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Рассказчик");
  if (from) form.set("payer", from.token);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  const r = (await res.json()) as { familyId: string; token: string };
  const person = crypto.randomUUID();
  g.__entityMemory!.set(person, { id: person, family_id: r.familyId, kind: "person" });
  return { ...r, accountId: owner, people: [person], storyteller: "" };
}
async function call(b: Guest, body: Record<string, unknown>) {
  auth.me = b.accountId;
  const res = await checkout(new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify({ plan: "digital-2", ...body }) }));
  expect(res.status).toBeLessThan(300);
  return (await res.json()) as { orderId: string; amountKzt: number; preview?: { amountKzt: number; lines: { rule: string | null }[] } };
}
const price = async (b: Guest) => (await call(b, { preview: true })).preview!;
const buy = (b: Guest) => call(b, { idempotencyKey: crypto.randomUUID() });
const slots = () => (rodStore() as MemoryRodStore).discounts.length;

describe("скидка и зачёт Рода на сервере", () => {
  it("показали = взяли: 11 920 ₸; вторая книга той же семьи — по правилу «второй книги», не Рода; family_payers не тронут", async () => {
    for (const flags of [`${OLD},rod_discount`, `${OLD},rod_discount,books_nav`]) {
      vi.stubEnv("FLAGS_ON", flags);
      const a = await book();
      await buy(a);
      const b = await book();
      await join(rodService()!, a, b);
      expect(await price(b)).toMatchObject({ amountKzt: LESS, lines: [{ rule: "rod" }] });
      expect((await buy(b)).amountKzt).toBe(LESS);
      expect([await memoryPaymentsStore().payerGroup(b.familyId), await memoryPaymentsStore().payerFamilies(a.familyId)]).toEqual([[], []]);
      const b2 = await book(b.accountId, b);
      expect((await price(b2)).lines).toMatchObject([{ rule: "second_book" }]);
      const b3 = await book(b.accountId);
      expect((await rodOffer(b3.familyId))!.discount.state).toBe("off");
    }
  });

  it("не первая книга аккаунта — и без books_nav: счёт свой, по владельцу", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    await buy(b);
    const b2 = await book(b.accountId);
    await join(rodService()!, a, b2);
    expect((await price(b2)).amountKzt).toBe(FULL);
    expect((await rodOffer(b2.familyId))!.discount).toEqual({ state: "off", why: "not_first" });
  });

  it("оплатили, потом «Да, это наши» — зачёт на 2 980 ₸ появляется сам; оператору он виден у заказа", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    const paid = await buy(b);
    expect(paid.amountKzt).toBe(FULL);
    await join(rodService()!, a, b);
    expect((rodStore() as MemoryRodStore).credits.find((c) => c.account_id === b.accountId)).toMatchObject({ amount_kzt: 2_980, state: "pending", order_id: paid.orderId });
    expect(await rodMoney()!.creditFor(paid.orderId)).toMatchObject({ kzt: 2_980, state: "pending", spentKzt: 0 });
    await serverPayments().refund(paid.orderId, "family_request");
    expect((await rodOffer(b.familyId))!.creditState!.state).toBe("burned");
  });

  it("вторую книгу оплатили раньше подтверждения: зачёт — за первую, а не за ту, что вступила", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    await buy(b);
    await new Promise((r) => setTimeout(r, 5));
    const b2 = await book(b.accountId);
    await buy(b2);
    await join(rodService()!, a, b2);
    expect((await rodOffer(b2.familyId))!.creditState).toBeNull();
  });

  it("любой из трёх флагов выключен — цена прежняя, таблиц Рода не касаемся", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    await join(rodService()!, a, b);
    const before = slots();
    for (const flags of [OLD, "payments_v2,accounts_v1,rod_discount", "accounts_v1,rod_v1,rod_discount"]) {
      vi.stubEnv("FLAGS_ON", flags);
      expect([rodDiscountBuilt(), rodMoney(), await rodOffer(b.familyId)]).toEqual([false, null, null]);
    }
    vi.stubEnv("FLAGS_ON", OLD);
    expect((await price(b)).amountKzt).toBe(FULL);
    expect((await buy(b)).amountKzt).toBe(FULL);
    expect(slots()).toBe(before);
  });

  it("Ф3: закрытый показ — скидка и зачёт только когда обе семьи в списке; убрали любую — цена прежняя, экран о Роде молчит", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    await join(rodService()!, a, b);
    vi.stubEnv("SHOW_CLOSED", "1");
    const look = async () => [(await rodOffer(b.familyId))?.discount.state ?? null, (await price(b)).amountKzt];
    expect(await look()).toEqual([null, FULL]);
    show.raw = listed(a.accountId, b.accountId);
    expect(await look()).toEqual(["on", LESS]);
    show.raw = listed(b.accountId); // убрали того, кто пригласил
    expect((await look())[1]).toBe(FULL);
    show.raw = listed(a.accountId);
    expect(await look()).toEqual([null, FULL]);
    expect((await buy(b)).amountKzt).toBe(FULL);
  });

  it("сбой чтения Рода оплату не останавливает: цена полная, обещания нет", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    await join(rodService()!, a, b);
    const spy = vi.spyOn(rodStore() as MemoryRodStore, "world").mockRejectedValue(new Error("нет базы"));
    try {
      expect((await price(b)).amountKzt).toBe(FULL);
      expect((await rodOffer(b.familyId))!.discount.state).toBe("off");
      expect((await buy(b)).amountKzt).toBe(FULL);
    } finally {
      spy.mockRestore();
    }
  });

  it("Р6б: экран — тот же вид, что цена заказа; причина отказа наружу не выходит; без любого из флагов вида нет", async () => {
    const a = await book();
    await buy(a);
    const b = await book();
    expect(await rodScreen(b.familyId, BOOK_ITEM)).toEqual({ rod: null, credit: null, waiting: null, note: null, heldBy: null });
    await join(rodService()!, a, b);
    expect(await rodScreen(b.familyId, BOOK_ITEM)).toMatchObject({ rod: { pct: 20 }, note: null });
    // экран открыли до подтверждения — заказ на старую сумму не создаётся, на новую — проходит
    await expect(call(b, { idempotencyKey: crypto.randomUUID(), expectKzt: FULL })).rejects.toThrow();
    expect((await call(b, { idempotencyKey: crypto.randomUUID(), expectKzt: LESS })).amountKzt).toBe(LESS);
    for (const flags of [OLD, "payments_v2,accounts_v1,rod_discount", "accounts_v1,rod_v1,rod_discount"]) {
      vi.stubEnv("FLAGS_ON", flags);
      expect(await rodScreen(b.familyId, BOOK_ITEM)).toBeNull();
    }
  });

  it("Р6б: письмо «вас приняли» — скидка до оплаты, зачёт за оплаченную раньше; ждёт, не положено или флаг выключен — ничего", async () => {
    const a = await book();
    await buy(a);
    const [b, c] = [await book(), await book()];
    await buy(c);
    expect([await rodPerk(a.familyId), await rodPerk(b.familyId), await rodPerk(c.familyId)]).toEqual([null, null, null]);
    const s = rodService()!;
    await join(s, a, b);
    await join(s, a, c);
    expect([await rodPerk(a.familyId), await rodPerk(b.familyId), await rodPerk(c.familyId)]).toEqual([null, "discount", "credit"]);
    vi.stubEnv("FLAGS_ON", OLD);
    expect([await rodPerk(b.familyId), await rodPerk(c.familyId)]).toEqual([null, null]);
  });
});
