// П7 (#2168): задание печати — на памяти печати: повторный тик ничего не дублирует, письма и сводки без лишнего.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { newPrintMemory, partnerRow } from "@/lib/db/print/memory";
import { MemoryPrintOrders } from "@/lib/db/print/orders/memory";
import { MemorySettleStore } from "@/lib/db/print/settle/memory";
import type { EnqueueSpec } from "@/lib/jobs/types";
import { CENTER_MAIL, centerMailText } from "@/lib/mail/centers";
import { PRINT_FAMILY } from "@/lib/mail/print/family";
import { PRINT_ORDERS } from "@/lib/mail/print/orders";
import type { PrintMove } from "../flow";
import { CENTER_SENT_MAIL, FAMILY_MAIL, KEEP_MAIL_MS, FRESH_DAYS, PARTNER_MAIL, trackingForMail, watchPrint, type WatchDeps } from "./watch";

const FRI = new Date("2027-01-15T10:00:00Z"); // пятница, 15:00 в Алматы
const at = (iso: string) => new Date(iso);

function rig() {
  const m = newPrintMemory();
  const gone = new Set<string>();
  const orders = new MemoryPrintOrders(m);
  const store = new MemorySettleStore(m, { refunded: async () => null, familyExists: async (id) => !gone.has(id) });
  const queue = new Map<string, EnqueueSpec>();
  const alerts: string[] = [];
  const partner = partnerRow({ name: "Тестовая типография" });
  m.print_partners.push(partner);
  const d: WatchDeps = {
    store,
    async enqueue(s) {
      if (queue.has(s.key!)) return "duplicate";
      queue.set(s.key!, s);
      return "queued";
    },
    alert: async (t) => void alerts.push(t),
    async cancel(o) {
      const r = await orders.move({ id: o.id, move: "cancel", side: "system", key: `deleted:${o.id}`, reason: "Книгу удалили до печати" });
      return r.ok ? "ok" : "failed";
    },
  };
  let n = 0;
  return {
    m,
    d,
    gone,
    alerts,
    store,
    partner: partner.id,
    steps: () => [...queue.values()].map((s) => `${s.kind}/${s.payload!.step}`),
    queue,
    async order(source: "family" | "center" = "family") {
      const base = { country: "KZ", kind: "standard" as const, copies: 1, familyId: crypto.randomUUID(), assign: { partnerId: partner.id, tariffId: null, sum: 15_400, currency: "KZT", leadDays: 5 } };
      const { order } = await orders.create(source === "family" ? { ...base, source, orderId: crypto.randomUUID() } : { ...base, source, orgPrintId: crypto.randomUUID(), orgRef: "A-1" }, FRI);
      return order;
    },
    async move(id: string, move: PrintMove, now: Date) {
      const r = await orders.move({ id, move, side: "us", key: `k${++n}`, now, reason: "Проверка", tracking: "KZ 000111" });
      if (!r.ok) throw new Error(r.code);
    },
  };
}

