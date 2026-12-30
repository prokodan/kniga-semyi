// #1905: под «Заказать печать» — правда о деньгах: куплена ли печать, сколько доплатить, платит ли центр вообще.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { makeT } from "@/lib/i18n/translate";
import type { PrintOffer } from "@/lib/centers/invoices";
import { paysText } from "./pays";

const t = makeT("ru");
const add: PrintOffer = { kind: "add", add: { printKzt: 25_970, paidKzt: 9_990, addKzt: 15_980 } };

describe("кто платит за печать", () => {
  it("печать не куплена — сумма доплаты, а не «уже куплены»", () => {
    const text = paysText(t, { free: false, left: 0, offer: add });
    expect(text).toMatch(/15\s980/);
    expect(text).toContain("Семья не платит");
    expect(text).not.toContain("куплены");
  });
  it("есть печатные на балансе — уже куплены", () => expect(paysText(t, { free: false, left: 2, offer: null })).toContain("уже куплены"));
  it("доплаты нет или счёт ждёт оплаты — просто «Платит центр»", () => {
    expect(paysText(t, { free: false, left: 0, offer: null })).toBe("Платит центр. Семья не платит.");
    expect(paysText(t, { free: false, left: 0, offer: { kind: "wait" } as PrintOffer })).toBe("Платит центр. Семья не платит.");
  });
  it("центр печатает по договорённости — прежний текст", () => expect(paysText(t, { free: true, left: 0, offer: null })).toBe(t("cd.p.free")));
});
