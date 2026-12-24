// Без server-only: модуль зовут репозитории конвейера и интервью, которые тесты грузят без сборки Next. Остальной код
// импортирует через ./tokens (server-only).
// А1б (ADR 0002 §6): поиск семьи по ссылке — по хэшу токена в family_tokens; отзыв и перевыпуск; ссылка киоска / центра;
// служебный токен для kick. Формулы — ./token-core.ts. Запросы к базе — только здесь (порт TokenRows), правило ADR 0001.
//
// Режимы:
//   hash   — задан TOKEN_PEPPER (≥ 32 знаков). Вход — по HMAC токена; новая семья пишет только хэш (families.access_token = null).
//            Пока перенос не обнулил старые токены, ссылка без строки в family_tokens находится по families.access_token
//            (переходный путь) и сразу получает строку-хэш — шаг «обнуление» после этого уберёт открытый текст.
//            Строка-хэш есть, но отозвана → не пускаем, и переходный путь для неё не проверяется.
//   legacy — перца нет: всё как до А1б (поиск по families.access_token), /api/health предупреждает. Без этого слияние
//            до появления переменной в Vercel закрыло бы вход всем семьям.
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { plainSql } from "./plain";
import { env } from "@/lib/env";
import {
  derivedLinkToken,
  hashToken,
  memberLinkToken,
  HASH_RE,
  newToken,
  parsePepper,
  PEPPER_MIN_LENGTH,
  pepperFingerprint,
  pepperState,
  sameSecret,
  systemToken,
  type TokenKind,
} from "./token-core";

export type TokenMode = "hash" | "legacy";

/** last_used_at обновляем не чаще раза в час на ссылку — без записи в базу на каждый просмотр. */
export const TOUCH_EVERY_MS = 60 * 60 * 1000;

export interface TokenRow {
  id: string;
  family_id: string;
  kind: string;
  created_at: string;
  revoked_at: string | null;
  last_used_at: string | null;
}

/** Порт строк: Supabase на сайте, память в тестах. */
export interface TokenRows {
  byHash(hash: string): Promise<TokenRow | null>;
  /** Конфликт по token_hash — молча пропустить (гонка двух запросов, повтор переноса). */
  insert(row: { id: string; family_id: string; token_hash: string; kind: TokenKind }): Promise<void>;
  touch(id: string, at: string): Promise<void>;
  active(familyId: string, kind: TokenKind): Promise<TokenRow[]>;
  /** Отозвать все действующие ссылки семьи, кроме exceptHash (новой); число отозванных. */
  revokeAll(familyId: string, at: string, exceptHash: string): Promise<number>;
  /** Переходный путь: семья по families.access_token. */
  legacyFamilyId(token: string): Promise<string | null>;
  /** families.access_token по id (только режим legacy: ссылка киоска и центра как раньше). */
  legacyToken(familyId: string): Promise<string | null>;
  /** families.access_token := значение (null — обнулить). */
  setLegacy(familyId: string, token: string | null): Promise<void>;
  // Т9 (#1081): личные ссылки участников (kind member, колонка account_id — миграция 20261211180000). Колонку читают только
  // эти методы: byHash / active её не выбирают — до migrate вход по ссылке семьи не ломается.
  /** Аккаунт личной ссылки (строка kind member); нет — null. */
  accountOf(id: string): Promise<string | null>;
  /** Записать личную ссылку участника (конфликт по token_hash — молча). */
  insertMember(row: { id: string; family_id: string; token_hash: string; account_id: string }): Promise<void>;
  /** Действующие личные ссылки участника в семье. */
  activeMember(familyId: string, accountId: string): Promise<TokenRow[]>;
  /** Отозвать личные ссылки участника в семье; сколько. */
  revokeMember(familyId: string, accountId: string, at: string): Promise<number>;
}

/** Таблицы family_tokens ещё нет (код выложен раньше, чем workflow migrate применил миграцию) — работаем по-старому. */
export class TokenTableMissing extends Error {
  constructor() {
    super("family_tokens: таблицы нет");
    this.name = "TokenTableMissing";
  }
}

/** kind — вид ссылки (family / kiosk / member); accountId — у личной ссылки участника (Т9). */
export type Resolved = { familyId: string; tokenId: string | null; kind?: string; accountId?: string | null } | { revoked: true } | null;

