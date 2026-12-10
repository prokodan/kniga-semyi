// Фикстура (I12; бывшая «демо v1»): пересоздаёт семью Ким и киоск Ли целиком за секунды.
// 2B: только локально, в CI (e2e) и на staging. В проде больше не создаётся: демо прода — «Пак» и «Хан»
// (lib/demo), их не пересоздают. Предохранитель — seedFixtureBlocked (lib/fixture): сайт с VERCEL_ENV=production отказывает, CLI
// на облачной базе работает только с SEED_FIXTURE_TARGET=staging (его ставит Actions → seed-fixture).
//   SEED_FIXTURE_TARGET=staging npm run seed:fixture   # ключи staging из .env.local (или env); книгу собирает сайт PROD_URL
//                                          # (без PROD_URL — http://localhost:3000, т.е. запущенный npm run dev)
//   npm run seed:fixture -- --illustrate      # + нарисовать «золотые» картинки сказки через ИИ (один раз, OpenAI)
//   npm run seed:fixture -- --skip-book       # без сборки PDF
// Тот же сброс — кнопкой в /admin и в Actions → seed-fixture (Run workflow).
//
// Что создаётся (ID и токены фиксированные — ссылки и QR после сброса те же, см. fixtures/sample/family.ts):
//   • «Семья Ким · пример»: рассказчик с согласием, сессия интервью, 7 готовых глав RU | KR по банку V0
//     с уточнениями (+ записи-уточнения), книга PDF (I5), сказка с 4 картинками (I8);
//   • «Ли Нина · пример (киоск АКНЦ)»: полная книга с киоска (I4, #202) — 14 глав RU | KR по разделам, словарь имён,
//     книга PDF; archive_consent — видна в кабинете /center (I9). Голоса рассказчицы нет (персонаж вымышленный).
// Удаляется только то, что принадлежит этим двум семьям. «Золотые» файлы в `_demo/` (голос, картинки) не трогаем:
// они нужны, чтобы демо работало без ИИ и при плохом интернете.
import type { SupabaseClient } from "@supabase/supabase-js";
import { seedDeleteFamilies, seedInsert } from "@/lib/db/scripts/seed-fixture";
import { getObjectStore } from "@/lib/db/storage";
import {
  FIXTURE_BOOK_TITLE,
  FIXTURE_ENTITIES,
  FIXTURE_FAMILY,
  FIXTURE_FAMILY_IDS,
  FIXTURE_KIOSK_BOOK_TITLE,
  FIXTURE_KIOSK_ENTITIES,
  FIXTURE_KIOSK_FAMILY,
  FIXTURE_KIOSK_SESSION_ID,
  FIXTURE_KIOSK_STORY,
  FIXTURE_KIOSK_STORY_SEEDS,
  FIXTURE_KIOSK_STORYTELLER,
  FIXTURE_SESSION_ID,
  FIXTURE_STORAGE_PREFIX,
  FIXTURE_STORY_SEEDS,
  FIXTURE_STORYTELLER,
  FIXTURE_TALE,
  FIXTURE_TALE_EXTRA_ID,
  FIXTURE_TALE_STORY_KEYS,
  followupStoryId,
  type FixtureStorySeed,
} from "@/fixtures/sample/family";
import { FIXTURE_TALE_ART } from "@/fixtures/sample/tale-art";
import { listenPath } from "@/lib/book/qr";
import { seedFixtureBlocked } from "@/lib/fixture";
import { TALE_STYLE } from "@/lib/tale/types";

const B = { audio: "audio", books: "books", illustrations: "illustrations" } as const;

/** Ключи голосов, которые можно загрузить в /admin (audio/_demo/<key>.<ext>). */
export const FIXTURE_VOICE_KEYS = [...FIXTURE_STORY_SEEDS.map((s) => s.key), FIXTURE_KIOSK_STORY.key, "consent"] as const;

export interface SeedOptions {
  /** Для QR в книге, если не задан PROD_URL */
  origin: string;
  /** http — POST <origin>/api/books/:id/build: собирает сам сайт (там шрифты PDF и секрет подписи QR); skip — без книги */
  book?: "http" | "skip";
  /** Нарисовать недостающие «золотые» картинки сказки через ИИ */
  illustrate?: boolean;
  log?: (message: string) => void;
}

