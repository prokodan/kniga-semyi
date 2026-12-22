import type { FlagInfo } from "../info";

export default {
  description:
    "«Мои книги» (волна 1 плана «Книги, семья и Род», чаты Р2а и Р2б, docs/v3/ROD.md §6): карточки книг аккаунта с рассказчиком, " +
    "прогрессом и ролью, переключение книг из шапки, «Начать новую книгу» с честной строкой о скидке. Данные — lib/account/books.ts, " +
    "экраны — /account и components/account-nav (Р2б). Цены не меняет. Выключен — кабинет и шапка как сейчас, лишних запросов нет.",
  owner: "Данил",
  issue: 1704,
} satisfies FlagInfo;
