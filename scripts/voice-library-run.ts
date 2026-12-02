// #578: workflow voice-library — генерация студийной библиотеки озвучки на сервере. Зовёт POST /api/voice/library
// (секрет таймеров CRON_SECRET) пачку за пачкой, пока не останется 0: каждая пачка укладывается в 60 с функции, продолжает
// с места, упавший дубль повторяет до 2 раз; голос — только выбранный в /admin/voice. В лог — только числа.
//   VOICE_URL=https://… VOICE_TARGET=staging CRON_SECRET=… npx tsx scripts/voice-library-run.ts
import { appendFileSync } from "node:fs";
import type { JobView } from "../lib/voice/library-job";

export interface DriveOptions {
  url: string;
  secret: string;
  target: "staging" | "prod";
  maxMinutes: number;
  /** Сколько дублей на фразу делает запуск: 1–3 (сначала первые у всех фраз) */
  takes?: number;
}

export interface DriveDeps {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
  now: () => number;
}

export interface DriveResult {
  ok: boolean;
  reason: string | null;
  job: JobView | null;
  calls: number;
}

interface Reply {
  ok?: boolean;
  error?: string;
  message?: string;
  env?: string;
  mode?: string;
  more?: boolean;
  busy?: boolean;
  backoff_ms?: number;
  batch?: { synthesized: number; failed: number; limited?: number; ms: number };
  job?: JobView;
}

/** Ошибок сети / функции подряд, после которых сдаёмся (пачка могла не уложиться в 60 с — следующая продолжит с места) */
const MAX_ERRORS = 5;
const usd = (j: JobView) => (j.usd_usage ? `$${j.usd_usage.toFixed(4)}` : `≈ $${j.usd_estimate.toFixed(4)}`);

export const line = (j: JobView) =>
  `готово ${j.ready} из ${j.total} фраз${j.takes < 3 ? ` (по ${j.takes} дубл.)` : ""} · упало ${j.failed} · осталось ${j.remaining} · звучит ${j.playable} · ${usd(j)}`;

async function call(o: DriveOptions, d: DriveDeps, method: "GET" | "POST", query: string): Promise<{ status: number; body: Reply }> {
  const res = await d.fetch(`${o.url.replace(/\/+$/, "")}/api/voice/library${query}`, {
    method,
    headers: { authorization: `Bearer ${o.secret}`, "content-type": "application/json" },
    ...(method === "POST" ? { body: "{}" } : {}),
    signal: AbortSignal.timeout(75_000),
  });
  const body = (await res.json().catch(() => ({}))) as Reply;
  return { status: res.status, body };
}

/** Понятная причина по коду ответа ручки. */
function refusal(status: number, body: Reply, o: DriveOptions): string | null {
  if (status === 404) return `на ${o.target} ещё нет ручки /api/voice/library — ветка не слита или сайт не обновился`;
  if (status === 401) return `секрет не подошёл: CRON_SECRET в GitHub не тот, что в Vercel (${o.target})`;
  if (status === 503) return `сайт не настроен: ${body.message ?? "нет CRON_SECRET или Supabase"}`;
  return null;
}