describe("задание печати", () => {
  let r: ReturnType<typeof rig>;
  beforeEach(() => {
    r = rig();
  });

  it("24 рабочих часа: в выходные молчим, в понедельник — одно предупреждение типографии и нам, повторный тик второго не шлёт", async () => {
    const o = await r.order();
    await watchPrint(r.d, at("2027-01-17T10:00:00Z"));
    expect(r.alerts).toEqual([]);
    const first = await watchPrint(r.d, at("2027-01-18T10:10:00Z"));
    expect(first.warned).toBe(1);
    for (const t of ["2027-01-18T10:20:00Z", "2027-01-19T06:00:00Z", "2027-01-25T06:00:00Z"]) expect((await watchPrint(r.d, at(t))).warned).toBe(0);
    expect(r.steps().filter((s) => s === `${PARTNER_MAIL}/not_accepted`)).toHaveLength(1);
    expect(r.alerts).toEqual([`Печать, сроки: №${o.number} — не принят за 24 рабочих часа. Раздел: Админка → Печать.`]);
  });

  it("два тика одновременно — одно предупреждение", async () => {
    await r.order();
    const now = at("2027-01-18T10:10:00Z");
    const both = await Promise.all([watchPrint(r.d, now), watchPrint(r.d, now)]);
    expect(both[0]!.warned! + both[1]!.warned!).toBe(1);
  });

  it("ночью о сроках не пишем — утром пишем", async () => {
    await r.order();
    expect((await watchPrint(r.d, at("2027-01-18T20:00:00Z"))).warned).toBe(0);
    expect((await watchPrint(r.d, at("2027-01-19T04:00:00Z"))).warned).toBe(1);
  });

  it("срок прошёл и два дня без трек-номера — по одному предупреждению; отправили — тишина", async () => {
    const o = await r.order();
    for (const m of ["accept", "file_ok", "start_print", "ready"] as const) await r.move(o.id, m, FRI);
    await watchPrint(r.d, at("2027-01-18T06:00:00Z"));
    await watchPrint(r.d, at("2027-01-23T06:00:00Z"));
    await watchPrint(r.d, at("2027-01-24T06:00:00Z"));
    expect(r.steps().filter((s) => s.startsWith(PARTNER_MAIL)).sort()).toEqual(["late", "no_tracking"].map((s) => `${PARTNER_MAIL}/${s}`));
    const before = r.alerts.length;
    await r.move(o.id, "send", at("2027-01-24T06:00:00Z"));
    await watchPrint(r.d, at("2027-01-30T06:00:00Z"));
    expect(r.alerts).toHaveLength(before);
  });

  it("очередь не приняла письмо — предупреждение повторится на следующем тике", async () => {
    await r.order();
    const now = at("2027-01-18T10:10:00Z");
    let threw = false;
    await watchPrint({ ...r.d, enqueue: async () => Promise.reject(new Error("нет связи")) }, now).catch(() => (threw = true));
    expect(threw).toBe(true);
    expect((await watchPrint(r.d, now)).warned).toBe(1);
  });

  it("семье — оплачено, в печати, отправлено, по одному разу; перепечатка писем не повторяет", async () => {
    const o = await r.order();
    for (const m of ["accept", "file_ok", "start_print", "defect", "reprint", "ready", "send"] as const) await r.move(o.id, m, FRI);
    for (const t of ["2027-01-15T11:00:00Z", "2027-01-15T11:10:00Z"]) await watchPrint(r.d, at(t));
    expect(r.steps().filter((s) => s.startsWith(FAMILY_MAIL))).toEqual(["paid", "printing", "sent"].map((s) => `${FAMILY_MAIL}/${s}`));
    expect(KEEP_MAIL_MS).toBeGreaterThan(FRESH_DAYS * 86_400_000);
  });

  it("книга из пакета центра: семье не пишем, типографии — да", async () => {
    await r.order("center");
    await watchPrint(r.d, at("2027-01-15T11:00:00Z"));
    expect(r.steps()).toEqual([`${PARTNER_MAIL}/new_order`]);
  });

  it("П6: центру — «книга в пути», один раз и на перепечатку не повторяется; о книге семьи центру не пишем", async () => {
    const [o, mine] = [await r.order("center"), await r.order()];
    for (const id of [o.id, mine.id]) for (const m of ["accept", "file_ok", "start_print", "ready", "send", "defect", "reprint", "ready", "send"] as const) await r.move(id, m, FRI);
    for (const t of ["2027-01-15T11:00:00Z", "2027-01-15T11:10:00Z"]) await watchPrint(r.d, at(t));
    const sent = [...r.queue.values()].filter((s) => s.kind === CENTER_SENT_MAIL);
    expect(sent.map((s) => s.payload)).toEqual([{ order: o.id }]);
  });

  it("книгу удалили до печати: заказ отменён, просьба о доплате снята, о сроках больше не пишем", async () => {
    const o = await r.order();
    await r.store.ask({ printOrderId: o.id, partnerId: r.partner, amount: 2_000, reason: "Плотная бумага", by: "x", now: FRI });
    r.gone.add(o.family_id!);
    const now = at("2027-01-18T10:10:00Z");
    expect(await watchPrint(r.d, now)).toMatchObject({ cancelled: 1, withdrawn: 1, warned: 0 });
    expect(await watchPrint(r.d, now)).toMatchObject({ cancelled: 0, withdrawn: 0, warned: 0 });
    expect(r.alerts).toEqual([`Печать: заказ №${o.number} отменён — книгу удалили до печати.`]);
  });

  it("в очереди только id и шаг: ни номера семьи, ни причины, ни сумм", async () => {
    const o = await r.order();
    await r.store.ask({ printOrderId: o.id, partnerId: r.partner, amount: 2_000, reason: "Плотная бумага", by: "x", now: FRI });
    const [s] = await r.store.surcharges({});
    await r.store.decide({ id: s!.id, accept: true, by: "x", now: FRI });
    await watchPrint(r.d, at("2027-01-15T11:00:00Z"));
    expect(r.steps()).toContain(`${PARTNER_MAIL}/surcharge_answer`);
    for (const q of r.queue.values()) {
      expect(Object.keys(q.payload!).filter((k) => !["step", "order", "partner", "due"].includes(k))).toEqual([]);
      expect(JSON.stringify(q)).not.toMatch(/бумага|15400|2000|15_400/);
    }
    expect(JSON.stringify([...r.queue.values()])).not.toContain(o.family_id!);
  });
});

describe("письма печати", () => {
  const LANGS = ["ru", "en", "kk", "ko", "uk", "tr"] as const;
  const text = (kind: keyof typeof CENTER_MAIL, lang: (typeof LANGS)[number]) => Object.values(centerMailText({ kind, center: "ЦЕНТР", url: "https://example.org/x", vars: { n: "KZ000111", date: "20.01.2027" } }, lang)).join(" ");

  it("ни партнёра в письме семье, ни денег и семьи — в письме типографии", () => {
    for (const lang of LANGS) {
      for (const kind of Object.keys(PRINT_FAMILY) as (keyof typeof PRINT_FAMILY)[]) expect(text(kind, lang)).not.toMatch(/типограф|print shop|баспахана|인쇄소|друкарн|matbaa|ЦЕНТР|₸|KZT/i);
      for (const kind of Object.keys(PRINT_ORDERS) as (keyof typeof PRINT_ORDERS)[]) expect(text(kind, lang)).not.toMatch(/ЦЕНТР|₸|KZT|прибыл|profit|\{/i);
      expect(text("print_family_sent", lang)).toContain("KZ000111");
    }
  });

  it("трек-номер, вписанный типографией, не станет в письме ссылкой", () => {
    expect(trackingForMail(" KZ 0001-11 ")).toBe("KZ 0001-11");
    expect(trackingForMail("https://evil.example/pay?x=1")).toBe("httpsevilexamplepayx1");
    expect(trackingForMail(null)).toBe("—");
  });
});
