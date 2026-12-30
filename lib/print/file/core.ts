// П5 (docs/v3/PRINT.md §8): жизнь файла для типографии — заказать сборку, собрать, подтвердить, отдать. База, хранилище, книга и очередь — параметрами:
// тесты гоняют то же самое без Next. Готовый файл не меняется никогда: другая книга или другие требования — новая строка и новая папка.
import { createHash } from "node:crypto";
import type { BuiltFile, PrintFileRow, PrintFileStore } from "@/lib/db/print/files/row";
import { sameSpec } from "@/lib/db/print/files/row";
import type { PrintBook } from "@/lib/book/pdf/print";
import type { BookInput } from "@/lib/book/pdf/model";
import type { PrintFileSpec, PrintKind } from "../types";
import type { PrintFilePart, PrintFiles, PrintFileView } from "./index";

/** Столько ждём сборку. Дольше — задание потерялось: показываем «не собрался», новый запрос начнёт заново. */
export const STUCK_MS = 30 * 60_000;
export const FILE_MAX_ATTEMPTS = 3;

export interface BookPrint {
  /** Отпечаток содержимого: тот же текст, фото и вёрстка — тот же отпечаток */
  hash: string;
  /** ru+kk — первые два языка книги */
  lang: string;
}

export interface FileDeps {
  store: PrintFileStore;
  /** Отпечаток книги, как она есть сейчас. null — книги нет. */
  book(familyId: string): Promise<BookPrint | null>;
  /** Вход вёрстки — тот же, что у экранного PDF. */
  input(familyId: string): Promise<BookInput | null>;
  render(input: BookInput, spec: PrintFileSpec, number: string): Promise<PrintBook>;
  /** Требования партнёра, который получит заказ. */
  spec(kind: PrintKind): Promise<PrintFileSpec>;
  files: {
    put(path: string, body: Uint8Array): Promise<void>;
    get(path: string): Promise<Uint8Array | null>;
    remove(paths: string[]): Promise<void>;
  };
  /** Поставить сборку в фон. Повтор для того же файла второй раз его не соберёт. */
  schedule(fileId: string): Promise<void>;
  now(): Date;
}

/** Короткий номер файла — в свойства PDF, пока номера заказа ещё нет. */
export const fileNumber = (id: string): string => id.slice(0, 8);

const busy = (f: PrintFileRow): boolean => f.status === "queued" || f.status === "building";

export class PrintFileService implements PrintFiles {
  constructor(private readonly d: FileDeps) {}

  private stuck = (f: PrintFileRow): boolean => busy(f) && this.d.now().getTime() - Date.parse(f.createdAt) > STUCK_MS;

  private view(f: PrintFileRow, stale: boolean): PrintFileView {
    return {
      id: f.id,
      kind: f.kind,
      status: this.stuck(f) ? "failed" : f.status,
      pages: f.status === "ready" ? f.pages : null,
      spineMm: f.spineMm,
      photosSmall: f.photosSmall,
      confirmedAt: f.confirmedAt,
      stale,
    };
  }

  /** Собранный файл — о той же книге и по тем же требованиям? */
  private async fresh(f: PrintFileRow): Promise<boolean> {
    const [book, spec] = await Promise.all([this.d.book(f.familyId), this.d.spec(f.kind)]);
    return book !== null && book.hash === f.bookHash && book.lang === f.lang && sameSpec(f.spec, spec);
  }

  async current(familyId: string, kind: PrintKind) {
    const all = await this.d.store.list(familyId, kind);
    const last = all[0];
    if (!last) return null;
    if (last.status !== "ready") return this.view(last, false);
    const [book, spec] = await Promise.all([this.d.book(familyId), this.d.spec(kind)]);
    // правку вернули назад — годится прежний файл, а не последний
    const fit = all.find((f) => f.status === "ready" && f.bookHash === book?.hash && f.lang === book.lang && sameSpec(f.spec, spec));
    return fit ? this.view(fit, false) : this.view(last, true);
  }