export interface SeedReport {
  ms: number;
  chapters: number;
  followups: number;
  entities: number;
  voices: { found: number; total: number; missing: string[] };
  tale: { pages: number; source: "golden" | "ai" | "bundled" | "mixed" };
  book: SeedBook;
  kiosk: { stories: number; entities: number; book: SeedBook };
}

type SeedBook = { status: string; pages: number | null; error: string | null };

// ---------------- хранилище ----------------

async function removeTree(db: SupabaseClient, bucket: string, prefix: string, depth = 0): Promise<number> {
  if (depth > 3) return 0;
  const store = getObjectStore(db);
  const data = await store.list(bucket, prefix, { limit: 1000 }).catch((e: unknown) => {
    throw new Error(`хранилище ${bucket}/${prefix}: ${e instanceof Error ? e.message : String(e)}`);
  });
  const files: string[] = [];
  let removed = 0;
  for (const e of data) {
    const path = `${prefix}/${e.name}`;
    if (e.isFolder) removed += await removeTree(db, bucket, path, depth + 1); // папка
    else files.push(path);
  }
  if (files.length) {
    await store.delete(bucket, files).catch((e: unknown) => {
      throw new Error(`удаление ${bucket}/${prefix}: ${e instanceof Error ? e.message : String(e)}`);
    });
  }
  return removed + files.length;
}

/** «Золотые» файлы папки: имя без расширения → путь. */
async function golden(db: SupabaseClient, bucket: string, folder: string): Promise<Map<string, string>> {
  const data = await getObjectStore(db).list(bucket, folder, { limit: 200 }).catch((e: unknown) => {
    throw new Error(`хранилище ${bucket}/${folder}: ${e instanceof Error ? e.message : String(e)}`);
  });
  const out = new Map<string, string>();
  for (const f of data) {
    if (f.isFolder) continue;
    out.set(f.name.replace(/\.[a-z0-9]+$/i, ""), `${folder}/${f.name}`);
  }
  return out;
}

const extOf = (path: string) => path.split(".").pop()!.toLowerCase();

// ---------------- строки ----------------

function must<T>(what: string, r: { error: { message: string } | null; data?: T }): T | undefined {
  if (r.error) throw new Error(`${what}: ${r.error.message}`);
  return r.data;
}

/** Результат записи в хранилище в виде `{ error }` для `must`. */
const stored = (p: Promise<unknown>): Promise<{ error: { message: string } | null }> =>
  p.then(
    () => ({ error: null }),
    (e: unknown) => ({ error: { message: e instanceof Error ? e.message : String(e) } }),
  );

const at = (minutes: number) => new Date(Date.parse("2026-11-20T10:00:00+05:00") + minutes * 60_000).toISOString();

function storyRows(seed: FixtureStorySeed, opts: { family_id: string; storyteller_id: string; session_id: string; voice: Map<string, string>; i: number }) {
  const t = opts.i * 15;
  const main = {
    id: seed.id,
    family_id: opts.family_id,
    storyteller_id: opts.storyteller_id,
    session_id: opts.session_id,
    parent_story_id: null,
    question_id: seed.question_id,
    block: seed.block,
    audio_url: opts.voice.get(seed.key) ?? null,
    duration_sec: seed.duration_sec,
    transcript: seed.transcript,
    text_ru: seed.edit.text_ru,
    text_ko: seed.translate.text_ko,
    title: seed.edit.title,
    title_ko: seed.translate.title_ko,
    quote: seed.edit.quote,
    quote_ko: seed.translate.quote_ko,
    facts: seed.facts,
    followups: seed.followups.map(({ question, answer }) => ({ question, answer })),
    status: "ready",
    error: null,
    sort_order: null,
    created_at: at(t),
  };
  return { main, minutes: t };
}

// ---------------- главное ----------------

