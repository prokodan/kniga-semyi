// А6-1: файлы семьи при переезде — список (папка семьи `<id>/` во всех бакетах содержимого + файлы озвучки по строкам
// voice_clips), копия через порт ObjectStore с перешифровкой, сверка sha256 открытого содержимого, удаление.
// Копия идёт «читать источником → писать приёмником»: хранилище источника расшифровывает ключом семьи в своём регионе,
// хранилище приёмника шифрует ключом семьи в регионе-приёмнике (ключ перенесён обёрнутым KEK приёмника — ./keys.ts).
// Сверка по открытому содержимому заодно проверяет расшифровку в приёмнике (ADR 0001 §4.1 «пробная расшифровка в цели»).
// Без server-only (тесты). Пути наружу не отдаются — в курсоре только последний обработанный путь внутри этой же семьи.
import { createHash } from "node:crypto";
import { FAMILY_BUCKETS, listFamilyFolder } from "@/lib/db/family-delete/core";
import { voiceFiles } from "@/lib/db/family-delete/plan";
import type { DbOrTx } from "@/lib/db/sql/core";
import type { ObjectStore } from "@/lib/db/storage/types";

export interface FileItem {
  bucket: string;
  path: string;
}

/** Ключ порядка и курсора. */
export const fileKey = (f: FileItem): string => `${f.bucket}/${f.path}`;

/** Файлы семьи в хранилище региона: всё под `<id>/` в бакетах семьи + файлы её клипов озвучки (voice, voice-public). */
export async function familyManifest(store: ObjectStore, db: DbOrTx, familyId: string): Promise<FileItem[]> {
  const items = new Map<string, FileItem>();
  for (const bucket of FAMILY_BUCKETS) {
    for (const path of await listFamilyFolder(store, bucket, familyId)) items.set(`${bucket}/${path}`, { bucket, path });
  }
  const clips = await db.selectFrom("voice_clips").select(["hash", "path", "orig_path", "public"]).where("family_id", "=", familyId).execute();
  const v = voiceFiles(clips.map((c) => ({ hash: c.hash, path: c.path, orig_path: c.orig_path, public: c.public })));
  for (const path of v.voice) items.set(`voice/${path}`, { bucket: "voice", path });
  for (const path of v.voicePublic) items.set(`voice-public/${path}`, { bucket: "voice-public", path });
  return [...items.values()].sort((a, b) => (fileKey(a) < fileKey(b) ? -1 : fileKey(a) > fileKey(b) ? 1 : 0));
}

/** Только файлы под папкой семьи (для сверки «в приёмнике нет лишних»). */
export async function folderCount(store: ObjectStore, familyId: string): Promise<number> {
  let n = 0;
  for (const bucket of FAMILY_BUCKETS) n += (await listFamilyFolder(store, bucket, familyId)).length;
  return n;
}

function hashing(h: ReturnType<typeof createHash>, count: { bytes: number }): TransformStream<Uint8Array, Uint8Array> {
  return new TransformStream({
    transform(chunk, ctl) {
      h.update(chunk);
      count.bytes += chunk.length;
      ctl.enqueue(chunk);
    },
  });
}

export class MissingFileError extends Error {
  constructor(readonly side: "source" | "target") {
    super(`move: файла нет (${side})`);
    this.name = "MissingFileError";
  }
}

/** Скопировать один файл (поток: в память целиком не попадает). Вернуть размер и sha256 открытого содержимого. */
export async function copyFile(src: ObjectStore, dst: ObjectStore, f: FileItem): Promise<{ bytes: number; sha: string }> {
  const obj = await src.get(f.bucket, f.path);
  if (!obj) throw new MissingFileError("source");
  const h = createHash("sha256");
  const count = { bytes: 0 };
  await dst.putStream(f.bucket, f.path, obj.body.pipeThrough(hashing(h, count)), { contentType: obj.contentType || "application/octet-stream", upsert: true });
  return { bytes: count.bytes, sha: h.digest("hex") };
}

/** sha256 открытого содержимого файла; нет файла — null. */
export async function fileSha(store: ObjectStore, f: FileItem): Promise<string | null> {
  const obj = await store.get(f.bucket, f.path);
  if (!obj) return null;
  const h = createHash("sha256");
  const reader = obj.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    h.update(value);
  }
  return h.digest("hex");
}

/** Удалить файлы пачками по 100. */
export async function removeFiles(store: ObjectStore, items: FileItem[]): Promise<number> {
  let n = 0;
  const by = new Map<string, string[]>();
  for (const f of items) by.set(f.bucket, [...(by.get(f.bucket) ?? []), f.path]);
  for (const [bucket, paths] of by) for (let i = 0; i < paths.length; i += 100) n += await store.delete(bucket, paths.slice(i, i + 100));
  return n;
}
