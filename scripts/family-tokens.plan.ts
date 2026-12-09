// А1б: чистая часть переноса ссылок семей в family_tokens (scripts/family-tokens.ts) — без сети и базы, тесты —
// scripts/family-tokens.test.ts и сторож supabase/family-tokens.test.ts (на фикстуре в PGlite).
//   шаг «hash»  — для каждой семьи с открытым families.access_token: HMAC(TOKEN_PEPPER, токен) → family_tokens (kind family),
//                 если такого хэша ещё нет. Только добавляет; повтор безопасен.
//   шаг «null»  — families.access_token := null, ТОЛЬКО если у семьи есть действующая (не отозванная) строка с хэшем
//                 именно этого токена. Остальные — в отчёт «сначала шаг hash». confirm ровно «ОБНУЛИТЬ ТОКЕНЫ <N>».
// Перед записью скрипт сверяет отпечаток перца с /api/health сайта цели: другой перец = все ссылки закроются после обнуления.
import { hashToken, pepperFingerprint } from "@/lib/db/token-core";

export type Step = "hash" | "null";

export interface FamilyTokenRow {
  id: string;
  access_token: string | null;
}

export interface HashRow {
  family_id: string;
  token_hash: string;
  revoked_at: string | null;
}

export interface HashPlan {
  /** Семей с открытым токеном */
  withToken: number;
  /** Хэш уже есть (повторный запуск, семья уже открывалась по новой схеме) */
  already: number;
  /** Хэш этого токена записан за ДРУГОЙ семьёй или отозван — не трогаем, разбирать руками */
  conflicts: string[];
  inserts: { family_id: string; token_hash: string; kind: "family" }[];
}

export function planHashes(families: FamilyTokenRow[], hashes: HashRow[], pepper: string): HashPlan {
  const byHash = new Map(hashes.map((h) => [h.token_hash, h]));
  const plan: HashPlan = { withToken: 0, already: 0, conflicts: [], inserts: [] };
  const seen = new Set<string>();
  for (const f of families) {
    if (!f.access_token) continue;
    plan.withToken++;
    const token_hash = hashToken(f.access_token, pepper);
    const row = byHash.get(token_hash);
    if (row) {
      if (row.family_id === f.id && !row.revoked_at) plan.already++;
      else plan.conflicts.push(f.id);
      continue;
    }
    if (seen.has(token_hash)) continue;
    seen.add(token_hash);
    plan.inserts.push({ family_id: f.id, token_hash, kind: "family" });
  }
  return plan;
}

export interface NullPlan {
  withToken: number;
  /** id семей, у которых можно обнулить открытый токен */
  ready: string[];
  /** id семей без действующего хэша своего токена — сначала шаг hash */
  notMigrated: string[];
}

export function planNull(families: FamilyTokenRow[], hashes: HashRow[], pepper: string): NullPlan {
  const active = new Set(hashes.filter((h) => !h.revoked_at).map((h) => `${h.family_id}|${h.token_hash}`));
  const plan: NullPlan = { withToken: 0, ready: [], notMigrated: [] };
  for (const f of families) {
    if (!f.access_token) continue;
    plan.withToken++;
    if (active.has(`${f.id}|${hashToken(f.access_token, pepper)}`)) plan.ready.push(f.id);
    else plan.notMigrated.push(f.id);
  }
  return plan;
}

export function nullConfirmPhrase(n: number): string {
  return `ОБНУЛИТЬ ТОКЕНЫ ${n}`;
}

/** confirm для шага null: ровно «ОБНУЛИТЬ ТОКЕНЫ <N>» (пробелы по краям и регистр не важны). */
export function checkNullConfirm(confirm: string, n: number): { ok: true } | { ok: false; reason: string } {
  if (n === 0) return { ok: false, reason: "обнулять нечего" };
  const want = nullConfirmPhrase(n);
  return confirm.trim().replace(/\s+/g, " ").toUpperCase() === want ? { ok: true } : { ok: false, reason: `confirm должен быть ровно «${want}»` };
}

export type SiteCheck = { ok: true } | { ok: false; reason: string };

/** Сверка с /api/health сайта цели: тот же перец, таблица на месте. Ответ health — как есть (unknown). */
export function checkSite(health: unknown, pepper: string): SiteCheck {
  const tokens = (health as { tokens?: { pepper_fingerprint?: unknown; table?: unknown } } | null)?.tokens;
  if (!tokens) return { ok: false, reason: "сайт не отдаёт tokens в /api/health — выложена версия без А1б?" };
  if (tokens.table !== "ok") return { ok: false, reason: `таблица family_tokens на сайте: ${String(tokens.table)} — сначала workflow migrate` };
  if (typeof tokens.pepper_fingerprint !== "string") return { ok: false, reason: "на сайте не задан TOKEN_PEPPER (Vercel Env) — переносить рано" };
  if (tokens.pepper_fingerprint !== pepperFingerprint(pepper)) {
    return { ok: false, reason: "TOKEN_PEPPER в GitHub не совпадает с Vercel этого окружения — хэши не подойдут, перенос остановлен" };
  }
  return { ok: true };
}

/** Короткие id для отчёта (без токенов и имён). */
export function shortIds(ids: string[], limit = 20): string {
  if (ids.length === 0) return "—";
  const head = ids.slice(0, limit).map((id) => id.slice(0, 8));
  return ids.length > limit ? `${head.join(", ")} … и ещё ${ids.length - limit}` : head.join(", ");
}
