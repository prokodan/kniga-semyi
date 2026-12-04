import { after } from "next/server";
import { z } from "zod";
import { getFamilyByToken } from "@/lib/db/access";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { MAX_SERVER_WAIT_MS } from "@/lib/voice/synth";
import { markWelcome, welcomeState, welcomeVoice } from "@/lib/welcome/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({
  /** voice — ссылки на звук (синтез начат при открытии книги); playing — звук реально пошёл; done — «К первому вопросу» */
  action: z.enum(["voice", "playing", "done"]),
  /** Сколько сервер ждёт синтез в этом запросе (voice) */
  waitMs: z.number().int().min(0).max(MAX_SERVER_WAIT_MS).optional(),
});

// POST /api/welcome — чат G3 (флаг welcome_intro, #840): экран приветствия рассказчика. Токен семьи — заголовок
// x-family-token (или поле token). Флаг выключен / семья не найдена — 404; ошибка синтеза — { urls: null }, экран без голоса.
export async function POST(req: Request) {
  const raw = await readJson(req);
  const token = familyToken(req, raw);
  const view = token ? await getFamilyByToken(token) : null;
  if (!view || !view.storyteller) return ok({ error: "not_found" }, 404);
  const state = welcomeState(view);
  const parsed = Body.safeParse(raw ?? {});
  if (!parsed.success) return ok({ error: "bad_request" }, 400);
  const { action, waitMs } = parsed.data;
  // флаг выключен: никаких записей и синтеза. done принимаем и у семьи с историями (идемпотентно), если флаг включён.
  if (!state.on) return ok({ error: "not_found" }, 404);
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
