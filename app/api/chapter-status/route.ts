import { after } from "next/server";
import { fireRefresh, loadFastView, sqlRefreshStore } from "@/lib/book/assemble/refresh";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { routesDbRepo } from "@/lib/db/api";
import { familyRefByToken } from "@/lib/db/access";
import { env } from "@/lib/env";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { jsonResponse } from "@/lib/http/json";

export const dynamic = "force-dynamic";

// Чат T: GET /api/chapter-status?section=<раздел> (x-family-token) — лёгкая ручка опроса страницы
// раздела раз в 5 с: { state: busy | idle, kind: first | update, stage: assemble | check | translate, version }.
// Два запроса к базе (семья и первый рассказчик) + очередь и строки глав раздела; рассказы и тексты не читаем.
// Заодно запускает созревшую отметку, которую никто не захватил (захват решит, кто соберёт).
// Ф1: &multi=0 — книга на одном языке (страница знает языки): без этапа «переводим», готовая глава — сразу «готово».
const IDLE = { state: "idle", kind: "first", stage: "assemble", version: "" } as const;

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export async function GET(req: Request) {
  const token = req.headers.get("x-family-token") ?? "";
  const sp = new URL(req.url).searchParams;
  const section = sp.get("section") ?? "";
  const multi = sp.get("multi") !== "0";
  if (!token) return json({ error: "forbidden" }, 403);
  if (!(LIFE_BLOCKS as readonly string[]).includes(section)) return json({ error: "bad_request" }, 400);
  const family = await familyRefByToken(token); // А1б: по хэшу ссылки; А2г-2: ставит регион семьи запроса
  const db = getDbOrNullFor(familyRegion());
  if (!db) return json(IDLE);
  if (!family) return json({ error: "not_found" }, 404);
  const storytellerId = await routesDbRepo()?.firstStorytellerId(family.id); // А3б: Kysely или supabase-js
  if (!storytellerId) return json(IDLE);
  const key = { familyId: family.id, storytellerId, block: section as LifeBlock };
  const view = await loadFastView(db, key, { multi });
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
