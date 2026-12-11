import "server-only";
// #347: после загрузки записи (POST /api/stories, голос демо в /admin) — в after(), не задерживая ответ:
// если iPhone < 17 её не сыграет (webm / ogg / Opus в mp4), просим workflow audio-transcode сделать копию
// именно этой записи. Нужен GITHUB_TOKEN с правом actions (тот же, что у бота, lib/bot/config.ts). Нет токена,
// локально / в CI или GitHub не ответил — молча пропускаем: копию сделает ночной audio-transcode (страховка).
// В лог — только короткий id и код ошибки.
// А4-4 (#1043): зашифрованная запись (files_enc) — раннеру GitHub её не прочесть (KEK там нет), поэтому копию делает сам сайт:
// задание очереди audio.compat (jobs_v2) или, без очереди, ручка /api/ops/audio-compat отдельной функцией. ffmpeg — бинарник
// ffmpeg-static только в функциях тика и этой ручки (next.config.ts). Открытые записи — по-прежнему workflow.
import { after } from "next/server";
import { getBotConfig } from "@/lib/bot/config";
import { createGithub } from "@/lib/bot/github";
import { BUCKETS } from "@/lib/db";
import { isEncryptedStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { env } from "@/lib/env";
import { familyRegion, hasFamilyRegion } from "@/lib/db/region-scope";
import { enqueueJob, jobsOn } from "@/lib/jobs/client";
import type { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { AUDIO_TRANSCODE_WORKFLOW, copyNeedByHead, copyNeedByPath, HEAD_BYTES, transcodeInputs, transcodeTarget } from "./audio-copy";

async function headOf(path: string): Promise<Uint8Array | null> {
  const store = objectStoreOrNull();
  if (!store) return null;
  if (isEncryptedStore(store)) {
    // А4-1: голова расшифрованного файла — прямо из хранилища (ссылка /api/media относительная, сервер по ней не ходит)
    const obj = await store.get(BUCKETS.audio, path, { range: [0, HEAD_BYTES - 1] }).catch(() => null);
    return obj ? new Uint8Array(await new Response(obj.body).arrayBuffer()).subarray(0, HEAD_BYTES) : null;
  }
  const signed = await store.signGet(BUCKETS.audio, path, 120).catch(() => null);
  if (!signed) return null;
  const res = await fetch(signed, { headers: { range: `bytes=0-${HEAD_BYTES - 1}` }, signal: AbortSignal.timeout(8_000) });
  if (!res.ok) return null;
  return new Uint8Array(await res.arrayBuffer()).subarray(0, HEAD_BYTES);
}

export type CopyRequest = "skipped" | "not_needed" | "dispatched" | "queued" | "failed";

/**
 * Без очереди — просим ручку /api/ops/audio-compat сделать копию этой истории отдельной функцией (ffmpeg лежит только в ней и
 * в тике, а не в функции загрузки, next.config.ts). Ответа не ждём: 2,5 с — запрос дошёл (как nudgeTick).
 */
async function fireCompat(origin: string, payload: Record<string, unknown>): Promise<boolean> {
  const secret = env.cronSecret();
  if (!secret) return false;
  try {
    await fetch(`${origin}/api/ops/audio-compat`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({ story: payload }),
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания ответа — нормально: функция ручки работает дальше
  }
  return true;
}

/**
 * А4-4: копия зашифрованной записи — задание audio.compat (jobs_v2) или ручка /api/ops/audio-compat. Только если files_enc
 * действует на цели: иначе копия зашифрованной записи легла бы открытой.
 */
async function encryptedCopy(store: EncryptedObjectStore, storyId: string, paths: string[], origin?: string): Promise<CopyRequest> {
  if (!store.active) return "skipped";
  const family = paths[0]!.split("/", 1)[0]!;
  const { compatSpec, isCompatPayload } = await import("@/lib/media/compat");
  const payload = { story: storyId, family, paths, ...(hasFamilyRegion() ? { region: familyRegion() } : {}) };
  if (!isCompatPayload(payload)) return "skipped"; // не путь записи рассказа семьи (демо, чужой формат) — не наша работа
  if (jobsOn()) {
    const r = await enqueueJob(compatSpec(payload), origin ? { origin } : {});
    return r ? "queued" : "failed";
  }
  if (!origin) return "skipped";
  return (await fireCompat(origin, payload)) ? "dispatched" : "skipped";
}

/**
 * Нужна ли копия и, если да, запуск workflow (открытая запись) или копия в функции (зашифрованная, А4-4). `parts` — все
 * файлы записи частями (#722), первый — `path`. Возвращает, что сделали (для тестов / логов).
 */
export async function requestPlayableCopy(storyId: string, path: string, o: { parts?: string[]; origin?: string } = {}): Promise<CopyRequest> {
  try {
    const paths = o.parts?.length ? o.parts : [path];
    if (paths.every((p) => copyNeedByPath(p) === "no")) return "not_needed";
    const store = objectStoreOrNull();
    if (isEncryptedStore(store) && (await store.isEncrypted(BUCKETS.audio, path).catch(() => null))) return await encryptedCopy(store, storyId, paths, o.origin);
  } catch (e) {
    console.error(`[audio-copy] ${storyId.slice(0, 8)}: ${e instanceof Error ? e.name : "error"}`);
    return "failed";
  }
  const target = transcodeTarget(env.vercelEnv());
  const cfg = getBotConfig();
  if (!target || !cfg.githubToken) return "skipped";
  try {
    const need = copyNeedByPath(path);
    if (need === "no") return "not_needed";
    if (need === "sniff") {
      const head = await headOf(path);
      if (head && !copyNeedByHead(head)) return "not_needed"; // AAC внутри — iPhone сыграет и так
    }
    await createGithub({ repo: cfg.repo, token: cfg.githubToken }).dispatch(AUDIO_TRANSCODE_WORKFLOW, transcodeInputs(target, storyId));
    return "dispatched";
  } catch (e) {
    console.error(`[audio-copy] ${storyId.slice(0, 8)}: ${e instanceof Error ? e.message.slice(0, 120) : "error"}`);
    return "failed";
  }
}

/** То же в фоне после ответа (after). Вне запроса Next (тесты, скрипты) — ничего. */
export function playableCopyInBackground(storyId: string, path: string, o: { parts?: string[]; origin?: string } = {}) {
  try {
    after(() => requestPlayableCopy(storyId, path, o).then(() => undefined));
  } catch {
    // вне запроса Next
  }
}
