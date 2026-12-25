// S2d: чистая часть удаления семей переехала в lib/db/family-delete/plan.ts (её зовут и скрипт, и задание кабинета
// families.deletion_due). Этот файл — реэкспорт для прежних импортов (scripts/delete-families.test.ts).
export * from "../lib/db/family-delete/plan";

/**
 * #1137: адрес для keystore. После полной изоляции (ADR 0002 §2.1, шаг 6) роль postgres ключей не видит — нужен вход
 * keystore_app: DELETE_KEYSTORE_URL (секрет KEYSTORE_DB_URL / STAGING_KEYSTORE_DB_URL). Не задан — общее подключение, как было.
 */
export const keystoreUrl = (e: Record<string, string | undefined>): string => e.DELETE_KEYSTORE_URL?.trim() || e.DELETE_DB_URL?.trim() || "";
