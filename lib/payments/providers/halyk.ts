// S2c-0 (флаг payments_v2): адаптер Halyk ePay — «страница оплаты» банка (payment-api.js → halyk.pay()).
// Протокол — по публичной документации epayment.kz/docs (11.12.2026): «Платёжная страница», «Статус транзакции»,
// «Возврат / частичный возврат», «Тестовые данные». Что в документации не сказано — не угадываем, а держим настраиваемым
// и проверяем workflow payments-halyk-sandbox (docs/v3/PAYMENTS.md §8а).
//
//   create       → № счёта (invoiceId) из id заказа (детерминированно: повтор — тот же счёт), токен оплаты у банка
//                  (проверка ключей до редиректа) → адрес НАШЕЙ страницы /api/payments/halyk/pay?r=<запечатано>: она
//                  берёт свежий токен (банк просит токен на каждую операцию) и вызывает halyk.pay(). Токен семьи в банк
//                  не уходит: адреса возврата запечатаны (AES-256-GCM), банк видит только /api/payments/halyk/back?r=…
//   parseWebhook → postLink банка (JSON): secret_hash = HMAC(секрет, № счёта) (timingSafeEqual), свой терминал;
//                  «ok» → сверка со статусом у банка (CHARGE и сумма — из статуса, а не из уведомления) → paid;
//                  «error» → failed. Подделать «оплачено» без секрета нельзя, а с секретом — нельзя без реального списания.
//   status       → check-status по № счёта: CHARGE → paid, AUTH → pending (двухстадийный терминал не поддержан — см. док),
//                  REFUND → refunded, отказ (101) → failed, «счёт не найден» (102) → null (ждём). Другие названия статусов
//                  в документации не описаны — «pending» (сверка ждёт, потом expired), права не открываются.
//   refund       → по id транзакции из статуса: полный — без параметров, частичный — ?amount=&externalID= (минимум 10 ₸).
//                  Повтор полного возврата по уже возвращённому — «done» без запроса; externalID детерминирован.
// Суммы: внутри адаптера — целые тиыны (1 ₸ = 100 тиын); в протоколе — тенге числом (единица в документации не названа,
// во всех примерах — тенге; проверяется sandbox-workflow).
// Без server-only: чистый модуль (fetch и окружение передают снаружи) — его гоняют контрактные тесты на моке протокола.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider, ProviderEvent, WebhookInput } from "../port";

export type HalykEnv = "test" | "prod";

/** Адреса по документации (11.12.2026). Тестовые — домен epayment.kz; переопределяются HALYK_OAUTH_URL / HALYK_API_URL / HALYK_PAYFORM_JS. */
export const HALYK_HOSTS: Readonly<Record<HalykEnv, { oauth: string; api: string; payform: string }>> = {
  test: {
    oauth: "https://test-epay-oauth.epayment.kz/oauth2/token",
    api: "https://test-epay-api.epayment.kz",
    payform: "https://test-epay.epayment.kz/payform/payment-api.js",
  },
  prod: {
    oauth: "https://epay-oauth.homebank.kz/oauth2/token",
    api: "https://epay-api.homebank.kz",
    payform: "https://epay.homebank.kz/payform/payment-api.js",
  },
};

/** Права токена для статуса и возврата — из документации «Статус транзакции». */
export const HALYK_API_SCOPE = "webapi usermanagement email_send verification statement statistics payment";

export interface HalykConfig {
  env: HalykEnv;
  clientId: string;
  clientSecret: string;
  terminal: string;
  oauthUrl?: string;
  apiUrl?: string;
  payformJs?: string;
  /** Адрес сайта, если resultUrl относительный (тесты). */
  siteUrl?: string;
  /** Сверять «оплачено» со статусом у банка (по умолчанию да). */
  confirmByStatus?: boolean;
  fetch?: typeof fetch;
  now?: () => Date;
}

type Env = Partial<Record<string, string | undefined>>;