export interface TokenConfig {
  pepper: string | null;
  cronSecret: string | null;
  now?: () => Date;
}

export class TokenService {
  readonly mode: TokenMode;
  constructor(
    private rows: TokenRows,
    private cfg: TokenConfig,
  ) {
    this.mode = cfg.pepper ? "hash" : "legacy";
  }

  private now() {
    return this.cfg.now?.() ?? new Date();
  }

  /** Семья по токену ссылки. { revoked } — ссылку перевыпустили (страница скажет «ссылка устарела»). */
  async resolve(token: string): Promise<Resolved> {
    if (!token) return null;
    if (!this.cfg.pepper) {
      const id = await this.rows.legacyFamilyId(token);
      return id ? { familyId: id, tokenId: null, kind: "family" } : null;
    }
    const hash = hashToken(token, this.cfg.pepper);
    let row: TokenRow | null;
    try {
      row = await this.rows.byHash(hash);
    } catch (e) {
      if (!(e instanceof TokenTableMissing)) throw e;
      const id = await this.rows.legacyFamilyId(token);
      return id ? { familyId: id, tokenId: null, kind: "family" } : null;
    }
    if (row) {
      if (row.revoked_at) return { revoked: true };
      const now = this.now();
      if (!row.last_used_at || now.getTime() - Date.parse(row.last_used_at) > TOUCH_EVERY_MS) {
        await this.rows.touch(row.id, now.toISOString()).catch(() => undefined); // метка использования не критична
      }
      if (row.kind === "member") {
        const accountId = await this.rows.accountOf(row.id);
        // личная ссылка без аккаунта (аккаунт удалён — строка уходит каскадом; гонка) — как отозванная
        return accountId ? { familyId: row.family_id, tokenId: row.id, kind: "member", accountId } : { revoked: true };
      }
      return { familyId: row.family_id, tokenId: row.id, kind: row.kind };
    }
    // Переходный путь: семья ещё не перенесена (или строку вставил тест / seed напрямую)
    const legacy = await this.rows.legacyFamilyId(token);
    if (!legacy) return null;
    const id = randomUUID();
    await this.rows.insert({ id, family_id: legacy, token_hash: hash, kind: "family" }).catch(() => undefined);
    return { familyId: legacy, tokenId: null, kind: "family" };
  }

  /** Токен подходит семье: служебный (CRON_SECRET) или действующая ссылка этой семьи. */
  async matches(familyId: string, token: string): Promise<boolean> {
    if (!token || !familyId) return false;
    if (this.cfg.cronSecret && sameSecret(token, systemToken(this.cfg.cronSecret, familyId))) return true;
    const hit = await this.resolve(token);
    return Boolean(hit && "familyId" in hit && hit.familyId === familyId);
  }

  /** Ссылку перевыпустили (строка-хэш есть и отозвана). В режиме legacy отзыва нет — false. */
  async isRevoked(token: string): Promise<boolean> {
    if (!token || !this.cfg.pepper) return false;
    const row = await this.rows.byHash(hashToken(token, this.cfg.pepper)).catch(() => null);
    return Boolean(row?.revoked_at);
  }

  /**
   * Записать токен семьи: режим hash — только строка-хэш (открытый текст вызывающий показывает один раз и не хранит);
   * legacy или таблицы ещё нет — в families.access_token, как раньше. Возвращает, куда записали.
   */
  async register(familyId: string, token: string, kind: TokenKind = "family"): Promise<TokenMode> {
    if (!this.cfg.pepper) {
      await this.rows.setLegacy(familyId, token);
      return "legacy";
    }
    const hash = hashToken(token, this.cfg.pepper);
    try {
      await this.rows.insert({ id: randomUUID(), family_id: familyId, token_hash: hash, kind });
      // insert молчит при конфликте по хэшу — проверяем, что строка наша
      const row = await this.rows.byHash(hash);
      if (!row || row.family_id !== familyId || row.revoked_at) throw new Error("ссылка семьи не записалась");
      return "hash";
    } catch (e) {
      if (!(e instanceof TokenTableMissing)) throw e;
      await this.rows.setLegacy(familyId, token);
      return "legacy";
    }
  }

  /** Новый токен семьи, записанный по правилам register. */
  async issue(familyId: string, kind: TokenKind = "family"): Promise<string> {
    const token = newToken();
    await this.register(familyId, token, kind);
    return token;
  }

