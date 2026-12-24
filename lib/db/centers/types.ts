// Ц1 (docs/v3/CENTERS.md §3.4–§3.6): хранилище центров. Два адаптера — Kysely (./sql.ts) и память (./memory.ts), контракт один.
//
// ПРАВИЛО: первый аргумент — orgId, без значения по умолчанию. Исключение — вопрос «чья это книга» по familyId (rowsOf, lockOf,
// ensureRow, …): они перечислены в CENTER_BY_FAMILY, список сторожит lib/centers/isolation.test.ts. Пустой, неизвестный или чужой
// центр получает пусто / false, а не ошибку «чужое».
import type { BookOrigin, BookPlan, Family, OrgActorKind, OrgBookRow, OrgBrandRow, OrgRow, ShowConsentBy, Storyteller } from "@/lib/types";
import type { ConsentMethod } from "@/lib/consent/rules";
import type { NewFamily } from "../family/types";

export interface CenterActor {
  kind: OrgActorKind;
  /** Короткая ссылка на того, кто сделал: id аккаунта, планшета, волонтёра. Без имён. */
  ref?: string | null;
}

export interface ShowChoice {
  staff: boolean;
  screen: boolean;
}

export interface NewCenterBook {
  /** Карточка рассказчика — та же, что у обычной книги */
  family: NewFamily;
  origin: Exclude<BookOrigin, "legacy">;
  /** Кому книга (§4.3); нет — «пока в центре» */
  plan?: BookPlan;
  /**
   * Чем оплачена: hold — отложить книгу с баланса центра (по умолчанию); gift — уже отложена, когда создавали подарок;
   * family — платит семья сама (ссылка общины): права на книгу от центра нет.
   */
  pay?: "hold" | "gift" | "family";
  /** Ц7: подарочная ссылка, по которой начинают: гасится той же транзакцией. Уже начата или отозвана — CenterBookError("link_used"). */
  linkId?: string | null;
  /** Владелец с первого дня (подарок, община): книга сразу у семьи. Нет — книга у центра, владельца нет. */
  ownerId?: string | null;
  /** Ответы о показе; нет — «нет» и «нет» */
  show?: ShowChoice;
  /** Согласие на запись галочкой; нет — его запишет экран согласия, как сейчас */
  consent?: { method: ConsentMethod; policy_version: string; consent_version: string } | null;
  /** Ссылка /f/<токен> открывает книгу без планшета и сотрудника (вход по общему PIN АКНЦ) */
  linkOpen?: boolean;
  volunteerId?: string | null;
  /** Вторая книга из древа (§10.2): из какой книги этого центра и для какого человека. На планшете её берут из строки списка (elderId) */
  parent?: { orgBookId: string; person: string | null } | null;
  /** Ц5: строка списка старейшин, которую записали: станет «записан» той же транзакцией. Ц9: ждали из древа — книга связана с той, откуда позвали */
  elderId?: string | null;
  /** Idempotency-Key: повтор возвращает уже созданную книгу */
  idem?: string | null;
  actor: CenterActor;
}

export type CreatedBook =
  | { repeated: false; book: OrgBookRow; family: Family; storyteller: Storyteller }
  /** Повтор запроса: книга уже есть. Ссылку даёт вызывающий (serviceLinkToken). */
  | { repeated: true; book: OrgBookRow };

/** org_closed — центра нет или он не принимает новые книги; balance_empty — нечего отложить; link_used — подарок уже начат или отозван. */
export class CenterBookError extends Error {
  constructor(readonly code: "org_closed" | "balance_empty" | "bad_request" | "link_used") {
    super(`книга центра: ${code}`);
    this.name = "CenterBookError";
  }
}

export interface ShowChange {
  /** null — этот вопрос не трогаем */
  staff: boolean | null;
  screen: boolean | null;
  by: ShowConsentBy;
  actor: CenterActor;
}

/** Замок ссылки (§5.6): книга у центра без владельца и ссылка не открыта. */
export interface BookLock {
  orgId: string;
  custody: "center" | "closed";
}

export interface CenterStore {
  org(orgId: string): Promise<OrgRow | null>;
  brand(orgId: string): Promise<OrgBrandRow | null>;
  /** Книги центра, у которых есть строка: у центра и у семьи; новые сверху. Старых книг АКНЦ без строки здесь нет — familyIds. */
  books(orgId: string): Promise<OrgBookRow[]>;
  /** id всех семей центра, старые книги АКНЦ — тоже. */
  familyIds(orgId: string): Promise<string[]>;
  /** Книга этого центра по id семьи. Чужая, отвязанная, закрытая, без строки — null. */
  book(orgId: string, familyId: string): Promise<OrgBookRow | null>;
  /** Книга закрытого хранения по номеру в центре (§13, случай 20): в списках центра таких нет, поднимает их только команда. */
  closedBook(orgId: string, number: number): Promise<OrgBookRow | null>;
  /** Одна транзакция (§3.6). Ошибки — CenterBookError. */
  createBook(orgId: string, input: NewCenterBook): Promise<CreatedBook>;
  /** Ответ о показе. Правила — lib/centers/consent.ts. Не книга этого центра — null. */
  setShow(orgId: string, familyId: string, change: ShowChange): Promise<OrgBookRow | null>;

  // ── чья это книга (по id семьи) ──
  /** Строки книг: id семьи → строка. Нет в ответе — строки нет (обычная книга или старая книга АКНЦ). */
  rowsOf(familyIds: readonly string[]): Promise<Map<string, OrgBookRow>>;
  /** Замок ссылки книги; null — ссылка работает как у любой семьи. */
  lockOf(familyId: string): Promise<BookLock | null>;
  /** Строка старой книги АКНЦ — заводится при первом действии с ней (§3.5). Не книга киоска и строки нет — null. */
  ensureRow(familyId: string): Promise<OrgBookRow | null>;
  /** А2: семья какого центра — его книга (строка или старая книга АКНЦ) или книга по его ссылке-приглашению. Обычная — null. */
  cameFrom(familyId: string): Promise<string | null>;
}

/** Функции, где первым идёт не центр, а книга: они отвечают на «чья», а не отдают чужое. */
export const CENTER_BY_FAMILY = ["rowsOf", "lockOf", "ensureRow", "cameFrom"] as const satisfies readonly (keyof CenterStore)[];

export const BOOK_COLS = [
  "id", "org_id", "number", "family_id", "origin", "plan", "custody", "link_open", "show_staff", "show_screen", "paid", "parent_id", "parent_person",
  "volunteer_id", "asked_at", "created_at", "first_chapter_at", "handed_at", "detached_at", "closed_at",
] as const;
