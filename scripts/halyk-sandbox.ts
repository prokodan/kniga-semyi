// S2c-0: проверка адаптера Halyk ePay на ТЕСТОВОМ стенде банка (workflow payments-halyk-sandbox, ручной запуск).
// Только тестовый стенд: HALYK_ENV=prod — отказ. Ключи — тестовый мерчант из публичной документации epayment.kz
// («Тестовые данные»), в GitHub Secrets HALYK_TEST_*; в лог и Summary не печатаются ни ключи, ни токены, ни маска карты.
//
//   ACTION=smoke   — токен API + статус несуществующего счёта (ждём «не найден», код 102) + токен оплаты на 100 ₸
//                    (проверка полей: invoiceID, amount, secret_hash, terminal, postLink). Денег и карт нет.
//   ACTION=status  — статус счёта INVOICE (после оплаты на странице банка): statusName, сумма, наш статус.
//   ACTION=refund  — возврат по счёту INVOICE: AMOUNT_KZT — частичный на эту сумму; пусто — частичный 10 ₸, затем остаток
//                    (проверяет оба пути и что пишет банк в statusName после частичного — в документации не описано).
//
// Тестовый платёж (одна оплата → возврат): docs/v3/PAYMENTS.md §8а «Как проверить на стенде».
import { appendFileSync } from "node:fs";
import { createHalykProvider, halykConfigFromEnv, halykInvoiceId, protocolToTiyn, type HalykTransaction } from "../lib/payments/providers/halyk";

const lines: string[] = [];
let failed = false;
const say = (s: string) => {
  lines.push(s);
  console.log(s);
};
const ok = (s: string) => say(`✅ ${s}`);
const bad = (s: string) => {
  failed = true;
  say(`❌ ${s}`);
};
const msg = (e: unknown) => (e instanceof Error ? e.message.slice(0, 200) : "ошибка");
const tx = (t: HalykTransaction | null) =>
  t ? `statusName=${t.statusName ?? "-"}, сумма ${((protocolToTiyn(t.amount) ?? 0) / 100).toLocaleString("ru-RU")} ${t.currency ?? "KZT"}` : "счёт не найден (102)";

async function main() {
  const cfg = halykConfigFromEnv(process.env);
  if (!cfg) {
    bad("не заданы HALYK_CLIENT_ID / HALYK_CLIENT_SECRET / HALYK_TERMINAL (GitHub Secrets HALYK_TEST_*: тестовый мерчант из документации)");
    return;
  }
  if (cfg.env !== "test") {
    bad("HALYK_ENV=prod — этот скрипт только для тестового стенда");
    return;
  }
  const halyk = createHalykProvider(cfg);
  const site = (process.env.STAGING_URL?.trim() || "https://example.kz").replace(/\/+$/, "");
  const action = process.env.ACTION?.trim() || "smoke";
  const invoice = process.env.INVOICE?.trim() || "";
  say(`## Halyk ePay — тестовый стенд: ${action}`);

  if (action === "smoke") {
    const probe = halykInvoiceId(`sandbox-probe-${Date.now()}`);
    try {
      const t = await halyk.transaction(probe);
      if (t === null) ok("токен API выдан; статус несуществующего счёта — «не найден» (102)");
      else bad(`статус несуществующего счёта неожиданно найден: ${tx(t)}`);
    } catch (e) {
      bad(`токен API / статус: ${msg(e)}`);
    }
    try {
      const r = await halyk.create({
        orderId: `sandbox-${Date.now()}`,
        number: 1,
        amountKzt: 100,
        description: "Книга семьи, проверка стенда",
        items: [{ title: "Проверка стенда", qty: 1, amountKzt: 100 }],
        returnUrl: `${site}/`,
        failUrl: `${site}/`,
        resultUrl: `${site}/api/payments/webhook/halyk`,
      });
      ok(`токен оплаты выдан (счёт ${r.providerRef}, 100 ₸, secret_hash, терминал, postLink); страница оплаты: ${r.redirectUrl ? "есть адрес" : "нет адреса"}`);
    } catch (e) {
      bad(`токен оплаты: ${msg(e)}`);
    }
    return;
  }

  if (!/^\d{6,15}$/.test(invoice)) {
    bad("INVOICE — № счёта у банка (orders.provider_ref заказа, 12 цифр)");
    return;
  }

  if (action === "status") {
    try {
      const t = await halyk.transaction(invoice);
      ok(`счёт ${invoice}: ${tx(t)}; наш статус — ${await halyk.status(invoice)}`);
    } catch (e) {
      bad(`статус: ${msg(e)}`);
    }
    return;
  }

  if (action === "refund") {
    try {
      const t0 = await halyk.transaction(invoice);
      say(`до возврата: ${tx(t0)}`);
      if (!t0 || (t0.statusName ?? "").toUpperCase() !== "CHARGE") {
        bad("вернуть можно только списанный платёж (CHARGE) — сначала оплатите счёт тестовой картой на странице банка");
        return;
      }
      const paid = (protocolToTiyn(t0.amount) ?? 0) / 100;
      const custom = process.env.AMOUNT_KZT?.trim() ? Number(process.env.AMOUNT_KZT) : null;
      const steps = custom != null ? [custom] : paid > 10 ? [10, paid - 10] : [paid];
      for (const a of steps) {
        const r = await halyk.refund({ providerRef: invoice, amountKzt: a, reason: "sandbox" });
        ok(`возврат ${a.toLocaleString("ru-RU")} ₸ из ${paid.toLocaleString("ru-RU")} ₸ — ${r.status}`);
        say(`после: ${tx(await halyk.transaction(invoice))}`);
      }
      const end = await halyk.status(invoice);
      if (custom == null) {
        if (end === "refunded") ok("итог: возвращено полностью (REFUND)");
        else bad(`итог: ожидали refunded, у банка — ${end}`);
      }
    } catch (e) {
      bad(`возврат: ${msg(e)}`);
    }
    return;
  }
  bad(`неизвестное ACTION=${action}: smoke | status | refund`);
}

main()
  .catch((e) => bad(msg(e)))
  .finally(() => {
    const out = process.env.GITHUB_STEP_SUMMARY;
    if (out) appendFileSync(out, `${lines.join("\n\n")}\n`);
    process.exitCode = failed ? 1 : 0;
  });
