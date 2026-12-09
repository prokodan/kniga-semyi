// А2б, только для тестов: подмножество supabase-js (то, чем пользуется lib/db/jobs.ts), переводимое в SQL над PGlite.
// Так порт PostgREST очереди проверяется на настоящем Postgres (условия update, on conflict, null-ы), а не на массиве.
// Поддержано: select (в том числе count/head), insert / upsert (onConflict, ignoreDuplicates), update, delete;
// eq, in, lt, lte, gt, gte, not(col, "is", null), not(col, "in", "(…)"), order, limit; .select() после записи.
import type { PGlite } from "@electric-sql/pglite";

type Res = { data: unknown; error: { message: string; code?: string } | null; count?: number | null };

class Q implements PromiseLike<Res> {
  private op: "select" | "insert" | "update" | "delete" = "select";
  private cols = "*";
  private returning: string | null = null;
  private row: Record<string, unknown> | null = null;
  private conflict: { on: string; ignore: boolean } | null = null;
  private where: string[] = [];
  private params: unknown[] = [];
  private orderBy: string[] = [];
  private max: number | null = null;
  private countMode = false;
  private head = false;

  constructor(
    private db: PGlite,
    private table: string,
  ) {}

  private p(v: unknown) {
    this.params.push(v !== null && typeof v === "object" && !(v instanceof Date) ? JSON.stringify(v) : v);
    return `$${this.params.length}`;
  }
  select(cols = "*", o: { count?: string; head?: boolean } = {}) {
    if (this.op === "select") {
      this.cols = cols;
      this.countMode = o.count === "exact";
      this.head = Boolean(o.head);
    } else this.returning = cols;
    return this;
  }
  insert(row: Record<string, unknown>) {
    this.op = "insert";
    this.row = row;
    return this;
  }
  upsert(row: Record<string, unknown>, o: { onConflict?: string; ignoreDuplicates?: boolean } = {}) {
    this.op = "insert";
    this.row = row;
    this.conflict = { on: o.onConflict ?? "id", ignore: Boolean(o.ignoreDuplicates) };
    return this;
  }
  update(row: Record<string, unknown>) {
    this.op = "update";
    this.row = row;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(c: string, v: unknown) {
    this.where.push(v === null ? `${c} is null` : `${c} = ${this.p(v)}`);
    return this;
  }
  lt(c: string, v: unknown) {
    this.where.push(`${c} < ${this.p(v)}`);
    return this;
  }
  lte(c: string, v: unknown) {
    this.where.push(`${c} <= ${this.p(v)}`);
    return this;
  }
  gt(c: string, v: unknown) {
    this.where.push(`${c} > ${this.p(v)}`);
    return this;
  }
  gte(c: string, v: unknown) {
    this.where.push(`${c} >= ${this.p(v)}`);
    return this;
  }
  in(c: string, vs: unknown[]) {
    this.where.push(vs.length ? `${c} in (${vs.map((v) => this.p(v)).join(", ")})` : "false");
    return this;
  }
  not(c: string, op: string, v: unknown) {
    if (op === "is" && v === null) this.where.push(`${c} is not null`);
    else if (op === "in") {
      const list = String(v).replace(/^\(|\)$/g, "").split(",").map((x) => x.trim().replace(/^"|"$/g, ""));
      this.where.push(`${c} not in (${list.map((x) => this.p(x)).join(", ")})`);
    } else throw new Error(`pg-rest: not(${op}) не поддержан`);
    return this;
  }
  order(c: string, o: { ascending?: boolean } = {}) {
    this.orderBy.push(`${c} ${o.ascending === false ? "desc" : "asc"}`);
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }

  private sql(): string {
    const w = this.where.length ? ` where ${this.where.join(" and ")}` : "";
    const ret = this.returning ? ` returning ${this.returning}` : "";
    if (this.op === "select") {
      if (this.head) return `select count(*)::int as n from ${this.table}${w}`;
      return `select ${this.cols} from ${this.table}${w}${this.orderBy.length ? ` order by ${this.orderBy.join(", ")}` : ""}${this.max !== null ? ` limit ${this.max}` : ""}`;
    }
    if (this.op === "insert") {
      const cols = Object.keys(this.row!);
      const vals = cols.map((c) => this.p(this.row![c]));
      const onc = this.conflict ? (this.conflict.ignore ? ` on conflict (${this.conflict.on}) do nothing` : ` on conflict (${this.conflict.on}) do update set ${cols.map((c) => `${c} = excluded.${c}`).join(", ")}`) : "";
      return `insert into ${this.table} (${cols.join(", ")}) values (${vals.join(", ")})${onc}${ret}`;
    }
    if (this.op === "update") {
      // параметры set идут перед параметрами where: собираем заново
      const setParams: unknown[] = [];
      const set = Object.entries(this.row!).map(([c, v]) => {
        setParams.push(v !== null && typeof v === "object" ? JSON.stringify(v) : v);
        return `${c} = $${setParams.length}`;
      });
      const shift = setParams.length;
      const where = this.where.map((x) => x.replace(/\$(\d+)/g, (_m, n) => `$${Number(n) + shift}`));
      this.params = [...setParams, ...this.params];
      return `update ${this.table} set ${set.join(", ")}${where.length ? ` where ${where.join(" and ")}` : ""}${ret}`;
    }
    return `delete from ${this.table}${w}${ret}`;
  }

  then<A = Res, B = never>(ok?: ((v: Res) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    const run = async (): Promise<Res> => {
      try {
        const text = this.sql();
        const r = await this.db.query<Record<string, unknown>>(text, this.params);
        if (this.op === "select" && this.head) return { data: null, error: null, count: Number(r.rows[0]?.n ?? 0) };
        if (this.op !== "select" && !this.returning) return { data: null, error: null };
        // PostgREST отдаёт время строкой ISO
        const rows = r.rows.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v])));
        return { data: rows, error: null, count: this.countMode ? rows.length : null };
      } catch (e) {
        return { data: null, error: { message: (e as Error).message, code: (e as { code?: string }).code } };
      }
    };
    return run().then(ok, bad);
  }
}

/** Клиент «как supabase-js» поверх PGlite — передавать в порты lib/db как SupabaseClient (через unknown). */
export function pgRest(db: PGlite) {
  return { from: (table: string) => new Q(db, table) };
}
