import "server-only";
// Порт файла для типографии (docs/v3/PRINT.md §8). Владелец — П5. П0 оставил договор для П1 (страницы в расчёт), П2 (скачать) и П4 (макет перед
// оплатой). printFiles() = null — сборки или хранилища нет: макета нет, оплата печати не открывается.
import type { PrintKind, PrintPages } from "../types";

export interface PrintFileView {
  id: string;
  kind: PrintKind;
  status: "queued" | "building" | "ready" | "failed";
  /** null — ещё собирается */
  pages: PrintPages | null;
  spineMm: number | null;
  /** Фото, у которых для печати мало точек: семью предупредили */
  photosSmall: number;
  confirmedAt: string | null;
  /** Книга изменилась после сборки: файл надо собрать и подтвердить заново */
  stale: boolean;
}

export type PrintFilePart = "block" | "cover";

export interface PrintFiles {
  /** Последний файл книги этого вида. */
  current(familyId: string, kind: PrintKind): Promise<PrintFileView | null>;
  byId(fileId: string): Promise<PrintFileView | null>;
  /** Поставить сборку в очередь; такой же файл уже есть или собирается — вернуть его. */
  request(familyId: string, kind: PrintKind): Promise<PrintFileView>;
  /** «Всё верно, печатайте так». false — файл не готов, устарел или чужой. */
  confirm(familyId: string, fileId: string, by: string): Promise<boolean>;
  /** Расшифрованный PDF. Права и журнал (print_access) — на том, кто зовёт. */
  open(fileId: string, part: PrintFilePart): Promise<{ body: Uint8Array; name: string } | null>;
}

export const printFiles = (): PrintFiles | null => null;
