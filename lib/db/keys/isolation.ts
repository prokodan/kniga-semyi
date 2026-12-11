import "server-only";
// А4-3 (#1044): полная ли изоляция keystore (ADR 0002 §2.1) — для /api/health: «изолирован: да / нет» и какие шаги сделаны.
//   own_url     задан KEYSTORE_DATABASE_URL (keystore eu ходит своим подключением, не DATABASE_URL)
//   login_role  по нему входит именно keystore_app (session_user) — роль со входом, шаг 1 Данила
//   app_revoked роль данных приложения (DATABASE_URL) не может стать keystore_app и не владеет keystore.family_keys — шаг 3
// Изолирован = все три. Запросы — только имена ролей и признаки, сравнение здесь; наружу — да / нет и признаки, без адресов
// и имён ролей. Кэш 60 с на экземпляр (health зовут часто). Ошибка подключения — null у шага (не «нет»: не знаем).
import { sqlAt, sqlFor, type DbOrTx } from "../sql";
import { cannotReachTable, sessionUserIs } from "../sql/roles";

export interface KeystoreIsolation {
  isolated: "yes" | "no";
  steps: { own_url: boolean; login_role: boolean | null; app_revoked: boolean | null };
}

type Env = Record<string, string | undefined>;

const TIMEOUT_MS = 2_500;
const CACHE_MS = 60_000;
let cache: { at: number; value: KeystoreIsolation } | null = null;

const within = <T>(p: Promise<T>): Promise<T> =>
  Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS))]);

/** Вход по KEYSTORE_DATABASE_URL — роль keystore_app. */
export const loginRoleIsKeystore = (db: DbOrTx): Promise<boolean> => sessionUserIs(db, "keystore_app");

/** Роль данных приложения не член keystore_app и не (член) владельца таблицы ключей. Нет таблицы / роли — false. */
export const appCannotReachKeys = (db: DbOrTx): Promise<boolean> => cannotReachTable(db, "keystore_app", "keystore", "family_keys");

/** Вердикт по шагам (чистая функция). */
export function isolationVerdict(steps: KeystoreIsolation["steps"]): KeystoreIsolation["isolated"] {
  return steps.own_url && steps.login_role === true && steps.app_revoked === true ? "yes" : "no";
}

export async function keystoreIsolation(e: Env = process.env, o: { fresh?: boolean; now?: number } = {}): Promise<KeystoreIsolation> {
  const now = o.now ?? Date.now();
  if (!o.fresh && cache && now - cache.at < CACHE_MS) return cache.value;
  const own = e.KEYSTORE_DATABASE_URL?.trim();
  const steps: KeystoreIsolation["steps"] = { own_url: Boolean(own), login_role: null, app_revoked: null };
  if (own) steps.login_role = await within(loginRoleIsKeystore(sqlAt(own))).catch(() => null);
  else steps.login_role = false;
  const app = e === process.env ? sqlFor("keys") : null; // роль данных приложения (DATABASE_URL)
  if (app) steps.app_revoked = await within(appCannotReachKeys(app)).catch(() => null);
  const value = { isolated: isolationVerdict(steps), steps };
  cache = { at: now, value };
  return value;
}
