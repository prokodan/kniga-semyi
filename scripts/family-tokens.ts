// А1б: перенос ссылок семей в family_tokens (ADR 0002 §6) — workflow family-tokens, по образцу delete-families.
//   FT_STEP=hash — хэши открытых токенов → family_tokens (только добавляет; повтор безопасен);
//   FT_STEP=null — families.access_token := null у семей, где есть действующий хэш ИМЕННО их токена;
//                  нужен FT_CONFIRM ровно «ОБНУЛИТЬ ТОКЕНЫ <N>», N — число семей в плане.
// По умолчанию dry run (FT_APPLY != 1): только план. Перед записью — сверка отпечатка TOKEN_PEPPER с /api/health сайта цели
// (SITE_URL): другой перец — отказ без изменений. Колонку не удаляем (миграции только добавляют).
// В отчёт (Summary, family-tokens-plan.md) — только числа и короткие id: без токенов, хэшей, имён.
// Порядок для прода: TOKEN_PEPPER в Vercel → выкладка → hash (dry run → apply) → проверка ссылок → null (dry run → apply).
import { appendFileSync, writeFileSync } from "node:fs";
import { parsePepper, pepperFingerprint } from "@/lib/db/token-core";
import { checkNullConfirm, checkSite, nullConfirmPhrase, planHashes, planNull, shortIds, type FamilyTokenRow, type HashRow, type Step } from "./family-tokens.plan";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SITE = (process.env.SITE_URL ?? "").replace(/\/+$/, "");
const TARGET = process.env.FT_TARGET === "prod" ? "prod" : "staging";
const STEP: Step = process.env.FT_STEP === "null" ? "null" : "hash";
const APPLY = process.env.FT_APPLY === "1";
const CONFIRM = process.env.FT_CONFIRM ?? "";
const PEPPER = parsePepper(process.env.TOKEN_PEPPER);
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
const PAGE = 1000;
const BATCH = 200;

const out: string[] = [];
const log = (s = "") => {
  console.log(s);
  out.push(s);
};
function finish(code: number): never {
  const text = out.join("\n") + "\n";
  writeFileSync("family-tokens-plan.md", text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  process.exit(code);
}

async function http(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${url.replace(SB, "").split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res;
}

async function pages<T>(table: string, select: string, filter = ""): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const res = await http(`${SB}/rest/v1/${table}?select=${select}${filter ? `&${filter}` : ""}&order=id.asc&offset=${offset}&limit=${PAGE}`);
    const page = (await res.json()) as T[];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

async function siteHealth(): Promise<unknown> {
  if (!SITE) return null;
  try {
    const res = await fetch(`${SITE}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    return await res.json();
  } catch {
    return null;
  }
}

async function main() {
  if (!SB || !KEY) {
    console.error("Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }
  log(`# family-tokens · ${TARGET} · шаг ${STEP} · ${APPLY ? "ЗАПИСЬ" : "dry run"} · ${new Date().toISOString()}`);
  log();
  if (!PEPPER) {
    log(`❌ Нет TOKEN_PEPPER (GitHub Secret ${TARGET === "staging" ? "STAGING_TOKEN_PEPPER или TOKEN_PEPPER" : "TOKEN_PEPPER"}, ≥ 32 знаков) — то же значение, что в Vercel. Ничего не изменено.`);
    finish(1);
  }
  log(`Перец: отпечаток ${pepperFingerprint(PEPPER)} (сверяется с /api/health сайта)`);
  const site = checkSite(await siteHealth(), PEPPER);
  log(site.ok ? `Сайт ${TARGET}: тот же перец, таблица family_tokens на месте ✅` : `Сайт ${TARGET}: ⚠ ${site.reason}`);
  log();

  const families = await pages<FamilyTokenRow>("families", "id,access_token", "access_token=not.is.null");
  const hashes = await pages<HashRow & { id: string }>("family_tokens", "id,family_id,token_hash,revoked_at");

  if (STEP === "hash") {
    const plan = planHashes(families, hashes, PEPPER);
    log(`Семей с открытым токеном: ${plan.withToken}`);
    log(`Хэш уже есть: ${plan.already}`);
    log(`Записать хэшей: ${plan.inserts.length}`);
    if (plan.conflicts.length) log(`⚠ Хэш токена записан за другой семьёй или отозван (не трогаем, разобрать руками): ${shortIds(plan.conflicts)}`);
    log();
    if (!APPLY) {
      log(`Dry run — ничего не изменено. Записать: apply = true.`);
      finish(0);
    }
    if (!site.ok) {
      log(`❌ Запись остановлена: ${site.reason}`);
      finish(1);
    }
    let written = 0;
    for (let i = 0; i < plan.inserts.length; i += BATCH) {
      const batch = plan.inserts.slice(i, i + BATCH);
      await http(`${SB}/rest/v1/family_tokens?on_conflict=token_hash`, {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify(batch),
      });
      written += batch.length;
    }
    const after = planHashes(families, await pages<HashRow & { id: string }>("family_tokens", "id,family_id,token_hash,revoked_at"), PEPPER);
    log(`✅ Записано хэшей: ${written}. Проверка: хэш есть у ${after.already} из ${after.withToken}${after.inserts.length ? ` — ⚠ не записались: ${after.inserts.length}` : ""}.`);
    log();
    log("Дальше: открыть старые ссылки тестовых семей; затем шаг null — dry run покажет число семей и фразу confirm.");
    finish(after.inserts.length ? 1 : 0);
  }

  const plan = planNull(families, hashes, PEPPER);
  log(`Семей с открытым токеном: ${plan.withToken}`);
  log(`Можно обнулить (есть действующий хэш этого токена): ${plan.ready.length}`);
  log(`Не перенесены — сначала шаг hash: ${plan.notMigrated.length}${plan.notMigrated.length ? ` (${shortIds(plan.notMigrated)})` : ""}`);
  log();
  if (!APPLY) {
    log(`Dry run — ничего не изменено. Обнулить: apply = true и confirm ровно «${nullConfirmPhrase(plan.ready.length)}».`);
    finish(0);
  }
  const c = checkNullConfirm(CONFIRM, plan.ready.length);
  if (!c.ok) {
    log(`❌ Отказ: ${c.reason}. Ничего не изменено.`);
    finish(1);
  }
  if (!site.ok) {
    log(`❌ Отказ: ${site.reason}. Ничего не изменено.`);
    finish(1);
  }
  let nulled = 0;
  for (let i = 0; i < plan.ready.length; i += BATCH) {
    const ids = plan.ready.slice(i, i + BATCH);
    const res = await http(`${SB}/rest/v1/families?id=in.(${ids.join(",")})&access_token=not.is.null&select=id`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ access_token: null }),
    });
    nulled += ((await res.json()) as unknown[]).length;
  }
  const left = (await pages<FamilyTokenRow>("families", "id,access_token", "access_token=not.is.null")).length;
  log(`✅ Обнулено: ${nulled}. Открытых токенов в базе осталось: ${left}${left ? " (семьи без хэша или созданные тестами напрямую — см. «не перенесены»)" : ""}.`);
  finish(0);
}

main().catch((e) => {
  log(`❌ ${e instanceof Error ? e.message : String(e)}`);
  finish(1);
});
