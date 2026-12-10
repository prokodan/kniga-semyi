// А3в: прежний адаптер хранилища бота на supabase-js (PostgREST) — перенесён из lib/bot/store.ts без изменений.
// Работает, пока область bot не переведена в проде (lib/db/sql/areas.ts → prod: true); потом удаляется (docs/REPOSITORY.md §6).
import type { SupabaseClient } from "@supabase/supabase-js";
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

export class SupabaseBotStore implements BotStore {
  constructor(private db: SupabaseClient) {}

  async getUser(tgId: number) {
    const { data, error } = await this.db.from("bot_users").select("tg_id,name,github_login,role").eq("tg_id", tgId).maybeSingle();
    if (error) throw new Error(`bot_users: ${error.message}`);
    return (data as BotUser | null) ?? null;
  }
  async upsertUser(u: BotUser) {
    const { error } = await this.db.from("bot_users").upsert({ ...u, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_users: ${error.message}`);
    return u;
  }
  async listUsers() {
    const { data, error } = await this.db.from("bot_users").select("tg_id,name,github_login,role");
    if (error) throw new Error(`bot_users: ${error.message}`);
    return (data ?? []) as BotUser[];
  }
  async getPrefs(chatId: string) {
    const { data, error } = await this.db.from("bot_settings").select("prefs").eq("chat_id", chatId).maybeSingle();
    if (error) throw new Error(`bot_settings: ${error.message}`);
    return { ...DEFAULT_PREFS, ...((data?.prefs as Partial<Prefs> | undefined) ?? {}) };
  }
  async savePrefs(chatId: string, prefs: Prefs) {
    const { error } = await this.db
      .from("bot_settings")
      .upsert({ chat_id: chatId, prefs, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_settings: ${error.message}`);
  }
  /** Служебные строки bot_settings (chat_id ≤ 0): один обращение к таблице на чтение и на запись. */
  private async readRow<T>(chatId: number): Promise<T | undefined> {
    const { data, error } = await this.db.from("bot_settings").select("prefs").eq("chat_id", chatId).maybeSingle();
    if (error) throw new Error(`bot_settings: ${error.message}`);
    return data?.prefs as T | undefined;
  }
  private async writeRow(chatId: number, prefs: unknown) {
    const { error } = await this.db.from("bot_settings").upsert({ chat_id: chatId, prefs, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_settings: ${error.message}`);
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
