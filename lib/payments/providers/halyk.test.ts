// S2c-0: адаптер Halyk ePay на моке протокола — то, чего нет в общем контракте: тиыны, № счёта, secret_hash, терминал,
// двухстадийный терминал, частичный возврат, страница оплаты (без токена семьи и секретов), запечатанные ссылки, окружение.
import { describe, expect, it } from "vitest";
import {
  clipBytes,
  createHalykProvider,
  halykConfigFromEnv,
  halykInvoiceId,
  halykSecretHash,
  kztToTiyn,
  mapHalykStatus,
  openRef,
  protocolToTiyn,
  sealRef,
  tiynToProtocol,
  type HalykConfig,
} from "./halyk";
import { createHalykMock } from "./halyk-mock";

const CREDS = { clientId: "test-client", clientSecret: "test-only-secret", terminal: "test-terminal" };
const SITE = "https://kniga.test";
const ORDER = "33333333-3333-4333-8333-333333333333";
const INPUT = {
  orderId: ORDER,
  number: 1042,
  amountKzt: 14_900,
  description: "Книга семьи, заказ № 1042",
  items: [{ title: "Книга семьи: цифровая, Стандарт", qty: 1, amountKzt: 14_900 }],
  returnUrl: `${SITE}/extras/FAMILYTOKEN123?paid=1`,
  failUrl: `${SITE}/checkout/FAMILYTOKEN123`,
  resultUrl: `${SITE}/api/payments/webhook/halyk`,
};

function setup(o: { twoStep?: boolean; cfg?: Partial<HalykConfig>; now?: () => Date } = {}) {
  const mock = createHalykMock({ ...CREDS, twoStep: o.twoStep });
  const halyk = createHalykProvider({ env: "test", ...CREDS, fetch: mock.fetch, ...(o.now ? { now: o.now } : {}), ...o.cfg });
  return { mock, halyk };
}

describe("суммы: тенге ↔ тиыны ↔ протокол", () => {
  it("целые тенге → тиыны; дробные, ноль и отрицательные — ошибка", () => {
    expect(kztToTiyn(14_900)).toBe(1_490_000);
    expect(() => kztToTiyn(0)).toThrow();
    expect(() => kztToTiyn(-5)).toThrow();
    expect(() => kztToTiyn(10.5)).toThrow();
  });
  it("протокол — тенге числом; разбор строк и копеек без плавающих ошибок", () => {
    expect(tiynToProtocol(1_490_000)).toBe(14_900);
    expect(tiynToProtocol(1_050)).toBe(10.5);
    expect(protocolToTiyn(14_900)).toBe(1_490_000);
    expect(protocolToTiyn("10.50")).toBe(1_050);
    expect(protocolToTiyn(0.1 + 0.2)).toBe(30);
    expect(protocolToTiyn("abc")).toBeNull();
    expect(protocolToTiyn(-1)).toBeNull();
    expect(protocolToTiyn(null)).toBeNull();
  });
});

describe("№ счёта, secret_hash, описание", () => {
  it("№ счёта — 12 цифр с 1, детерминирован, разный у разных заказов", () => {
    const a = halykInvoiceId(ORDER);
    expect(a).toMatch(/^1\d{11}$/);
    expect(halykInvoiceId(ORDER)).toBe(a);
    expect(halykInvoiceId("44444444-4444-4444-8444-444444444444")).not.toBe(a);
  });
  it("secret_hash зависит от секрета и счёта", () => {
    const inv = halykInvoiceId(ORDER);
    expect(halykSecretHash("a", inv)).toMatch(/^[0-9a-f]{40}$/);
    expect(halykSecretHash("a", inv)).not.toBe(halykSecretHash("b", inv));
  });
  it("описание обрезается до 125 байт по целым символам", () => {
    const s = clipBytes("Книга семьи ".repeat(20));
    expect(Buffer.byteLength(s, "utf8")).toBeLessThanOrEqual(125);
    expect(s.startsWith("Книга семьи")).toBe(true);
  });
});

