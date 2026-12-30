import type { Selectable } from "kysely";
import type { PrintFileSpec, PrintKind, PrintPages } from "@/lib/print/types";
import type { DB } from "../../sql/schema";

export type FileStatus = "queued" | "building" | "ready" | "failed";

/** Строка print_files словами: пути и отпечаток — только внутри сервера. */
export interface PrintFileRow {
  id: string;
  familyId: string;
  kind: PrintKind;
  lang: string;
  bookHash: string;
  spec: PrintFileSpec;
  status: FileStatus;
  blockPath: string | null;
  coverPath: string | null;
  pages: PrintPages | null;
  photos: number;
  photosSmall: number;
  spineMm: number | null;
  attempts: number;
  error: string | null;
  createdAt: string;
  readyAt: string | null;
  confirmedAt: string | null;
  usedAt: string | null;
}

export interface FileAsk {
  familyId: string;
  kind: PrintKind;
  lang: string;
  bookHash: string;
  spec: PrintFileSpec;
}

export interface BuiltFile {
  /** Отпечаток книги, из которой файл действительно собран: пока он ждал очереди, книгу могли поправить */
  bookHash: string;
  lang: string;
  blockPath: string;
  coverPath: string;
  pages: PrintPages;
  photos: number;
  photosSmall: number;
  spineMm: number;
  bytes: number;
  sha256: string;
}

export interface PrintFileStore {
  readonly kind: "memory" | "sql";
  /** Такой же файл готов или уже собирается — вернуть его (created: false); иначе новая строка в очереди. */
  take(ask: FileAsk, now?: Date): Promise<{ row: PrintFileRow; created: boolean }>;
  get(id: string): Promise<PrintFileRow | null>;
  /** Файлы семьи этого вида, новые первыми (до 20), без убранных. */
  list(familyId: string, kind: PrintKind): Promise<PrintFileRow[]>;
  /** Взять в работу. null — файла нет, он уже готов или не собрался. */
  start(id: string): Promise<PrintFileRow | null>;
  /** false — строки больше нет (книгу удалили) или её закрыл другой: загруженное надо убрать. */
  finish(id: string, built: BuiltFile, now?: Date): Promise<boolean>;
  fail(id: string, error: string): Promise<boolean>;
  /** Только готовый файл этой семьи; второй раз — true, время первого подтверждения остаётся. */
  confirm(familyId: string, id: string, by: string, now?: Date): Promise<boolean>;
  /**
   * Прежние файлы того же вида больше не нужны: на них нет заказа печати, действующего расчёта цены и подтверждения за последние сутки. Строка
   * остаётся с пометкой replaced (числа страниц нужны старому расчёту), пути — тому, кто убирает файлы из хранилища.
   */
  replace(newId: string, now?: Date): Promise<string[]>;
  /** Номер заказа печати с этим файлом; нет заказа — null. */
  inOrder(id: string): Promise<number | null>;
}

export const REPLACED = "replaced";
/** Сутки запаса: подтверждённый файл ещё только идёт в расчёт, а оплата по расчёту могла прийти после его срока. */
export const keepAfter = (now: Date): string => new Date(now.getTime() - 24 * 3_600_000).toISOString();

const n = (v: number | string | null): number => Number(v ?? 0);

export const asFile = (r: Selectable<DB["print_files"]>): PrintFileRow => ({
  id: r.id,
  familyId: r.family_id,
  kind: r.kind as PrintKind,
  lang: r.lang,
  bookHash: r.book_hash,
  spec: r.spec as unknown as PrintFileSpec,
  status: r.status as FileStatus,
  blockPath: r.block_path,
  coverPath: r.cover_path,
  pages: r.pages === null ? null : { total: r.pages, bw: n(r.pages_bw), color: n(r.pages_color), photo: n(r.pages_photo), blank: n(r.pages_blank) },
  photos: r.photos,
  photosSmall: r.photos_small,
  spineMm: r.spine_mm === null ? null : Number(r.spine_mm),
  attempts: r.attempts,
  error: r.error,
  createdAt: r.created_at,
  readyAt: r.ready_at,
  confirmedAt: r.confirmed_at,
  usedAt: r.used_at,
});

const SPEC_KEYS = ["pageMultiple", "bleedMm", "trimWidthMm", "trimHeightMm", "sheetUm", "coverUm", "imageDpi"] as const;
/** Требования совпадают: порядок ключей в базе свой. */
export const sameSpec = (a: PrintFileSpec, b: PrintFileSpec): boolean => SPEC_KEYS.every((k) => a[k] === b[k]);

/** Поля готового файла для строки базы. */
export const builtColumns = (b: BuiltFile, at: string) => ({
  status: "ready",
  book_hash: b.bookHash,
  lang: b.lang,
  block_path: b.blockPath,
  cover_path: b.coverPath,
  pages: b.pages.total,
  pages_bw: b.pages.bw,
  pages_color: b.pages.color,
  pages_photo: b.pages.photo,
  pages_blank: b.pages.blank,
  photos: b.photos,
  photos_small: b.photosSmall,
  spine_mm: b.spineMm.toFixed(1),
  bytes: b.bytes,
  sha256: b.sha256,
  error: null,
  ready_at: at,
});
