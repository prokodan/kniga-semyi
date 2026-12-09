// Фейковый клиент Supabase для тестов lib/db (А1б): таблицы в памяти, цепочки from().select/insert/upsert/update/delete
// с eq / neq / is / in / order / limit и single / maybeSingle. Только то, чем пользуются порты lib/db; не для прода.
// families.access_token без значения получает случайный токен — как default в миграции init (тест ловит «забыли null»).
import { randomBytes, randomUUID } from "node:crypto";

type Row = Record<string, unknown>;
type Filter = (r: Row) => boolean;

const UNIQUE: Record<string, string[]> = { family_tokens: ["token_hash"], families: ["access_token"] };

export class FakeSupabase {
  tables = new Map<string, Row[]>();
  /** Таблицы, которых «нет» (до migrate): любой запрос — ошибка PGRST205. */
  missing = new Set<string>();

  rows(table: string): Row[] {
    if (!this.tables.has(table)) this.tables.set(table, []);
    return this.tables.get(table)!;
  }

  from(table: string) {
    return new Query(this, table);
  }

  get storage(): never {
    throw new Error("fake-supabase: storage не поддерживается");
  }
}

class Query implements PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }> {
  private op: "select" | "insert" | "upsert" | "update" | "delete" = "select";
  private payload: Row | Row[] | null = null;
  private filters: Filter[] = [];
  private mode: "many" | "single" | "maybe" = "many";
  private returning = false;
  private ignoreDuplicates = false;
  private max = Infinity;

  constructor(
    private db: FakeSupabase,
    private table: string,
  ) {}

  select() {
    if (this.op !== "select") this.returning = true;
    return this;
  }
  insert(payload: Row | Row[]) {
    this.op = "insert";
    this.payload = payload;
    return this;
  }
  upsert(payload: Row | Row[], opts: { ignoreDuplicates?: boolean } = {}) {
    this.op = "upsert";
    this.payload = payload;
    this.ignoreDuplicates = Boolean(opts.ignoreDuplicates);
    return this;
  }
  update(payload: Row) {
    this.op = "update";
    this.payload = payload;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(col: string, v: unknown) {
    this.filters.push((r) => r[col] === v);
    return this;
  }
  neq(col: string, v: unknown) {
    this.filters.push((r) => r[col] !== v);
    return this;
  }
  is(col: string, v: null) {
    this.filters.push((r) => (r[col] ?? null) === v);
    return this;
  }
  in(col: string, vs: unknown[]) {
    this.filters.push((r) => vs.includes(r[col]));
    return this;
  }
  order() {
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  single() {
    this.mode = "single";
    return this;
  }
  maybeSingle() {
    this.mode = "maybe";
    return this;
  }

  private match(r: Row) {
    return this.filters.every((f) => f(r));
  }

  private run(): { data: unknown; error: { code?: string; message: string } | null } {
    if (this.db.missing.has(this.table)) return { data: null, error: { code: "PGRST205", message: `нет таблицы ${this.table}` } };
    const rows = this.db.rows(this.table);
    let out: Row[] = [];
    if (this.op === "select") out = rows.filter((r) => this.match(r)).slice(0, this.max);
    if (this.op === "insert" || this.op === "upsert") {
      const items = Array.isArray(this.payload) ? this.payload : [this.payload!];
      for (const item of items) {
        const row: Row = { id: randomUUID(), created_at: new Date().toISOString(), ...item };
        if (this.table === "families" && !("access_token" in item)) row.access_token = randomBytes(32).toString("hex");
        const dup = (UNIQUE[this.table] ?? []).some((c) => row[c] != null && rows.some((x) => x[c] === row[c]));
        if (dup) {
          if (this.op === "upsert" && this.ignoreDuplicates) continue;
          return { data: null, error: { code: "23505", message: "duplicate key" } };
        }
        rows.push(row);
        out.push(row);
      }
    }
    if (this.op === "update") {
      for (const r of rows) {
        if (!this.match(r)) continue;
        Object.assign(r, this.payload);
        out.push(r);
      }
    }
    if (this.op === "delete") {
      out = rows.filter((r) => this.match(r));
      this.db.tables.set(this.table, rows.filter((r) => !this.match(r)));
    }
    const data = this.op === "select" || this.returning ? structuredClone(out) : null;
    if (this.mode === "many") return { data, error: null };
    if (out.length > 1) return { data: null, error: { code: "PGRST116", message: "несколько строк" } };
    if (out.length === 0 && this.mode === "single") return { data: null, error: { code: "PGRST116", message: "нет строк" } };
    return { data: out[0] ? structuredClone(out[0]) : null, error: null };
  }

  then<A, B>(ok?: ((v: { data: unknown; error: { code?: string; message: string } | null }) => A | PromiseLike<A>) | null, err?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve()
      .then(() => this.run())
      .then(ok, err);
  }
}
