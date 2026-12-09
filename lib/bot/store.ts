// Хранилище бота: участники (bot_users) и настройки уведомлений (bot_settings).
// В проде — Supabase с service-ключом; без базы и в тестах — память.
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PREFS, type Prefs } from "./notify";

export type Role = "danil" | "vlad";
export type BotUser = { tg_id: number; name: string; github_login: string | null; role: Role | null };

export interface BotStore {
  getUser(tgId: number): Promise<BotUser | null>;
  upsertUser(user: BotUser): Promise<BotUser>;
  listUsers(): Promise<BotUser[]>;
  getPrefs(chatId: string): Promise<Prefs>;
  savePrefs(chatId: string, prefs: Prefs): Promise<void>;
  /** Последняя утренняя сводка — для кнопки «Сводка → Последняя». */
  getLastDigest(): Promise<LastDigest | null>;
  saveLastDigest(d: LastDigest): Promise<void>;
  /** Баланс ИИ, который Данил указал кнопкой «💰 Баланс ИИ»: сумма на счёте провайдера и момент, когда её указали. */
  getBalances(): Promise<Balances>;
  saveBalances(b: Balances): Promise<void>;
  /** P1a (bot_v2): активные тревоги — когда началась и когда последний раз отправлена (антиспам). */
  getAlertState(): Promise<AlertState>;
  saveAlertState(s: AlertState): Promise<void>;
  /** P1e (bot_v2): сторож своего раннера — что переключил бот, когда раннер ушёл офлайн, когда слали тревогу. */
  getRunnerState(): Promise<RunnerState>;
  saveRunnerState(s: RunnerState): Promise<void>;
}

/**
 * P1e: состояние сторожа раннера. По имени переменной репозитория (HEAVY_RUNNER / LIGHT_RUNNER).
 * Только метки, значения переменных и время — без ПД.
 */
export type RunnerWatch = {
  /** С какого момента раннер замечен офлайн (первая проверка, на которой его не было в сети). */
  offlineSince?: string;
  /** Когда последний раз ушла тревога «не в сети» (повтор — не чаще раза в 2 часа). */
  alertedAt?: string;
  /** Переключение сделал бот: что стояло до (метка раннера), что записали, когда. Нет поля — переменную менял человек. */
  switched?: { from: string; to: string; at: string };
};
export type RunnerState = {
  watch?: Record<string, RunnerWatch>;
  /** Прогоны, которые бот отменил (job висели в очереди) и должен перезапустить после остановки: id → когда отменён. */
  rerun?: Record<string, string>;
  /** Тревога «нет прав» уже отправлена (до исправления — тишина). Время отправки. */
  forbiddenAt?: string;
};

/** Ключ тревоги → { текст, с какого момента, когда отправлена }. Только обезличенные строки. */
export type AlertState = Record<string, { text: string; since: string; sentAt: string; critical: boolean }>;

/** Служебная строка bot_settings (chat_id = -2): prefs = AlertState. */
const ALERTS_ROW = -2;

/** Служебная строка bot_settings (chat_id = -3): prefs = RunnerState (P1e). */
const RUNNER_ROW = -3;

export type BalanceProvider = "gemini" | "openai";
export type Balances = Partial<Record<BalanceProvider, { usd: number; at: string }>>;

/** Служебная строка bot_settings (chat_id = -1): prefs = Balances. */
const BALANCES_ROW = -1;

export type LastDigest = { html: string; at: string };

/** Служебная строка bot_settings (chat_id = 0, у Telegram такого чата нет): prefs = { html, at } последней сводки. */
const LAST_DIGEST_ROW = 0;

export class MemoryBotStore implements BotStore {
  users = new Map<number, BotUser>();
  prefs = new Map<string, Prefs>();
  async getUser(id: number) {
    return this.users.get(id) ?? null;
  }
  async upsertUser(u: BotUser) {
    this.users.set(u.tg_id, { ...u });
    return u;
  }
  async listUsers() {
    return [...this.users.values()];
  }
  async getPrefs(chatId: string) {
    return { ...DEFAULT_PREFS, ...this.prefs.get(chatId) };
  }
  async savePrefs(chatId: string, p: Prefs) {
    this.prefs.set(chatId, { ...p });
  }
  lastDigest: LastDigest | null = null;
  async getLastDigest() {
    return this.lastDigest;
  }
  async saveLastDigest(d: LastDigest) {
    this.lastDigest = { ...d };
  }
  balances: Balances = {};
  async getBalances() {
    return { ...this.balances };
  }
  async saveBalances(b: Balances) {
    this.balances = { ...b };
  }
  alerts: AlertState = {};
  async getAlertState() {
    return structuredClone(this.alerts);
  }
  async saveAlertState(s: AlertState) {
    this.alerts = structuredClone(s);
  }
  runner: RunnerState = {};
  async getRunnerState() {
    return structuredClone(this.runner);
  }
  async saveRunnerState(s: RunnerState) {
    this.runner = structuredClone(s);
  }
}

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
}
