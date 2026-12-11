// Т11: приём ошибок браузера. Браузер → этот адрес → Sentry (DSN только на сервере; Sentry не видит IP и User-Agent посетителей).
// Права: публичная ручка без роли — входа нет и быть не может (ошибка случается и до входа). Защита: нет SENTRY_DSN → 204 ничего не делая;
// только запросы со страницы этого сайта (Origin); тело ≤ 8 КБ; не больше 30 отчётов в минуту на процесс; поля проверяются и
// обезличиваются заново (lib/observability/scrub.normalizeReport). Ответ всегда пустой: ни эха, ни подробностей.
import { getObservability } from "@/lib/observability";
import { normalizeReport } from "@/lib/observability/scrub";
import { createLimiter, MAX_REPORT_BYTES, sameOrigin } from "@/lib/observability/relay";

export const dynamic = "force-dynamic";

const limiter = createLimiter(30, 60_000);
const empty = (status: number) => new Response(null, { status });

export async function POST(req: Request) {
  const obs = getObservability();
  if (!obs.enabled) return empty(204);
  if (!sameOrigin(req.headers)) return empty(403);
  if (!limiter.take()) return empty(429);
  const text = await req.text().catch(() => "");
  if (text.length > MAX_REPORT_BYTES) return empty(413);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return empty(400);
  }
  const event = normalizeReport(raw);
  if (!event) return empty(400);
  await obs.captureEvent(event);
  return empty(204);
}
