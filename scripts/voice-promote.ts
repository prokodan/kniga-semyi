// #578: workflow voice-promote — перенос озвучки staging → прод без новой генерации. Что Данил выбрал на слух на
// staging, играет в проде байт в байт: голос и стиль (voice_settings.voice), строки библиотеки этого голоса с теми же
// дублями и выбором (voice_library), строки дублей (voice_clips) и их MP3 из бакета voice-public — по хэшу, тем же путём.
// По умолчанию dry run (только отчёт). PROMOTE_APPLY=1 — записать: файлы → дубли → библиотека → голос (голос последним:
// прод не переключится на голос, для которого библиотека ещё не лежит). Повторный запуск безопасен (всё — upsert).
// Ничего не удаляет ни в staging, ни в проде. В лог — числа и имена фраз (ref), без ключей и без текстов.
//   STG_SB_URL STG_SB_KEY PROD_SB_URL PROD_SB_KEY [PROMOTE_APPLY=1] [PROMOTE_PARTIAL=1] npx tsx scripts/voice-promote.ts
import { createHash } from "node:crypto";
import { appendFileSync, writeFileSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getBytes } from "../lib/db/storage/types";
import { SupabaseObjectStore } from "../lib/db/storage/supabase";
import { AUDIO_VERSION } from "../lib/voice/audio";
import { libraryTexts } from "../lib/voice/library-texts";
import type { ClipRow, LibraryRow } from "../lib/voice/store";
import { planPromote, playingHash, prodClip, prodRow, reportMd, type FileCheck, type PromotePlan } from "./voice-promote.plan";

const BUCKET = "voice-public"; // lib/db → BUCKETS.voicePublic (там server-only)
const CACHE_SEC = "31536000"; // lib/voice/store.ts → AUDIO_CACHE_SEC: файл живёт под хэшем, кэш — год

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const client = (url: string, key: string) => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function setting(db: SupabaseClient, key: string): Promise<unknown> {
  const { data, error } = await db.from("voice_settings").select("value").eq("key", key).maybeSingle();
  if (error) throw new Error(`voice_settings: ${error.message}`);
  return (data?.value as unknown) ?? null;
}

async function clipsOf(db: SupabaseClient, hashes: readonly string[]): Promise<Map<string, ClipRow>> {
  const out = new Map<string, ClipRow>();
  const list = [...new Set(hashes)];
  for (let i = 0; i < list.length; i += 50) {
    const { data, error } = await db.from("voice_clips").select("*").in("hash", list.slice(i, i + 50));
    if (error) throw new Error(`voice_clips: ${error.message}`);
    for (const r of (data ?? []) as ClipRow[]) out.set(r.hash, r);
  }
  return out;
}

async function download(db: SupabaseClient, path: string): Promise<Buffer | null> {
  // два проекта Supabase (staging → прод): адаптер Supabase явно, а не по STORAGE_DRIVER
  const file = await getBytes(new SupabaseObjectStore(db), BUCKET, path).catch(() => null);
  return file ? Buffer.from(file.bytes) : null;
}

async function pool<T>(items: readonly T[], size: number, fn: (x: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]!);
    }),
  );
}

