// П4: чтение и запись families.labs для скрипта labs-set (scripts/labs-set.ts). База — по секрету workflow (прод или staging),
// поэтому соединение pg передаётся строкой; путь приложения (getDb / Kysely) здесь не применяется. Без server-only: запускает tsx.
// Семья ищется по короткому id (префикс uuid); наружу — только id и labs, без имён и токенов.
import { Client } from "pg";

export interface LabsFamily {
  id: string;
  labs: string[] | null;
}

export class LabsSetDb {
  private constructor(private db: Client) {}

  static async connect(url: string): Promise<LabsSetDb> {
    const db = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
    await db.connect();
    return new LabsSetDb(db);
  }

  /** Семьи, чей id начинается с префикса (не больше двух — чтобы увидеть неоднозначность). */
  async byPrefix(prefix: string): Promise<LabsFamily[]> {
    const r = await this.db.query<LabsFamily>("select id, labs from public.families where id::text like $1 || '%' order by id limit 2", [prefix]);
    return r.rows;
  }

  /** Записать labs, только если они не поменялись с чтения. true — записано. */
  async setLabs(id: string, next: readonly string[], prev: readonly string[] | null): Promise<boolean> {
    const r = await this.db.query("update public.families set labs = $2 where id = $1 and labs is not distinct from $3", [id, [...next], prev]);
    return r.rowCount === 1;
  }

  async close(): Promise<void> {
    await this.db.end();
  }
}
