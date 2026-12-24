import type { FlagInfo } from "../info";

export default {
  description:
    "Скидка и зачёт Рода (волна 5, docs/v3/ROD.md §11): −20 % на первую цифровую книгу приглашённой семьи после «Да, это наши», не больше 5 на Род " +
    "за 365 дней; оплатили раньше подтверждения — разовый зачёт. Нужен rod_v1. Выключен — цены как раньше. Решается только окружением; " +
    "в Production закрыт до ответа юриста (ROD_LEGAL_OK).",
  owner: "Данил",
  issue: 1683,
  scope: "global",
  legal: true,
} satisfies FlagInfo;
