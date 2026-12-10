// Ф1: JSON-ответы ручек — всегда с `charset=utf-8`. `NextResponse.json` ставит голое `application/json`: Safari, открыв такой
// ответ во вкладке (например, ошибку по кнопке «Открыть книгу (PDF)»), показывает русский текст кракозябрами.
// Все ручки `app/**` отвечают JSON только через `jsonResponse` — сторож `json.test.ts`.
import { NextResponse } from "next/server";

export const JSON_CONTENT_TYPE = "application/json; charset=utf-8";

/** Как `NextResponse.json`, но с `content-type: application/json; charset=utf-8` (свой content-type в init перекрывается). */
export function jsonResponse<T>(data: T, init?: ResponseInit): NextResponse<T> {
  const headers = new Headers(init?.headers);
  headers.set("content-type", JSON_CONTENT_TYPE);
  return NextResponse.json(data, { ...init, headers });
}
