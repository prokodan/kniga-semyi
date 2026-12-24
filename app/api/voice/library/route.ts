import { after, NextResponse } from "next/server";
import { getAiMode } from "@/lib/ai";
import { env, isDatabaseConfigured, usageEnv } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { fireLibraryBatch, getLibraryJob, jobView, runCheckBatch, runJudgeBatch, runLibraryBatch } from "@/lib/voice/library-job";
import { libraryTexts, textsByRef, type LibraryLang } from "@/lib/voice/library-texts";
import type { PhraseLang } from "@/lib/interview/phrases/types";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Пачек в одной цепочке: 118 фраз × 3 дубля ≈ 25 пачек; запас — на повторы и ожидание лимита провайдера */
const MAX_CHAIN = 90;
/** После пачки с падениями или лимитом провайдера цепочка ждёт перед следующей (backoffMs) — но функция живёт 60 с */
const FUNCTION_MS = 57_000;

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

function guard(req: Request): NextResponse | string {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (!isDatabaseConfigured()) return json({ error: "not_configured", message: "база не настроена" }, 503);
  return secret;
}

// #578 / #596 (флаг question_voice): генерация студийной библиотеки на сервере — одна пачка за вызов, в пределах 60 с.
// Секрет — тот же, что у /api/cron/*: «Authorization: Bearer CRON_SECRET».
//   POST                — следующая пачка (продолжает с места; упавший дубль — ещё до 2 попыток за запуск);
//   POST ?start=1       — новый запуск: упавшим дублям — попытки заново (workflow voice-library первым вызовом);
//        &takes=1|2|3   — сколько дублей на фразу делает этот запуск (по умолчанию 3; сначала первые у всех фраз);
//   POST ?chain=1       — после пачки сама позвать следующую (кнопка «Запустить на сервере» в /admin/voice);
//   POST ?langs=kk,tr   — Г2: только фразы этих языков (перегенерация языков, не трогая русскую библиотеку);
//   POST ?refs=-tr,tr:hardship-06 — А5: только эти фразы (ref целиком или хвост «-слой» на всех языках): озвучить новое и не
//                         трогать готовые дубли; таких ref нет — 400, а не вся библиотека;
//   POST ?mode=check    — Г2: только автопроверка готовых дублей, без синтеза; тело {"hashes": [...]} — эти дубли (например,
//                         перенесённые в прод: те же хэши лежат в staging), иначе — библиотека текущего голоса (langs, в том
//                         числе ru: [А4] русские дубли — только по звуку, придыхание и шёпот, без распознавания);
//   POST ?mode=judge    — Г4: только оценка «звучит как носитель» (шаг voice_judge) готовых дублей без оценки; тело
//                         {"hashes": [...]} — эти дубли (калибровка: любой язык библиотеки, в том числе ru), иначе —
//                         библиотека текущего голоса (langs, по умолчанию — все языки не по-русски); "worst": N — худших в ответ;
//   GET                 — только состояние.
// Ответ — цифры (готово / упало / осталось / $), без текстов фраз и без ключей. more = звать ещё; busy = идёт другая
// пачка, подождать; backoff_ms = подождать столько перед следующей (падения — 15 с, лимит провайдера в минуту — 60 с).
// env — чья база: prod | staging.
const LANGS: readonly LibraryLang[] = ["kk", "ko", "en", "uk", "tr"];
/** Г2: языки из ?langs= (только известные языки библиотеки не по-русски). */
function langsOf(url: URL): LibraryLang[] {
  return (url.searchParams.get("langs") ?? "")
    .split(/[\s,]+/)
    .filter((l): l is LibraryLang => (LANGS as readonly string[]).includes(l));
}
/** [А4] mode=check: и русская библиотека (только по звуку — придыхание и шёпот). */
const checkLangsOf = (url: URL): PhraseLang[] => [...langsOf(url), ...((url.searchParams.get("langs") ?? "").split(/[\s,]+/).includes("ru") ? (["ru"] as const) : [])];

