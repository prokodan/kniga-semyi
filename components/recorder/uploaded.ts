// #816: запись уже в хранилище, а ответ на «создать рассказ» потерялся — повтор берёт тот же путь, а не грузит запись второй раз.
// По этому пути сервер узнаёт рассказ (POST /api/stories) и не создаёт второй. Путь помнит и черновик: закрыли вкладку — повтор тот же.
import { markDraftUploaded, type DraftUpload } from "./draft";
import type { Take } from "./useRecorder";

const paths = new WeakMap<Blob, DraftUpload>();

export function uploadedOf(take: Take): DraftUpload | null {
  return paths.get(take.blob) ?? null;
}

export function rememberUploaded(take: Take, up: DraftUpload): void {
  paths.set(take.blob, up);
}

/** Ключ дубля: придумали один раз — повтор отправки, и после закрытой вкладки тоже, идёт с ним же. Живёт там же, где путь. */
export async function takeKey(take: Take, draftKey?: string): Promise<string> {
  const make = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  return (await uploadOnce(take, draftKey, async () => ({ path: make() }))).path;
}

/** Загрузить дубль один раз: удалось — повтор отправки возвращает тот же путь; не удалось — следующий повтор грузит заново. */
export async function uploadOnce<T extends DraftUpload>(take: Take, draftKey: string | undefined, run: () => Promise<T>): Promise<DraftUpload> {
  const ready = uploadedOf(take);
  if (ready) return ready;
  const up = await run();
  rememberUploaded(take, up);
  if (draftKey) void markDraftUploaded(draftKey, take.durationSec, up);
  return up;
}
