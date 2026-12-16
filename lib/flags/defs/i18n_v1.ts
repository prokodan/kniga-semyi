import type { FlagInfo } from "../info";

export default {
  description:
    "Языки интерфейса (I1, решения 27.11 и 28.11): переключатель ru · en · kk · ko · uk в шапке сайта и в /account, выбор языка — " +
    "cookie ui_locale → Accept-Language браузера → ru; главная, /pricing, /start, /login, запись, книга, «Тариф и покупки» и " +
    "кабинет — по словарям lib/i18n (en полный; kk, ko, uk — полные с Л1b 16.12, без вычитки носителем; где нет перевода — по-русски). Язык рассказа и языки " +
    "книги не меняет. Админка, киоск и центр — по-русски. Выключен — всё по-русски, как было. Решается окружением (FLAGS_ON).",
  owner: "Данил",
  issue: 1166,
  scope: "global",
} satisfies FlagInfo;
