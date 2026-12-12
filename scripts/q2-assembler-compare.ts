// Чат Q2 (#1142): сравнение «до / после» включения assembler_q1 на ТЕСТОВЫХ семьях staging — по метрикам ОТК, без текстов.
//
// ТОЛЬКО staging: у workflow нет входа target, секреты — STAGING_*; перед любой записью скрипт читает /api/health сайта —
// env должен быть preview, а supabase_ref совпадать с базой из URL. Прод этим скриптом не трогается никогда.
// Режимы (Q2_FAMILIES):
//   list              — семьи staging: короткий id, готовых рассказов, кандидатов на перенос по субъекту, глав, флаг в labs;
//   fixture | id,id   — план: «до» по тому, что уже собрано (ничего не пишем);
//   + Q2_APPLY=1      — 1) (Q2_BASELINE=1) флаг выключаем семьям и главы пересобираем: «до» на тех же промптах и кэше ИИ, что у «после»;
//                       2) assembler_q1 включаем семьям через families.labs; 3) главы пересобираем (+ разделы-получатели
//                       из scores.fragments.out); 4) таблица «до / после». labs остаются включёнными (так просили).
// ВАЖНО: на превью staging FLAGS_ON=* — флаг включён сайту целиком, и пустые labs его НЕ выключают. «Выключить» — только запретом
// "!assembler_q1" в labs семьи (lib/flags/core.ts, isLabOff); «включить» — снять запрет и добавить имя. Что флаг переключился,
// скрипт проверяет по хэшу источника глав (с флагом он другой, source.ts): сколько глав сменили хэш.
// Пересборка — тем же путём, что у таймера и «Собрать главы семьи сейчас»: POST /api/cron/assemble {family, storyteller, block}
// с Bearer CRON_SECRET; шаги идут цепочкой на сайте, скрипт опрашивает book_chapters.
// Предохранители: > Q2_MAX_CHAPTERS разделов — apply не начинается; без Q2_APPLY ничего не пишется.
// В лог и Summary — только числа, имена проверок и короткие id семей (8 символов). Тексты, имена, токены — никогда.
import { appendFileSync } from "node:fs";
import { FIXTURE_FAMILY_IDS } from "@/fixtures/sample/family";
import { isMainRow } from "@/lib/book/level/review";
import { withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { kinStories, receiverBlocks, renderTable, snapshotOf, type ChapterRowLite, type Snapshot, type StoryLite } from "./q2-compare.plan";

const FLAG = "assembler_q1";
const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SITE = (process.env.PROD_URL ?? "").replace(/\/+$/, ""); // workflow кладёт сюда STAGING_URL
const CRON_SECRET = (process.env.CRON_SECRET ?? "").trim();
const RAW = (process.env.Q2_FAMILIES ?? "").trim();
const APPLY = process.env.Q2_APPLY === "1";
const BASELINE = process.env.Q2_BASELINE !== "0";
const MAX_CHAPTERS = Number(process.env.Q2_MAX_CHAPTERS || 12);
const PHASE_MS = Number(process.env.Q2_PHASE_MIN || 30) * 60_000;
const POLL_MS = 30_000;

if (!SB || !KEY || !SITE || !RAW) {
  console.error("Нужны NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PROD_URL (= STAGING_URL) и Q2_FAMILIES (list | fixture | короткие id)");
  process.exit(1);
}

const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const short = (id: string) => id.slice(0, 8);
const outLines: string[] = [];
const log = (l = "") => {
  outLines.push(l);
  console.log(l);
};

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`${SB}/rest/v1/${path}`, { headers: H });
  if (!res.ok) throw new Error(`${path.split("?")[0]}: HTTP ${res.status}`);
  return (await res.json()) as T;
}
async function write(method: "PATCH" | "DELETE", path: string, body?: unknown): Promise<void> {
  const res = await fetch(`${SB}/rest/v1/${path}`, { method, headers: { ...H, Prefer: "return=minimal" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (!res.ok) throw new Error(`${method} ${path.split("?")[0]}: HTTP ${res.status}`);
}
const inList = (ids: readonly string[]) => `in.(${ids.join(",")})`;

// ---------------- защита: только staging ----------------

async function assertStaging(): Promise<void> {
  const res = await fetch(`${SITE}/api/health`, { signal: AbortSignal.timeout(30_000) });
  const j = (await res.json().catch(() => ({}))) as { env?: unknown; supabase_ref?: unknown; flags_on?: unknown };
  const ref = new URL(SB).hostname.split(".")[0]!.slice(0, 6);
  if (j.env !== "preview") throw new Error(`сайт не staging: /api/health env=${String(j.env)} — выходим, ничего не тронуто`);
  if (typeof j.supabase_ref === "string" && j.supabase_ref !== ref) throw new Error("сайт смотрит в другую базу, чем STAGING_SUPABASE_URL — выходим, ничего не тронуто");
  log(`staging: сайт env=preview, база ${ref}…${Array.isArray(j.flags_on) ? `, флаги сайта: ${(j.flags_on as unknown[]).slice(0, 3).join(", ")}${(j.flags_on as unknown[]).length > 3 ? "…" : ""}` : ""}`);
}

// ---------------- чтение ----------------

type FamilyRow = { id: string; labs: string[] | null };
type StoryRaw = { id: string; family_id: string; storyteller_id: string; block: LifeBlock | null; question_id: string | null; text_ru: string | null; title: string | null; quote: string | null; text_ko: string | null; title_ko: string | null; quote_ko: string | null };

async function loadFamilies(): Promise<FamilyRow[]> {
  return rest<FamilyRow[]>("families?select=id,labs&limit=1000");
}

function pick(all: readonly FamilyRow[]): FamilyRow[] {
  const prefixes = RAW.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const fixture = new Set(FIXTURE_FAMILY_IDS.map((x) => x.toLowerCase()));
  const hit = all.filter((f) => prefixes.some((p) => (p === "fixture" ? fixture.has(f.id.toLowerCase()) : /^[0-9a-f]{8,36}$/.test(p) && f.id.toLowerCase().startsWith(p))));
  return hit;
}

async function loadStories(familyIds: readonly string[]): Promise<StoryLite[]> {
  if (!familyIds.length) return [];
  const raw = await rest<StoryRaw[]>(`stories?select=id,family_id,storyteller_id,block,question_id,text_ru,title,quote,text_ko,title_ko,quote_ko&family_id=${inList(familyIds)}&status=eq.ready&parent_story_id=is.null&block=not.is.null&limit=1000`);
  const texts: StoryTextRow[] = [];
  for (let i = 0; i < raw.length; i += 100) {
    const ids = raw.slice(i, i + 100).map((s) => s.id);
    texts.push(...(await rest<StoryTextRow[]>(`story_texts?select=story_id,lang,title,text,quote&story_id=${inList(ids)}`).catch(() => [])));
  }
  return raw
    .map((s) => ({ s, t: withStoryTexts(s, texts) }))
    .filter(({ t }) => t.text_ru?.trim())
    .map(({ s, t }) => ({ id: s.id, family_id: s.family_id, storyteller_id: s.storyteller_id, block: s.block, question_id: s.question_id, text: t.text_ru!.trim() }));
}

async function loadChapters(familyIds: readonly string[]): Promise<ChapterRowLite[]> {
  if (!familyIds.length) return [];
  return rest<ChapterRowLite[]>(`book_chapters?select=id,family_id,storyteller_id,block,lang,status,source_hash,text,story_order,checks,scores,review,updated_at&family_id=${inList(familyIds)}&limit=1000`);
}

const keyOf = (f: string, t: string, b: string) => `${f}|${t}|${b}`;
interface Key {
  family: string;
  teller: string;
  block: LifeBlock;
}
const sectionKeys = (stories: readonly StoryLite[]): Key[] => {
  const seen = new Map<string, Key>();
  for (const s of stories) if (s.block && (LIFE_BLOCKS as readonly string[]).includes(s.block)) seen.set(keyOf(s.family_id, s.storyteller_id, s.block), { family: s.family_id, teller: s.storyteller_id, block: s.block });
  return [...seen.values()];
};

// ---------------- пересборка ----------------

async function fire(k: Key): Promise<number> {
  try {
    const res = await fetch(`${SITE}/api/cron/assemble`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${CRON_SECRET}` },
      body: JSON.stringify({ family: k.family, storyteller: k.teller, block: k.block }),
      signal: AbortSignal.timeout(65_000),
    });
    return res.status;
  } catch {
    return 0; // таймаут ответа — шаг мог пройти; цепочку проверит опрос
  }
}

const SETTLED = new Set(["ready", "rejected", "failed"]);

/** Запустить разделы и дождаться, пока главные строки не придут в ready / rejected / failed (или время фазы выйдет). */
async function rebuild(keys: readonly Key[], what: string): Promise<{ settled: number; total: number }> {
  if (!keys.length) return { settled: 0, total: 0 };
  const t0 = Date.now();
  const fams = [...new Set(keys.map((k) => k.family))];
  const seen = new Map<string, { at: string; polls: number; fired: number }>();
  const pending = new Set(keys.map((k) => keyOf(k.family, k.teller, k.block)));
  const byId = new Map(keys.map((k) => [keyOf(k.family, k.teller, k.block), k]));
  for (let i = 0; i < keys.length; i += 4) await Promise.all(keys.slice(i, i + 4).map(async (k) => (await fire(k), seen.set(keyOf(k.family, k.teller, k.block), { at: "", polls: 0, fired: Date.now() }))));
  while (pending.size && Date.now() - t0 < PHASE_MS) {
    await sleep(POLL_MS);
    const rows = (await loadChapters(fams)).filter((r) => isMainRow(r as Parameters<typeof isMainRow>[0]));
    for (const id of [...pending]) {
      const k = byId.get(id)!;
      const r = rows.find((x) => keyOf(x.family_id, x.storyteller_id, x.block) === id);
      const st = seen.get(id)!;
      if (r) {
        st.polls = r.updated_at === st.at ? st.polls + 1 : 0;
        st.at = r.updated_at;
      }
      // готово: статус итоговый и строка менялась после запуска, либо не менялась 3 опроса подряд (хэш тот же — делать нечего)
      if (r && SETTLED.has(r.status) && (Date.parse(r.updated_at) > t0 || st.polls >= 3)) pending.delete(id);
      // цепочка на сайте оборвалась (функцию убили) — как таймер, зовём шаг снова
      else if (Date.now() - st.fired > 4 * 60_000 && st.polls >= 8) {
        st.fired = Date.now();
        await fire(k);
      }
    }
  }
  log(`${what}: разделов ${keys.length}, дошло до итога ${keys.length - pending.size}, не успело ${pending.size} (за ${Math.round((Date.now() - t0) / 60_000)} мин)`);
  return { settled: keys.length - pending.size, total: keys.length };
}

// ---------------- запуск ----------------

const OFF = `!${FLAG}`;

/** on: имя в labs, запрета нет; off: имени нет, запрет "!имя" — он сильнее FLAGS_ON=* сайта (lib/flags/core.ts). */
async function setLabs(f: FamilyRow, on: boolean): Promise<void> {
  const labs = new Set(f.labs ?? []);
  labs.delete(FLAG);
  labs.delete(OFF);
  labs.add(on ? FLAG : OFF);
  await write("PATCH", `families?id=eq.${f.id}`, { labs: [...labs] });
  f.labs = [...labs];
}

const mainHashes = (rows: readonly ChapterRowLite[]) => new Map(rows.filter((r) => isMainRow(r as Parameters<typeof isMainRow>[0])).map((r) => [r.id, r.source_hash]));
const changedHashes = (a: Map<string, string>, b: Map<string, string>) => [...b].filter(([id, h]) => a.get(id) !== h).length;

function summary(md: string): void {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
}

async function main(): Promise<void> {
  await assertStaging();
  const all = await loadFamilies();

  if (RAW.toLowerCase() === "list") {
    log("### Семьи staging (id — 8 символов; только числа)");
    log("| семья | готовых рассказов | кандидатов на перенос по субъекту | строк глав | флаг в labs |");
    log("| --- | --- | --- | --- | --- |");
    const ids = all.map((f) => f.id);
    const [stories, chapters] = await Promise.all([loadStories(ids), loadChapters(ids)]);
    for (const f of all) {
      const mine = stories.filter((s) => s.family_id === f.id);
      if (!mine.length) continue;
      log(`| ${short(f.id)} | ${mine.length} | ${kinStories(mine).length} | ${chapters.filter((c) => c.family_id === f.id).length} | ${(f.labs ?? []).includes(FLAG) ? "да" : "нет"} |`);
    }
    summary(outLines.join("\n"));
    return;
  }

  const fams = pick(all);
  if (!fams.length) throw new Error("ни одна семья из Q2_FAMILIES не найдена на staging (list — покажет, какие есть)");
  const ids = fams.map((f) => f.id);
  const stories = await loadStories(ids);
  const keys = sectionKeys(stories);
  log(`семей: ${fams.map((f) => short(f.id)).join(", ")}; разделов с готовыми рассказами: ${keys.length}; кандидатов на перенос по субъекту: ${kinStories(stories).length}`);
  if (keys.length > MAX_CHAPTERS) throw new Error(`разделов ${keys.length} > Q2_MAX_CHAPTERS ${MAX_CHAPTERS} — выберите меньше семей или поднимите предел`);

  let before: Snapshot;
  if (!APPLY) {
    before = snapshotOf(await loadChapters(ids), stories);
    log("\n### План (dry run): «до» по уже собранным главам; ничего не записано");
    log(renderTable(before, before).replace("после (assembler_q1)", "— (apply не запускали)"));
    log(`\nApply: ${BASELINE ? "флаг выключить → пересобрать заново → «до»; " : ""}включить ${FLAG} через labs → пересобрать → «после». Разделов в плане: ${keys.length}.`);
    summary(outLines.join("\n"));
    return;
  }
  if (!CRON_SECRET) throw new Error("для пересборки нужен CRON_SECRET сайта staging");

  const start = mainHashes(await loadChapters(ids));
  let off = start;
  if (BASELINE) {
    log("\n— «до»: флаг выключен семьям (запрет в labs), главы пересобираются на текущем коде и промптах");
    for (const f of fams) await setLabs(f, false);
    await rebuild(keys, "до");
    off = mainHashes(await loadChapters(ids));
    log(`флаг переключился: у ${changedHashes(start, off)} из ${off.size} глав хэш источника изменился (было — как собрано раньше)`);
  }
  before = snapshotOf(await loadChapters(ids), stories);

  log("\n— «после»: assembler_q1 включён через labs (запрет снят), главы пересобираются");
  for (const f of fams) await setLabs(f, true);
  await rebuild(keys, "после");
  // разделы-получатели перенесённых рассказов (без своих рассказов) — как их будит таймер
  const extra = receiverBlocks(await loadChapters(ids)).filter((k) => !keys.some((x) => keyOf(x.family, x.teller, x.block) === keyOf(k.family, k.teller, k.block)));
  if (extra.length) await rebuild(extra, "после, разделы-получатели");
  const afterRows = await loadChapters(ids);
  const flipped = changedHashes(off, mainHashes(afterRows));
  log(`флаг переключился: у ${flipped} из ${mainHashes(afterRows).size} глав хэш источника изменился относительно «до»${flipped ? "" : " — ВНИМАНИЕ: флаг не сработал, сравнение недействительно"}`);
  const after = snapshotOf(afterRows, stories);

  log("\n### Сравнение «до / после» (тестовые семьи staging, только числа)");
  log(renderTable(before, after));
  log(`\nQ2_RESULT ${JSON.stringify({ families: fams.length, sections: keys.length, baseline: BASELINE, before, after })}`);
  summary(outLines.join("\n"));
}

main().catch((e) => {
  console.error(`q2-assembler-compare: ${(e as Error).message}`);
  process.exit(1);
});
