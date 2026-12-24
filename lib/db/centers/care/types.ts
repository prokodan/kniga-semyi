// Ц8 (docs/v3/CENTERS.md §8.6, §12.2, §12.5): числа центра, обращения «Написать нам» и заявки на печать.
// Два адаптера — Kysely (./sql.ts) и память (./memory.ts), контракт один (./care.test.ts).
// ПРАВИЛО: первый аргумент — orgId. Исключения — CARE_BY_KEY: админка команды видит заявки и обращения всех центров.
//
// Тексты обращений и адреса доставки хранилище не читает: сюда приходит и отсюда уходит только шифртекст (lib/centers/{tickets,print}.ts).
import type { OrgPrintRow, OrgStatus, OrgTicketRow, PrintStatus, TicketStatus, TicketTopic } from "@/lib/types";
import type { CenterActor } from "../types";

/** Книга для отчёта: одни даты. Ни имени, ни id семьи в выборке нет (РД-12). */
export interface BookMark {
  createdAt: string;
  /** Готовы все главы; у отвязанной неизвестно — null */
  readyAt: string | null;
  handedAt: string | null;
  /** Семья отвязала или удалила книгу */
  gone: boolean;
  /** По ссылке общины без показа: считаем только «начата» (РД-04) */
  community: boolean;
}

export interface GiftMark {
  createdAt: string;
  /** По подарку начали книгу */
  startedAt: string | null;
}

export interface NewPrint {
  /** id формы — ключ повтора и часть подписи шифртекста */
  id: string;
  /** Строка org_books */
  bookId: string;
  copies: number;
  deliveryEnc: string;
  by: string | null;
}

export interface CenterPrint extends OrgPrintRow {
  bookNumber: number;
}

export interface TeamPrint extends CenterPrint {
  orgName: string;
  /** Книга уже не у центра (передана, отвязана, закрыта, удалена): печатать нельзя, остаётся отменить */
  bookGone: boolean;
  /** У центра нет баланса: единицы не откладывали */
  free: boolean;
}

export interface NewMessage {
  id: string;
  bodyEnc: string;
}

export interface NewTicket {
  id: string;
  topic: TicketTopic;
  /** № книги, если его указали; нет такой книги у центра — обращение без книги */
  bookNumber: number | null;
  by: string | null;
  message: NewMessage;
}

export interface TicketMessage {
  id: string;
  author: "center" | "team";
  author_ref: string;
  body_enc: string;
  at: string;
}

export interface CenterTicket extends OrgTicketRow {
  bookNumber: number | null;
  /** С какого времени центр ждёт ответа: от него считается «ответить до» */
  askedAt: string;
}

export interface TeamTicket extends CenterTicket {
  orgName: string;
  orgStatus: OrgStatus;
}

export interface CareStore {
  // ── числа ──
  bookMarks(orgId: string): Promise<BookMark[]>;
  /** Подарки, которые не отозваны. */
  giftMarks(orgId: string): Promise<GiftMark[]>;

  // ── печать ──
  prints(orgId: string): Promise<CenterPrint[]>;
  /** Заявка и отложенные единицы — одна транзакция. empty — печатных книг не хватает; gone — книга не у этого центра. Тот же id ещё раз — ok. */
  createPrint(orgId: string, p: NewPrint, actor: CenterActor): Promise<"ok" | "empty" | "closed" | "gone">;
  /** late — уже печатают. Единицы возвращаются на баланс. */
  cancelPrint(orgId: string, id: string, actor: CenterActor): Promise<"ok" | "late" | "gone">;

  // ── обращения; pay — показывать ли тему «Оплата» (только руководителю) ──
  tickets(orgId: string, pay: boolean): Promise<CenterTicket[]>;
  ticket(orgId: string, id: string, pay: boolean): Promise<{ ticket: CenterTicket; messages: TicketMessage[] } | null>;
  /** made: false — тот же id уже был: письмо и бот второй раз не зовём. null — id занят другим центром. */
  createTicket(orgId: string, t: NewTicket, actor: CenterActor): Promise<{ number: number; made: boolean } | null>;
  /** Центр дописал: снова «Ждёт ответа», закрытое открывается. */
  reply(orgId: string, id: string, m: NewMessage, pay: boolean, actor: CenterActor): Promise<{ number: number; made: boolean } | null>;
  close(orgId: string, id: string, pay: boolean, actor: CenterActor): Promise<boolean>;

  // ── команда ──
  teamPrints(status: PrintStatus | null, limit: number): Promise<TeamPrint[]>;
  teamPrint(id: string): Promise<TeamPrint | null>;
  /** gone — нет заявки; bad — так перейти нельзя; no_book — книги уже нет, остаётся отменить. */
  movePrintTo(id: string, to: PrintStatus, actor: CenterActor): Promise<"ok" | "bad" | "gone" | "no_book">;
  teamTickets(status: TicketStatus | null, limit: number): Promise<TeamTicket[]>;
  teamTicket(id: string): Promise<{ ticket: TeamTicket; messages: TicketMessage[] } | null>;
  /** Ответ команды: «Есть ответ». */
  teamReply(id: string, m: NewMessage, actor: CenterActor): Promise<{ ticket: TeamTicket; made: boolean } | null>;
  teamClose(id: string, actor: CenterActor): Promise<boolean>;
}

export const CARE_BY_KEY = ["teamPrints", "teamPrint", "movePrintTo", "teamTickets", "teamTicket", "teamReply", "teamClose"] as const satisfies readonly (keyof CareStore)[];

export const PRINT_COLS = ["id", "org_id", "org_book_id", "copies", "delivery_enc", "status", "created_by", "created_at", "changed_at"] as const;
export const TICKET_COLS = ["id", "org_id", "number", "topic", "status", "org_book_id", "created_by", "created_at", "answered_at", "closed_at"] as const;
export const MESSAGE_COLS = ["id", "author", "author_ref", "body_enc", "at"] as const;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Кто написал: id аккаунта или сотрудника команды, без имени */
export const authorRef = (a: CenterActor): string => (a.ref ?? a.kind).slice(0, 80);
/** Книга, которую центр может напечатать: она у него, а не у семьи */
export const printable = (b: { custody: string; family_id: string | null }): boolean => b.custody === "center" && b.family_id !== null;
/** Экрану центра название и состояние центра не нужны: он и так свой. */
export function ownTicket(t: TeamTicket): CenterTicket {
  const own: Partial<TeamTicket> = { ...t };
  delete own.orgName;
  delete own.orgStatus;
  return own as CenterTicket;
}
