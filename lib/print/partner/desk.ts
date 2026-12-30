// П2 (docs/v3/PRINT.md §5): люди типографии, приглашения, переписка и журнал открытий — порт хранилища. Реализация — lib/db/print/partner.
import type { PrintMessage } from "../messages";
import type { PrintPartner } from "../partners";
import type { PartnerRole } from "../types";

/** Живых приглашений у партнёра разом: больше — кто-то ошибся или рассылает. */
export const MAX_PRINT_INVITES = 20;
export const INVITE_DAYS = 7;
export const MESSAGE_MAX = 2_000;

export interface PartnerPerson {
  accountId: string;
  role: PartnerRole;
  createdAt: string;
}

export interface PartnerInvite {
  id: string;
  partnerId: string;
  emailHmac: string;
  emailEnc: string;
  role: PartnerRole;
  expiresAt: string;
  acceptedAt: string | null;
  revokedAt: string | null;
}

export interface NewPartnerInvite {
  id: string;
  emailHmac: string;
  emailEnc: string;
  role: PartnerRole;
  tokenHmac: string;
  expiresAt: string;
}

/** Кто сделал: сторона и id (аккаунт партнёра, сотрудник команды). Почты и имени в журнале нет. */
export interface DeskActor {
  side: "us" | "partner";
  id: string;
}

/** Что открыли: блок книги, обложку, адрес получателя. */
export type AccessWhat = "block" | "cover" | "delivery";

export interface PrintDesk {
  readonly kind: "memory" | "sql";
  /** Работают сейчас, старые первыми. */
  people(partnerId: string): Promise<PartnerPerson[]>;
  /** Последнего руководителя не понизить и не убрать: кабинет остался бы без хозяина. */
  setRole(partnerId: string, accountId: string, role: PartnerRole, by: DeskActor): Promise<"ok" | "not_found" | "last_manager">;
  remove(partnerId: string, accountId: string, by: DeskActor): Promise<"ok" | "not_found" | "last_manager">;
  /** Живые приглашения, новые первыми. */
  invites(partnerId: string): Promise<PartnerInvite[]>;
  /** Прежнее приглашение на ту же почту гаснет в той же транзакции. false — партнёра нет или живых уже MAX_PRINT_INVITES. */
  addInvite(partnerId: string, i: NewPartnerInvite, by: DeskActor): Promise<boolean>;
  revokeInvite(partnerId: string, id: string, by: DeskActor): Promise<boolean>;
  inviteByHash(tokenHmac: string): Promise<{ invite: PartnerInvite; partner: PrintPartner } | null>;
  /** gone — принято, отозвано, просрочено или партнёр закрыт. */
  acceptInvite(partnerId: string, id: string, accountId: string): Promise<"ok" | "gone">;

  messages(orderId: string, partnerId: string): Promise<PrintMessage[]>;
  /** id — ключ повтора: то же сообщение второй раз не ложится. false — заказ не у этого партнёра. */
  addMessage(m: { id: string; orderId: string; partnerId: string; side: "us" | "partner"; author: string | null; text: string }): Promise<boolean>;

  /** Строка пишется ДО выдачи. false — заказ не у этого партнёра: выдавать нечего. Сбой записи — исключение: не выдаём тоже. */
  logAccess(a: { orderId: string; partnerId: string; actor: string; what: AccessWhat }): Promise<boolean>;
}
