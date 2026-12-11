// Д1: книги-примеры для «Показа 2.0» АКНЦ — вымышленные семьи «Тен» и «Огай» (fixtures/examples/families.ts), ТОЛЬКО staging.
//
// Книги собирает НАСТОЯЩИЙ конвейер сайта staging (ИИ — как на превью: AI_MODE, маршруты ai_routes, бюджет staging, кэш ai_cache):
//   1) семья (киоск, is_demo, archive_consent), рассказчик с согласием, сессия киоска (закончена) и ответы рассказчика —
//      строки stories в статусе editing с готовым transcript (как текстовый ответ: шаг расшифровки пропускается);
//   2) каждая история — POST <сайт>/api/stories/:id/process со служебным токеном HMAC(CRON_SECRET, семья) (как kick-stuck):
//      edit → translate ko, дальше сайт ведёт шаги сам; скрипт опрашивает stories и подталкивает застрявшие;
//   3) каждая глава — POST <сайт>/api/cron/assemble {family, storyteller, block} с Bearer CRON_SECRET (как q2 и таймер):
//      сборка → проверки ОТК → оценщик → перевод → обратный перевод → связка → «Наказ»; скрипт опрашивает book_chapters.
// Предохранители: seedFixtureBlocked (облачная база — только SEED_FIXTURE_TARGET=staging); /api/health сайта: env = preview и
// supabase_ref = база из URL; пишем и удаляем ТОЛЬКО две семьи из STAGING_EXAMPLE_IDS. Прод не трогается никогда.
// В лог и Summary — только числа, разделы, статусы и короткие id (8 символов): тексты вымышленные, но в лог их всё равно не пишем.
//
// Режимы (EXAMPLES_MODE):
//   seed     — (по умолчанию) снести и создать обе семьи заново, прогнать истории и главы;
//   resume   — ничего не удалять: дотолкнуть неготовые истории и собрать главы (после «ИИ недоступен» / бюджета);
//   chapters — истории не трогать, пересобрать главы (EXAMPLES_BLOCKS: «ten:love,ogai:work» или пусто — все);
//   status   — только таблица глав (ничего не пишет).
// Запуск: Actions → seed-fixture → mode = examples (+ examples_mode, examples_blocks).
import { createHmac } from "node:crypto";
import { appendFileSync } from "node:fs";
import { EXAMPLE_FAMILIES, exampleStoryId, type ExampleFamily } from "@/fixtures/examples/families";
import { QUESTIONS } from "@/content/questions/bank";
import { STAGING_EXAMPLE_IDS, seedFixtureBlocked } from "@/lib/fixture";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SITE = (process.env.PROD_URL ?? "").replace(/\/+$/, ""); // workflow кладёт сюда STAGING_URL (только если ref совпал)
const CRON_SECRET = (process.env.CRON_SECRET ?? "").trim();
const MODE = (process.env.EXAMPLES_MODE ?? "seed").trim() || "seed";
const BLOCKS_RAW = (process.env.EXAMPLES_BLOCKS ?? "").trim();
const STORY_PHASE_MS = Number(process.env.EXAMPLES_STORY_MIN || 20) * 60_000;
const CHAPTER_PHASE_MS = Number(process.env.EXAMPLES_CHAPTER_MIN || 25) * 60_000;
const PARALLEL = Number(process.env.EXAMPLES_PARALLEL || 3);
const POLL_MS = 20_000;

