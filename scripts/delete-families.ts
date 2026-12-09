// Z6 (развитие #201): удаление любых семей по запросу (кроме демо) вместе со всем, что к ним относится — без ручного SQL.
// Порядок по каждой семье (scripts/delete-families.plan.ts → STEPS):
//   а) файлы Storage под «<familyId>/» в audio, photos, books, illustrations;
//   б) файлы голосовых клипов семьи: voice_clips.path (voice-public, если public, иначе voice) и orig_path (voice);
//   в) строки voice_clips (FK на семью — set null, не каскад); А1в: кэш ИИ семьи — файлы по ссылкам из ai_cache.output
//      (картинки «<id>/cache/…» в illustrations уходят уже на шаге а) вместе с папкой) и строки ai_cache; затем ai_usage: story_id → null, family_id → null
//      (расход остаётся обезличенным);
//   г) delete from families — каскад делает остальное (storytellers, sessions, stories, story_texts, books, book_chapters,
//      extras, demo_orders, tale_access, family_entities, family_relations, family_spellings, family_word_voice,
//      family_consents, family_decisions, voice_events, chapter_refresh, book_lang_consents).
// Ошибка на а)–в) — семью в базе не удаляем, в отчёте «частично» (повторный запуск доделает).
// Отказывается удалять демо (is_demo, защищённые id) и неоднозначные / неизвестные короткие id; любой отказ — не удаляет ничего.
// При apply = true нужен confirm «УДАЛИТЬ <N>», N — число семей в плане; иначе отказ без изменений.
// 2B: include_demo = true (DELETE_INCLUDE_DEMO=1) разрешает is_demo — тогда confirm ровно «УДАЛИТЬ ДЕМО <N>». Защищённые id
// (демо v2+ «Пак» и «Хан», lib/demo) — никогда.
// В лог и отчёт — только короткий id, источник, дата и числа: без имён (репозиторий публичный), токенов, текстов и контактов.
// Запуск: Actions → delete-families (target, families, apply, confirm; по умолчанию staging и dry run). Отчёт → Summary и delete-plan.md.
import { appendFileSync, writeFileSync } from "node:fs";
import {
  cacheFileRefs,
  checkConfirm,
  confirmPhrase,
  familyDeleteFilter,
  ownPaths,
  parsePrefixes,
  runFamilyDeletion,
  selectFamilies,
  voiceFiles,
  type FamilyRow,
  type VoiceClipRow,
} from "./delete-families.plan";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SEL = process.env.DELETE_FAMILIES ?? "";
const APPLY = process.env.DELETE_APPLY === "1";
const CONFIRM = process.env.DELETE_CONFIRM ?? "";
const INCLUDE_DEMO = process.env.DELETE_INCLUDE_DEMO === "1";
const TARGET = process.env.DELETE_TARGET === "prod" ? "prod" : "staging";
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
/** Бакеты с папкой «<familyId>/». */
const BUCKETS = ["audio", "photos", "books", "illustrations"] as const;
/** Голосовые бакеты: файлы — по путям из voice_clips. */
const VOICE_BUCKETS = ["voice", "voice-public"] as const;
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

/** Все файлы под папкой бакета (рекурсивно). У папок в ответе id = null. */
async function listFiles(bucket: string, prefix: string): Promise<string[]> {
  const out: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await http(`${SB}/storage/v1/object/list/${bucket}`, {
      method: "POST",
      body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } }),
    });
    const items = (await res.json()) as { name: string; id: string | null }[];
    for (const it of items) {
      const path = `${prefix}${it.name}`;
      if (it.id === null) out.push(...(await listFiles(bucket, `${path}/`)));
      else out.push(path);
    }
    if (items.length < 1000) break;
  }
  return out;
}

async function removeFiles(bucket: string, paths: string[]): Promise<number> {
  let removed = 0;
  for (let i = 0; i < paths.length; i += 100) {
    const chunk = paths.slice(i, i + 100);
    const res = await http(`${SB}/storage/v1/object/${bucket}`, { method: "DELETE", body: JSON.stringify({ prefixes: chunk }) });
    removed += ((await res.json()) as unknown[]).length;
  }
  return removed;
}

const chunks = <T>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

