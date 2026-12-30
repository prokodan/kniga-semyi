// А2г-2 (#981, ADR 0001 §3.1–§3.2): глобальные индексы «где лежит» — порт и три адаптера (память, Kysely, supabase-js).
// Чистый модуль без server-only: его гоняет контрактный тест (lib/db/region-index/index.test.ts) на памяти и на PGlite.
// Приватность №1: ключи — только HMAC (token_hmac = family_tokens.token_hash региона, login_hmac = accounts.email_hmac),
// открытых токенов, почт и имён здесь нет; ошибки — «<таблица>: <код>», без значений.
import type { SupabaseClient } from "@supabase/supabase-js";
import { withTx, type DbOrTx } from "../sql/core";

const HMAC_RE = /^[0-9a-f]{64}$/;
const REGION_RE = /^[a-z][a-z0-9]{1,15}$/;

export interface FamilyIndexRow {
  region: string;
  epoch: number;
  state: "active" | "moving";
}

/** Переезд семьи в индексе (точка фиксации А6 «switching»): сравнение-и-замена по (регион, epoch). */
export interface IndexMove {
  familyId: string;
  from: string;
  to: string;
  /** epoch, прочитанный до переезда: кто-то успел раньше — false, ничего не меняется. */
  epoch: number;
  /** family_tokens.token_hash семьи (все, и отозванные: «ссылка устарела» должна говорить регион, где семья). */
  tokenHmacs: readonly string[];
  /** accounts.email_hmac участников, чей аккаунт переезжает вместе с семьёй (#982); можно пусто. */
  loginHmacs?: readonly string[];
}

export interface RegionIndexStore {
  family(familyId: string): Promise<FamilyIndexRow | null>;
  /** Новая семья: строка, если её ещё нет (повтор и гонка — не ошибка, существующий регион не перезаписывается). */
  putFamily(familyId: string, region: string): Promise<void>;
  token(tokenHmac: string): Promise<string | null>;
  /** Новые ссылки семьи; существующие строки не перезаписываются (регион меняет только переезд). */
  putTokens(tokenHmacs: readonly string[], region: string): Promise<void>;
  account(loginHmac: string): Promise<string | null>;
  putAccount(loginHmac: string, region: string): Promise<void>;
  /** true — переехала (epoch + 1), false — регион или epoch уже другие. Ссылки и аккаунты — в той же транзакции (Kysely). */
  move(m: IndexMove): Promise<boolean>;
  /** #1819: центр переехал целиком — вход его людей, у которых в прежнем регионе больше ничего нет, теперь там же. Только глобальная часть, как move. */
  moveAccounts(loginHmacs: readonly string[], region: string): Promise<void>;
}

function checkRegion(region: string): string {
  if (!REGION_RE.test(region)) throw new Error("region_index: неверный id региона");
  return region;
}

function checkHmacs(list: readonly string[]): string[] {
  for (const h of list) if (!HMAC_RE.test(h)) throw new Error("region_index: ключ не HMAC-SHA256");
  return [...new Set(list)];
}

const asState = (v: string): FamilyIndexRow["state"] => (v === "moving" ? "moving" : "active");

// ---------------------------------------------------------------- память (тесты, локально без базы)

export class MemoryRegionIndex implements RegionIndexStore {
  readonly families = new Map<string, FamilyIndexRow>();
  readonly tokens = new Map<string, string>();
  readonly accounts = new Map<string, string>();