const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// у примеров общий префикс id — для различимости в логе берём конец (8 символов)
const short = (id: string) => id.slice(-8);
const out: string[] = [];
const log = (l = "") => {
  out.push(l);
  console.log(l);
};
const inList = (ids: readonly string[]) => `in.(${ids.join(",")})`;

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`${SB}/rest/v1/${path}`, { headers: H, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${path.split("?")[0]}: HTTP ${res.status}`);
  return (await res.json()) as T;
}
async function write(method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<void> {
  const res = await fetch(`${SB}/rest/v1/${path}`, {
    method,
    headers: { ...H, Prefer: "return=minimal" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${method} ${path.split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
}

// ---------------- защита: только staging и только две семьи-примера ----------------

async function assertStaging(): Promise<void> {
  const blocked = seedFixtureBlocked();
  if (blocked) throw new Error(`отказ: ${blocked}`);
  if (!SB || !KEY || !SITE || !CRON_SECRET) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PROD_URL (= STAGING_URL) и CRON_SECRET");
  const res = await fetch(`${SITE}/api/health`, { signal: AbortSignal.timeout(30_000) });
  const j = (await res.json().catch(() => ({}))) as { env?: unknown; supabase_ref?: unknown };
  const ref = new URL(SB).hostname.split(".")[0]!.slice(0, 6);
  if (j.env !== "preview") throw new Error(`сайт не staging: /api/health env=${String(j.env)} — выходим, ничего не тронуто`);
  if (j.supabase_ref !== ref) throw new Error("сайт смотрит в другую базу, чем STAGING_SUPABASE_URL — выходим, ничего не тронуто");
  const ids = EXAMPLE_FAMILIES.map((f) => f.family.id);
  if (ids.length !== 2 || ids.some((x) => !STAGING_EXAMPLE_IDS.includes(x))) throw new Error("список примеров разошёлся с lib/fixture — выходим");
  log(`staging: сайт env=preview, база ${ref}…; семьи-примеры: ${ids.map(short).join(", ")}`);
}

// ---------------- 1. семьи и ответы ----------------

const at = (minutes: number) => new Date(Date.parse("2026-12-11T15:00:00+05:00") + minutes * 60_000).toISOString();
const questionText = (qid: string) => QUESTIONS.find((q) => q.id === qid)?.ru ?? null;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** Длительность «записи» — как если бы рассказчик говорил ≈ 110 слов в минуту */
const secs = (s: string) => Math.max(15, Math.round((words(s) / 110) * 60));

function storyRows(f: ExampleFamily, fi: number) {
  return f.answers.map((a, i) => ({
    id: exampleStoryId(fi + 1, i),
    family_id: f.family.id,
    storyteller_id: f.storyteller.id,
    session_id: f.session_id,
    parent_story_id: null,
    question_id: a.question_id,
    question_text: questionText(a.question_id),
    block: a.block,
    audio_url: null,
    duration_sec: secs(a.text) + (a.followups ?? []).reduce((n, x) => n + secs(x.answer), 0),
    transcript: a.text,
    followups: (a.followups ?? []).map(({ question, answer }) => ({ question, answer })),
    status: "editing",
    error: null,
    sort_order: null,
    created_at: at(fi * 120 + i * 4),
  }));
}

async function seedFamilies(): Promise<void> {
  const ids = EXAMPLE_FAMILIES.map((f) => f.family.id);
  await write("DELETE", `families?id=${inList(ids)}`); // каскадом — рассказчики, сессии, истории, главы, словарь
  log(`прошлые примеры удалены (если были): ${ids.map(short).join(", ")}`);
  for (const [fi, f] of EXAMPLE_FAMILIES.entries()) {
    await write("POST", "families", { ...f.family, created_at: at(fi * 120 - 10) });
    await write("POST", "storytellers", { ...f.storyteller, consent_audio_url: null, created_at: at(fi * 120 - 9) });
    await write("POST", "sessions", {
      id: f.session_id,
      family_id: f.family.id,
      storyteller_id: f.storyteller.id,
      mode: "kiosk",
      volunteer_id: null,
      state: {
        covered_blocks: [...new Set(f.answers.map((a) => a.block))],
        answered_question_ids: f.answers.map((a) => a.question_id),
        finished: true,
      },
      started_at: at(fi * 120 - 8),
      ended_at: at(fi * 120 + f.answers.length * 4 + 2),
    });
    const rows = storyRows(f, fi);
    await write("POST", "stories", rows);
    log(`семья ${short(f.family.id)}: ответов ${rows.length}, разделов ${new Set(rows.map((r) => r.block)).size}`);
  }
}

// ---------------- 2. истории: конвейер сайта ----------------

const systemToken = (familyId: string) => createHmac("sha256", CRON_SECRET).update(`system:${familyId.toLowerCase()}`, "utf8").digest("hex");

async function kick(storyId: string, familyId: string): Promise<string> {
  try {
    const res = await fetch(`${SITE}/api/stories/${storyId}/process`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": systemToken(familyId) },
      body: "{}",
      signal: AbortSignal.timeout(70_000),
    });
    const j = (await res.json().catch(() => ({}))) as { status?: string; queued?: boolean; running?: boolean; waiting?: string; error?: string; message?: string };
    // ответ сайта без текстов: статус, флажки и код ошибки (message — служебная фраза конвейера, не текст рассказа)
    return `HTTP ${res.status} ${j.status ?? "—"}${j.queued ? " (очередь)" : ""}${j.running ? " (идёт)" : ""}${j.waiting ? ` (ждёт: ${j.waiting})` : ""}${j.error ? ` [${j.error}: ${(j.message ?? "").slice(0, 80)}]` : ""}`;
  } catch {
    return "таймаут ответа"; // шаг мог пройти; проверит опрос
  }
}

type StoryState = { id: string; family_id: string; status: string; step_started_at: string | null; updated_at?: string };

async function runStories(): Promise<void> {
  const ids = EXAMPLE_FAMILIES.map((f) => f.family.id);
  const load = () => rest<StoryState[]>(`stories?select=id,family_id,status,step_started_at&family_id=${inList(ids)}&parent_story_id=is.null&limit=200`);
  let rows = await load();
  log(`историй: ${rows.length} — запускаю конвейер на сайте (по ${PARALLEL})`);
  for (let i = 0; i < rows.length; i += PARALLEL) {
    const res = await Promise.all(rows.slice(i, i + PARALLEL).map((s) => kick(s.id, s.family_id)));
    console.log(`  запуск ${rows.slice(i, i + PARALLEL).map((s) => short(s.id)).join(", ")} → ${res.join(" | ")}`);
    if (i === 0 && res.every((r) => /^HTTP (401|403|404)/.test(r))) throw new Error(`сайт не принял запуск истории: ${res[0]} — проверьте CRON_SECRET превью`);
    await sleep(1500);
  }
  const t0 = Date.now();
  const lastMove = new Map<string, { status: string; at: number }>();
  for (;;) {
    await sleep(POLL_MS);
    rows = await load();
    const count = (st: string) => rows.filter((r) => r.status === st).length;
    const ready = count("ready");
    const failed = count("failed");
    console.log(`… ${Math.round((Date.now() - t0) / 1000)} с: ready ${ready}, failed ${failed}, в работе ${rows.length - ready - failed}`);
    if (ready + failed === rows.length) break;
    if (Date.now() - t0 > STORY_PHASE_MS) {
      log(`⚠ время фазы историй вышло: ready ${ready} из ${rows.length}`);
      break;
    }
    // подтолкнуть то, что стоит на одном статусе дольше 3 мин без аренды шага (как kick-stuck)
    const now = Date.now();
    for (const r of rows) {
      if (r.status === "ready" || r.status === "failed") continue;
      const prev = lastMove.get(r.id);
      if (!prev || prev.status !== r.status) {
        lastMove.set(r.id, { status: r.status, at: now });
        continue;
      }
      const leased = r.step_started_at && now - Date.parse(r.step_started_at) < 70_000;
      if (!leased && now - prev.at > 3 * 60_000) {
        const res = await kick(r.id, r.family_id);
        console.log(`  подтолкнул ${short(r.id)} (${r.status}) → ${res}`);
        lastMove.set(r.id, { status: r.status, at: now });
      }
    }
  }
  const failed = rows.filter((r) => r.status === "failed");
  // упавшие — ещё раз с restart (одна попытка)
  for (const r of failed) {
    try {
      await fetch(`${SITE}/api/stories/${r.id}/process`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": systemToken(r.family_id) },
        body: JSON.stringify({ restart: true }),
        signal: AbortSignal.timeout(70_000),
      });
    } catch {
      /* проверит фаза глав */
    }
  }
  log(`истории: ready ${rows.filter((r) => r.status === "ready").length} из ${rows.length}${failed.length ? `, упали ${failed.length} (перезапущены): ${failed.map((r) => short(r.id)).join(", ")}` : ""}`);
}

// ---------------- 3. главы ----------------

interface Key {
  family: string;
  teller: string;
  block: LifeBlock;
  fkey: ExampleFamily["key"];
}

function chapterKeys(): Key[] {
  const wanted = BLOCKS_RAW
    ? new Set(
        BLOCKS_RAW.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      )
    : null;
  const keys: Key[] = [];
  for (const f of EXAMPLE_FAMILIES) {
    for (const block of LIFE_BLOCKS) {
      if (!f.answers.some((a) => a.block === block)) continue;
      if (wanted && !wanted.has(`${f.key}:${block}`) && !wanted.has(f.key)) continue;
      keys.push({ family: f.family.id, teller: f.storyteller.id, block, fkey: f.key });
    }
  }
  return keys;
}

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

type ChapterRow = {
  family_id: string;
  block: LifeBlock;
  lang: string;
  status: string;
  attempts: number;
  scores: Record<string, unknown> | null;
  checks: { check: string; severity: string }[] | null;
  review: unknown;
  updated_at: string;
};

const loadChapters = () =>
  rest<ChapterRow[]>(`book_chapters?select=family_id,block,lang,status,attempts,scores,checks,review,updated_at&family_id=${inList(EXAMPLE_FAMILIES.map((f) => f.family.id))}&limit=500`);

const SETTLED = new Set(["ready", "rejected", "failed"]);
const settled = (rows: readonly ChapterRow[], k: Key) => {
  const mine = rows.filter((r) => r.family_id === k.family && r.block === k.block);
  const ru = mine.find((r) => r.lang === "ru");
  const ko = mine.find((r) => r.lang === "ko");
  if (!ru || !SETTLED.has(ru.status)) return false;
  if (ru.status !== "ready") return true; // отклонена / упала — перевода не будет
  return Boolean(ko && SETTLED.has(ko.status));
};

async function runChapters(keys: readonly Key[]): Promise<void> {
  log(`глав к сборке: ${keys.length} — POST /api/cron/assemble (по ${PARALLEL})`);
  for (let i = 0; i < keys.length; i += PARALLEL) {
    const codes = await Promise.all(keys.slice(i, i + PARALLEL).map(fire));
    console.log(`  запуск ${keys.slice(i, i + PARALLEL).map((k) => `${k.fkey}:${k.block}`).join(", ")} → ${codes.join(", ")}`);
    await sleep(2000);
  }
  const t0 = Date.now();
  const refired = new Map<string, number>();
  for (;;) {
    await sleep(POLL_MS * 1.5);
    const rows = await loadChapters();
    const done = keys.filter((k) => settled(rows, k)).length;
    console.log(`… ${Math.round((Date.now() - t0) / 1000)} с: глав готово ${done} из ${keys.length}`);
    if (done === keys.length) break;
    if (Date.now() - t0 > CHAPTER_PHASE_MS) {
      log(`⚠ время фазы глав вышло: готово ${done} из ${keys.length}`);
      break;
    }
    // глава без движения > 4 мин — ещё один заход (цепочка на сайте могла оборваться)
    const now = Date.now();
    for (const k of keys) {
      if (settled(rows, k)) continue;
      const mine = rows.filter((r) => r.family_id === k.family && r.block === k.block);
      const last = Math.max(0, ...mine.map((r) => Date.parse(r.updated_at)));
      const id = `${k.family}|${k.block}`;
      if (now - Math.max(last, refired.get(id) ?? t0) > 4 * 60_000) {
        refired.set(id, now);
        console.log(`  повтор ${k.fkey}:${k.block} → ${await fire(k)}`);
      }
    }
  }
}

// ---------------- 4. отчёт: таблица глав (без текстов) ----------------

const SECTION: Record<LifeBlock, string> = {
  roots: "Корни",
  childhood: "Детство",
  youth: "Юность и учёба",
  work: "Работа и дело",
  love: "Семья",
  hardship: "Трудные времена",
  traditions: "Традиции и кухня",
  legacy: "Наказ внукам",
};

function judgeOf(scores: Record<string, unknown> | null): string {
  const j = (scores?.judge ?? null) as { mean?: number; avg?: number; score?: number } | null;
  const pw = (scores?.pairwise ?? null) as { winner?: string; verdict?: string } | null;
  const n = j?.mean ?? j?.avg ?? j?.score;
  const parts = [typeof n === "number" ? `оценщик ${n.toFixed(1)}` : null, pw?.winner ? `попарно: ${pw.winner}` : pw?.verdict ? `попарно: ${pw.verdict}` : null].filter(Boolean);
  return parts.join(", ") || "—";
}

async function report(): Promise<void> {
  const rows = await loadChapters();
  const stories = await rest<{ family_id: string; status: string }[]>(`stories?select=family_id,status&family_id=${inList(EXAMPLE_FAMILIES.map((f) => f.family.id))}&parent_story_id=is.null&limit=200`);
  for (const f of EXAMPLE_FAMILIES) {
    const st = stories.filter((s) => s.family_id === f.family.id);
    log("");
    log(`### Семья ${short(f.family.id)} (${f.key}) — историй ready ${st.filter((s) => s.status === "ready").length} из ${st.length}`);
    log("");
    log("| Глава | RU | KR | ОТК | Флажки |");
    log("| --- | --- | --- | --- | --- |");
    for (const block of LIFE_BLOCKS) {
      if (!f.answers.some((a) => a.block === block)) continue;
      const mine = rows.filter((r) => r.family_id === f.family.id && r.block === block);
      const ru = mine.find((r) => r.lang === "ru");
      const ko = mine.find((r) => r.lang === "ko");
      const flags = [...new Set((ru?.checks ?? []).filter((c) => c.severity !== "info").map((c) => c.check))].slice(0, 5).join(", ") || "—";
      log(`| ${SECTION[block]} | ${ru ? `${ru.status} (попыток ${ru.attempts})` : "нет"} | ${ko?.status ?? "нет"} | ${judgeOf(ru?.scores ?? null)} | ${flags} |`);
    }
  }
}

async function main() {
  await assertStaging();
  log(`режим: ${MODE}${BLOCKS_RAW ? `, главы: ${BLOCKS_RAW}` : ""}`);
  if (MODE === "seed") {
    await seedFamilies();
    await runStories();
    await runChapters(chapterKeys());
  } else if (MODE === "resume") {
    await runStories(); // готовые истории сайт отдаёт сразу, без ИИ
    await runChapters(chapterKeys());
  } else if (MODE === "chapters") {
    await runChapters(chapterKeys());
  } else if (MODE !== "status") {
    throw new Error(`неизвестный режим ${MODE}: seed | resume | chapters | status`);
  }
  await report();
}

main()
  .catch((e: unknown) => {
    log(`🔴 ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  })
  .finally(() => {
    const file = process.env.GITHUB_STEP_SUMMARY;
    if (file) appendFileSync(file, `## Д1: книги-примеры staging\n\n${out.join("\n")}\n`);
  });
