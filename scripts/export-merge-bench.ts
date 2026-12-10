// Замер склейки архива экспорта на STAGING (#1050, А3б). Запускает Данил; предел EXPORT_MAX_BYTES этим скриптом НЕ меняется и
// не предлагается — цифры нужны, чтобы решить, чему он равен.
//
// Что делает: кладёт в хранилище «части» архива (случайные байты, не семья: папка `_bench/<прогон>/` в бакете books, не шифруется)
// суммарно 100 / 200 / 400 МБ и склеивает их ТЕМ ЖЕ кодом, что задание family.export (lib/jobs/cabinet/export-chunked.ts):
//   · composeMerge — серверная склейка ObjectStore.compose (S3 UploadPartCopy). Supabase Storage её не имеет — будет «не умеет»;
//   · mergeStream  — склейка потоком (читает все части ещё раз и пишет архив) — путь Supabase и шифрования файлов семьи.
// Печатает таблицу: секунды, МБ/с, влезает ли в бюджет шага (по умолчанию 50 с — Vercel). Сам архив невалиден (в частях нет
// ZIP-записей) — важно только время. Всё записанное убирается в конце (и при ошибке).
//
// ВАЖНО про цифры: скрипт меряет канал «ваш компьютер ↔ хранилище», а не «функция Vercel ↔ хранилище». Для потока (читает и
// пишет через того, кто запущен) разница большая; как нижнюю оценку берите запуск из облака рядом с проектом, а точные цифры — из
// лога настоящего экспорта на staging с jobs_heavy: строка «[export] <семья>: склейка stream|compose, N МБ, X с» (её пишет
// задание). Запуск и порядок — docs/JOBS.md §8 «Замер склейки».
//
// Окружение (секреты не печатаем):
//   BENCH_CONFIRM_STAGING=1   — обязательно: вы подтверждаете, что ключи ниже — staging (скрипт пишет во временную папку и сам её убирает)
//   хранилище: по умолчанию Supabase — NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (staging, `.env.local` из `vercel env pull`);
//              STORAGE_DRIVER=s3 + S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY (S3_REGION, S3_BUCKET_PREFIX) — для замера compose
//   BENCH_SIZES_MB=100,200,400   BENCH_PART_MB=50 (размер одной части, как часть одного шага)   BENCH_BUDGET_MS=50000
//   BENCH_APPLY=1             — без него только план (ничего не пишется)
// Запуск: BENCH_CONFIRM_STAGING=1 BENCH_APPLY=1 npx tsx scripts/export-merge-bench.ts
import { randomBytes, randomUUID } from "node:crypto";
import { appendFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const MIB = 1024 * 1024;
const env = process.env;

function num(name: string, def: number): number {
  const v = Number(env[name] ?? "");
  return Number.isFinite(v) && v > 0 ? v : def;
}

async function main() {
  for (const f of [".env.local", ".env"]) {
    const p = path.join(process.cwd(), f);
    if (existsSync(p)) process.loadEnvFile(p);
  }
  // lib/jobs тянет файлы, помеченные server-only (условие react-server есть только в сборке Next) — в CLI глушим метку
  const req = createRequire(path.join(process.cwd(), "package.json"));
  const marker = req.resolve("server-only");
  req.cache[marker] = { id: marker, filename: marker, loaded: true, exports: {} } as NodeJS.Module;

  if (env.BENCH_CONFIRM_STAGING !== "1") throw new Error("Нужно BENCH_CONFIRM_STAGING=1: подтвердите, что ключи — staging (скрипт пишет в бакет books папку _bench/ и убирает её)");
  const sizes = (env.BENCH_SIZES_MB ?? "100,200,400").split(",").map((x) => Number(x.trim())).filter((x) => x > 0 && x <= 4096);
  const partMb = num("BENCH_PART_MB", 50);
  const budgetMs = num("BENCH_BUDGET_MS", 50_000);
  const apply = env.BENCH_APPLY === "1";

  const { S3ObjectStore } = await import("../lib/db/storage/s3");
  const { SupabaseObjectStore } = await import("../lib/db/storage/supabase");
  const { s3ConfigFromEnv, storageDriver } = await import("../lib/db/storage/index");
  const { composeMerge, mergeStream, partPath } = await import("../lib/jobs/cabinet/export-chunked");
  const { EXPORT_BUCKET, exportPath } = await import("../lib/jobs/cabinet/service");
  const { listTree } = await import("../lib/db/storage/types");
  type Store = import("../lib/db/storage/types").ObjectStore;

  let store: Store;
  if (storageDriver() === "s3") {
    const cfg = s3ConfigFromEnv();
    if (!cfg) throw new Error("STORAGE_DRIVER=s3: нужны S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY");
    store = new S3ObjectStore(cfg);
  } else {
    const url = env.NEXT_PUBLIC_SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY (staging)");
    const { createClient } = await import("@supabase/supabase-js");
    store = new SupabaseObjectStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
  }
  console.log(`хранилище: ${store.driver}; размеры, МБ: ${sizes.join(", ")}; часть ≈ ${partMb} МБ; бюджет шага ${budgetMs / 1000} с; ${apply ? "ЗАПИСЬ ВКЛЮЧЕНА" : "только план (BENCH_APPLY=1 — выполнить)"}`);
  if (!apply) return;

  const rows: string[] = [];
  const noise = randomBytes(MIB);
  const stream = (bytes: number) => {
    let left = bytes;
    return new ReadableStream<Uint8Array>({
      pull(c) {
        if (left <= 0) return c.close();
        const n = Math.min(left, MIB);
        c.enqueue(n === MIB ? noise : noise.subarray(0, n));
        left -= n;
      },
    });
  };
  const secs = (ms: number) => (ms / 1000).toFixed(1);

  for (const mb of sizes) {
    const fam = `_bench/${randomUUID().slice(0, 8)}`; // не uuid: файлы не шифруются, к семьям отношения нет
    const partSizes: number[] = [];
    for (let left = mb * MIB; left > 0; left -= partMb * MIB) partSizes.push(Math.min(left, partMb * MIB));
    try {
      const w0 = Date.now();
      for (const [i, size] of partSizes.entries()) await store.putStream(EXPORT_BUCKET, partPath(fam, i), stream(size), { contentType: "application/octet-stream" });
      const writeMs = Date.now() - w0;
      const m = { parts: partSizes, entries: partSizes.map((size, i) => ({ name: `bench/part-${i}`, part: i, offset: 0, size, crc: 0, dd: false, time: 0, date: 0x21 })) };
      const run = { now: Date.now, deadline: Date.now() + 3 * 3600_000, attempt: 1, maxBytes: 4096 * MIB, at: new Date() }; // срок «не поджимает»: меряем чистое время

      let composeCell = "не умеет (Supabase Storage / шифрование)";
      try {
        const t0 = Date.now();
        const c = await composeMerge({ files: store }, fam, m, run);
        const ms = Date.now() - t0;
        if (c) composeCell = `${secs(ms)} с (${(c.bytes / MIB / (ms / 1000)).toFixed(0)} МБ/с) — ${ms <= budgetMs ? "влезает" : "НЕ влезает"} в ${budgetMs / 1000} с`;
        await store.delete(EXPORT_BUCKET, [exportPath(fam)]);
      } catch (e) {
        composeCell = `ошибка: ${e instanceof Error ? e.message.slice(0, 80) : "сбой"}`;
        await store.delete(EXPORT_BUCKET, [exportPath(fam)]).catch(() => 0);
      }

      const s0 = Date.now();
      const s = await mergeStream({ files: store }, fam, m, run);
      const sms = Date.now() - s0;
      const streamCell = `${secs(sms)} с (${(s.bytes / MIB / (sms / 1000)).toFixed(0)} МБ/с) — ${sms <= budgetMs ? "влезает" : "НЕ влезает"} в ${budgetMs / 1000} с`;
      rows.push(`| ${mb} | ${partSizes.length} | ${secs(writeMs)} | ${streamCell} | ${composeCell} |`);
      console.log(rows.at(-1));
    } finally {
      const left = await listTree(store, EXPORT_BUCKET, fam, 4).catch(() => []);
      if (left.length) await store.delete(EXPORT_BUCKET, left.map((f) => f.path)).catch(() => 0);
    }
  }

  const md = [
    "### Склейка архива экспорта: замер (канал «где запущен скрипт» ↔ хранилище)",
    `Хранилище: \`${store.driver}\`, часть ≈ ${partMb} МБ, бюджет шага ${budgetMs / 1000} с. EXPORT_MAX_BYTES этим замером не менялся.`,
    "",
    "| Архив, МБ | Частей | Запись частей, с | Склейка потоком | Серверная склейка (compose) |",
    "| ---: | ---: | ---: | --- | --- |",
    ...rows,
    "",
    "Это канал вашего компьютера, а не функции Vercel: точные цифры — строки `[export] … склейка …` в логе настоящего экспорта на staging.",
  ].join("\n");
  console.log(`\n${md}`);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${md}\n`);
}

main().catch((e) => {
  console.error(`замер не удался: ${e instanceof Error ? e.message.slice(0, 300) : "ошибка"}`);
  process.exit(1);
});
