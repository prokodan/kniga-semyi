// #420: «золотые» файлы демо прод → staging перед seed-fixture target=staging.
//   audio/_demo/**          — голоса глав демо Ким (загружены в /admin прода с согласием) → на staging QR играет голос,
//                             а не «аудиозапись скоро будет здесь»;
//   illustrations/_demo/**  — картинки сказки демо (иначе на staging — запасные SVG).
// Только копирует в бакеты staging (прод читается, не меняется); файлы staging, которых нет в проде, не трогает;
// тот же размер и staging не старше прода — пропуск (повторный запуск ничего не качает).
//   PROD_SB_URL / PROD_SB_KEY → STG_SB_URL / STG_SB_KEY (service-ключи; в Actions → seed-fixture).
//   npx tsx scripts/demo-assets-sync.ts [--dry]
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SupabaseObjectStore } from "../lib/db/storage/supabase";
import { getBytes } from "../lib/db/storage/types";

export const DEMO_ASSET_FOLDERS = [
  { bucket: "audio", prefix: "_demo" },
  { bucket: "illustrations", prefix: "_demo" },
] as const;

export interface AssetFile {
  path: string;
  size: number | null;
  updatedAt: string | null;
  mime: string | null;
}

/** Что копировать: нет в staging, другой размер или в проде новее (перезалили голос в /admin). */
export function planCopy(source: readonly AssetFile[], target: readonly AssetFile[]): { copy: AssetFile[]; same: AssetFile[] } {
  const have = new Map(target.map((f) => [f.path, f]));
  const copy: AssetFile[] = [];
  const same: AssetFile[] = [];
  for (const f of source) {
    const t = have.get(f.path);
    const newer = f.updatedAt && t?.updatedAt ? Date.parse(f.updatedAt) > Date.parse(t.updatedAt) : false;
    if (!t || t.size !== f.size || newer) copy.push(f);
    else same.push(f);
  }
  return { copy, same };
}

/** Один и тот же проект Supabase (по хосту) — копировать нельзя. */
export function sameProject(a: string, b: string): boolean {
  try {
    return new URL(a).host.toLowerCase() === new URL(b).host.toLowerCase();
  } catch {
    return a.trim() === b.trim();
  }
}

async function listTree(db: SupabaseClient, bucket: string, prefix: string, depth = 0): Promise<AssetFile[]> {
  if (depth > 3) return [];
  const data = await new SupabaseObjectStore(db).list(bucket, prefix, { limit: 1000 }).catch((e: unknown) => {
    throw new Error(`${bucket}/${prefix}: ${e instanceof Error ? e.message : String(e)}`);
  });
  const out: AssetFile[] = [];
  for (const e of data) {
    const path = `${prefix}/${e.name}`;
    if (e.isFolder) out.push(...(await listTree(db, bucket, path, depth + 1)));
    else out.push({ path, size: e.size, updatedAt: e.updatedAt, mime: e.contentType });
  }
  return out;
}

async function main() {
  const dry = process.argv.includes("--dry");
  const env = (k: string) => process.env[k]?.trim() ?? "";
  const [srcUrl, srcKey, dstUrl, dstKey] = ["PROD_SB_URL", "PROD_SB_KEY", "STG_SB_URL", "STG_SB_KEY"].map(env);
  if (!srcUrl || !srcKey || !dstUrl || !dstKey) {
    throw new Error("нужны PROD_SB_URL, PROD_SB_KEY, STG_SB_URL, STG_SB_KEY (секреты прода и staging)");
  }
  if (sameProject(srcUrl, dstUrl)) throw new Error("прод и staging — один проект Supabase: копировать некуда");
  const opts = { auth: { persistSession: false, autoRefreshToken: false } };
  const src = createClient(srcUrl, srcKey, opts);
  const dst = createClient(dstUrl, dstKey, opts);

  let copied = 0;
  let bytes = 0;
  const lines: string[] = [];
  for (const { bucket, prefix } of DEMO_ASSET_FOLDERS) {
    const source = await listTree(src, bucket, prefix);
    const target = await listTree(dst, bucket, prefix);
    const { copy, same } = planCopy(source, target);
    lines.push(`${bucket}/${prefix}: в проде ${source.length}, на staging уже ${same.length}, копировать ${copy.length}`);
    for (const f of copy) {
      if (dry) {
        lines.push(`  · ${bucket}/${f.path} (${f.size ?? "?"} Б) — dry run`);
        continue;
      }
      // прод и staging — два проекта Supabase: адаптер Supabase явно, а не по STORAGE_DRIVER
      const file = await getBytes(new SupabaseObjectStore(src), bucket, f.path).catch((e: unknown) => {
        throw new Error(`скачать ${bucket}/${f.path}: ${e instanceof Error ? e.message : String(e)}`);
      });
      if (!file) throw new Error(`скачать ${bucket}/${f.path}: пусто`);
      const body = Buffer.from(file.bytes);
      await new SupabaseObjectStore(dst).put(bucket, f.path, body, { contentType: f.mime ?? (file.contentType || "application/octet-stream"), upsert: true }).catch((e: unknown) => {
        throw new Error(`загрузить ${bucket}/${f.path} в staging: ${e instanceof Error ? e.message : String(e)}`);
      });
      copied++;
      bytes += body.length;
      lines.push(`  ✓ ${bucket}/${f.path} (${body.length} Б)`);
    }
  }
  lines.push(dry ? "dry run — ничего не скопировано" : `скопировано файлов: ${copied}, ${(bytes / 1024 / 1024).toFixed(1)} МБ`);
  console.log(lines.join("\n"));
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) {
    const { appendFileSync } = await import("node:fs");
    appendFileSync(summary, `### Файлы демо прод → staging (#420)\n\n\`\`\`\n${lines.join("\n")}\n\`\`\`\n`);
  }
}

if (process.argv[1]?.endsWith("demo-assets-sync.ts")) {
  main().catch((e) => {
    console.error(`✗ ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  });
}