/** Генерировать до конца. Возвращает итог; сеть — только через deps (тесты). */
export async function drive(o: DriveOptions, d: DriveDeps): Promise<DriveResult> {
  const deadline = d.now() + o.maxMinutes * 60_000;
  let calls = 0;

  // 1. что это за сайт: та ли база, настоящий ли синтез
  const first = await call(o, d, "GET", "");
  const no = refusal(first.status, first.body, o);
  if (no) return { ok: false, reason: no, job: null, calls };
  if (first.status !== 200 || !first.body.job) return { ok: false, reason: `состояние: HTTP ${first.status} ${first.body.message ?? ""}`.trim(), job: null, calls };
  if (first.body.env !== o.target) return { ok: false, reason: `адрес отвечает базой «${first.body.env}», а просили «${o.target}» — проверьте секрет с адресом сайта`, job: first.body.job, calls };
  if (first.body.mode === "mock") return { ok: false, reason: "на сайте ИИ в режиме заглушки (mock) — библиотека вышла бы из тихих файлов", job: first.body.job, calls };
  d.log(`${o.target}: голос ${first.body.job.voice} · ${first.body.job.model} · до запуска: ${line(first.body.job)}`);

  // 2. пачка за пачкой
  let job: JobView = first.body.job;
  let errors = 0;
  let start = true;
  for (;;) {
    if (d.now() > deadline) return { ok: false, reason: `не уложились в ${o.maxMinutes} мин — запустите ещё раз, продолжит с места`, job, calls };
    let r: { status: number; body: Reply };
    try {
      r = await call(o, d, "POST", `?by=workflow${start ? `&start=1${o.takes ? `&takes=${o.takes}` : ""}` : ""}`);
    } catch (e) {
      r = { status: 0, body: { message: (e as Error).message } };
    }
    calls++;
    if (r.status !== 200 || !r.body.job) {
      const stop = refusal(r.status, r.body, o);
      if (stop) return { ok: false, reason: stop, job, calls };
      errors++;
      d.log(`пачка не ответила (HTTP ${r.status || "нет"}${r.body.message ? `: ${r.body.message.slice(0, 120)}` : ""}) — повтор ${errors} из ${MAX_ERRORS}`);
      if (errors >= MAX_ERRORS) return { ok: false, reason: `ручка не отвечает ${MAX_ERRORS} раз подряд`, job, calls };
      await d.sleep(15_000);
      continue;
    }
    errors = 0;
    start = false;
    job = r.body.job;
    const b = r.body.batch;
    d.log(
      `${line(job)}${b ? ` · пачка: +${b.synthesized} дубл., падений ${b.failed}${b.limited ? `, лимит провайдера (429) — ждём минуту` : ""}, ${(b.ms / 1000).toFixed(0)} с` : ""}${r.body.busy ? " · идёт другая пачка" : ""}`,
    );
    if (!r.body.more) break;
    if (r.body.busy) await d.sleep(10_000);
    else if (r.body.backoff_ms) await d.sleep(Math.min(90_000, r.body.backoff_ms)); // падения — 15 с, лимит в минуту — 60 с
  }
  if (job.status === "done") return { ok: true, reason: null, job, calls };
  return { ok: false, reason: job.message ?? `запуск закончился статусом «${job.status}»`, job, calls };
}

/** Итог для Summary и PR: числами. */
export function summary(o: Pick<DriveOptions, "target">, r: DriveResult): string {
  const j = r.job;
  const rows = j
    ? [
        `| Голос | ${j.voice} · ${j.model} |`,
        `| Фраз готово (${j.takes < 3 ? `по ${j.takes} дубл. — как просили` : "все 3 дубля"}) | **${j.ready} из ${j.total}** |`,
        `| Фраз уже звучит из библиотеки (готов играющий дубль) | **${j.playable} из ${j.total}** |`,
        `| Фраз со всеми тремя дублями | ${j.full} из ${j.total} |`,
        `| Фраз упало (попытки исчерпаны) | ${j.failed} |`,
        `| Фраз осталось | ${j.remaining} |`,
        `| Дублей готово | ${j.takesReady} из ${j.takesTotal}${j.takesFailed ? ` (не вышло: ${j.takesFailed})` : ""} |`,
        `| Синтезировано этим запуском | ${j.synthesized} дубл., ${Math.round(j.seconds)} с звука, пачек ${j.batches} |`,
        `| Цена запуска | ${usd(j)}${j.usd_usage ? "" : " (оценка по длительности; ai_usage — 0)"} |`,
        ...(j.last_error && !r.ok ? [`| Последняя ошибка | ${j.last_error.replace(/\|/g, "/")} |`] : []),
      ]
    : [];
  return [`## voice-library · ${o.target} — ${r.ok ? "🟢 библиотека готова" : `🔴 ${r.reason}`}`, "", ...(rows.length ? ["| | |", "| --- | --- |", ...rows] : []), ""].join("\n");
}

async function main() {
  const url = process.env.VOICE_URL ?? "";
  const secret = process.env.CRON_SECRET ?? "";
  const target = process.env.VOICE_TARGET === "prod" ? "prod" : "staging";
  if (!url || !secret) {
    console.error("::error::Нужны VOICE_URL и CRON_SECRET");
    process.exit(1);
  }
  const takes = Number(process.env.VOICE_TAKES) || 3;
  const o: DriveOptions = { url, secret, target, maxMinutes: Math.max(1, Math.min(55, Number(process.env.VOICE_MAX_MINUTES) || 45)), takes: Math.max(1, Math.min(3, takes)) };
  const r = await drive(o, { fetch, sleep: (ms) => new Promise((res) => setTimeout(res, ms)), log: (l) => console.log(l), now: Date.now });
  const md = summary(o, r);
  console.log(`\n${md}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  if (!r.ok) {
    console.error(`::error::${r.reason}`);
    process.exit(1);
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/voice-library-run.ts")) void main();
