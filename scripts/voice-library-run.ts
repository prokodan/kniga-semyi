// #578: workflow voice-library — генерация студийной библиотеки озвучки на сервере. Зовёт POST /api/voice/library
// (секрет таймеров CRON_SECRET) пачку за пачкой, пока не останется 0: каждая пачка укладывается в 60 с функции, продолжает
// с места, упавший дубль повторяет до 2 раз; голос — только выбранный в /admin/voice. В лог — только числа.
// Г2: после синтеза дубль фразы не по-русски проверяется (распознавание шагом transcribe), не прошёл — новый дубль, до
// 3 попыток; в Summary — по языкам: прошло / не прошло. VOICE_LANGS=kk,tr — только фразы этих языков.
// VOICE_MODE=check — только проверка готовых дублей (без синтеза); VOICE_PROD_LANGS=kk,tr — проверить дубли, которые
// играет прод на этих языках (хэши читаются из прод-базы, только чтение; проверка идёт на staging — там те же файлы).
//   VOICE_URL=https://… VOICE_TARGET=staging CRON_SECRET=… npx tsx scripts/voice-library-run.ts
import { appendFileSync } from "node:fs";
import type { CheckBatchResult, JobView, LangCheck } from "../lib/voice/library-job";

export interface DriveOptions {
  url: string;
  secret: string;
  target: "staging" | "prod";
  maxMinutes: number;
  /** Сколько дублей на фразу делает запуск: 1–3 (сначала первые у всех фраз) */
  takes?: number;
  /** Г2: только фразы этих языков (kk, ko, en, uk, tr) */
  langs?: string[];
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
  batch?: { synthesized: number; failed: number; limited?: number; ms: number; checked?: number; checkFailed?: number; retakes?: number };
  job?: JobView;
  check?: CheckBatchResult;
}

/** Ошибок сети / функции подряд, после которых сдаёмся (пачка могла не уложиться в 60 с — следующая продолжит с места) */
const MAX_ERRORS = 5;
const usd = (j: JobView) => (j.usd_usage ? `$${j.usd_usage.toFixed(4)}` : `≈ $${j.usd_estimate.toFixed(4)}`);

export const line = (j: JobView) =>
  `готово ${j.ready} из ${j.total} фраз${j.takes < 3 ? ` (по ${j.takes} дубл.)` : ""} · упало ${j.failed} · осталось ${j.remaining} · звучит ${j.playable} · ${usd(j)}`;