  async byId(fileId: string) {
    const f = await this.d.store.get(fileId);
    if (!f) return null;
    // Файл заказа печатается таким, каким его подтвердили: правки книги к нему не относятся
    if (f.status !== "ready" || f.usedAt !== null || (await this.d.store.inOrder(f.id)) !== null) return this.view(f, false);
    return this.view(f, !(await this.fresh(f)));
  }

  async request(familyId: string, kind: PrintKind) {
    const [book, spec] = await Promise.all([this.d.book(familyId), this.d.spec(kind)]);
    if (!book) throw new Error("печать: книги нет");
    const ask = { familyId, kind, lang: book.lang, bookHash: book.hash, spec };
    let { row } = await this.d.store.take(ask, this.d.now());
    if (this.stuck(row)) {
      await this.d.store.fail(row.id, "задание потерялось");
      ({ row } = await this.d.store.take(ask, this.d.now()));
    }
    if (busy(row)) await this.d.schedule(row.id);
    return this.view(row, false);
  }

  async confirm(familyId: string, fileId: string, by: string) {
    const f = await this.d.store.get(fileId);
    if (!f || f.familyId !== familyId || f.status !== "ready" || !(await this.fresh(f))) return false;
    return this.d.store.confirm(familyId, fileId, by, this.d.now());
  }

  async open(fileId: string, part: PrintFilePart) {
    const f = await this.d.store.get(fileId);
    const path = part === "cover" ? f?.coverPath : f?.blockPath;
    const body = path ? await this.d.files.get(path) : null;
    if (!f || !body) return null;
    return { body, name: `${(await this.d.store.inOrder(f.id)) ?? fileNumber(f.id)}-${part}.pdf` };
  }

  /** Собрать файл. Повтор безопасен: готовый файл второй раз не собирается. Исключение — повтор по очереди, на последней попытке — failed. */
  async build(fileId: string, run: { last: boolean }): Promise<Record<string, unknown>> {
    const f = await this.d.store.start(fileId);
    if (!f) return { skipped: "done" };
    const dir = `${f.familyId}/print/${f.id}`;
    const paths = { block: `${dir}/block.pdf`, cover: `${dir}/cover.pdf` };
    try {
      // сначала отпечаток, потом вход: правка между ними сделает файл устаревшим, а не выдаст старый за новый
      const book = await this.d.book(f.familyId);
      const input = book && (await this.d.input(f.familyId));
      if (!book || !input) throw new Error("книги нет");
      const made = await this.d.render(input, f.spec, fileNumber(f.id));
      await this.d.files.put(paths.block, made.block);
      await this.d.files.put(paths.cover, made.cover);
      const built: BuiltFile = {
        bookHash: book.hash,
        lang: book.lang,
        blockPath: paths.block,
        coverPath: paths.cover,
        pages: made.pages,
        photos: made.photos,
        photosSmall: made.photosSmall,
        spineMm: made.spineMm,
        bytes: made.block.length + made.cover.length,
        sha256: createHash("sha256").update(made.block).update(made.cover).digest("hex"),
      };
      if (!(await this.d.store.finish(f.id, built, this.d.now()))) {
        await this.d.files.remove([paths.block, paths.cover]); // книгу удалили, пока файл собирался
        return { skipped: "gone" };
      }
      const old = await this.d.store.replace(f.id, this.d.now());
      if (old.length) await this.d.files.remove(old);
      return { ...made.pages, photos: made.photos, small: made.photosSmall, lost: made.lost, kb: Math.round(built.bytes / 1024), ms: made.ms, replaced: old.length / 2 };
    } catch (e) {
      if (run.last) {
        await this.d.store.fail(f.id, "сборка не прошла").catch(() => undefined);
        await this.d.files.remove([paths.block, paths.cover]).catch(() => undefined);
      }
      throw e;
    }
  }
}
