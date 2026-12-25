// Ц7 (docs/v3/CENTERS.md §8): прайс, баланс, счета и ссылки центра. Два адаптера — Kysely (./sql.ts) и память (./memory.ts), контракт один.
// ПРАВИЛО: первый аргумент — orgId. Исключения — MONEY_BY_KEY: вопрос по ключу ссылки или книги, админка команды и задания.
// Остаток меняет только lib/centers/balance.ts.
import type { NewFamily } from "@/lib/db/family/types";
import type { BalanceUnit, Family, InvoiceStatus, OrgBalanceMove, OrgBalanceRow, OrgInvoiceLine, OrgInvoiceRow, OrgLinkRow, OrgPriceRow, OrgStatus, Storyteller } from "@/lib/types";
import type { BookLedger } from "@/lib/centers/print-add";
import { CENTER } from "@/lib/centers/settings";
import type { CenterActor } from "../types";

export interface NewInvoice {
  lines: OrgInvoiceLine[];
  totalKzt: number;
  demo: boolean;
  /** Ключ формы: второе нажатие «Получить счёт» вернёт тот же счёт */
  idem: string;
  by: string | null;
}

export interface NewLink {
  id: string;
  tokenHmac: string;
  by: string | null;
}

/** Ссылка в кабинете: с № книги, если по ней начали. */
export interface CenterLink extends OrgLinkRow {
  bookNumber: number | null;
  /** Подарок можно отозвать: ещё не начат, или начат давно, а первой главы нет (РД-10). Окончательно решает revokeGift. */
  revocable: boolean;
}

/** Ссылка для того, кто её открыл: чья и действует ли центр. */
export interface OpenLink extends OrgLinkRow {
  orgName: string;
  orgStatus: OrgStatus;
}

/** Отложенная книга, которую не продолжают: центр может вернуть её на баланс. */
export interface WaitingBook {
  id: string;
  number: number;
  created_at: string;
}

export interface Adjust {
  /** id формы — ключ повтора */
  id: string;
  kind: "grant" | "correct";
  unit: BalanceUnit;
  n: number;
  reason: string;
}

export interface TeamInvoice extends OrgInvoiceRow {
  orgName: string;
}

export interface Charged {
  /** Списано книг после первой главы */
  spent: number;
  /** Отложено заново: освобождённую книгу продолжили (РД-10) */
  again: number;
  /** Возвращено на баланс: отозванный подарок, у которого книга осталась отложенной */
  returned: number;
  failed: number;
}

/** Ц9: какая единица, какое право (entitlements.sku) и, для языка, какой язык. */
export interface NewExtra {
  familyId: string;
  unit: "audio" | "tale" | "lang";
  sku: string;
  lang?: string | null;
}
export type ExtraResult = "ok" | "repeated" | "empty" | "closed";

export interface MoneyStore {
  /** Прайс центра на момент: свои цены главнее общих. Пусто — прайса нет, счёт не создаём. */
  prices(orgId: string, at: string): Promise<OrgPriceRow[]>;
  balance(orgId: string): Promise<OrgBalanceRow[]>;
  /** Сколько книг списано за всё время. */
  spent(orgId: string): Promise<number>;
  history(orgId: string, limit: number): Promise<OrgBalanceMove[]>;
  /** А2: из чего посчитать, сколько центр заплатил за книгу (lib/centers/print-add.ts). */
  bookLedger(orgId: string, bookId: string): Promise<BookLedger>;

  invoices(orgId: string): Promise<OrgInvoiceRow[]>;
  invoice(orgId: string, id: string): Promise<OrgInvoiceRow | null>;
  /** null — центр не работает или ключ занят чужим счётом. А2: по книге с доплатой (lines[].bookId) счёт уже есть — вернётся он. */
  /** repeat — такой счёт уже был (тот же ключ или та же книга): вернули его, нового нет */
  createInvoice(orgId: string, i: NewInvoice, actor: CenterActor): Promise<(OrgInvoiceRow & { repeat?: true }) | null>;
  /** Отменить можно только счёт, который ждёт оплаты. */
  cancelInvoice(orgId: string, id: string, actor: CenterActor): Promise<boolean>;

