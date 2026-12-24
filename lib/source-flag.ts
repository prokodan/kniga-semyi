import "server-only";
// Чат 2C-5: `flag()` с правилом по источнику (lib/source-rules.ts). Закрыто источником — `false`, иначе решают окружение и labs.
// А2: книге АКНЦ после перехода на баланс сказку и язык открывает метка в labs — только при включённом centers_v1.
import { flag } from "@/lib/flags";
import type { FlagName } from "@/lib/flags";
import { openedByCenter, sourceAllows, type SourceCtx } from "@/lib/source-rules";

export function flagFor(name: FlagName, ctx: SourceCtx): boolean {
  return (sourceAllows(name, ctx.source) || (openedByCenter(name, ctx) && flag("centers_v1"))) && flag(name, ctx);
}