async function main() {
  const need = (n: string) => process.env[n] || (console.error(`::error::Нужен ${n}`), process.exit(1));
  const stg = client(need("STG_SB_URL"), need("STG_SB_KEY"));
  const prod = client(need("PROD_SB_URL"), need("PROD_SB_KEY"));
  if (process.env.STG_SB_URL === process.env.PROD_SB_URL) throw new Error("staging и прод — один и тот же адрес базы");
  const apply = process.env.PROMOTE_APPLY === "1";
  const partial = process.env.PROMOTE_PARTIAL === "1";

  // 1. что выбрано в staging
  const stagingVoice = await setting(stg, "voice");
  const prodVoice = await setting(prod, "voice");
  const texts = libraryTexts().map((t) => ({ key: t.key, kind: t.kind, ref: t.ref }));
  const first = planPromote({ stagingVoice, prodVoice, texts, rows: [], clips: new Map(), audioVersion: AUDIO_VERSION });
  const lib = await stg.from("voice_library").select("*").eq("spec_key", first.specKey);
  if (lib.error) throw new Error(`voice_library (staging): ${lib.error.message}`);
  const rows = (lib.data ?? []) as LibraryRow[];
  const clips = await clipsOf(stg, rows.flatMap((r) => r.takes));
  const plan: PromotePlan = planPromote({ stagingVoice, prodVoice, texts, rows, clips, audioVersion: AUDIO_VERSION });
  console.log(`staging: голос ${plan.choice.voice} · ${plan.choice.model}; фраз к переносу ${plan.rows.length} из ${texts.length}; дублей ${plan.files.length}`);

  let error: string | null = null;
  if (plan.noChoice) error = "в staging голос не выбран";
  else if (!plan.rows.length) error = "в staging нет готовой библиотеки для выбранного голоса";
  else if (apply && plan.missing.length && !partial) error = `в staging не готово ${plan.missing.length} фраз — догенерируйте (voice-library) или запустите с partial`;

  // 2. файлы: staging → память → сверка с продом (и запись при apply)
  const check: FileCheck = { same: 0, differ: 0, absent: 0, bytes: 0 };
  const stagingSha = new Map<string, string>();
  const broken: string[] = [];
  if (!plan.noChoice) {
    await pool(plan.files, 6, async (f) => {
      const src = await download(stg, f.path);
      if (!src || (f.bytes !== null && src.length !== f.bytes)) {
        broken.push(f.hash.slice(0, 8));
        return;
      }
      const h = sha(src);
      stagingSha.set(f.hash, h);
      check.bytes += src.length;
      const dst = await download(prod, f.path);
      if (!dst) check.absent++;
      else if (sha(dst) === h) check.same++;
      else check.differ++;
      if (!apply || error || (dst && sha(dst) === h)) return;
      await new SupabaseObjectStore(prod).put(BUCKET, f.path, src, { contentType: "audio/mpeg", upsert: true, cacheControl: CACHE_SEC }).catch((e: unknown) => {
        throw new Error(`запись файла ${f.hash.slice(0, 8)}: ${e instanceof Error ? e.message : String(e)}`);
      });
    });
    if (broken.length) error ??= `файлы staging не скачались или не того размера: ${broken.length} (${broken.slice(0, 5).join(", ")})`;
  }

  // 3. строки (только apply и только без ошибок): дубли → библиотека → голос
  let verified: { ok: number; total: number } | null = null;
  if (apply && !error) {
    const now = new Date().toISOString();
    const clipRows = plan.clips.map((c) => prodClip(c, now));
    for (let i = 0; i < clipRows.length; i += 100) {
      const r = await prod.from("voice_clips").upsert(clipRows.slice(i, i + 100), { onConflict: "hash" });
      if (r.error) throw new Error(`voice_clips (прод): ${r.error.message}`);
    }
    const libRows = plan.rows.map((r) => prodRow(r, now));
    for (let i = 0; i < libRows.length; i += 100) {
      const r = await prod.from("voice_library").upsert(libRows.slice(i, i + 100), { onConflict: "text_key,spec_key" });
      if (r.error) throw new Error(`voice_library (прод): ${r.error.message}`);
    }
    const set = await prod.from("voice_settings").upsert({ key: "voice", value: plan.choice, updated_at: now }, { onConflict: "key" });
    if (set.error) throw new Error(`voice_settings (прод): ${set.error.message}`);

    // 4. проверка: прод читает то же, что играет staging, — строка → играющий дубль → файл байт в байт
    const back = await prod.from("voice_library").select("*").eq("spec_key", plan.specKey);
    if (back.error) throw new Error(`voice_library (прод, проверка): ${back.error.message}`);
    const prodRows = new Map(((back.data ?? []) as LibraryRow[]).map((r) => [r.text_key, r]));
    const prodClips = await clipsOf(prod, plan.rows.map((r) => playingHash(r)!).filter(Boolean));
    let ok = 0;
    await pool(plan.rows, 6, async (r) => {
      const h = playingHash(r)!;
      const pr = prodRows.get(r.text_key);
      const pc = prodClips.get(h);
      if (!pr || playingHash(pr) !== h || pc?.status !== "ready" || !pc.path || !pc.public) return;
      const file = await download(prod, pc.path);
      if (file && sha(file) === stagingSha.get(h)) ok++;
    });
    verified = { ok, total: plan.rows.length };
    if (ok !== plan.rows.length) error = `после записи совпало ${ok} из ${plan.rows.length} — проверьте лог и запустите ещё раз`;
  }

  const md = reportMd(plan, { apply: apply && !error, files: plan.noChoice ? null : check, verified, error });
  console.log(`\n${md}`);
  writeFileSync("voice-promote.md", md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  if (error) {
    console.error(`::error::${error}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(`::error::${(e as Error).message}`);
  process.exit(1);
});