describe("create: идемпотентно, без токена семьи у банка", () => {
  it("повтор create по тому же заказу — тот же счёт; токен оплаты получен с суммой, терминалом и postLink", async () => {
    const { mock, halyk } = setup();
    const a = await halyk.create(INPUT);
    const b = await halyk.create(INPUT);
    expect(a.providerRef).toBe(b.providerRef);
    expect(a.providerRef).toBe(halykInvoiceId(ORDER));
    expect(a.confirmation).toBeNull();
    expect(a.redirectUrl).toMatch(new RegExp(`^${SITE}/api/payments/halyk/pay\\?r=[A-Za-z0-9_-]+$`));
    expect(a.redirectUrl).not.toContain("FAMILYTOKEN123");
    const inv = mock.invoices.get(a.providerRef)!;
    expect(inv).toMatchObject({ amountTiyn: 1_490_000, postLink: INPUT.resultUrl });
    expect(mock.invoices.size).toBe(1);
  });
  it("неверные ключи — ошибка до редиректа, в тексте нет секрета", async () => {
    const mock = createHalykMock(CREDS);
    const halyk = createHalykProvider({ env: "test", ...CREDS, clientSecret: "wrong-secret-value", fetch: mock.fetch });
    const err = await halyk.create(INPUT).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toMatch(/HTTP 401/);
    expect((err as Error).message).not.toContain("wrong-secret-value");
  });
  it("секреты не уходят в адрес запроса (только в тело формы токена)", async () => {
    const { mock, halyk } = setup();
    await halyk.create(INPUT);
    mock.pay(halykInvoiceId(ORDER));
    await halyk.status(halykInvoiceId(ORDER));
    expect(mock.calls.every((c) => !c.url.includes(CREDS.clientSecret))).toBe(true);
  });
});

describe("страница оплаты и возврат с неё", () => {
  it("страница: payment-api.js тестового стенда, halyk.pay с суммой и счётом; без секрета и токена семьи", async () => {
    const { halyk } = setup();
    const { redirectUrl } = await halyk.create(INPUT);
    const r = new URL(redirectUrl!).searchParams.get("r")!;
    const page = await halyk.formPage(r, SITE);
    expect(page).not.toBeNull();
    const html = page!.html;
    expect(html).toContain('src="https://test-epay.epayment.kz/payform/payment-api.js"');
    expect(html).toContain("halyk.pay(p)");
    expect(html).toContain(`"invoiceId":"${halykInvoiceId(ORDER)}"`);
    expect(html).toContain('"amount":14900');
    expect(html).toContain('"terminal":"test-terminal"');
    expect(html).toContain(`"postLink":"${INPUT.resultUrl}"`);
    expect(html).not.toContain(CREDS.clientSecret);
    expect(html).not.toContain("FAMILYTOKEN123");
  });
  it("возврат с банка: запечатанный адрес раскрывается только на свой сайт", async () => {
    const { halyk } = setup();
    const { redirectUrl } = await halyk.create(INPUT);
    const html = (await halyk.formPage(new URL(redirectUrl!).searchParams.get("r")!, SITE))!.html;
    const back = html.match(/"backLink":"([^"]+)"/)![1]!;
    expect(back.startsWith(`${SITE}/api/payments/halyk/back?r=`)).toBe(true);
    expect(halyk.backTarget(new URL(back).searchParams.get("r")!, SITE)).toBe(INPUT.returnUrl);
    const foreign = sealRef(CREDS.clientSecret, { u: "https://evil.example/x", exp: Date.now() + 60_000 });
    expect(halyk.backTarget(foreign, SITE)).toBeNull();
    expect(halyk.backTarget("garbage", SITE)).toBeNull();
  });
  it("подделанная или истёкшая ссылка на страницу оплаты — null", async () => {
    let t = new Date("2026-12-11T10:00:00Z");
    const { halyk } = setup({ now: () => t });
    const { redirectUrl } = await halyk.create(INPUT);
    const r = new URL(redirectUrl!).searchParams.get("r")!;
    // #1183: портим символ в середине (тег GCM) и гарантированно меняем его. Прежняя подделка `…xx` в конце иногда не меняла
    // байты: хвост base64url без «=» несёт лишние биты, которые декодер отбрасывает (или хвост уже был «xx») — ссылка открывалась.
    const mid = r.length >> 1;
    const forged = `${r.slice(0, mid)}${r[mid] === "A" ? "B" : "A"}${r.slice(mid + 1)}`;
    expect(forged).not.toBe(r);
    expect(await halyk.formPage(forged, SITE)).toBeNull();
    expect(await halyk.formPage(sealRef("другой ключ", { o: ORDER }), SITE)).toBeNull();
    t = new Date(t.getTime() + 25 * 60 * 60 * 1000);
    expect(await halyk.formPage(r, SITE)).toBeNull();
  });
  it("печать: чужой ключ не откроет", () => {
    const s = sealRef("k1", { a: 1 });
    expect(openRef<{ a: number }>("k1", s)).toEqual({ a: 1 });
    expect(openRef("k2", s)).toBeNull();
  });
});

