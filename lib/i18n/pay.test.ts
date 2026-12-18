// Л8e (#1397 A-04, #1177): тексты оплаты на 5 языках. ru — байт в байт прежние строки (промокод, ошибки оплаты);
// en, kk, ko, uk — полные по разделу pay (оплата и подарок — путь семьи с деньгами, запасной русский здесь не годится).
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { KEPT_BETTER_RU, NOT_VALID_RU, TOO_MANY_RU } from "@/lib/payments/promo/core";
import { PaymentError } from "@/lib/payments/service";
import { paymentText } from "./api";
import { en } from "./dict/en";
import { kk } from "./dict/kk";
import { ko } from "./dict/ko";
import { uk } from "./dict/uk";
import { pay } from "./dict/ru/pay";
import { makeT, translate } from "./translate";

const KEYS = Object.keys(pay) as (keyof typeof pay)[];

describe("Л8e: словарь оплаты", () => {
  it("ru: ответы на промокод — те же строки, что константы промокодов (не раскрываем, есть ли код)", () => {
    expect(translate("ru", "api.promo.notValid")).toBe(NOT_VALID_RU);
    expect(translate("ru", "api.promo.tooMany")).toBe(TOO_MANY_RU);
    expect(translate("ru", "api.promo.kept")).toBe(KEPT_BETTER_RU);
  });

  it("ru: PaymentError.of — message прежний (журнал, админка), с подстановками", () => {
    expect(PaymentError.of("bad_amount", "api.pay.refundTooMuch", { left: 4_900 }).message).toBe("Сумма больше остатка по заказу: можно вернуть не больше 4900 ₸");
    expect(PaymentError.of("not_refundable", "api.pay.refundBlocked", { number: 17 }).message).toBe("Эта покупка зачтена в заказе № 17 — сначала верните его, потом этот");
    expect(PaymentError.of("unknown_sku", "api.pay.noVariant").message).toBe("Такого варианта нет — выберите, пожалуйста, ещё раз");
  });

  it("paymentText: ошибка с ключом — на языке интерфейса; без ключа (провайдеры) — как была", () => {
    const e = PaymentError.of("already_owned", "api.pay.alreadyOwned");
    expect(paymentText(makeT("en"), e)).toBe("You already have this book — please remove it from the order");
    expect(paymentText(makeT("ru"), e)).toBe(e.message);
    expect(paymentText(makeT("ko"), new PaymentError("not_paid", "как было"))).toBe("как было");
  });

  it("en, kk, ko, uk — полный раздел pay, подстановки как в ru", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [l, d] of [["en", en], ["kk", kk], ["ko", ko], ["uk", uk]] as const) {
      for (const k of KEYS) {
        expect(typeof d[k], `${l} ${k}`).toBe("string");
        expect(vars(d[k]!), `${l} ${k}`).toEqual(vars(pay[k]));
      }
    }
  });

  it("название языка книги — на языке интерфейса; ко: частица после подстановки по 받침", () => {
    expect(translate("en", "pay.lang.title", { name: translate("en", "pay.langName.kk") })).toBe("Add Kazakh");
    expect(translate("ru", "pay.lang.title", { name: translate("ru", "pay.langName.kk") })).toBe("Добавить казахский");
    expect(translate("ko", "pay.lang.intro", { name: translate("ko", "pay.langName.en") })).toContain("영어로 옮길게요");
  });
});