  async family(familyId: string) {
    const r = this.families.get(familyId.toLowerCase());
    return r ? { ...r } : null;
  }
  async putFamily(familyId: string, region: string) {
    const id = familyId.toLowerCase();
    if (!this.families.has(id)) this.families.set(id, { region: checkRegion(region), epoch: 0, state: "active" });
  }
  async token(h: string) {
    return this.tokens.get(h) ?? null;
  }
  async putTokens(list: readonly string[], region: string) {
    checkRegion(region);
    for (const h of checkHmacs(list)) if (!this.tokens.has(h)) this.tokens.set(h, region);
  }
  async account(h: string) {
    return this.accounts.get(h) ?? null;
  }
  async putAccount(h: string, region: string) {
    checkRegion(region);
    checkHmacs([h]);
    if (!this.accounts.has(h)) this.accounts.set(h, region);
  }
  async move(m: IndexMove) {
    checkRegion(m.to);
    const tokens = checkHmacs(m.tokenHmacs);
    const logins = checkHmacs(m.loginHmacs ?? []);
    const id = m.familyId.toLowerCase();
    const cur = this.families.get(id);
    if (!cur || cur.region !== m.from || cur.epoch !== m.epoch) return false;
    this.families.set(id, { region: m.to, epoch: cur.epoch + 1, state: "active" });
    for (const h of tokens) this.tokens.set(h, m.to);
    for (const h of logins) this.accounts.set(h, m.to);
    return true;
  }
  async moveAccounts(list: readonly string[], region: string) {
    for (const h of checkHmacs(list)) this.accounts.set(h, checkRegion(region));
  }
}

// ---------------------------------------------------------------- Kysely (обычный Postgres)

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    const code = (e as { code?: string }).code;
    throw new Error(`${table}: ${code ?? (e instanceof Error ? e.message.slice(0, 120) : "ошибка базы")}`);
  }
}

export class SqlRegionIndex implements RegionIndexStore {
  constructor(private db: DbOrTx) {}

  async family(familyId: string) {
    const r = await tagged("family_index", () =>
      this.db.selectFrom("family_index").select(["region", "epoch", "state"]).where("family_id", "=", familyId).executeTakeFirst(),
    );
    return r ? { region: r.region, epoch: Number(r.epoch), state: asState(r.state) } : null;
  }

  async putFamily(familyId: string, region: string) {
    await tagged("family_index", () =>
      this.db
        .insertInto("family_index")
        .values({ family_id: familyId, region: checkRegion(region) })
        .onConflict((oc) => oc.column("family_id").doNothing())
        .execute(),
    );
  }

  async token(h: string) {
    if (!HMAC_RE.test(h)) return null;
    const r = await tagged("token_index", () => this.db.selectFrom("token_index").select("region").where("token_hmac", "=", h).executeTakeFirst());
    return r?.region ?? null;
  }

  async putTokens(list: readonly string[], region: string) {
    const hs = checkHmacs(list);
    if (!hs.length) return;
    checkRegion(region);
    await tagged("token_index", () =>
      this.db
        .insertInto("token_index")
        .values(hs.map((token_hmac) => ({ token_hmac, region })))
        .onConflict((oc) => oc.column("token_hmac").doNothing())
        .execute(),
    );
  }

  async account(h: string) {
    if (!HMAC_RE.test(h)) return null;
    const r = await tagged("account_index", () => this.db.selectFrom("account_index").select("region").where("login_hmac", "=", h).executeTakeFirst());
    return r?.region ?? null;
  }

  async putAccount(h: string, region: string) {
    checkHmacs([h]);
    await tagged("account_index", () =>
      this.db
        .insertInto("account_index")
        .values({ login_hmac: h, region: checkRegion(region) })
        .onConflict((oc) => oc.column("login_hmac").doNothing())
        .execute(),
    );
  }

  async move(m: IndexMove) {
    checkRegion(m.to);
    const tokens = checkHmacs(m.tokenHmacs);
    const logins = checkHmacs(m.loginHmacs ?? []);
    return withTx(this.db, async (tx) => {
      const now = new Date();
      const r = await tagged("family_index", () =>
        tx
          .updateTable("family_index")
          .set((eb) => ({ region: m.to, epoch: eb("epoch", "+", 1), state: "active", updated_at: now }))
          .where("family_id", "=", m.familyId)
          .where("region", "=", m.from)
          .where("epoch", "=", m.epoch)
          .executeTakeFirst(),
      );
      if (Number(r.numUpdatedRows) !== 1) return false;
      if (tokens.length) {
        await tagged("token_index", () =>
          tx
            .insertInto("token_index")
            .values(tokens.map((token_hmac) => ({ token_hmac, region: m.to })))
            .onConflict((oc) => oc.column("token_hmac").doUpdateSet({ region: m.to, updated_at: now }))
            .execute(),
        );
      }
      if (logins.length) {
        await tagged("account_index", () =>
          tx
            .insertInto("account_index")
            .values(logins.map((login_hmac) => ({ login_hmac, region: m.to })))
            .onConflict((oc) => oc.column("login_hmac").doUpdateSet({ region: m.to, updated_at: now }))
            .execute(),
        );
      }
      return true;
    });
  }