  /**
   * Перевыпуск: все действующие ссылки семьи (кроме личных ссылок участников — решение Данила 11.12, #1099: они стоят на
   * членстве, а не на ссылке семьи) отзываются, открытый токен в families обнуляется, выдаётся новая ссылка
   * (показывается оператору один раз). legacy: новая ссылка пишется в families.access_token — старая перестаёт работать.
   */
  async reissue(familyId: string): Promise<{ token: string; revoked: number }> {
    if (!this.cfg.pepper) {
      const token = newToken();
      await this.rows.setLegacy(familyId, token);
      return { token, revoked: 1 };
    }
    // Сначала новая ссылка, потом отзыв остальных: сбой посередине не оставит семью без входа
    const token = newToken();
    // таблицы ещё нет — register записал новую ссылку в families (перевыпуск по-старому: прежняя больше не откроется)
    if ((await this.register(familyId, token, "family")) !== "hash") return { token, revoked: 1 };
    const revoked = await this.rows.revokeAll(familyId, this.now().toISOString(), hashToken(token, this.cfg.pepper));
    await this.rows.setLegacy(familyId, null);
    return { token, revoked };
  }

  /**
   * Ссылка семьи для киоска и кабинета центра (QR на экране сессии, ссылки архива): показывается повторно, поэтому
   * выводится из id строки kind «kiosk» (derivedLinkToken). Нет действующей строки — создаём. legacy — families.access_token.
   */
  async serviceToken(familyId: string): Promise<string | null> {
    if (!this.cfg.pepper) return this.rows.legacyToken(familyId);
    let rows: TokenRow[];
    try {
      rows = await this.rows.active(familyId, "kiosk");
    } catch (e) {
      if (e instanceof TokenTableMissing) return this.rows.legacyToken(familyId);
      throw e;
    }
    const first = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    if (first) return derivedLinkToken(this.cfg.pepper, first.id);
    const id = randomUUID();
    const token = derivedLinkToken(this.cfg.pepper, id);
    await this.rows.insert({ id, family_id: familyId, token_hash: hashToken(token, this.cfg.pepper), kind: "kiosk" });
    return token;
  }

  /**
   * Т9 (#1081): личная ссылка участника (кабинет → «Открыть книгу»): выводится из id строки kind member (memberLinkToken).
   * Нет действующей строки — создаём. null — режим legacy (перца нет): вызывающий берёт ссылку семьи, как раньше.
   */
  async memberToken(familyId: string, accountId: string): Promise<string | null> {
    if (!this.cfg.pepper) return null;
    const rows = await this.rows.activeMember(familyId, accountId);
    const first = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    if (first) return memberLinkToken(this.cfg.pepper, first.id);
    const id = randomUUID();
    const token = memberLinkToken(this.cfg.pepper, id);
    await this.rows.insertMember({ id, family_id: familyId, token_hash: hashToken(token, this.cfg.pepper), account_id: accountId });
    return token;
  }

  /** Т9: участника убрали — его личные ссылки в этой книге больше не открывают её («ссылка устарела»). */
  async revokeMember(familyId: string, accountId: string): Promise<number> {
    if (!this.cfg.pepper) return 0;
    return this.rows.revokeMember(familyId, accountId, this.now().toISOString());
  }
}

// ---------------- Supabase ----------------

const COLS = "id, family_id, kind, created_at, revoked_at, last_used_at";

/** Ошибка PostgREST «таблицы нет» (до migrate): PGRST205 — нет в кэше схемы, 42P01 — нет в базе. */
function tableError(what: string, error: { code?: string } | null): Error {
  if (error?.code === "PGRST205" || error?.code === "42P01") return new TokenTableMissing();
  return new Error(`${what}: ${error?.code ?? "db"}`);
}

export class SupabaseTokenRows implements TokenRows {
  constructor(private db: SupabaseClient) {}

