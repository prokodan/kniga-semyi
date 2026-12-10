// А2д (jobs_heavy, #967): прогресс фоновой сборки PDF — чистые функции над строкой books (cover.build), без server-only:
// их читают и getBookView, и экран книги.
import type { Book } from "@/lib/types";

export const PDF_STEPS = ["chapters", "layout", "save"] as const;
export type PdfStep = (typeof PDF_STEPS)[number];

/** Сколько ждать, пока задание живёт без движения, прежде чем считать сборку прерванной и пустить новую */
export const PDF_STALE_MS = 15 * 60_000;
/** Доля готовности на экране: после 0, 1, 2, 3 завершённых этапов (вёрстка — самая тяжёлая часть) */
const PCT_AFTER = [0, 20, 85, 100] as const;

/** books.cover.build — состояние текущей фоновой сборки (числа, коды, хэши; без текстов) */
export interface BuildState {
  hash: string;
  /** Последний начатый или законченный этап */
  stage: "queued" | PdfStep;
  /** Сколько этапов закончено: 0…3 */
  step: number;
  of: 3;
  at: string;
  /** Путь PDF в хранилище (после вёрстки) */
  pdf?: string;
  pages?: number;
  bytes?: number;
  /** Подпись глав сборщика (#517) — в строку книги при сохранении */
  assembled?: string | null;
}

export interface BookProgress {
  /** Идёт фоновая сборка (не зависла) */
  active: boolean;
  stage: BuildState["stage"] | null;
  step: number;
  of: 3;
  pct: number;
}

export const IDLE_PROGRESS: BookProgress = { active: false, stage: null, step: 0, of: 3, pct: 0 };

export function stateOf(book: Pick<Book, "cover"> | null): BuildState | null {
  const b = (book?.cover as { build?: unknown } | null | undefined)?.build;
  if (!b || typeof b !== "object") return null;
  const s = b as Partial<BuildState>;
  if (typeof s.step !== "number" || typeof s.at !== "string" || typeof s.stage !== "string") return null;
  return s as BuildState;
}

/** Прогресс по строке книги: фоновая сборка идёт, пока status = building и отметка прогресса свежая. */
export function bookProgress(book: Pick<Book, "status" | "cover"> | null, now = Date.now()): BookProgress {
  const s = stateOf(book);
  if (!s || book?.status !== "building") return IDLE_PROGRESS;
  if (now - Date.parse(s.at) > PDF_STALE_MS) return IDLE_PROGRESS;
  const step = Math.max(0, Math.min(3, Math.floor(s.step)));
  return { active: true, stage: s.stage, step, of: 3, pct: PCT_AFTER[step]! };
}

/** Строка building без свежего прогресса фоновой сборки — «зависла» (задание умерло или флаг выключили на ходу). */
export function buildStalled(book: Pick<Book, "status" | "cover" | "updated_at"> | null, now = Date.now()): boolean {
  if (book?.status !== "building") return false;
  const s = stateOf(book);
  return s ? now - Date.parse(s.at) > PDF_STALE_MS : false;
}

