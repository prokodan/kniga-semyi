import "server-only";
// #347: после загрузки записи (POST /api/stories, голос демо в /admin) — в after(), не задерживая ответ:
// если iPhone < 17 её не сыграет (webm / ogg / Opus в mp4), просим workflow audio-transcode сделать копию
// именно этой записи. Нужен GITHUB_TOKEN с правом actions (тот же, что у бота, lib/bot/config.ts). Нет токена,
// локально / в CI или GitHub не ответил — молча пропускаем: копию сделает ночной audio-transcode (страховка).
// В лог — только короткий id и код ошибки.
import { after } from "next/server";
import { getBotConfig } from "@/lib/bot/config";
import { createGithub } from "@/lib/bot/github";
import { BUCKETS } from "@/lib/db";
import { isEncryptedStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { env } from "@/lib/env";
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

/** Нужна ли копия и, если да, запуск workflow. Возвращает, что сделали (для тестов / логов). */
export async function requestPlayableCopy(storyId: string, path: string): Promise<"skipped" | "not_needed" | "dispatched" | "failed"> {
  const target = transcodeTarget(env.vercelEnv());
  const cfg = getBotConfig();
  if (!target || !cfg.githubToken) return "skipped";
  try {
    const need = copyNeedByPath(path);
    if (need === "no") return "not_needed";
    // А4-1: зашифрованную запись workflow на раннере GitHub прочитать не может (KEK туда не кладём, ADR 0002 §4) —
    // копию для iPhone сделает воркер региона (перенос ffmpeg — отдельная задача); пока не запускаем впустую
    const store = objectStoreOrNull();
    if (isEncryptedStore(store) && (await store.isEncrypted(BUCKETS.audio, path).catch(() => null))) return "skipped";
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
export function playableCopyInBackground(storyId: string, path: string) {
  try {
    after(() => requestPlayableCopy(storyId, path).then(() => undefined));
  } catch {
    // вне запроса Next
  }
}