  links(orgId: string): Promise<CenterLink[]>;
  /** Подарок и отложенная книга — одна транзакция. empty — баланс пуст, closed — центр не работает. Тот же id ещё раз — ok. */
  createGift(orgId: string, i: NewLink & { recipientEnc: string }, actor: CenterActor): Promise<"ok" | "empty" | "closed">;
  /** started — книга уже начата, gone — нет такой ссылки или она отозвана раньше. */
  revokeGift(orgId: string, id: string, actor: CenterActor): Promise<"ok" | "started" | "gone">;
  /** Новая ссылка общины; прежняя, если была, перестаёт работать. */
  newCommunity(orgId: string, i: NewLink, actor: CenterActor): Promise<"ok" | "closed">;
  closeCommunity(orgId: string, actor: CenterActor): Promise<boolean>;
  /** Сколько книг начато по ссылкам общины этого центра — только число (§9). */
  communityBooks(orgId: string): Promise<number>;

  /** Отложенные книги у центра без первой главы, начатые раньше before. */
  waiting(orgId: string, before: string): Promise<WaitingBook[]>;
  releaseBook(orgId: string, bookId: string, before: string, actor: CenterActor): Promise<boolean>;
  /** Команда: подарить или исправить. false — в минус нельзя или центра нет. */
  adjust(orgId: string, i: Adjust, actor: CenterActor): Promise<boolean>;
  /**
   * А2 (§18): АКНЦ переходит на баланс — с этой минуты книги откладываются с него, n книг приходят сразу, сказка и язык открыты всем книгам
   * АКНЦ. Одна транзакция. already — центр уже на балансе, ничего не изменили; gone — это не АКНЦ или центр не работает.
   */
  startBalance(orgId: string, i: { n: number; reason: string }, actor: CenterActor): Promise<"ok" | "already" | "gone">;
  /**
   * Ц9: доп для книги у центра — единица баланса и право семьи одной транзакцией. repeated — право уже есть, вторая единица не тратится;
   * empty — единиц нет; closed — центр не работает или книга уже не у центра.
   */
  takeExtra(orgId: string, i: NewExtra, actor: CenterActor): Promise<ExtraResult>;

  // ── по ключу ссылки или книги ──
  linkByHash(tokenHmac: string): Promise<OpenLink | null>;
  /** Меняет только отметку «открыта». */
  markOpened(linkId: string): Promise<void>;
  /** Книгу начинают по ссылке общины: обычная книга и запись, чья скидка, — одной транзакцией (#1849). Зовёт lib/centers/create.ts. */
  startCommunity(linkId: string, orgRef: string, family: NewFamily): Promise<{ family: Family; storyteller: Storyteller }>;
  /** Центр, чья скидка обещана книге; нет — null. name: null — книга живёт в другом регионе, чем центр (#1848): строк центра там нет. */
  communityOf(familyId: string): Promise<{ orgId: string; name: string | null } | null>;

  // ── команда и задания ──
  teamInvoices(status: InvoiceStatus | null, limit: number): Promise<TeamInvoice[]>;
  teamInvoice(id: string): Promise<TeamInvoice | null>;
  /** already — уже оплачен; второе нажатие ничего не меняет. */
  payInvoice(id: string, staffId: string | null, actor: CenterActor): Promise<"ok" | "already" | "cancelled" | "gone">;
  charge(limit: number): Promise<Charged>;
  /** Центры, где книг осталось мало и ещё не предупреждали: отметка ставится здесь же, письмо уйдёт один раз. */
  lowBalances(): Promise<{ orgId: string; available: number }[]>;
  /** Сколько остатков не равны сумме журнала. */
  mismatches(): Promise<number>;
}

export const MONEY_BY_KEY = [
  "linkByHash", "markOpened", "startCommunity", "communityOf", "teamInvoices", "teamInvoice", "payInvoice", "charge", "lowBalances", "mismatches",
] as const satisfies readonly (keyof MoneyStore)[];

/** Общий прайс центров в org_prices. */
export const PRICE_REF = "centers";

export const LINK_COLS = ["id", "org_id", "kind", "recipient_enc", "status", "org_book_id", "created_by", "created_at", "opened_at", "started_at", "spent_at", "revoked_at"] as const;
export const INVOICE_COLS = ["id", "org_id", "number", "lines", "total_kzt", "status", "demo", "created_by", "created_at", "paid_by", "paid_at", "cancelled_at"] as const;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Условие кнопки «Отозвать подарок» — то же, что проверяет revokeGift (#1934). settled — глава есть, книга отвязана или уехала. */
export const giftRevocable = (l: Pick<OrgLinkRow, "kind" | "status" | "started_at">, settled: boolean): boolean =>
  l.kind === "gift" &&
  (l.status === "created" || l.status === "opened" || (l.status === "started" && l.started_at !== null && !settled && new Date(l.started_at).toISOString() <= daysAgo(CENTER.releaseGiftDays)));
export const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString();
