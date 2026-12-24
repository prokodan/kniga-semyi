// #578: workflow voice-library — генерация студийной библиотеки озвучки на сервере. Зовёт POST /api/voice/library
// (секрет таймеров CRON_SECRET) пачку за пачкой, пока не останется 0: каждая пачка укладывается в 60 с функции, продолжает
// с места, упавший дубль повторяет до 2 раз; голос — только выбранный в /admin/voice. В лог — только числа.
// Г2: после синтеза дубль фразы не по-русски проверяется (распознавание шагом transcribe), не прошёл — новый дубль, до
// 5 попыток; в Summary — по языкам: прошло / не прошло. VOICE_LANGS=kk,tr — только фразы этих языков.
// VOICE_REFS=-tr,tr:hardship-06 — только эти фразы (А5: озвучить новое, готовые дубли не трогать).
// VOICE_MODE=check — только проверка готовых дублей (без синтеза); VOICE_PROD_LANGS=kk,tr — проверить дубли, которые
// играет прод на этих языках (хэши читаются из прод-базы, только чтение; проверка идёт на staging — там те же файлы).
// Г4: после проверки дубль оценивается «звучит как носитель» (шаг voice_judge) — в Summary по языкам: средняя, ≤ 3.
// VOICE_MODE=judge — только оценка готовых дублей без оценки (без синтеза), по языкам VOICE_LANGS; VOICE_HASHES_FILE — файл
// репозитория со списком хэшей (по строке; # — комментарий) — калибровка, любой язык библиотеки, в том числе ru.
//   VOICE_URL=https://… VOICE_TARGET=staging CRON_SECRET=… npx tsx scripts/voice-library-run.ts
import { appendFileSync, readFileSync } from "node:fs";
import type { CheckBatchResult, JobView, JudgeBatchResult, JudgeWorst, LangCheck } from "../lib/voice/library-job";
import type { LangJudge } from "../lib/voice/judge";

export interface DriveOptions {
  url: string;
  secret: string;
  target: "staging" | "prod";
  maxMinutes: number;
  /** Сколько дублей на фразу делает запуск: 1–3 (сначала первые у всех фраз) */
  takes?: number;
  /** Г2: только фразы этих языков (kk, ko, en, uk, tr) */
  langs?: string[];
  /** А5: только эти фразы — ref целиком или хвост «-tr» (слой на всех языках); готовые дубли прочих фраз не трогаются */
  refs?: string[];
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
  batch?: { synthesized: number; failed: number; limited?: number; ms: number; checked?: number; checkFailed?: number; retakes?: number; judged?: number; judgeLow?: number };
  job?: JobView;
  check?: CheckBatchResult;
  judge?: JudgeBatchResult;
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
      r = await call(o, d, "POST", `?by=workflow${start ? `&start=1${o.takes ? `&takes=${o.takes}` : ""}` : ""}${o.langs?.length ? `&langs=${o.langs.join(",")}` : ""}${o.refs?.length ? `&refs=${encodeURIComponent(o.refs.join(","))}` : ""}`);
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
      `${line(job)}${b ? ` · пачка: +${b.synthesized} дубл., падений ${b.failed}${b.limited ? `, лимит провайдера (429) — ждём минуту` : ""}${b.checked ? `, проверено ${b.checked} (не прошли ${b.checkFailed ?? 0}, повторов ${b.retakes ?? 0})` : ""}${b.judged ? `, оценено ${b.judged} (≤ 3: ${b.judgeLow ?? 0})` : ""}, ${(b.ms / 1000).toFixed(0)} с` : ""}${r.body.busy ? " · идёт другая пачка" : ""}`,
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
    ...judgesMd(j?.judges),
  ].join("\n");
}

