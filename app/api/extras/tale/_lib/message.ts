import "server-only";
// Л11b (#1454): текст ошибки сказки семье — на языке интерфейса (apiT, ключи api.tale.*). Ключа нет — русский, как раньше.
import { apiT } from "@/app/api/_lib/t";
import type { TaleError } from "@/lib/tale";

export async function taleMessage(e: TaleError): Promise<string> {
  return e.i18n ? (await apiT())(e.i18n.key, e.i18n.vars) : e.message;
}
