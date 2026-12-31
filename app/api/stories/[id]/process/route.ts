import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { AccessError } from "@/lib/db/access";
import { after } from "next/server";
import { z } from "zod";
import { hookStoryReady } from "@/lib/book/assemble/refresh";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { pipeline, PIPELINE_STEPS } from "@/lib/pipeline";
import { chainDepth, continueInBackground, retryQueuedLater } from "@/lib/pipeline/chain";
import { pipelineError } from "@/lib/pipeline/http";
import { translateCaption } from "@/lib/photos/caption";
import { settlePhotoStory } from "@/lib/photos/story/server";
import { foreignTokenRegion, logElsewhere } from "@/lib/regions/background";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({
  /** Выполнить именно этот шаг (должен быть следующим по данным) */
  step: z.enum(PIPELINE_STEPS).optional(),
  /** Пересобрать с шага: очистить его результат и всех следующих, затем выполнить его */
  from: z.enum(PIPELINE_STEPS).optional(),
  token: z.string().optional(),
  /** Кнопка «Перезапустить сборку»: продолжить с застрявшего шага, не дожидаясь аренды; обнулить kick-stuck */
  restart: z.boolean().optional(),
});

// POST /api/stories/:id/process — запустить или продолжить конвейер по уже созданной строке stories.
// Один вызов = один шаг. Ответ: { storyId, status, ran, next, done, queued, retryInMinutes?, error, message }.
// Следующий шаг сервер запускает сам (lib/pipeline/chain.ts) — экран можно закрыть. running: true — шаг уже идёт.
// queued → «глава будет готова через N минут» (продолжит экран главы или workflow kick-stuck).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const startedAt = Date.now();
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: ссылка семьи — право record через lib/authz. Не ссылка (AccessError) — это может быть служебный токен
    // system:<семья> (CRON_SECRET: kick, repair-chapters, цепочка шагов) — его сверяет с семьёй истории доменный слой
    // (familyMatchesToken), как раньше; неверный токен он же и отклонит.
    const denied = await requireFamilyLink(token, "record").then(
      () => null,
      (e: unknown) => (e instanceof AccessError ? null : authzError(e)),
    );
    if (denied) return denied;
    const body = Body.parse(raw ?? {});
    // А2ж (#1070, regions_v1): история семьи другого региона на этой выкладке (без хоста региона) — шаг конвейера не
    // делаем здесь: его ведёт тик региона семьи (stories.stuck в её очереди). Явно «ждёт», в базу выкладки не ходим.
    const elsewhere = await foreignTokenRegion(token);
    if (elsewhere) {
      logElsewhere("история", id, elsewhere, false);
      return ok(
        { storyId: id, ran: null, next: null, done: false, queued: true, waiting: "region", region: elsewhere, retryInMinutes: 15, message: (await apiT())("api.story.queued") },
        202,
      );
    }
    const res = body.from
      ? await pipeline.rebuild(id, body.from, { token })
      : await pipeline.runStep(id, { step: body.step, token, restart: body.restart });
    // Ф2 (флаг photo_story_v1): рассказ по снимку расшифрован — несколько слов станут подписью, «не помню» не станет ничем; главу тогда не
    // собираем. Сбой — обычная история, конвейер идёт дальше.
    if (res.ran === "transcribe" || (res.ran && res.status === "skipped")) {
      const photo = await settlePhotoStory(id).catch((e: unknown) => {
        console.warn(`[photo-story] ${id.slice(0, 8)}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
        return null;
      });
      const caption = photo?.caption;
      if (caption) after(() => translateCaption(caption.family, caption.id, startedAt + 55_000).catch(() => undefined));
      if (photo?.stop) return ok({ ...res, status: "skipped", next: null, done: true });
    }
    if (res.next && !res.queued && !res.running && !res.waiting && res.status !== "failed") continueInBackground(req, id, token, chainDepth(req));
    // #166: ИИ недоступен — сервер сам повторит шаг через ~30 с (не ждём экран и kick-stuck)
    // #1925: кончился бюджет ИИ — через 30 с он не появится: дальше раз в час пробует подстраховка (lib/pipeline/kick.ts);
    // #1715: так же ждём, пока семья не согласится на передачу данных за рубеж
    if (res.queued && res.waiting !== "budget" && res.waiting !== "consent") retryQueuedLater(req, id, token, startedAt);
    // #98: поздний ответ на уточнение — основная глава сброшена на edit, сервер её пересобирает
    if (res.rebuildParent) continueInBackground(req, res.rebuildParent, token);
    // чат T (флаг chapter_fast): история только что стала готовой, а её раздел уже отмечен — глава собирается сразу.
    // А2б: только когда этот вызов сделал шаг (ran). Опросы /process готовой истории (экран записи, киоск, kick) отвечают
    // done: true с ran: null — раньше каждый такой опрос читал раздел и снова отмечал его (chapter_refresh_mark).
    if (res.done && res.ran) hookStoryReady(new URL(req.url).origin, id);
    return ok(res, res.queued ? 202 : 200);
  } catch (e) {
    return pipelineError(e);
  }
}
