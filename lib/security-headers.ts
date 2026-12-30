// Заголовки безопасности сайта (next.config.ts → headers()). Без next/* — проверяется тестом.
/**
 * А1б (ADR 0002 §6): токен семьи — в пути и в ?token= — не должен уходить в Referer на чужие сайты (шрифты, Telegram,
 * платёжные страницы). Везде — strict-origin-when-cross-origin (наружу только домен); на страницах с токеном и в киоске,
 * центре, админке, где ссылки с токеном показываются, — same-origin: наружу Referer не уходит вовсе, а своему сайту отдаётся
 * Origin на POST. С no-referrer браузер шлёт `Origin: null`, и Next отбрасывает серверное действие, нажатое до гидрации (#1250).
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
  "/rod/:path*",
  "/review/:path*",
  "/listen/:path*",
  // Ц2 (docs/v3/CENTERS.md §15): передача книги, подарок и ссылка общины; приглашение сотрудника (/center/join) уже закрыто «/center»
  "/take/:path*",
  "/gift/:path*",
  "/community/:path*",
  // Ф9 (#2042): одноразовые ссылки смены почты — код с новой почты и «Это не я»
  "/email-change/:path*",
  // П0 (docs/v3/PRINT.md §5): кабинет типографии и приглашение в него
  "/print/:path*",
  "/print-book/:path*",
] as const;

/**
 * #992 (SPEC v3 §5.2): служебные страницы без токена, которые тоже не для поиска — как «Disallow» в app/robots.ts
 * (SERVICE там: /account, /login). Вместе с TOKEN_ROUTES — один список для заголовка X-Robots-Tag.
 */
export const SERVICE_NOINDEX_ROUTES = ["/account/:path*", "/login/:path*"] as const;

/** Маршруты, которые не индексируются: ссылки с токеном (TOKEN_ROUTES) и вход / кабинет. */
export const NOINDEX_ROUTES: readonly string[] = [...TOKEN_ROUTES, ...SERVICE_NOINDEX_ROUTES];

export async function securityHeaders() {
  return [
    { source: "/:path*", headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    // последнее совпадение с тем же заголовком побеждает (документация Next headers())
    ...TOKEN_ROUTES.map((source) => ({ source, headers: [{ key: "Referrer-Policy", value: "same-origin" }] })),
    // #992: поисковик не должен держать в выдаче страницы с токеном, даже если ссылку кто-то выложил (robots.txt — лишь просьба
    // не ходить, а ссылка на закрытую страницу всё равно может попасть в выдачу; noindex — запрет показывать)
    ...NOINDEX_ROUTES.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
  ];
}
