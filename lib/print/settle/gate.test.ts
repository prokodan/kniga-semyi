// П7 (#2168): «Оплачено» и ответ на доплату — только после подтверждения и только со свежим кодом; отказ и сбой ничего не меняют.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => {
  class Refused extends Error {
    constructor(readonly verdict: string) {
      super(verdict);
    }
  }
  return { Refused, need: vi.fn(), settle: null as null | { markPaid: ReturnType<typeof vi.fn>; decide: ReturnType<typeof vi.fn> } };
});
vi.mock("@/lib/authz/server", () => ({ AuthzError: h.Refused, requirePrintStaff: h.need }));
vi.mock("./index", () => ({ printSettle: () => h.settle }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
}));
vi.mock("@/app/admin/_lib/super", () => ({
  actorRef: () => "staff:1",
  backWith: (path: string, kind: string, text: string) => {
    throw new Error(`${path} ${kind}: ${text}`);
  },
}));

import { markPaidAction } from "@/app/admin/print/money/actions";
import { decideSurchargeAction } from "@/app/admin/print/surcharges/actions";
import { hasFreshCode } from "./gate";

const PARTNER = "11111111-1111-4111-8111-111111111111";
const form = (o: Record<string, string>, yes = true) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  if (yes) fd.set("confirm", "yes");
  return fd;
};
const month = (yes = true) => form({ partner: PARTNER, month: "2027-01", currency: "KZT" }, yes);

beforeEach(() => {
  h.need.mockReset().mockResolvedValue({ kind: "superadmin", staffId: "1", via: "staff", grants: [], fresh: true });
  h.settle = { markPaid: vi.fn().mockResolvedValue(true), decide: vi.fn().mockResolvedValue("ok") };
});

describe("«Оплачено»", () => {
  it("просит право менять деньги и пишет, кто отметил", async () => {
    await expect(markPaidAction(month())).rejects.toThrow("/admin/print/money ok: Отмечено: январь 2027");
    expect(h.need).toHaveBeenCalledWith("print_prices");
    expect(h.settle!.markPaid).toHaveBeenCalledWith({ partnerId: PARTNER, month: "2027-01", currency: "KZT", by: "staff:1" });
  });

  it("без подтверждения, со старым кодом, без прав и с чужим месяцем — ничего не меняется", async () => {
    await expect(markPaidAction(month(false))).rejects.toThrow(" err: ");
    await expect(markPaidAction(form({ partner: PARTNER, month: "январь", currency: "KZT" }))).rejects.toThrow(" err: ");
    h.need.mockRejectedValue(new h.Refused("need_reauth"));
    await expect(markPaidAction(month())).rejects.toThrow("Войдите кодом");
    h.need.mockRejectedValue(new h.Refused("forbidden"));
    await expect(markPaidAction(month())).rejects.toThrow("Нет прав");
    h.need.mockRejectedValue(new h.Refused("off"));
    await expect(markPaidAction(month())).rejects.toThrow("404");
    expect(h.settle!.markPaid).not.toHaveBeenCalled();
  });

  it("второе нажатие и сбой базы — понятное слово", async () => {
    h.settle!.markPaid.mockResolvedValueOnce(false);
    await expect(markPaidAction(month())).rejects.toThrow("Отметить нельзя");
    vi.spyOn(console, "error").mockImplementationOnce(() => undefined);
    h.settle!.markPaid.mockRejectedValueOnce(new Error("нет связи"));
    await expect(markPaidAction(month())).rejects.toThrow("Ничего не изменилось");
  });
});

describe("ответ на доплату", () => {
  it("согласие и отказ; возвращаемся в карточку заказа, но не на чужой адрес", async () => {
    const back = `/admin/print/orders/${PARTNER}`;
    await expect(decideSurchargeAction(form({ id: "s1", accept: "1", back }))).rejects.toThrow(`${back} ok: Доплата согласована`);
    await expect(decideSurchargeAction(form({ id: "s1", accept: "0", back: "https://example.com" }))).rejects.toThrow("/admin/print/surcharges ok: Доплата отклонена");
    expect(h.settle!.decide.mock.calls.map(([o]) => o)).toEqual([
      { id: "s1", accept: true, by: "staff:1" },
      { id: "s1", accept: false, by: "staff:1" },
    ]);
  });

  it("уже решили или месяц закрыт — говорим, что ничего не изменилось", async () => {
    h.settle!.decide.mockResolvedValue("not_allowed");
    await expect(decideSurchargeAction(form({ id: "s1", accept: "1" }))).rejects.toThrow("Ответить уже нельзя");
    await expect(decideSurchargeAction(form({ id: "s1", accept: "1" }, false))).rejects.toThrow(" err: ");
    expect(h.settle!.decide).toHaveBeenCalledTimes(1);
  });
});

it("свежий код есть только у вошедшего почтой: запасной PIN не подходит", () => {
  const boss = { kind: "superadmin", staffId: "1", grants: [] } as const;
  expect(hasFreshCode({ ...boss, via: "staff", fresh: true })).toBe(true);
  expect(hasFreshCode({ ...boss, via: "staff" })).toBe(false);
  expect(hasFreshCode({ ...boss, via: "pin", fresh: true })).toBe(false);
});
