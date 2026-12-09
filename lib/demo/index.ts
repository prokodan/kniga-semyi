// 2B «Демо: только Пак и Хан» — все демо-семьи в одном месте. Без server-only: читают сервер, скрипты (tsx) и тесты.
//
//   PROD_DEMO        — демо v2+ в проде: «Пак» (семья по приглашению) и «Хан» (киоск АКНЦ). Это настоящие книги, их НЕ пересоздают
//                      и не удаляют никогда (scripts/delete-families → PROTECTED_IDS). Метка в базе — families.is_demo = true
//                      (SQL Данила из PR 2B): бот и метрики их не считают, в кабинетах — «демо / пример». Ни одна ветка кода
//                      не меняет их книги по is_demo (аудит — PR 2B «📝 Заметки»).
//   SEEDED_DEMO_IDS  — фикстура «демо v1» (fixtures/demo/family.ts: «Ким» и киоск «Ли»), её пересоздаёт seed-demo. Только локально,
//                      в CI (e2e) и на staging; в проде её нет (удалена delete-families, include_demo). Режим сцены и безлимит
//                      «Написать заново» у сказки — только у неё.
//
// Служебные скрипты (repair-chapters, бэкфиллы словаря и написаний) отсеивают ТОЛЬКО фикстуру (notSeededDemoFilter), а не
// is_demo: иначе после пометки демо v2+ перестали бы получать починки, и их книги отстали бы от всех.
import { appEnvRaw } from "@/lib/hosting";
import { DEMO_FAMILY_IDS } from "@/fixtures/demo/family";

export interface ProdDemo {
  id: string;
  /** Короткий ключ для кода и тестов */
  key: "pak" | "han";
  /** Подпись в админке (без токена и без имён рассказчиков) */
  label: string;
  source: "family" | "kiosk";
}

export const PROD_DEMO: readonly ProdDemo[] = [
  { id: "c3dc4316-3e73-468e-9c3e-67eb84b27df8", key: "pak", label: "Демо «Пак» — семья по приглашению", source: "family" },
  { id: "a95cf79f-8b1a-419a-86c9-de6a468b99e0", key: "han", label: "Демо «Хан» — киоск АКНЦ", source: "kiosk" },
];

export const PROD_DEMO_IDS: readonly string[] = PROD_DEMO.map((d) => d.id);

/** Фикстура «демо v1», которую пересоздаёт seed-demo (локально, CI, staging). */
export const SEEDED_DEMO_IDS: readonly string[] = DEMO_FAMILY_IDS;

export const isProdDemo = (familyId: string): boolean => PROD_DEMO_IDS.includes(familyId.toLowerCase());
export const isSeededDemo = (familyId: string): boolean => SEEDED_DEMO_IDS.includes(familyId.toLowerCase());

/** Фильтр PostgREST для служебных скриптов: все семьи, кроме пересоздаваемой фикстуры (демо v2+ — остаются). */
export function notSeededDemoFilter(): string {
  return `id=not.in.(${SEEDED_DEMO_IDS.join(",")})`;
}

/**
 * Можно ли пересоздать фикстуру «демо v1» (seed-demo: кнопка «Сбросить демо» в /admin, npm run seed:demo, Actions → seed-demo).
 * null — можно; иначе причина отказа. В проде — никогда: старые демо оттуда удалены, их токены лежат в публичном репо (#827).
 *   • сайт: production (APP_ENV / VERCEL_ENV) → нельзя; preview (база staging) и локально → можно;
 *   • CLI / Actions: локальная база (127.0.0.1 / localhost) → можно; облачная — только с SEED_DEMO_TARGET=staging
 *     (его ставит workflow seed-demo); ключи прода в .env.local без этой переменной → отказ.
 */
export function seedDemoBlocked(env: Record<string, string | undefined> = process.env): string | null {
  const vercel = (appEnvRaw(env) ?? "").toLowerCase(); // А2а: APP_ENV, иначе VERCEL_ENV (lib/hosting)
  if (vercel === "production") return "в проде демо v1 больше не создаётся (2B): демо прода — «Пак» и «Хан», их не пересоздают";
  if (vercel === "preview") return null;
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  if (!url || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/i.test(url)) return null;
  if ((env.SEED_DEMO_TARGET ?? "").trim() === "staging") return null;
  return "облачная база без SEED_DEMO_TARGET=staging — демо v1 создаётся только локально и на staging (Actions → seed-demo)";
}
