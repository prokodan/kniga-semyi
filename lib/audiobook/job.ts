// А1 (#1519, флаг audiobook_v1): задание очереди jobs_v2 «audiobook.build» — один шаг сборки за запуск, продолжение — then
// с тем же ключом (как book.pdf). Дорожка B — здесь (ffmpeg в приложении, как audio.compat: расшифровка ключом семьи
// возможна только на сервере приложения, у раннеров GitHub ключа нет — ADR 0002 §4). Дорожка A (А2, #1553) — здесь же:
// синтез абзацев (только Vertex, бюджет и квота) → склейка; пауза бюджета / квоты / провайдера — retryIn без счёта попытки.
import "server-only";
import type { JobCtx, JobResult } from "@/lib/jobs/types";
import { audiobookStore } from "@/lib/db/audiobook";
import { objectStoreFor } from "@/lib/db/storage/server";
import { buildStepA } from "./build-a";
import { buildStepB } from "./build-b";
import { libraryClipLoader } from "./clips";
import { loadTrackBPlan } from "./source";
import { audiobookBudget, narratorSynth, voiceForGender } from "./synth";
import { loadTrackAText } from "./text-source";
import { AUDIOBOOK_JOB, audiobookJobKey } from "./index";

export const AUDIOBOOK_JOB_ATTEMPTS = 4;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AudiobookPayload {
  family: string;
  id: string;
  region?: string;
}

export function isAudiobookPayload(p: Record<string, unknown>): p is Record<string, unknown> & AudiobookPayload {
  return typeof p.family === "string" && UUID.test(p.family) && typeof p.id === "string" && UUID.test(p.id) && (p.region === undefined || typeof p.region === "string");
}

export async function runAudiobookJob(p: Record<string, unknown>, ctx: JobCtx): Promise<JobResult> {
  if (!isAudiobookPayload(p)) return { note: { skipped: "payload" } };
  const store = audiobookStore(p.region ?? null);
  if (!store) return { note: { skipped: "no_db" } };
  const row = await store.get(p.family, p.id);
  if (!row) return { note: { skipped: "row" } };
  try {
    const files = objectStoreFor(p.region ?? null);
    const r =
      row.track === "A"
        ? await buildStepA(
            { store, files, text: loadTrackAText, voice: voiceForGender, synth: narratorSynth, budget: audiobookBudget(), now: ctx.now, deadline: ctx.deadline },
            p.family,
            p.id,
          )
        : await buildStepB({ store, files, plan: loadTrackBPlan, clip: libraryClipLoader(), now: ctx.now, deadline: ctx.deadline }, p.family, p.id);
    // пауза (бюджет суток, квота занята живым интервью, отказ провайдера): то же задание позже, без счёта попытки
    if (r.state === "paused") return { note: { state: r.state, ...r.note }, retryIn: r.retryInMs };
    if (r.state === "more") {
      return { note: { state: r.state, ...r.note }, then: [{ kind: AUDIOBOOK_JOB, key: audiobookJobKey(p.id), payload: { family: p.family, id: p.id, ...(p.region ? { region: p.region } : {}) }, maxAttempts: AUDIOBOOK_JOB_ATTEMPTS }] };
    }
    return { note: { state: r.state, ...r.note } };
  } catch (e) {
    const code = e instanceof Error && "code" in e && typeof (e as { code: unknown }).code === "string" ? (e as { code: string }).code : "error";
    if (ctx.attempt >= AUDIOBOOK_JOB_ATTEMPTS) await store.update(p.family, p.id, { status: "failed", error: `build:${code}`.slice(0, 200) }, ["building", "queued"]);
    throw e;
  }
}