  async byHash(hash: string) {
    if (!HASH_RE.test(hash)) return null;
    const { data, error } = await this.db.from("family_tokens").select(COLS).eq("token_hash", hash).maybeSingle();
    if (error) throw tableError("ссылка семьи", error);
    return (data as TokenRow | null) ?? null;
  }
  async insert(row: { id: string; family_id: string; token_hash: string; kind: TokenKind }) {
    const { error } = await this.db.from("family_tokens").upsert(row, { onConflict: "token_hash", ignoreDuplicates: true });
    if (error) throw tableError("запись ссылки семьи", error);
  }
  async touch(id: string, at: string) {
    await this.db.from("family_tokens").update({ last_used_at: at }).eq("id", id);
  }
  async active(familyId: string, kind: TokenKind) {
    const { data, error } = await this.db.from("family_tokens").select(COLS).eq("family_id", familyId).eq("kind", kind).is("revoked_at", null);
    if (error) throw tableError("ссылки семьи", error);
    return (data ?? []) as TokenRow[];
  }
  async revokeAll(familyId: string, at: string, exceptHash: string) {
    const { data, error } = await this.db
      .from("family_tokens")
      .update({ revoked_at: at })
      .eq("family_id", familyId)
      .is("revoked_at", null)
      .neq("kind", "member") // Т10 (#1099): личные ссылки участников стоят на членстве — перевыпуск их не трогает
      .neq("token_hash", exceptHash)
      .select("id");
    if (error) throw tableError("отзыв ссылок семьи", error);
    return (data ?? []).length;
  }
  async legacyFamilyId(token: string) {
    const { data, error } = await this.db.from("families").select("id").eq("access_token", token).maybeSingle();
    if (error) throw new Error(`поиск семьи: ${error.code ?? "db"}`);
    return (data as { id: string } | null)?.id ?? null;
  }
  async legacyToken(familyId: string) {
    const { data, error } = await this.db.from("families").select("access_token").eq("id", familyId).maybeSingle();
    if (error) throw new Error(`семья: ${error.code ?? "db"}`);
    return (data as { access_token: string | null } | null)?.access_token ?? null;
  }
  async setLegacy(familyId: string, token: string | null) {
    const { error } = await this.db.from("families").update({ access_token: token }).eq("id", familyId);
    if (error) throw new Error(`ссылка семьи: ${error.code ?? "db"}`);
  }
  async accountOf(id: string) {
    const { data, error } = await this.db.from("family_tokens").select("account_id").eq("id", id).maybeSingle();
    if (error) throw tableError("личная ссылка", error);
    return (data as { account_id: string | null } | null)?.account_id ?? null;
  }
  async insertMember(row: { id: string; family_id: string; token_hash: string; account_id: string }) {
    const { error } = await this.db.from("family_tokens").upsert({ ...row, kind: "member" }, { onConflict: "token_hash", ignoreDuplicates: true });
    if (error) throw tableError("запись личной ссылки", error);
  }
  async activeMember(familyId: string, accountId: string) {
    const { data, error } = await this.db
      .from("family_tokens")
      .select(COLS)
      .eq("family_id", familyId)
      .eq("kind", "member")
      .eq("account_id", accountId)
      .is("revoked_at", null);
    if (error) throw tableError("личные ссылки", error);
    return (data ?? []) as TokenRow[];
  }
  async revokeMember(familyId: string, accountId: string, at: string) {
    const { data, error } = await this.db
      .from("family_tokens")
      .update({ revoked_at: at })
      .eq("family_id", familyId)
      .eq("kind", "member")
      .eq("account_id", accountId)
      .is("revoked_at", null)
      .select("id");
    if (error) throw tableError("отзыв личных ссылок", error);
    return (data ?? []).length;
  }
}

// ---------------- память (тесты) ----------------

export class MemoryTokenRows implements TokenRows {
  rows = new Map<string, TokenRow & { token_hash: string; account_id?: string | null }>();
  /** id семьи → families.access_token */
  legacy = new Map<string, string | null>();

