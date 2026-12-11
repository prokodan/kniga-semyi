// А6-2 (решение Данила 11.12 по #1114 п. 1): книги аккаунта (по HMAC почты) в базе этого региона — для «Мои книги» другого
// региона. Сырой SQL — поэтому здесь (docs/REPOSITORY.md §2); вход — lib/regions/peer.ts. Только id, название, роль и
// признаки «переезжает» / «ждёт кода»; старые копии переехавших книг (moved_to) не отдаются. Без server-only — тесты на PGlite.
import { sql } from "kysely";
import type { DbOrTx } from "./core";

export interface PeerBookRow {
  id: string;
  name: string | null;
  role: string;
  locked: boolean;
  pending: boolean;
}

export async function peerBookRows(db: DbOrTx, loginHmac: string): Promise<PeerBookRow[]> {
  const r = await sql<PeerBookRow>`
    select f.id::text as id, f.name as name, m.role as role, (f.write_locked_at is not null) as locked, (m.merge_pending_at is not null) as pending
    from public.accounts a
    join public.family_members m on m.account_id = a.id
    join public.families f on f.id = m.family_id
    where a.email_hmac = ${loginHmac} and f.moved_to is null
    order by m.created_at desc
    limit 50`.execute(db);
  return r.rows;
}