/** Окружение → настройки адаптера; null — HALYK_* не заданы (адаптер не подключён). HALYK_ENV: test (по умолчанию) | prod. */
export function halykConfigFromEnv(env: Env): HalykConfig | null {
  const v = (k: string) => env[k]?.trim() || undefined;
  const clientId = v("HALYK_CLIENT_ID");
  const clientSecret = v("HALYK_CLIENT_SECRET");
  const terminal = v("HALYK_TERMINAL");
  if (!clientId || !clientSecret || !terminal) return null;
  const e = v("HALYK_ENV") === "prod" ? "prod" : "test";
  return {
    env: e,
    clientId,
    clientSecret,
    terminal,
    ...(v("HALYK_OAUTH_URL") ? { oauthUrl: v("HALYK_OAUTH_URL") } : {}),
    ...(v("HALYK_API_URL") ? { apiUrl: v("HALYK_API_URL") } : {}),
    ...(v("HALYK_PAYFORM_JS") ? { payformJs: v("HALYK_PAYFORM_JS") } : {}),
  };
}

// ── суммы ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Тенге заказа → тиыны. Только целое положительное (цены каталога — целые тенге). */
export function kztToTiyn(kzt: number): number {
  if (!Number.isSafeInteger(kzt) || kzt <= 0) throw new Error("halyk: сумма должна быть целым положительным числом тенге");
  return kzt * 100;
}

/** Тиыны → сумма протокола (тенге, до двух знаков). */
export function tiynToProtocol(tiyn: number): number {
  return Math.round(tiyn) / 100;
}