describe("postLink: подпись, терминал, сверка со статусом", () => {
  async function paidBody(o: { twoStep?: boolean } = {}) {
    const s = setup(o);
    const { providerRef } = await s.halyk.create(INPUT);
    return { ...s, inv: providerRef, body: JSON.parse(s.mock.pay(providerRef)) as Record<string, unknown> };
  }
  it("оплата: сумма — из статуса банка, eventId = транзакция + исход", async () => {
    const { halyk, inv, body } = await paidBody();
    const ev = await halyk.parseWebhook({ rawBody: JSON.stringify(body), signature: null });
    expect(ev).toEqual({ eventId: `${body.id}:ok`, kind: "paid", providerRef: inv, orderId: null, amountKzt: 14_900, currency: "KZT" });
  });
  it("чужой secret_hash, нет secret_hash, чужой терминал, мусор — null", async () => {
    const { halyk, body } = await paidBody();
    for (const b of [{ ...body, secret_hash: "0".repeat(40) }, { ...body, secret_hash: undefined }, { ...body, terminal: "other" }, { ...body, invoiceId: "abc" }]) {
      expect(await halyk.parseWebhook({ rawBody: JSON.stringify(b), signature: null })).toBeNull();
    }
    expect(await halyk.parseWebhook({ rawBody: "not json", signature: null })).toBeNull();
  });
  it("«ok» с верной подписью, но банк не видит списания (подменили код) → null", async () => {
    const s = setup();
    const { providerRef } = await s.halyk.create(INPUT);
    const fail = JSON.parse(s.mock.fail(providerRef)) as Record<string, unknown>;
    // счёта в статусе нет — ошибка (ручка 500, банк повторит)
    await expect(s.halyk.parseWebhook({ rawBody: JSON.stringify({ ...fail, code: "ok" }), signature: null })).rejects.toThrow(/не найден/);
  });
  it("двухстадийный терминал (AUTH) — не «оплачено»: ошибка с объяснением; статус — pending", async () => {
    const { halyk, inv, body } = await paidBody({ twoStep: true });
    await expect(halyk.parseWebhook({ rawBody: JSON.stringify(body), signature: null })).rejects.toThrow(/AUTH/);
    expect(await halyk.status(inv)).toBe("pending");
  });
  it("отказ: failed без запроса статуса", async () => {
    const s = setup();
    const { providerRef } = await s.halyk.create(INPUT);
    const before = s.mock.calls.length;
    const ev = await s.halyk.parseWebhook({ rawBody: s.mock.fail(providerRef), signature: null });
    expect(ev).toMatchObject({ kind: "failed", providerRef });
    expect(s.mock.calls.length).toBe(before);
  });
});

