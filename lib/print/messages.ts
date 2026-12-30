import "server-only";
// Порт переписки по заказу печати (docs/v3/PRINT.md §5). Владелец — П2; П3 показывает её же в админке. printChat() = null — ещё нет.
export interface PrintMessage {
  id: string;
  side: "us" | "partner";
  text: string;
  at: string;
}

export interface PrintChat {
  /** Переписка ведётся с одним партнёром: заказ передали — новый прежних слов не видит. Чужой заказ — пустой список. */
  list(orderId: string, partnerId: string): Promise<PrintMessage[]>;
  /** До 2000 знаков. false — заказ не у этого партнёра. */
  send(m: { orderId: string; partnerId: string; side: "us" | "partner"; author: string | null; text: string }): Promise<boolean>;
}

export const printChat = (): PrintChat | null => null;
