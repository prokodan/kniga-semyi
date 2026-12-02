import { after, NextResponse } from "next/server";
import { ai } from "@/lib/ai";
import { fireChapter } from "@/lib/book/assemble/fire";
import { dueChapters, runChapterUnit, type ChapterKey } from "@/lib/book/assemble/job";
import { getDb } from "@/lib/db";
import { env, isSupabaseConfigured } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// #447 (флаг book_assembler): POST /api/cron/assemble — сборка главы (раздела) из готовых историй, слой book_chapters.
// Вызывает таймер конвейера (/api/cron/kick раз в 5 мин, тот же секрет «Authorization: Bearer CRON_SECRET»):
//   без тела           — найти разделы, которым пора (dueChapters), и запустить по заходу на каждый;
//   {family, storyteller, block} — один шаг главы (сборка → повтор → оценщик → перевод), следующий шаг — своей функцией.
// ?dry=1 — только показать, что сделали бы. Ответ — счётчики и начала id, без токенов и текстов.
const FUNCTION_BUDGET_MS = 52_000;
// сборка → повтор → оценщик → переводы → обратные переводы (#494) → связка → переводы связки (волна 3a) → «Наказ» (#548)
const MAX_CHAIN = 18;

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

const short = (k: ChapterKey) => `${k.familyId.slice(0, 8)}/${k.block}`;

async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  const started = Date.now();
  const url = new URL(req.url);
  const dry = url.searchParams.get("dry") === "1";
  try {
    const body = req.method === "POST" ? ((await req.json().catch(() => ({}))) as Record<string, unknown>) : {};
    const db = getDb();
    if (typeof body.family === "string" && typeof body.storyteller === "string" && typeof body.block === "string") {
      if (!(LIFE_BLOCKS as readonly string[]).includes(body.block)) return json({ error: "bad_request", message: "нет такого раздела" }, 400);
      const key: ChapterKey = { familyId: body.family, storytellerId: body.storyteller, block: body.block as LifeBlock };
      if (dry) return json({ ok: true, dry_run: true, chapter: short(key) });
      const res = await runChapterUnit(db, ai, key, { deadline: started + FUNCTION_BUDGET_MS });
      const depth = Number(req.headers.get("x-assemble-chain") ?? 0) || 0;
      console.log(`[assemble] ${short(key)} ${res.unit} → ${res.status}${res.more ? " (дальше)" : ""}`);
      if (res.more && depth < MAX_CHAIN) {
        try {
          after(() => fireChapter(url.origin, secret, key, depth + 1));
        } catch {
          // вне запроса Next — следующий шаг сделает таймер
        }
      }
      // волна 3a: эта глава готова, а связка следующей главы устарела — её шаг своей функцией
      if (res.also) {
        const next = res.also;
        try {
          // своя цепочка с нуля: вперёд по главам, назад не возвращается (после шага ключ связки совпадает)
          after(() => fireChapter(url.origin, secret, next, 0));
        } catch {
          // вне запроса Next — подхватит кнопка «Собрать главы семьи сейчас»
        }
      }
      return json({ ok: true, chapter: short(key), unit: res.unit, status: res.status, more: res.more, ms: Date.now() - started });
    }
    const due = await dueChapters(db);
    if (!dry) await Promise.all(due.map((k) => fireChapter(url.origin, secret, k)));
    if (due.length) console.log(`[assemble] к сборке: ${due.map(short).join(", ")}`);
    return json({ ok: true, dry_run: dry, due: due.map(short), ms: Date.now() - started });
  } catch (e) {
    console.error("[assemble]", (e as Error).message);
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

export const POST = handle;
export const GET = handle;
