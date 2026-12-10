"use client";
// Загрузка аудио прямо в Storage: /api/upload-url → PUT по подписанной ссылке (мимо функции Vercel).
// А4-1 (флаг files_enc): ссылка ведёт в приложение — сервер шифрует запись; большой файл — частями (`chunkBytes`).
import type { Take } from "./useRecorder";

export class UploadError extends Error {}

export async function postJson<T>(url: string, token: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-family-token": token },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string; error?: string };
  if (!res.ok) {
    const err = new UploadError(data.message ?? "Не получилось отправить. Проверьте интернет и попробуйте ещё раз.");
    (err as UploadError & { status?: number; code?: string }).status = res.status;
    (err as UploadError & { code?: string }).code = data.error;
    throw err;
  }
  return data;
}

/**
 * А4-1: файл больше `chunkBytes` (ссылка ведёт в приложение, сервер шифрует запись) — частями: PUT `?part=i&last=0|1`
 * по очереди, все части, кроме последней, ровно `chunkBytes`. Иначе — один PUT, как раньше.
 */
async function putChunked(url: string, blob: Blob, mime: string, chunkBytes: number | undefined, onProgress?: (p: number) => void): Promise<void> {
  if (!chunkBytes || blob.size <= chunkBytes) return put(url, blob, mime, onProgress);
  const parts = Math.ceil(blob.size / chunkBytes);
  for (let i = 0; i < parts; i++) {
    const u = new URL(url, window.location.origin);
    u.searchParams.set("part", String(i));
    u.searchParams.set("last", i === parts - 1 ? "1" : "0");
    const slice = blob.slice(i * chunkBytes, Math.min(blob.size, (i + 1) * chunkBytes), mime);
    await put(u.toString(), slice, mime, (p) => onProgress?.((i + p) / parts));
  }
}

function put(url: string, blob: Blob, mime: string, onProgress?: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", mime);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new UploadError(`Хранилище ответило ${xhr.status}. Попробуйте ещё раз.`)));
    xhr.onerror = () => reject(new UploadError("Пропал интернет во время отправки. Запись у вас — нажмите «Отправить» ещё раз."));
    xhr.ontimeout = () => reject(new UploadError("Отправка заняла слишком долго. Попробуйте ещё раз."));
    xhr.timeout = 5 * 60_000;
    xhr.send(blob);
  });
}

/** Загрузить аудиофайл; вернуть путь в bucket audio. */
export async function uploadBlob(opts: {
  token: string;
  storytellerId: string;
  kind: "story" | "consent";
  blob: Blob;
  mime: string;
  onProgress?: (p: number) => void;
}): Promise<string> {
  const { path, signedUrl, chunkBytes } = await postJson<{ path: string; signedUrl: string | null; chunkBytes?: number }>("/api/upload-url", opts.token, {
    storytellerId: opts.storytellerId,
    kind: opts.kind,
    mime: opts.mime,
  });
  if (signedUrl) await putChunked(signedUrl, opts.blob, opts.mime, chunkBytes, opts.onProgress);
  opts.onProgress?.(1);
  return path;
}

/** Загрузить дубль; вернуть путь в bucket audio. */
export function uploadAudio(opts: {
  token: string;
  storytellerId: string;
  kind: "story" | "consent";
  take: Take;
  onProgress?: (p: number) => void;
}): Promise<string> {
  return uploadBlob({ token: opts.token, storytellerId: opts.storytellerId, kind: opts.kind, blob: opts.take.blob, mime: opts.take.mime, onProgress: opts.onProgress });
}

/** Длительность файла из диктофона: читаем метаданные через <audio>. */
export function fileDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const a = new Audio();
    const done = (v: number) => {
      a.src = "";
      resolve(Number.isFinite(v) && v > 0 ? Math.round(v * 10) / 10 : 0);
    };
    const t = setTimeout(() => done(0), 4000);
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      clearTimeout(t);
      done(a.duration);
    };
    a.onerror = () => {
      clearTimeout(t);
      done(0);
    };
    a.src = url;
  });
}
