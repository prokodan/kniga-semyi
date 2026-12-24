import "server-only";
// Ц4: какие ручки семьи нужны экрану записи и что планшету в них можно. Список закрытый: нет строки — 404. Ручки зовём прямо здесь, тем же
// запросом: они видят cookie планшета, поэтому замок центра (lib/authz/center-door) открывает им только книгу, которую он записывает.
import type { NextRequest } from "next/server";

type Handler = (req: NextRequest | Request, ctx: { params: Promise<{ id: string }> }) => Promise<Response>;

export interface Relay {
  /** id из адреса: история или сессия */
  id: string | null;
  /** начать сессию: волонтёра подставляет сервер */
  start?: boolean;
  /** служебный шаг сборки главы */
  process?: boolean;
  load: () => Promise<Handler>;
}

const ID = "([0-9a-zA-Z_-]{1,80})";
const post = (load: () => Promise<{ POST: unknown }>) => async () => (await load()).POST as Handler;
const get = (load: () => Promise<{ GET: unknown }>) => async () => (await load()).GET as Handler;

const ROUTES: { method: "GET" | "POST"; path: RegExp; start?: boolean; process?: boolean; load: () => Promise<Handler> }[] = [
  { method: "POST", path: /^sessions$/, start: true, load: post(() => import("@/app/api/sessions/route")) },
  { method: "POST", path: new RegExp(`^sessions/${ID}/answer$`), load: post(() => import("@/app/api/sessions/[id]/answer/route")) },
  { method: "POST", path: new RegExp(`^sessions/${ID}/skip$`), load: post(() => import("@/app/api/sessions/[id]/skip/route")) },
  { method: "POST", path: new RegExp(`^sessions/${ID}/leave$`), load: post(() => import("@/app/api/sessions/[id]/leave/route")) },
  { method: "POST", path: new RegExp(`^sessions/${ID}/line$`), load: post(() => import("@/app/api/sessions/[id]/line/route")) },
  { method: "POST", path: /^consent\/agree$/, load: post(() => import("@/app/api/consent/agree/route")) },
  { method: "POST", path: /^upload-url$/, load: post(() => import("@/app/api/upload-url/route")) },
  { method: "POST", path: /^stories$/, load: post(() => import("@/app/api/stories/route")) },
  { method: "POST", path: /^stories\/parts$/, load: post(() => import("@/app/api/stories/parts/route")) },
  { method: "POST", path: new RegExp(`^stories/${ID}/process$`), process: true, load: post(() => import("@/app/api/stories/[id]/process/route")) },
  { method: "POST", path: /^voice\/speak$/, load: post(() => import("@/app/api/voice/speak/route")) },
  { method: "GET", path: /^voice\/upcoming$/, load: get(() => import("@/app/api/voice/upcoming/route")) },
];

export function relayFor(method: string, path: string): Relay | null {
  for (const r of ROUTES) {
    if (r.method !== method) continue;
    const m = r.path.exec(path);
    if (m) return { id: m[1] ?? null, start: r.start, process: r.process, load: r.load };
  }
  return null;
}
