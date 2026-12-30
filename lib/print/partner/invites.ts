import "server-only";
// Порт приглашений в кабинет типографии (docs/v3/PRINT.md §5). Владелец — П2: строка print_invites, письмо, вход по нему. П3 зовёт invite() с
// карточки партнёра, когда заводит первого руководителя. null — ещё нет.
import type { PartnerRole } from "../types";

export interface PrintInvites {
  /** Письмо со ссылкой на 7 дней; повтор на ту же почту отзывает прежнюю. В ответе и логах почты нет. */
  invite(o: { partnerId: string; email: string; role: PartnerRole; by: string }): Promise<{ ok: true } | { ok: false; code: "bad_email" | "already" | "mail_off" }>;
}

export const printInvites = (): PrintInvites | null => null;
