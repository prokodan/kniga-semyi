// Р5е: «это один человек» (family_entities.same_as) для скрытых от Рода. Отметка «скрыт» и просьба могли появиться на записи, которую потом
// склеили с другой: на древе видна главная, значит скрыта должна быть она — и расклеить людей обратно можно без потерь.
import type { DbOrTx } from "@/lib/db/sql/core";

/** id записи → id главной записи этого человека (для главной — она сама) */
export async function headsOf(db: DbOrTx, families: readonly string[]): Promise<(id: string) => string> {
  if (!families.length) return (id) => id;
  const rows = await db.selectFrom("family_entities").select(["id", "same_as"]).where("family_id", "in", [...families]).where("same_as", "is not", null).execute();
  const next = new Map(rows.map((r) => [r.id, r.same_as as string]));
  return (id) => {
    let at = id;
    for (let i = 0; i < 8 && next.has(at); i++) at = next.get(at)!;
    return at;
  };
}
