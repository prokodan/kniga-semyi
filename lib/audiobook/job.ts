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
import { narratorSay } from "./say";
import { libraryClipCheck, libraryClipLoader } from "./clips";
import { loadTrackBPlan } from "./source";
import { audiobookBudget, narratorSynth, voiceForGender } from "./synth";
import { loadTrackAText } from "./text-source";
import { AUDIOBOOK_JOB, audiobookFlagOn, audiobookJobKey } from "./index";
import { sendBudgetAlert } from "./synth";
import type { ParaFail } from "./build-a";
import { isRetirePayload, retireSpec, retireVersion } from "./versions";

export const AUDIOBOOK_JOB_ATTEMPTS = 4;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AudiobookPayload {
  family: string;
  id: string;
  region?: string;
  /** Х1 (#1568): счёт неудач одного абзаца дорожки A — переносится из шага в шаг (then), лимит — PARA_FAIL_MAX */
  fail?: ParaFail;
}

const isFail = (v: unknown): v is ParaFail =>
  !!v && typeof v === "object" && typeof (v as ParaFail).hash === "string" && Number.isInteger((v as ParaFail).n) && (v as ParaFail).n > 0 && (v as ParaFail).n < 100;

export function isAudiobookPayload(p: Record<string, unknown>): p is Record<string, unknown> & AudiobookPayload {
  return typeof p.family === "string" && UUID.test(p.family) && typeof p.id === "string" && UUID.test(p.id) && (p.region === undefined || typeof p.region === "string");
}

export async function runAudiobookJob(p: Record<string, unknown>, ctx: JobCtx): Promise<JobResult> {
  if (!isAudiobookPayload(p)) return { note: { skipped: "payload" } };
  const store = audiobookStore(p.region ?? null);
  if (!store) return { note: { skipped: "no_db" } };
  // Ф1 (#1620): уборка прежней версии через 7 дней после подмены — файлы в хранилище региона семьи; флаг не нужен
  // (удаляем только своё, что уже не слушают)
  if ("retire" in p) {
    if (!isRetirePayload(p)) return { note: { skipped: "retire_payload" } };
    const r = await retireVersion({ store, files: objectStoreFor(p.region ?? null) }, p);
    return { note: { state: "retired", ver: p.ver, ...r } };
  }
  const row = await store.get(p.family, p.id);
  if (!row) return { note: { skipped: "row" } };
  // Х1 (#1570): флаг выключили — новые шаги не идут, цепочка обрывается; включат — продолжит сторож (audiobook.sweep)
  if (!(await audiobookFlagOn(p.family))) return { note: { skipped: "flag" } };
  const base = { family: p.family, id: p.id, ...(p.region ? { region: p.region } : {}) };
  try {
    const files = objectStoreFor(p.region ?? null);
    const r =
      row.track === "A"
        ? await buildStepA(
            { store, files, text: loadTrackAText, voice: voiceForGender, synth: narratorSynth, budget: audiobookBudget(), now: ctx.now, deadline: ctx.deadline, fail: isFail(p.fail) ? p.fail : null },
            p.family,
            p.id,
          )
        : await buildStepB(
            {
              store,
              files,
              plan: loadTrackBPlan,
              clip: libraryClipLoader(),
              clipReady: libraryClipCheck(),
              now: ctx.now,
              deadline: ctx.deadline,
              // Х1 (#1574): фразы диктора новых глав Полной (вопрос родного, подпись голоса, название главы)
              say: narratorSay({ store, files, synth: narratorSynth, budget: audiobookBudget(), voice: voiceForGender, gender: storytellerGender, now: ctx.now, deadline: ctx.deadline }),
            },
            p.family,
            p.id,
          );
    // пауза (бюджет суток, квота занята живым интервью, отказ провайдера): то же задание позже, без счёта попытки
    // Х1 (#1568): неудача абзаца — продолжение then со счётом в payload (retryIn вернул бы прежний payload)
    if (r.state === "paused" && "fail" in r && r.fail) {
      return { note: { state: r.state, ...r.note }, then: [{ kind: AUDIOBOOK_JOB, key: audiobookJobKey(p.id), payload: { ...base, fail: r.fail }, runAt: ctx.now() + r.retryInMs, maxAttempts: AUDIOBOOK_JOB_ATTEMPTS }] };
    }
    if (r.state === "paused") return { note: { state: r.state, ...r.note }, retryIn: r.retryInMs };
    if (r.state === "more") {
      return { note: { state: r.state, ...r.note }, then: [{ kind: AUDIOBOOK_JOB, key: audiobookJobKey(p.id), payload: base, maxAttempts: AUDIOBOOK_JOB_ATTEMPTS }] };
    }
    if (r.state === "failed") await alertFailed(row.track, String((r.note as Record<string, unknown>).why ?? "failed"));
    // Ф1 (#1620): новая версия подменила прежнюю — файлы прежней удалит задание через 7 дней
    if (r.state === "ready" && "retire" in r && r.retire?.length) {
      return {
        note: { state: r.state, ...r.note, retire: r.retire.length },
        then: [retireSpec(AUDIOBOOK_JOB, audiobookJobKey(p.id), { ...base, ver: r.retireVer ?? 0, retire: r.retire }, ctx.now())],
      };
    }
    return { note: { state: r.state, ...r.note } };
  } catch (e) {
    const code = e instanceof Error && "code" in e && typeof (e as { code: unknown }).code === "string" ? (e as { code: string }).code : "error";
    if (ctx.attempt >= AUDIOBOOK_JOB_ATTEMPTS) {
      await store.update(p.family, p.id, { status: "failed", error: `build:${code}`.slice(0, 200) }, ["building", "queued"]);
      await alertFailed(row.track, `build:${code}`);
    }
    throw e;
  }
}

/** Х1 (#1568): сборка остановилась ошибкой — поддержке в бот (без id семьи и текстов: только дорожка и код). */
async function alertFailed(track: string, code: string): Promise<void> {
  await sendBudgetAlert(`Аудиокнига: сборка дорожки ${track} остановилась (${code.slice(0, 60)}). Семья видит «Повторить»; поддержка — /admin/families → «Аудиокнига: повторить сборку».`).catch(() => undefined);
}

/** Пол рассказчика для голоса диктора фраз дорожки B: поле рассказчика, иначе человек древа; не указан — null. */
async function storytellerGender(familyId: string): Promise<"f" | "m" | null> {
  const { loadSource } = await import("@/lib/book/build");
  const src = await loadSource(familyId);
  const g = src?.storyteller?.gender;
  return g === "f" || g === "m" ? g : (src?.entityGender ?? null);
}
