// #824: куда ведёт «К книге» со своей 404 / страницы ошибки — по токену семьи в пути. Чистая функция (клиент + тесты):
// lib/db — server-only, поэтому форма токена повторена здесь (та же, что TOKEN_RE в lib/db/access.ts).
const TOKEN_RE = /^[a-f0-9]{32,128}$/i;

/** Маршруты семьи, где второй сегмент пути — `families.access_token`. */
const FAMILY_ROUTES = new Set(["f", "record", "extras", "checkout", "consent", "book"]);

/** `/f/<токен>` — если в пути есть токен семьи; иначе null (кнопки «К книге» нет). */
export function bookHrefFromPath(pathname: string | null | undefined): string | null {
  if (!pathname) return null;
  const [route, token] = (pathname.split("?")[0] ?? "").split("/").filter(Boolean);
  if (!route || !token || !FAMILY_ROUTES.has(route)) return null;
  return TOKEN_RE.test(token) ? `/f/${token}` : null;
}
