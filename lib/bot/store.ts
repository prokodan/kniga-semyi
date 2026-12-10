// Хранилище бота: участники (bot_users) и настройки уведомлений (bot_settings).
// Адаптеры к базе — в lib/db/bot (А3в): Kysely (lib/db/bot/sql.ts, флаг repo_sql) и прежний supabase-js
// (lib/db/bot/supabase.ts); выбор — botStore() из lib/db/bot. Без базы и в тестах — память (MemoryBotStore).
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
  /** Т7б (#1033): прошлые значения счётчиков — для тревог «рост за сутки». Только числа и время. */
  getTrends(): Promise<Trends>;
  saveTrends(t: Trends): Promise<void>;
}

/** Отсчёт счётчика: сколько было на момент at. */
export type TrendSample = { at: string; total: number };
/** Т7б (#1033): прошлые значения счётчиков, по одному ключу на счётчик (сейчас — закрытия предохранителя пересборки глав). */
export type Trends = { refreshClosed?: TrendSample[] };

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
export const ALERTS_ROW = -2;

/** Служебная строка bot_settings (chat_id = -3): prefs = RunnerState (P1e). */
export const RUNNER_ROW = -3;

/** Служебная строка bot_settings (chat_id = -4): prefs = Trends (Т7б, #1033). */
export const TRENDS_ROW = -4;

export type BalanceProvider = "gemini" | "openai";
export type Balances = Partial<Record<BalanceProvider, { usd: number; at: string }>>;

/** Служебная строка bot_settings (chat_id = -1): prefs = Balances. */
export const BALANCES_ROW = -1;

export type LastDigest = { html: string; at: string };

/** Служебная строка bot_settings (chat_id = 0, у Telegram такого чата нет): prefs = { html, at } последней сводки. */
export const LAST_DIGEST_ROW = 0;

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
  trends: Trends = {};
  async getTrends() {
    return structuredClone(this.trends);
  }
  async saveTrends(t: Trends) {
    this.trends = structuredClone(t);
  }
}
