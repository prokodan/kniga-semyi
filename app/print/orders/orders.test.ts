// П2 (docs/v3/PRINT.md §5–§6): действия и файл типографии на хранилище в памяти. Чужой заказ — 404, двойное нажатие и два сотрудника — один
// шаг, журнал — до выдачи, а в ответах нет наших денег, семьи и центра.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ entry: null as unknown, refuse: null as null | string, orders: null as unknown, desk: null as unknown, files: null as unknown, to: null as unknown }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  notFound: () => {
    throw new Error("404");
  },
}));
vi.mock("@/lib/authz/server", () => {
  class AuthzError extends Error {
    constructor(readonly verdict: string) {
      super(verdict);
    }
  }
  return {
    AuthzError,
    authzStatus: (e: AuthzError) => (e.verdict === "off" ? 404 : e.verdict === "no_actor" ? 401 : 403),
    requirePartner: async () => {
      if (h.refuse) throw new AuthzError(h.refuse);
      return h.entry;
    },
  };
});
vi.mock("@/lib/db/print/orders", () => ({ printOrders: () => h.orders }));
vi.mock("@/lib/db/print/partner", () => ({ printDesk: () => h.desk }));
vi.mock("@/lib/print/file", () => ({ printFiles: () => h.files }));
vi.mock("@/lib/payments/delivery-server", () => ({ readDelivery: async () => h.to }));
vi.mock("@/lib/db/centers/care", () => ({ requireCareStore: () => ({ teamPrint: async () => null }) }));
vi.mock("@/lib/centers/print", () => ({ deliveryOf: () => null }));

import { GET } from "@/app/api/print/orders/[id]/file/[part]/route";
import { newPrintMemory, partnerRow, type PrintMemory } from "@/lib/db/print/memory";
import { MemoryPrintOrders } from "@/lib/db/print/orders/memory";
import { MemoryPrintDesk } from "@/lib/db/print/partner/memory";
import { acceptManyAction, addressAction, moveAction, sayAction } from "./actions";

const SECRET = "СЕКРЕТ";
let m: PrintMemory;
let orders: MemoryPrintOrders;
let mine: string;
let other: string;
const enter = (partnerId: string) => {
  h.entry = { actor: { kind: "partner", partnerId, role: "print_staff", accountId: "acc-1" }, partner: m.print_partners.find((p) => p.id === partnerId) };
};

beforeEach(() => {
  m = newPrintMemory();
  const [a, b] = [partnerRow({ status: "active" }), partnerRow({ status: "active" })];
  m.print_partners.push(a, b);
  [mine, other] = [a.id, b.id];
  h.orders = orders = new MemoryPrintOrders(m, async () => true);
  h.desk = new MemoryPrintDesk(m);
  h.files = { open: async () => ({ body: new Uint8Array(600_000).fill(7), name: `${SECRET}.pdf` }) };
  h.to = { name: "Тест Тестов", phone: "+70000000000", address: "ул. Пример, 1", comment: SECRET };
  h.refuse = null;
  enter(mine);
});

const order = async (partnerId = mine, file = true) => {
  const { order: o } = await orders.create({
    source: "family", orderId: crypto.randomUUID(), familyId: crypto.randomUUID(), country: "KZ", kind: "standard", copies: 2,
    file: file ? { id: crypto.randomUUID(), pages: 120, bw: 110, color: 2, photo: 8 } : null,
    assign: { partnerId, tariffId: null, sum: 14_600, currency: "KZT", leadDays: 7 },
  });
  return o;
};
const form = (o: Record<string, string | string[]>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) fd.append(k, x);
  return fd;
};
const run = (p: Promise<unknown>) => p.then(() => "ничего", (e: Error) => e.message);
const press = async (id: string, move: string, extra: Record<string, string> = {}) =>
  run(moveAction(form({ id, move, rev: String((await orders.get(id))!.rev), key: crypto.randomUUID(), ...extra })));
const get = (id: string, part: string) => GET(new Request("http://x"), { params: Promise.resolve({ id, part }) });

