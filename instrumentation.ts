// Т12 (#1132): хук Next.js onRequestError — необработанные ошибки страниц, ручек и действий уходят в порт наблюдаемости
// (lib/observability/server.ts: тот же фильтр приватности, что у браузера). SENTRY_DSN не задан — ничего не происходит.
// Из запроса берётся только путь (маршрут — узором без токена); заголовки и тело сюда не передаются.
export async function onRequestError(
  error: unknown,
  request: { path: string; method?: string },
  context: { routePath?: string; routeType?: string },
): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { reportRequestError } = await import("./lib/observability/server");
  reportRequestError(error, { path: request.path }, { routePath: context.routePath, routeType: context.routeType });
}