/** Сумма протокола (число или строка тенге) → тиыны; null — не число. */
export function protocolToTiyn(a: unknown): number | null {
  const n = typeof a === "number" ? a : typeof a === "string" && a.trim() !== "" ? Number(a) : Number.NaN;
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

// ── № счёта, secret_hash, печать ссылок ─────────────────────────────────────────────────────────────────────────────

/**
 * № счёта у банка из id заказа: 12 цифр, первая — 1 (без ведущего нуля). Детерминированно — повтор create по тому же
 * заказу даёт тот же счёт (банк не примет вторую оплату того же счёта); общий тестовый мерчант — без пересечений с чужими
 * тестами (хэш, а не № заказа). Влезает и в правило invoiceIdAlt (6–15 цифр).
 */
export function halykInvoiceId(orderId: string): string {
  const h = createHash("sha256").update(`kniga:invoice:${orderId}`).digest("hex");
  return `1${(BigInt(`0x${h.slice(0, 16)}`) % 10n ** 11n).toString().padStart(11, "0")}`;
}

/** secret_hash: банк возвращает его в postLink — так уведомление доказывает, что счёт создан нами. */
export function halykSecretHash(clientSecret: string, invoiceId: string): string {
  return createHmac("sha256", clientSecret).update(`kniga:postlink:${invoiceId}`).digest("hex").slice(0, 40);
}

function sealKey(clientSecret: string): Buffer {
  return createHash("sha256").update(`kniga:halyk-seal:${clientSecret}`).digest();
}

/** Запечатать данные ссылки (AES-256-GCM, base64url): содержимое не видно и не подделать. */
export function sealRef(clientSecret: string, payload: object): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", sealKey(clientSecret), iv);
  const ct = Buffer.concat([c.update(JSON.stringify(payload), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64url");
}

export function openRef<T>(clientSecret: string, sealed: string | null | undefined): T | null {
  if (!sealed || sealed.length > 4000) return null;
  try {
    const buf = Buffer.from(sealed, "base64url");
    if (buf.length < 29) return null;
    const d = createDecipheriv("aes-256-gcm", sealKey(clientSecret), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8")) as T;
  } catch {
    return null;
  }
}

/** Что запечатано в ссылке на нашу страницу оплаты (живёт сутки). */
export interface HalykFormRef {
  o: string; // id заказа
  i: string; // № счёта
  a: number; // сумма, тиыны
  d: string; // описание без имён
  ok: string; // куда вернуть после оплаты (может содержать токен семьи — поэтому запечатано)
  fail: string;
  post: string; // postLink
  exp: number; // мс
}

const FORM_TTL_MS = 24 * 60 * 60 * 1000;

/** Описание для банка: не больше 125 байт (документация «Платёжная страница»). */
export function clipBytes(s: string, max = 125): string {
  let out = "";
  for (const ch of s) {
    if (Buffer.byteLength(out + ch, "utf8") > max) break;
    out += ch;
  }
  return out;
}

// ── HTTP ────────────────────────────────────────────────────────────────────────────────────────────────────────────

export class HalykError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number | null = null,
    readonly resultCode: string | null = null,
  ) {
    super(message);
  }
}

export interface HalykToken {
  access_token: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  refresh_token?: string;
}

export interface HalykTransaction {
  id: string;
  invoiceID: string;
  amount: unknown;
  currency?: string;
  statusName?: string;
  terminal?: string;
  terminalID?: string;
}

export type HalykStatus = "pending" | "paid" | "failed" | "refunded";

/** statusName → наш статус. Описаны в документации только CHARGE (условие возврата), AUTH (ответ оплаты), REFUND (пример). */
export function mapHalykStatus(statusName: string | undefined): HalykStatus {
  switch ((statusName ?? "").toUpperCase()) {
    case "CHARGE":
      return "paid";
    case "REFUND":
      return "refunded";
    default:
      return "pending"; // AUTH (двухстадийный — не поддержан) и неописанные — ждём, права не открываем
  }
}

export interface HalykProvider extends PaymentProvider {
  readonly invoiceIdOf: (orderId: string) => string;
  /** HTML нашей страницы оплаты по запечатанной ссылке; null — ссылка неверна или истекла. */
  formPage(sealed: string, origin: string): Promise<{ html: string } | null>;
  /** П2 (#1762): чей это заказ и куда вернуться к нему (только свой сайт) — сверить цену до формы банка; null — ссылка неверна. */
  formOrder(sealed: string, origin: string): { orderId: string; failUrl: string | null } | null;
  /** Куда вернуть человека после страницы банка (только свой сайт); null — ссылка неверна. */
  backTarget(sealed: string, origin: string): string | null;
  /** Статус транзакции у банка по № счёта (null — счёт не найден). Для sandbox-проверки и сверки. */
  transaction(invoiceId: string): Promise<HalykTransaction | null>;
}

function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** JSON в <script>: без «</script>» и разрывов строк JS. */
function scriptJson(v: unknown): string {
  return JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function createHalykProvider(cfg: HalykConfig): HalykProvider {
  const hosts = HALYK_HOSTS[cfg.env];
  const oauthUrl = cfg.oauthUrl ?? hosts.oauth;
  const apiUrl = (cfg.apiUrl ?? hosts.api).replace(/\/+$/, "");
  const payformJs = cfg.payformJs ?? hosts.payform;
  const doFetch = cfg.fetch ?? fetch;
  const now = cfg.now ?? (() => new Date());
  const confirm = cfg.confirmByStatus ?? true;

  async function token(fields: Record<string, string>): Promise<HalykToken> {
    const fd = new FormData();
    fd.set("grant_type", "client_credentials");
    fd.set("client_id", cfg.clientId);
    fd.set("client_secret", cfg.clientSecret);
    for (const [k, v] of Object.entries(fields)) fd.set(k, v);
    const res = await doFetch(oauthUrl, { method: "POST", body: fd, cache: "no-store" });
    const body = (await res.json().catch(() => null)) as Partial<HalykToken> | null;
    // В тексте ошибки — только HTTP-код: ни ключей, ни токена
    if (!res.ok || typeof body?.access_token !== "string") throw new HalykError(`halyk: токен не выдан (HTTP ${res.status})`, res.status);
    return body as HalykToken;
  }

  const apiToken = () => token({ scope: HALYK_API_SCOPE, terminal: cfg.terminal });

  function paymentToken(r: { invoiceId: string; tiyn: number; postLink: string }) {
    return token({
      scope: "payment",
      invoiceID: r.invoiceId,
      secret_hash: halykSecretHash(cfg.clientSecret, r.invoiceId),
      amount: String(tiynToProtocol(r.tiyn)),
      currency: "KZT",
      terminal: cfg.terminal,
      postLink: r.postLink,
      failurePostLink: r.postLink,
    });
  }

  async function transaction(invoiceId: string): Promise<HalykTransaction | null> {
    const t = await apiToken();
    const res = await doFetch(`${apiUrl}/check-status/payment/transaction/${encodeURIComponent(invoiceId)}`, {
      headers: { Authorization: `Bearer ${t.access_token}` },
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { resultCode?: unknown; transaction?: HalykTransaction | null } | null;
    const code = body?.resultCode == null ? null : String(body.resultCode);
    if (code === "102") return null; // счёт не найден — «попробуйте позже»
    if (code === "101") return { id: "", invoiceID: invoiceId, amount: 0, statusName: "REJECT" };
    if (!res.ok || code !== "100" || !body?.transaction) throw new HalykError(`halyk: статус не получен (HTTP ${res.status}, код ${code ?? "-"})`, res.status, code);
    return body.transaction;
  }

  function origin(i: CreatePaymentInput): string {
    try {
      return new URL(i.resultUrl).origin;
    } catch {
      return (cfg.siteUrl ?? "").replace(/\/+$/, "");
    }
  }

  function abs(u: string, base: string): string {
    try {
      return new URL(u, base || undefined).toString();
    } catch {
      return u;
    }
  }

  return {
    name: "halyk",
    mode: cfg.env === "prod" ? "live" : "demo", // тестовый стенд — денег нет: в выручку и чеки не попадает
    supports: { refund: true, recurring: false, fiscal: false, minPartialRefundKzt: 10 }, // чек ККМ у банка — после договора (отдельная issue)
    invoiceIdOf: halykInvoiceId,
    transaction,

    async create(i: CreatePaymentInput): Promise<CreatePaymentResult> {
      const tiyn = kztToTiyn(i.amountKzt);
      const invoiceId = halykInvoiceId(i.orderId);
      const base = origin(i);
      const postLink = abs(i.resultUrl, base);
      // Ключи и сумма проверяются до редиректа: ошибка — сейчас, а не на странице банка у семьи
      await paymentToken({ invoiceId, tiyn, postLink });
      const ref: HalykFormRef = {
        o: i.orderId,
        i: invoiceId,
        a: tiyn,
        d: clipBytes(i.description),
        ok: abs(i.returnUrl, base),
        fail: abs(i.failUrl, base),
        post: postLink,
        exp: now().getTime() + FORM_TTL_MS,
      };
      return { providerRef: invoiceId, redirectUrl: `${base}/api/payments/halyk/pay?r=${sealRef(cfg.clientSecret, ref)}`, confirmation: null };
    },

    async formPage(sealed: string, site: string) {
      const ref = openRef<HalykFormRef>(cfg.clientSecret, sealed);
      if (!ref || typeof ref.exp !== "number" || ref.exp < now().getTime()) return null;
      const auth = await paymentToken({ invoiceId: ref.i, tiyn: ref.a, postLink: ref.post });
      const back = (u: string) => `${site}/api/payments/halyk/back?r=${sealRef(cfg.clientSecret, { u, exp: ref.exp })}`;
      const payment = {
        invoiceId: ref.i,
        backLink: back(ref.ok),
        failureBackLink: back(ref.fail),
        postLink: ref.post,
        failurePostLink: ref.post,
        language: "rus",
        description: ref.d,
        terminal: cfg.terminal,
        amount: tiynToProtocol(ref.a),
        currency: "KZT",
        auth,
      };
      const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Оплата — Книга семьи</title>
<style>body{font:18px/1.5 system-ui,sans-serif;margin:0;padding:32px 20px;text-align:center}a{display:inline-block;min-height:48px;padding:12px 20px}</style>
</head><body>
<p id="msg">Открываем страницу оплаты Halyk Bank…</p>
<p id="fail" hidden>Страница оплаты не открылась. <a href="${esc(back(ref.fail))}">Вернуться</a></p>
<script src="${esc(payformJs)}"></script>
<script>
(function(){var p=${scriptJson(payment)};
try{if(window.halyk&&typeof window.halyk.pay==="function"){window.halyk.pay(p);return;}}catch(e){}
document.getElementById("msg").hidden=true;document.getElementById("fail").hidden=false;})();
</script>
</body></html>`;
      return { html };
    },

    formOrder(sealed: string, site: string) {
      const ref = openRef<HalykFormRef>(cfg.clientSecret, sealed);
      if (!ref || typeof ref.o !== "string" || typeof ref.exp !== "number" || ref.exp < now().getTime()) return null;
      try {
        const u = new URL(ref.fail, site);
        return { orderId: ref.o, failUrl: u.origin === new URL(site).origin ? u.toString() : null };
      } catch {
        return { orderId: ref.o, failUrl: null };
      }
    },

    backTarget(sealed: string, site: string) {
      const r = openRef<{ u?: unknown; exp?: unknown }>(cfg.clientSecret, sealed);
      if (!r || typeof r.u !== "string" || typeof r.exp !== "number" || r.exp < now().getTime()) return null;
      try {
        const u = new URL(r.u, site);
        return u.origin === new URL(site).origin ? u.toString() : null;
      } catch {
        return null;
      }
    },

    async parseWebhook(i: WebhookInput): Promise<ProviderEvent | null> {
      let b: Record<string, unknown>;
      try {
        b = JSON.parse(i.rawBody) as Record<string, unknown>;
      } catch {
        return null;
      }
      if (!b || typeof b !== "object") return null;
      const invoiceId = b.invoiceId == null ? "" : String(b.invoiceId);
      const hash = typeof b.secret_hash === "string" ? b.secret_hash : "";
      if (!/^\d{6,15}$/.test(invoiceId) || !hash || !sameSecret(halykSecretHash(cfg.clientSecret, invoiceId), hash)) return null;
      if (b.terminal != null && String(b.terminal) !== cfg.terminal) return null;
      const code = typeof b.code === "string" ? b.code.toLowerCase() : "";
      if (code !== "ok" && code !== "error") return null;
      const txId = b.id == null ? invoiceId : String(b.id);
      const currency = typeof b.currency === "string" && b.currency ? b.currency : "KZT";
      if (code === "error") {
        const t = protocolToTiyn(b.amount) ?? 0;
        return { eventId: `${txId}:error`, kind: "failed", providerRef: invoiceId, orderId: null, amountKzt: t / 100, currency };
      }
      let tiyn = protocolToTiyn(b.amount);
      let cur = currency;
      if (confirm) {
        const tx = await transaction(invoiceId);
        // Банк ещё не показывает счёт — ошибка (ручка ответит 500, банк повторит; сверка доведёт)
        if (!tx) throw new HalykError("halyk: postLink пришёл, а счёт в статусе не найден — повторить позже");
        const st = (tx.statusName ?? "").toUpperCase();
        if (st === "AUTH") throw new HalykError("halyk: платёж только авторизован (AUTH) — терминал двухстадийный, нужен одностадийный");
        if (st !== "CHARGE") return null;
        tiyn = protocolToTiyn(tx.amount); // сумма — из статуса банка
        cur = tx.currency || cur;
      }
      if (tiyn == null) return null;
      return { eventId: `${txId}:ok`, kind: "paid", providerRef: invoiceId, orderId: null, amountKzt: tiyn / 100, currency: cur };
    },

    async status(providerRef: string) {
      const tx = await transaction(providerRef);
      if (!tx) return null;
      if (tx.statusName === "REJECT" && !tx.id) return "failed";
      return mapHalykStatus(tx.statusName);
    },

    async refund(r: { providerRef: string; amountKzt: number; reason: string; idempotencyKey?: string }) {
      const want = kztToTiyn(r.amountKzt);
      const tx = await transaction(r.providerRef);
      if (!tx || !tx.id) throw new HalykError("halyk: возврат — счёт не найден у банка");
      const paid = protocolToTiyn(tx.amount) ?? 0;
      const full = want >= paid;
      // externalID — ключ повтора у банка. Т12 (#1126): с idempotencyKey (id строки refunds) два частичных возврата на одну сумму
      // получают разные ключи, а повтор оборванного вызова — тот же; без ключа — прежняя формула (сумма + причина).
      const ext = createHash("sha256").update(r.idempotencyKey ? `kniga:refund:${r.providerRef}:${want}:${r.idempotencyKey}` : `kniga:refund:${r.providerRef}:${want}:${r.reason}`).digest("hex").slice(0, 24);
      const providerRefundId = `halyk_refund_${ext}`;
      const st = (tx.statusName ?? "").toUpperCase();
      if (st === "REFUND" && full) return { providerRefundId, status: "done" as const }; // уже возвращено — повтор без запроса
      if (st !== "CHARGE") throw new HalykError(`halyk: вернуть можно только списанный платёж (статус ${st || "-"})`);
      if (want > paid) throw new HalykError("halyk: сумма возврата больше суммы платежа");
      if (!full && want < 1000) throw new HalykError("halyk: минимальный возврат — 10 ₸");
      const q = full ? "" : `?amount=${encodeURIComponent(String(tiynToProtocol(want)))}&externalID=${ext}`;
      const t = await apiToken();
      const res = await doFetch(`${apiUrl}/operation/${encodeURIComponent(tx.id)}/refund${q}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${t.access_token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { code?: unknown } | null;
        throw new HalykError(`halyk: возврат отклонён (HTTP ${res.status}, код ${body?.code ?? "-"})`, res.status, body?.code == null ? null : String(body.code));
      }
      return { providerRefundId, status: "done" as const };
    },
  };
}