export async function POST(req: Request) {
  const secret = guard(req);
  if (typeof secret !== "string") return secret;
  const started = Date.now();
  const url = new URL(req.url);
  const langs = langsOf(url);
  if (url.searchParams.get("mode") === "judge") {
    try {
      const body = (await req.json().catch(() => ({}))) as { hashes?: unknown; worst?: unknown };
      const hashes = Array.isArray(body.hashes) ? body.hashes.filter((h): h is string => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)).slice(0, 2000) : undefined;
      const worst = typeof body.worst === "number" ? body.worst : undefined;
      const r = await runJudgeBatch({ ...(hashes?.length ? { hashes } : {}), ...(langs.length ? { langs } : {}), ...(worst !== undefined ? { worst } : {}) });
      console.log(`[voice-judge] оценено ${r.judged}, осталось ${r.left}, пропущено ${r.unknown}${r.down ? " · судья недоступен" : ""}`);
      return json({ ok: true, env: usageEnv(), mode: getAiMode(), judge: r, ms: Date.now() - started });
    } catch (e) {
      console.error("[voice-judge]", (e as Error).message);
      reportServerError(e, "voice-library", { route: "/api/voice/library" });
      return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
    }
  }
  if (url.searchParams.get("mode") === "check") {
    try {
      const body = (await req.json().catch(() => ({}))) as { hashes?: unknown };
      const hashes = Array.isArray(body.hashes) ? body.hashes.filter((h): h is string => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)).slice(0, 2000) : undefined;
      const only = checkLangsOf(url);
      const r = await runCheckBatch({ ...(hashes?.length ? { hashes } : {}), ...(only.length ? { langs: only } : {}) });
      console.log(`[voice-check] проверено ${r.checked}, осталось ${r.left}, пропущено ${r.unknown}`);
      return json({ ok: true, env: usageEnv(), mode: getAiMode(), check: r, ms: Date.now() - started });
    } catch (e) {
      console.error("[voice-check]", (e as Error).message);
      reportServerError(e, "voice-library", { route: "/api/voice/library" });
      return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
    }
  }
  try {
    const depth = Number(req.headers.get("x-voice-chain") ?? 0) || 0;
    const refs = (url.searchParams.get("refs") ?? "").split(/[\s,]+/).filter(Boolean);
    const byRef = refs.length ? textsByRef(refs).map((t) => t.key) : null;
    if (byRef && !byRef.length) return json({ error: "bad_request", message: "refs: таких фраз в библиотеке нет" }, 400);
    const only = byRef ?? (langs.length ? libraryTexts().filter((t) => t.lang && langs.includes(t.lang)).map((t) => t.key) : undefined);
    const r = await runLibraryBatch({
      ...(only ? { only } : {}),
      start: url.searchParams.get("start") === "1",
      takes: Number(url.searchParams.get("takes")) || undefined,
      by: url.searchParams.get("by") === "workflow" ? "workflow" : "admin",
    });
    const j = r.job;
    console.log(
      `[voice-library] пачка ${j.batches}: готово ${j.ready}/${j.total}, упало ${j.failed}, осталось ${j.remaining}; дублей +${r.batch.synthesized}, падений ${r.batch.failed}, лимит ${r.batch.limited}; ${j.status}${r.busy ? " (занято)" : ""}`,
    );
    if (url.searchParams.get("chain") === "1" && r.more && !r.busy && depth < MAX_CHAIN) {
      try {
        after(async () => {
          const wait = Math.min(r.backoffMs, FUNCTION_MS - (Date.now() - started));
          if (wait > 0) await new Promise((res) => setTimeout(res, wait));
          await fireLibraryBatch(url.origin, secret, depth + 1);
        });
      } catch {
        // вне запроса Next — продолжит кнопка «Продолжить на сервере» или workflow
      }
    }
    return json({ ok: true, env: usageEnv(), mode: getAiMode(), more: r.more, busy: r.busy, backoff_ms: r.backoffMs, batch: r.batch, job: await jobView(j), ms: Date.now() - started });
  } catch (e) {
    console.error("[voice-library]", (e as Error).message);
    reportServerError(e, "voice-library", { route: "/api/voice/library" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

export async function GET(req: Request) {
  const secret = guard(req);
  if (typeof secret !== "string") return secret;
  try {
    return json({ ok: true, env: usageEnv(), mode: getAiMode(), job: await jobView(await getLibraryJob()) });
  } catch (e) {
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}