describe("шаги", () => {
  it("весь путь: принят → файл → печать → готов → трек → доставлен", async () => {
    const { id } = await order();
    const ok = `→ /print/orders/${id}?r=ok`;
    for (const [move, extra] of [["accept"], ["file_ok"], ["start_print"], ["ready"], ["send", { tracking: "KZ123", carrier: "Почта" }], ["deliver"]] as [string, Record<string, string>?][]) expect(await press(id, move, extra), move).toBe(ok);
    expect(await orders.get(id)).toMatchObject({ status: "delivered", tracking: "KZ123" });
  });

  it("двойное нажатие — один шаг; второй сотрудник видит, что заказ ушёл дальше", async () => {
    const o = await order();
    const same = form({ id: o.id, move: "accept", rev: String(o.rev), key: "k1" });
    expect(await Promise.all([run(moveAction(same)), run(moveAction(same))])).toEqual([`→ /print/orders/${o.id}?r=ok`, `→ /print/orders/${o.id}?r=ok`]);
    expect(await run(moveAction(form({ id: o.id, move: "accept", rev: String(o.rev), key: "k2" })))).toBe(`→ /print/orders/${o.id}?r=stale`);
    expect((await orders.events(o.id)).filter((e) => e.action === "accept")).toHaveLength(1);
  });

  it("чужой заказ — 404: шаг, сообщение, файл, адрес", async () => {
    const o = await order(other);
    expect(await press(o.id, "accept")).toBe("404");
    expect(await run(sayAction(form({ id: o.id, text: "привет", key: crypto.randomUUID() })))).toBe("404");
    expect((await get(o.id, "block")).status).toBe(404);
    expect(await addressAction(null, form({ id: o.id }))).toEqual({ ok: false });
    expect(await orders.get(o.id)).toMatchObject({ status: "new" });
    expect([m.print_messages, m.print_access]).toEqual([[], []]);
  });

  it("наших шагов типография не делает; без причины, трека и файла — понятный отказ", async () => {
    const o = await order(mine, false);
    for (const move of ["cancel", "handover", "file_fixed", "assign"]) expect(await press(o.id, move), move).toMatch(/r=(stale|need_reason)$/);
    expect(await press(o.id, "взлом")).toBe("404");
    expect(await press(o.id, "decline")).toMatch(/r=need_reason$/);
    await press(o.id, "accept");
    expect(await press(o.id, "file_ok")).toMatch(/r=nofile$/);
    expect(await orders.get(o.id)).toMatchObject({ status: "accepted" });
  });

  it("снятый сотрудник и чужая роль ничего не меняют", async () => {
    const o = await order();
    h.refuse = "no_actor";
    expect(await press(o.id, "accept")).toBe("→ /print");
    h.refuse = "forbidden";
    expect(await press(o.id, "accept")).toMatch(/r=denied$/);
    expect(await addressAction(null, form({ id: o.id }))).toEqual({ ok: false });
    expect((await get(o.id, "block")).status).toBe(403);
    expect(await orders.get(o.id)).toMatchObject({ status: "new" });
  });
});

describe("несколько заказов сразу", () => {
  it("принимает отмеченные, изменившиеся и чужие считает отдельно", async () => {
    const [a, b, gone, foreign] = [await order(), await order(), await order(), await order(other)];
    await press(gone.id, "accept");
    const pick = [a, b, gone, foreign].map((o) => `${o.id}:${o.rev}`);
    const fd = form({ pick: [...pick, "мусор"], key: crypto.randomUUID() });
    expect(await run(acceptManyAction(fd))).toBe("→ /print?tab=new&done=2&rest=3");
    expect(await run(acceptManyAction(fd))).toBe("→ /print?tab=new&done=2&rest=3"); // повтор той же формы
    expect(await orders.get(foreign.id)).toMatchObject({ status: "new" });
    expect(await run(acceptManyAction(form({ key: "k" })))).toBe("→ /print?tab=new&r=none");
  });
});

describe("файл и адрес", () => {
  it("файл — после «Принят», каждое открытие в журнале, в имени только номер", async () => {
    const o = await order();
    expect((await get(o.id, "block")).status).toBe(404);
    await press(o.id, "accept");
    const r = await get(o.id, "block");
    expect([r.status, r.headers.get("content-disposition"), r.headers.get("cache-control")]).toEqual([200, `attachment; filename="${o.number}-block.pdf"`, "private, no-store"]);
    expect((await r.arrayBuffer()).byteLength).toBe(600_000);
    await get(o.id, "cover");
    expect(m.print_access.map((a) => [a.what, a.side, a.actor])).toEqual([["block", "partner", "acc-1"], ["cover", "partner", "acc-1"]]);
    expect((await get(o.id, "снимок")).status).toBe(404);
    expect((await get("1", "block")).status).toBe(404);
  });

  it("журнал не записался — файла и адреса нет", async () => {
    const o = await order();
    for (const s of ["accept", "file_ok", "start_print", "ready"]) await press(o.id, s);
    h.desk = { logAccess: async () => { throw new Error("база"); } };
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await get(o.id, "block")).status).toBe(503);
    expect(await addressAction(null, form({ id: o.id }))).toEqual({ ok: false });
  });

  it("адрес — только «Готов» и «Отправлен», без лишних полей", async () => {
    const o = await order();
    const ask = () => addressAction(null, form({ id: o.id }));
    for (const s of ["accept", "file_ok", "start_print"]) {
      expect(await ask(), s).toEqual({ ok: false });
      await press(o.id, s);
    }
    await press(o.id, "ready");
    expect(await ask()).toEqual({ ok: true, name: "Тест Тестов", phone: "+70000000000", address: "ул. Пример, 1" });
    await press(o.id, "send", { tracking: "KZ1" });
    expect((await ask())?.ok).toBe(true);
    await press(o.id, "deliver");
    expect(await ask()).toEqual({ ok: false });
    expect(m.print_access.map((a) => a.what)).toEqual(["delivery", "delivery"]);
  });
});

describe("переписка", () => {
  it("повтор той же формы не удваивает, пустое и длинное не уходит", async () => {
    const o = await order();
    const fd = form({ id: o.id, text: "Можно матовую ламинацию?", key: crypto.randomUUID() });
    expect(await run(sayAction(fd))).toBe(`→ /print/orders/${o.id}?r=said#chat`);
    await run(sayAction(fd));
    expect(m.print_messages).toHaveLength(1);
    for (const text of ["  ", "я".repeat(2_001)]) expect(await run(sayAction(form({ id: o.id, text, key: "k" })))).toMatch(/r=text#chat$/);
  });
});