  async moveAccounts(list: readonly string[], region: string) {
    const logins = checkHmacs(list);
    if (!logins.length) return;
    checkRegion(region);
    await tagged("account_index", () =>
      this.db
        .insertInto("account_index")
        .values(logins.map((login_hmac) => ({ login_hmac, region })))
        .onConflict((oc) => oc.column("login_hmac").doUpdateSet({ region, updated_at: new Date() }))
        .execute(),
    );
  }
}

// ---------------------------------------------------------------- supabase-js (прод без DATABASE_URL)

/** PostgREST без транзакций: переезд — сначала сравнение-и-замена в family_index (истина), затем ссылки и аккаунты. */
export class SupabaseRegionIndex implements RegionIndexStore {
  constructor(private db: SupabaseClient) {}

  private fail(table: string, error: { code?: string; message?: string }): never {
    throw new Error(`${table}: ${error.code ?? error.message?.slice(0, 120) ?? "ошибка базы"}`);
  }

  async family(familyId: string) {
    const { data, error } = await this.db.from("family_index").select("region, epoch, state").eq("family_id", familyId).maybeSingle();
    if (error) this.fail("family_index", error);
    const r = data as { region: string; epoch: number; state: string } | null;
    return r ? { region: r.region, epoch: Number(r.epoch), state: asState(r.state) } : null;
  }

  async putFamily(familyId: string, region: string) {
    const { error } = await this.db
      .from("family_index")
      .upsert({ family_id: familyId, region: checkRegion(region) }, { onConflict: "family_id", ignoreDuplicates: true });
    if (error) this.fail("family_index", error);
  }

  async token(h: string) {
    if (!HMAC_RE.test(h)) return null;
    const { data, error } = await this.db.from("token_index").select("region").eq("token_hmac", h).maybeSingle();
    if (error) this.fail("token_index", error);
    return (data as { region: string } | null)?.region ?? null;
  }

  async putTokens(list: readonly string[], region: string) {
    const hs = checkHmacs(list);
    if (!hs.length) return;
    checkRegion(region);
    const { error } = await this.db
      .from("token_index")
      .upsert(hs.map((token_hmac) => ({ token_hmac, region })), { onConflict: "token_hmac", ignoreDuplicates: true });
    if (error) this.fail("token_index", error);
  }

  async account(h: string) {
    if (!HMAC_RE.test(h)) return null;
    const { data, error } = await this.db.from("account_index").select("region").eq("login_hmac", h).maybeSingle();
    if (error) this.fail("account_index", error);
    return (data as { region: string } | null)?.region ?? null;
  }

  async putAccount(h: string, region: string) {
    checkHmacs([h]);
    const { error } = await this.db
      .from("account_index")
      .upsert({ login_hmac: h, region: checkRegion(region) }, { onConflict: "login_hmac", ignoreDuplicates: true });
    if (error) this.fail("account_index", error);
  }

