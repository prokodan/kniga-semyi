// Фикстура — «Семья Ким · пример» и киоск «Ли» (fixtures/sample/family.ts): её пересоздаёт seed-fixture (Actions → seed-fixture,
// «Сбросить фикстуру» в /admin, npm run seed:fixture). Только локально, в CI (e2e) и на staging; в проде её нет (удалена
// delete-families, include_demo). Режим сцены и безлимит «Написать заново» у сказки — только у неё.
// #1032: раньше жила в lib/demo под именами seedDemo… / SEEDED_DEMO_IDS — рядом с PROD_DEMO (настоящие демо-книги прода, lib/demo)
// они читались двусмысленно. Без server-only: читают сервер, скрипты (tsx) и тесты.
//
// Служебные скрипты (repair-chapters, бэкфиллы словаря и написаний) отсеивают ТОЛЬКО фикстуру (notSeededFixtureFilter), а не
// is_demo: иначе после пометки демо v2+ перестали бы получать починки, и их книги отстали бы от всех.
import { appEnvRaw } from "@/lib/hosting";
import { EXAMPLE_FAMILY_IDS } from "@/fixtures/examples/families";
import { FIXTURE_FAMILY_IDS } from "@/fixtures/sample/family";

/** Фикстура, которую пересоздаёт seed-fixture (локально, CI, staging). */
export const SEEDED_FIXTURE_IDS: readonly string[] = FIXTURE_FAMILY_IDS;

/**
 * Д1: книги-примеры staging для «Показа 2.0» — вымышленные семьи «Тен» и «Огай» (fixtures/examples/families.ts). Их создаёт
 * seed-fixture с mode = examples и собирает настоящий конвейер staging. Отдельный список, НЕ PROD_DEMO: в проде этих семей нет
 * (seed-fixture туда не пишет), и в демо прода они не попадают. Служебные скрипты их не отсеивают (это обычные книги staging).
 */
export const STAGING_EXAMPLE_IDS: readonly string[] = EXAMPLE_FAMILY_IDS;

/** Вымышленная книга-пример (фикстура или пример staging): на обложке показа — пометка «пример». */
export const isExampleBook = (familyId: string): boolean => {
  const id = familyId.toLowerCase();
  return SEEDED_FIXTURE_IDS.includes(id) || STAGING_EXAMPLE_IDS.includes(id);
};

export const isSeededFixture = (familyId: string): boolean => SEEDED_FIXTURE_IDS.includes(familyId.toLowerCase());

/** Фильтр PostgREST для служебных скриптов: все семьи, кроме пересоздаваемой фикстуры (демо v2+ — остаются). */
export function notSeededFixtureFilter(): string {
  return `id=not.in.(${SEEDED_FIXTURE_IDS.join(",")})`;
}

/**
 * Значение предохранителя облачной базы. Новое имя — SEED_FIXTURE_TARGET (#1032); старое SEED_DEMO_TARGET читается, пока оно
 * стоит в чьём-то .env.local / Vercel Env / GitHub Secrets. Если задано новое — решает оно (даже «не staging»), иначе старое.
 */
export function seedFixtureTarget(env: Record<string, string | undefined> = process.env): string {
  const next = (env.SEED_FIXTURE_TARGET ?? "").trim();
  return next || (env.SEED_DEMO_TARGET ?? "").trim();
}

/**
 * Можно ли пересоздать фикстуру (seed-fixture: кнопка «Сбросить фикстуру» в /admin, npm run seed:fixture, Actions → seed-fixture).
 * null — можно; иначе причина отказа. В проде — никогда: старые демо оттуда удалены, их токены лежат в публичном репо (#827).
 *   • сайт: production (APP_ENV / VERCEL_ENV) → нельзя; preview (база staging) и локально → можно;
 *   • CLI / Actions: локальная база (127.0.0.1 / localhost) → можно; облачная — только с SEED_FIXTURE_TARGET=staging
 *     (его ставит workflow seed-fixture; старое имя SEED_DEMO_TARGET читается, если нового нет); ключи прода в .env.local
 *     без этой переменной → отказ.
 */
export function seedFixtureBlocked(env: Record<string, string | undefined> = process.env): string | null {
  const vercel = (appEnvRaw(env) ?? "").toLowerCase(); // А2а: APP_ENV, иначе VERCEL_ENV (lib/hosting)
  if (vercel === "production") return "в проде фикстура больше не создаётся (2B): демо прода — «Пак» и «Хан», их не пересоздают";
  if (vercel === "preview") return null;
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  if (!url || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/i.test(url)) return null;
  if (seedFixtureTarget(env) === "staging") return null;
  return "облачная база без SEED_FIXTURE_TARGET=staging — фикстура создаётся только локально и на staging (Actions → seed-fixture)";
}
