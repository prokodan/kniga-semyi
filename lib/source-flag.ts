import "server-only";
// Чат 2C-5: `flag()` с правилом по источнику (lib/source-rules.ts). Закрыто источником — `false`, иначе решают окружение и labs.
import { flag } from "@/lib/flags";
import type { FlagName } from "@/lib/flags";
import { sourceAllows, type SourceCtx } from "@/lib/source-rules";

export function flagFor(name: FlagName, ctx: SourceCtx): boolean {
  return sourceAllows(name, ctx.source) && flag(name, ctx);
}