export async function seedFixture(opts: SeedOptions): Promise<SeedReport> {
  // 2B: в проде фикстуру не создаём (и не удаляем им по пути чужое) — отказ до первого запроса к базе
  const blocked = seedFixtureBlocked();
  if (blocked) throw new Error(`seed:fixture отказ: ${blocked}`);
  const started = Date.now();
  const log = opts.log ?? ((m: string) => console.info(m));
  const { getDb } = await import("@/lib/db");
  const db = getDb();

  // 1. Снести прошлое демо: файлы семей и строки (каскадом — рассказчики, сессии, истории, книги, допы, заказы)
  let removed = 0;
  for (const id of FIXTURE_FAMILY_IDS) for (const bucket of Object.values(B)) removed += await removeTree(db, bucket, id);
  must("удаление демо-семей", await seedDeleteFamilies(db, [...FIXTURE_FAMILY_IDS]));
  log(`демо очищено: файлов ${removed}`);

  // 2. Голоса из audio/_demo (загружаются в /admin, только с согласием)
  const voice = await golden(db, B.audio, FIXTURE_STORAGE_PREFIX);
  const wanted = [...FIXTURE_STORY_SEEDS.map((s) => s.key), FIXTURE_KIOSK_STORY.key];
  const missing = wanted.filter((k) => !voice.has(k));

  // 3. Семья Ким
  must(
    "семья",
    await seedInsert(db, "families", { ...FIXTURE_FAMILY, created_at: at(-60) }),
  );
  must(
    "рассказчик",
    await seedInsert(db, "storytellers", { ...FIXTURE_STORYTELLER, consent_audio_url: voice.get("consent") ?? null, created_at: at(-50) }),
  );
  const answered = FIXTURE_STORY_SEEDS.map((s) => s.question_id);
  must(
    "сессия",
    await seedInsert(db, "sessions", {
      id: FIXTURE_SESSION_ID,
      family_id: FIXTURE_FAMILY.id,
      storyteller_id: FIXTURE_STORYTELLER.id,
      mode: "family",
      state: {
        covered_blocks: [...new Set(FIXTURE_STORY_SEEDS.map((s) => s.block))],
        answered_question_ids: answered,
        // следующим агент спросит «Кто помогал вашей семье, когда было трудно?» — для живой записи на сцене
        current_question_id: "hardship-01",
        followups_asked: 0,
        current_story_id: null,
        pending_followup: null,
        recent_answers: FIXTURE_STORY_SEEDS.slice(-3).map((s) => s.transcript.slice(0, 200)),
      },
      started_at: at(-40),
      ended_at: at(FIXTURE_STORY_SEEDS.length * 15),
    }),
  );

  const mains = [];
  const children = [];
  for (const [i, seed] of FIXTURE_STORY_SEEDS.entries()) {
    const { main, minutes } = storyRows(seed, { family_id: FIXTURE_FAMILY.id, storyteller_id: FIXTURE_STORYTELLER.id, session_id: FIXTURE_SESSION_ID, voice, i });
    mains.push(main);
    for (const [j, f] of seed.followups.entries()) {
      children.push({
        id: followupStoryId(i, j),
        family_id: FIXTURE_FAMILY.id,
        storyteller_id: FIXTURE_STORYTELLER.id,
        session_id: FIXTURE_SESSION_ID,
        parent_story_id: seed.id,
        question_id: seed.question_id,
        block: seed.block,
        audio_url: voice.get(`${seed.key}-f${j + 1}`) ?? null,
        duration_sec: f.duration_sec,
        transcript: f.answer,
        status: "ready",
        created_at: at(minutes + 5 + j),
      });
    }
  }
  must("главы", await seedInsert(db, "stories", mains));
  must("уточнения", await seedInsert(db, "stories", children));

  // 3б. Словарь имён (#125): как после сборки глав (#102), source=auto. Сброс пересоздаёт — каскад от семьи.
  const storyIdByKey = new Map(FIXTURE_STORY_SEEDS.map((s) => [s.key, s.id]));
  must(
    "словарь имён",
    await seedInsert(db, "family_entities", 
      FIXTURE_ENTITIES.map((e) => ({
        family_id: FIXTURE_FAMILY.id,
        kind: e.kind,
        name_ru: e.name_ru,
        name_ko: e.name_ko,
        description: e.description,
        story_ids: e.stories.map((k) => storyIdByKey.get(k)!),
        source: "auto",
      })),
    ),
  );

  // 4. Киоск АКНЦ → кабинет центра
  must("семья киоска", await seedInsert(db, "families", { ...FIXTURE_KIOSK_FAMILY, created_at: at(185) }));
  must(
    "рассказчик киоска",
    await seedInsert(db, "storytellers", { ...FIXTURE_KIOSK_STORYTELLER, consent_audio_url: null, created_at: at(186) }),
  );
  must(
    "сессия киоска",
    await seedInsert(db, "sessions", {
      id: FIXTURE_KIOSK_SESSION_ID,
      family_id: FIXTURE_KIOSK_FAMILY.id,
      storyteller_id: FIXTURE_KIOSK_STORYTELLER.id,
      mode: "kiosk",
      volunteer_id: null,
      state: {
        covered_blocks: [...new Set(FIXTURE_KIOSK_STORY_SEEDS.map((s) => s.block))],
        answered_question_ids: FIXTURE_KIOSK_STORY_SEEDS.map((s) => s.question_id),
        finished: true,
      },
      started_at: at(188),
      ended_at: at(215),
    }),
  );
  const kioskRows = FIXTURE_KIOSK_STORY_SEEDS.map(
    (seed, i) =>
      storyRows(seed, {
        family_id: FIXTURE_KIOSK_FAMILY.id,
        storyteller_id: FIXTURE_KIOSK_STORYTELLER.id,
        session_id: FIXTURE_KIOSK_SESSION_ID,
        voice,
        // асянди — прежнее время записи (i = 14) и последняя; остальные главы — раньше, в той же сессии киоска
        i: seed.key === FIXTURE_KIOSK_STORY.key ? 14 : 13 + (i + 1) / 20,
      }).main,
  );
  must("главы киоска", await seedInsert(db, "stories", kioskRows));
  const kioskIdByKey = new Map(FIXTURE_KIOSK_STORY_SEEDS.map((s) => [s.key, s.id]));
  must(
    "словарь имён киоска",
    await seedInsert(db, "family_entities", 
      FIXTURE_KIOSK_ENTITIES.map((e) => ({
        family_id: FIXTURE_KIOSK_FAMILY.id,
        kind: e.kind,
        name_ru: e.name_ru,
        name_ko: e.name_ko,
        description: e.description,
        story_ids: e.stories.map((k) => kioskIdByKey.get(k)!),
        source: "auto",
      })),
    ),
  );

  // 5. Сказка: текст готов, картинки — «золотые» → ИИ (по флагу) → акварельные SVG из репозитория
  const taleIds = FIXTURE_TALE_STORY_KEYS.map((k) => FIXTURE_STORY_SEEDS.find((s) => s.key === k)!.id);
  must(
    "сказка",
    await seedInsert(db, "extras", {
      id: FIXTURE_TALE_EXTRA_ID,
      family_id: FIXTURE_FAMILY.id,
      type: "tale",
      status: "ready",
      data: { title: FIXTURE_TALE.title, childName: null, storytellerName: FIXTURE_STORYTELLER.name, style: TALE_STYLE, storyIds: taleIds, pages: FIXTURE_TALE.pages, error: null },
    }),
  );
  const taleFolder = `${FIXTURE_STORAGE_PREFIX}/tale`;
  const art = await golden(db, B.illustrations, taleFolder);
  const sources = new Set<string>();
  const ts = Date.now();
  for (const [i, page] of FIXTURE_TALE.pages.entries()) {
    const target = `${FIXTURE_FAMILY.id}/${FIXTURE_TALE_EXTRA_ID}/p${i}-${ts}`;
    let gold = art.get(`p${i}`);
    if (!gold && opts.illustrate) {
      try {
        const { ai } = await import("@/lib/ai");
        const img = await ai.run("illustrate", { prompt: page.illustrationPrompt, style: TALE_STYLE });
        const ext = img.mimeType.includes("png") ? "png" : img.mimeType.includes("jpeg") ? "jpg" : img.mimeType.includes("webp") ? "webp" : "svg";
        gold = `${taleFolder}/p${i}.${ext}`;
        must("золотая картинка", await stored(getObjectStore(db).put(B.illustrations, gold, Buffer.from(img.imageBase64, "base64"), { contentType: img.mimeType, upsert: true })));
        sources.add("ai");
      } catch (e) {
        log(`картинка ${i + 1}: ИИ не нарисовал (${e instanceof Error ? e.message : e}) — беру акварель из репозитория`);
        gold = undefined;
      }
    } else if (gold) sources.add("golden");
    if (gold) {
      must("копия картинки", await stored(getObjectStore(db).copy(B.illustrations, gold, `${target}.${extOf(gold)}`)));
    } else {
      must(
        "картинка сказки",
        await stored(getObjectStore(db).put(B.illustrations, `${target}.svg`, Buffer.from(FIXTURE_TALE_ART[i]!), { contentType: "image/svg+xml", upsert: true })),
      );
      sources.add("bundled");
    }
  }

  // 6. Книги PDF: Ким и киоск (#202). Собирает сайт — там шрифты и секрет подписи QR.
  must("книга", await seedInsert(db, "books", { family_id: FIXTURE_FAMILY.id, status: "draft", title: FIXTURE_BOOK_TITLE, cover: { title: FIXTURE_BOOK_TITLE, elder: "grandfather" } }));
  must(
    "книга киоска",
    await seedInsert(db, "books", { family_id: FIXTURE_KIOSK_FAMILY.id, status: "draft", title: FIXTURE_KIOSK_BOOK_TITLE, cover: { title: FIXTURE_KIOSK_BOOK_TITLE, elder: "grandmother" } }),
  );
  const skip: SeedBook = { status: "skipped", pages: null, error: null };
  const http = (opts.book ?? "http") === "http";
  const book = http ? await buildViaSite(opts.origin, FIXTURE_FAMILY) : skip;
  const kioskBook = http ? await buildViaSite(opts.origin, FIXTURE_KIOSK_FAMILY) : skip;

  const report: SeedReport = {
    ms: Date.now() - started,
    chapters: mains.length,
    followups: children.length,
    entities: FIXTURE_ENTITIES.length,
    voices: { found: wanted.length - missing.length, total: wanted.length, missing },
    tale: { pages: FIXTURE_TALE.pages.length, source: sources.size === 1 ? ([...sources][0] as SeedReport["tale"]["source"]) : "mixed" },
    book,
    kiosk: { stories: kioskRows.length, entities: FIXTURE_KIOSK_ENTITIES.length, book: kioskBook },
  };
  log(
    `демо готово за ${(report.ms / 1000).toFixed(1)} с: глав ${report.chapters}, уточнений ${report.followups}, словарь ${report.entities}, голосов ${report.voices.found}/${report.voices.total}, ` +
      `сказка ${report.tale.pages} стр. (${report.tale.source}), книга ${bookLine(book)}; киоск: глав ${kioskRows.length}, книга ${bookLine(kioskBook)}`,
  );
  return report;
}

