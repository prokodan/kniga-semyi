// Заголовки безопасности сайта (next.config.ts → headers()). Без next/* — проверяется тестом.
/**
 * А1б (ADR 0002 §6): токен семьи — в пути и в ?token= — не должен уходить в Referer на чужие сайты (шрифты, Telegram,
 * платёжные страницы). Везде — strict-origin-when-cross-origin (наружу только домен); на страницах с токеном и в киоске,
 * центре, админке, где ссылки с токеном показываются, — no-referrer (не отдаём даже свой путь).
 */
export const TOKEN_ROUTES = [
  "/f/:path*",
  "/record/:path*",
  "/book/:path*",
  "/checkout/:path*",
  "/extras/:path*",
  "/consent/:path*",
  "/chapter/:path*",
  "/draft/:path*",
  "/api/:path*",
  "/kiosk/:path*",
  "/center/:path*",
  "/admin/:path*",
  "/review/:path*",
  "/listen/:path*",
] as const;

export async function securityHeaders() {
  return [
    { source: "/:path*", headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    // последнее совпадение с тем же заголовком побеждает (документация Next headers())
    ...TOKEN_ROUTES.map((source) => ({ source, headers: [{ key: "Referrer-Policy", value: "no-referrer" }] })),
  ];
}
