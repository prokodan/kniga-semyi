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

/** Содержимое формы без самого ключа и служебных полей React. */
const contentOf = (fd: FormData, name: string): string[] => [...fd].flatMap(([k, v]) => (k === name || k.startsWith("$") || typeof v !== "string" ? [] : [k, v]));
const keyOf = (fd: FormData, name: string): string => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};

/** id строки по всей форме (#2051): та же отправка — тот же id; поправили хоть одно поле — новый. */
export function repeatFormId(fd: FormData, name = "repeat"): string | null {
  return repeatId(keyOf(fd, name), ...contentOf(fd, name));
}

/** Секрет ссылки (192 бита, base64url) по всей форме (#2051). Ключ случайный и живёт только в открытой форме: угадать ссылку нельзя. */
export function repeatFormToken(fd: FormData, name = "repeat"): string | null {
  const key = keyOf(fd, name);
  if (!UUID.test(key)) return null;
  return createHmac("sha256", key.toLowerCase()).update(JSON.stringify(["token", ...contentOf(fd, name)])).digest().subarray(0, 24).toString("base64url");
}
