// А3в, пилот Repository: хранилище бота на Kysely + pg (обычный Postgres вместо PostgREST). Тот же контракт BotStore,
// что у MemoryBotStore и SupabaseBotStore — один контрактный тест на все (lib/db/bot/store.test.ts, PGlite).
// Поведение как у supabase-js: upsert = insert … on conflict (pk) do update тех же колонок; ошибка — «<таблица>: <текст>».
import { DEFAULT_PREFS, type Prefs } from "@/lib/bot/notify";
import {
  ALERTS_ROW,
  BALANCES_ROW,
  LAST_DIGEST_ROW,
  RUNNER_ROW,
  TRENDS_ROW,
  type AlertState,
  type Balances,
  type BotStore,
  type BotUser,
  type LastDigest,
  type RunnerState,
  type Trends,
} from "@/lib/bot/store";
import { json, type DbOrTx } from "@/lib/db/sql/core";

/** bot_settings.chat_id — bigint; TELEGRAM_CHAT_ID приходит строкой («-100…»). Не число — ошибка, как у PostgREST. */
function chatKey(chatId: string | number): number {
  const n = typeof chatId === "number" ? chatId : Number(chatId.trim());
  if (!Number.isSafeInteger(n)) throw new Error("bot_settings: chat_id не число");
  return n;
}

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message : "ошибка базы"}`);
  }
}

const USER_COLS = ["tg_id", "name", "github_login", "role"] as const;

export class SqlBotStore implements BotStore {
  constructor(private db: DbOrTx) {}

  async getUser(tgId: number) {
    const row = await tagged("bot_users", () =>
      this.db.selectFrom("bot_users").select(USER_COLS).where("tg_id", "=", tgId).executeTakeFirst(),
    );
    return (row as BotUser | undefined) ?? null;
  }

  async upsertUser(u: BotUser) {
    const row = { tg_id: u.tg_id, name: u.name, github_login: u.github_login, role: u.role, updated_at: new Date().toISOString() };
    await tagged("bot_users", () =>
      this.db
        .insertInto("bot_users")
        .values(row)
        .onConflict((oc) =>
          oc.column("tg_id").doUpdateSet({ name: row.name, github_login: row.github_login, role: row.role, updated_at: row.updated_at }),
        )
        .execute(),
    );
    return u;
  }

  async listUsers() {
    const rows = await tagged("bot_users", () => this.db.selectFrom("bot_users").select(USER_COLS).execute());
    return rows as BotUser[];
  }

  async getPrefs(chatId: string) {
    const prefs = await this.readRow<Partial<Prefs>>(chatKey(chatId));
    return { ...DEFAULT_PREFS, ...(prefs ?? {}) };
  }

  async savePrefs(chatId: string, prefs: Prefs) {
    await this.writeRow(chatKey(chatId), prefs);
  }

  /** Строка bot_settings: prefs (jsonb) или undefined, если строки нет. */
  private async readRow<T>(chatId: number): Promise<T | undefined> {
    const row = await tagged("bot_settings", () =>
      this.db.selectFrom("bot_settings").select("prefs").where("chat_id", "=", chatId).executeTakeFirst(),
    );
    return row?.prefs as T | undefined;
  }

  private async writeRow(chatId: number, prefs: unknown) {
    const updated_at = new Date().toISOString();
    await tagged("bot_settings", () =>
      this.db
        .insertInto("bot_settings")
        .values({ chat_id: chatId, prefs: json(prefs), updated_at })
        .onConflict((oc) => oc.column("chat_id").doUpdateSet({ prefs: json(prefs), updated_at }))
        .execute(),
    );
  }

  async getLastDigest() {
    const d = await this.readRow<Partial<LastDigest>>(LAST_DIGEST_ROW);
    return d?.html && d.at ? { html: d.html, at: d.at } : null;
  }
  async saveLastDigest(d: LastDigest) {
    await this.writeRow(LAST_DIGEST_ROW, d);
  }
  async getBalances() {
    return ((await this.readRow<Balances>(BALANCES_ROW)) ?? {}) as Balances;
  }
  async saveBalances(b: Balances) {
    await this.writeRow(BALANCES_ROW, b);
  }
  async getAlertState() {
    return ((await this.readRow<AlertState>(ALERTS_ROW)) ?? {}) as AlertState;
  }
  async saveAlertState(s: AlertState) {
    await this.writeRow(ALERTS_ROW, s);
  }
  async getRunnerState() {
    return ((await this.readRow<RunnerState>(RUNNER_ROW)) ?? {}) as RunnerState;
  }
  async saveRunnerState(s: RunnerState) {
    await this.writeRow(RUNNER_ROW, s);
  }
  async getTrends() {
    return ((await this.readRow<Trends>(TRENDS_ROW)) ?? {}) as Trends;
  }
  async saveTrends(t: Trends) {
    await this.writeRow(TRENDS_ROW, t);
  }
}
