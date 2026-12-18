// А4 (флаг audiobook_v1, #1518): порт аудиокниги, которым пользуется продажа, — «право создало запись» и «первичная
// озвучка готова». Настоящий порт — lib/audiobook (А1: таблица audiobooks, статусы, сборка); пока А1 не слит — заглушка
// в памяти процесса (memoryAudiobookSale): записи и статусы живут до перезапуска, в Production флаг выключен.
// Подключение А1: audiobookSalePort() в audiobook-server.ts возвращает адаптер lib/audiobook вместо заглушки.
import type { AudiobookTrack } from "./audiobook";
import type { Edition } from "./catalog";

/** Статус записи аудиокниги для продажи: A — «ждёт подтверждения» семьи, B — «в очереди» (собирается сразу). */
export type AudiobookSaleStatus = "awaiting_confirmation" | "queued" | "building" | "ready" | "failed";

export interface AudiobookOpenInput {
  familyId: string;
  lang: string;
  track: AudiobookTrack;
  /** primary — первая озвучка (входит в цену); redo — оплаченная переозвучка A (снова ждёт подтверждения) */
  reason: "primary" | "redo";
  orderId: string | null;
  /** Версия книги на момент покупки (главы аудиокниги — по главам версии); null — семья без версии */
  edition: Edition | null;
}

export interface AudiobookSalePort {
  /** Создать запись по праву. Идемпотентно: тот же заказ, язык и дорожка — без второй записи. */
  open(i: AudiobookOpenInput): Promise<void>;
  /**
   * Языки, где дорожка A озвучена и не ждёт новой озвучки: первичная готова, и оплаченная переозвучка (если была) тоже
   * закончена. Только там можно купить переозвучку — вторую, пока первая не закончена, не продаём.
   */
  narrated(familyId: string): Promise<string[]>;
}

export interface MemoryAudiobookRow extends AudiobookOpenInput {
  status: AudiobookSaleStatus;
}

/** Заглушка порта в памяти: записи по праву и отметка «озвучено» (тесты и превью до слияния А1). */
export function memoryAudiobookSale(): AudiobookSalePort & { rows: MemoryAudiobookRow[]; markReady(familyId: string, lang: string): void } {
  const rows: MemoryAudiobookRow[] = [];
  const key = (r: Pick<AudiobookOpenInput, "familyId" | "lang" | "track" | "orderId">) => `${r.familyId}|${r.lang}|${r.track}|${r.orderId ?? "-"}`;
  return {
    rows,
    async open(i) {
      if (rows.some((r) => key(r) === key(i))) return;
      rows.push({ ...i, status: i.track === "A" ? "awaiting_confirmation" : "queued" });
    },
    async narrated(familyId) {
      const a = rows.filter((r) => r.familyId === familyId && r.track === "A");
      const langs = new Set(a.filter((r) => r.reason === "primary" && r.status === "ready").map((r) => r.lang));
      for (const r of a) if (r.status !== "ready") langs.delete(r.lang);
      return [...langs];
    },
    markReady(familyId, lang) {
      for (const r of rows) if (r.familyId === familyId && r.lang === lang && r.track === "A") r.status = "ready";
    },
  };
}