const bookLine = (b: SeedBook) => `${b.status}${b.pages ? `, ${b.pages} стр.` : ""}${b.error ? ` — ${b.error}` : ""}`;

async function buildViaSite(origin: string, family: { id: string; access_token: string }): Promise<SeedBook> {
  try {
    const res = await fetch(`${origin.replace(/\/+$/, "")}/api/books/${family.id}/build`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": family.access_token },
      body: "{}",
      signal: AbortSignal.timeout(55_000),
    });
    const j = (await res.json().catch(() => ({}))) as { status?: string; page_count?: number | null; error?: string | null; message?: string };
    return { status: j.status ?? `HTTP ${res.status}`, pages: j.page_count ?? null, error: j.error ?? j.message ?? null };
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    return { status: "failed", pages: null, error: `${why} — сайт ${origin} недоступен? Книгу можно собрать кнопкой на /book/<токен>` };
  }
}

// ---------------- ссылки для проверки ----------------

export interface FixtureLink {
  label: string;
  path: string;
}

/** Ссылки фикстуры (пути от origin). Подпись /listen зависит от LISTEN_SECRET / service-ключа — считать на сервере. */
export function fixtureLinks(): FixtureLink[] {
  const t = FIXTURE_FAMILY.access_token;
  const first = FIXTURE_STORY_SEEDS[0]!;
  return [
    { label: "Семья Ким — кабинет семьи", path: `/f/${t}` },
    { label: "Запись следующего ответа (интервью)", path: `/record/${t}` },
    { label: `Глава «${first.edit.title}» RU | KR + QR`, path: `/chapter/${first.id}?token=${t}` },
    { label: "Голос по QR (без токена)", path: listenPath(first.id) },
    { label: "Словарь имён семьи", path: `/f/${t}/names` },
    { label: "Книга — экран", path: `/book/${t}` },
    { label: "Книга — PDF", path: `/api/books/${FIXTURE_FAMILY.id}/pdf?token=${t}` },
    { label: "Сказка для внуков", path: `/extras/${t}/tale` },
    { label: "Допы", path: `/extras/${t}` },
    { label: "Оплата (демо)", path: `/checkout/${t}` },
    { label: "История с киоска АКНЦ — глава", path: `/chapter/${FIXTURE_KIOSK_STORY.id}?token=${FIXTURE_KIOSK_FAMILY.access_token}` },
    { label: "Киоск «Ли Нина» — кабинет семьи", path: `/f/${FIXTURE_KIOSK_FAMILY.access_token}` },
    { label: "Киоск «Ли Нина» — книга, экран", path: `/book/${FIXTURE_KIOSK_FAMILY.access_token}` },
    { label: "Киоск «Ли Нина» — книга, PDF", path: `/api/books/${FIXTURE_KIOSK_FAMILY.id}/pdf?token=${FIXTURE_KIOSK_FAMILY.access_token}` },
    { label: "Киоск АКНЦ (KIOSK_PIN)", path: "/kiosk" },
    { label: "Кабинет центра — семьи (ADMIN_PIN)", path: "/center/families" },
  ];
}

