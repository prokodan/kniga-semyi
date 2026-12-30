import "server-only";
// П5: сборка файла для типографии на настоящих базе, хранилище и книге.
import { createHash } from "node:crypto";
import type { BookInput } from "@/lib/book/pdf/model";
import { PRINT_LAYOUT_VERSION } from "@/lib/book/pdf/print/version";
import { BUCKETS } from "@/lib/db";
import { printFileStore } from "@/lib/db/print/files";
import { printPeople } from "@/lib/db/print/people";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { getBytes } from "@/lib/db/storage/types";
import { afterResponse, enqueueJob, jobsOn } from "@/lib/jobs/client";
import { printPricing } from "../price";
import { DEFAULT_FILE_SPEC, HOME_COUNTRY, type PrintFileSpec, type PrintKind } from "../types";
import { FILE_MAX_ATTEMPTS, PrintFileService, type FileDeps } from "./core";

/** Адрес только для отпечатка: сайт и фоновое задание видят книгу под разными адресами, а книга та же. */
const ANY_ORIGIN = "https://book.invalid";

async function compose(familyId: string, origin: string): Promise<BookInput | null> {
  // книга — тяжёлый код: порт зовут и экраны, которым она не нужна
  const { bookHead, composeInput, latestBook, loadSource, spelled } = await import("@/lib/book/build");
  const raw = await loadSource(familyId);
  if (!raw) return null;
  const { src, spell } = await spelled(raw);
  return (await composeInput(src, spell, familyId, { origin, ...bookHead(src, await latestBook(familyId)) })).input;
}

const langOf = (input: BookInput): string => [...new Set((input.any?.langs ?? input.langs ?? []) as readonly string[])].slice(0, 2).join("+") || "ru";

async function specFor(kind: PrintKind): Promise<PrintFileSpec> {
  const partnerId = await printPricing()?.route(HOME_COUNTRY, kind);
  const partner = partnerId ? await printPeople()?.partner(partnerId) : null;
  return partner?.spec ?? DEFAULT_FILE_SPEC;
}

// без хранилища (локально и e2e без базы) файлы живут в памяти процесса
const memory = ((globalThis as { __printFiles?: Map<string, Uint8Array> }).__printFiles ??= new Map());
const files: FileDeps["files"] = {
  async put(path, body) {
    const store = objectStoreOrNull();
    if (store) await store.put(BUCKETS.books, path, body, { contentType: "application/pdf", upsert: true });
    else memory.set(path, body);
  },
  async get(path) {
    const store = objectStoreOrNull();
    return store ? ((await getBytes(store, BUCKETS.books, path))?.bytes ?? null) : (memory.get(path) ?? null);
  },
  async remove(paths) {
    const store = objectStoreOrNull();
    if (store) await store.delete(BUCKETS.books, paths);
    else for (const p of paths) memory.delete(p);
  },
};

/** Файлы, которые этот процесс собирает сам: очереди нет, а экран может попросить дважды. */
const building = new Set<string>();

/** null — базы нет: макета и печати нет. origin — адрес сайта для QR-кодов книги; у запроса семьи он берётся из запроса. */
export function printFileService(origin?: string): PrintFileService | null {
  const store = printFileStore();
  if (!store) return null;
  const site = async () => origin ?? (await (await import("@/lib/book/chapter")).requestOrigin());
  return new PrintFileService({
    store,
    async book(familyId) {
      const input = await compose(familyId, ANY_ORIGIN);
      if (!input) return null;
      const { bookInputHash } = await import("@/lib/book/background");
      return { hash: createHash("sha256").update(`print:${PRINT_LAYOUT_VERSION}\n${bookInputHash(input)}`).digest("hex"), lang: langOf(input) };
    },
    input: async (familyId) => compose(familyId, await site()),
    render: async (input, spec, number) => (await import("@/lib/book/pdf/print")).renderPrintBook(input, spec, number),
    spec: specFor,
    files,
    async schedule(id) {
      const at = await site();
      if (jobsOn() && (await enqueueJob({ kind: "print.file", key: `print.file:${id}`, payload: { file: id }, maxAttempts: FILE_MAX_ATTEMPTS }, { origin: at }))) return;
      if (building.has(id)) return;
      building.add(id);
      afterResponse(async () => {
        await runPrintFile(id, { origin: at, last: true })
          .catch(() => undefined)
          .finally(() => building.delete(id));
      });
    },
    now: () => new Date(),
  });
}

/** Задание print.file. В журнале — только номер файла и числа. */
export async function runPrintFile(id: string, run: { origin: string; last: boolean }): Promise<Record<string, unknown>> {
  const service = printFileService(run.origin);
  if (!service) return { skipped: "no_db" };
  try {
    const note = await service.build(id, run);
    console.info(`[print.file] ${id.slice(0, 8)}: ${JSON.stringify(note)}`);
    return note;
  } catch (e) {
    console.error(`[print.file] ${id.slice(0, 8)}:`, e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    throw e;
  }
}
