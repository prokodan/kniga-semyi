// А1в (Z6): бэкфилл старых записей ai_cache — картинки base64 из jsonb в хранилище, срок для тех, у кого его нет.
//   1) illustrate с base64 в output → файл illustrations/_shared/cache/<хэш>.<ext> (семья старых записей неизвестна),
//      в строке остаётся {"mimeType", "_file": {bucket, path, mimeType}} и срок;
//   2) остальные записи без срока и без семьи (кроме общих шагов — SHARED_STEPS) → expires_at = сейчас + CACHE_TTL_DAYS.
// family_id для старых записей восстановить нельзя: хэш входа ничего не говорит о семье. Через 30 дней они уйдут сами
// (очистка в cron-тике). Новые записи семья и срок получают сразу при записи (lib/ai/store.ts).
// Dry run по умолчанию: только числа. apply = BACKFILL_APPLY=1. Запуск: Actions → ai-cache-backfill (target, apply).
// Порядок безопасный для повтора: файл заливается и проверяется ДО замены строки; строка со ссылкой повторно не трогается.
// Размер базы до / после — через public.bot_limits() (pg_database_size). Место на диске возвращается после VACUUM
// (autovacuum сам, либо VACUUM FULL ai_cache вручную — см. заметки PR). В отчёт — только числа, без текстов и путей.
import { appendFileSync, writeFileSync } from "node:fs";
import { backfillExpiry, fileMove, fmtBytes, SHARED_STEPS } from "./ai-cache-backfill.plan";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const APPLY = process.env.BACKFILL_APPLY === "1";
const TARGET = process.env.BACKFILL_TARGET === "prod" ? "prod" : "staging";
const PAGE = 3; // картинки по ≈ 1,7 МБ base64 — по три за запрос
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };

