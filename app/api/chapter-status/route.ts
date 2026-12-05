import { after, NextResponse } from "next/server";
import { fireRefresh, loadFastView, sqlRefreshStore } from "@/lib/book/assemble/refresh";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

export const dynamic = "force-dynamic";

// Чат T (флаг chapter_fast): GET /api/chapter-status?section=<раздел> (x-family-token) — лёгкая ручка опроса страницы
// раздела раз в 5 с: { state: busy | idle, kind: first | update, stage: assemble | check | translate, version }.
// Два запроса к базе (семья и первый рассказчик) + очередь и строки глав раздела; рассказы и тексты не читаем.
// Заодно запускает созревшую отметку, которую никто не захватил (захват решит, кто соберёт). Без флага — 404.
const IDLE = { state: "idle", kind: "first", stage: "assemble", version: "" } as const;

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

export async function GET(req: Request) {
  const token = req.headers.get("x-family-token") ?? "";
  const section = new URL(req.url).searchParams.get("section") ?? "";
  if (!token) return json({ error: "forbidden" }, 403);
  if (!(LIFE_BLOCKS as readonly string[]).includes(section)) return json({ error: "bad_request" }, 400);
  const db = getDbOrNull();
  if (!db) return json(IDLE);
  const { data: fam } = await db.from("families").select("id, labs").eq("access_token", token).maybeSingle();
  const family = fam as { id: string; labs?: string[] | null } | null;
  if (!family) return json({ error: "not_found" }, 404);
  if (!flag("chapter_fast", { familyId: family.id, labs: family.labs ?? [] })) return json({ error: "not_found" }, 404);
  const { data: st } = await db.from("storytellers").select("id").eq("family_id", family.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
  if (!st) return json(IDLE);
  const key = { familyId: family.id, storytellerId: (st as { id: string }).id, block: section as LifeBlock };
  const view = await loadFastView(db, key);
  const secret = env.cronSecret();
  if (view.state === "busy" && secret) {
    try {
      const row = await sqlRefreshStore(db).get(key);
      const now = Date.now();
      if (row && row.dueAt <= now && (row.runningUntil === null || row.runningUntil <= now)) {
        const origin = new URL(req.url).origin;
        after(() => fireRefresh(origin, secret, key));
      }
    } catch {
      // очередь не прочиталась — подхватит таймер
    }
  }
  return json(view);
}
