// Z6 (развитие #201): удаление любых семей по запросу (кроме демо) вместе со всем, что к ним относится — без ручного SQL.
// S2d: ядро (файлы, шаги, предохранители) вынесено в lib/db/family-delete (core.ts, plan.ts) — его же зовёт задание кабинета
// families.deletion_due (удаление через 7 дней после запроса владельца / оператора). Здесь — отбор, отчёт и строки через PostgREST.
// Порядок по каждой семье (lib/db/family-delete/plan.ts → STEPS):
//   0) А4-2 (#1022): ключ семьи — строки keystore.family_keys (ADR 0002 §5 шаг 2: её зашифрованные файлы больше не читаются).
//      Keystore — не в PostgREST: прямое подключение к базе цели (DELETE_DB_URL = SUPABASE_DB_URL / STAGING_SUPABASE_DB_URL),
//      под ролью keystore_app. Нет подключения — семья не удаляется (частично), ключ не должен пережить семью;
//   а) файлы Storage под «<familyId>/» в audio, photos, books, illustrations, voice (А4-2: клипы озвучки семьи);
//   б) файлы голосовых клипов семьи: voice_clips.path (voice-public, если public, иначе voice) и orig_path (voice);
//   в) строки voice_clips (FK на семью — set null, не каскад); А1в: кэш ИИ семьи — файлы по ссылкам из ai_cache.output
//      (картинки «<id>/cache/…» в illustrations уходят уже на шаге а) вместе с папкой) и строки ai_cache; затем ai_usage: story_id → null, family_id → null
//      (расход остаётся обезличенным); S2d: orders — account_id и заявка на возврат → null (заказы остаются, Р16);
//   г) delete from families — каскад делает остальное (storytellers, sessions, stories, story_texts, books, book_chapters,
//      extras, demo_orders, tale_access, family_entities, family_relations, family_spellings, family_word_voice,
//      family_consents, family_decisions, voice_events, chapter_refresh, book_lang_consents).
//   д) Ф1 (#1621): после строки семьи — строки без FK (audiobook_shares — номер ссылки родных на аудиокнигу), как у задания кабинета.
// Ошибка на а)–в) — семью в базе не удаляем, в отчёте «частично» (повторный запуск доделает).
// Отказывается удалять демо (is_demo, защищённые id) и неоднозначные / неизвестные короткие id; любой отказ — не удаляет ничего.
// При apply = true нужен confirm «УДАЛИТЬ <N>», N — число семей в плане; иначе отказ без изменений.
// 2B: include_demo = true (DELETE_INCLUDE_DEMO=1) разрешает is_demo — тогда confirm ровно «УДАЛИТЬ ДЕМО <N>». Защищённые id
// (демо v2+ «Пак» и «Хан», lib/demo) — никогда.
// В лог и отчёт — только короткий id, источник, дата и числа: без имён (репозиторий публичный), токенов, текстов и контактов.
// Запуск: Actions → delete-families (target, families, apply, confirm; по умолчанию staging и dry run). Отчёт → Summary и delete-plan.md.
import { appendFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { openKeystore } from "../lib/db/keys/direct";
import type { SqlKeyStore } from "../lib/db/keys/sql";
import { collectFamilyFiles, executeFamilyDeletion, FAMILY_BUCKETS, listFamilyFolder, type FamilyDeleteRows, type FamilyFiles } from "../lib/db/family-delete/core";
import { getObjectStore, type ObjectStore } from "../lib/db/storage";
import { checkConfirm, confirmPhrase, familyDeleteFilter, parsePrefixes, selectFamilies, type FamilyRow, type VoiceClipRow } from "../lib/db/family-delete/plan";
import { keystoreUrl } from "./delete-families.plan";
import { deleteUnlinked, UNLINKED } from "./delete-families.unlinked";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SEL = process.env.DELETE_FAMILIES ?? "";
const APPLY = process.env.DELETE_APPLY === "1";
const CONFIRM = process.env.DELETE_CONFIRM ?? "";
const INCLUDE_DEMO = process.env.DELETE_INCLUDE_DEMO === "1";
const TARGET = process.env.DELETE_TARGET === "prod" ? "prod" : "staging";
/** А4-2: прямое подключение к базе цели — только для keystore (обёртки ключей семей; PostgREST их не видит). #1137: сначала вход keystore_app. */
const DB_URL = keystoreUrl(process.env);
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
/** Бакеты с папкой «<familyId>/» — список ядра (lib/db/family-delete/core.ts). */
const BUCKETS = FAMILY_BUCKETS;
/** Таблицы с family_id, которые уходят каскадом вместе с семьёй (число строк — в отчёт). */
const CHILDREN = [
  "storytellers",
  "sessions",
  "stories",
  "books",
  "book_chapters",
  "extras",
  "demo_orders",
  "tale_access",
  "family_entities",
  "family_relations",
  "family_spellings",
  "family_word_voice",
  "family_consents",
  "family_decisions",
  "voice_events",
  "chapter_refresh",
  "book_lang_consents",
  "voice_links", // В2b: ссылка «Расскажите о…» для родных
  "family_voices", // В2b: голоса родных (содержимое — файлы в папке семьи бакета audio)
  "ai_cache", // А1в: кэш ИИ семьи (строки; файлы — в папке «<id>/cache/» бакета illustrations)
] as const;

async function http(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${url.replace(SB, "").split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 120)}`);
  return res;
}

async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await http(`${SB}/rest/v1/${path}`, init);
  return (res.status === 204 ? null : await res.json()) as T;
}

/** Число строк без самих строк (Prefer: count=exact → Content-Range «0-0/N» или «* /0»). */
async function count(table: string, filter: string): Promise<number> {
  const res = await http(`${SB}/rest/v1/${table}?select=*&${filter}`, { method: "HEAD", headers: { Prefer: "count=exact", Range: "0-0" } });
  const total = res.headers.get("content-range")?.split("/")[1];
  return total && total !== "*" ? Number(total) : 0;
}

/** Ф1 (#1621): таблица без FK может ещё не существовать (до migrate) — тогда 0. */
const countOr0 = (table: string, filter: string) => count(table, filter).catch(() => 0);

/** Файлы — через порт ObjectStore (А3а): STORAGE_DRIVER=supabase (по умолчанию, тот же проект) | s3. */
let objects: ObjectStore | null = null;
const files = (): ObjectStore => (objects ??= getObjectStore(createClient(SB || "http://localhost", KEY || "none", { auth: { persistSession: false, autoRefreshToken: false } })));

/** А4-2: keystore цели (лениво; без DELETE_DB_URL — null). */
let keystore: { store: SqlKeyStore; close: () => Promise<void> } | null | undefined;
function keys(): { store: SqlKeyStore; close: () => Promise<void> } | null {
  if (keystore !== undefined) return keystore;
  if (!DB_URL) return (keystore = null);
  return (keystore = openKeystore(DB_URL));
}

/** Есть ли у семьи ключ в keystore (для плана); keystore недоступен — null. */
async function hasKey(id: string): Promise<boolean | null> {
  const k = keys();
  if (!k) return null;
  try {
    return (await k.store.current(id)) !== null;
  } catch (e) {
    console.log(`${id.slice(0, 8)}: keystore не ответил (${(e as { code?: string }).code ?? (e instanceof Error ? e.name : "ошибка")})`);
    return null;
  }
}

const chunks = <T>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));
const minimal = { Prefer: "return=minimal" };

/** S2d: строки ядра удаления через PostgREST (то же, что делал скрипт; Kysely-вариант для задания кабинета — lib/db/family-delete/sql.ts). */
const restRows: FamilyDeleteRows = {
  stories: (id) => rest(`stories?select=id,audio_url&family_id=eq.${id}&limit=5000`),
  async otherPaths(id) {
    const [st, books] = await Promise.all([
      rest<{ photo_url: string | null; consent_audio_url: string | null }[]>(`storytellers?select=photo_url,consent_audio_url&family_id=eq.${id}`),
      rest<{ pdf_url: string | null }[]>(`books?select=pdf_url&family_id=eq.${id}`),
    ]);
    return [...st.flatMap((s) => [s.photo_url, s.consent_audio_url]), ...books.map((b) => b.pdf_url)];
  },
  voiceClips: (id) => rest<VoiceClipRow[]>(`voice_clips?select=hash,path,orig_path,public&family_id=eq.${id}&limit=5000`),
  cacheRefs: (id) => rest(`ai_cache?select=bucket:output->_file->>bucket,path:output->_file->>path&family_id=eq.${id}&limit=10000`),
  async deleteVoiceClips(id) {
    await rest(`voice_clips?family_id=eq.${id}`, { method: "DELETE", headers: minimal });
  },
  async deleteAiCache(id) {
    await rest(`ai_cache?family_id=eq.${id}`, { method: "DELETE", headers: minimal });
  },
  // ai_usage: расход остаётся, но без связи с семьёй и её историями
  async detachAiUsage(id, storyIds) {
    await rest(`ai_usage?family_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ family_id: null }), headers: minimal });
    for (const part of chunks(storyIds, 100)) {
      await rest(`ai_usage?story_id=in.(${part.join(",")})`, { method: "PATCH", body: JSON.stringify({ story_id: null }), headers: minimal });
    }
  },
  // S2d: заказы остаются (Р16), связь с аккаунтом — нет; S3d (#1014): заявка на возврат остаётся (№ заказа, сумма, причина —
  // не ПД), иначе деньги некому вернуть. До migrate S1а таблицы orders может не быть.
  async anonymizeOrders(id) {
    try {
      await rest(`orders?family_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ account_id: null }), headers: minimal });
    } catch (e) {
      if (!/HTTP 404|PGRST204|PGRST205|42P01|42703/.test(e instanceof Error ? e.message : "")) throw e;
    }
  },
  // 0) А4-2: ключ семьи — до файлов и строк (ADR 0002 §5 шаг 2)
  async destroyFamilyKeys(id) {
    const k = keys();
    if (!k) throw new Error("нет подключения к базе (DELETE_DB_URL) — ключ семьи не уничтожен");
    return k.store.destroy(id);
  },
  // г) строка семьи; предохранитель в самом запросе: не защищённый id и (без include_demo) не демо
  async deleteFamily(id, includeDemo) {
    const gone = await rest<{ id: string }[]>(`families?${familyDeleteFilter(id, includeDemo)}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
    return gone.length;
  },
};

interface Plan {
  family: FamilyRow;
  rows: Record<(typeof CHILDREN)[number], number>;
  storyTexts: number;
  voiceClips: number;
  /** Строки ai_usage, которые будут обезличены (по семье и по её историям, без двойного счёта). */
  aiUsage: number;
  /** Что удалять — ядро (lib/db/family-delete/core.ts): файлы по папкам, голос, кэш ИИ, id историй. */
  files: FamilyFiles;
  /** А1в: сколько файлов кэша в папке «<id>/cache/» бакета illustrations (для отчёта). */
  cacheFileCount: number;
  /** А4-2: есть ли ключ семьи в keystore (null — keystore недоступен: нет DELETE_DB_URL). */
  key: boolean | null;
}

async function planFor(f: FamilyRow): Promise<Plan> {
  const rows = Object.fromEntries(await Promise.all(CHILDREN.map(async (t) => [t, await count(t, `family_id=eq.${f.id}`)] as const))) as Plan["rows"];
  const found = await collectFamilyFiles(files(), restRows, f.id);
  let storyTexts = 0;
  let aiUsage = await count("ai_usage", `family_id=eq.${f.id}`);
  for (const part of chunks(found.storyIds, 100)) {
    const list = part.join(",");
    storyTexts += await count("story_texts", `story_id=in.(${list})`);
    // строки с story_id семьи, у которых family_id не её (или пуст) — чтобы не считать дважды
    aiUsage += await count("ai_usage", `story_id=in.(${list})&or=(family_id.is.null,family_id.neq.${f.id})`);
  }
  const voiceClips = await count("voice_clips", `family_id=eq.${f.id}`);
  // ссылки из строк, которых нет среди найденных файлов, — уже удалены / не загружались (показываем числом)
  if (found.missing) console.log(`${f.id.slice(0, 8)}: ссылок на файлы без самих файлов — ${found.missing}`);
  const cacheFileCount = found.files.illustrations.filter((p) => p.startsWith(`${f.id}/cache/`)).length;
  const key = await hasKey(f.id);
  return { family: f, rows, storyTexts, voiceClips, aiUsage, files: found, cacheFileCount, key };
}

/** Что осталось после удаления семьи: строки (по family_id и story_texts не проверяем — ушли вместе с историями) и файлы. */
async function leftovers(p: Plan): Promise<{ rows: number; files: number }> {
  const id = p.family.id;
  const left = await Promise.all([...CHILDREN.map((t) => count(t, `family_id=eq.${id}`)), count("voice_clips", `family_id=eq.${id}`), ...UNLINKED.map((t) => countOr0(t, `family_id=eq.${id}`))]);
  const stray = await Promise.all(chunks(p.files.storyIds, 100).map((part) => count("story_texts", `story_id=in.(${part.join(",")})`)));
  const leftFiles = (await Promise.all(BUCKETS.map((b) => listFamilyFolder(files(), b, id)))).flat().length;
  return { rows: left.reduce((a, b) => a + b, 0) + stray.reduce((a, b) => a + b, 0), files: leftFiles };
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
    writeFileSync("delete-plan.md", md);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  };

  const all = await rest<FamilyRow[]>("families?select=id,source,is_demo,created_at&limit=10000");
  const sel = selectFamilies(parsePrefixes(SEL), all, { includeDemo: INCLUDE_DEMO });
  log(`### delete-families · база **${TARGET}** · ${APPLY ? "🔴 УДАЛЕНИЕ (apply)" : "dry run — ничего не удаляется"}${INCLUDE_DEMO ? " · include_demo" : ""} · ${new Date().toISOString()}`);
  log("");
  if (sel.refused.length) {
    log("**Отказ — не удалено ничего.** Исправьте список семей:");
    for (const r of sel.refused) log(`- \`${r.prefix}\` — ${r.reason}`);
    flush();
    process.exit(1);
  }
  const bad = checkConfirm(APPLY, CONFIRM, sel.families.length, INCLUDE_DEMO);
  if (bad) {
    log(`**Отказ — не удалено ничего:** ${bad}.`);
    flush();
    process.exit(1);
  }

  const plans: Plan[] = [];
  for (const f of sel.families) plans.push(await planFor(f));

  log("| семья | демо | источник | создана | ключ | строки по таблицам (только непустые) | story_texts | voice_clips | ai_usage → null | файлы audio / photos / books / illustrations / voice | из них файлы кэша ИИ | голос voice / voice-public |");
  log("|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const p of plans) {
    const rows = CHILDREN.filter((t) => p.rows[t] > 0)
      .map((t) => `${t} ${p.rows[t]}`)
      .join(", ");
    const fl = BUCKETS.map((b) => p.files.files[b].length).join(" / ");
    const vf = `${p.files.voice.voice.length} / ${p.files.voice.voicePublic.length}`;
    const key = p.key === null ? "⚠️ keystore недоступен" : p.key ? "есть → уничтожить" : "нет";
    log(`| \`${p.family.id.slice(0, 8)}\` | ${p.family.is_demo ? "да" : "—"} | ${p.family.source} | ${p.family.created_at.slice(0, 10)} | ${key} | ${rows || "—"} | ${p.storyTexts} | ${p.voiceClips} | ${p.aiUsage} | ${fl} | ${p.cacheFileCount} | ${vf} |`);
  }
  const foreign = plans.flatMap((p) => p.files.foreign);
  if (foreign.length) log(`\nСсылки на файлы вне папки семьи (общие, например голоса демо) — **не удаляются**: ${foreign.length}.`);
  log(`\nОстаются: ${INCLUDE_DEMO ? "защищённые демо v2+ (lib/demo)" : "демо (`is_demo`, защищённые id)"}, все остальные семьи. Схема базы не меняется.`);

  if (plans.some((p) => p.key === null)) log("\n⚠️ Keystore недоступен (нет секрета прямого подключения к базе цели): при apply семьи не удалятся — ключ семьи должен быть уничтожен первым.");
  if (!APPLY) {
    await keystore?.close().catch(() => undefined);
    log(`\nDry run: ничего не удалено. Чтобы удалить — тот же запуск с \`apply = true\` и confirm «${confirmPhrase(plans.length, INCLUDE_DEMO)}».`);
    flush();
    return;
  }

  log("\n**Результат:**");
  let partial = 0;
  for (const p of plans) {
    const id = p.family.id;
    // S2d: шаги — ядро lib/db/family-delete (то же, что задание кабинета families.deletion_due)
    const res = await executeFamilyDeletion(files(), restRows, id, p.files, { includeDemo: INCLUDE_DEMO });
    const removed = res.removedFiles;
    if (res.status === "partial") {
      partial++;
      log(`- \`${id.slice(0, 8)}\` ⚠️ **частично**: остановились на шаге «${res.failedStep}» (${res.error}); выполнено: ${res.done.join(", ") || "—"}; файлов удалено ${removed}; семья в базе осталась — повторите запуск`);
      continue;
    }
    // д) Ф1 (#1621): строки без FK (ссылка родных на аудиокнигу) — каскад их не уносит
    const unlinked = await deleteUnlinked((t, filter) => rest(`${t}?${filter}`, { method: "DELETE", headers: minimal }), id).catch((e: unknown) => {
      log(`- \`${id.slice(0, 8)}\` ⚠️ строки без FK не удалены (${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}) — повторите запуск`);
      return [];
    });
    if (unlinked.length) console.log(`${id.slice(0, 8)}: строки без FK удалены — ${unlinked.join(", ")}`);
    // проверка: каскад сработал
    const left = await leftovers(p);
    const ok = left.rows === 0 && left.files === 0;
    log(`- \`${id.slice(0, 8)}\` ${ok ? "✅ удалена" : "⚠️ удалена, но остались хвосты"}: ключей уничтожено ${res.keys}, файлов удалено ${removed}; осталось строк ${left.rows}, файлов ${left.files}`);
  }
  if (partial) log(`\n⚠️ Частично: ${partial} из ${plans.length}. Остальные удалены.`);
  flush();
  await keystore?.close().catch(() => undefined);
  if (partial) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
