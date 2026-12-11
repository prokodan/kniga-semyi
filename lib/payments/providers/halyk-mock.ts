// S2c-0: мок протокола Halyk ePay для тестов — те же адреса, поля и коды, что в публичной документации epayment.kz/docs
// (токен form-data, check-status с resultCode 100 / 101 / 102, refund по id транзакции, postLink JSON с secret_hash).
// Банк «помнит» счёт с момента выдачи токена оплаты (invoiceID, amount, secret_hash, postLink) — как настоящий.
// Только для тестов: сеть не трогает.
import { randomUUID } from "node:crypto";
import { HALYK_HOSTS, protocolToTiyn, tiynToProtocol } from "./halyk";

interface Invoice {
  invoiceId: string;
  amountTiyn: number;
  secretHash: string;
  postLink: string;
  tx: { id: string; statusName: string; amountTiyn: number; refundedTiyn: number } | null;
}

export interface HalykMockOptions {
  clientId: string;
  clientSecret: string;
  terminal: string;
  /** Терминал двухстадийный: после оплаты статус AUTH, а не CHARGE */
  twoStep?: boolean;
}

export interface HalykMock {
  fetch: typeof fetch;
  invoices: Map<string, Invoice>;
  refunds: { txId: string; amount: string | null; externalID: string | null }[];
  /** Все запросы (метод, адрес без запроса) — проверить, что секреты не уходят в адрес */
  calls: { method: string; url: string }[];
  tokens: number;
  /** Человек оплатил на странице банка → тело postLink, как его пришлёт банк. amountKzt — если банк списал другую сумму. */
  pay(invoiceId: string, o?: { amountKzt?: number }): string;
  /** Отказ на странице банка → тело failurePostLink */
  fail(invoiceId: string): string;
}

export function createHalykMock(o: HalykMockOptions): HalykMock {
  const hosts = HALYK_HOSTS.test;
  const invoices = new Map<string, Invoice>();
  const refunds: HalykMock["refunds"] = [];
  const calls: HalykMock["calls"] = [];
  const tokens = new Set<string>();
  const m: HalykMock = {
    invoices,
    refunds,
    calls,
    tokens: 0,
    fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url);
      const method = (init?.method ?? "GET").toUpperCase();
      calls.push({ method, url: `${url.origin}${url.pathname}` });
      const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

      if (`${url.origin}${url.pathname}` === hosts.oauth && method === "POST") {
        const fd = init?.body as FormData;
        const f = (k: string) => (fd?.get(k) as string | null) ?? "";
        if (f("grant_type") !== "client_credentials" || f("client_id") !== o.clientId || f("client_secret") !== o.clientSecret) {
          return json(401, { error: "invalid_client" });
        }
        if (f("terminal") !== o.terminal) return json(400, { error: "invalid_terminal" });
        if (f("scope") === "payment") {
          const inv = f("invoiceID");
          const tiyn = protocolToTiyn(f("amount"));
          if (!inv || tiyn == null || !f("secret_hash") || f("currency") !== "KZT") return json(400, { error: "invalid_request" });
          const prev = invoices.get(inv);
          if (!prev) invoices.set(inv, { invoiceId: inv, amountTiyn: tiyn, secretHash: f("secret_hash"), postLink: f("postLink"), tx: null });
        }
        const t = `tok_${randomUUID()}`;
        tokens.add(t);
        m.tokens++;
        return json(200, { access_token: t, expires_in: 7200, refresh_token: "", scope: f("scope"), token_type: "Bearer" });
      }

      const bearer = new Headers(init?.headers).get("authorization")?.replace(/^Bearer /, "") ?? "";
      if (url.origin === hosts.api && !tokens.has(bearer)) return json(401, { code: 401, message: "unauthorized" });

      const st = url.pathname.match(/^\/check-status\/payment\/transaction\/([^/]+)$/);
      if (st && method === "GET") {
        const inv = invoices.get(decodeURIComponent(st[1]!));
        if (!inv?.tx) return json(200, { resultCode: "102", resultMessage: "Invoice not found", transaction: null });
        return json(200, {
          resultCode: "100",
          resultMessage: "SUCCESS",
          transaction: {
            id: inv.tx.id,
            invoiceID: inv.invoiceId,
            amount: tiynToProtocol(inv.tx.amountTiyn),
            currency: "KZT",
            terminal: o.terminal,
            statusName: inv.tx.statusName,
          },
        });
      }

      const rf = url.pathname.match(/^\/operation\/([^/]+)\/refund$/);
      if (rf && method === "POST") {
        const id = decodeURIComponent(rf[1]!);
        const inv = [...invoices.values()].find((x) => x.tx?.id === id);
        // externalID — ключ повтора: тот же возврат банк не проводит второй раз (отвечает 200, как и в первый)
        const ext = url.searchParams.get("externalID");
        if (inv?.tx && ext && refunds.some((r) => r.txId === id && r.externalID === ext)) return new Response(null, { status: 200 });
        if (!inv?.tx || inv.tx.statusName !== "CHARGE") return json(400, { code: 100, message: "" });
        const a = url.searchParams.get("amount");
        const want = a == null ? inv.tx.amountTiyn - inv.tx.refundedTiyn : protocolToTiyn(a);
        if (want == null || want < 1000 || inv.tx.refundedTiyn + want > inv.tx.amountTiyn) return json(400, { code: 100, message: "" });
        inv.tx.refundedTiyn += want;
        if (inv.tx.refundedTiyn === inv.tx.amountTiyn) inv.tx.statusName = "REFUND";
        refunds.push({ txId: id, amount: a, externalID: url.searchParams.get("externalID") });
        return new Response(null, { status: 200 });
      }
      return json(404, { message: "not found" });
    }) as typeof fetch,

    pay(invoiceId, p = {}) {
      const inv = invoices.get(invoiceId);
      if (!inv) throw new Error(`mock: счёт ${invoiceId} не создан`);
      const tiyn = p.amountKzt != null ? p.amountKzt * 100 : inv.amountTiyn;
      inv.tx = { id: randomUUID(), statusName: o.twoStep ? "AUTH" : "CHARGE", amountTiyn: tiyn, refundedTiyn: 0 };
      return JSON.stringify({
        id: inv.tx.id,
        dateTime: new Date().toISOString(),
        invoiceId: inv.invoiceId,
        amount: tiynToProtocol(tiyn),
        currency: "KZT",
        terminal: o.terminal,
        accountId: "",
        description: "",
        language: "rus",
        cardMask: "440563...5096",
        cardType: "VISA",
        issuer: "HALYK BANK",
        reference: "100000000001",
        secure: "yes",
        code: "ok",
        reason: "success",
        reasonCode: 0,
        secret_hash: inv.secretHash,
      });
    },

    fail(invoiceId) {
      const inv = invoices.get(invoiceId);
      if (!inv) throw new Error(`mock: счёт ${invoiceId} не создан`);
      return JSON.stringify({
        id: randomUUID(),
        invoiceId: inv.invoiceId,
        amount: tiynToProtocol(inv.amountTiyn),
        currency: "KZT",
        terminal: o.terminal,
        code: "error",
        reason: "Authentication failed",
        reasonCode: 473,
        cardMask: "",
        secret_hash: inv.secretHash,
      });
    },
  };
  return m;
}