interface Plan {
  family: FamilyRow;
  rows: Record<(typeof CHILDREN)[number], number>;
  storyTexts: number;
  voiceClips: number;
  /** Строки ai_usage, которые будут обезличены (по семье и по её историям, без двойного счёта). */
  aiUsage: number;
  storyIds: string[];
  files: Record<(typeof BUCKETS)[number], string[]>;
  voice: { voice: string[]; voicePublic: string[] };
  /** А1в: файлы кэша ИИ по ссылкам из строк ai_cache (бакет → пути); обычно уже внутри files.illustrations. */
  cacheFiles: Record<string, string[]>;
  /** А1в: сколько файлов кэша в папке «<id>/cache/» бакета illustrations (для отчёта). */
  cacheFileCount: number;
  foreign: string[];
}

async function planFor(f: FamilyRow): Promise<Plan> {
  const rows = Object.fromEntries(await Promise.all(CHILDREN.map(async (t) => [t, await count(t, `family_id=eq.${f.id}`)] as const))) as Plan["rows"];
  const stories = await rest<{ id: string; audio_url: string | null }[]>(`stories?select=id,audio_url&family_id=eq.${f.id}&limit=5000`);
  const storyIds = stories.map((s) => s.id);
  let storyTexts = 0;
  let aiUsage = await count("ai_usage", `family_id=eq.${f.id}`);
  for (const part of chunks(storyIds, 100)) {
    const list = part.join(",");
    storyTexts += await count("story_texts", `story_id=in.(${list})`);
    // строки с story_id семьи, у которых family_id не её (или пуст) — чтобы не считать дважды
    aiUsage += await count("ai_usage", `story_id=in.(${list})&or=(family_id.is.null,family_id.neq.${f.id})`);
  }
  const [cacheRows, st, books, clips, voiceClips] = await Promise.all([
    rest<{ bucket: string | null; path: string | null }[]>(`ai_cache?select=bucket:output->_file->>bucket,path:output->_file->>path&family_id=eq.${f.id}&limit=10000`),
    rest<{ photo_url: string | null; consent_audio_url: string | null }[]>(`storytellers?select=photo_url,consent_audio_url&family_id=eq.${f.id}`),
    rest<{ pdf_url: string | null }[]>(`books?select=pdf_url&family_id=eq.${f.id}`),
    rest<VoiceClipRow[]>(`voice_clips?select=hash,path,orig_path,public&family_id=eq.${f.id}&limit=5000`),
    count("voice_clips", `family_id=eq.${f.id}`),
  ]);
  const referenced = ownPaths(f.id, [...stories.map((s) => s.audio_url), ...st.flatMap((s) => [s.photo_url, s.consent_audio_url]), ...books.map((b) => b.pdf_url)]);
  const files = Object.fromEntries(await Promise.all(BUCKETS.map(async (b) => [b, await listFiles(b, `${f.id}/`)] as const))) as Plan["files"];
  // ссылки из строк, которых нет среди найденных файлов, — уже удалены / не загружались (показываем числом)
  const listed = new Set(Object.values(files).flat());
  const missing = referenced.own.filter((p) => !listed.has(p)).length;
  if (missing) console.log(`${f.id.slice(0, 8)}: ссылок на файлы без самих файлов — ${missing}`);
  const cacheFileCount = files.illustrations.filter((p) => p.startsWith(`${f.id}/cache/`)).length;
  return { family: f, rows, storyTexts, voiceClips, aiUsage, storyIds, files, voice: voiceFiles(clips), cacheFiles: cacheFileRefs(cacheRows), cacheFileCount, foreign: referenced.foreign };
}

