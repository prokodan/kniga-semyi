// А5-1: реестр адаптеров оплаты — выбрать можно только зарегистрированный и настроенный; секреты — только «задано / не задано».
// S2c-0: halyk зарегистрирован; «подключён (тест)» на тестовом стенде, в Production тестовый стенд не выбирается.
import { describe, expect, it } from "vitest";
import { adapterSecretsSet, adapterStatus, effectivePayProvider, PAYMENT_ADAPTERS, paymentAdapter } from "./registry";

const HALYK = { HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: "c" };

describe("реестр оплаты", () => {
  it("demo и halyk зарегистрированы, freedom — ещё нет", () => {
    expect(PAYMENT_ADAPTERS.filter((a) => a.registered).map((a) => a.id)).toEqual(["demo", "halyk"]);
    expect(paymentAdapter("freedom")?.registered).toBe(false);
  });
  it("выбор суперадминки — только зарегистрированный и доступный; иначе PAY_PROVIDER → demo", () => {
    expect(effectivePayProvider("demo", undefined)).toBe("demo");
    expect(effectivePayProvider("freedom", undefined)).toBe("demo");
    expect(effectivePayProvider("nope", "demo")).toBe("demo");
    expect(effectivePayProvider(null, " demo ")).toBe("demo");
    const none = (id: string) => id === "demo";
    const all = () => true;
    expect(effectivePayProvider("halyk", undefined, all)).toBe("halyk");
    expect(effectivePayProvider("halyk", undefined, none)).toBe("demo"); // ключи сняли — заказы не ломаются
    expect(effectivePayProvider(null, "halyk", none)).toBe("demo");
    expect(effectivePayProvider(null, "halyk", all)).toBe("halyk");
  });
  it("секреты: any — хватит одного, all — нужны все; пробелы не считаются", () => {
    const demo = paymentAdapter("demo")!;
    expect(adapterSecretsSet(demo, {})).toBe(false);
    expect(adapterSecretsSet(demo, { CRON_SECRET: "x" })).toBe(true);
    expect(adapterSecretsSet(demo, { DEMO_PAY_SECRET: "  " })).toBe(false);
    const halyk = paymentAdapter("halyk")!;
    expect(adapterSecretsSet(halyk, { HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b" })).toBe(false);
    expect(adapterSecretsSet(halyk, HALYK)).toBe(true);
  });
  it("статус на экране «Провайдеры»: тест — «подключён (тест)», в Production не выбирается; без ключей — «не настроен»", () => {
    const halyk = paymentAdapter("halyk")!;
    expect(adapterStatus(halyk, HALYK, false)).toEqual({ label: "подключён (тест)", selectable: true });
    expect(adapterStatus(halyk, { ...HALYK, HALYK_ENV: "test" }, true)).toEqual({ label: "тест — не в Production", selectable: false });
    expect(adapterStatus(halyk, { ...HALYK, HALYK_ENV: "prod" }, true)).toEqual({ label: "подключён", selectable: true });
    expect(adapterStatus(halyk, {}, false)).toEqual({ label: "не настроен", selectable: false });
    expect(adapterStatus(paymentAdapter("demo")!, {}, true)).toEqual({ label: "подключён", selectable: true });
    expect(adapterStatus(paymentAdapter("freedom")!, {}, false)).toEqual({ label: "ещё не подключён", selectable: false });
  });
});
