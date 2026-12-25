// U1 (#770): плитки хаба книги — по модели и capabilities: нет ссылки или не положено аудитории — плитки нет.
// Вынесено из BookHub.tsx (Д3b), чтобы хаб прежнего вида и хаб v3 (components/book/v3/BookHubV3.tsx) брали один список,
// а тест проверял его без разметки. Чистая функция, без server-only.
//
// #1206 (багфикс, без флага): читатель (viewer, Т10) — по lib/authz у него нет `manage_members` / `manage_links` (приглашать
// родных) и нет `pay` (покупки), docs/AUTHZ.md §3. Плитка «Пригласить родных» вела на #invite, а этого раздела у читателя нет
// (BookHubPage не рисует ShareLink при readOnly) — нажатие никуда не вело. «Тариф и покупки» / «Допы» у читателя открывали
// экран payGate («оплату делает владелец книги») без единой кнопки. Обе плитки у читателя не показываем. Остальные — как были:
// «Решения» открываются у читателя только для просмотра (А5-2, #1108), «Сказки и истории» — чтение готовых книжек.
import type { Locale } from "@/lib/i18n/locales";
import { makeT, makeTp } from "@/lib/i18n/translate";
import { decisionsCountIn } from "@/lib/i18n/tails";
import { NAMES_CHANGED_NOTE } from "@/lib/spelling/apply";
import type { BookCapabilities } from "@/lib/book/view/capabilities";
import type { BookView } from "@/lib/book/view/types";

export interface Tile {
  key: string;
  title: string;
  note: string | null;
  href: string;
  accent?: boolean;
}

/** Строка под оглавлением: «Голоса семьи», «Внуки спрашивают» */
export interface HubRow {
  title: string;
  note: string;
  href: string;
}

export interface HubTileOptions {
  /** #1206: открыл читатель (роль viewer) — без «Пригласить родных» и без покупок */
  reader?: boolean;
}

export function hubTiles(view: BookView, caps: BookCapabilities, locale: Locale = "ru", opts: HubTileOptions = {}): Tile[] {
  const t = makeT(locale);
  const tp = makeTp(locale);
  const h = view.hrefs;
  const reader = opts.reader === true;
  const tiles: Tile[] = [];
  if (view.decisions && caps.canDecide && h.decisions) {
    const n = view.decisions.count;
    tiles.push({ key: "decisions", title: t("book.tile.decisions"), note: n > 0 ? decisionsCountIn(locale, n) : t("book.tile.decisions.none"), href: h.decisions, accent: n > 0 });
  }
  if (h.names) tiles.push({ key: "names", title: t("book.tile.names"), note: t("book.tile.names.note"), href: h.names });
  if (h.tree) tiles.push({ key: "tree", title: t("book.tile.tree"), note: t("book.tile.tree.note"), href: h.tree });
  // чат U (флаг name_spelling): PDF собран до правки имён — отметка на плитке
  if (h.book && caps.showTokens) tiles.push({ key: "book", title: t("book.tile.pdf"), note: view.namesChanged ? NAMES_CHANGED_NOTE : t("book.tile.pdf.note"), href: h.book, ...(view.namesChanged ? { accent: true } : {}) });
  const voice = caps.showVoices ? view.sections.find((s) => s.listenHref)?.listenHref : null;
  if (voice) tiles.push({ key: "voices", title: t("book.tile.voices"), note: tp("book.tile.voices", view.voices), href: voice });
  if (caps.adminActions && h.tales) tiles.push({ key: "tales", title: t("book.tile.tales"), note: t("book.tile.tales.note"), href: h.tales });
  // Ф2 (флаг payments_v2): «Тариф и покупки» — один экран с книги вместо «Допов». #1206: читателю — нет (нет права pay)
  if (!reader && caps.adminActions && h.purchases) tiles.push({ key: "extras", title: t("book.tile.purchases"), note: t("book.tile.purchases.note"), href: h.purchases });
  else if (!reader && caps.adminActions && h.extras) tiles.push({ key: "extras", title: t("book.tile.extras"), note: t("book.tile.extras.note"), href: h.extras });
  // #1206: читателю — нет (нет права приглашать, раздела #invite у него нет)
  if (!reader && caps.adminActions && caps.showTokens) tiles.push({ key: "invite", title: t("book.tile.invite"), note: t("book.tile.invite.note"), href: "#invite" });
  return tiles;
}