  async move(m: IndexMove) {
    checkRegion(m.to);
    const tokens = checkHmacs(m.tokenHmacs);
    const logins = checkHmacs(m.loginHmacs ?? []);
    const now = new Date().toISOString();
    const { data, error } = await this.db
      .from("family_index")
      .update({ region: m.to, epoch: m.epoch + 1, state: "active", updated_at: now })
      .eq("family_id", m.familyId)
      .eq("region", m.from)
      .eq("epoch", m.epoch)
      .select("family_id");
    if (error) this.fail("family_index", error);
    if (!data?.length) return false;
    if (tokens.length) {
      const r = await this.db.from("token_index").upsert(tokens.map((token_hmac) => ({ token_hmac, region: m.to, updated_at: now })), { onConflict: "token_hmac" });
      if (r.error) this.fail("token_index", r.error);
    }
    if (logins.length) {
      const r = await this.db.from("account_index").upsert(logins.map((login_hmac) => ({ login_hmac, region: m.to, updated_at: now })), { onConflict: "login_hmac" });
      if (r.error) this.fail("account_index", r.error);
    }
    return true;
  }

  async moveAccounts(list: readonly string[], region: string) {
    const logins = checkHmacs(list);
    if (!logins.length) return;
    const updated_at = new Date().toISOString();
    const r = await this.db.from("account_index").upsert(logins.map((login_hmac) => ({ login_hmac, region: checkRegion(region), updated_at })), { onConflict: "login_hmac" });
    if (r.error) this.fail("account_index", r.error);
  }
}

// ---------------------------------------------------------------- регион читает глобальную часть (решения по #1068, #1095)

/** Запись глобального индекса из выкладки региона (А2з, #1095 п. 1: подписанная ручка глобального хоста). */
export interface RegionIndexWriter {
  putFamily(familyId: string, region: string): Promise<void>;
  putTokens(tokenHmacs: readonly string[], region: string): Promise<void>;
  putAccount(loginHmac: string, region: string): Promise<void>;
}

/**
 * #1068 (решение Данила 11.12): до запуска kz1 регион читает глобальный индекс напрямую — адрес глобальной базы с отдельной
 * ролью только на select (`region_index_reader`, миграция 20261212090000). Писать в глобальную базу регион не может (у роли
 * нет прав) — решение по #1095 п. 1: запись идёт подписанной ручкой глобального хоста (`write`, `SignedIndexWriter`:
 * HMAC общего секрета регионов, срок подписи, идемпотентно). Писателя нет (не заданы `GLOBAL_ORIGIN` / `REGIONS_SECRET`) —
 * исключение `region_index: запись из региона`, его ловит и пишет в лог вызывающий (quietly). Переезд (move) — только
 * глобальная часть (А6): отсюда всегда отказ.
 */
export class ReadOnlyRegionIndex implements RegionIndexStore {
  constructor(
    private read: RegionIndexStore | null,
    private write: RegionIndexWriter | null = null,
  ) {}

  private refuse(): never {
    throw new Error("region_index: запись из региона не настроена (нет подписанной ручки глобального хоста)");
  }

  /** Запись настроена (подписанная ручка глобального хоста). */
  get writable(): boolean {
    return this.write !== null;
  }

  async family(familyId: string) {
    return this.read ? this.read.family(familyId) : null;
  }
  async token(h: string) {
    return this.read ? this.read.token(h) : null;
  }
  async account(h: string) {
    return this.read ? this.read.account(h) : null;
  }
  async putFamily(familyId?: string, region?: string): Promise<void> {
    if (!this.write || !familyId || !region) this.refuse();
    await this.write.putFamily(familyId, checkRegion(region));
  }
  async putTokens(tokenHmacs?: readonly string[], region?: string): Promise<void> {
    if (!this.write || !tokenHmacs || !region) this.refuse();
    await this.write.putTokens(checkHmacs(tokenHmacs), checkRegion(region));
  }
  async putAccount(loginHmac?: string, region?: string): Promise<void> {
    if (!this.write || !loginHmac || !region) this.refuse();
    checkHmacs([loginHmac]);
    await this.write.putAccount(loginHmac, checkRegion(region));
  }
  async move(): Promise<boolean> {
    throw new Error("region_index: переезд — только глобальная часть (А6), не выкладка региона");
  }
  async moveAccounts(): Promise<void> {
    throw new Error("region_index: переезд — только глобальная часть (А6), не выкладка региона");
  }
}
