import type { FlagInfo } from "../info";

export default {
  description:
    "Новый сайт (чат S2е, docs/v3/SPEC.md §5): главная с тремя шагами и голосом по QR из демо-книги, /pricing (цены из каталога), " +
    "/centers, /contacts, /legal/offer и /legal/refund (черновики, ждут юриста), robots и sitemap. Решается окружением. " +
    "Выключен — на / прежний нейтральный первый экран, остальных страниц сайта нет (404), robots закрывает только служебное, sitemap пуст.",
  owner: "Данил",
  issue: 987,
  scope: "global",
} satisfies FlagInfo;
