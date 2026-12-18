// А3 (#1560): ответ ручки «Прослушать имена» из результата порта А2 (lib/audiobook/names). Чистая функция — тест без сервера.
// Наружу — только ссылка на звук и ожидание; список имён экран уже показывает в чек-листе, код ошибки — только в лог порта.
import type { NamesPreview } from "@/lib/audiobook/names";

export type NamesReply = { state: "ready"; url: string } | { state: "busy"; retryInSec: number } | { state: "empty" } | { state: "error" };

export function namesReply(p: NamesPreview): NamesReply {
  if (p.state === "ready") return { state: "ready", url: p.url };
  if (p.state === "busy") return { state: "busy", retryInSec: Math.max(5, Math.round(p.retryInSec)) };
  if (p.state === "empty") return { state: "empty" };
  return { state: "error" };
}
