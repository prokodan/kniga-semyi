import type { FlagInfo } from "../info";

export default {
  description:
    "Печать через партнёров (docs/v3/PRINT.md): цена печати считается по правилам и тарифам, семья платит, когда книга свёрстана, заказ идёт " +
    "партнёру в кабинет /print, очередь, партнёры и цены — в /admin/print. Выключен — цены 39 900 / 59 900 ₸, оплата, очередь и PDF как " +
    "раньше, таблицы print_* не читаются, /print и /admin/print отвечают «такой страницы нет». Решается только окружением.",
  owner: "Данил",
  issue: 2159,
  scope: "global",
} satisfies FlagInfo;