// ---------------- CLI ----------------

async function main() {
  const path = await import("node:path");
  const fs = await import("node:fs");
  for (const f of [".env.local", ".env"]) {
    const p = path.join(process.cwd(), f);
    if (fs.existsSync(p)) process.loadEnvFile(p);
  }
  // lib/db и lib/book помечены server-only (условие react-server есть только в сборке Next) — в CLI глушим метку.
  const { createRequire } = await import("node:module");
  const req = createRequire(path.join(process.cwd(), "package.json"));
  const marker = req.resolve("server-only");
  req.cache[marker] = { id: marker, filename: marker, loaded: true, exports: {} } as NodeJS.Module;

  const args = new Set(process.argv.slice(2));
  // Книгу собирает сам сайт (PROD_URL; без него — локальный npm run dev): там шрифты PDF и секрет подписи QR.
  const origin = process.env.PROD_URL?.trim() || "http://localhost:3000";
  const report = await seedFixture({ origin, book: args.has("--skip-book") ? "skip" : "http", illustrate: args.has("--illustrate") });

  const lines = [
    `### Фикстура пересоздана за ${(report.ms / 1000).toFixed(1)} с`,
    `- глав RU | KR: ${report.chapters}, записей-уточнений: ${report.followups}, словарь имён: ${report.entities}`,
    `- киоск «Ли Нина»: глав ${report.kiosk.stories}, словарь имён: ${report.kiosk.entities}, книга: ${bookLine(report.kiosk.book)}`,
    `- голос: ${report.voices.found} из ${report.voices.total}${report.voices.missing.length ? ` (нет: ${report.voices.missing.join(", ")} — загрузить в /admin)` : ""}`,
    `- сказка: ${report.tale.pages} стр., картинки — ${report.tale.source}`,
    `- книга: ${bookLine(report.book)}`,
    "",
    ...fixtureLinks().map((l) => `- ${l.label}: ${origin.replace(/\/+$/, "")}${l.path}`),
  ];
  console.info(lines.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
  for (const b of [report.book, report.kiosk.book]) if (b.status !== "ready" && b.status !== "skipped") process.exitCode = 1;
}

if (process.argv[1] && /seed-fixture\.ts$/.test(process.argv[1])) {
  main().catch((e) => {
    console.error("seed:fixture упал:", e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