/** Что осталось после удаления семьи: строки (по family_id и story_texts не проверяем — ушли вместе с историями) и файлы. */
async function leftovers(p: Plan): Promise<{ rows: number; files: number }> {
  const id = p.family.id;
  const left = await Promise.all([...CHILDREN.map((t) => count(t, `family_id=eq.${id}`)), count("voice_clips", `family_id=eq.${id}`)]);
  const stray = await Promise.all(chunks(p.storyIds, 100).map((part) => count("story_texts", `story_id=in.(${part.join(",")})`)));
  const leftFiles = (await Promise.all(BUCKETS.map((b) => listFiles(b, `${id}/`)))).flat().length;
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

  log("| семья | демо | источник | создана | строки по таблицам (только непустые) | story_texts | voice_clips | ai_usage → null | файлы audio / photos / books / illustrations | из них файлы кэша ИИ | голос voice / voice-public |");
  log("|---|---|---|---|---|---|---|---|---|---|---|");
  for (const p of plans) {
    const rows = CHILDREN.filter((t) => p.rows[t] > 0)
      .map((t) => `${t} ${p.rows[t]}`)
      .join(", ");
    const fl = BUCKETS.map((b) => p.files[b].length).join(" / ");
    const vf = `${p.voice.voice.length} / ${p.voice.voicePublic.length}`;
    log(`| \`${p.family.id.slice(0, 8)}\` | ${p.family.is_demo ? "да" : "—"} | ${p.family.source} | ${p.family.created_at.slice(0, 10)} | ${rows || "—"} | ${p.storyTexts} | ${p.voiceClips} | ${p.aiUsage} | ${fl} | ${p.cacheFileCount} | ${vf} |`);
  }
  const foreign = plans.flatMap((p) => p.foreign);
  if (foreign.length) log(`\nСсылки на файлы вне папки семьи (общие, например голоса демо) — **не удаляются**: ${foreign.length}.`);
  log(`\nОстаются: ${INCLUDE_DEMO ? "защищённые демо v2+ (lib/demo)" : "демо (`is_demo`, защищённые id)"}, все остальные семьи. Схема базы не меняется.`);

  if (!APPLY) {
    log(`\nDry run: ничего не удалено. Чтобы удалить — тот же запуск с \`apply = true\` и confirm «${confirmPhrase(plans.length, INCLUDE_DEMO)}».`);
    flush();
    return;
  }

  log("\n**Результат:**");
  let partial = 0;
  for (const p of plans) {
    const id = p.family.id;
    let removed = 0;
    const res = await runFamilyDeletion({
      // а) файлы папки семьи — пока строка семьи на месте, повторный запуск найдёт её снова, если что-то упадёт
      storage: async () => {
        for (const b of BUCKETS) if (p.files[b].length) removed += await removeFiles(b, p.files[b]);
      },
      // б) файлы голосовых клипов семьи
      voice_files: async () => {
        if (p.voice.voice.length) removed += await removeFiles("voice", p.voice.voice);
        if (p.voice.voicePublic.length) removed += await removeFiles("voice-public", p.voice.voicePublic);
      },
      // в) строки voice_clips (FK без каскада — без этого строки остались бы с family_id = null и битыми путями)
      voice_clips: async () => {
        await rest(`voice_clips?family_id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      },
      // в) А1в: кэш ИИ семьи — файлы по ссылкам из строк (то, что не ушло вместе с папкой «<id>/»), затем строки
      ai_cache: async () => {
        for (const [bucket, paths] of Object.entries(p.cacheFiles)) removed += await removeFiles(bucket, paths);
        await rest(`ai_cache?family_id=eq.${id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      },
      // в) ai_usage: расход остаётся, но без связи с семьёй и её историями
      ai_usage: async () => {
        await rest(`ai_usage?family_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ family_id: null }), headers: { Prefer: "return=minimal" } });
        for (const part of chunks(p.storyIds, 100)) {
          await rest(`ai_usage?story_id=in.(${part.join(",")})`, { method: "PATCH", body: JSON.stringify({ story_id: null }), headers: { Prefer: "return=minimal" } });
        }
      },
      // г) строка семьи; предохранитель в самом запросе: не защищённый id и (без include_demo) не демо
      family: async () => {
        const gone = await rest<{ id: string }[]>(`families?${familyDeleteFilter(id, INCLUDE_DEMO)}`, {
          method: "DELETE",
          headers: { Prefer: "return=representation" },
        });
        if (gone.length !== 1) throw new Error(`семья не удалена (удалено строк: ${gone.length})`);
      },
    });
    if (res.status === "partial") {
      partial++;
      log(`- \`${id.slice(0, 8)}\` ⚠️ **частично**: остановились на шаге «${res.failedStep}» (${res.error}); выполнено: ${res.done.join(", ") || "—"}; файлов удалено ${removed}; семья в базе осталась — повторите запуск`);
      continue;
    }
    // проверка: каскад сработал
    const left = await leftovers(p);
    const ok = left.rows === 0 && left.files === 0;
    log(`- \`${id.slice(0, 8)}\` ${ok ? "✅ удалена" : "⚠️ удалена, но остались хвосты"}: файлов удалено ${removed}; осталось строк ${left.rows}, файлов ${left.files}`);
  }
  if (partial) log(`\n⚠️ Частично: ${partial} из ${plans.length}. Остальные удалены.`);
  flush();
  if (partial) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
