// А2 (docs/REPOSITORY.md §2): сырой SQL денег центров — условие по jsonb и правка массива labs, которых нет в построителе Kysely.
import { sql } from "kysely";
import type { DbOrTx } from "./core";

/** Счёт с доплатой за печать этой книги: в org_invoices.lines есть строка с её bookId. */
export const hasLineForBook = (bookId: string) => sql<boolean>`lines @> ${JSON.stringify([{ bookId }])}::jsonb`;

/** Книгам киоска, кроме уезжающих в другой регион: добавить метку и снять запреты. Прочие метки остаются. */
export async function addKioskLab(db: DbOrTx, lab: string, drop: readonly string[]): Promise<void> {
  await sql`
    update public.families
    set labs = (select array_agg(distinct l order by l) from unnest(labs || ${lab}::text) as l where l <> all (${drop as string[]}::text[]))
    where source = 'kiosk' and write_locked_at is null`.execute(db);
}