  async byHash(hash: string) {
    const r = [...this.rows.values()].find((x) => x.token_hash === hash);
    return r ? structuredClone(r) : null;
  }
  async insert(row: { id: string; family_id: string; token_hash: string; kind: TokenKind }) {
    if ([...this.rows.values()].some((x) => x.token_hash === row.token_hash)) return;
    this.rows.set(row.id, { ...row, created_at: new Date().toISOString(), revoked_at: null, last_used_at: null });
  }
  async touch(id: string, at: string) {
    const r = this.rows.get(id);
    if (r) r.last_used_at = at;
  }
  async active(familyId: string, kind: TokenKind) {
    return [...this.rows.values()].filter((r) => r.family_id === familyId && r.kind === kind && !r.revoked_at).map((r) => structuredClone(r));
  }
  async revokeAll(familyId: string, at: string, exceptHash: string) {
    let n = 0;
    for (const r of this.rows.values()) {
      if (r.family_id !== familyId || r.revoked_at || r.token_hash === exceptHash || r.kind === "member") continue;
      r.revoked_at = at;
      n++;
    }
    return n;
  }
  async legacyFamilyId(token: string) {
    for (const [id, t] of this.legacy) if (t && t === token) return id;
    return null;
  }
  async legacyToken(familyId: string) {
    return this.legacy.get(familyId) ?? null;
  }
  async setLegacy(familyId: string, token: string | null) {
    this.legacy.set(familyId, token);
  }
  async accountOf(id: string) {
    return this.rows.get(id)?.account_id ?? null;
  }
  async insertMember(row: { id: string; family_id: string; token_hash: string; account_id: string }) {
    if ([...this.rows.values()].some((x) => x.token_hash === row.token_hash)) return;
    this.rows.set(row.id, { ...row, kind: "member", created_at: new Date().toISOString(), revoked_at: null, last_used_at: null });
  }
  async activeMember(familyId: string, accountId: string) {
    return [...this.rows.values()]
      .filter((r) => r.family_id === familyId && r.kind === "member" && r.account_id === accountId && !r.revoked_at)
      .map(({ account_id: _a, ...r }) => structuredClone(r));
  }
  async revokeMember(familyId: string, accountId: string, at: string) {
    let n = 0;
    for (const r of this.rows.values()) {
      if (r.family_id !== familyId || r.kind !== "member" || r.account_id !== accountId || r.revoked_at) continue;
      r.revoked_at = at;
      n++;
    }
    return n;
  }
}

// ---------------- точка входа ----------------

export function tokenConfig(): TokenConfig {
  return { pepper: parsePepper(env.tokenPepper()), cronSecret: env.cronSecret() ?? null };
}

export function tokenMode(): TokenMode {
  return tokenConfig().pepper ? "hash" : "legacy";
}

export function tokenService(db: SupabaseClient): TokenService {
  return new TokenService(new SupabaseTokenRows(db), tokenConfig());
}

export interface TokenHealth {
  mode: TokenMode;
  pepper: "set" | "missing" | "too_short";
  /** Отпечаток перца (8 hex) — скрипт переноса сверяет со своим; по нему перец не восстановить. */
  pepper_fingerprint: string | null;
  /** family_tokens: ok — есть; missing — workflow migrate ещё не прошёл (сайт работает по-старому). */
  table: "ok" | "missing" | "error" | "not_configured";
  warning?: string;
}

/** Состояние ссылок семей для /api/health — без значений секретов. */
export async function tokenHealth(db: SupabaseClient | null): Promise<TokenHealth> {
  const raw = env.tokenPepper();
  const pepper = parsePepper(raw);
  let table: TokenHealth["table"] = "not_configured";
  if (db) {
    const sql = await plainSql(db); // С2: обычный Postgres без Supabase
    const { error } = sql
      ? await sql.selectFrom("family_tokens").select("id").limit(1).execute().then(
          () => ({ error: null }),
          (e: { code?: string }) => ({ error: { code: e.code } }),
        )
      : await db.from("family_tokens").select("id").limit(1);
    table = !error ? "ok" : error.code === "PGRST205" || error.code === "42P01" ? "missing" : "error";
  }
  const out: TokenHealth = {
    mode: pepper && table !== "missing" ? "hash" : "legacy",
    pepper: pepperState(raw),
    pepper_fingerprint: pepper ? pepperFingerprint(pepper) : null,
    table,
  };
  if (!pepper) {
    out.warning =
      out.pepper === "too_short"
        ? `TOKEN_PEPPER короче ${PEPPER_MIN_LENGTH} знаков — ссылки семей по-старому (открытый токен в базе)`
        : "TOKEN_PEPPER не задан — ссылки семей по-старому (открытый токен в базе); задайте в Vercel Env (Production и Preview)";
  } else if (table === "missing") {
    out.warning = "нет таблицы family_tokens — дождитесь workflow migrate; до этого ссылки по-старому";
  }
  return out;
}