async function http(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${url.replace(SB, "").split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 120)}`);
  return res;
}
const rest = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const res = await http(`${SB}/rest/v1/${path}`, init);
  return (res.status === 204 ? null : await res.json()) as T;
};
async function count(filter: string): Promise<number> {
  const res = await http(`${SB}/rest/v1/ai_cache?select=input_hash&${filter}`, { method: "HEAD", headers: { Prefer: "count=exact", Range: "0-0" } });
  const total = res.headers.get("content-range")?.split("/")[1];
  return total && total !== "*" ? Number(total) : 0;
}
/** Размеры из public.bot_limits(): база и ai_cache нет (только общий размер базы и хранилища). */
async function limits(): Promise<{ db: number; bucketsBytes: number } | null> {
  try {
    const l = await rest<{ db_bytes: number; storage_bytes: number }>("rpc/bot_limits", { method: "POST", body: "{}" });
    return { db: Number(l.db_bytes), bucketsBytes: Number(l.storage_bytes) };
  } catch {
    return null;
  }
}
async function upload(path: string, bytes: Buffer, mimeType: string): Promise<void> {
  await http(`${SB}/storage/v1/object/illustrations/${path}`, { method: "POST", body: new Uint8Array(bytes), headers: { "content-type": mimeType, "x-upsert": "true" } });
}
/** Файл на месте и нужного размера — только после этого строку можно менять. */
async function stored(path: string, size: number): Promise<boolean> {
  const res = await fetch(`${SB}/storage/v1/object/info/illustrations/${path}`, { headers: H });
  if (!res.ok) return false;
  const info = (await res.json()) as { size?: number; metadata?: { size?: number } };
  return Number(info.size ?? info.metadata?.size) === size;
}

async function main() {
  if (!SB || !KEY) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  const out: string[] = [];
  const log = (l = "") => {
    out.push(l);
    console.log(l);
  };
  const flush = () => {
    const md = out.join("\n") + "\n";
    writeFileSync("ai-cache-backfill.md", md);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  };
  const now = new Date();
  const expiry = backfillExpiry(now);
  const shared = `(${SHARED_STEPS.join(",")})`;

  log(`### ai-cache-backfill · база **${TARGET}** · ${APPLY ? "🔴 ЗАПИСЬ (apply)" : "dry run — ничего не меняется"} · ${now.toISOString()}`);
  log("");
  // Если миграции А1в ещё нет (нет колонок) — понятный отказ, а не 400 посреди работы
  try {
    await count("expires_at=is.null");
  } catch (e) {
    log(`**Отказ:** у ai_cache нет колонок family_id / expires_at — сначала применить миграцию 20261209100000 (workflow migrate). ${(e as Error).message.slice(0, 100)}`);
    flush();
    process.exit(1);
  }

  const before = await limits();
  const total = await count("");
  const images = await count("step=eq.illustrate&output->>imageBase64=not.is.null");
  const noExpiry = await count(`expires_at=is.null&family_id=is.null&step=not.in.${shared}`);
  log(`Записей в ai_cache: ${total}; с картинкой base64 в базе: ${images}; без срока и без семьи (получат срок ${expiry.toISOString().slice(0, 10)}): ${noExpiry}.`);
  if (before) log(`Размер базы до: **${fmtBytes(before.db)}**, хранилище: ${fmtBytes(before.bucketsBytes)}.`);
  else log("Размер базы: public.bot_limits() недоступна (миграция P1c не применена) — не показываем.");

  if (!APPLY) {
    log("\nDry run: ничего не изменено. Чтобы применить — тот же запуск с `apply = true`.");
    flush();
    return;
  }

  // 1) картинки → хранилище. Берём по PAGE строк, у которых ещё есть base64: обработанные выпадают из выборки сами.
  let moved = 0;
  let movedBytes = 0;
  let failed = 0;
  for (let guard = 0; guard < 10_000; guard++) {
    const rows = await rest<{ input_hash: string; step: string; output: unknown }[]>(
      `ai_cache?select=input_hash,step,output&step=eq.illustrate&output->>imageBase64=not.is.null&order=input_hash&limit=${PAGE}&offset=${failed}`,
    );
    if (rows.length === 0) break;
    for (const r of rows) {
      const m = fileMove(r.input_hash, r.step, r.output);
      if (!m) {
        failed++;
        continue;
      }
      try {
        await upload(m.path, m.bytes, m.mimeType);
        if (!(await stored(m.path, m.bytes.length))) throw new Error("файл не подтвердился после загрузки");
        // срок — сразу: после бэкфилла картинка живёт CACHE_TTL_DAYS, как любой старый ответ
        await rest(`ai_cache?input_hash=eq.${r.input_hash}`, { method: "PATCH", body: JSON.stringify({ output: m.output, expires_at: expiry.toISOString() }), headers: { Prefer: "return=minimal" } });
        moved++;
        movedBytes += m.bytes.length;
      } catch (e) {
        failed++;
        log(`- ⚠️ \`${r.input_hash.slice(0, 8)}\` не вынесено: ${(e as Error).message.slice(0, 120)}`);
      }
    }
  }
  log(`\nКартинки: вынесено в хранилище **${moved}** (${fmtBytes(movedBytes)}), не вышло ${failed}.`);

  // 2) срок остальным старым записям
  const done = await rest<{ input_hash: string }[]>(`ai_cache?expires_at=is.null&family_id=is.null&step=not.in.${shared}&select=input_hash`, {
    method: "PATCH",
    body: JSON.stringify({ expires_at: expiry.toISOString() }),
    headers: { Prefer: "return=representation" },
  });
  log(`Срок ${expiry.toISOString().slice(0, 10)} поставлен записям: **${done.length}** (старые записи без семьи; общие шаги — бессрочно).`);

  const after = await limits();
  if (before && after) log(`\nРазмер базы: ${fmtBytes(before.db)} → **${fmtBytes(after.db)}** (хранилище ${fmtBytes(before.bucketsBytes)} → ${fmtBytes(after.bucketsBytes)}). Место возвращается после VACUUM: если число не упало — выполнить \`vacuum full public.ai_cache;\`.`);
  flush();
  if (failed) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