describe("статус и возврат", () => {
  it("статусы: нет счёта → null; CHARGE → paid; REFUND → refunded; AUTH и неописанные → pending", async () => {
    const { mock, halyk } = setup();
    const { providerRef } = await halyk.create(INPUT);
    expect(await halyk.status(providerRef)).toBeNull();
    mock.pay(providerRef);
    expect(await halyk.status(providerRef)).toBe("paid");
    expect(mapHalykStatus("REFUND")).toBe("refunded");
    expect(mapHalykStatus("AUTH")).toBe("pending");
    expect(mapHalykStatus("SOMETHING_NEW")).toBe("pending");
    expect(mapHalykStatus(undefined)).toBe("pending");
  });
  it("частичный возврат: ?amount (тенге) и externalID; потом остаток — полный; потом повтор — без запроса", async () => {
    const { mock, halyk } = setup();
    const { providerRef } = await halyk.create(INPUT);
    mock.pay(providerRef);
    const part = await halyk.refund({ providerRef, amountKzt: 4_900, reason: "family_request" });
    expect(part.status).toBe("done");
    expect(mock.refunds[0]).toMatchObject({ amount: "4900" });
    expect(mock.refunds[0]!.externalID).toMatch(/^[0-9a-f]{24}$/);
    expect(await halyk.status(providerRef)).toBe("paid"); // частично возвращён — заказ остаётся оплаченным
    // остаток: после частичного у банка сумма платежа прежняя — просим остаток частичным
    await halyk.refund({ providerRef, amountKzt: 10_000, reason: "family_request" });
    expect(await halyk.status(providerRef)).toBe("refunded");
    const n = mock.refunds.length;
    expect((await halyk.refund({ providerRef, amountKzt: 14_900, reason: "family_request" })).status).toBe("done");
    expect(mock.refunds.length).toBe(n);
  });
  it("Т12 (#1126): ключ повтора — два частичных возврата на одну сумму получают разные externalID, повтор того же вызова — тот же и банк его не проводит", async () => {
    const { mock, halyk } = setup();
    const { providerRef } = await halyk.create(INPUT);
    mock.pay(providerRef);
    const a1 = await halyk.refund({ providerRef, amountKzt: 2_000, reason: "family_request", idempotencyKey: "row-1" });
    const b = await halyk.refund({ providerRef, amountKzt: 2_000, reason: "family_request", idempotencyKey: "row-2" });
    expect(mock.refunds.map((r) => r.amount)).toEqual(["2000", "2000"]);
    expect(mock.refunds[0]!.externalID).not.toBe(mock.refunds[1]!.externalID);
    expect(a1.providerRefundId).not.toBe(b.providerRefundId);
    // оборванный вызов повторили тем же ключом: тот же id возврата, у банка один возврат
    const again = await halyk.refund({ providerRef, amountKzt: 2_000, reason: "family_request", idempotencyKey: "row-1" });
    expect(again.providerRefundId).toBe(a1.providerRefundId);
    expect(mock.refunds).toHaveLength(2);
    expect(halyk.supports).toMatchObject({ refund: true, minPartialRefundKzt: 10 });
  });
  it("полный возврат — без параметров; меньше 10 ₸ и больше платежа — ошибка; неоплаченный — ошибка", async () => {
    const { mock, halyk } = setup();
    const { providerRef } = await halyk.create(INPUT);
    await expect(halyk.refund({ providerRef, amountKzt: 14_900, reason: "x" })).rejects.toThrow(/не найден/);
    mock.pay(providerRef);
    await expect(halyk.refund({ providerRef, amountKzt: 5, reason: "x" })).rejects.toThrow(/10 ₸/);
    await expect(halyk.refund({ providerRef, amountKzt: 20_000, reason: "x" })).rejects.toThrow(/больше/);
    await halyk.refund({ providerRef, amountKzt: 14_900, reason: "x" });
    expect(mock.refunds.at(-1)).toMatchObject({ amount: null, externalID: null });
  });
});

describe("окружение и режим", () => {
  it("без всех трёх HALYK_* — не подключён; HALYK_ENV по умолчанию test", () => {
    expect(halykConfigFromEnv({})).toBeNull();
    expect(halykConfigFromEnv({ HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b" })).toBeNull();
    expect(halykConfigFromEnv({ HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: " " })).toBeNull();
    expect(halykConfigFromEnv({ HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: "c" })).toMatchObject({ env: "test" });
    expect(halykConfigFromEnv({ HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: "c", HALYK_ENV: "prod" })).toMatchObject({ env: "prod" });
  });
  it("тестовый стенд — mode demo, боевой — live; адреса переопределяются", async () => {
    expect(createHalykProvider({ env: "test", ...CREDS }).mode).toBe("demo");
    expect(createHalykProvider({ env: "prod", ...CREDS }).mode).toBe("live");
    const cfg = halykConfigFromEnv({ HALYK_CLIENT_ID: "a", HALYK_CLIENT_SECRET: "b", HALYK_TERMINAL: "c", HALYK_PAYFORM_JS: "https://x.test/p.js" })!;
    const h = createHalykProvider({ ...cfg, fetch: createHalykMock({ clientId: "a", clientSecret: "b", terminal: "c" }).fetch });
    const r = new URL((await h.create(INPUT)).redirectUrl!).searchParams.get("r")!;
    expect((await h.formPage(r, SITE))!.html).toContain('src="https://x.test/p.js"');
  });
});
