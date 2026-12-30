import "server-only";
// П7: ответ с файлом CSV. Защита от формул и разделитель под язык — те же, что у статистики центров.
import { csvFile, csvSep } from "@/lib/centers/stats";
import { AuthzError } from "@/lib/authz/server";
import type { Cell } from "./show";

export function csvResponse(rows: readonly (readonly Cell[])[], locale: string, name: string): Response {
  return new Response(csvFile(rows, csvSep(locale)), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}.csv"`,
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
      "x-content-type-options": "nosniff",
    },
  });
}

/** Отказ без подробностей: чужой роли и выключенного раздела как будто нет. */
export function csvRefusal(e: unknown): Response {
  const status = e instanceof AuthzError ? (e.verdict === "no_actor" ? 401 : 404) : 500;
  if (status === 500) console.error("[print] расчёты, файл:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  return new Response(null, { status, headers: { "cache-control": "no-store" } });
}