async function call(o: DriveOptions, d: DriveDeps, method: "GET" | "POST", query: string, payload: object = {}): Promise<{ status: number; body: Reply }> {
  const res = await d.fetch(`${o.url.replace(/\/+$/, "")}/api/voice/library${query}`, {
    method,
    headers: { authorization: `Bearer ${o.secret}`, "content-type": "application/json" },
    ...(method === "POST" ? { body: JSON.stringify(payload) } : {}),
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
      r = await call(o, d, "POST", `?by=workflow${start ? `&start=1${o.takes ? `&takes=${o.takes}` : ""}` : ""}${o.langs?.length ? `&langs=${o.langs.join(",")}` : ""}`);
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
      `${line(job)}${b ? ` · пачка: +${b.synthesized} дубл., падений ${b.failed}${b.limited ? `, лимит провайдера (429) — ждём минуту` : ""}${b.checked ? `, проверено ${b.checked} (не прошли ${b.checkFailed ?? 0}, повторов ${b.retakes ?? 0})` : ""}, ${(b.ms / 1000).toFixed(0)} с` : ""}${r.body.busy ? " · идёт другая пачка" : ""}`,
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
  return [
    `## voice-library · ${o.target} — ${r.ok ? "🟢 библиотека готова" : `🔴 ${r.reason}`}`,
    "",
    ...(rows.length ? ["| | |", "| --- | --- |", ...rows, ""] : []),
    ...checksMd(j?.checks),
  ].join("\n");
}

/** Г2: таблица автопроверки по языкам (играющий дубль фразы; дубли целиком — справа). */
export function checksMd(checks: Partial<Record<string, LangCheck>> | undefined): string[] {
  const langs = Object.entries(checks ?? {}).filter((e): e is [string, LangCheck] => Boolean(e[1]));
  if (!langs.length) return [];
  const out = [
    "### Автопроверка дублей (распознавание) — по языкам",
    "",
    "| Язык | Фраз | Прошли с 1-го раза | После повтора | Не прошли | Не проверено (распознавание недоступно) | Ждут проверки | Дублей ok / не прошли |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const [l, c] of langs) out.push(`| ${l} | ${c.phrases} | ${c.okFirst} | ${c.okRetry} | ${c.failed ? `**${c.failed}**` : 0} | ${c.unverified ?? 0} | ${c.pending} | ${c.takesOk} / ${c.takesFailed} |`);
  out.push("", "По фразе — играющий дубль (выбранный, без выбора — первый). Не прошедшие — /admin/voice, фильтр «не прошли проверку».", "");
  return out;
}

export interface CheckDriveOptions {
  url: string;
  secret: string;
  target: "staging" | "prod";
  maxMinutes: number;
  langs?: string[];
  /** Проверить эти дубли (хэши), иначе — библиотеку текущего голоса */
  hashes?: string[];
}

export interface CheckDriveResult {
  ok: boolean;
  reason: string | null;
  checked: number;
  byLang: CheckBatchResult["byLang"];
  failed: CheckBatchResult["failed"];
  unknown: number;
}

const CHUNK = 300;

/** Г2: только проверка — пачками по CHUNK хэшей (или по библиотеке), пока в выборе есть непроверенные. */
export async function driveCheck(o: CheckDriveOptions, d: DriveDeps): Promise<CheckDriveResult> {
  const deadline = d.now() + o.maxMinutes * 60_000;
  const first = await call(o as DriveOptions, d, "GET", "");
  const no = refusal(first.status, first.body, o as DriveOptions);
  const res: CheckDriveResult = { ok: false, reason: null, checked: 0, byLang: {}, failed: [], unknown: 0 };
  if (no) return { ...res, reason: no };
  if (first.body.env !== o.target) return { ...res, reason: `адрес отвечает базой «${first.body.env}», а просили «${o.target}»` };
  if (first.body.mode === "mock") return { ...res, reason: "на сайте ИИ в режиме заглушки (mock) — проверять нечем" };
  const chunks: (string[] | null)[] = o.hashes?.length ? Array.from({ length: Math.ceil(o.hashes.length / CHUNK) }, (_, i) => o.hashes!.slice(i * CHUNK, (i + 1) * CHUNK)) : [null];
  const q = `?mode=check${o.langs?.length ? `&langs=${o.langs.join(",")}` : ""}`;
  for (const [i, chunk] of chunks.entries()) {
    let idle = 0;
    let errors = 0;
    let down = 0;
    for (;;) {
      if (d.now() > deadline) return { ...res, reason: `не уложились в ${o.maxMinutes} мин — запустите ещё раз, продолжит с места` };
      let r: { status: number; body: Reply };
      try {
        r = await call(o as DriveOptions, d, "POST", q, chunk ? { hashes: chunk } : {});
      } catch (e) {
        r = { status: 0, body: { message: (e as Error).message } };
      }
      if (r.status !== 200 || !r.body.check) {
        const stop = refusal(r.status, r.body, o as DriveOptions);
        if (stop) return { ...res, reason: stop };
        if (++errors >= MAX_ERRORS) return { ...res, reason: `ручка не отвечает ${MAX_ERRORS} раз подряд` };
        await d.sleep(15_000);
        continue;
      }
      errors = 0;
      const c = r.body.check;
      res.checked += c.checked;
      d.log(`часть ${i + 1} из ${chunks.length}: проверено +${c.checked}, осталось ${c.left}`);
      idle = c.checked === 0 ? idle + 1 : 0;
      down = c.down ? down + 1 : 0;
      if (down >= 3) {
        res.byLang = c.byLang;
        return { ...res, reason: "распознавание недоступно (шаг transcribe: все модели маршрута отказали 3 раза подряд) — проверки не выполнены" };
      }
      if (c.down) await d.sleep(20_000);
      if (c.left === 0 || idle >= 2) {
        for (const [l, b] of Object.entries(c.byLang)) {
          if (!b) continue;
          const acc = (res.byLang[l as keyof typeof res.byLang] ??= { takes: 0, ok: 0, fail: 0, error: 0, unchecked: 0 });
          acc.takes += b.takes;
          acc.ok += b.ok;
          acc.fail += b.fail;
          acc.error += b.error;
          acc.unchecked += b.unchecked;
        }
        res.failed.push(...c.failed);
        res.unknown += c.unknown;
        break;
      }
    }
  }
  return { ...res, ok: true };
}

export function checkSummary(o: Pick<CheckDriveOptions, "target"> & { source: string }, r: CheckDriveResult): string {
  const out = [`## voice-library · проверка · ${o.target} — ${r.ok ? "🟢 проверено" : `🔴 ${r.reason}`}`, "", `Что проверяли: ${o.source}. Проверено этим запуском: ${r.checked}.`, ""];
  const langs = Object.entries(r.byLang).filter((e) => Boolean(e[1]));
  if (langs.length) {
    out.push("| Язык | Дублей | Прошли | Не прошли | Ошибка проверки | Не проверено |", "| --- | --- | --- | --- | --- | --- |");
    for (const [l, b] of langs) out.push(`| ${l} | ${b!.takes} | ${b!.ok} | ${b!.fail ? `**${b!.fail}**` : 0} | ${b!.error} | ${b!.unchecked} |`);
    out.push("");
  }
  if (r.unknown) out.push(`Пропущено (нет строки дубля или фразы в библиотеке кода): ${r.unknown}.`, "");
  if (r.failed.length) {
    out.push("Не прошли (первые):", "", "| Фраза | Язык | Дубль | Причина |", "| --- | --- | --- | --- |");
    for (const f of r.failed.slice(0, 40)) out.push(`| ${f.ref} | ${f.lang} | ${f.hash} | ${f.reason.replace(/\|/g, "/")} |`);
    out.push("");
  }
  return out.join("\n");
}

/** Г2: хэши дублей, которые играет прод на языках (только чтение прод-базы, как dry run voice-promote). */
async function prodHashes(langs: string[]): Promise<string[]> {
  const { createClient } = await import("@supabase/supabase-js");
  const { VoicePromoteDb } = await import("../lib/db/scripts/voice-promote");
  const { libraryTexts } = await import("../lib/voice/library-texts");
  const { parseChoice, specKey } = await import("../lib/voice/settings");
  const url = process.env.PROD_SB_URL ?? "";
  const key = process.env.PROD_SB_KEY ?? "";
  if (!url || !key) throw new Error("Нужны PROD_SB_URL и PROD_SB_KEY (только чтение)");
  const db = new VoicePromoteDb(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  const voice = await db.setting("voice");
  if (!voice) throw new Error("в проде голос не выбран");
  const keys = new Set(libraryTexts().filter((t) => t.lang && langs.includes(t.lang)).map((t) => t.key));
  const rows = (await db.library(specKey(parseChoice(voice)), " (прод, чтение)")).filter((r) => keys.has(r.text_key));
  const clips = await db.clipsOf(rows.flatMap((r) => r.takes));
  return [...clips.values()].filter((c) => c.status === "ready").map((c) => c.hash);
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
  const split = (v: string | undefined) => (v ?? "").split(/[\s,]+/).map((x) => x.trim().toLowerCase()).filter((x) => ["kk", "ko", "en", "uk", "tr"].includes(x));
  const langs = split(process.env.VOICE_LANGS);
  const maxMinutes = Math.max(1, Math.min(55, Number(process.env.VOICE_MAX_MINUTES) || 45));
  if (process.env.VOICE_MODE === "check") {
    const prodLangs = split(process.env.VOICE_PROD_LANGS);
    const hashes = prodLangs.length ? await prodHashes(prodLangs) : undefined;
    const source = prodLangs.length ? `дубли, которые играет прод (${prodLangs.join(", ")}): ${hashes!.length}` : `библиотека текущего голоса${langs.length ? ` (${langs.join(", ")})` : ""}`;
    const cr = await driveCheck({ url, secret, target, maxMinutes, ...(langs.length ? { langs } : {}), ...(hashes ? { hashes } : {}) }, { fetch, sleep: (ms) => new Promise((res) => setTimeout(res, ms)), log: (l) => console.log(l), now: Date.now });
    const cmd = checkSummary({ target, source }, cr);
    console.log(`\n${cmd}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${cmd}\n`);
    if (!cr.ok) {
      console.error(`::error::${cr.reason}`);
      process.exit(1);
    }
    return;
  }
  const o: DriveOptions = { url, secret, target, maxMinutes, takes: Math.max(1, Math.min(3, takes)), ...(langs.length ? { langs } : {}) };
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
