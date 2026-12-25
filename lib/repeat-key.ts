import "server-only";
// Ключ повтора формы (#1922, #1923, #1924). Страница кладёт в форму случайный ключ (components/ui/form RepeatKey), а id новой строки выводится
// из ключа И содержимого: второе нажатие того же — тот же id, и вторая строка не появится; «Назад» и другое имя — другой id, новая строка.
import { createHmac } from "node:crypto";

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/** id строки по ключу формы; ключ не похож на ключ — null. */
export function repeatId(key: string, ...content: readonly (string | boolean | null)[]): string | null {
  if (!UUID.test(key)) return null;
  const h = createHmac("sha256", key.toLowerCase()).update(JSON.stringify(content)).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
