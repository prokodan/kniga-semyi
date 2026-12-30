// Ц5 (docs/v3/CENTERS.md §4.3–§4.6, §3.8): список книг центра, «кому книга», просьба о доступе и список старейшин.
// Два адаптера: Kysely (./sql.ts) и память (./memory.ts), контракт один (./books.test.ts).
//
// ПРАВИЛО то же, что у CenterStore: первый аргумент — orgId. Исключения — вопросы семьи о своей книге и ночная уборка: они перечислены
// в BOOKS_BY_KEY, список сторожит lib/centers/isolation.test.ts.
//
// Список собран из чисел: ни текста, ни названия главы, ни фото, ни адреса записи здесь нет и быть не может (§4.6) — их нет в выборке.
// Телефон отдаёт только elders(): планшету — eldersToday(), где телефона нет вовсе.
import type { BookOrigin, BookPaid, BookPlan, OrgBookRow, OrgElderRow } from "@/lib/types";
import type { BookProgress } from "@/lib/centers/status";
import type { CenterActor } from "../types";

/** О чём центр просит и что получит по «Разрешить» — ровно это. */
export interface Wants {
  staff: boolean;
  screen: boolean;
}

export interface CenterListRow {
  /** null — старая книга АКНЦ, с которой ещё ничего не делали: строки и номера у неё нет (§3.5) */
  row: OrgBookRow | null;
  familyId: string;
  /** Имя рассказчика. Показывать или нет — решает lib/centers/list.ts */
  name: string;
  demo: boolean;
  /** Прежняя галочка «в архив» — ответ на оба вопроса, пока строки нет */
  archive: boolean;
  progress: BookProgress;
  hasOwner: boolean;
  /** Семья ждёт «Да, это семья» (§7) */
  handoverWaiting: boolean;
  /** Просьба без ответа */
  asked: boolean;
  /** Когда запросили удаление книги; null — не удаляется */
  deletionAt: string | null;
  createdAt: string;
  /** Последняя глава; нет глав — день, когда книгу начали */
  lastAt: string;
}

/** Отвязанная или удалённая книга: номер и оплата, больше ничего. */
export interface GoneBook {
  id: string;
  number: number;
  origin: BookOrigin;
  paid: BookPaid;
  detachedAt: string | null;
}

/** ok — просьба записана; wait — уже просили, снова можно с retryAt. */
export type AskResult = { r: "ok"; requestId: string; row: OrgBookRow } | { r: "wait"; askedAt: string; retryAt: string };

export interface OpenRequest {
  id: string;
  orgId: string;
  center: string;
  wants: Wants;
  askedAt: string;
}

export interface Answer {
  yes: boolean;
  /** owner — аккаунт владельца; narrator — тот, кто открыл старую книгу по ссылке семьи (владельца у неё нет) */
  by: "owner" | "narrator";
  accountId: string | null;
  actor: CenterActor;
}

/** Строка списка старейшин для планшета: без телефона и без других дней. */
export type ElderToday = Pick<OrgElderRow, "id" | "name_enc" | "visit_on" | "volunteer_id" | "birth_year">;

export interface NewElderRow {
  /** id даёт вызывающий: он входит в подпись шифртекста */
  id: string;
  nameEnc: string;
  phoneEnc: string | null;
  visitOn: string | null;
  volunteerId: string | null;
  deleteAfter: string;
  by: string | null;
  actor: CenterActor;
}

/** Ц9: записать человека из древа книги, которая сейчас у центра. */
export interface SecondRow extends NewElderRow {
  /** Книга, из древа которой записывают, и id человека древа */
  familyId: string;
  person: string;
  birthYear: number | null;
}

/** closed — из этой книги записывать нельзя (§10.2); waiting — его уже ждут; has_book — его книга уже начата. */
export type SecondResult = "ok" | "closed" | "waiting" | "has_book";

/** Кого из древа этой книги уже ждут или записали: id человека → что с ним. */
export type SecondPeople = Map<string, { waiting: string | null; bookId: string | null; familyId: string | null; number: number | null }>;

export interface ElderPatch {
  visitOn?: string | null;
  volunteerId?: string | null;
  deleteAfter?: string;
  status?: "waiting" | "cancelled";
}

export interface Purged {
  /** Строк старейшин удалено целиком */
  elders: number;
  /** Телефонов стёрто у пришедших: их книга уже не у центра */
  phones: number;
  /** Контактов получателей подарков стёрто */
  recipients: number;
}

export interface CenterBooksStore {
  /** Книги центра, у него и у семей; старые книги АКНЦ без строки — тоже. Чтение строк не создаёт. */
  list(orgId: string, familyId?: string): Promise<CenterListRow[]>;
  /** Отвязанные и удалённые: «Книга № 12, оплачена». */
  gone(orgId: string): Promise<GoneBook[]>;
  /** Поправить «кому книга»: только пока книга у центра. Чужая книга, книга у семьи — null. */
  setPlan(orgId: string, familyId: string, plan: BookPlan, actor: CenterActor): Promise<OrgBookRow | null>;
  /** Попросить семью о доступе. null — книга не этого центра, показ уже есть или её пока не у кого просить. */
  ask(orgId: string, familyId: string, wants: Wants, by: string | null, actor: CenterActor): Promise<AskResult | null>;

  elders(orgId: string): Promise<OrgElderRow[]>;
  /** Кого ждут в этот день — для планшета. */
  eldersToday(orgId: string, day: string): Promise<ElderToday[]>;
  /** false — волонтёр не этого центра */
  addElder(orgId: string, elder: NewElderRow): Promise<boolean>;
  /** Ц9: внести человека из древа. Условие (§10.2) проверяет та же транзакция: книга у центра, без владельца, древо сотрудникам открыто. */
  startSecond(orgId: string, row: SecondRow): Promise<SecondResult>;
  /** Ц9: кто из древа этой книги уже записан или в списке. */
  secondPeople(orgId: string, familyId: string): Promise<SecondPeople>;
  /** Записанного не правим: его книга уже начата. Нет такого — false. */
  updateElder(orgId: string, id: string, patch: ElderPatch, actor: CenterActor): Promise<boolean>;
  /** Удалить строку целиком: человек передумал. */
  removeElder(orgId: string, id: string, actor: CenterActor): Promise<boolean>;

  // ── семья о своей книге ──
  /** Просьба, на которую семья ещё не ответила. */
  openRequest(familyId: string): Promise<OpenRequest | null>;
  /** Ответ семьи: «да» включает ровно то, о чём просили, одной транзакцией. false — отвечать уже не на что. */
  answer(familyId: string, requestId: string, a: Answer): Promise<boolean>;

  // ── ночная уборка (§3.8) ──
  /** today — YYYY-MM-DD; recipientsBefore — подарки, списанные или отозванные раньше этого времени. */
  purge(today: string, recipientsBefore: string): Promise<Purged>;
}

export const BOOKS_BY_KEY = ["openRequest", "answer", "purge"] as const satisfies readonly (keyof CenterBooksStore)[];
