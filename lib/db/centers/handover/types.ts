// Ц6 (docs/v3/CENTERS.md §7, §15): передача книги семье, отвязка и уход центра.
// Два адаптера: Kysely (./sql.ts) и память (./memory.ts), контракт один (./handover.test.ts).
//
// ПРАВИЛО то же, что у CenterStore: первый аргумент — orgId. Исключения — вопросы по хэшу кода, действия владельца со своей книгой и
// ночные задания: они перечислены в HANDOVER_BY_KEY, список сторожит lib/centers/isolation.test.ts.
//
// Всё, что меняет владельца, — одна транзакция с условием в самом обновлении: из двух нажатий проходит одно. Порядок замков везде
// один: книги (по id), потом передача.
import type { Custody, HandoverKind, OrgBookRow, OrgHandoverRow, OrgRow } from "@/lib/types";
import type { CenterActor } from "../types";

/** Одна книга в передаче. Имя рассказчика показывать или нет — решает вызывающий. */
export interface HandoverBook {
  orgBookId: string;
  number: number;
  familyId: string | null;
  custody: Custody;
  name: string;
}

export interface HandoverView {
  row: OrgHandoverRow;
  org: Pick<OrgRow, "id" | "name" | "status">;
  books: HandoverBook[];
}

export interface NewHandover {
  /** id даёт вызывающий: из него выводится ссылка (centerLinkToken), в базу идёт только её хэш */
  id: string;
  tokenHmac: string;
  kind: HandoverKind;
  familyIds: readonly string[];
  expiresAt: string;
  by: string | null;
  actor: CenterActor;
  /** Команда поднимает книгу закрытого центра (§15, случай 20) */
  team?: boolean;
}

export type OpenResult = { r: "ok"; view: HandoverView } | { r: "not_found" | "not_center" | "org_closed" };

export interface HandedBook {
  familyId: string;
  orgBookId: string;
  number: number;
  /** Новая ссылка семьи: прежняя погашена. Наружу не отдаём — нужна только для указателя регионов. */
  token: string;
}

export type LeaveResult = "ok" | "not_active";
export type UndoResult = "ok" | "not_leaving" | "late";

export interface Handed {
  id: string;
  orgId: string;
  kind: HandoverKind;
  accountId: string;
  books: HandedBook[];
}

/**
 * done — книга у семьи; waiting — ждём «Да, это семья»; mine — этот же человек уже получил или уже ждёт (повторное нажатие);
 * busy — книгу уже забирает другой; used — уже забрали; expired, gone — срок вышел, отозвана или такой нет.
 */
export type ClaimResult = { r: "done"; handed: Handed } | { r: "waiting"; id: string; orgId: string } | { r: "mine" | "busy" | "used" | "expired" | "gone" };

export type ConfirmResult = { r: "done"; handed: Handed } | { r: "gone" | "no_account" | "used" };

export interface Claimant {
  accountId: string;
  /** Как человек назвался: шифртекст, подпись — org:org_handovers:<id>:name. null — передача на планшете, имя не спрашиваем */
  nameEnc: string | null;
}

/** Кому напомнить или написать о вышедшем сроке. */
export interface StaleHandover {
  id: string;
  orgId: string;
  claimedAccount: string;
}

export interface Swept {
  /** Коды с истёкшим сроком погашены */
  expired: number;
  /** Центр молчал endDays — передача закончилась */
  ended: StaleHandover[];
  /** Центр молчит remindDays — напомнить руководителю; каждая передача здесь один раз */
  remind: StaleHandover[];
}

export interface LeaveCounts {
  /** Книги, которые закроются: у центра, без владельца */
  left: number;
}

export interface ClosedCenter {
  orgId: string;
  books: number;
}

export interface HandoverStore {
  /** Новая передача; прежняя живая у любой из этих книг гаснет. Книг — одна или несколько связанных. */
  open(orgId: string, h: NewHandover): Promise<OpenResult>;
  /** Последняя передача книги этого центра: живая или чем кончилась. */
  latest(orgId: string, familyId: string): Promise<HandoverView | null>;
  /** Связанные книги, которые ещё у центра: «передать вместе» (§10.2). Сама книга сюда не входит. */
  linked(orgId: string, familyId: string): Promise<HandoverBook[]>;
  /** Отозвать: из кабинета или планшет закрыл экран. false — её уже нет. */
  revoke(orgId: string, id: string, actor: CenterActor): Promise<boolean>;
  /** «Да, это семья»: книга у того, кто ждёт. team — закрытый центр, подтверждает команда. */
  confirm(orgId: string, id: string, by: string | null, actor: CenterActor, team?: boolean): Promise<ConfirmResult>;
  /** «Нет, это не семья»: передача закрыта, книга остаётся. */
  refuse(orgId: string, id: string, by: string | null, actor: CenterActor): Promise<StaleHandover | null>;

  /** Уход: что закроется на 90-й день. */
  leaving(orgId: string): Promise<LeaveCounts>;
  leave(orgId: string, at: string, actor: CenterActor): Promise<LeaveResult>;
  /** Передумать: только пока прошло меньше undoMs. */
  stay(orgId: string, now: string, undoMs: number, actor: CenterActor): Promise<UndoResult>;
  /** Конец срока: книги центра — в закрытое хранение, показ и планшеты выключены, центр закрыт. false — рано или уже. */
  close(orgId: string, before: string, at: string): Promise<ClosedCenter | null>;
  /** Записать, что письмо отправлено; false — такое уже отправляли. */
  once(orgId: string, action: string, ref: string): Promise<boolean>;

  // ── семья ──
  byHash(tokenHmac: string): Promise<HandoverView | null>;
  /** Страницу открыли: больше ничего не меняется (§7.4) */
  opened(tokenHmac: string, at: string): Promise<void>;
  claim(tokenHmac: string, who: Claimant, at: string): Promise<ClaimResult>;
  /** Прежняя ссылка книги погасла вместе с передачей (а не потому, что семья её потом перевыпустила). Хэш — ссылки семьи. */
  oldLink(tokenHmac: string): Promise<boolean>;
  /** Последний ответ о показе поставила передача: нового владельца ещё не спросили. */
  showUnasked(familyId: string): Promise<boolean>;
  /** «Отвязать от центра»: строка остаётся без книги. null — книга не у семьи или уже не связана. */
  detach(familyId: string, accountId: string): Promise<Pick<OrgBookRow, "id" | "org_id" | "number"> | null>;

  // ── ночные задания ──
  sweep(now: string, remindBefore: string, endBefore: string): Promise<Swept>;
  /** Центры, которые уходят. */
  leavers(): Promise<OrgRow[]>;
}

export const HANDOVER_BY_KEY = ["byHash", "opened", "claim", "oldLink", "showUnasked", "detach", "sweep", "leavers"] as const satisfies readonly (keyof HandoverStore)[];
