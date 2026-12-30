// Ф7: копия в папке на компьютере — те же операции, что у хранилища S3, только нужные копии (put, get, head, list, delete).
// Пишем во временный файл и переименовываем: оборвалось — на месте прежний файл или ничего, но не половина.
import { randomBytes } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { bytesStream } from "../db/storage/crypto";
import { joinPath, ObjectStoreError, trimSlashes, type ObjectEntry, type ObjectInfo, type PutOptions, type StoredObject } from "../db/storage/types";
import type { CopyStore } from "./copy";

const PART = ".part";
const missing = (e: unknown) => ["ENOENT", "ENOTDIR"].includes((e as NodeJS.ErrnoException)?.code ?? "");

export class FolderStore implements CopyStore {
  /** `root` — папка, внутри которой лежит папка копии (её имя — «бакет»). */
  constructor(private readonly root: string) {}

  /** Имена копии — только наши (латиница, цифры, «-», «.», «/»): выйти из папки или задеть чужой файл нельзя. */
  private file(bucket: string, name: string): string {
    const parts = [bucket, ...trimSlashes(name).split("/").filter(Boolean)];
    if (/[\\/]/.test(bucket) || parts.some((p, i) => !p || /^\.+$/.test(p) || (i > 0 && !/^[\w.-]+$/.test(p)))) throw new ObjectStoreError("недопустимое имя", "path");
    return path.join(this.root, ...parts);
  }

  async put(bucket: string, name: string, body: Uint8Array, o: PutOptions): Promise<void> {
    await this.putStream(bucket, name, bytesStream(body), o);
  }

  async putStream(bucket: string, name: string, body: ReadableStream<Uint8Array>, _o: PutOptions): Promise<void> {
    void _o; // тип файла лежит внутри запечатанного объекта
    const to = this.file(bucket, name);
    const part = `${to}.${randomBytes(4).toString("hex")}${PART}`;
    await mkdir(path.dirname(to), { recursive: true, mode: 0o700 });
    try {
      await pipeline(Readable.fromWeb(body as Parameters<typeof Readable.fromWeb>[0]), createWriteStream(part, { mode: 0o600, flush: true }));
      await rename(part, to);
    } catch (e) {
      await rm(part, { force: true });
      throw e;
    }
  }

  async get(bucket: string, name: string): Promise<StoredObject | null> {
    const file = this.file(bucket, name);
    const info = await this.head(bucket, name);
    if (!info) return null;
    return { body: Readable.toWeb(createReadStream(file)) as unknown as ReadableStream<Uint8Array>, size: info.size, contentType: "" };
  }

  async head(bucket: string, name: string): Promise<ObjectInfo | null> {
    try {
      const s = await stat(this.file(bucket, name));
      return s.isFile() ? { size: s.size, contentType: null, etag: null } : null;
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  }

  async delete(bucket: string, names: string[]): Promise<number> {
    for (const n of names) await rm(this.file(bucket, n), { force: true });
    return names.length;
  }

  async list(bucket: string, folder: string, o?: { limit?: number; offset?: number }): Promise<ObjectEntry[]> {
    const dir = trimSlashes(folder);
    const at = this.file(bucket, dir);
    const found = await readdir(at, { withFileTypes: true }).catch((e: unknown) => {
      if (missing(e)) return [];
      throw e;
    });
    // «.DS_Store» и подобное кладёт сам компьютер — это не копия
    const names = found.filter((e) => !e.name.startsWith(".")).sort((a, b) => (a.name < b.name ? -1 : 1));
    const offset = o?.offset ?? 0;
    return Promise.all(
      names.slice(offset, offset + (o?.limit ?? 1000)).map(async (e) => {
        const s = await stat(path.join(at, e.name));
        return { name: e.name, path: joinPath(dir, e.name), isFolder: e.isDirectory(), size: e.isDirectory() ? 0 : s.size, contentType: null, updatedAt: s.mtime.toISOString() };
      }),
    );
  }
}
