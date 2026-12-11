// А5-1: реестр адаптеров оплаты — выбрать можно только зарегистрированный; секреты — только «задано / не задано».
import { describe, expect, it } from "vitest";
import { adapterSecretsSet, effectivePayProvider, PAYMENT_ADAPTERS, paymentAdapter } from "./registry";

describe("реестр оплаты", () => {
  it("demo зарегистрирован, halyk и freedom — ещё нет", () => {
    expect(PAYMENT_ADAPTERS.filter((a) => a.registered).map((a) => a.id)).toEqual(["demo"]);
    expect(paymentAdapter("halyk")?.registered).toBe(false);
  });
  it("выбор суперадминки — только зарегистрированный; иначе PAY_PROVIDER → demo", () => {
    expect(effectivePayProvider("demo", undefined)).toBe("demo");
    expect(effectivePayProvider("halyk", undefined)).toBe("demo");
    expect(effectivePayProvider("nope", "demo")).toBe("demo");
    expect(effectivePayProvider(null, " demo ")).toBe("demo");
  });
  it("секреты: any — хватит одного, all — нужны все; пробелы не считаются", () => {
    const demo = paymentAdapter("demo")!;
    expect(adapterSecretsSet(demo, {})).toBe(false);
    expect(adapterSecretsSet(demo, { CRON_SECRET: "x" })).toBe(true);
    expect(adapterSecretsSet(demo, { DEMO_PAY_SECRET: "  " })).toBe(false);
    const halyk = paymentAdapter("halyk")!;
    expect(adapterSecretsSet(halyk, { HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b" })).toBe(false);
    expect(adapterSecretsSet(halyk, { HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: "c" })).toBe(true);
  });
});
