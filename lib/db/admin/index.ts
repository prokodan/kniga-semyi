import "server-only";
// А3-7: выбор адаптеров админки (app/admin/**, app/api/admin/**) — область `admin`. Kysely — если путь SQL (флаг repo_sql или
// prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null
// (вызывающий берёт память процесса или пишет «база не настроена»). Документ — docs/REPOSITORY.md §5–§7.
// Блоки S2d (заявки из кабинета, удаление по обращению, журнал доступа) идут через область `cabinet` (lib/db/cabinet) — здесь
// их нет; семья, платежи, книга, голос и ИИ-хранилище — через свои порты (family, payments, book, voice, ai).
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlAdminAi } from "./ai-sql";
import { SupabaseAdminAi } from "./ai-supabase";
import { SqlAdminQuality } from "./quality-sql";
import { SupabaseAdminQuality } from "./quality-supabase";
import { SqlCheckStore, SqlReviewStore } from "./reviews-sql";
import { SupabaseCheckStore, SupabaseReviewStore } from "./reviews-supabase";
import { SqlAdminChapters, SqlAdminDemo, SqlAdminFamilies, SqlAdminLookup, SqlAdminVoice, SqlPinAttempts } from "./sql";
import {
  SupabaseAdminChapters,
  SupabaseAdminDemo,
  SupabaseAdminFamilies,
  SupabaseAdminLookup,
  SupabaseAdminVoice,
  SupabasePinAttempts,
} from "./supabase";
import type {
  AdminAiDb,
  AdminChaptersDb,
  AdminDemoDb,
  AdminFamiliesDb,
  AdminLookupDb,
  AdminQualityDb,
  AdminVoiceDb,
  PinAttemptsDb,
} from "./types";
import type { CheckStore } from "@/app/admin/quality/checks/_lib/repo";
import type { ReviewStore } from "@/app/admin/reviews/_lib/repo";

/** Один выбор пути на вызов: Sql* на Kysely, иначе Supabase* на клиенте service-ключа, иначе null. */
function choose<T>(sql: (db: NonNullable<ReturnType<typeof sqlFor>>) => T, supabase: (db: NonNullable<ReturnType<typeof getDbOrNull>>) => T): T | null {
  const k = sqlFor("admin");
  if (k) return sql(k);
  const db = getDbOrNull();
  return db ? supabase(db) : null;
}

export const adminLookup = (): AdminLookupDb | null => choose<AdminLookupDb>((d) => new SqlAdminLookup(d), (d) => new SupabaseAdminLookup(d));
export const adminFamilies = (): AdminFamiliesDb | null => choose<AdminFamiliesDb>((d) => new SqlAdminFamilies(d), (d) => new SupabaseAdminFamilies(d));
export const adminChapters = (): AdminChaptersDb | null => choose<AdminChaptersDb>((d) => new SqlAdminChapters(d), (d) => new SupabaseAdminChapters(d));
export const adminAi = (): AdminAiDb | null => choose<AdminAiDb>((d) => new SqlAdminAi(d), (d) => new SupabaseAdminAi(d));
export const pinAttempts = (): PinAttemptsDb | null => choose<PinAttemptsDb>((d) => new SqlPinAttempts(d), (d) => new SupabasePinAttempts(d));
export const adminVoice = (): AdminVoiceDb | null => choose<AdminVoiceDb>((d) => new SqlAdminVoice(d), (d) => new SupabaseAdminVoice(d));
export const adminDemo = (): AdminDemoDb | null => choose<AdminDemoDb>((d) => new SqlAdminDemo(d), (d) => new SupabaseAdminDemo(d));
export const adminQuality = (): AdminQualityDb | null => choose<AdminQualityDb>((d) => new SqlAdminQuality(d), (d) => new SupabaseAdminQuality(d));
export const reviewStoreOrNull = (): ReviewStore | null => choose<ReviewStore>((d) => new SqlReviewStore(d), (d) => new SupabaseReviewStore(d));
export const checkStoreOrNull = (): CheckStore | null => choose<CheckStore>((d) => new SqlCheckStore(d), (d) => new SupabaseCheckStore(d));

export {
  SqlAdminAi,
  SqlAdminChapters,
  SqlAdminDemo,
  SqlAdminFamilies,
  SqlAdminLookup,
  SqlAdminQuality,
  SqlAdminVoice,
  SqlCheckStore,
  SqlPinAttempts,
  SqlReviewStore,
  SupabaseAdminAi,
  SupabaseAdminChapters,
  SupabaseAdminDemo,
  SupabaseAdminFamilies,
  SupabaseAdminLookup,
  SupabaseAdminQuality,
  SupabaseAdminVoice,
  SupabaseCheckStore,
  SupabasePinAttempts,
  SupabaseReviewStore,
};
export type * from "./types";
