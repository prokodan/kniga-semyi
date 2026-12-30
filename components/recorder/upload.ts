"use client";
// Загрузка аудио прямо в Storage: /api/upload-url → PUT по подписанной ссылке (мимо функции Vercel).
// А4-1 (флаг files_enc): ссылка ведёт в приложение — сервер шифрует запись; большой файл — частями (`chunkBytes`).
import { viaTablet } from "@/lib/centers/kiosk/pass";
import { ANSWER_LONG_MS, answerIn } from "@/lib/net-error";
import type { T } from "@/lib/i18n/translate";
import type { Take } from "./useRecorder";

export class UploadError extends Error {}

// Л11c (#1459): язык сообщений об ошибке — `t` из провайдера экрана (киоск закреплён на ru), а не <html lang> планшета.
export async function postJson<R>(url: string, token: string, body: Record<string, unknown>, t: T): Promise<R> {
  // Ц4: с планшета центра (ключ «tablet:…») запрос идёт через его сервер — ссылки семьи на планшете нет
  const res = await fetch(viaTablet(url, token), {
    method: "POST",
    headers: { "content-type": "application/json", "x-family-token": token },
    body: JSON.stringify(body),
    signal: answerIn(ANSWER_LONG_MS),
  });
  const data = (await res.json().catch(() => ({}))) as R & { message?: string; error?: string };
  if (!res.ok) {
    const err = new UploadError(data.message ?? t("up.fail"));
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
async function putChunked(url: string, blob: Blob, mime: string, chunkBytes: number | undefined, t: T, onProgress?: (p: number) => void): Promise<void> {
  if (!chunkBytes || blob.size <= chunkBytes) return put(url, blob, mime, t, onProgress);
  const parts = Math.ceil(blob.size / chunkBytes);
  for (let i = 0; i < parts; i++) {
    const u = new URL(url, window.location.origin);
    u.searchParams.set("part", String(i));
    u.searchParams.set("last", i === parts - 1 ? "1" : "0");
    const slice = blob.slice(i * chunkBytes, Math.min(blob.size, (i + 1) * chunkBytes), mime);
    await put(u.toString(), slice, mime, t, (p) => onProgress?.((i + p) / parts));
  }
}

function put(url: string, blob: Blob, mime: string, t: T, onProgress?: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", mime);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new UploadError(t("up.store", { status: xhr.status }))));
    xhr.onerror = () => reject(new UploadError(t("up.offline")));
    xhr.ontimeout = () => reject(new UploadError(t("up.timeout")));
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
  t: T;
  onProgress?: (p: number) => void;
}): Promise<string> {
  const { path, signedUrl, chunkBytes } = await postJson<{ path: string; signedUrl: string | null; chunkBytes?: number }>(
    "/api/upload-url",
    opts.token,
    { storytellerId: opts.storytellerId, kind: opts.kind, mime: opts.mime },
    opts.t,
  );
  if (signedUrl) await putChunked(signedUrl, opts.blob, opts.mime, chunkBytes, opts.t, opts.onProgress);
  opts.onProgress?.(1);
  return path;
}

/** Загрузить дубль; вернуть путь в bucket audio. */
export function uploadAudio(opts: {
  token: string;
  storytellerId: string;
  kind: "story" | "consent";
  take: Take;
  t: T;
  onProgress?: (p: number) => void;
}): Promise<string> {
  return uploadBlob({ token: opts.token, storytellerId: opts.storytellerId, kind: opts.kind, blob: opts.take.blob, mime: opts.take.mime, t: opts.t, onProgress: opts.onProgress });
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
