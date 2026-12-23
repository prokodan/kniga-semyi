import "server-only";
// Ц1: строки книг центров для двойников в памяти (локально без базы, e2e) — рядом с картами семей. Флаг выключен — null: читатели
// ведут себя как до Ц1. В базе то же самое отдают сами адаптеры (lib/db/centers/query.ts → centerRows).
import { memoryCenterStore } from "@/lib/db/centers";
import type { OrgBookRow } from "@/lib/types";
import { centersOn } from "./on";

export async function memoryRowsOf(familyIds: readonly string[]): Promise<Map<string, OrgBookRow> | null> {
  const store = centersOn() ? memoryCenterStore() : null;
  return store ? store.rowsOf(familyIds) : null;
}
