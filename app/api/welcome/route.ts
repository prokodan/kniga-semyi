import { after } from "next/server";
import { z } from "zod";
import { requireFamilyActor } from "@/lib/authz/server";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { MAX_SERVER_WAIT_MS } from "@/lib/voice/synth";
import { markWelcome, welcomeVoice } from "@/lib/welcome/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({
  /** voice — ссылки на звук (синтез начат при открытии книги); playing — звук реально пошёл; done — «К первому вопросу» */
  action: z.enum(["voice", "playing", "done"]),
  /** Сколько сервер ждёт синтез в этом запросе (voice) */
  waitMs: z.number().int().min(0).max(MAX_SERVER_WAIT_MS).optional(),
});

// POST /api/welcome — чат G3 (#840): экран приветствия рассказчика. Токен семьи — заголовок
// x-family-token (или поле token). Семья не найдена — 404; ошибка синтеза — { urls: null }, экран без голоса.
export async function POST(req: Request) {
  const raw = await readJson(req);
  const token = familyToken(req, raw);
  // #1016 п. 6: семья по ссылке и право read — lib/authz; нет ссылки / неверная — 404, как раньше
  const view = token ? await requireFamilyActor(token, "read").then((r) => r.view, () => null) : null;
  if (!view || !view.storyteller) return ok({ error: "not_found" }, 404);
  const parsed = Body.safeParse(raw ?? {});
  if (!parsed.success) return ok({ error: "bad_request" }, 400);
  const { action, waitMs } = parsed.data;
  // done принимаем и у семьи с историями (идемпотентно).
  try {
    if (action === "voice") {
      const v = await welcomeVoice(view, waitMs ?? 0);
      if (v.background.length) after(() => Promise.allSettled(v.background));
      return ok({ urls: v.urls, failed: v.failed });
    }
    await markWelcome(view.family.id, action);
    return ok({ ok: true });
  } catch (e) {
    console.warn("[welcome]", action, e instanceof Error ? e.message.slice(0, 300) : e);
    return action === "voice" ? ok({ urls: null, failed: true }) : ok({ error: "internal" }, 500);
  }
}
