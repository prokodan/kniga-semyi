import type { FlagInfo } from "../info";

export default {
  description:
    "Заказы и оплата на архитектуре настоящей оплаты (чат S1а, docs/v3/PAYMENTS.md): заказ в orders → платёж провайдера " +
    "(по умолчанию demo: «оплачено» тем же путём подписанного уведомления, режим PAY_DEMO_FLOW=redirect — страница оплаты) → " +
    "права в entitlements; что куплено (книга, печать, сказка) — по entitlements, старые demo_orders — для совместимости; " +
    "цены по экономике 05.12 из таблицы prices (цифра 12 900 / 14 900 / 16 900 ₸, вторая книга −20 %, код общины −15 %); " +
    "возврат из /admin/families снимает права. Решается окружением. Выключен — старый путь demo_orders и прежние цены.",
  owner: "Данил",
  issue: 971,
  scope: "global",
} satisfies FlagInfo;
