// Ф1 (#2166): отправка фото с телефона — по одному и с повтором. Повторяем только то, что может пройти (нет связи, сервер занят), тем же
// самым файлом: сервер узнаёт его по содержимому и второго фото не заводит, даже если первый ответ потерялся в дороге.
import type { PhotoView } from "./rules";

export type UploadResult = { ok: true; photo: PhotoView } | { ok: false; code: string; message: string | null };

const PAUSES = [1_000, 3_000, 7_000];
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

let line: Promise<unknown> = Promise.resolve();

/** Следующее фото ждёт, пока уйдёт предыдущее: на слабой связи две загрузки сразу не доходят обе. */
export function inLine<T>(job: () => Promise<T>): Promise<T> {
  const next = line.then(job, job);
  line = next.catch(() => undefined);
  return next;
}

export async function sendPhoto(
  p: { token: string; slot: string; blob: Blob },
  o: { fetch?: typeof fetch; pause?: (ms: number) => Promise<void>; onRetry?: () => void } = {},
): Promise<UploadResult> {
  const send = o.fetch ?? fetch;
  for (let n = 0; ; n++) {
    let res: Response | null = null;
    try {
      const form = new FormData();
      form.set("slot", p.slot);
      form.set("photo", p.blob, "photo.jpg");
      res = await send("/api/photos", { method: "POST", headers: { "x-family-token": p.token }, body: form });
      const data = (await res.json()) as { photo?: PhotoView; error?: string; message?: string };
      if (res.ok && data.photo) return { ok: true, photo: data.photo };
      if (res.status < 500 && res.status !== 408 && res.status !== 429) return { ok: false, code: data.error ?? "generic", message: data.message ?? null };
    } catch {
      // связь оборвалась или ответ не дошёл целиком — ниже повтор
    }
    if (n >= PAUSES.length) return { ok: false, code: res ? "generic" : "offline", message: null };
    o.onRetry?.();
    await (o.pause ?? wait)(PAUSES[n]!);
  }
}
