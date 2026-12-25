import "server-only";
// Ц5 (docs/v3/CENTERS.md §4.6, §11, §12.2): список «Книги» и шапка карточки. Строка собирается из чисел и статуса: ни глав, ни фото, ни
// голоса, ни древа здесь нет, и loadModuleViews отсюда не зовём — это сторожит list.test.ts.
//
// Имя рассказчика центр видит всегда, кроме двух случаев:
//   РД-04 — семья пришла по ссылке общины и показ не разрешила: такой книги в списке нет, есть только число «начато книг»;
//   §5.7  — админский режим и центр, который не работает: вместо имени «Книга № N».
import { requireCenterBooksStore, type CenterListRow, type GoneBook } from "@/lib/db/centers/books";
import { canAsk, retryAt } from "@/lib/db/centers/books/rules";
import { deleteOnFor } from "@/lib/jobs/cabinet/service";
import type { BookPlan, OrgBookRow } from "@/lib/types";
import { bookStatus, paidStatus, showStatus, type BookProgress, type BookStatusKey, type PaidStatusKey, type ShowStatusKey } from "./status";
import { namesHidden } from "./support";

export interface BookItem {
  familyId: string;
  /** null — старая книга, с которой в кабинете ещё ничего не делали: номера у неё нет (§3.5) */
  number: number | null;
  /** null — имени здесь показывать нельзя */
  name: string | null;
  demo: boolean;
  status: BookStatusKey;
  show: ShowStatusKey;
  paid: PaidStatusKey;
  progress: BookProgress;
  plan: BookPlan;
  hasOwner: boolean;
  /** Сотрудник может читать и править: показ сотрудникам разрешён (§4.4) */
  staffReads: boolean;
  staffOn: boolean;
  screenOn: boolean;
  /** «Попросить доступ»: можно; уже просили — с какого дня снова; null — просить не о чем */
  ask: { open: true } | { open: false; askedAt: string; retryAt: string } | null;
  /** #1953: день, когда книга исчезнет; null — её не удаляют */
  eraseOn: string | null;
  createdAt: string;
  lastAt: string;
  row: OrgBookRow | null;
}

/** Старая книга АКНЦ без строки: то же, что появится в строке при первом действии (ensureRow). */
const legacyRow = (r: CenterListRow): Pick<OrgBookRow, "custody" | "family_id" | "plan" | "show_staff" | "show_screen" | "origin" | "paid" | "link_open" | "asked_at"> => ({
  custody: r.hasOwner ? "family" : "center",
  family_id: r.familyId,
  plan: "center",
  show_staff: r.archive,
  show_screen: r.archive,
  origin: "legacy",
  paid: "legacy",
  link_open: true,
  asked_at: null,
});

export function bookItem(r: CenterListRow, o: { hidden: boolean; now?: Date }): BookItem {
  const b = r.row ?? legacyRow(r);
  const again = b.asked_at ? retryAt(b.asked_at) : null;
  const waits = again !== null && Date.parse(again) > (o.now ?? new Date()).getTime();
  return {
    familyId: r.familyId,
    number: r.row?.number ?? null,
    name: o.hidden ? null : r.name,
    demo: r.demo,
    status: bookStatus(b, r.progress, { handoverWaiting: r.handoverWaiting, hasOwner: r.hasOwner }),
    show: showStatus(b, r.asked),
    paid: paidStatus(b),
    progress: r.progress,
    plan: b.plan,
    hasOwner: r.hasOwner,
    staffReads: b.show_staff && !o.hidden,
    staffOn: b.show_staff,
    screenOn: b.show_screen,
    ask: !canAsk(b) ? null : waits ? { open: false, askedAt: b.asked_at!, retryAt: again! } : { open: true },
    eraseOn: r.deletionAt ? deleteOnFor(r.deletionAt).toISOString() : null,
    createdAt: r.createdAt,
    lastAt: r.lastAt,
    row: r.row,
  };
}

/** РД-04: книга по ссылке общины без единого «да» — центр знает только, что она есть. */
export const countedOnly = (r: Pick<CenterListRow, "row">): boolean => r.row?.origin === "community" && !r.row.show_staff && !r.row.show_screen;

export interface BooksPage {
  items: BookItem[];
  /** Книги по ссылке общины без показа: «начато книг: N» */
  community: number;
  /** Отвязанные: «Книга № 12, оплачена» */
  gone: GoneBook[];
  /** «Ждут передачи семье» (§4.3): книга у центра, а рассказчик решил «семье» */
  toFamily: number;
}

/** Удаляемая книга никого не ждёт (#1953): забрать её нельзя, пока удаление не отменили. */
export const waitsFamily = (b: Pick<BookItem, "status" | "plan" | "progress" | "eraseOn">): boolean =>
  !b.eraseOn && b.plan !== "center" && b.progress.stories > 0 && !["family", "detached", "closed"].includes(b.status);

export function booksPage(rows: readonly CenterListRow[], gone: GoneBook[], o: { hidden: boolean; now?: Date }): BooksPage {
  const items = rows.filter((r) => !countedOnly(r)).map((r) => bookItem(r, o));
  return { items, community: rows.length - items.length, gone, toFamily: items.filter(waitsFamily).length };
}

export async function loadBooks(orgId: string): Promise<BooksPage> {
  const store = requireCenterBooksStore();
  const [rows, gone, hidden] = await Promise.all([store.list(orgId), store.gone(orgId), namesHidden(orgId)]);
  return booksPage(rows, gone, { hidden });
}

/** Одна книга центра. Чужая, неизвестная и книга «только число» — null, как «нет такой». */
export async function loadBook(orgId: string, familyId: string): Promise<BookItem | null> {
  const [[row], hidden] = await Promise.all([requireCenterBooksStore().list(orgId, familyId), namesHidden(orgId)]);
  return row && !countedOnly(row) ? bookItem(row, { hidden }) : null;
}
