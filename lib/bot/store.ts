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
}

/** Ключ тревоги → { текст, с какого момента, когда отправлена }. Только обезличенные строки. */
export type AlertState = Record<string, { text: string; since: string; sentAt: string; critical: boolean }>;

/** Служебная строка bot_settings (chat_id = -2): prefs = AlertState. */
const ALERTS_ROW = -2;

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
  async getLastDigest() {
    const { data, error } = await this.db.from("bot_settings").select("prefs").eq("chat_id", LAST_DIGEST_ROW).maybeSingle();
    if (error) throw new Error(`bot_settings: ${error.message}`);
    const d = data?.prefs as Partial<LastDigest> | undefined;
    return d?.html && d.at ? { html: d.html, at: d.at } : null;
  }
  async saveLastDigest(d: LastDigest) {
    const { error } = await this.db
      .from("bot_settings")
      .upsert({ chat_id: LAST_DIGEST_ROW, prefs: d, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_settings: ${error.message}`);
  }
  async getBalances() {
    const { data, error } = await this.db.from("bot_settings").select("prefs").eq("chat_id", BALANCES_ROW).maybeSingle();
    if (error) throw new Error(`bot_settings: ${error.message}`);
    return ((data?.prefs as Balances | undefined) ?? {}) as Balances;
  }
  async saveBalances(b: Balances) {
    const { error } = await this.db
      .from("bot_settings")
      .upsert({ chat_id: BALANCES_ROW, prefs: b, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_settings: ${error.message}`);
  }
  async getAlertState() {
    const { data, error } = await this.db.from("bot_settings").select("prefs").eq("chat_id", ALERTS_ROW).maybeSingle();
    if (error) throw new Error(`bot_settings: ${error.message}`);
    return ((data?.prefs as AlertState | undefined) ?? {}) as AlertState;
  }
  async saveAlertState(s: AlertState) {
    const { error } = await this.db
      .from("bot_settings")
      .upsert({ chat_id: ALERTS_ROW, prefs: s, updated_at: new Date().toISOString() });
    if (error) throw new Error(`bot_settings: ${error.message}`);
  }
}
