import "server-only";
// Порт переписки по заказу печати (docs/v3/PRINT.md §5). Владелец — П2; П3 показывает её же в админке. printChat() = null — базы нет.
import { randomUUID } from "node:crypto";
import { printDesk } from "@/lib/db/print/partner";
import { MESSAGE_MAX, type PrintDesk } from "./partner/desk";
import { isPartnerId } from "./partners";

export interface PrintMessage {
  id: string;
  side: "us" | "partner";
  text: string;
  at: string;
}

export interface PrintChat {
  /** Переписка ведётся с одним партнёром: заказ передали — новый прежних слов не видит. Чужой заказ — пустой список. */
  list(orderId: string, partnerId: string): Promise<PrintMessage[]>;
  /** До 2000 знаков. false — заказ не у этого партнёра. id — ключ повтора из формы (uuid): то же сообщение второй раз не ляжет. */
  send(m: { orderId: string; partnerId: string; side: "us" | "partner"; author: string | null; text: string; id?: string }): Promise<boolean>;
}

/** Текст сообщения: без пустых краёв; пустой и длиннее 2000 знаков — null. Длина — в знаках, как считает база. */
export function messageText(raw: string): string | null {
  const text = raw.replace(/\r\n?/g, "\n").replaceAll("\u0000", "").trim();
  return text && [...text].length <= MESSAGE_MAX ? text : null;
}

export function chatOf(desk: PrintDesk): PrintChat {
  return {
    list: (orderId, partnerId) => desk.messages(orderId, partnerId),
    async send({ text: raw, id, author, ...m }) {
      const text = messageText(raw);
      if (!text) return false;
      return desk.addMessage({ ...m, text, author: author?.slice(0, 80) ?? null, id: isPartnerId(id) ? id : randomUUID() });
    },
  };
}

export function printChat(): PrintChat | null {
  const desk = printDesk();
  return desk ? chatOf(desk) : null;
}