/** Г2: таблица автопроверки по языкам (играющий дубль фразы; дубли целиком — справа). */
export function checksMd(checks: Partial<Record<string, LangCheck>> | undefined): string[] {
  const langs = Object.entries(checks ?? {}).filter((e): e is [string, LangCheck] => Boolean(e[1]));
  if (!langs.length) return [];
  const out = [
    "### Автопроверка дублей (распознавание) — по языкам",
    "",
    "| Язык | Фраз | Прошли с 1-го раза | После повтора | Не прошли | На слух | Не проверено (распознавание недоступно) | Ждут проверки | Дублей ok / не прошли / на слух |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const [l, c] of langs) out.push(`| ${l} | ${c.phrases} | ${c.okFirst} | ${c.okRetry} | ${c.failed ? `**${c.failed}**` : 0} | ${c.listen ?? 0} | ${c.unverified ?? 0} | ${c.pending} | ${c.takesOk} / ${c.takesFailed} / ${c.takesListen ?? 0} |`);
  out.push("", "По фразе — играющий дубль (выбранный, без выбора — лучший). Не прошедшие — /admin/voice, фильтр «не прошли проверку»; «на слух» — не совпало только культурное слово или междометие, фильтр «проверить на слух».", "");
  return out;
}

const mean = (j: LangJudge) => (j.judged ? (j.sum / j.judged).toFixed(2) : "—");

/** Г4: таблица оценки «звучит как носитель» по языкам (готовые дубли запуска). */
export function judgesMd(judges: Partial<Record<string, LangJudge>> | undefined): string[] {
  const langs = Object.entries(judges ?? {}).filter((e): e is [string, LangJudge] => Boolean(e[1]));
  if (!langs.some(([, j]) => j.judged)) return [];
  const out = ["### Оценка «звучит как носитель» (шаг voice_judge) — по языкам", "", "| Язык | Дублей | Оценено | Средняя | ≤ 3 | Не оценено |", "| --- | --- | --- | --- | --- | --- |"];
  for (const [l, j] of langs) out.push(`| ${l} | ${j.takes} | ${j.judged} | ${mean(j)} | ${j.low ? `**${j.low}**` : 0} | ${j.unjudged + j.error} |`);
  out.push("", "Только подсказка: повтора синтеза по оценке нет. Худшие — /admin/voice, «худшие сверху» и фильтр «оценка ≤ 3»; не оценённые — mode judge.", "");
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
  /** [П3] Проверить на слух */
  listen?: NonNullable<CheckBatchResult["listen"]>;
  /** [П3] Норма высоты голоса диктора, Гц */
  norm?: number | null;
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
          acc.listen = (acc.listen ?? 0) + (b.listen ?? 0);
          acc.pitch = (acc.pitch ?? 0) + (b.pitch ?? 0);
          acc.breath = (acc.breath ?? 0) + (b.breath ?? 0);
        }
        res.failed.push(...c.failed);
        (res.listen ??= []).push(...(c.listen ?? []));
        res.norm = c.norm ?? res.norm ?? null;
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
    out.push("| Язык | Дублей | Прошли | Не прошли | из них тембр | На слух | Дыхание (брак и на слух) | Ошибка проверки | Не проверено |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const [l, b] of langs) out.push(`| ${l} | ${b!.takes} | ${b!.ok} | ${b!.fail ? `**${b!.fail}**` : 0} | ${b!.pitch ?? 0} | ${b!.listen ?? 0} | ${b!.breath ?? 0} | ${b!.error} | ${b!.unchecked} |`);
    out.push("");
  }
  if (r.norm) out.push(`Норма высоты голоса диктора: ${r.norm} Гц.`, "");
  if (r.unknown) out.push(`Пропущено (нет строки дубля или фразы в библиотеке кода): ${r.unknown}.`, "");
  if (r.failed.length) {
    out.push("Не прошли (первые):", "", "| Фраза | Язык | Дубль | Причина |", "| --- | --- | --- | --- |");
    for (const f of r.failed.slice(0, 40)) out.push(`| ${f.ref} | ${f.lang} | ${f.hash} | ${f.reason.replace(/\|/g, "/")} |`);
    out.push("");
  }
  if (r.listen?.length) {
    out.push("Проверить на слух (первые):", "", "| Фраза | Язык | Дубль | Почему |", "| --- | --- | --- | --- |");
    for (const f of r.listen.slice(0, 60)) out.push(`| ${f.ref} | ${f.lang} | ${f.hash} | ${f.reason.replace(/\|/g, "/")} |`);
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
  const split = (v: string | undefined) => (v ?? "").split(/[\s,]+/).map((x) => x.trim().toLowerCase()).filter((x) => ["ru", "kk", "ko", "en", "uk", "tr"].includes(x));
  // ru — только для mode check: русские дубли проверяются по звуку ([А4]); синтез и оценка — языки не по-русски, как раньше
  const langs = split(process.env.VOICE_LANGS).filter((l) => l !== "ru" || process.env.VOICE_MODE === "check");
  // А5: refs — только для синтеза; с проверкой и оценкой запуск останавливаем, чтобы они не прошли по всей библиотеке
  const refs = (process.env.VOICE_REFS ?? "").split(/[\s,]+/).filter(Boolean);
  if (refs.length && (process.env.VOICE_MODE === "check" || process.env.VOICE_MODE === "judge")) {
    console.error("::error::refs — только для mode generate");
    process.exit(1);
  }
  const maxMinutes = Math.max(1, Math.min(55, Number(process.env.VOICE_MAX_MINUTES) || 45));
  // список хэшей из файла репозитория — для judge и для check ([П3]: калибровка высоты голоса)
  const file = (process.env.VOICE_HASHES_FILE ?? "").trim();
  if (file && (file.includes("..") || file.startsWith("/"))) {
    console.error("::error::hashes_file — путь в репозитории, без .. и /");
    process.exit(1);
  }
  const fromFile = file ? readHashes(readFileSync(file, "utf8")) : undefined;
  if (process.env.VOICE_MODE === "judge") {
    const hashes = fromFile;
    const source = hashes ? `дубли из ${file}: ${hashes.length}` : `библиотека текущего голоса${langs.length ? ` (${langs.join(", ")})` : " (все языки не по-русски)"}`;
    const jr = await driveJudge({ url, secret, target, maxMinutes, ...(langs.length ? { langs } : {}), ...(hashes ? { hashes } : {}) }, { fetch, sleep: (ms) => new Promise((res) => setTimeout(res, ms)), log: (l) => console.log(l), now: Date.now });
    const jmd = judgeSummary({ target, source }, jr);
    console.log(`\n${jmd}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${jmd}\n`);
    if (!jr.ok) {
      console.error(`::error::${jr.reason}`);
      process.exit(1);
    }
    return;
  }
  if (process.env.VOICE_MODE === "check") {
    const prodLangs = split(process.env.VOICE_PROD_LANGS);
    const hashes = prodLangs.length ? await prodHashes(prodLangs) : fromFile;
    const source = prodLangs.length ? `дубли, которые играет прод (${prodLangs.join(", ")}): ${hashes!.length}` : hashes ? `дубли из ${file}: ${hashes.length}` : `библиотека текущего голоса${langs.length ? ` (${langs.join(", ")})` : ""}`;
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
  const o: DriveOptions = { url, secret, target, maxMinutes, takes: Math.max(1, Math.min(3, takes)), ...(langs.length ? { langs } : {}), ...(refs.length ? { refs } : {}) };
  const r = await drive(o, { fetch, sleep: (ms) => new Promise((res) => setTimeout(res, ms)), log: (l) => console.log(l), now: Date.now });
  const md = summary(o, r);
  console.log(`\n${md}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  if (!r.ok) {
    console.error(`::error::${r.reason}`);
    process.exit(1);
  }
}


// ---------------- Г4: только оценка «звучит как носитель» ----------------

export interface JudgeDriveOptions {
  url: string;
  secret: string;
  target: "staging" | "prod";
  maxMinutes: number;
  langs?: string[];
  /** Оценить эти дубли (калибровка), иначе — библиотеку текущего голоса */
  hashes?: string[];
  /** Худших на язык в отчёте */
  worstPerLang?: number;
}

export interface JudgeDriveResult {
  ok: boolean;
  reason: string | null;
  judged: number;
  byLang: Record<string, LangJudge>;
  worst: JudgeWorst[];
  unknown: number;
}

/** Г4: только оценка — пачками по CHUNK хэшей (или по библиотеке), пока в выборе есть не оценённые. */
export async function driveJudge(o: JudgeDriveOptions, d: DriveDeps): Promise<JudgeDriveResult> {
  const deadline = d.now() + o.maxMinutes * 60_000;
  const res: JudgeDriveResult = { ok: false, reason: null, judged: 0, byLang: {}, worst: [], unknown: 0 };
  const first = await call(o as DriveOptions, d, "GET", "");
  const no = refusal(first.status, first.body, o as DriveOptions);
  if (no) return { ...res, reason: no };
  if (first.body.env !== o.target) return { ...res, reason: `адрес отвечает базой «${first.body.env}», а просили «${o.target}»` };
  if (first.body.mode === "mock") return { ...res, reason: "на сайте ИИ в режиме заглушки (mock) — оценивать нечем" };
  const chunks: (string[] | null)[] = o.hashes?.length ? Array.from({ length: Math.ceil(o.hashes.length / CHUNK) }, (_, i) => o.hashes!.slice(i * CHUNK, (i + 1) * CHUNK)) : [null];
  const q = `?mode=judge${o.langs?.length ? `&langs=${o.langs.join(",")}` : ""}`;
  // худшие — по языку: просим с запасом и режем здесь
  const worstPerLang = o.worstPerLang ?? 20;
  const ask = Math.min(200, worstPerLang * Math.max(1, o.langs?.length || 6));
  for (const [i, chunk] of chunks.entries()) {
    let idle = 0;
    let errors = 0;
    let down = 0;
    for (;;) {
      if (d.now() > deadline) return { ...res, reason: `не уложились в ${o.maxMinutes} мин — запустите ещё раз, продолжит с места` };
      let r: { status: number; body: Reply };
      try {
        r = await call(o as DriveOptions, d, "POST", q, { ...(chunk ? { hashes: chunk } : {}), worst: ask });
      } catch (e) {
        r = { status: 0, body: { message: (e as Error).message } };
      }
      if (r.status !== 200 || !r.body.judge) {
        const stop = refusal(r.status, r.body, o as DriveOptions);
        if (stop) return { ...res, reason: stop };
        if (++errors >= MAX_ERRORS) return { ...res, reason: `ручка не отвечает ${MAX_ERRORS} раз подряд` };
        await d.sleep(15_000);
        continue;
      }
      errors = 0;
      const c = r.body.judge;
      res.judged += c.judged;
      d.log(`часть ${i + 1} из ${chunks.length}: оценено +${c.judged}, осталось ${c.left}${c.down ? ` · судья недоступен (${c.last_error ?? "—"})` : ""}`);
      // пачка без оценок из-за недоступности судьи — не «нечего оценивать»: её считает down, а не idle
      idle = c.judged === 0 && !c.down ? idle + 1 : 0;
      down = c.down ? down + 1 : 0;
      const finish = () => {
        for (const [l, b] of Object.entries(c.byLang)) {
          const acc = (res.byLang[l] ??= { takes: 0, judged: 0, sum: 0, low: 0, error: 0, unjudged: 0 });
          acc.takes += b.takes;
          acc.judged += b.judged;
          acc.sum += b.sum;
          acc.low += b.low;
          acc.error += b.error;
          acc.unjudged += b.unjudged;
        }
        res.worst.push(...c.worst);
        res.unknown += c.unknown;
      };
      if (down >= 3) {
        finish();
        return { ...res, reason: `судья недоступен (шаг voice_judge: все модели маршрута отказали 3 раза подряд: ${c.last_error ?? "—"}) — оценка не выполнена` };
      }
      if (c.down) await d.sleep(20_000);
      if (c.left === 0 || idle >= 2) {
        finish();
        break;
      }
    }
  }
  return { ...res, ok: true };
}

export function judgeSummary(o: Pick<JudgeDriveOptions, "target" | "worstPerLang"> & { source: string }, r: JudgeDriveResult): string {
  const out = [`## voice-library · оценка «звучит как носитель» · ${o.target} — ${r.ok ? "🟢 оценено" : `🔴 ${r.reason}`}`, "", `Что оценивали: ${o.source}. Оценено этим запуском: ${r.judged}.`, ""];
  const langs = Object.entries(r.byLang);
  if (langs.length) {
    out.push("| Язык | Дублей | Оценено | Средняя | ≤ 3 | Ошибка оценки | Не оценено |", "| --- | --- | --- | --- | --- | --- | --- |");
    for (const [l, b] of langs) out.push(`| ${l} | ${b.takes} | ${b.judged} | ${mean(b)} | ${b.low ? `**${b.low}**` : 0} | ${b.error} | ${b.unjudged} |`);
    out.push("");
  }
  if (r.unknown) out.push(`Пропущено (нет строки дубля, не готов или не фраза библиотеки): ${r.unknown}.`, "");
  const n = o.worstPerLang ?? 20;
  for (const [l] of langs) {
    const w = r.worst.filter((x) => x.lang === l).sort((a, b) => a.native - b.native).slice(0, n);
    if (!w.length) continue;
    out.push(`### ${l}: ${w.length} худших`, "", "| Фраза | Текст | Оценка | Проблемы | Дубль |", "| --- | --- | --- | --- | --- |");
    for (const x of w) out.push(`| ${x.ref} | ${x.text.replace(/\|/g, "/")} | ${x.native} | ${[x.issues.join(", "), x.notes].filter(Boolean).join(" — ").replace(/\|/g, "/") || "—"} | ${x.hash} |`);
    out.push("");
  }
  return out.join("\n");
}

/** Г4: хэши из файла репозитория (по строке; пустые и # — пропуск). */
export function readHashes(text: string): string[] {
  return [...new Set(text.split(/\r?\n/).map((l) => l.replace(/#.*$/, "").trim().toLowerCase()).filter((l) => /^[0-9a-f]{64}$/.test(l)))];
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/voice-library-run.ts")) void main();
