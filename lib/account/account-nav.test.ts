// А-шапка (#1663, флаг account_nav): шапка книги (что справа), имя и инициал, лента «Покупок».
import { describe, expect, it } from "vitest";
import type { OrderRow } from "@/lib/payments/store";
import { navHrefs, navState } from "./nav";
import { purchaseRows, receiptResendable } from "./orders";
import { cleanDisplayName, initialOf, NAME_MAX } from "./profile";

describe("navState — что стоит справа в шапке книги", () => {
  const base = { flagOn: true, accountsReady: true, signedIn: null, hasOwner: false } as const;
  it("флаг выключен, вход не настроен или экран интервью — ничего (шапка как раньше)", () => {
    expect(navState({ ...base, flagOn: false })).toBeNull();
    expect(navState({ ...base, accountsReady: false })).toBeNull();
    expect(navState({ ...base, interview: true, signedIn: { initial: "А" } })).toBeNull();
  });
  it("вошёл — меню с инициалом, владелец ли книги — неважно", () => {
    expect(navState({ ...base, signedIn: { initial: "А" }, hasOwner: true })).toEqual({ kind: "menu", initial: "А", photo: null });
    expect(navState({ ...base, signedIn: { initial: "А", photo: "/p.jpg" }, hasOwner: null })).toEqual({ kind: "menu", initial: "А", photo: "/p.jpg" });
  });
  it("не вошёл: владельца нет — «Сохранить книгу»; есть — «Войти»; не знаем — ничего", () => {
    expect(navState(base)).toEqual({ kind: "save" });
    expect(navState({ ...base, hasOwner: true })).toEqual({ kind: "login" });
    expect(navState({ ...base, hasOwner: null })).toBeNull();
  });
  it("адреса: claim по ссылке книги, вход — с возвратом на хаб", () => {
    expect(navHrefs("abc")).toEqual({ save: "/account/claim/abc", login: "/login?next=%2Ff%2Fabc" });
  });
});

describe("имя и инициал", () => {
  it("пробелы схлопываются, пустое — стереть", () => {
    expect(cleanDisplayName("  Анна   Ким ")).toEqual({ ok: true, name: "Анна Ким" });
    expect(cleanDisplayName(" \n ")).toEqual({ ok: true, name: null });
  });
  it("длиннее предела, разметка, управляющие символы и не строка — отказ", () => {
    expect(cleanDisplayName("я".repeat(NAME_MAX))).toEqual({ ok: true, name: "я".repeat(NAME_MAX) });
    expect(cleanDisplayName("я".repeat(NAME_MAX + 1))).toEqual({ ok: false, error: "long" });
    expect(cleanDisplayName("<script>")).toEqual({ ok: false, error: "bad" });
    expect(cleanDisplayName("a\u0007b")).toEqual({ ok: false, error: "bad" });
    expect(cleanDisplayName(42)).toEqual({ ok: false, error: "bad" });
  });
  it("инициал: имя → почта (маска) → «•»; заглавная по языку буквы", () => {
    expect(initialOf("анна", "d•••@g•••.com")).toBe("А");
    expect(initialOf("ә", null)).toBe("Ә");
    expect(initialOf(null, "d•••@g•••.com")).toBe("D");
    expect(initialOf("  ", "")).toBe("•");
    expect(initialOf("한별", null)).toBe("한");
  });
});

describe("«Покупки» — лента заказов", () => {
  const order = (o: Partial<OrderRow> & Pick<OrderRow, "id" | "number" | "status">): OrderRow =>
    ({
      mode: "live",
      items: [{ sku: "book.standard", title: "Книга", totalKzt: 30000 }],
      amount_kzt: 30000,
      discount_kzt: 0,
      refunded_kzt: 0,
      paid_at: null,
      created_at: "2026-12-01T10:00:00Z",
      number_region: null,
      ...o,
    }) as OrderRow;
  const books = [
    { family_id: "f1", name: "Книга один" },
    { family_id: "f2", name: "Книга два" },
  ];
  it("только оплаченные и возвраты; новые сверху; книга и позиции на месте", () => {
    const rows = purchaseRows(
      books,
      new Map([
        ["f1", [order({ id: "a", number: 1, status: "paid", paid_at: "2026-12-02T10:00:00Z" }), order({ id: "b", number: 2, status: "pending" })]],
        ["f2", [order({ id: "c", number: 3, status: "refunded", paid_at: "2026-12-05T10:00:00Z", refunded_kzt: 30000 }), order({ id: "d", number: 4, status: "failed" })]],
      ]),
    );
    expect(rows.map((r) => r.orderId)).toEqual(["c", "a"]);
    expect(rows[0]).toMatchObject({ bookName: "Книга два", status: "refunded", refundedKzt: 30000, ref: "3", paid: true });
    expect(rows[1]!.items).toEqual([{ title: "Книга", totalKzt: 30000 }]);
  });
  it("книги без заказов и чужие заказы (нет книги в списке) — не показываются", () => {
    expect(purchaseRows(books.slice(0, 1), new Map([["f2", [order({ id: "x", number: 9, status: "paid" })]]]))).toEqual([]);
  });
  it("чек повторно — только настоящим деньгам и только прошедшим оплатам", () => {
    expect(receiptResendable({ status: "paid", mode: "live" })).toBe(true);
    expect(receiptResendable({ status: "partially_refunded", mode: "promo" })).toBe(true);
    expect(receiptResendable({ status: "paid", mode: "demo" })).toBe(false);
    expect(receiptResendable({ status: "pending", mode: "live" })).toBe(false);
  });
});
